import { pack, type Item } from './inventory/grid'
import { artwork } from './inventory/illustrations'
import { places } from './atlas'
import {
  items,
  names,
  store,
  withdraw,
  has,
  owned,
  projectIds,
  projects,
  readyToBuild,
  build,
  type Game,
} from './state'
import { cue } from './audio'

export function storage(game: Game, changed: () => void, close: () => void) {
  const panel = document.createElement('section')
  panel.className = 'stash'
  panel.setAttribute('aria-label', 'Willow stash')
  panel.tabIndex = -1
  panel.hidden = true
  document.body.appendChild(panel)
  let planning = false
  function draw() {
    const available = items.filter((id) => has(game, id))
    const count = projectIds.filter((k) => readyToBuild(game, k)).length
    panel.innerHTML = `<div class="overline">The Willow</div><h2>${planning ? 'Camp projects' : 'Wooden crate'}</h2>
      <nav><button aria-pressed="${!planning}">Storage</button><button aria-pressed="${planning}">Projects ${count ? '· ' + count + ' ready' : ''}</button></nav>
      <p>${planning ? 'Build with items from your crate and bag. Used items stay at home.' : 'Store supplies for later or use them in camp projects.'}</p>`
    panel.querySelectorAll<HTMLButtonElement>('nav button').forEach(
      (b, i) =>
        (b.onclick = () => {
          planning = i === 1
          draw()
          panel.scrollTop = 0
        }),
    )
    const message = document.createElement('p')
    function group(title: string, list: Item[], inside: boolean) {
      const heading = document.createElement('h3')
      heading.textContent = title
      panel.append(heading)
      if (!list.length) {
        const empty = document.createElement('p')
        empty.textContent = 'Empty'
        panel.append(empty)
      }
      for (const id of list) {
        const button = document.createElement('button')
        button.innerHTML = artwork[id] + names[id] + '<span>' + (inside ? 'Take' : 'Store') + '</span>'
        button.onclick = () => {
          if (inside) {
            const slot = pack(game.slots, id, game.packed ? 4 : 3)
            if (!slot) {
              message.textContent = 'Make some room in your bag first.'
              message.scrollIntoView({ block: 'nearest' })
              return
            }
            withdraw(game, slot)
          } else store(game, id)
          changed()
          draw()
        }
        panel.append(button)
      }
    }
    if (planning) {
      for (const key of projectIds) {
        const { title, needs } = projects[key]
        const built = game.built.includes(key)
        const ready = readyToBuild(game, key)
        const entry = document.createElement('div')
        entry.className = 'camp-recipe'
        entry.innerHTML = '<h3>' + title + '</h3>'
        if (!built) {
          for (const id of needs) {
            const row = document.createElement('div')
            const source = game.dropped[id] ? 'Dropped · M' : places.find((p) => p.loot.includes(id))!.title
            row.innerHTML =
              artwork[id] + names[id] + '<small>' + (owned(game, id) ? '✓ Ready' : source) + '</small>'
            entry.append(row)
          }
        }
        const install = document.createElement('button')
        install.disabled = !ready
        install.textContent = built ? '✓ Built' : ready ? 'Build ' + title.toLowerCase() : 'Missing supplies'
        install.onclick = () => {
          if (!build(game, key)) return
          cue(key === 'music' ? 'radio' : 'roof')
          changed()
          draw()
        }
        entry.append(install)
        panel.append(entry)
      }
    } else {
      if (available.length) {
        const storeAll = document.createElement('button')
        storeAll.className = 'bulk'
        storeAll.textContent = 'Store everything · ' + available.length
        storeAll.onclick = () => {
          for (const id of available) store(game, id)
          changed()
          draw()
        }
        panel.append(storeAll)
      }
      group('In your bag', available, false)
      group('In the crate', game.stash, true)
    }
    message.setAttribute('role', 'status')
    panel.append(message)
    const back = document.createElement('button')
    back.textContent = 'Close crate'
    back.onclick = close
    panel.append(back)
    panel.hidden = false
    panel.focus({ preventScroll: true })
  }
  return {
    show: () => {
      planning = false
      draw()
      panel.scrollTop = 0
    },
    hide() {
      panel.hidden = true
    },
  }
}
