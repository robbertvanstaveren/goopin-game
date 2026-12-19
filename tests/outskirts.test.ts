import { expect, it } from 'vitest'
import { NullEngine } from '@babylonjs/core/Engines/nullEngine'
import { Scene } from '@babylonjs/core/scene'
import { buildWorld } from '../src/world'
import { camp } from '../src/camp'
import { Terrain } from '../src/motion'
import { artwork } from '../src/inventory/illustrations'
import { findIds } from '../src/finds'
import {
  build,
  readyToBuild,
  fresh,
  origins,
  projectIds,
  projects,
  position,
  store,
  take,
  dropItem,
  items,
  type Point,
} from '../src/state'
import { pack } from '../src/inventory/grid'

it('keeps new furniture solid only while installed and resets it on restart', () => {
  const engine = new NullEngine()
  const scene = new Scene(engine)
  try {
    const terrain = new Terrain()
    const refresh = camp(scene, terrain)
    const g = fresh()
    refresh(g)
    expect(terrain.canStand(1.04, 0.59)).toBe(true)
    g.built = [...projectIds]
    refresh(g)
    expect(terrain.canStand(1.04, 0.59)).toBe(false)
    expect(terrain.canStand(0, 0)).toBe(true)
    expect(terrain.canStand(0.4, 1.55)).toBe(true)
    refresh(fresh())
    expect(terrain.canStand(1.04, 0.59)).toBe(true)
  } finally {
    scene.dispose()
    engine.dispose()
  }
})

it('has a walkable path from the willow to an unobstructed pickup point for every find', () => {
  const engine = new NullEngine()
  const scene = new Scene(engine)
  try {
    const t = new Terrain()
    buildWorld(scene, t.solid)
    const bramble = scene.getMeshByName('world:brambles')!
    const uv = bramble.getVerticesData('uv')!
    expect(uv.length).toBe(bramble.getTotalVertices() * 2)
    expect(uv.some((value, i) => i % 2 === 0 && value > 0)).toBe(true)
    expect(uv.some((value, i) => i % 2 === 0 && value === -1)).toBe(true)
    expect(scene.getMeshByName('world:canopy')!.material).toBe(scene.getMeshByName('world:leaves')!.material)
    const oldDrop = { x: 2.3, z: 13 }
    expect(t.canStand(oldDrop.x, oldDrop.z)).toBe(false)
    const open = t.nearestOpen(oldDrop)!
    expect(t.canStand(open.x, open.z)).toBe(true)
    expect(Math.hypot(open.x - oldDrop.x, open.z - oldDrop.z)).toBeLessThan(0.5)
    expect(t.nearestOpen(open)).toEqual(open)
    t.solid(6, 20, 0.125, 0.125, 2)
    t.solid(1.55, 1.75, 0.67, 0.56, 0.54)
    const q: Point[] = [{ x: 0, z: 0 }]
    const visited = new Set(['0,0'])
    // Sample a half-metre walking grid. A wall plus the player's two radii
    // is wider than a step, even for a paper-thin greenhouse pane.
    for (let i = 0; i < q.length; i++) {
      const p = q[i]
      for (const [dx, dz] of [
        [0.5, 0],
        [-0.5, 0],
        [0, 0.5],
        [0, -0.5],
      ]) {
        const x = p.x + dx,
          z = p.z + dz,
          key = x + ',' + z
        if (visited.has(key)) continue
        visited.add(key)
        if (t.canStand(x, z)) q.push({ x, z })
      }
    }
    for (const [name, target] of Object.entries(origins)) {
      const near = q.some(
        (p) =>
          Math.hypot(target.x - p.x, target.z - p.z) < 1.9 &&
          t.fraction(p, 1.34, target, target.y + 0.19, 0.015) === 1,
      )
      expect(near, name).toBe(true)
    }
    expect(q.length).toBeGreaterThan(13000)
  } finally {
    scene.dispose()
    engine.dispose()
  }
})

it('has a unique use for each find and can build every project from multiple trips', () => {
  const g = fresh()
  const list = projectIds.flatMap((key) => projects[key].needs)
  expect(list.sort()).toEqual([...findIds].sort())
  expect(items.length).toBe(20)
  for (const key of projectIds) {
    expect(build(g, key)).toBe(false)
    for (const id of projects[key].needs) {
      expect(artwork[id]).toContain('<svg')
      take(g, pack(g.slots, id, 3)!)
      store(g, id)
      expect(position(g, id)).toBeNull()
    }
    expect(readyToBuild(g, key)).toBe(true)
    expect(build(g, key)).toBe(true)
    expect(build(g, key)).toBe(false)
  }
  expect(g.stash).toEqual([])
  expect(g.built).toHaveLength(7)
  const restored = JSON.parse(JSON.stringify(g))
  for (const id of findIds) expect(position(restored, id)).toBeNull()
})

it('does not consume dropped loot and combines a carried find with stored supplies', () => {
  const g = fresh()
  take(g, pack([], 'battery', 3)!)
  store(g, 'battery')
  take(g, pack([], 'radio', 3)!)
  dropItem(g, 'radio', { x: -40, z: 13 })
  expect(build(g, 'music')).toBe(false)
  expect(g.stash).toEqual(['battery'])
  take(g, pack([], 'radio', 3)!)
  expect(build(g, 'music')).toBe(true)
  expect(g.slots).toEqual([])
  expect(g.dropped).toEqual({})
})
