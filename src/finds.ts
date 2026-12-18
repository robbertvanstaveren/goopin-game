import type { Batch, Vec } from './environment/geometry'
import { plus, randomStream, unit } from './environment/geometry'

export type Find =
  | 'lantern'
  | 'battery'
  | 'radio'
  | 'wire'
  | 'kettle'
  | 'stove'
  | 'blanket'
  | 'pillow'
  | 'hammer'
  | 'nails'
  | 'planks'
  | 'paint'
  | 'jam'
  | 'apples'
  | 'teddy'
  | 'compass'

export const findIds: readonly Find[] = [
  'lantern',
  'battery',
  'radio',
  'wire',
  'kettle',
  'stove',
  'blanket',
  'pillow',
  'hammer',
  'nails',
  'planks',
  'paint',
  'jam',
  'apples',
  'teddy',
  'compass',
]

// Local space: x/z centered on 0, lowest point at y = 0, front (player side) is -Z.

// Upright cylinder or cone frustum (cap on top only).
const cyl = (m: Batch, x: number, y: number, z: number, r: number, h: number, c: number, s = 12, t = r) =>
  m.rod([x, y, z], [x, y + h, z], r, t, c, s)

// Closed tube between two points (cap at both ends).
const tube = (m: Batch, a: Vec, b: Vec, r: number, c: number, s = 8) => {
  m.rod(a, b, r, r, c, s)
  m.rod(plus(a, unit(plus(b, a, -1)), 0.003), a, r, r, c, s)
}

const wire = (m: Batch, a: Vec, b: Vec, r: number, c: number) => m.rod(a, b, r, r, c, 4)
const blob = (m: Batch, x: number, y: number, z: number, rx: number, ry: number, rz: number, c: number) =>
  m.clump([x, y, z], rx, ry, rz, c, 8)

function lantern(m: Batch) {
  const red = 0xb8301f,
    dark = 0x2e2420,
    glass = 0xffd98a
  cyl(m, 0, 0, 0, 0.098, 0.025, dark)
  cyl(m, 0, 0.025, 0, 0.088, 0.06, red, 12, 0.08)
  cyl(m, 0, 0.085, 0, 0.07, 0.2, glass, 12, 0.062)
  cyl(m, 0, 0.1, 0, 0.073, 0.012, 0xe8a23a, 12) // glass collar ring
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      wire(m, [sx * 0.058, 0.085, sz * 0.058], [sx * 0.05, 0.285, sz * 0.05], 0.008, red)
  cyl(m, 0, 0.285, 0, 0.09, 0.04, red, 12, 0.04)
  cyl(m, 0, 0.325, 0, 0.036, 0.05, dark, 8, 0.03)
  cyl(m, 0, 0.375, 0, 0.05, 0.012, red, 12, 0.05)
  wire(m, [-0.09, 0.29, 0], [-0.06, 0.46, 0], 0.007, dark)
  wire(m, [0.09, 0.29, 0], [0.06, 0.46, 0], 0.007, dark)
  wire(m, [-0.065, 0.46, 0], [0.065, 0.46, 0], 0.007, dark)
  blob(m, 0, 0.465, 0, 0.012, 0.012, 0.012, 0xc9a24a)
}

function battery(m: Batch) {
  const yellow = 0xf0bd2a
  m.box(0, 0.1, 0, 0.2, 0.2, 0.12, yellow)
  m.box(0, 0.21, 0, 0.215, 0.025, 0.135, 0x2b2926)
  m.box(0, 0.06, -0.0615, 0.2, 0.09, 0.004, 0x2b2926)
  m.box(0, 0.15, -0.0615, 0.17, 0.02, 0.004, 0xc7571f)
  // bolt mark
  m.box(0.01, 0.12, -0.0625, 0.02, 0.03, 0.003, 0xe0701d)
  m.box(-0.005, 0.145, -0.0625, 0.02, 0.025, 0.003, 0xe0701d)
  m.box(-0.07, 0.06, -0.064, 0.03, 0.006, 0.003, 0xf0bd2a)
  m.box(0.07, 0.06, -0.064, 0.03, 0.006, 0.003, 0xf0bd2a)
  m.box(0.07, 0.06, -0.064, 0.006, 0.03, 0.003, 0xf0bd2a)
  for (const x of [-0.06, 0.06]) {
    cyl(m, x, 0.222, 0, 0.022, 0.03, 0xaeb1ae, 8, 0.018)
    cyl(m, x, 0.222, 0, 0.026, 0.01, 0x777b78, 8)
  }
  m.box(-0.098, 0.1, -0.02, 0.006, 0.18, 0.05, 0xfff0a0) // worn highlight
  m.box(0.07, 0.025, -0.0615, 0.05, 0.03, 0.004, 0x8a6d1a) // scuff
}

function radio(m: Batch) {
  const teal = 0x2f9a93,
    deep = 0x1d5754
  m.box(0, 0.11, 0, 0.36, 0.22, 0.12, teal)
  m.box(0, 0.006, 0, 0.37, 0.012, 0.125, 0x1b2b2a)
  m.box(-0.06, 0.11, -0.0615, 0.18, 0.15, 0.004, deep)
  for (let i = 0; i < 6; i++) m.box(-0.06, 0.056 + i * 0.022, -0.064, 0.16, 0.007, 0.003, 0x82cbc1)
  m.box(0.1, 0.16, -0.0615, 0.1, 0.05, 0.004, 0xf1e4b8)
  m.box(0.11, 0.16, -0.065, 0.004, 0.046, 0.003, 0xc2362a)
  for (let i = 0; i < 5; i++) m.box(0.065 + i * 0.019, 0.138, -0.065, 0.003, 0.01, 0.002, 0x4a3b22)
  for (const x of [0.075, 0.135]) {
    m.rod([x, 0.075, -0.06], [x, 0.075, -0.088], 0.019, 0.017, 0xefe3c4, 8)
    m.box(x, 0.075, -0.09, 0.004, 0.026, 0.002, 0x5a4a30)
  }
  wire(m, [-0.12, 0.22, 0], [-0.12, 0.285, 0], 0.01, 0x1c2a29)
  wire(m, [0.12, 0.22, 0], [0.12, 0.285, 0], 0.01, 0x1c2a29)
  m.box(0, 0.29, 0, 0.26, 0.022, 0.026, 0x1c2a29)
  m.rod([0.15, 0.22, 0.03], [0.09, 0.52, 0.07], 0.007, 0.004, 0xd3d6d2, 4)
  blob(m, 0.09, 0.525, 0.07, 0.012, 0.012, 0.012, 0xd3d6d2)
  m.box(-0.17, 0.12, 0, 0.012, 0.03, 0.1, 0x1d5754)
}

function wireSpool(m: Batch) {
  const wood = 0x8d6a42,
    cu = 0xc9743a
  cyl(m, 0, 0, 0, 0.17, 0.022, wood, 16)
  cyl(m, 0, 0.268, 0, 0.17, 0.022, wood, 16)
  cyl(m, 0, 0.022, 0, 0.07, 0.246, 0x6b4c2e, 12)
  const rings = 8
  for (let i = 0; i < rings; i++) {
    const y = 0.025 + (i * 0.24) / rings
    cyl(m, 0, y, 0, 0.128, 0.24 / rings, i % 2 ? 0xb5622c : cu, 16)
  }
  cyl(m, 0, 0.268, 0, 0.05, 0.003, 0x3a2a1a, 12) // axle hole
  for (let i = 0; i < 4; i++)
    m.box(0.15 * Math.cos(i * 1.57), 0.292, 0.15 * Math.sin(i * 1.57), 0.02, 0.003, 0.02, 0x5f4328)
  // loose end trailing toward the player
  m.rod([0.0, 0.1, -0.128], [0.03, 0.012, -0.24], 0.01, 0.01, cu, 4)
  m.rod([0.03, 0.012, -0.24], [0.1, 0.012, -0.27], 0.01, 0.01, cu, 4)
  m.rod([0.1, 0.012, -0.27], [0.13, 0.012, -0.285], 0.007, 0.007, 0xe7b583, 4)
}

function kettle(m: Batch) {
  const blue = 0x3b78bb,
    navy = 0x16365f,
    black = 0x1c1c1e
  cyl(m, 0, 0, 0, 0.155, 0.02, navy, 16)
  cyl(m, 0, 0.02, 0, 0.15, 0.19, blue, 16, 0.108)
  cyl(m, 0, 0.21, 0, 0.1, 0.012, navy, 16, 0.1)
  cyl(m, 0, 0.222, 0, 0.088, 0.03, 0x2f66a3, 16, 0.05)
  blob(m, 0, 0.26, 0, 0.022, 0.02, 0.022, black)
  m.rod([0, 0.07, -0.12], [0, 0.2, -0.205], 0.05, 0.022, blue, 8)
  m.rod([0, 0.2, -0.205], [0, 0.208, -0.215], 0.026, 0.026, navy, 8)
  const hp: Vec[] = [
    [-0.125, 0.17, 0],
    [-0.1, 0.31, 0],
    [0.1, 0.31, 0],
    [0.125, 0.17, 0],
  ]
  for (let i = 0; i < 3; i++) m.rod(hp[i], hp[i + 1], 0.009, 0.009, black, 4)
  m.box(0, 0.31, 0, 0.14, 0.024, 0.026, 0x5b3a22)
  // chipped enamel + speckles
  m.box(0.1, 0.045, -0.118, 0.025, 0.02, 0.006, 0x2b2b2d)
  m.box(-0.06, 0.1, -0.13, 0.018, 0.016, 0.005, 0xf3efe2)
  m.box(0.045, 0.14, -0.108, 0.03, 0.012, 0.005, 0x8fb8e6)
}

function stove(m: Batch) {
  const red = 0xc2392b
  m.box(-0.03, 0.065, 0, 0.3, 0.13, 0.21, red)
  m.box(-0.03, 0.132, 0, 0.3, 0.008, 0.21, 0x7d2018)
  m.box(-0.03, 0.065, -0.1065, 0.26, 0.09, 0.004, 0x8d281d)
  cyl(m, -0.03, 0.132, 0, 0.055, 0.04, 0x2c2b2a, 12, 0.07)
  cyl(m, -0.03, 0.172, 0, 0.03, 0.006, 0x8a4a1c, 12)
  for (const [dx, dz] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const) {
    m.box(-0.03 + dx * 0.075, 0.185, dz * 0.075, dx ? 0.05 : 0.014, 0.012, dz ? 0.05 : 0.014, 0xb4b7b6)
  }
  for (const [dx, dz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const)
    m.box(-0.03 + dx * 0.1, 0.162, dz * 0.1, 0.014, 0.05, 0.014, 0xb4b7b6)
  m.rod([-0.12, 0.07, -0.108], [-0.12, 0.07, -0.135], 0.022, 0.02, 0x2c2b2a, 8)
  m.box(-0.12, 0.07, -0.137, 0.004, 0.034, 0.003, 0xe8d08a)
  // gas canister + hose
  cyl(m, 0.2, 0, 0, 0.05, 0.19, 0xd6c25f, 12)
  cyl(m, 0.2, 0.19, 0, 0.05, 0.012, 0x777b78, 12, 0.03)
  cyl(m, 0.2, 0.202, 0, 0.022, 0.025, 0x2c2b2a, 8)
  cyl(m, 0.2, 0.06, 0, 0.0505, 0.07, 0xb23a2a, 12)
  m.rod([0.15, 0.1, -0.02], [0.12, 0.1, -0.02], 0.012, 0.012, 0x2c2b2a, 8)
}

function blanket(m: Batch) {
  const cols = [
    0xa8412e, 0x23412f, 0xa8412e, 0xe2d2a4, 0x3f6b4f, 0xa8412e, 0x23412f, 0xe2d2a4, 0xa8412e, 0x3f6b4f,
  ]
  const L = 0.56,
    r = 0.11,
    n = cols.length,
    seg = L / n
  for (let i = 0; i < n; i++) {
    const x0 = -L / 2 + i * seg
    m.rod([x0, r + 0.006, 0], [x0 + seg, r + 0.006, 0], r, r, cols[i], 12)
  }
  m.rod([-L / 2 + 0.003, r + 0.006, 0], [-L / 2, r + 0.006, 0], r, r, 0xe2d2a4, 12)
  for (const x of [-0.17, 0.17])
    m.rod([x - 0.012, r + 0.006, 0], [x + 0.012, r + 0.006, 0], r + 0.006, r + 0.006, 0x6b4528, 12)
  for (const x of [-0.17, 0.17]) m.box(x, 0.116, -0.118, 0.016, 0.03, 0.006, 0xc9a24a)
  // spiral roll ends
  const e = L / 2 + 0.002
  const ends: [number, number][] = [
    [0.11, 0xe2d2a4],
    [0.085, 0xa8412e],
    [0.06, 0xe2d2a4],
    [0.04, 0x3f6b4f],
    [0.02, 0xa8412e],
  ]
  ends.forEach(([rr, c], i) => {
    m.rod([e + i * 0.0006, r + 0.006, 0], [e + 0.001 + i * 0.0006, r + 0.006, 0], rr, rr, c, 12)
    m.rod([-e - i * 0.0006, r + 0.006, 0], [-e - 0.001 - i * 0.0006, r + 0.006, 0], rr, rr, c, 12)
  })
  // fringe
  for (let i = 0; i < 6; i++) m.box(0.285, 0.015 + i * 0.003, -0.07 + i * 0.027, 0.03, 0.006, 0.012, 0xe2d2a4)
}

function pillow(m: Batch) {
  const cols = [0xe9dab5, 0x3f7088]
  const n = 9,
    w = 0.05
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) / ((n - 1) / 2)
    const bulge = 1 - u * u
    const h = 0.08 + 0.085 * bulge
    const d = 0.26 + 0.06 * bulge
    m.box((i - (n - 1) / 2) * w, h / 2, 0, w - 0.002, h, d, cols[i % 2])
    // flat caps slightly rounded on the front and back
    m.box((i - (n - 1) / 2) * w, h * 0.45, -d / 2 - 0.004, w - 0.004, h * 0.8, 0.012, shadeCol(cols[i % 2]))
    m.box((i - (n - 1) / 2) * w, h * 0.45, d / 2 + 0.004, w - 0.004, h * 0.8, 0.012, shadeCol(cols[i % 2]))
  }
  blob(m, 0, 0.158, 0, 0.022, 0.012, 0.022, 0xc9a24a)
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) blob(m, sx * 0.235, 0.0175, sz * 0.16, 0.022, 0.02, 0.022, 0xb8512f)
  m.box(0.1, 0.1 + 0.07 * (1 - 0.0625) * 0.1, -0.12, 0.05, 0.004, 0.05, 0xc6b389)
}
const shadeCol = (c: number) =>
  (((c >> 16) * 0.85) << 16) | ((((c >> 8) & 255) * 0.85) << 8) | ((c & 255) * 0.85) | 0

function hammer(m: Batch) {
  const steel = 0x80868a
  m.rod([-0.22, 0.03, 0], [0.17, 0.03, 0], 0.022, 0.017, 0xbb8750, 8)
  tube(m, [-0.22, 0.03, 0], [-0.1, 0.03, 0], 0.024, 0x7a2f22, 8)
  tube(m, [-0.12, 0.03, 0], [-0.1, 0.03, 0], 0.026, 0xd9c48a, 8)
  tube(m, [0.17, 0.03, -0.125], [0.17, 0.03, -0.05], 0.03, 0xaab0b3, 8)
  tube(m, [0.17, 0.03, -0.05], [0.17, 0.03, 0.04], 0.027, 0x6c7175, 8)
  m.box(0.17, 0.0285, 0.07, 0.042, 0.052, 0.05, steel)
  m.box(0.17, 0.025, 0.11, 0.032, 0.044, 0.04, steel)
  m.box(0.17, 0.02, 0.145, 0.022, 0.034, 0.035, steel)
  m.box(0.17, 0.0035, 0.11, 0.008, 0.007, 0.07, 0x34383a)
  m.box(0.17, 0.0595, -0.01, 0.022, 0.003, 0.05, 0xa5602f) // rust
  m.box(-0.02, 0.0505, 0, 0.1, 0.002, 0.004, 0x8a5a30) // grain
}

function nails(m: Batch) {
  const card = 0xc99a55,
    steel = 0xb4b8ba
  const rnd = randomStream(11)
  m.box(0, 0.005, 0, 0.26, 0.01, 0.17, 0x8f6a35)
  m.box(0, 0.04, -0.08, 0.26, 0.08, 0.01, card)
  m.box(-0.125, 0.04, 0, 0.01, 0.08, 0.17, card)
  m.box(0.125, 0.04, 0, 0.01, 0.08, 0.17, card)
  m.box(0, 0.05, 0.08, 0.26, 0.1, 0.01, card)
  blob(m, 0, 0.046, 0, 0.11, 0.04, 0.065, 0x6d7276)
  for (let i = 0; i < 18; i++) {
    const x = (rnd() - 0.5) * 0.19,
      z = (rnd() - 0.5) * 0.1
    const dx = (rnd() - 0.5) * 0.06,
      dz = (rnd() - 0.5) * 0.06
    const top: Vec = [x + dx, 0.15 + rnd() * 0.02, z + dz]
    m.rod([x, 0.07, z], top, 0.004, 0.004, steel, 4)
    m.box(top[0], top[1] + 0.003, top[2], 0.013, 0.005, 0.013, 0xd0d3d4)
  }
  m.box(0, 0.04, -0.0855, 0.17, 0.056, 0.004, 0xb8402c)
  m.box(0, 0.04, -0.088, 0.13, 0.034, 0.003, 0xf0e2b8)
  m.box(-0.02, 0.046, -0.0905, 0.07, 0.006, 0.002, 0x3a2a1a)
  m.box(-0.01, 0.032, -0.0905, 0.05, 0.006, 0.002, 0x3a2a1a)
  m.quad(
    [-0.13, 0.1, 0.085],
    [0.13, 0.1, 0.085],
    [0.12, 0.2, 0.14],
    [-0.12, 0.2, 0.14],
    0x9a7138,
    [0, 0.5, -0.85],
    0xd9ae66,
  )
  // spilled nails
  m.rod([0.16, 0.005, -0.06], [0.23, 0.005, -0.09], 0.005, 0.005, steel, 4)
  m.rod([0.17, 0.005, -0.1], [0.25, 0.005, -0.1], 0.005, 0.005, steel, 4)
  m.rod([0.15, 0.005, -0.13], [0.2, 0.005, -0.17], 0.005, 0.005, steel, 4)
  m.box(0.23, 0.004, -0.09, 0.012, 0.008, 0.012, 0xd0d3d4)
  m.box(0.25, 0.004, -0.1, 0.012, 0.008, 0.012, 0xd0d3d4)
}

function planks(m: Batch) {
  const wood = [0xba8a54, 0xa07040, 0xc89a62, 0x8f6338, 0xb08048]
  const rope = 0xdcc48f
  const t = 0.035
  const bottom: [number, number, number][] = [
    [-0.11, 0.55, 0],
    [0, 0.52, 1],
    [0.11, 0.55, 2],
  ]
  for (const [z, len, ci] of bottom) {
    m.box((ci - 1) * 0.01, t / 2, z, len, t, 0.1, wood[ci])
    m.box((ci - 1) * 0.01 + len / 2 + 0.001, t / 2, z, 0.004, t, 0.1, 0x6e4a28)
  }
  const top: [number, number, number][] = [
    [-0.055, 0.5, 3],
    [0.055, 0.55, 4],
  ]
  for (const [z, len, ci] of top) {
    m.box(0.01 * (ci - 3.5), t * 1.5, z, len, t, 0.1, wood[ci])
    m.box(0.01 * (ci - 3.5) + len / 2 + 0.001, t * 1.5, z, 0.004, t, 0.1, 0x6e4a28)
  }
  m.box(0.1, 0.0705, -0.055, 0.035, 0.002, 0.025, 0x74502c)
  m.box(-0.12, 0.0705, 0.055, 0.03, 0.002, 0.02, 0x74502c)
  for (const x of [-0.16, 0.16]) {
    m.box(x, 0.0725, 0, 0.02, 0.005, 0.22, rope)
    for (const s of [-1, 1]) {
      m.box(x, 0.0525, s * 0.108, 0.02, 0.037, 0.005, rope)
      m.box(x, 0.037, s * 0.1325, 0.02, 0.005, 0.055, rope)
      m.box(x, 0.0175, s * 0.163, 0.02, 0.036, 0.005, rope)
    }
    m.box(x, 0.0025, 0, 0.02, 0.005, 0.32, rope)
  }
  blob(m, -0.16, 0.078, 0.0, 0.022, 0.014, 0.022, 0xc9ac72)
  m.rod([-0.16, 0.078, 0.01], [-0.19, 0.074, 0.07], 0.005, 0.004, rope, 4)
  m.rod([-0.16, 0.078, -0.01], [-0.2, 0.076, -0.05], 0.005, 0.004, rope, 4)
}

function paint(m: Batch) {
  const green = 0x2f9a52
  cyl(m, 0, 0, 0, 0.1, 0.24, 0xb9b9ae, 16)
  cyl(m, 0, 0.045, 0, 0.1035, 0.15, green, 16)
  m.box(0, 0.12, -0.104, 0.09, 0.07, 0.004, 0xf0e6c4)
  m.box(0, 0.12, -0.107, 0.06, 0.02, 0.003, 0x1f6a38)
  cyl(m, 0, 0.24, 0, 0.108, 0.02, 0xd0d0c5, 16)
  cyl(m, 0, 0.26, 0, 0.085, 0.003, 0x38b061, 16)
  cyl(m, 0, 0.0, 0, 0.102, 0.006, 0x8a8c85, 16)
  // drips running down from the lid
  m.box(-0.06, 0.2, -0.084, 0.026, 0.1, 0.012, green)
  m.box(-0.06, 0.145, -0.088, 0.018, 0.012, 0.012, green)
  m.box(0.07, 0.215, -0.074, 0.02, 0.07, 0.012, green)
  const arc: Vec[] = [
    [-0.108, 0.22, 0],
    [-0.085, 0.36, 0],
    [0.085, 0.36, 0],
    [0.108, 0.22, 0],
  ]
  for (let i = 0; i < 3; i++) m.rod(arc[i], arc[i + 1], 0.007, 0.007, 0x35373a, 4)
  m.box(0, 0.36, 0, 0.1, 0.016, 0.02, 0x7a5030)
}

function jam(m: Batch) {
  const red = 0xa81f30
  cyl(m, 0, 0, 0, 0.088, 0.17, red, 16, 0.088)
  cyl(m, 0, 0.0, 0, 0.09, 0.012, 0xe9b9b8, 16)
  cyl(m, 0, 0.17, 0, 0.088, 0.015, 0xe9c0bf, 16, 0.07)
  cyl(m, 0, 0.185, 0, 0.07, 0.03, red, 16, 0.068)
  m.box(-0.06, 0.09, -0.06, 0.012, 0.11, 0.012, 0xff9a9f)
  m.box(0, 0.085, -0.0885, 0.1, 0.09, 0.004, 0xf0e2b8)
  blob(m, 0, 0.085, -0.0925, 0.028, 0.026, 0.004, 0xc6222f)
  blob(m, 0, 0.115, -0.0935, 0.014, 0.006, 0.004, 0x3f7a35)
  m.box(0, 0.052, -0.0925, 0.07, 0.006, 0.003, 0x6b4a2a)
  cyl(m, 0, 0.212, 0, 0.073, 0.014, 0xc9a24a, 16)
  // gingham cloth cap
  cyl(m, 0, 0.226, 0, 0.115, 0.01, 0xf0e2b8, 16, 0.082)
  cyl(m, 0, 0.236, 0, 0.083, 0.012, 0xf0e2b8, 16, 0.06)
  for (let i = -2; i <= 2; i++) {
    m.box(i * 0.022, 0.2495, 0, 0.01, 0.002, 0.12 - Math.abs(i) * 0.02, 0xc6322f)
    m.box(0, 0.25, i * 0.022, 0.12 - Math.abs(i) * 0.02, 0.002, 0.01, 0xc6322f)
  }
  cyl(m, 0, 0.19, 0, 0.0765, 0.007, 0x7a5a35, 16) // string
}

function apples(m: Batch) {
  const reds = [0xc82f2a, 0xb3241f, 0xd8453a, 0xc22c25]
  blob(m, 0, 0.1, 0, 0.14, 0.12, 0.12, 0xc9a671)
  const spots: [number, number, number, number][] = [
    [-0.06, 0.155, -0.02, 0],
    [0.06, 0.165, 0.0, 1],
    [0.0, 0.17, 0.05, 2],
    [0.0, 0.15, -0.07, 3],
  ]
  for (const [x, y, z, ci] of spots) {
    blob(m, x, y + 0.055 * 0.83, z, 0.055, 0.055, 0.055, reds[ci])
    m.rod([x, y + 0.095, z], [x + 0.005, y + 0.125, z], 0.004, 0.003, 0x4a3018, 4)
  }
  m.leaf([0.06, 0.28, 0], [0.065, 0.285, 0.03], [0.1, 0.3, 0.02], 0x4f8a3a)
  m.leaf([-0.055, 0.265, -0.02], [-0.05, 0.268, 0.01], [-0.095, 0.285, 0.0], 0x4f8a3a)
  m.rod([0, 0.132, 0], [0, 0.148, 0], 0.112, 0.112, 0x7a5430, 12) // drawstring band
  m.box(0, 0.14, -0.112, 0.03, 0.03, 0.01, 0x7a5430)
  m.rod([0.01, 0.13, -0.115], [0.03, 0.07, -0.12], 0.004, 0.004, 0x7a5430, 4)
  m.box(-0.1, 0.1, -0.07, 0.03, 0.05, 0.004, 0xa8844d) // burlap patch
  blob(m, 0.21, 0.046, -0.07, 0.055, 0.055, 0.055, 0xb3241f)
  m.rod([0.21, 0.1, -0.07], [0.215, 0.12, -0.07], 0.004, 0.003, 0x4a3018, 4)
}

function teddy(m: Batch) {
  const fur = 0xb98e5c,
    light = 0xd9bc8c,
    dark = 0x2a1d14
  blob(m, 0, 0.1, 0.0, 0.11, 0.12, 0.1, fur)
  blob(m, 0, 0.1, -0.012, 0.075, 0.09, 0.09, light)
  for (const s of [-1, 1]) {
    blob(m, s * 0.075, 0.05, -0.1, 0.055, 0.06, 0.07, fur) // legs
    blob(m, s * 0.075, 0.055, -0.15, 0.036, 0.035, 0.03, light) // foot pads
    blob(m, s * 0.125, 0.145, -0.03, 0.04, 0.06, 0.045, fur) // arms
    blob(m, s * 0.06, 0.315, 0.0, 0.034, 0.034, 0.025, fur) // ears
    blob(m, s * 0.06, 0.315, -0.016, 0.018, 0.018, 0.012, 0x8a6040)
    m.box(s * 0.032, 0.27, -0.083, 0.014, 0.014, 0.01, s < 0 ? dark : 0x4a3a28)
  }
  blob(m, 0, 0.255, 0, 0.088, 0.085, 0.085, fur) // head
  blob(m, 0, 0.222, -0.065, 0.04, 0.032, 0.035, light) // muzzle
  m.box(0, 0.238, -0.103, 0.022, 0.014, 0.008, dark) // nose
  m.box(0, 0.22, -0.103, 0.004, 0.02, 0.004, dark)
  // worn right eye: sewn cross rather than a button
  m.box(0.032, 0.27, -0.0895, 0.016, 0.003, 0.002, 0x7a1f1a)
  m.box(0.032, 0.27, -0.0895, 0.003, 0.016, 0.002, 0x7a1f1a)
  // scarf and patch
  m.rod([0, 0.17, -0.005], [0, 0.192, -0.005], 0.082, 0.082, 0xa23a35, 12)
  m.box(0.05, 0.03 + 0.1, -0.1075, 0.05, 0.05, 0.004, 0xd0a23a)
  m.box(0.05, 0.13, -0.1105, 0.04, 0.003, 0.002, 0x6b4a1a)
  m.box(0.05, 0.13, -0.1105, 0.003, 0.04, 0.002, 0x6b4a1a)
  m.box(-0.045, 0.092, -0.1, 0.02, 0.012, 0.004, 0xe3d2a4) // stuffing tuft
}

function compass(m: Batch) {
  const brass = 0xbf8f3c,
    face = 0xf0e4c0
  cyl(m, 0, 0, 0, 0.15, 0.04, brass, 16)
  cyl(m, 0, 0.04, 0, 0.128, 0.004, 0x7a5a22, 16)
  cyl(m, 0, 0.044, 0, 0.118, 0.003, face, 16)
  cyl(m, 0, -0.0, 0.0, 0.152, 0.008, 0x8d6a2a, 16)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    const r0 = i % 3 ? 0.092 : 0.082,
      r1 = 0.108
    m.rod(
      [Math.sin(a) * r0, 0.0485, Math.cos(a) * r0],
      [Math.sin(a) * r1, 0.0485, Math.cos(a) * r1],
      0.004,
      0.004,
      0x3a2a1a,
      4,
    )
  }
  const t = 0.55,
    s: Vec = [Math.sin(t), 0, Math.cos(t)],
    p: Vec = [Math.cos(t), 0, -Math.sin(t)]
  const at = (f: number, g: number): Vec => [s[0] * f + p[0] * g, 0.052, s[2] * f + p[2] * g]
  m.quad(at(0.09, 0), at(0, 0.014), [0, 0.052, 0], at(0, -0.014), 0xc2362a, [0, 1, 0])
  m.quad(at(-0.09, 0), at(0, -0.014), [0, 0.052, 0], at(0, 0.014), 0x4b5156, [0, 1, 0])
  cyl(m, 0, 0.048, 0, 0.008, 0.008, 0xd9b45a, 8)
  // crown knob and ring on the near-back edge
  cyl(m, 0, 0.012, 0.155, 0.016, 0.04, brass, 8)
  m.rod([0, 0.02, 0.19], [0, 0.021, 0.2], 0.03, 0.03, brass, 12)
  m.rod([0, 0.02, 0.188], [0, 0.021, 0.2], 0.018, 0.018, 0x2a1d14, 12)
  // open lid standing behind
  m.rod([0, 0.14, 0.19], [0, 0.14, 0.168], 0.14, 0.14, brass, 16)
  m.rod([0, 0.14, 0.169], [0, 0.14, 0.1675], 0.115, 0.115, 0xe0c27a, 16)
  m.box(0, 0.14, 0.1668, 0.004, 0.2, 0.002, 0xa87a2a)
  m.box(0, 0.015, 0.165, 0.06, 0.03, 0.03, 0x8d6a2a) // hinge
}

const draw: Record<Find, (m: Batch) => void> = {
  lantern,
  battery,
  radio,
  wire: wireSpool,
  kettle,
  stove,
  blanket,
  pillow,
  hammer,
  nails,
  planks,
  paint,
  jam,
  apples,
  teddy,
  compass,
}

export function drawFind(m: Batch, id: Find): void {
  draw[id](m)
}
