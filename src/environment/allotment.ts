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
  for (const x of [-3.5, -1.5]) m.box(x, 0.59, 13, 0.104, 1.18, 0.104, timber)
  for (let i = 0; i < 11; i++) m.box(-3.5 + i * 0.2, 0.56, 13, 0.013, 1.09, 0.013, wire)
  for (let i = 1; i <= 6; i++) m.box(-2.5, i * 0.18, 13, 2, 0.014, 0.014, wire)
  solid(-2.5, 13, 2, 0.09, 1.15)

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
          if (rand() > 0.16)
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
        if (rand() > 0.14)
          glass.quad([x, y, z], [x, y, z + 1], [x, y + 0.87, z + 1], [x, y + 0.87, z], 0x97b9ad, [0, 1, 0])
      }
      if (rand() > 0.27)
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
}
