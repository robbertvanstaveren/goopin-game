import { items as catalog } from './inventory/grid'
import { westSpots } from './environment/west'
import { lockSpots } from './environment/towpath'
import { openDB } from 'idb'
import type { Item, Slot } from './bag'

export type Point = { x: number; z: number }
export const items = Object.keys(catalog) as Item[]
export const names = Object.fromEntries(items.map((id) => [id, catalog[id].title])) as Record<Item, string>
export const area = Object.fromEntries(items.map((id) => [id, catalog[id].w * catalog[id].h])) as Record<
  Item,
  number
>
export const projects = {
  workshop: { title: 'Painted workbench', needs: ['hammer', 'nails', 'planks', 'paint'] },
  sleep: { title: 'Warm bedding', needs: ['blanket', 'pillow'] },
  kitchen: { title: 'Camp kitchen', needs: ['kettle', 'stove'] },
  light: { title: 'Lantern line', needs: ['lantern', 'wire'] },
  music: { title: 'Working radio', needs: ['radio', 'battery'] },
  pantry: { title: 'Breakfast basket', needs: ['jam', 'apples'] },
  souvenirs: { title: 'Keepsake shelf', needs: ['teddy', 'compass'] },
} satisfies Record<string, { title: string; needs: Item[] }>
export type Project = keyof typeof projects
export const projectIds = Object.keys(projects) as Project[]
export const origins = {
  ...westSpots,
  ...lockSpots,
  beans: { x: -1.1, y: 0.04, z: 7 },
  tarp: { x: 2.28, y: 0.28, z: 12.86 },
  cord: { x: -0.86, y: 0.91, z: 23.8 },
  goose: { x: 0.5, y: 0.91, z: 23.86 },
  pack: { x: 6, y: 0.83, z: 19.84 },
}
export const porch = { x: 1.55, y: 0.54, z: 1.75 }
export const bed = { x: 2.86, z: 1.85 }
export type Game = {
  version: 1
  player: Point
  yaw: number
  pitch: number
  slots: Slot[]
  packed: boolean
  roof: boolean
  display: boolean
  marked: boolean
  stash: Item[]
  built: Project[]
  dropped: Partial<Record<Item, Point>>
  activeHome: 'willow'
}
export function fresh(): Game {
  return {
    version: 1,
    player: { x: 0, z: 0 },
    yaw: 0.125,
    pitch: 0.11,
    slots: [],
    packed: false,
    roof: false,
    display: false,
    marked: false,
    dropped: {},
    activeHome: 'willow',
    stash: [],
    built: [],
  }
}
export const has = (g: Game, id: Item) => g.slots.some((s) => s.id === id)
export function installed(g: Game, id: Item) {
  return g.built.some((key) => (projects[key].needs as Item[]).includes(id))
}
export function readyToBuild(g: Game, key: Project) {
  return !g.built.includes(key) && projects[key].needs.every((id) => owned(g, id))
}
export function build(g: Game, key: Project) {
  if (!readyToBuild(g, key)) return false
  const used: Item[] = projects[key].needs
  g.slots = g.slots.filter((slot) => !used.includes(slot.id))
  g.stash = g.stash.filter((id) => !used.includes(id))
  g.built.push(key)
  return true
}
export function position(g: Game, id: Item) {
  if (installed(g, id)) return null
  if (owned(g, id) || (g.roof && (id === 'tarp' || id === 'cord'))) return null
  if (g.display && id === 'goose') return porch
  const p = g.dropped[id]
  return p ? { ...p, y: 0.035 } : origins[id]
}
export function take(g: Game, slot: Slot) {
  if (!position(g, slot.id)) return
  delete g.dropped[slot.id]
  if (slot.id === 'goose') {
    g.display = false
    g.marked = false
  }
  g.slots.push(slot)
}
export function dropItem(g: Game, id: Item, at: Point) {
  if (!has(g, id)) return
  g.slots = g.slots.filter((s) => s.id !== id)
  g.dropped[id] = { ...at }
}
export function owned(g: Game, id: Item) {
  return has(g, id) || g.stash.includes(id)
}
export function store(g: Game, id: Item) {
  if (!has(g, id)) return
  g.slots = g.slots.filter((s) => s.id !== id)
  g.stash.push(id)
}
export function withdraw(g: Game, slot: Slot) {
  if (!g.stash.includes(slot.id)) return
  g.stash = g.stash.filter((id) => id !== slot.id)
  g.slots.push(slot)
}
export function improve(g: Game) {
  if (g.roof || !owned(g, 'tarp') || !owned(g, 'cord')) return false
  g.slots = g.slots.filter((s) => s.id !== 'tarp' && s.id !== 'cord')
  g.stash = g.stash.filter((id) => id !== 'tarp' && id !== 'cord')
  g.roof = true
  return true
}
export function place(g: Game) {
  if (!owned(g, 'goose')) return false
  g.stash = g.stash.filter((id) => id !== 'goose')
  g.slots = g.slots.filter((s) => s.id !== 'goose')
  g.display = true
  return true
}

// A single snapshot commits the contents of the bag and the matching world changes together.
export async function persistence(onFailure: (reason: string) => void) {
  try {
    const db = await openDB('goopin-willow', 1, {
      upgrade(db) {
        db.createObjectStore('world')
      },
    })
    const saved = await db.get('world', 'current')
    let revision: number = saved?.revision ?? 0
    if (saved && saved.data?.version !== 1) throw Error('Unsupported save')
    if (saved) {
      saved.data.stash ??= []
      saved.data.built ??= []
    }
    let queue = Promise.resolve()
    let blocked = false
    return {
      game: (saved?.data ?? fresh()) as Game,
      save(game: Game) {
        if (blocked) return
        const data = structuredClone(game)
        queue = queue
          .then(async () => {
            if (blocked) return
            const tx = db.transaction('world', 'readwrite')
            const old = await tx.store.get('current')
            if ((old?.revision ?? 0) !== revision) {
              blocked = true
              onFailure('Another tab changed this save. Reload to continue.')
              return
            }
            if (old) await tx.store.put(old, 'previous')
            await tx.store.put({ data, revision: revision + 1 }, 'current')
            await tx.done
            revision++
          })
          .catch(() => {
            onFailure('Save failed. Check browser storage.')
          })
      },
    }
  } catch {
    onFailure('Local save unavailable. Playing a temporary game.')
    return { game: fresh(), save: (_game: Game) => {} }
  }
}
