import { pack, type Item } from './inventory/grid'
import { items, names, store, withdraw, has, type Game } from './state'

export function storage(game: Game, changed: () => void, close: () => void) {
  const panel = document.createElement('section')
  panel.className = 'stash'
  panel.setAttribute('aria-label', 'Willow stash')
  panel.tabIndex = -1
  panel.hidden = true
  document.body.appendChild(panel)
  function draw() {
    const available = items.filter((id) => has(game, id))
    panel.innerHTML =
      '<div class="overline">The Willow</div><h2>Wooden crate</h2><p>Choose an item to move it. Supplies here can be used to build your shelter.</p>'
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
        button.innerHTML = names[id] + '<span>' + (inside ? 'Take' : 'Store') + '</span>'
        button.onclick = () => {
          if (inside) {
            const slot = pack(game.slots, id, game.packed ? 4 : 3)
            if (!slot) {
              message.textContent = 'Make some room in your bag first.'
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
    group('In the crate', game.stash, true)
    group('In your bag', available, false)
    message.setAttribute('role', 'status')
    panel.append(message)
    const back = document.createElement('button')
    back.textContent = 'Close crate'
    back.onclick = close
    panel.append(back)
    panel.hidden = false
    panel.focus()
  }
  return {
    show: draw,
    hide() {
      panel.hidden = true
    },
  }
}
