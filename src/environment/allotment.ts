import type { Leaves } from './leaves'
import { Batch, type Obstacle, type Vec, tau, randomStream, offset, shade, mix } from './geometry'

export function greenhouse(m: Batch, glass: Batch, leaves: Leaves, solid: Obstacle) {
  const rand = randomStream(7923)
  const wear = randomStream(96)
  const frame = 0x48635a,
    rust = 0x955032,
    timber = 0x856445,
    wire = 0x605847
  const ivy = (start: Vec, length: number) => {
    let node = start
    for (let i = 0; i < length; i++) {
      const end = offset(node, wear() * 0.145 - 0.067, -0.109, wear() * 0.072 - 0.036)
      m.rod(node, end, 0.014, 0.013, 0x514f28, 3)
      const dx = (i % 2 === 0 ? 1 : -1) * (0.109 + wear() * 0.103)
      const tip = offset(end, dx, -0.12, -0.07)
      leaves.plant(0, node, tip, dx * 2.85, 0.238, mix(0x466229, 0x9c9b3b, wear()))
      node = end
    }
  }
  const post = (x: number, z: number, h: number) => {
    m.box(x, h / 2, z, 0.085, h, 0.085, frame)
    m.box(x, 0.25, z, 0.12, 0.5, 0.12, rust)
    m.box(x, h - 0.14, z, 0.1, 0.14, 0.1, 0x76513f)
    for (let i = 0; i < 7; i++)
      m.box(x, wear() * h, z, 0.09, 0.04 + wear() * 0.21, 0.09, wear() < 0.35 ? 0x78462d : 0x506557)
  }
  const tomato = (x: number, y: number, z: number, h: number, fruit: boolean) => {
    const stem: Vec = [x, y, z]
    m.rod(stem, [x, y + h, z], 0.02, 0.01, 0x637039, 4)
    for (let j = 0; j < h * 11; j++) {
      const a = j * 2.39 + x + z,
        l = 0.1 + rand() * 0.25
      const p = offset(stem, 0, j * 0.09, 0)
      const tip = offset(p, Math.cos(a) * l, wear() * 0.21 - 0.035, Math.sin(a) * l)
      const c = mix(0x466131, 0x8e9b43, rand())
      leaves.plant(
        0,
        p,
        offset(tip, Math.cos(a) * 0.11, 0.03, Math.sin(a) * 0.11),
        a + Math.PI * 0.5,
        0.34,
        shade(c, 1.14),
      )
      if (fruit && rand() < 0.28)
        m.clump(offset(tip, 0, -0.08, 0), 0.074, 0.08, 0.074, rand() > 0.2 ? 0xd34520 : 0xd58722)
    }
  }
  // Old wire fence. The detachable rain sheet is placed by the game.
  // The damaged run on the right carries the orange sheet. The break in
  // the middle leaves the muddy trail open all the way to the doorway.
  for (const [x0, x1] of [
    [-4.1, -1.62],
    [1.11, 3.47],
    [3.47, 5.63],
  ]) {
    const span = x1 - x0
    const base = (t: number): Vec => [
      x0 + span * t,
      1.18 - 0.117 * Math.sin(t * Math.PI),
      13 + 0.056 * Math.sin(6 * t),
    ]
    for (const x of [x0, x1]) {
      const tip: Vec = [x + 0.057 * Math.sin(9 * x), 1.29 + 0.086 * Math.cos(17 * x), 13]
      m.rod([x, -0.01, 13], tip, 0.077, 0.061, timber, 7)
      for (let j = 0; j < 4; j++)
        m.rod([x - 0.061, 1 + j * 0.029, 13], [x + 0.064, 1.025 + j * 0.029, 13], 0.016, 0.016, 0xa89672, 5)
    }
    for (let i = 0; i < 14; i++) {
      const a = base(i / 14),
        b = base((i + 1) / 14)
      m.rod([a[0], 0.07, a[2]], a, 0.008, 0.007, wire, 4)
      for (let j = 1; j <= 6; j++) {
        m.rod([a[0], (a[1] * j) / 6, a[2]], [b[0], (b[1] * j) / 6, b[2]], 0.009, 0.008, wire, 4)
      }
    }
    solid((x0 + x1) / 2, 13, span, 0.13, 1.18)
  }

  // Pitched greenhouse and front/back gables.
  for (const z of [17, 27]) {
    const front = z === 17
    for (const s of [-1, 1]) {
      const span = front ? 2 : 3.5
      const x = s * (3.5 - span / 2)
      solid(x, z, span, 0.13, 2.95)
      m.box(x, 0.18, z, span, 0.36, 0.15, 0x88543f)
      for (let i = 0; i < 5; i++) {
        const px = s * (3.5 - i * 0.5)
        post(px, z, 2.94 + i * 0.195)
        if (i === 4) break
        for (let j = 0; j < 3; j++) {
          const y = 0.38 + j * 0.87
          if (rand() > 0.32)
            glass.box(px - s * 0.25, y + 0.43, z, 0.47, 0.86, 0.009, rand() < 0.4 ? 0x9ca468 : 0x9fc8b3)
        }
      }
      for (const y of [0.37, 1.24, 2.11, 2.98]) m.box(x, y, z, span, 0.054, 0.072, frame)
      for (let j = 0; j < 21; j++) {
        const px = 1 + wear() * 2.49
        const p: Vec = [px * s, 4.32 - px * 0.389, z - 0.116]
        leaves.plant(
          0,
          offset(p, 0, 0.17, 0),
          offset(p, s * 0.24, -0.25, -0.16),
          s * 0.13,
          0.47,
          mix(0x42633a, 0x8a9436, wear()),
        )
        if (j % 4 === 0) ivy(p, 2 + Math.floor(wear() * 9))
      }
      for (let row = 0; row < 2; row++)
        for (let j = 0; j < 5; j++) {
          m.box(
            x + s * (j - 2) * (span / 5),
            row * 0.15 + 0.09,
            z,
            span / 5 - 0.019,
            0.134,
            0.173,
            mix(0x6e3f2a, 0xa96d4d, wear()),
          )
        }
      for (const row of [1.24, 2.11, 2.98]) {
        const a: Vec = [s * 1.52, row - 0.04, z - 0.015]
        glass.leaf(a, offset(a, s * 0.43, 0, 0), offset(a, s * 0.19, -0.36, 0), 0xc7d6c6, [0, 0.7, -0.71])
      }
      m.rod([0, 4.34, z], [s * 3.55, 2.95, z], 0.09, 0.09, frame, 5)
      m.rod([0, 3, z], [s * 1.45, 3.7, z], 0.045, 0.045, rust, 5)
    }
    if (!front) {
      post(0, z, 4.34)
      glass.box(0, 1.65, z, 3, 2.6, 0.01, 0x98b5a5)
      for (const x of [-0.75, 0.75]) m.box(x, 1.67, z, 0.034, 2.62, 0.041, frame)
      for (const y of [1.24, 2.11]) m.box(0, y, 26.98, 3, 0.04, 0.05, frame)
      for (const x of [-1.57, -1.23, 1.68, 1.21, 0.86]) ivy([x, 3, 26.91], 8 + wear() * 12)
    }
    m.box(0, 3, z, 3, 0.1, 0.11, frame)
    m.box(0, 3.63, z, 0.11, 1.4, 0.11, frame)
    for (let i = 0; i < 12; i++)
      tomato(-3.35 + (i % 2) * 5.5 + rand() * 1.25, 0, z - 0.2, 0.45 + rand() * 2.9, false)
  }
  m.box(0, 4.32, 22, 0.135, 0.14, 10.15, frame)
  for (const s of [-1, 1]) {
    const x = 3.5 * s
    solid(x, 22, 0.15, 10, 3)
    m.box(x, 0.18, 22, 0.16, 0.36, 10, 0x8c5841)
    for (const y of [0.36, 1.24, 2.11, 2.98]) m.box(x, y, 22, 0.1, 0.056, 10, frame)
    m.box(x / 2, 3.66, 22, 0.065, 0.075, 10, frame)
    for (let j = 0; j < 10; j++) {
      const z = 17 + j
      post(x, z, 3)
      m.rod([x, 2.96, z], [0, 4.34, z], 0.064, 0.064, frame, 5)
      for (let k = 0; k < 3; k++) {
        const y = k * 0.87 + 0.37
        if (rand() > 0.3)
          glass.quad([x, y, z], [x, y, z + 1], [x, y + 0.87, z + 1], [x, y + 0.87, z], 0x97b9ad, [0, 1, 0])
      }
      // Storm-damaged roof: extra bays stay open so the rafters read against the sky.
      if (
        rand() > 0.27 &&
        !(s < 0 && (j === 3 || j === 4 || j === 8)) &&
        !(s > 0 && (j === 6 || j === 7 || j === 1))
      )
        glass.quad([x, 2.98, z], [x, 2.98, z + 1], [0, 4.34, z + 1], [0, 4.34, z], 0xb8c9bc, [0, 1, 0])
      if (j % 3 === 0) m.rod([x, 0.32, z], [x, 2.98, z + 1], 0.035, 0.035, rust, 5)
      if (j === 5 || j === 1) continue
      const xp = 2.98 * s
      m.box(xp, 0.18, z + 0.5, 0.8, 0.36, 0.96, shade(timber, 0.75 + rand() * 0.3))
      for (const dx of [-0.38, 0.38]) m.box(xp + dx, 0.37, z + 0.5, 0.07, 0.08, 0.98, timber)
      m.box(xp, 0.36, z + 0.5, 0.7, 0.02, 0.94, 0x453526)
      solid(xp, z + 0.5, 0.8, 0.98, 0.46)
      for (let i = 0; i < 3; i++)
        tomato(xp + rand() * 0.24, 0.37, z + 0.14 + i * 0.3, 0.4 + rand() * 1.8, true)
    }
  }

  // Potting bench with a clear central surface for the two interactable objects.
  solid(0, 24, 3.6, 0.85, 0.9)
  for (const x of [-1.66, 1.66])
    for (const z of [23.67, 24.33]) m.box(x, 0.42, z, 0.115, 0.85, 0.115, 0x654533)
  for (let i = 0; i < 5; i++) {
    m.box(0, 0.865, 23.66 + i * 0.17, 3.6, 0.07, 0.163, shade(timber, 0.75 + rand() * 0.3))
    m.box(0, 0.22, 23.68 + i * 0.16, 3.35, 0.052, 0.154, 0x665038)
  }
  for (const z of [23.64, 24.36]) m.box(0, 0.78, z, 3.48, 0.13, 0.09, frame)
  // Soil smudges, chipped paint and rivets.
  for (let i = 0; i < 84; i++) {
    const x = wear() * 3.43 - 1.715
    m.box(
      x,
      0.737 + wear() * 0.087,
      23.593,
      0.016 + wear() * 0.078,
      0.009 + wear() * 0.022,
      0.006,
      wear() < 0.55 ? 0x815035 : 0x6b8165,
    )
    if (Math.abs(x) > 1.05) m.clump([x, 0.901, 23.6 + wear() * 0.78], 0.047, 0.008, 0.025, 0x463323, 5)
  }
  for (const x of [-1.68, -1.61, 1.68, 1.61])
    m.rod([x, 0.78, 23.595], [x, 0.78, 23.582], 0.018, 0.018, 0xa09b76)
  for (const x of [-1.43, -1.29, -1.12, 1.61]) ivy([x, 0.9, 23.57], 2 + wear() * 4)
  // Nested clay pots beside a half-empty tray of seedlings.
  for (const [x, z, r, stack] of [
    [-1.31, 24, 0.17, 3],
    [-0.96, 23.89, 0.12, 1],
    [0.49, 23.87, 0.15, 2],
  ]) {
    for (let i = 0; i < stack; i++) {
      const y = 0.244 + i * 0.081
      m.rod([x, y, z], [x, y + r * 1.46, z], r * 0.72, r, 0xad623d, 10)
      m.rod([x, y + r * 1.46, z], [x, y + r * 1.76, z], r * 1.08, r * 1.08, 0xcb7f52, 10)
      m.rod([x, y + r * 1.76, z], [x, y + r * 1.76 + 0.006, z], r * 0.88, r * 0.88, 0x4a2d24, 10)
    }
  }
  m.box(-0.25, 0.331, 23.96, 0.81, 0.174, 0.47, 0x996c49)
  m.box(-0.25, 0.419, 23.96, 0.77, 0.007, 0.43, 0x463524)
  for (const x of [-0.52, -0.38, -0.16]) tomato(x, 0.425, 23.94, 0.09 + wear() * 0.1, false)
  for (const i of [0, 1, 2]) {
    m.box(1.09, 0.289 + i * 0.119, 23.96, 0.73, 0.079, 0.47, 0x977044)
    m.box(0.777, 0.425, 23.96, 0.047, 0.36, 0.41, 0x795237)
    m.box(1.4, 0.425, 23.96, 0.047, 0.36, 0.41, 0x795237)
  }
  m.box(1.09, 0.415, 23.715, 0.204, 0.077, 0.016, 0xbcb393)
  // Mossy old planter and a battered zinc watering can.
  const x = -1.52,
    z = 24.17
  m.rod([x, 0.9, z], [x, 1.19, z], 0.13, 0.185, 0xb46a42, 12)
  m.rod([x, 1.19, z], [x, 1.25, z], 0.2, 0.2, 0xd18c60, 12)
  m.rod([x, 1.25, z], [x, 1.255, z], 0.175, 0.175, 0x543728, 12)
  tomato(x, 1.25, z, 0.53, false)
  ivy([x + 0.09, 1.23, z - 0.2], 4)
  const zinc = 0x507774
  m.rod([1.37, 0.91, 24.12], [1.37, 1.27, 24.12], 0.196, 0.178, zinc, 14)
  for (const y of [0.91, 1.24]) m.rod([1.37, y, 24.12], [1.37, y + 0.035, 24.12], 0.199, 0.199, 0x8d5739, 14)
  m.rod([1.37, 1.276, 24.12], [1.37, 1.28, 24.12], 0.161, 0.161, 0x2a3432, 12)
  m.rod([1.21, 1.02, 24.12], [0.92, 1.31, 24.12], 0.065, 0.032, zinc)
  m.rod([0.92, 1.31, 24.12], [0.854, 1.376, 24.12], 0.037, 0.096, 0xa67443, 10)
  const handle = (a: number): Vec => [1.37 + 0.189 * Math.cos(a), 1.22 + 0.243 * Math.sin(a), 24.12]
  for (let i = 0; i < 10; i++)
    m.rod(handle((i * Math.PI) / 10), handle(((i + 1) * Math.PI) / 10), 0.018, 0.018, zinc)
  for (let i = 0; i < 54; i++) {
    const px = wear() * 4.6 - 2.3,
      pz = 17.3 + wear() * 9.1
    if (Math.abs(px) < 0.6) continue
    m.leaf(
      [px, 0.005, pz],
      [px + 0.08, 0.008, pz + 0.106],
      [px + 0.23, 0.008, pz + 0.24 * wear()],
      mix(0x676735, 0xb68640, wear()),
    )
  }
  for (let z = 18; z < 27; z += 2) {
    m.rod([-3.5, 3, z], [3.5, 3, z], 0.032, 0.032, frame)
    for (let k = 0; k < 14; k++) {
      const x = rand() * 6.6 - 3.3
      leaves.plant(
        0,
        [x, 3.16, z],
        [x + 0.16, 2.85 + Math.sin((k * tau) / 14) * 0.09, z - 0.32],
        x * 0.21,
        0.65,
        mix(0x435f30, 0x92a048, rand()),
      )
      if (Math.abs(x) > 1.52 && wear() < 0.46) ivy([x, 2.96, z], wear() * 8 + 2)
      if (rand() < 0.37)
        for (let j = 0; j < 7; j++) {
          const r = j < 4 ? 0.071 : 0.038
          m.clump(
            [x + Math.sin(j * 2.6) * r, 2.88 - j * 0.038, z + Math.cos(j * 2.6) * r],
            0.057,
            0.069,
            0.056,
            0x684457,
            5,
          )
        }
    }
  }
  derelict(m, glass, leaves)
}

// Extra deterministic dressing: rusted roof ribs, broken ridge, vines, soil, collapsed fence and yard debris.
// Uses its own random stream so the original layout and item coordinates are unchanged.
function derelict(m: Batch, glass: Batch, leaves: Leaves) {
  const r = randomStream(60417)
  const span = (a: number, b: number) => a + (b - a) * r()
  const iron = 0x5a4a3c,
    rustA = 0x8a4a2c,
    rustB = 0xb06a3a,
    frame = 0x48635a,
    timber = 0x7a5d41,
    soil = 0x4a3a2a,
    moss = 0x59693a
  const roofY = (x: number) => 4.34 - Math.abs(x) * 0.3886
  const leafCol = () => (r() < 0.12 ? mix(0x9a8a3a, 0x7a5a2e, r()) : mix(0x3d5a2c, 0x8a9440, r()))
  const vine = (from: Vec, step: Vec, n: number, wob: number) => {
    let p = from
    for (let i = 0; i < n; i++) {
      const q = offset(
        p,
        step[0] + (r() - 0.5) * wob,
        step[1] * (0.8 + r() * 0.4),
        step[2] + (r() - 0.5) * wob,
      )
      m.rod(p, q, 0.014, 0.012, 0x4c4a26, 3)
      for (let k = 0; k < 2; k++) {
        const a = r() * tau,
          l = 0.1 + r() * 0.16
        leaves.plant(
          0,
          q,
          offset(q, Math.cos(a) * l, -0.06 - r() * 0.1, Math.sin(a) * l),
          a,
          0.22 + r() * 0.2,
          leafCol(),
        )
      }
      p = q
    }
  }
  const tuft = (x: number, z: number, h: number, col: number, y = 0) => {
    for (let i = 0; i < 5; i++) {
      const a = r() * tau,
        l = h * (0.5 + r() * 0.6),
        w = 0.025 + r() * 0.02
      const bx = x + Math.cos(a) * 0.04,
        bz = z + Math.sin(a) * 0.04
      m.leaf(
        [bx, y, bz],
        [bx + w * Math.cos(a + 1.57), y, bz + w * Math.sin(a + 1.57)],
        [bx + Math.cos(a) * l * 0.5, y + l, bz + Math.sin(a) * l * 0.5],
        mix(col, 0xb0a060, r() * 0.35),
      )
    }
  }

  // Roof: glazing bars (some broken), dangling rafters, split ridge cap and finials.
  for (const s of [-1, 1])
    for (let j = 0; j < 10; j++)
      for (const q of [0.33, 0.66]) {
        if (r() < 0.14) continue
        const z = 17 + j + q
        const t = r() > 0.25 ? 0 : span(0.5, 2.8)
        const droop = t === 0 ? 0 : 0.12
        m.rod(
          [s * 3.5, 3.0, z],
          [s * t, roofY(t) + 0.03 - droop, z],
          0.015,
          0.012,
          r() < 0.5 ? rustA : 0x56685c,
          4,
        )
      }
  for (const [s, j] of [
    [-1, 3],
    [1, 6],
    [-1, 8],
    [1, 2],
    [1, 7],
  ])
    m.rod(
      [0, 4.3, 17 + j],
      [s * span(0.6, 1.1), span(3.0, 3.5), 17.08 + j],
      0.045,
      0.03,
      r() < 0.5 ? rustA : frame,
      5,
    )
  m.rod([0, 4.46, 17.2], [0, 4.46, 20.9], 0.055, 0.055, rustA, 6)
  m.rod([0, 4.44, 22.4], [0, 4.42, 26.8], 0.055, 0.055, rustA, 6)
  m.rod([0, 4.46, 20.9], [0.22, 4.1, 21.45], 0.05, 0.04, rustB, 5)
  m.rod([0, 4.44, 22.4], [-0.25, 4.0, 21.9], 0.05, 0.04, rustB, 5)
  for (const z of [17, 27]) m.rod([0, 4.38, z], [0, 5.05, z], 0.05, 0.01, iron, 5)
  for (let i = 0; i < 10; i++) {
    if (i === 3 || i === 4) continue
    const z = 17.5 + i
    m.rod([0, 4.46, z], [0, 4.6 + r() * 0.06, z], 0.03, 0.004, iron, 4)
  }
  // Half-collapsed ridge lantern.
  {
    const z0 = 18.4,
      z1 = 20.2
    for (const s of [-1, 1])
      for (const z of [z0, z1]) {
        m.rod([s * 0.55, 4.34, z], [s * 0.55, 4.98, z], 0.035, 0.03, frame, 5)
        m.rod([s * 0.62, 4.95, z], [0, 5.45, z], 0.03, 0.025, s < 0 ? rustA : frame, 5)
      }
    for (const s of [-1, 1]) m.rod([s * 0.58, 4.98, z0], [s * 0.58, 4.98, z1], 0.03, 0.03, frame, 5)
    m.rod([0, 5.47, z0 - 0.2], [0, 5.5, z1 + 0.2], 0.04, 0.04, rustA, 5)
    glass.quad([0.55, 4.4, z0], [0.55, 4.4, z1], [0.55, 4.95, z1], [0.55, 4.95, z0], 0xb8c9bc, [1, 0, 0])
    glass.quad([0.62, 4.98, z0], [0.62, 4.98, z1], [0.05, 5.43, z1], [0.05, 5.43, z0], 0xa9c2b3, [0, 1, 0])
    glass.leaf([-0.6, 5.0, z0], [-0.6, 5.0, z0 + 0.5], [-1.1, 4.75, z0 + 0.2], 0xb4c8b8)
  }
  // Leaning iron stovepipe.
  m.rod([-1.9, 3.5, 25.6], [-1.98, 5.2, 25.62], 0.1, 0.095, iron, 8)
  m.rod([-1.98, 5.2, 25.62], [-1.62, 5.42, 25.7], 0.09, 0.09, rustA, 8)
  for (const y of [3.9, 4.5]) m.rod([-1.93, y, 25.6], [-1.94, y + 0.05, 25.6], 0.125, 0.125, rustB, 8)
  // Gutters and downpipes, partly fallen.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      if (r() < 0.22) continue
      const sag = r() < 0.3 ? 0.25 : 0
      m.rod([s * 3.66, 2.9, 17 + j], [s * 3.66, 2.9 - sag, 18 + j], 0.045, 0.045, 0x667064, 6)
    }
    for (const z of [17.05, 26.95])
      m.rod([s * 3.68, 0.1, z], [s * (3.66 + r() * 0.08), 2.85, z], 0.035, 0.035, 0x5d5a50, 5)
  }
  // Long walls: mid mullions, broken cross-bracing, rust streaks, algae stains, cracks, shards.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      const z = 17 + j
      if (r() > 0.1) m.box(s * 3.5, 1.67, z + 0.5, 0.07, 2.6, 0.05, frame)
      if (j % 3 === 1) m.rod([s * 3.5, 0.4, z + 1], [s * 3.5, span(1.5, 2.9), z + 0.2], 0.03, 0.03, rustA, 5)
      for (let k = 0; k < 2; k++) {
        const h = span(0.4, 1.6)
        m.box(s * 3.585, 2.9 - h / 2, z + r(), 0.012, h, 0.03, mix(0x6e5a44, 0x9a5a34, r()))
      }
    }
    for (let i = 0; i < 28; i++) {
      const z = 17.5 + r() * 9,
        y = 0.4 + r() * 2.4
      const w = span(0.15, 0.4),
        h = span(0.1, 0.4)
      glass.quad(
        [s * 3.512, y, z],
        [s * 3.512, y, z + w],
        [s * 3.512, y + h, z + w * 0.8],
        [s * 3.512, y + h, z + 0.05],
        mix(0x6a8a5e, 0x8a9660, r()),
        [s, 0, 0],
      )
    }
    for (let i = 0; i < 20; i++) {
      const c: Vec = [s * 3.515, span(0.6, 2.7), 17.4 + r() * 9.2]
      for (let k = 0; k < 4; k++) {
        const a = r() * tau,
          l = span(0.15, 0.4)
        m.rod(c, offset(c, 0, Math.sin(a) * l, Math.cos(a) * l), 0.004, 0.003, 0xcfd8cc, 3)
      }
    }
    for (let i = 0; i < 26; i++) {
      const y = [1.24, 2.11, 2.98][i % 3],
        z0 = 17 + r() * 9.8
      glass.leaf(
        [s * 3.5, y, z0],
        [s * 3.5, y, z0 + span(0.08, 0.16)],
        [s * 3.5, y - span(0.12, 0.3), z0 + 0.05],
        0xbdd0c3,
        [s, 0, 0],
      )
    }
    // Low brick/concrete sill with moss.
    for (let z = 17; z < 27; z += 0.5) {
      m.box(s * 3.62, 0.12, z + 0.25, 0.3, span(0.18, 0.34), 0.49, mix(0x7a6c5d, 0x8e7a63, r()))
      if (r() < 0.6) m.clump([s * 3.78, 0.1, z + r() * 0.5], span(0.14, 0.3), 0.1, span(0.15, 0.3), moss, 5)
    }
    // Climbers on outside wall and roof.
    for (let i = 0; i < 8; i++)
      vine([s * 3.66, 0, 17.4 + i * 1.15 + r() * 0.5], [0, 0.22, 0], 8 + Math.floor(r() * 4), 0.2)
    for (let i = 0; i < 6; i++)
      vine([s * 3.42, 0.35, 17.6 + i * 1.6 + r()], [0, 0.24, 0], 6 + Math.floor(r() * 4), 0.2)
    for (let i = 0; i < 7; i++) {
      const z = 17.3 + r() * 9.4
      vine([s * 3.55, 3.02, z], [-s * 0.4375, 0.17, 0.02], 4 + Math.floor(r() * 5), 0.12)
    }
    // Front/back gables.
    for (let i = 0; i < 5; i++) {
      vine([s * (1.7 + r() * 1.7), 0, 16.88], [0, 0.23, 0], 7 + Math.floor(r() * 5), 0.2)
      vine([s * (1.7 + r() * 1.7), 0, 27.12], [0, 0.23, 0], 6 + Math.floor(r() * 5), 0.2)
    }
    for (const z of [16.95, 27.05])
      m.clump([s * 3.45, 3.05, z], 0.32, 0.2, 0.2, mix(0x3d5a2c, 0x6c7d35, r()), 6)
  }
  // Interior floor: cracked slabs, spilled soil, weeds, glass under open bays.
  for (let z = 17.3; z < 26.7; z += 0.72)
    for (const x of [-0.3, 0.3]) {
      if (r() < 0.12) continue
      const cx = x + (r() - 0.5) * 0.08,
        cz = z + r() * 0.06
      m.quad(
        [cx - 0.27, 0.016, cz - 0.31],
        [cx - 0.27, 0.016, cz + 0.31],
        [cx + 0.27, 0.016, cz + 0.31],
        [cx + 0.27, 0.016, cz - 0.31],
        mix(0x6b665a, 0x8a7e68, r()),
        [0, 1, 0],
      )
    }
  for (let i = 0; i < 40; i++) {
    const s = r() < 0.5 ? -1 : 1,
      x = s * span(0.7, 2.5),
      z = 17.3 + r() * 9.4,
      w = span(0.2, 0.5)
    m.leaf([x, 0.014, z], [x + w, 0.014, z + 0.05], [x + w * 0.4, 0.014, z + w], mix(soil, 0x6a553a, r()))
    if (r() < 0.55) tuft(x + 0.1, z + 0.1, span(0.2, 0.5), 0x55703a)
  }
  for (let i = 0; i < 160; i++) {
    const x = span(-3.2, 3.2),
      z = 17.3 + r() * 9.4
    glass.leaf(
      [x, 0.02, z],
      [x + span(0.05, 0.14), 0.02, z + span(0, 0.1)],
      [x + 0.03, 0.02, z + span(0.08, 0.22)],
      0xc4d4c6,
    )
  }
  for (const s of [-1, 1])
    for (let j = 0; j < 10; j++) {
      if (j === 1 || j === 5) continue
      tuft(s * 2.98 + (r() - 0.5) * 0.6, 17.5 + j + r() * 0.8, span(0.25, 0.6), 0x55703a, 0.37)
      if (r() < 0.5) m.clump([s * 2.45, 0.05, 17.5 + j + r()], span(0.1, 0.2), 0.06, 0.12, soil, 5)
    }
  // Yard: leaning door, brick pile, barrels, glass stack, compost.
  m.quad([1.8, 0, 16.5], [2.8, 0, 16.5], [2.8, 2.0, 16.88], [1.8, 2.0, 16.88], timber, [0, 0, -1], 0x5a4533)
  for (const x of [2.1, 2.45, 2.75]) m.rod([x, 0.02, 16.49], [x, 2.0, 16.86], 0.025, 0.025, 0x4d3a2a, 4)
  for (let i = 0; i < 24; i++) {
    const lv = Math.floor(i / 8),
      k = i % 8
    m.box(
      -4.6 + (k % 4) * 0.24 + (lv % 2) * 0.1,
      0.05 + lv * 0.1,
      24 + Math.floor(k / 4) * 0.12,
      0.22,
      0.09,
      0.1,
      mix(0x7a4a38, 0x9a6045, r()),
    )
  }
  m.rod([4.7, 0, 20.3], [4.7, 0.9, 20.3], 0.34, 0.34, 0x7a4a30, 12)
  for (const y of [0.2, 0.7]) m.rod([4.7, y, 20.3], [4.7, y + 0.04, 20.3], 0.355, 0.355, 0x4d4036, 12)
  m.rod([4.7, 0.9, 20.3], [4.7, 0.91, 20.3], 0.3, 0.3, 0x2a2420, 12)
  m.rod([5.2, 0.3, 23.5], [6.1, 0.3, 23.9], 0.3, 0.3, 0x6c5a44, 12)
  for (let i = 0; i < 4; i++) {
    const z = 25.0 + i * 0.12
    glass.quad(
      [3.85 + i * 0.03, 0, z],
      [3.85 + i * 0.03, 0, z + 0.8],
      [3.72 + i * 0.03, 1.2, z + 0.8],
      [3.72 + i * 0.03, 1.2, z],
      0xa5c3b3,
      [1, 0, 0],
    )
  }
  for (let i = 0; i < 9; i++)
    m.clump(
      [5.0 + r() * 0.8, 0.2 + (i % 3) * 0.05, 21.5 + r() * 0.9],
      span(0.25, 0.5),
      0.22,
      span(0.25, 0.45),
      mix(soil, 0x6a553a, r()),
      6,
    )
  // Brambles and weedy thickets framing the sides.
  for (const [bx, bz] of [
    [-5.8, 15.5],
    [-6.8, 18],
    [5.6, 15.2],
    [6.4, 19],
    [5.9, 26],
    [-5.6, 27.5],
    [-6.2, 22],
    [6.8, 23.5],
  ])
    for (let i = 0; i < 6; i++) {
      const x = bx + (r() - 0.5) * 1.6,
        z = bz + (r() - 0.5) * 1.6
      for (let j = 0; j < 4; j++)
        leaves.plant(
          1,
          [x, -0.12, z],
          [x + 0.09, span(0.6, 1.08), z + 0.12],
          r() * tau,
          span(0.71, 1.15),
          mix(0x34502a, 0x59702f, r()),
          0.5,
        )
      leaves.plant(0, [x, 0.4, z], [x + span(-0.4, 0.4), 0.7, z + span(-0.4, 0.4)], r() * tau, 0.5, leafCol())
      if (r() < 0.5)
        m.clump([x + 0.1, 0.65, z + 0.2], 0.035, 0.035, 0.035, r() < 0.5 ? 0x2a1f2e : 0x7a2030, 4)
    }
  // Perimeter weeds, kept off the door approach.
  for (let i = 0; i < 260; i++) {
    const x = span(-7.2, 7.2),
      z = span(12.5, 29.5)
    if (Math.abs(x) < 3.7 && z > 16.8 && z < 27.2) continue
    if (Math.abs(x) < 2 && z < 17) continue
    tuft(x, z, span(0.2, 0.7), mix(0x4a6a32, 0x7a8a40, r()))
  }
  // Collapsed wire fence running west from the standing section.
  const fx = [-3.5, -4.55, -5.6, -6.65, -7.7],
    lean = [0, 0.06, 0.22, 0.5, 1.2],
    hts = [1.18, 1.1, 0.95, 0.62, 0.22]
  const pp = (i: number, f: number): Vec => [fx[i] - lean[i] * 0.4 * f, hts[i] * f, 13 + lean[i] * 0.5 * f]
  for (let i = 1; i < fx.length; i++) {
    m.rod(pp(i, 0), pp(i, 1), 0.055, 0.05, timber, 5)
    for (const f of [0.15, 0.38, 0.62, 0.85, 1]) {
      const a = pp(i - 1, f),
        b = pp(i, f),
        sag = 0.04 + r() * 0.08 + i * 0.03
      let prev = a
      for (let k = 1; k <= 4; k++) {
        const t = k / 4
        const p: Vec = [
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t - 4 * sag * t * (1 - t),
          a[2] + (b[2] - a[2]) * t,
        ]
        m.rod(prev, p, 0.006, 0.006, 0x605847, 3)
        prev = p
      }
    }
    for (let k = 1; k < 4; k++) {
      const t = k / 4
      const a = pp(i - 1, 0.15),
        b = pp(i - 1, 1),
        c = pp(i, 0.15),
        d = pp(i, 1)
      m.rod(
        [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, 13],
        [b[0] + (d[0] - b[0]) * t, b[1] + (d[1] - b[1]) * t - 0.05, 13],
        0.005,
        0.005,
        0x605847,
        3,
      )
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = span(-8.3, -6.4),
      z = 12.6 + r() * 1.2
    m.rod([x, 0.02, z], [x + span(-0.6, 0.6), 0.04, z + span(-0.5, 0.5)], 0.007, 0.007, 0x605847, 3)
  }
  for (let i = 0; i < 6; i++) vine([-3.5 - i * 0.9, 0, 13.05], [-0.04, 0.2, 0], 5, 0.14)
}
