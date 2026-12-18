import '@fontsource/barlow/latin-500.css'
import '@fontsource/barlow/latin-600.css'
import '@fontsource/barlow/latin-700.css'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import './game.css'
import { renderer } from './render'
import { createBag, pack, type Item } from './bag'
import {
  area,
  bed,
  dropItem,
  fresh,
  owned,
  improve,
  items,
  names,
  origins,
  persistence,
  place,
  porch,
  position,
  take,
  type Point,
} from './state'
import { storage } from './storage'
import { cue, enableSound, toggleSound } from './audio'

const el = (id: string) => document.getElementById(id)!
const canvas = el('game') as HTMLCanvasElement
const show = (id: string, on: boolean) => {
  el(id).hidden = !on
}
function label(id: string, txt: string) {
  const node = el(id)
  if (node.textContent !== txt) node.textContent = txt
}
function html(id: string, content: string) {
  const node = el(id)
  if (node.innerHTML !== content) node.innerHTML = content
}
let timer = 0
function toast(message: string) {
  clearTimeout(timer)
  label('toast', message)
  show('toast', true)
  timer = window.setTimeout(() => show('toast', false), 2700)
}
type Target = Item | 'pack' | 'roof' | 'display'
type Mode = 'play' | 'bag' | 'paused' | 'stash'
async function start() {
  const { game: g, save } = await persistence((msg) => {
    label('warning', msg)
    show('warning', true)
  })
  const { frame, terrain, refresh, scene, engine } = renderer(canvas, g)
  const keys = new Set<string>()
  const size = () => (g.packed ? 4 : 3)
  const distance = (p: Point) => Math.hypot(p.x - g.player.x, p.z - g.player.z)
  let mode: Mode = 'play',
    guide = true,
    tracking = false,
    metrics = false,
    drag = false
  let facing = g.yaw,
    resetConfirm = false,
    home = distance(bed) < 5
  let target: Target | null = null
  const capacity = () => g.slots.reduce((a, s) => a + area[s.id], 0)
  function inspect() {
    if (mode !== 'bag' || target !== 'goose' || g.display) return
    const fit = pack(g.slots, 'goose', size())
    const tip = fit ? 'Fits in bag' : capacity() === size() ** 2 ? 'Bag full' : 'Make room'
    html(
      'action',
      '<b>Porcelain goose</b> 2×2 <em>' + tip + '</em> <kbd>F</kbd>' + (g.marked ? 'Forget' : 'Remember'),
    )
    show('action', true)
  }
  function commit() {
    refresh(g)
    save(g)
    label('capacity', capacity() + ' / ' + size() ** 2)
    inspect()
  }
  function nearbyDrop() {
    for (const d of [1, 0.7, 0.38])
      for (const offset of [0, 0.62, -0.62, 1.3, -1.3, 2, -2, 3.14]) {
        const x = g.player.x + d * Math.sin(g.yaw + offset),
          z = g.player.z + d * Math.cos(g.yaw + offset)
        if (!terrain.canStand(x, z) || terrain.fraction(g.player, 0.28, { x, z }, 0.1, 0.06) < 1) continue
        if (
          items.some((id) => {
            const p = position(g, id)
            return p && Math.hypot(p.x - x, p.z - z) < 0.44
          })
        )
          continue
        return { x, z }
      }
    return { ...g.player }
  }
  const bag = createBag(el('inventory'), {
    change(slots) {
      g.slots = slots
      commit()
    },
    drop(id) {
      dropItem(g, id, nearbyDrop())
      commit()
      bag.show(g.slots, size())
      toast('Left ' + names[id].toLowerCase() + ' on the ground')
    },
    close() {
      switchMode('play')
    },
  })
  const crate = storage(
    g,
    () => {
      cue('bag')
      commit()
    },
    () => switchMode('play'),
  )
  const atCrate = () => distance(porch) < 2.8
  function lock() {
    if (document.pointerLockElement || mode !== 'play') return
    try {
      canvas.requestPointerLock()?.catch(() => {})
    } catch {
      /* drag and arrows remain available */
    }
  }
  function begin() {
    guide = false
    show('guide', false)
    enableSound()
  }
  function switchMode(next: Mode) {
    const was = mode
    mode = next
    keys.clear()
    drag = false
    resetConfirm = false
    label('reset', 'New game')
    show('pause', mode === 'paused')
    show('hud', mode !== 'paused')
    show('tools', mode === 'play')
    show('reticle', mode === 'play')
    show('note', mode === 'play')
    if (mode === 'bag') {
      bag.show(g.slots, size())
      cue('bag')
    } else if (was === 'bag') bag.hide()
    if (mode === 'stash') {
      crate.show()
      cue('bag')
    } else if (was === 'stash') crate.hide()
    show('stashHint', false)
    el('action').classList.toggle('inspect', mode === 'bag')
    if (mode !== 'play') {
      if (document.pointerLockElement) document.exitPointerLock()
      save(g)
      show('guide', false)
      show('action', false)
      inspect()
      if (mode === 'paused') {
        label('resume', 'Resume')
        el('resume').focus()
      }
    } else {
      begin()
      canvas.focus()
      if (was !== 'play') lock()
    }
  }
  function choose() {
    let best = Infinity,
      choice: Target | null = null
    function offer(id: Target, p: Point, y: number, range: number) {
      const dist = distance(p)
      if (dist > range) return
      const dot =
        ((p.x - g.player.x) * Math.sin(g.yaw) + (p.z - g.player.z) * Math.cos(g.yaw)) / Math.max(0.001, dist)
      if (dot < -0.18 && dist > 0.9) return
      const score = dist * 0.48 + (1 - dot) * 0.89
      if (score >= best || terrain.fraction(g.player, 1.34, p, y, 0.015) < 1) return
      best = score
      choice = id
    }
    for (const id of items) {
      const p = position(g, id)
      if (p) offer(id, p, p.y + (id === 'tarp' ? 0.56 : 0.19), 2.5)
    }
    if (!g.packed) offer('pack', origins.pack, 1.2, 2.4)
    if (owned(g, 'goose')) offer('display', porch, 0.78, 3)
    if (!g.roof && owned(g, 'tarp') && owned(g, 'cord')) offer('roof', bed, 0.66, 3.3)
    return choice as Target | null
  }
  function act() {
    const id = choose()
    if (!id) return
    if (id === 'roof') {
      if (improve(g)) {
        cue('roof')
        toast('Under cover  ·  A roof of your own')
      }
    } else if (id === 'display') {
      if (place(g)) {
        cue('goose')
        toast('Looks like he owns the place.')
      }
    } else if (id === 'pack') {
      g.slots = g.slots.map(({ id }) => pack([], id, 4)!)
      g.packed = true
      cue('roof')
      toast('School bag equipped  ·  16 slots')
    } else {
      const slot = pack(g.slots, id, size())
      if (!slot) {
        cue('full')
        switchMode('bag')
        toast(names[id] + '  ·  Make room or leave it here')
        return
      }
      take(g, slot)
      cue(id === 'goose' ? 'goose' : 'found')
      toast('+  ' + names[id])
    }
    commit()
  }
  function mark() {
    if (target !== 'goose' || g.display) return
    g.marked = !g.marked
    commit()
    toast(g.marked ? 'Remembered  ·  Porcelain goose' : 'Reminder cleared')
  }
  function hint() {
    const p = g.player
    const indoor = Math.abs(p.x) < 3.5 && p.z >= 17 && p.z <= 27
    label('zone', home ? 'The Willow' : indoor ? 'Glasshouse' : p.x > 5 ? 'Canal bank' : 'The Allotments')
    let topic = 'First shelter',
      tip = 'Look for the orange tarp on the fence.'
    if (g.display && g.roof) {
      topic = 'Home, sweet home'
      tip = g.packed ? 'Roof up. Goose home. Bag upgraded.' : 'Find the school bag beside the greenhouse.'
    } else if (owned(g, 'goose')) {
      topic = 'A place of pride'
      tip = 'Set the goose on the crate at home.'
    } else if (g.roof) {
      topic = 'One more trip'
      tip = g.dropped.goose ? 'Find the goose you left behind.' : 'Bring the porcelain goose home.'
    } else if (owned(g, 'tarp') && owned(g, 'cord')) {
      tip = home ? 'Hang the tarp at your bed.' : 'Return to the willow · H to track'
    } else if (owned(g, 'tarp'))
      tip = g.dropped.cord ? 'Pick up the cord you left behind.' : 'Find cord on the greenhouse bench.'
    else if (g.dropped.tarp) tip = 'Retrieve the tarp you left behind.'
    label('noteTitle', topic)
    label('tip', tip)
    const goal = tracking ? bed : g.marked ? position(g, 'goose') : null
    show('marker', !!goal && distance(goal) > 2.5)
    if (goal) {
      const angle = Math.atan2(goal.x - p.x, goal.z - p.z) - g.yaw
      const arrow = '↑↗→↘↓↙←↖'[((Math.round((angle * 4) / Math.PI) % 8) + 8) % 8]
      label(
        'marker',
        arrow + '  ' + (tracking ? 'Willow' : 'Goose') + '  ·  ' + Math.round(distance(goal)) + ' m',
      )
    }
    target = choose()
    show('stashHint', atCrate())
    el('reticle').classList.toggle('hot', !!target)
    show('action', !!target && mode === 'play')
    if (target && mode === 'play') {
      const id = target
      const text =
        id === 'pack'
          ? 'Equip school bag'
          : id === 'roof'
            ? 'Hang tarp & cord'
            : id === 'display'
              ? 'Display the goose'
              : names[id]
      const full = items.includes(id as Item) && !pack(g.slots, id as Item, size())
      html(
        'action',
        '<kbd>E</kbd><b>' +
          text +
          '</b>' +
          (full ? '<em>Make room</em>' : '') +
          (id === 'goose' && !g.display ? '<kbd>F</kbd>' + (g.marked ? 'Forget' : 'Remember') : ''),
      )
    }
    show('guide', guide && !target && mode === 'play')
  }
  function look(dx: number, dy: number) {
    g.yaw += dx * 0.0026
    g.pitch = Math.min(0.99, Math.max(-0.36, g.pitch + dy * 0.0023))
  }
  canvas.onmousedown = () => {
    begin()
    drag = true
    lock()
  }
  document.addEventListener('mouseup', () => (drag = false))
  document.addEventListener('mousemove', (e) => {
    if (mode === 'play' && (document.pointerLockElement === canvas || drag)) look(e.movementX, e.movementY)
  })
  document.addEventListener('pointerlockchange', () => {
    if (!document.pointerLockElement && mode === 'play') {
      keys.clear()
      drag = false
    }
  })
  el('bagButton').onclick = () => switchMode('bag')
  el('pauseButton').onclick = () => switchMode('paused')
  el('guide').onclick = () => {
    begin()
    lock()
  }
  el('resume').onclick = () => switchMode('play')
  el('sound').onclick = () => label('sound', toggleSound() ? 'Sound on' : 'Sound off')
  el('reset').onclick = () => {
    if (!resetConfirm) {
      resetConfirm = true
      label('reset', 'Erase & restart?')
      return
    }
    Object.assign(g, fresh())
    facing = 0
    tracking = false
    home = true
    commit()
    switchMode('play')
    toast('Day one  ·  The Willow')
  }
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return
    const k = e.code
    if (k === 'KeyC' && mode === 'stash' && !e.repeat) {
      switchMode('play')
      return
    }
    if (mode === 'bag' && k === 'KeyF' && !e.repeat) {
      mark()
      return
    }
    if (k === 'Escape' || (k === 'Tab' && mode !== 'paused')) {
      e.preventDefault()
      if (e.repeat) return
      if (mode === 'play') switchMode(k === 'Tab' ? 'bag' : 'paused')
      else switchMode('play')
      return
    }
    if (mode !== 'play' || e.repeat) return
    if (
      ![
        'KeyW',
        'KeyS',
        'KeyA',
        'KeyD',
        'KeyC',
        'KeyE',
        'KeyF',
        'KeyH',
        'KeyP',
        'ShiftLeft',
        'ShiftRight',
      ].includes(k) &&
      !k.startsWith('Arrow')
    )
      return
    e.preventDefault()
    begin()
    keys.add(k)
    if (k === 'KeyE') act()
    if (k === 'KeyC' && atCrate()) switchMode('stash')
    if (k === 'KeyH') {
      tracking = !tracking
      toast(tracking ? 'Tracking the willow' : 'Home marker off')
    }
    if (k === 'KeyF') mark()
    if (k === 'KeyP') {
      metrics = !metrics
      show('metrics', metrics)
    }
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  const pauseMotion = () => {
    keys.clear()
    drag = false
    save(g)
  }
  window.addEventListener('blur', pauseMotion)
  window.addEventListener('pagehide', pauseMotion)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseMotion()
  })
  const held = (k: string) => Number(keys.has(k))
  let checkpoint = 0,
    lastStats = 0,
    moved = false,
    ready = false
  html(
    'guide',
    '<strong>Click to explore</strong><span>WASD &nbsp; Move</span><span>E &nbsp; Goop</span><span>Esc &nbsp; Menu</span>',
  )
  label('capacity', capacity() + ' / ' + size() ** 2)
  if (!terrain.canStand(g.player.x, g.player.z)) g.player = { x: 0, z: 0 }
  scene.executeWhenReady(() => {
    ready = true
    show('cover', false)
    show('hud', true)
  })
  engine.runRenderLoop(() => {
    if (document.hidden) return
    let dt = Math.min(0.1, engine.getDeltaTime() * 0.001)
    let speed = 0
    if (mode === 'play' && ready) {
      const x = held('KeyD') - held('KeyA'),
        z = held('KeyW') - held('KeyS')
      look(
        (held('ArrowRight') - held('ArrowLeft')) * dt * 720,
        (held('ArrowDown') - held('ArrowUp')) * dt * 490,
      )
      if (!x && !z) facing = g.yaw
      if (x || z) {
        facing = g.yaw + Math.atan2(x, z)
        const stride = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 5.3 : 3.2
        const from = { ...g.player }
        const steps = Math.ceil(dt * 60)
        for (let i = 0; i < steps; i++)
          terrain.move(
            g.player,
            (Math.sin(facing) * stride * dt) / steps,
            (Math.cos(facing) * stride * dt) / steps,
          )
        speed = distance(from) / Math.max(dt, 0.001)
        moved = true
        checkpoint += dt
        const near = distance(bed) < 5
        if (near && !home) {
          cue('home')
          tracking = false
          toast('Home  ·  The Willow')
        }
        home = near
      }
      if (moved && (!speed || checkpoint >= 2)) {
        save(g)
        moved = false
        checkpoint = 0
      }
      hint()
    } else if (ready) {
      if (mode === 'bag') facing = g.yaw
      else dt = 0
    }
    frame(dt, speed, facing)
    if (metrics && performance.now() - lastStats > 350) {
      lastStats = performance.now()
      label(
        'metrics',
        Math.round(engine.getFps()) +
          ' FPS · ' +
          engine.getRenderWidth() +
          '×' +
          engine.getRenderHeight() +
          ' · ' +
          scene.getActiveMeshes().length +
          ' meshes',
      )
    }
  })
}
start().catch((e) => {
  console.error(e)
  label('status', 'Could not open the game. Enable WebGL and reload.')
})
