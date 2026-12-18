import { it, expect } from 'vitest'
import { rotate, edgeTurn } from '../src/look'

it('turns right and looks down from a positive mouse delta, respecting sensitivity', () => {
  const a = { yaw: 0, pitch: 0 },
    b = { ...a }
  rotate(a, 80, 40, 1)
  rotate(b, 80, 40, 0.5)
  expect(a.yaw).toBeGreaterThan(0)
  expect(a.pitch).toBeGreaterThan(0)
  expect(a.yaw).toBe(2 * b.yaw)
  expect(a.pitch).toBe(2 * b.pitch)
})
it('prevents overturning vertically without limiting a full horizontal sweep', () => {
  const v = { yaw: 0, pitch: 0 }
  rotate(v, 4000, 4000, 1)
  expect(v.pitch).toBe(0.99)
  expect(v.yaw).toBeGreaterThan(Math.PI * 2)
  rotate(v, 0, -4000, 1)
  expect(v.pitch).toBe(-0.36)
})
it('only adds continuous turning at the edge for a free cursor', () => {
  expect(edgeTurn(0, 1000)).toBe(-1)
  expect(edgeTurn(80, 1000)).toBe(0)
  expect(edgeTurn(500, 1000)).toBe(0)
  expect(edgeTurn(975, 1000)).toBeGreaterThan(0)
  expect(edgeTurn(1000, 1000)).toBe(1)
})
