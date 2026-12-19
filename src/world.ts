import { brambles, type CaneBatch } from './environment/bramble'
import { west } from './environment/west'
import { towpath } from './environment/towpath'
import { Glass } from './environment/glass'
import type { Scene } from '@babylonjs/core/scene'
import {
  Batch,
  type Obstacle,
  type Vec,
  tau,
  up,
  mix,
  shade,
  unit,
  randomStream,
  offset,
} from './environment/geometry'
import { Leaves, limb, fronds } from './environment/leaves'
import { greenhouse } from './environment/allotment'
import { district } from './environment/district'

const pathCenter = (z: number) => -1.05 * Math.sin(Math.max(0, Math.min(1, z / 15)) * Math.PI)
const pathDistance = (x: number, z: number) =>
  Math.min(
    Math.hypot(x - pathCenter(z), Math.max(0, z - 33)) - 1.05,
    // Market lane, foundry road and the return route past the lock.
    Math.hypot(Math.max(-53 - x, 0, x + 1), z - 8.8 - 0.86 * Math.sin(x * 0.29)) - 1.22,
    Math.hypot(Math.max(-54 - x, 0, x + 6), z - 22.1 - 0.63 * Math.cos(x * 0.17)) - 1.46,
    Math.hypot(Math.max(-52 - x, 0, x + 4), z - 35.84 + 0.89 * Math.cos(x * 0.21)) - 1.21,
    Math.hypot(x + 39 + 0.75 * Math.sin(z * 0.29), Math.max(3 - z, 0, z - 48)) - 1.46,
    Math.hypot(x + 12 + 0.82 * Math.sin(z * 0.24), Math.max(8 - z, 0, z - 38)) - 1.09,
    Math.hypot(x + 26, Math.max(10 - z, 0, z - 39)) - 1.03,
    Math.hypot(x + 51, Math.max(10 - z, 0, z - 39)) - 1.18,
    Math.hypot(x - 5.3 + 0.64 * Math.cos(z * 0.27), Math.max(18 - z, 0, z - 44)) - 1.11,
    Math.hypot(x + 6, Math.max(31 - z, 0, z - 47)) - 1.02,
    Math.hypot(Math.max(-6 - x, 0, x - 6), z - 40) - 0.96,
    Math.hypot(Math.max(-12 - x, 0, x - 6), z - 31) - 0.92,
    Math.hypot((x - 1) * 0.86, z - 1) - 3,
    Math.hypot(Math.max(-x, 0, x - 6), z - 15) - 0.78,
    Math.hypot(x - 6, Math.max(15 - z, 0, z - 21)) - 0.92,
  )
const indoor = (x: number, z: number) =>
  (x > -3.55 && x < 3.55 && z > 16.9 && z < 27.1) ||
  (x < -2.4 && x > -9.6 && z > 41.9 && z < 48.1) ||
  (x < -43 && x > -57 && z > 28 && z < 44) ||
  (x < -19 && x > -34 && z > 2 && z < 16) ||
  (x < -43 && x > -57 && z > 1 && z < 16)
const groundDist = (x: number, z: number) =>
  pathDistance(x, z) + 0.13 * Math.sin(z * 1.6) + 0.14 * Math.sin(z * 4.6 - x * 4)
const clamp = (t: number) => Math.max(0, Math.min(1, t))

function ground(m: Batch) {
  const rand = randomStream(97021)
  const nx = 206,
    nz = 194
  for (let i = 0; i <= nz; i++)
    for (let j = 0; j <= nx; j++) {
      const x = 9 - (nx - j) * 0.36,
        z = i * 0.36 - 10
      const verge = groundDist(x, z)
      const patch =
        Math.sin(x * 0.71 + z) * 0.22 +
        Math.sin(z * 2.35 - x * 1.48) * 0.14 +
        Math.cos(z * 4 + x) * 0.06 +
        rand() * 0.28
      const vergeMix = indoor(x, z) ? 0 : clamp(0.46 + verge * 1.3 + patch * 0.72)
      const edge = Math.min(Math.hypot(x - 4.8, z - 2.8), Math.hypot(x + 3.1, z - 1.6))
      const contact = 0.67 + 0.33 * clamp((edge - 0.44) * 0.46)
      // R stores contact shading, G is the grass blend and B is reserved.
      const color =
        (Math.round(255 * contact * (0.9 + rand() * 0.1)) << 16) |
        (Math.max(1, Math.round(vergeMix * 255)) << 8) |
        255
      const k = m.vertex([x, 0, z], up, color)
      if (i > 0 && j > 0) m.join(k, k - (nx + 1), k - (nx + 2), k - 1)
    }
  m.box(-33, -0.15, 23, 84, 0.19, 96, 0x607041)
  m.box(-5, -0.05, 52, 28, 0.08, 29, 0x617249)
  m.box(-5, -0.05, -22, 28, 0.08, 24, 0x617249)
}

// Small details are distributed by surface. Keep props and the walking line free.
function meadow(m: Batch, leaves: Leaves) {
  const rand = randomStream(23761)
  for (let i = 0; i < 24500; i++) {
    const x = i < 9000 ? -15 + rand() * 24 : -62 + rand() * 71,
      z = i < 9000 ? -5 + rand() * 39 : -6 + rand() * 61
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
    const h = (0.09 + rand() * 0.22) * (0.39 + clamp(d) * 0.82) * (tall ? 2.36 : 1)
    const angle = rand() * tau
    if (h > 0.08)
      for (let j = 0; j < 2; j++) {
        const t = angle + j * Math.PI * 0.5
        leaves.plant(
          3,
          offset(p, 0, -0.019, 0),
          offset(p, Math.sin(angle) * 0.079, h * 0.92, 0),
          t,
          0.37 + h * 1.07,
          shade(c, 1.26),
          0.64,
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
        m.clump(t, 0.021, 0.012, 0.021, rand() < 0.8 ? 0xf8edcc : 0xf9bd29, 5)
      }
    }
  }
}

function shrub(m: Batch, leaves: Leaves, center: Vec, r: number, rand: () => number, near = false) {
  const count = near ? 64 : 9
  const base = mix(0x244a31, 0x59753a, rand())
  m.clump(center, r * 0.68, r * 0.51, r * 0.68, shade(base, 0.71))
  for (let i = 0; i < count; i++) {
    const a = rand() * tau,
      u = Math.cos(a),
      v = Math.sin(a)
    const b = rand() * 1.41 - 0.34,
      dr = Math.sqrt(Math.max(0, 1 - b * b))
    const p = offset(center, r * u * dr * 0.71, r * b * 0.74, r * v * dr * 0.71)
    const col = mix(base, 0xa0ad4a, b * 0.3 + rand() * 0.31)
    const side = rand() * tau
    const scale = near ? 0.68 : r * 1.12
    if (!near || i % 4 === 0)
      leaves.plant(1, offset(p, 0, -scale * 0.48, 0), offset(p, 0, scale * 0.48, 0), side, scale, col, 0.64)
    if (!near) continue
    const tip = offset(p, u * dr * 0.65, b * 0.38 + 0.03, v * dr * 0.65)
    const start = offset(center, 0, -r * 0.4, 0)
    if (i % 3 === 0)
      limb(
        m,
        start,
        offset(start, u * 0.43, 0.5, v * 0.43),
        offset(p, 0, 0.39, 0),
        tip,
        0.027,
        0.009,
        0x62462d,
        3,
        4,
      )
    for (let j = 0; j < 3; j++) {
      const delta = j * 0.21
      const root = offset(p, u * dr * delta, 0.14 * rand(), v * dr * delta)
      leaves.plant(
        0,
        root,
        offset(root, u * 0.32 + 0.23 - rand() * 0.46, 0.38 - rand() * 0.72, v * 0.32 + 0.23 - rand() * 0.46),
        a + Math.PI / 2 + rand() * 1.8 - 0.9,
        0.32 + rand() * 0.23,
        shade(col, 0.94 + rand() * 0.21),
      )
    }
    if (i % 3 === 0 && rand() < 0.52) {
      const berry = offset(p, u * dr * 0.48, 0.02, v * dr * 0.48)
      m.rod(tip, berry, 0.008, 0.007, 0x645535, 4)
      for (let j = 0; j < 8; j++)
        m.clump(
          offset(berry, rand() * 0.128, -rand() * 0.128, rand() * 0.12),
          0.033,
          0.036,
          0.033,
          rand() < 0.65 ? 0x49243a : 0xaa4235,
          5,
        )
    }
  }
}

function willow(m: Batch, leaves: Leaves, solid: Obstacle, blades: CaneBatch) {
  const rand = randomStream(7652),
    wood = 0x77583b
  solid(4.8, 2.8, 1.25, 1.23, 4.35)
  const base: Vec = [4.81, -0.2, 2.86],
    fork: Vec = [3.03, 3.54, 2.63]
  limb(m, base, [4.44, 1.64, 3.17], [4.32, 2.26, 2.61], fork, 0.815, 0.43, wood, 18, 38)
  // Exposed twisted roots and moss along the damp side of the trunk.
  for (let j = 0; j < 19; j++) {
    const a = (j * tau) / 19,
      c = Math.cos(a),
      s = Math.sin(a)
    const tip = offset(base, c * (1.12 + rand() * 0.53), 0.14, s * (1.12 + rand() * 0.49))
    const end = offset(base, -0.48 + c * 0.16, 1.32 + rand(), s * 0.16)
    limb(
      m,
      end,
      offset(base, c * 0.79, 1.02, s * 0.67),
      offset(tip, -c * 0.46, 0.35, -s * 0.59),
      tip,
      0.11 + rand() * 0.16,
      0.07,
      shade(wood, 0.76 + rand() * 0.35),
      8,
      7,
    )
    for (let k = 0; k < 4; k++) {
      const stem = offset(tip, rand() * 0.38 - 0.2, 0, rand() * 0.41 - 0.2)
      leaves.plant(
        0,
        stem,
        offset(stem, c * 0.25, 0.24 + rand() * 0.28, s * 0.25),
        a + Math.PI / 2,
        0.42,
        0x718530,
      )
    }
  }
  // Crooked horizontal branch frames the starting view between camp and allotments.
  const elbow: Vec = [4.15, 2.41, 2.89]
  const arch: Vec = [1.81, 3.38, 4.01]
  limb(m, elbow, [3.19, 3.07, 3.58], [2.46, 3.01, 3.44], arch, 0.46, 0.246, wood, 14, 24)
  const bough = limb(
    m,
    arch,
    [1.09, 3.93, 4.72],
    [-0.35, 3.36, 5.48],
    [-2.65, 4.16, 4.43],
    0.25,
    0.085,
    wood,
    14,
    15,
  )
  limb(m, arch, [1.25, 3.56, 4.85], [0.54, 3.05, 5.76], [-0.21, 3.66, 6.35], 0.16, 0.038, wood, 10, 9)
  // Knots with dark centres and twining ivy.
  for (const [x, y, z] of [
    [4.13, 1.27, 2.4],
    [3.86, 2.17, 2.5],
    [3.17, 3.12, 2.49],
  ]) {
    m.rod([x, y, z], [x - 0.16, y + 0.14, z - 0.19], 0.175, 0.113, wood, 12)
    m.rod([x - 0.16, y + 0.14, z - 0.19], [x - 0.17, y + 0.15, z - 0.201], 0.084, 0.081, 0x443321, 12)
  }
  for (let j = 0; j < 3; j++) {
    const a = 3.48 + j * 0.39
    for (let k = 0; k < 12; k++) {
      const y = k * 0.16
      const p: Vec = [
        4.83 - y * 0.24 + Math.cos(a + y * 0.48) * 0.76,
        y,
        2.89 + Math.sin(a + y * 0.48) * 0.76,
      ]
      leaves.plant(
        0,
        p,
        offset(p, 0.24 - rand() * 0.58, 0.29, 0.12 - rand() * 0.46),
        a + 0.63,
        0.31,
        mix(0x527131, 0x929743, rand()),
      )
    }
  }
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9,
      dx = Math.cos(a),
      dz = Math.sin(a)
    const crown = offset(fork, dx * (4.4 + rand()), 1 + rand() * 1.45, dz * 4.29)
    limb(
      m,
      fork,
      offset(fork, dx * 0.72, 1.53, dz * 0.89),
      offset(crown, -dx * 1.66, 0.47, -dz * 1.16),
      crown,
      0.31,
      0.095,
      wood,
      9,
      10,
    )
    for (let j = 0; j < 7; j++) {
      const center = offset(crown, rand() * 3 - 1.5, rand() * 0.94 - 0.31, rand() * 3 - 1.5)
      limb(
        m,
        crown,
        offset(crown, dx * 0.37, 0.21, dz * 0.37),
        offset(center, -dx * 0.32, 0.24, -dz * 0.29),
        center,
        0.073,
        0.018,
        wood,
        4,
        5,
      )
      for (let l = 0; l < 4; l++) {
        const p = offset(center, rand() * 1.8 - 0.9, rand() * 0.63, rand() * 1.6 - 0.8)
        leaves.plant(
          1,
          offset(p, 0, -0.52, 0),
          offset(p, 0, 0.91, 0),
          rand() * tau,
          1.92,
          mix(0x47612d, 0x798936, rand()),
        )
      }
      for (let k = 0; k < 5; k++) {
        const start = offset(center, rand() * 1.6 - 0.8, 0.17, rand() * 1.64 - 0.82)
        // Clip the hanging fronds above the central view down the path.
        const overPath = Math.abs(start[0]) < 1.9
        const clearance = Math.abs(start[0] - 1.84) < 0.64 ? 4.12 : overPath ? 3.4 : 2.27
        const len = Math.min(start[1] - clearance, 1.3 + rand() * 2.2)
        if (len <= 0) continue
        fronds(leaves, start, len, rand() * tau, mix(0x556e2e, 0x9ca842, rand()))
      }
    }
  }
  // A low lateral bough catches the morning light west of the camp.
  // Its open sprays break up the shadow at shoulder height.
  const westBranch: Vec = [-2.62, 3.88, -3.49]
  limb(m, [-5, 2.52, 1], [-4.3, 3.68, -0.46], [-3.91, 3.93, -2.61], westBranch, 0.122, 0.036, wood, 9, 9)
  const spray = randomStream(111)
  for (let i = 0; i < 5; i++) {
    const end = offset(westBranch, spray() * 0.95 - 0.4, spray() * 0.28 - 0.08, spray() * 1.08 - 0.52)
    m.rod(westBranch, end, 0.027, 0.009, wood, 5)
    leaves.plant(
      0,
      offset(end, 0, -0.63, 0),
      end,
      2.1 + spray() * 0.33,
      0.59,
      mix(0x66833c, 0x899f38, spray()),
    )
    fronds(leaves, end, 0.79 + spray() * 0.75, spray() * tau, 0x7d9835)
  }
  // Pendulous switches with individually curled blades at the edge of
  // the route. Attach the tips well above head height.
  const twigs = randomStream(557)
  for (let i = 0; i < 16; i++) {
    const t = i / 15
    const base = bough(1 - 0.39 * t)
    const len = 1.26 + twigs() * 0.52 - 0.52 * t
    const swing = twigs() * 0.47 - 0.23
    const at = (u: number): Vec =>
      offset(
        base,
        swing * u + 0.13 * (Math.sin(u * 3.2 + i) - Math.sin(i)),
        -u * len,
        0.32 * (Math.sin(i + u * 1.6) - Math.sin(i)),
      )
    for (let j = 1; j <= 16; j++) {
      const origin = at(j / 16)
      m.rod(at((j - 1) / 16), origin, 0.009, 0.005, 0x775436, 4)
      const yaw = twigs() * tau
      const bladeLength = 0.16 + twigs() * 0.19
      const color = mix(0x46601c, 0xa7ac43, twigs())
      let left = origin,
        right = origin
      for (let k = 1; k <= 4; k++) {
        const f = k * 0.25
        const reach = bladeLength * (0.68 * f - 0.28 * f * f)
        const center = offset(origin, Math.cos(yaw) * reach, -f * bladeLength, Math.sin(yaw) * reach)
        const w = 0.033 * Math.sin(f * Math.PI) ** 0.72
        const p = offset(center, -w * Math.sin(yaw), w * 0.25, w * Math.cos(yaw))
        const q = offset(center, w * Math.sin(yaw), -w * 0.25, -w * Math.cos(yaw))
        const normal = unit([Math.cos(yaw) * f, 0.68 - f * 0.16, Math.sin(yaw) * f])
        const root = shade(color, 0.72 + 0.091 * k),
          tip = shade(color, 0.84 + 0.094 * k)
        blades.join(
          blades.vertex(left, normal, root, f - 0.25, -1),
          blades.vertex(right, normal, root, f - 0.25, 1),
          blades.vertex(q, normal, tip, f, 1),
          blades.vertex(p, normal, tip, f, -1),
        )
        left = p
        right = q
      }
    }
  }
  // Shorter curtains hang directly above the player's route.
  for (let i = 0; i < 20; i++) {
    const x = rand() * 4 - 2.27
    fronds(
      leaves,
      [x, 3.86, 4.64 + rand() * 0.74],
      (0.61 + rand() * 0.56) * (x > 0.58 ? 0.44 : 1),
      rand() * 2 - 0.93,
      mix(0x526324, 0xacb445, rand()),
    )
  }
}

function woodland(m: Batch, far: Batch, leaves: Leaves, solid: Obstacle) {
  const rand = randomStream(1276)
  const noise = randomStream(355)
  const tree = (batch: Batch, x: number, z: number, h: number, near: boolean) => {
    const bark = mix(0x584638, 0x816649, rand())
    if (near) solid(x, z, 0.63, 0.63, h * 0.82)
    const bend = rand() - 0.5
    limb(
      batch,
      [x, -0.1, z],
      [x - bend * 0.42, h * 0.32, z + 0.02],
      [x + bend, h * 0.53, z + 0.17],
      [x + bend * 1.72, h * 0.81, z],
      h * 0.041,
      h * 0.017,
      bark,
      near ? 8 : 4,
      near ? 11 : 6,
    )
    for (let j = 0; j < 6; j++) {
      const a = j * 2.2 + x,
        r = (1 - j / 8) * h * 0.31
      const p: Vec = [
        x + r * Math.cos(a) + bend * 1.53,
        h * (0.64 + j * 0.053 + rand() * 0.12),
        z + r * Math.sin(a),
      ]
      const start: Vec = [x + bend * 0.66, h * (0.38 + j * 0.046), z]
      limb(
        batch,
        start,
        offset(start, 0, h * 0.125, 0),
        offset(p, -Math.cos(a) * 0.5, -1, -Math.sin(a) * 0.5),
        p,
        h * 0.024,
        0.043,
        bark,
        near ? 6 : 3,
        5,
      )
      const color = mix(0x334f3c, 0x798c3a, rand())
      // A dark core of crossed leaf sprays lets pinholes of sky through.
      for (const turn of [a, a + 1.57]) {
        leaves.plant(
          1,
          offset(p, 0, -h * 0.147, 0),
          offset(p, 0, h * 0.128, 0),
          turn,
          h * 0.34,
          shade(color, 0.74),
        )
      }
      const count = near ? 13 : 5
      for (let k = 0; k < count; k++) {
        const q = offset(p, (rand() - 0.5) * h * 0.34, (rand() - 0.5) * h * 0.23, (rand() - 0.5) * h * 0.29)
        const w = h * (near ? 0.31 : 0.46)
        leaves.plant(
          1,
          offset(q, 0, -w * 0.49, 0),
          offset(q, 0, w * 0.5, 0),
          rand() * tau,
          w * 1.18,
          shade(color, 0.91 + rand() * 0.44),
          0.65,
        )
      }
    }
  }
  for (const [x, z, h] of [
    [-5, 1, 6.4],
    [-8, 6, 7.5],
    [-5, 12, 7.7],
    [-13, 17, 7.2],
    [-7, 26, 6.1],
    [7.8, 11, 6.1],
    [7.8, 29, 4.42],
    [-14, -3, 7.5],
    [5, -5, 7.2],
  ])
    tree(m, x, z, h, true)
  for (const [x, z] of [
    [-16, 2],
    [-16, 12],
    [-19, 20],
    [-36, 15],
    [-39, 50],
    [-29, 50],
    [-45, 49],
    [-58, 24],
    [-14, 45],
    [-13, 51],
    [3, 48],
    [-2, 38],
    [-19, 27],
    [-32, 24],
    [-47, 18],
    [-55, -2],
    [-33, -3],
    [-28, -1],
    [-35, 39],
    [-17, 39],
  ]) {
    tree(m, x, z, 5.3 + rand() * 3.6, true)
    for (let j = 0; j < 5; j++)
      shrub(m, leaves, [x + rand() * 3 - 1.5, 0.42, z + rand() * 3 - 1.5], 0.9 + rand() * 0.64, rand)
  }
  for (let i = 0; i < 17; i++) {
    tree(far, -63 - rand() * 4, i * 4 - 9, 6 + rand() * 7, false)
    tree(far, -60 + rand() * 68, -12 - rand() * 6, 5 + rand() * 6, false)
    tree(far, -63 + rand() * 71, 56 + rand() * 6, 5 + rand() * 4, false)
  }
  for (let i = 0; i < 50; i++) {
    shrub(far, leaves, [-62, 0.15 + rand() * 0.43, i * 1.3 - 9], 1.03 + rand() * 0.69, rand)
    if (i < 30) {
      shrub(
        far,
        leaves,
        [i * 2.39 - 62, 0.21 + rand() * 0.62, -7 - rand() * 0.55],
        1.23 + rand() * 0.71,
        rand,
      )
      shrub(far, leaves, [i * 2.39 - 62, 0.1 + rand() * 0.34, 55 + rand() * 0.6], 0.83 + rand() * 0.93, rand)
    }
  }
  // Soft bands of trees beyond the hedge hide the horizon between trunks.
  for (let j = 0; j < 52; j++) {
    const x = noise() * 79 - 65
    const h = 2 + noise() * 4
    const tint = mix(0x3e5946, 0x697b4f, noise())
    for (const [x0, z0, yaw] of [
      [x, 59 + noise() * 4, 0],
      [x, -16 - noise() * 4, 0],
      [-65 - noise() * 4, x + 58, Math.PI * 0.5],
    ]) {
      const size = h + 1.6
      leaves.plant(1, [x0, -1, z0], [x0, size, z0], yaw, 7, tint, 0.83)
      leaves.plant(
        1,
        [x0 - 0.57, -1, z0 - 0.4],
        [x0 - 0.57, size * 0.77, z0 - 0.4],
        yaw + 0.77,
        7,
        tint,
        0.83,
      )
    }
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
    shrub(m, leaves, [x, r * 0.46, z], r, rand, true)
    solid(x, z, r * 1.46, r * 1.45, r * 1.19)
  }
  for (let j = 0; j < 124; j++) {
    const x = rand() * 24 - 16,
      z = rand() * 36 - 3
    if (groundDist(x, z) < 0.28 || Math.abs(x) < 4.8 || (x > 4 && z < 23 && z > 12)) continue
    shrub(m, leaves, [x, 0.07, z], rand() * 0.55 + 0.41, rand)
  }
}

export function buildWorld(scene: Scene, solid: Obstacle) {
  const m = new Batch(),
    far = new Batch(),
    glass = new Glass(),
    leaves = new Leaves()
  ground(m)
  m.finish(scene, 'ground')
  meadow(m, leaves)
  m.finish(scene, 'detail')
  greenhouse(m, glass, leaves, solid)
  m.finish(scene, 'greenhouse')
  const vehicles = new Batch()
  const masonry = new Batch()
  const panes = new Batch()
  west(m, vehicles, masonry, panes, leaves, solid)
  vehicles.finish(scene, 'vehicles')
  towpath(m, leaves, solid)
  m.finish(scene, 'structures')
  glass.finishGlass(scene)
  woodland(m, far, leaves, solid)
  m.finish(scene, 'woodland')
  const blades = brambles()
  const canopy = new Leaves()
  willow(m, canopy, solid, blades)
  blades.finish(scene, 'brambles')
  const foliage = leaves.finishLeaves(scene)
  const crown = canopy.mesh(scene, 'canopy')
  crown.material?.dispose()
  crown.material = foliage
  crown.freezeWorldMatrix()
  m.finish(scene, 'trees')
  district(far, masonry, panes)
  masonry.finish(scene, 'masonry')
  panes.finish(scene, 'panes')
  far.finish(scene, 'distant')
  solid(13, 15, 8, 96, 0.1)
}
