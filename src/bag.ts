import './bag.css'
import { covers, fits, footprint, items, type Slot, type Item } from './inventory/grid'
import { artwork, container } from './inventory/illustrations'

export { footprint, pack, type Slot, type Item } from './inventory/grid'

type Callbacks = {
  change: (slots: Slot[]) => void
  drop: (id: Item) => void
  close: () => void
}
type Cell = { x: number; y: number }

function position(node: HTMLElement, cell: Cell, w = 1, h = 1) {
  node.style.gridColumn = `${cell.x + 1} / span ${w}`
  node.style.gridRow = `${cell.y + 1} / span ${h}`
}

export function createBag(host: HTMLElement, callbacks: Callbacks) {
  const panel = document.createElement('aside')
  panel.className = 'goop-bag'
  panel.hidden = true
  panel.tabIndex = -1
  panel.setAttribute('aria-label', 'Inventory')
  panel.innerHTML = `
    <div class="gb-head"><div class="gb-mark"></div>
      <strong class="gb-title"></strong><span class="gb-count"></span>
    </div>
    <div class="gb-grid" role="group" aria-label="Bag slots"></div>
    <div class="gb-info" aria-live="polite"></div>
    <div class="gb-tools">
      <button type="button" class="gb-rotate"><kbd>R</kbd>Rotate</button>
      <button type="button" class="gb-drop"><kbd>X</kbd>Drop</button>
      <button type="button" class="gb-close"><kbd>Tab</kbd>Close</button>
    </div>`
  host.append(panel)
  const get = <T extends HTMLElement = HTMLElement>(key: string) => panel.querySelector<T>('.gb-' + key)!
  const grid = get('grid')
  const info = get('info')
  const rotate = get<HTMLButtonElement>('rotate')
  const drop = get<HTMLButtonElement>('drop')
  const cursor = document.createElement('div')
  cursor.className = 'gb-cursor'

  let size = 3
  let slots: Slot[] = []
  let preview: Slot | null = null
  let focus: Cell | null = null
  let grip = { x: 0, y: 0 }
  let drag: { pointer: number; start: Cell; place: boolean } | null = null
  const at = (cell: Cell) => slots.find((s) => covers(s, cell.x, cell.y))
  const valid = () =>
    preview &&
    fits(
      slots.filter((s) => s.id !== preview?.id),
      preview,
      size,
    )

  function paint() {
    grid.replaceChildren()
    const occupied = slots.reduce((n, s) => n + items[s.id].w * items[s.id].h, 0)
    get('count').textContent = occupied + '/' + size * size
    for (let i = 0; i < size * size; i++) {
      const cell = document.createElement('div')
      cell.className = 'gb-cell'
      position(cell, { x: i % size, y: Math.floor(i / size) })
      grid.append(cell)
    }
    for (const slot of slots) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'gb-item'
      button.dataset.item = slot.id
      button.setAttribute('aria-label', items[slot.id].title)
      button.innerHTML = artwork[slot.id]
      button.addEventListener('click', (event) => {
        if (event.detail === 0) select(slot, slot)
      })
      grid.append(button)
    }
    if (!slots.length) {
      const empty = document.createElement('span')
      empty.className = 'gb-empty'
      empty.textContent = 'Bag empty'
      grid.append(empty)
    }
    grid.append(cursor)
    highlight()
  }

  // Never mutate live game state while previewing a drag or rotation.
  function highlight() {
    const blocked = preview && !valid()
    const target = preview ?? (focus && at(focus))
    grid.classList.toggle('gb-holding', !!preview)
    for (const original of slots) {
      const moving = preview?.id === original.id
      const slot = moving ? preview! : original
      const node = grid.querySelector<HTMLElement>('[data-item="' + slot.id + '"]')!
      position(node, slot, ...footprint(slot))
      node.classList.toggle('gb-picked', moving)
      node.classList.toggle('gb-lit', !moving && target?.id === original.id)
      node.classList.toggle('gb-invalid', moving && !!blocked)
      // The unrotated drawing is sized in native cells before turning.
      const svg = node.querySelector('svg')!
      const { w, h } = items[slot.id]
      svg.style.width = (slot.rotated ? (92 * w) / h : 92) + '%'
      svg.style.height = (slot.rotated ? (92 * h) / w : 92) + '%'
      svg.style.transform = slot.rotated ? 'rotate(90deg)' : ''
    }
    cursor.hidden = !focus || !!target
    if (focus) position(cursor, focus)
    rotate.disabled = !target || items[target.id].w === items[target.id].h
    drop.disabled = !preview
    const hint = target ? items[target.id].title + ' · ' + footprint(target).join('×') : ''
    const message = preview ? (blocked ? 'No room' : 'Click to place') : target ? 'Click to move' : ''
    info.classList.toggle('gb-warning', !!blocked)
    info.innerHTML = target
      ? `<strong>${hint}</strong><span>${message}</span>`
      : slots.length
        ? 'Select an item to move or drop it'
        : 'Find an item and press E to take it'
  }

  function select(slot: Slot, cell: Cell) {
    preview = { ...slot }
    grip = { x: cell.x - slot.x, y: cell.y - slot.y }
    focus = cell
    highlight()
  }

  function move(cell: Cell) {
    if (preview) {
      const [w, h] = footprint(preview)
      preview.x = Math.max(0, Math.min(size - w, cell.x - grip.x))
      preview.y = Math.max(0, Math.min(size - h, cell.y - grip.y))
    }
    focus = cell
    highlight()
  }

  function turn() {
    if (!preview && focus) {
      const target = at(focus)
      if (target) select(target, focus)
    }
    if (!preview) return
    const [w, h] = footprint(preview)
    if (w === h) return
    preview.rotated = !preview.rotated
    grip = { x: 0, y: 0 }
    move({ x: Math.min(preview.x, size - h), y: Math.min(preview.y, size - w) })
  }

  function commit() {
    if (!preview || !valid()) return
    const next = preview
    focus = { x: next.x, y: next.y }
    preview = null
    slots = slots.map((s) => (s.id === next.id ? next : s))
    highlight()
    callbacks.change(slots.map((s) => ({ ...s })))
  }

  function release() {
    if (preview) callbacks.drop(preview.id)
  }

  function locate(event: PointerEvent): Cell | null {
    const rect = grid.getBoundingClientRect()
    const x = Math.floor((size * (event.clientX - rect.left)) / rect.width)
    const y = Math.floor((size * (event.clientY - rect.top)) / rect.height)
    return x >= 0 && x < size && y >= 0 && y < size ? { x, y } : null
  }

  grid.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || drag) return
    const cell = locate(e)
    if (!cell) return
    const target = at(cell)
    if (!target && !preview) return
    e.preventDefault()
    grid.setPointerCapture(e.pointerId)
    drag = { pointer: e.pointerId, start: cell, place: !!preview }
    if (preview) move(cell)
    else if (target) select(target, cell)
  })

  grid.addEventListener('pointermove', (e) => {
    const cell = locate(e)
    if (!cell || (cell.x === focus?.x && cell.y === focus.y)) return
    // A held item stays put between clicks. Dragging shows the live preview.
    if (!preview || drag) move(cell)
  })

  function cancel() {
    preview = null
    drag = null
    focus = null
    highlight()
  }

  grid.addEventListener('pointerup', (e) => {
    if (e.pointerId !== drag?.pointer) return
    const cell = locate(e)
    const { start, place } = drag
    drag = null
    if (!cell) return cancel()
    if (!place && cell.x === start.x && cell.y === start.y) return
    move(cell)
    if (valid()) return commit()
    const target = at(cell)
    if (target && target.id !== preview?.id) select(target, cell)
  })
  grid.addEventListener('pointercancel', cancel)
  grid.addEventListener('contextmenu', (e) => {
    e.preventDefault()
    cancel()
  })
  rotate.onclick = turn
  drop.onclick = release
  get('close').onclick = () => callbacks.close()

  function keys(event: KeyboardEvent) {
    const key = event.key.toLowerCase()
    const arrows: Record<string, [number, number]> = {
      arrowleft: [-1, 0],
      arrowright: [1, 0],
      arrowup: [0, -1],
      arrowdown: [0, 1],
    }
    if (!(key in arrows) && !['enter', 'r', 'x'].includes(key)) return
    event.preventDefault()
    event.stopPropagation()
    if (arrows[key]) {
      const { x, y } = preview ?? focus ?? { x: 0, y: 0 }
      const [dx, dy] = arrows[key]
      grip = { x: 0, y: 0 }
      move({ x: Math.max(0, Math.min(size - 1, x + dx)), y: Math.max(0, Math.min(size - 1, y + dy)) })
    } else if (!event.repeat) {
      if (key === 'r') turn()
      if (key === 'x') release()
      if (key === 'enter') {
        if (preview) commit()
        else {
          const slot = focus ? at(focus) : slots[0]
          if (slot) select(slot, slot)
        }
      }
    }
  }

  return {
    show(contents: Slot[], dimension: number) {
      size = dimension
      slots = contents.map((s) => ({ ...s }))
      preview = focus = drag = null
      get('mark').innerHTML = container(size)
      get('title').textContent = size > 3 ? 'School bag' : 'Shopping bag'
      grid.style.setProperty('--gb-cells', String(size))
      paint()
      panel.hidden = false
      panel.focus({ preventScroll: true })
      window.addEventListener('keydown', keys, true)
      window.addEventListener('blur', cancel)
    },
    hide() {
      window.removeEventListener('keydown', keys, true)
      window.removeEventListener('blur', cancel)
      panel.hidden = true
      preview = focus = drag = null
    },
  }
}
