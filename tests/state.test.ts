import { it, expect } from 'vitest'
import {
  fresh,
  position,
  porch,
  take,
  place,
  improve,
  dropItem,
  store,
  withdraw,
  origins,
} from '../src/state'
import { pack } from '../src/inventory/grid'
import { Terrain } from '../src/motion'
it('makes exactly one roof from the two required finds', () => {
  const g = fresh()
  take(g, { id: 'tarp', x: 0, y: 0, rotated: false })
  expect(improve(g)).toBe(false)
  expect(g.slots).toHaveLength(1)
  take(g, { id: 'cord', x: 2, y: 0, rotated: false })
  expect(improve(g)).toBe(true)
  expect(improve(g)).toBe(false)
  expect(position(g, 'cord')).toBeNull()
  expect(g.slots).toHaveLength(0)
})
it('keeps one goose across drops, display, retrieval and a save round trip', () => {
  const g = fresh()
  const slot = { id: 'goose' as const, x: 0, y: 0, rotated: false }
  take(g, slot)
  take(g, slot)
  expect(g.slots).toHaveLength(1)
  dropItem(g, 'goose', { x: 2, z: 5 })
  expect(position(g, 'goose')?.z).toBe(5)
  take(g, slot)
  place(g)
  const back = JSON.parse(JSON.stringify(g))
  expect(position(back, 'goose')).toEqual(porch)
  take(back, slot)
  expect(back.display).toBe(false)
  expect(position(back, 'goose')).toBeNull()
})
it('stops reaching through glass but allows reaching over a bench', () => {
  const t = new Terrain()
  const p = { x: 0, z: 0 },
    q = { x: 0, z: 2 }
  t.solid(0, 1, 2, 0.03, 0.9)
  expect(t.fraction(p, 1.3, q, 1, 0.01)).toBe(1)
  t.solid(0, 1, 2, 0.03, 2)
  expect(t.fraction(p, 1.3, q, 1, 0.01)).toBeLessThan(0.5)
  t.move(p, 0, 0.8)
  expect(p.z).toBe(0)
})
it('builds a roof with cord stored at home without consuming dinner', () => {
  const g = fresh()
  for (const id of ['cord', 'tarp', 'beans'] as const) take(g, pack(g.slots, id, 3)!)
  store(g, 'cord')
  store(g, 'beans')
  expect(position(g, 'cord')).toBeNull()
  expect(improve(g)).toBe(true)
  expect(g.stash).toEqual(['beans'])
  expect(g.slots).toEqual([])
  withdraw(g, pack(g.slots, 'beans', 3)!)
  expect(g.stash).toEqual([])
  expect(g.slots[0].id).toBe('beans')
})
it('can display a stashed goose and retrieve it again', () => {
  const g = fresh()
  take(g, pack([], 'goose', 3)!)
  store(g, 'goose')
  expect(place(g)).toBe(true)
  expect(g.stash).toEqual([])
  expect(position(g, 'goose')).toEqual(porch)
  take(g, pack([], 'goose', 3)!)
  expect(g.slots).toHaveLength(1)
})
it('the school bag is reachable in front of its support', () => {
  const t = new Terrain()
  t.solid(6, 20, 0.125, 0.125, 2)
  expect(t.fraction({ x: 6, z: 19 }, 1.34, origins.pack, 1.2, 0.015)).toBe(1)
})
