import { position, type Game, type Point } from './state'
import type { Item } from './inventory/grid'
import './atlas.css'

export type Place = Point & { title: string; loot: Item[] }
export const places: Place[] = [
  { x: 1.55, z: 1.75, title: 'The Willow', loot: [] },
  { x: -1, z: 10, title: 'Allotments', loot: ['beans', 'tarp'] },
  { x: 0, z: 20, title: 'Glasshouse', loot: ['cord', 'goose'] },
  { x: -26, z: 9, title: 'Old Market', loot: ['jam', 'kettle', 'paint'] },
  { x: -50, z: 9, title: 'Bus Depot', loot: ['radio', 'battery', 'teddy'] },
  { x: -51, z: 32, title: 'Workshop', loot: ['hammer', 'nails', 'planks'] },
  { x: -26, z: 37, title: 'Orchard', loot: ['apples', 'blanket', 'compass'] },
  { x: -6, z: 41, title: 'Lock Cottage', loot: ['lantern', 'wire', 'pillow', 'stove'] },
]
export const homeSpot = places[0]
export function region(p: Point) {
  if (p.x < -17) return places[p.z < 22 ? (p.x < -39 ? 4 : 3) : p.x < -39 ? 5 : 6]
  if (p.z > 32) return places[7]
  return null
}
export function remaining(place: Place, g: Game) {
  return place.loot.filter((id) => position(g, id) && !g.dropped[id] && !(id === 'goose' && g.display)).length
}

export function atlas(g: Game, select: (place: Place | null) => void, close: () => void) {
  const panel = document.createElement('section')
  panel.className = 'atlas'
  panel.hidden = true
  panel.setAttribute('aria-label', 'Neighbourhood map')
  document.body.appendChild(panel)
  // 10 drawing units per metre. North is positive world Z.
  function show(track: Place | null) {
    const x = (p: Point) => (p.x + 65) * 10,
      y = (p: Point) => (57 - p.z) * 10
    const canopy = Array.from({ length: 95 }, (_, i) => {
      const u = (i * 79) % 735,
        v = (i * 173) % 657
      return `<circle cx="${u}" cy="${v}" r="${6 + (i % 15)}" fill="#506c40" opacity=".19"/>`
    }).join('')
    const road =
      'M650 570L640 480Q635 436 650 414V270L585 254V113 M638 482L140 482 M590 351H90 M121 214H615 M259 533V115 M392 478V187 M133 479V247 M527 487V214 M524 262H711 M575 170H708 M709 413V134'
    panel.innerHTML = `<article>
      <header><div><div class="overline">Field notes · Day 01</div><h2>The Outskirts</h2></div>
        <button id="fold">Close <kbd>M</kbd></button></header>
      <div class="paper">
        <svg viewBox="0 0 820 660" aria-label="Map of the west bank">
          <defs><pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" stroke="#304529" opacity=".19" fill="none"/></pattern></defs>
          <rect width="820" height="660" fill="#ddd4ac"/>
          <path fill="#9fa970" d="M0 0H820V660H0Z"/>
          <path fill="#ccca90" d="M20 82L350 64L690 79L732 279L710 596L92 602L42 432Z"/>
          ${canopy}
          <path fill="#78a8a4" d="M741 0H820V660H741Z"/>
          <path d="M752 18V658M805 0V600" stroke="#a9c5b7" fill="none" stroke-dasharray="17 6"/>
          <rect width="820" height="660" fill="url(#grid)"/>
          <path d="${road}" stroke="#837950" stroke-width="23" fill="none" opacity=".5"/>
          <path d="${road}" stroke="#edd9ab" stroke-width="17" fill="none"/>
          <g fill="#7f5334" stroke="#e9ce95" stroke-width="3">
            <path d="M86 147H203V276H86Z M90 411H129V518H90Z M349 436H432V507H349Z M554 88H625V148H554Z"/>
            <rect x="615" y="302" width="70" height="98" fill="#618888"/>
            <path d="M733 199H820V222H733Z"/>
          </g>
          <g fill="#5b733c">${Array.from({ length: 12 }, (_, i) => `<circle cx="${338 + 34 * (i % 4)}" cy="${155 + Math.floor(i / 4) * 34}" r="15"/>`).join('')}<circle cx="682" cy="550" r="37"/></g>
          <path fill="#253b2d" d="M42 13L55 52L42 44L29 52Z"/><text x="42" y="74" text-anchor="middle" fill="#253b2d" font-weight="700" font-size="21">N</text>
          <text x="781" y="395" transform="rotate(-90 781 395)" text-anchor="middle" fill="#244d4e" letter-spacing="3">CANAL</text>
        </svg>
        ${places.map((p, i) => `<button data-area="${i}" style="left:${x(p) / 8.2}%;top:${y(p) / 6.6}%" class="${p === track ? 'pinned' : ''}" title="Track ${p.title}">${p.title} <small>${i ? remaining(p, g) : '⌂'}</small></button>`).join('')}
        ${Object.values(g.dropped)
          .map(
            (p) =>
              `<i class="dropped" title="Dropped item" style="left:${x(p) / 8.2}%;top:${y(p) / 6.6}%"></i>`,
          )
          .join('')}
        <i class="player-dot" title="You" style="left:${x(g.player) / 8.2}%;top:${y(g.player) / 6.6}%;transform:translate(-50%,-50%) rotate(${g.yaw}rad)"></i>
      </div>
      <footer><span><b>▲ You</b> · Numbers show uncollected finds${Object.keys(g.dropped).length ? ' · ◆ Dropped' : ''}</span>${track ? '<button id="unpin">Clear marker</button>' : 'Choose a place to track it.'}</footer>
    </article>`
    panel.querySelectorAll<HTMLButtonElement>('[data-area]').forEach((b) => {
      const place = places[Number(b.dataset.area)]
      // Keep the heading arrow from hiding the name or remaining count.
      const dz = g.player.z - place.z
      if (Math.abs(g.player.x - place.x) < 8 && Math.abs(dz) < 4) {
        b.style.transform = dz > 0 ? 'translate(-50%, 16px)' : 'translate(-50%, calc(-100% - 16px))'
      }
      b.onclick = () => select(place)
    })
    const clear = panel.querySelector<HTMLButtonElement>('#unpin')
    if (clear) clear.onclick = () => select(null)
    const fold = panel.querySelector<HTMLButtonElement>('#fold')!
    fold.onclick = close
    panel.hidden = false
    fold.focus()
  }
  return { show, hide: () => (panel.hidden = true) }
}
