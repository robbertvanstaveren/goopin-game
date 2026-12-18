import type { Scene } from '@babylonjs/core/scene'
import {
  Batch,
  type Obstacle,
  type Vec,
  tau,
  up,
  mix,
  shade,
  randomStream,
  offset,
  plus,
} from './environment/geometry'
import { greenhouse } from './environment/allotment'
import { district } from './environment/district'

const pathCenter = (z: number) => -1.05 * Math.sin(Math.max(0, Math.min(1, z / 15)) * Math.PI)
const pathDistance = (x: number, z: number) =>
  Math.min(
    Math.abs(x - pathCenter(z)) - 1.05,
    Math.hypot((x - 1) * 0.86, z - 1) - 3,
    Math.hypot(Math.max(-x, 0, x - 6), z - 15) - 0.78,
    Math.hypot(x - 6, Math.max(15 - z, 0, z - 21)) - 0.92,
  )
const indoor = (x: number, z: number) => x > -3.55 && x < 3.55 && z > 16.9 && z < 27.1
const groundDist = (x: number, z: number) =>
  pathDistance(x, z) + 0.13 * Math.sin(z * 1.6) + 0.14 * Math.sin(z * 4.6 - x * 4)
const clamp = (t: number) => Math.max(0, Math.min(1, t))

function ground(m: Batch) {
  const rand = randomStream(97021)
  const nx = 118,
    nz = 160
  for (let i = 0; i <= nz; i++)
    for (let j = 0; j <= nx; j++) {
      const x = 9 - (nx - j) * 0.25,
        z = i * 0.3 - 10
      const verge = groundDist(x, z)
      const patch =
        Math.sin(x * 0.71 + z) * 0.22 +
        Math.sin(z * 2.35 - x * 1.48) * 0.14 +
        Math.cos(z * 4 + x) * 0.06 +
        rand() * 0.28
      const wet = clamp(0.65 + patch)
      const dirt = mix(0x655244, 0x92755b, wet)
      const grass = mix(0x445431, 0x899044, wet)
      let color = mix(dirt, grass, clamp(0.48 + verge * 1.48 + patch * 0.85))
      if (indoor(x, z)) color = shade(0x71624e, 0.82 + patch * 0.37)
      const edge = Math.min(Math.hypot(x - 4.8, z - 2.8), Math.hypot(x + 3.1, z - 1.6))
      const contact = 0.67 + 0.33 * clamp((edge - 0.44) * 0.46)
      const k = m.vertex([x, 0, z], up, shade(color, contact * (0.92 + rand() * 0.13)))
      if (i > 0 && j > 0) m.join(k, k - (nx + 1), k - (nx + 2), k - 1)
    }
  m.box(-28, -0.04, 13, 16, 0.07, 105, 0x607041)
  m.box(-5, -0.05, 52, 28, 0.08, 29, 0x617249)
  m.box(-5, -0.05, -22, 28, 0.08, 24, 0x617249)
}

// Small details are distributed by surface. Keep props and the walking line free.
function meadow(m: Batch) {
  const rand = randomStream(23761)
  for (let i = 0; i < 10000; i++) {
    const x = -15 + rand() * 24,
      z = -5 + rand() * 39
    if (indoor(x, z)) continue
    const d = groundDist(x, z)
    if (d < rand() * 0.5 - 0.24) {
      if (rand() < 0.27) {
        const c = rand() > 0.39 ? 0x766653 : 0x493e32
        const s = 0.02 + rand() * 0.05
        m.clump([x, 0.004, z], s, s * 0.45, s * 0.74, shade(c, 0.78 + rand() * 0.66), 4)
      }
      continue
    }
    const p: Vec = [x, 0, z]
    const patch = Math.sin(z * 0.7 + x) * 0.16 + Math.sin(x * 0.6 - z) * 0.12 + rand() * 0.42
    const c = mix(0x405a29, 0xa7a744, clamp(patch + 0.26))
    const tall = x > 8.1 && x < 8.95
    const h = (0.13 + rand() * 0.22) * (0.39 + clamp(d) * 0.82) * (tall ? 2.36 : 1)
    for (let k = 0; k < 6; k++) {
      const a = (k * tau) / 6 + rand() * 0.7,
        u = Math.cos(a),
        v = Math.sin(a)
      const r = h * (0.25 + rand() * 0.6)
      const base = offset(p, u * r * 0.33, -0.01, v * r * 0.33)
      m.leaf(
        offset(base, v * 0.03, 0, -u * 0.03),
        offset(base, -v * 0.03, 0, u * 0.03),
        offset(p, u * r, h * (0.45 + rand() * 0.75), v * r),
        shade(c, 0.87 + 0.27 * rand()),
        [u * 0.53, 0.85, v * 0.53],
      )
    }
    if (tall && rand() < 0.19) {
      m.rod(p, offset(p, 0.1, 0.79, 0.05), 0.012, 0.013, 0x7d8038, 4)
      m.rod(offset(p, 0.1, 0.79, 0.05), offset(p, 0.115, 0.98, 0.06), 0.033, 0.026, 0x6a4628, 5)
    }
    if (!tall && rand() < 0.066 && z < 19 && d < 2.8) {
      for (let j = 0; j < 3; j++) {
        const t = offset(p, rand() * 0.26 - 0.13, h * 0.85 + rand() * 0.14, rand() * 0.26 - 0.13)
        m.rod(p, t, 0.006, 0.005, 0x6b8331, 3)
        m.clump(t, 0.044, 0.024, 0.044, rand() < 0.8 ? 0xf8edcc : 0xf9bd29, 5)
      }
    }
  }
  for (const [x, z, r] of [
    [-0.48, 4.15, 0.42],
    [-0.32, 4.6, 0.18],
    [-1.69, 9.4, 0.31],
    [0.6, 15.4, 0.67],
  ]) {
    for (let k = 0; k < 8; k++)
      m.clump(
        [x + rand() * r, 0.003, z + rand() * r * 1.7],
        r * (0.3 + rand() * 0.56),
        0.003,
        r * 0.62,
        0x7c8884,
        9,
      )
    for (let k = 0; k < 8; k++) m.box(x + rand() * r, 0.007, z + rand() * r, r * 0.28, 0.004, 0.012, 0xbec5ba)
  }
}

function shrub(m: Batch, center: Vec, r: number, rand: () => number, near = false) {
  const count = near ? 19 : 5
  const base = mix(0x335130, 0x748239, rand())
  m.clump(center, r, r * 0.75, r, base)
  for (let i = 0; i < count; i++) {
    const a = rand() * tau,
      u = Math.cos(a),
      v = Math.sin(a)
    const b = rand(),
      dr = Math.sqrt(1 - b * b)
    const p = offset(center, r * u * dr * 0.79, r * b * 0.73, r * v * dr * 0.79)
    const col = mix(base, 0x9ca641, b * 0.45 + rand() * 0.14)
    m.clump(p, 0.48 * r, 0.46 * r, 0.54 * r, col, 6)
    if (!near) continue
    for (let j = 0; j < 22; j++) {
      const angle = rand() * tau,
        c = Math.cos(angle),
        s = Math.sin(angle)
      const root = offset(
        p,
        u * r * 0.47 + rand() * 0.41 - 0.2,
        rand() * 0.82 - 0.34,
        v * r * 0.47 + rand() * 0.41 - 0.2,
      )
      const len = 0.21 + rand() * 0.15
      const mid = offset(root, len * c * 0.6, 0.08, len * s * 0.6)
      m.quad(
        root,
        offset(mid, -s * 0.09, 0, c * 0.09),
        offset(root, len * c, rand() * 0.35 - 0.2, len * s),
        offset(mid, s * 0.09, 0, -c * 0.09),
        shade(col, 0.73),
        [c * 0.6, 0.8, s * 0.6],
        shade(col, 1.15),
      )
    }
    if (rand() < 0.38) {
      const berry = offset(p, u * r * 0.71, 0.16, v * r * 0.71)
      for (let j = 0; j < 6; j++)
        m.clump(
          offset(berry, rand() * 0.13, rand() * 0.14, rand() * 0.13),
          0.04,
          0.046,
          0.04,
          rand() < 0.65 ? 0x49243a : 0xb3332a,
          4,
        )
    }
  }
}

function willow(m: Batch, solid: Obstacle) {
  const rand = randomStream(7652),
    wood = 0x5d4932
  // The main elbow of the tree should frame the top of the starting view.
  solid(4.8, 2.8, 1.25, 1.23, 4.35)
  const base: Vec = [4.8, -0.25, 2.8],
    knot: Vec = [4.49, 2.54, 2.88],
    fork: Vec = [3.51, 3.8, 2.25]
  m.rod(base, knot, 0.78, 0.63, wood, 12)
  m.rod(knot, fork, 0.65, 0.53, wood, 10)
  m.clump(knot, 0.7, 0.62, 0.75, wood)
  m.clump(fork, 0.73, 0.68, 0.71, wood)
  for (let j = 0; j < 14; j++) {
    const a = (j * tau) / 14,
      c = Math.cos(a),
      s = Math.sin(a)
    const tip = offset(base, c * 1.21, 0.23, s * 1.21)
    const middle = offset(knot, 0.59 * c, 0, 0.59 * s)
    m.rod(tip, middle, 0.21, 0.128, mix(wood, 0x8e7547, rand()), 5)
    m.rod(middle, offset(fork, 0.46 * c, 0, 0.46 * s), 0.125, 0.11, shade(wood, 0.79 + 0.49 * rand()))
  }
  for (let i = 0; i < 10; i++) {
    const a = (tau * i) / 10,
      dx = Math.cos(a),
      dz = Math.sin(a)
    const low = i === 5 || i === 6
    const mid = offset(fork, dx * 2.48, low ? 0.36 : 1 + rand() * 1.35, dz * 2.5)
    const crown = offset(mid, dx * (1 + rand() * 1.6), 0.54 + rand() * 0.83, dz * 2)
    m.rod(fork, mid, 0.39, 0.22, wood, 8)
    m.rod(mid, crown, 0.24, 0.135, wood, 8)
    m.clump(mid, 0.26, 0.24, 0.25, wood)
    for (let j = 0; j < 7; j++) {
      const center = offset(crown, rand() * 3 - 1.5, rand() * 0.9 - 0.32, rand() * 3 - 1.5)
      m.clump(center, 1.83, 1.25, 1.78, mix(0x324629, 0x6c812c, rand()), 8)
      for (let k = 0; k < 6; k++) {
        const start = offset(center, rand() * 3 - 1.5, -0.7, rand() * 3 - 1.5)
        const len = Math.min(start[1] - (Math.abs(start[0]) < 1.9 ? 3.14 : 1.75), 0.7 + rand() * 2.2)
        if (len <= 0) continue
        const end = offset(start, rand() * 0.42 - 0.21, -len, 0.28)
        m.rod(start, end, 0.014, 0.006, 0x606338, 3)
        const color = mix(0x526324, 0xacb445, rand())
        for (let l = 0; l < len * 12; l++) {
          const p = plus(start, plus(end, start, -1), l / (len * 12))
          const t = rand() * tau,
            u = Math.sin(t),
            v = Math.cos(t)
          m.leaf(
            offset(p, 0.07 * u - 0.037 * v, 0, 0.07 * v + 0.037 * u),
            offset(p, 0.07 * u + 0.037 * v, 0, 0.07 * v - 0.037 * u),
            offset(p, 0.2 * u, -0.24 - rand() * 0.13, 0.2 * v),
            color,
            [u * 0.77, 0.64, v * 0.77],
          )
        }
      }
    }
  }
}

function woodland(m: Batch, far: Batch, solid: Obstacle) {
  const rand = randomStream(1276)
  const noise = randomStream(355)
  const tree = (batch: Batch, x: number, z: number, h: number, near: boolean) => {
    const bark = mix(0x584638, 0x816649, rand())
    if (near) solid(x, z, 0.63, 0.63, h * 0.82)
    batch.rod([x, -0.1, z], [x + 0.16, h * 0.77, z], h * 0.057, h * 0.029, bark, 7)
    for (let j = 0; j < 7; j++) {
      const a = j * 2.2 + x,
        r = (1 - j / 8) * h * 0.29
      const p: Vec = [x + r * Math.cos(a), h * (0.74 + j * 0.043), z + r * Math.sin(a)]
      batch.rod([x, h * 0.41, z], p, h * 0.032, h * 0.016, bark)
      const color = mix(0x385839, 0x83943e, rand())
      batch.clump(p, h * 0.255, h * 0.19, h * 0.255, color, 7)
      if (near)
        for (let k = 0; k < 5; k++) {
          const q = offset(p, rand() * 2.9 - 1.45, rand() * 1.7 - 0.85, rand() * 2.9 - 1.45)
          batch.clump(q, 1.02, 0.81, 1.12, color)
          for (let l = 0; l < 3; l++)
            batch.clump(
              offset(q, noise() * 1.6 - 0.8, -0.52, noise() * 1.6 - 0.8),
              0.42,
              0.39,
              0.45,
              shade(color, 0.86),
              5,
            )
        }
    }
  }
  for (const [x, z, h] of [
    [-5, 1, 6.4],
    [-8, 8, 7.5],
    [-5, 12, 7.7],
    [-13, 17, 7.2],
    [-7, 26, 6.1],
    [7.8, 11, 6.1],
    [7, 29, 7.43],
    [-14, -3, 7.5],
    [5, -5, 7.2],
  ])
    tree(m, x, z, h, true)
  for (let i = 0; i < 17; i++) {
    tree(far, -18 - rand() * 6, i * 3 - 9, 6 + rand() * 7, false)
    tree(far, -17 + rand() * 36, -12 - rand() * 6, 5 + rand() * 6, false)
    tree(far, -16 + rand() * 27, 37 + rand() * 6, 5 + rand() * 4, false)
  }
  for (let i = 0; i < 50; i++) {
    shrub(far, [-17, 0.15 + rand() * 0.43, i - 9], 1.03 + rand() * 0.69, rand)
    if (i < 30) {
      shrub(far, [i - 18, 0.21 + rand() * 0.62, -7 - rand() * 0.55], 1.23 + rand() * 0.71, rand)
      shrub(far, [i - 18, 0.1 + rand() * 0.34, 35 + rand() * 0.6], 0.83 + rand() * 0.93, rand)
    }
  }
  // Soft bands of trees beyond the hedge hide the horizon between trunks.
  for (let j = 0; j < 52; j++) {
    const x = noise() * 42 - 26
    const h = 2 + noise() * 4
    const tint = mix(0x3e5946, 0x697b4f, noise())
    far.clump([x, 0.32, 43 + noise() * 7], 4, h, 4, tint, 7)
    far.clump([x, 0.35, -17 - noise() * 7], 4, 6.5 - h * 0.63, 4, tint, 7)
    far.clump([-23 - noise() * 7, 0.24, x + 14], 4, h, 4, tint, 7)
  }
  for (const [x, z, r] of [
    [-3.38, 1.35, 1.28],
    [-3.73, -0.17, 1.5],
    [-3.3, 3.6, 0.97],
    [-3.7, 5.2, 0.96],
    [5.3, 0.97, 1.06],
    [5.7, -0.85, 1.25],
    [4.18, 4.4, 0.83],
    [-4.7, 13.7, 0.98],
    [3.96, 16.7, 0.91],
  ]) {
    shrub(m, [x, r * 0.46, z], r, rand, true)
    solid(x, z, r * 1.46, r * 1.45, r * 1.19)
  }
  for (let j = 0; j < 124; j++) {
    const x = rand() * 24 - 16,
      z = rand() * 36 - 3
    if (Math.abs(x) < 4.8 || (x > 4 && z < 23 && z > 12)) continue
    shrub(m, [x, 0.07, z], rand() * 0.55 + 0.41, rand)
  }
}

export function buildWorld(scene: Scene, solid: Obstacle) {
  const m = new Batch(),
    far = new Batch(),
    glass = new Batch()
  ground(m)
  m.finish(scene, 'ground')
  meadow(m)
  m.finish(scene, 'detail')
  greenhouse(m, glass, solid)
  m.finish(scene, 'structures')
  glass.finish(scene, 'glass', 0.28)
  woodland(m, far, solid)
  willow(m, solid)
  m.finish(scene, 'trees')
  district(far)
  far.finish(scene, 'distant')
  solid(13, 15, 8, 96, 0.1)
}
