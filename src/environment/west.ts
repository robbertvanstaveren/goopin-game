import type { Leaves } from './leaves'
import { limb } from './leaves'
import { type Batch, type Obstacle, type Vec, tau, randomStream, offset, shade, mix } from './geometry'

// Pickup anchor points (top surface height + 0.015). Nothing is modelled on them.
export const westSpots = {
  jam: { x: -31.2, y: 0.915, z: 10.3 },
  kettle: { x: -26.2, y: 0.915, z: 10.3 },
  paint: { x: -26.5, y: 0.965, z: 5 },
  radio: { x: -49.3, y: 0.515, z: 4.4 },
  battery: { x: -54, y: 0.515, z: 9 },
  teddy: { x: -44.2, y: 0.515, z: 6.5 },
  hammer: { x: -56.2, y: 0.965, z: 38 },
  nails: { x: -46, y: 0.815, z: 36 },
  planks: { x: -50, y: 0.515, z: 41.5 },
  apples: { x: -29, y: 0.735, z: 32.4 },
  blanket: { x: -28, y: 0.795, z: 40.5 },
  compass: { x: -24.55, y: 0.815, z: 41.6 },
}

export function west(m: Batch, leaves: Leaves, solid: Obstacle) {
  const rnd = randomStream(2718)
  const pi = Math.PI
  // Box sitting on y0 with height h.
  const bx = (x: number, z: number, w: number, d: number, h: number, c: number, y0 = 0) =>
    m.box(x, y0 + h / 2, z, w, h, d, c)
  const cyl = (x: number, y: number, z: number, r: number, h: number, c: number, sides = 8, top = r) =>
    m.rod([x, y, z], [x, y + h, z], r, top, c, sides)
  const wood = () => mix(0x6b4c33, 0x9a7a52, rnd())
  const rust = () => mix(0x7d3f22, 0xb4642e, rnd())
  const tuft = (x: number, y: number, z: number, n: number, c = 0x6f8a3a) => {
    for (let i = 0; i < n; i++) {
      const a = rnd() * tau
      leaves.plant(
        3,
        [x, y, z],
        [x + Math.cos(a) * 0.16, y + 0.28 + rnd() * 0.3, z + Math.sin(a) * 0.16],
        a,
        0.26,
        mix(c, 0xa89c48, rnd() * 0.5),
      )
    }
  }
  const vine = (x: number, y: number, z: number, len: number, dx: number, dz: number) => {
    let p: Vec = [x, y, z]
    for (let i = 0; i < len; i++) {
      const q = offset(p, dx * 0.05 + (rnd() - 0.5) * 0.08, -0.14, dz * 0.05 + (rnd() - 0.5) * 0.08)
      m.rod(p, q, 0.012, 0.011, 0x514f28, 3)
      const a = rnd() * tau
      leaves.plant(
        0,
        p,
        offset(q, Math.cos(a) * 0.15 + dx * 0.1, -0.1, Math.sin(a) * 0.15 + dz * 0.1),
        a,
        0.26,
        mix(0x466229, 0x9c9b3b, rnd()),
      )
      p = q
    }
  }
  const crate = (x: number, z: number, y: number, w: number, d: number, fruit = 0) => {
    const h = 0.3
    const c = wood()
    bx(x, z, w, d, h, c, y)
    for (const s of [-1, 1]) {
      bx(x, z + (s * d) / 2, w + 0.03, 0.02, 0.05, shade(c, 0.7), y + 0.07)
      bx(x, z + (s * d) / 2, w + 0.03, 0.02, 0.05, shade(c, 0.7), y + 0.19)
      bx(x + (s * w) / 2, z, 0.02, d + 0.03, 0.05, shade(c, 0.78), y + 0.13)
    }
    if (fruit)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++)
          m.clump(
            [x + (i - 1) * (w / 3.3) + (rnd() - 0.5) * 0.04, y + h + 0.02, z + (j - 0.5) * (d / 2.5)],
            0.1,
            0.09,
            0.1,
            fruit,
            5,
          )
  }
  const barrel = (x: number, z: number, c: number, h = 0.95) => {
    cyl(x, 0, z, 0.38, h, c, 10)
    for (const y of [0.15, h - 0.2]) cyl(x, y, z, 0.4, 0.05, 0x3a3835, 10)
    return h
  }
  const stains = randomStream(86310)
  function puddle(x: number, z: number, w: number, d: number, c: number) {
    const center: Vec = [x, 0.009, z]
    const points = Array.from({ length: 22 }, (_, i) => {
      const a = (i * tau) / 22,
        r = 0.34 + stains() * 0.22
      return offset(center, Math.cos(a) * w * r, 0, Math.sin(a) * d * r)
    })
    for (let i = 0; i < points.length; i++) m.leaf(points[(i + 1) % points.length], points[i], center, c)
    for (let i = 0; i < 7; i++) {
      const a = stains() * tau,
        r = 0.55 + stains() * 0.34
      cyl(x + w * r * Math.cos(a), 0.004, z + d * r * Math.sin(a), 0.012 + stains() * 0.045, 0.005, c, 6)
    }
  }

  // Fruit colours and canvas pairs.
  const apple = 0xc23b2b,
    orange = 0xdc8a22,
    pear = 0x8fa83a,
    plum = 0x6a3e6e,
    lemon = 0xe0c040
  const pairs: [number, number][] = [
    [0xb8483a, 0xe3d8bd],
    [0x2f6f7e, 0xdcd2b5],
    [0xd8a032, 0xe8e0c8],
  ]

  // ---------------------------------------------------------------- 1. OLD MARKET
  const stall = (sx: number, sz: number, w: number, pair: [number, number], collapse: boolean) => {
    const zf = sz - 0.3,
      zb = sz + 1.3,
      yf = 2.3,
      yb = 2.75
    const posts = collapse ? [sx - w / 2 + 0.1] : [sx - w / 2 + 0.1, sx + w / 2 - 0.1]
    for (const x of posts) {
      m.rod([x, 0, zf], [x, yf, zf], 0.05, 0.045, wood(), 5)
      m.rod([x, yf, zf], [x, yb, zb], 0.035, 0.035, wood(), 4)
    }
    for (const x of [sx - w / 2 + 0.1, sx + w / 2 - 0.1])
      m.rod([x, 0, zb], [x, yb, zb], 0.05, 0.045, wood(), 5)
    const n = Math.round(w / 0.5)
    const drop = (t: number) => (collapse ? Math.max(0, t - 0.45) * 1.8 : 0)
    for (let i = 0; i < n; i++) {
      const x0 = sx - w / 2 + (i * w) / n,
        x1 = x0 + w / n
      const f0 = drop(i / n),
        f1 = drop((i + 1) / n)
      if (!collapse && rnd() < 0.13) continue // torn canvas
      const c = shade(pair[i % 2], 0.7 + rnd() * 0.22)
      m.quad(
        [x0, yf - 0.05 - f0 * 1.3, zf - 0.15],
        [x1, yf - 0.05 - f1 * 1.3, zf - 0.15],
        [x1, yb - f1 * 1.2, zb + 0.1],
        [x0, yb - f0 * 1.2, zb + 0.1],
        c,
        [0, 0.9, -0.4],
        shade(c, 1.1),
      )
      m.leaf(
        [x0, yf - 0.05 - f0 * 1.3, zf - 0.15],
        [x1, yf - 0.05 - f1 * 1.3, zf - 0.15],
        [(x0 + x1) / 2, yf - 0.45 - rnd() * 0.15 - f0 * 1.3, zf - 0.15],
        c,
        [0, 0, -1],
      )
    }
    // Back wall, shelves, crates.
    bx(sx, zb + 0.1, w, 0.12, 2.4, mix(0x5a4a3a, 0x7a6a50, rnd()))
    solid(sx, zb, w, 0.4, 2.4)
    for (const y of [0.9, 1.5]) {
      bx(sx, zb - 0.15, w - 0.1, 0.3, 0.04, wood(), y)
      for (let i = 0; i < 3; i++)
        crate(
          sx - w / 3 + (i * w) / 3,
          zb - 0.15,
          y + 0.04,
          0.55,
          0.3,
          [apple, pear, orange, plum, lemon][(i + (y > 1 ? 2 : 0)) % 5],
        )
    }
    // Counter with painted front stripes.
    bx(sx, sz - 0.7, w - 0.2, 0.8, 0.85, wood())
    bx(sx, sz - 0.7, w - 0.1, 0.9, 0.05, mix(0x9a7a52, 0xb89a6a, rnd()), 0.85)
    solid(sx, sz - 0.7, w - 0.2, 0.8, 0.9)
    const ns = Math.round(w / 0.55)
    for (let i = 0; i < ns; i++)
      bx(
        sx - (w - 0.2) / 2 + ((i + 0.5) * (w - 0.2)) / ns,
        sz - 1.11,
        (w - 0.2) / ns - 0.03,
        0.02,
        0.6,
        shade(pair[i % 2], 0.85),
        0.12,
      )
    // Onions and garlic on strings.
    for (let i = 0; i < 3; i++) {
      const x = sx - w / 2 + 0.6 + i * 0.5
      m.rod([x, yb - 0.1, zb - 0.25], [x, 1.8, zb - 0.25], 0.008, 0.008, 0x4a4030, 3)
      for (let j = 0; j < 3; j++)
        m.clump([x, 1.8 + j * 0.12, zb - 0.25], 0.06, 0.06, 0.06, j % 2 ? 0xd7c9a0 : 0xb07a3a, 5)
    }
  }
  stall(-31.2, 11, 4, pairs[0], false)
  stall(-26.2, 11, 4, pairs[1], false)
  stall(-21.2, 11, 4, pairs[2], true)
  // Fruit on counters, kept off the pickup centres.
  for (const [x, f] of [
    [-32.6, apple],
    [-29.8, orange],
    [-27.6, pear],
    [-24.8, plum],
    [-22.6, lemon],
    [-19.9, apple],
  ] as [number, number][])
    crate(x, 10.3, 0.9, 0.62, 0.5, f)
  crate(-21.6, 10.3, 1.2, 0.5, 0.4, 0)
  // Bunting between two leaning poles.
  {
    const x0 = -33.6,
      x1 = -19.4,
      z = 8.2,
      n = 18
    for (const x of [x0, x1]) {
      cyl(x, 0, z, 0.07, 3.2, 0x5a4a38, 6)
      solid(x, z, 0.2, 0.2, 3.2)
    }
    const P = (i: number): Vec => [x0 + ((x1 - x0) * i) / n, 3.05 - 0.4 * Math.sin((pi * i) / n), z]
    const flag = [0xc23b2b, 0xd8a032, 0x2f6f7e, 0xd9d0b0, 0x7a3e6e]
    for (let i = 0; i < n; i++) {
      const a = P(i),
        b = P(i + 1)
      m.rod(a, b, 0.008, 0.008, 0x3a3228, 3)
      if (i % 5 !== 3 || i < 2)
        m.leaf(a, b, [(a[0] + b[0]) / 2, a[1] - 0.35, z], shade(flag[i % 5], 0.78 + rnd() * 0.2), [0, 0, -1])
    }
  }
  // Ground clutter: crate stacks, handcart, sacks, paint barrel, spills.
  for (let i = 0; i < 3; i++) crate(-30, 6.8, i * 0.3, 0.7, 0.5, i === 2 ? apple : 0)
  for (let i = 0; i < 2; i++) crate(-29.2, 6.9, i * 0.3, 0.7, 0.5, i === 1 ? orange : 0)
  solid(-29.6, 6.85, 1.6, 0.6, 0.9)
  crate(-32.8, 4.2, 0, 0.7, 0.5, 0)
  for (let i = 0; i < 9; i++)
    m.clump(
      [-33.2 + rnd() * 1.4, 0.05, 3.2 + rnd() * 1.2],
      0.07,
      0.065,
      0.07,
      rnd() < 0.3 ? 0x6b4a2a : apple,
      5,
    )
  // handcart
  bx(-22, 4, 1.6, 0.9, 0.12, 0x4f6f5a, 0.45)
  for (const s of [-1, 1]) {
    bx(-22, 4 + s * 0.45, 1.6, 0.05, 0.3, 0x4f6f5a, 0.5)
    m.rod([-22, 0.35, 4 + s * 0.55], [-22, 0.35, 4 + s * 0.6], 0.35, 0.35, 0x2a2826, 10)
    m.rod([-22, 0.35, 4 + s * 0.6], [-22, 0.35, 4 + s * 0.62], 0.12, 0.12, 0x9a5a30, 6)
    m.rod([-21.2, 0.55, 4 + s * 0.35], [-20.2, 0.3, 4 + s * 0.35], 0.03, 0.03, 0x6a4a30, 4)
  }
  for (let i = 0; i < 5; i++)
    m.clump(
      [-22.5 + (i % 3) * 0.4, 0.78, 3.8 + (i % 2) * 0.35],
      0.2,
      0.17,
      0.2,
      mix(0x5f8a3a, 0x8ab04a, rnd()),
      6,
    )
  solid(-22, 4, 1.6, 0.9, 0.8)
  // sacks
  for (const [x, z] of [
    [-22.9, 7.1],
    [-22.2, 7.3],
    [-22.6, 7.7],
    [-21.9, 7.8],
  ])
    m.clump([x, 0.3, z], 0.32, 0.32, 0.25, mix(0xa89268, 0xc4b080, rnd()), 6)
  solid(-22.5, 7.5, 1.5, 1.0, 0.65)
  // paint barrel (pickup top at y=0.95) and spilled colour
  barrel(-26.5, 5, 0x8a3a2a)
  solid(-26.5, 5, 0.76, 0.76, 0.95)
  puddle(-25.4, 4.6, 0.9, 0.5, 0x2f8f9a)
  puddle(-27.5, 5.8, 0.6, 0.7, 0xd8a032)
  puddle(-25.8, 5.7, 0.35, 0.35, 0xc23b2b)
  for (const [x, z, c] of [
    [-25.3, 5.4, 0x2f8f9a],
    [-27.6, 4.3, 0xd8a032],
  ] as [number, number, number][]) {
    cyl(x, 0, z, 0.13, 0.2, 0x8a8a84, 8)
    cyl(x, 0.2, z, 0.115, 0.01, c, 8)
  }
  // Leaning price board
  m.rod([-33.4, 0, 6.4], [-33.2, 1.2, 6.7], 0.03, 0.03, 0x5a4a38, 4)
  bx(-33.3, 6.5, 0.8, 0.04, 0.55, 0xe3d8bd, 0.7)
  bx(-33.3, 6.47, 0.55, 0.02, 0.1, 0xc23b2b, 1.0)
  bx(-33.3, 6.47, 0.35, 0.02, 0.1, 0x2f6f7e, 0.82)
  for (let i = 0; i < 6; i++) tuft(-33.5 + rnd() * 14, 0, 2.4 + rnd() * 1, 2)

  // ---------------------------------------------------------------- 2. BUS DEPOT
  const cx = -50.5,
    cz = 12.6
  solid(cx, cz, 10, 2.4, 3)
  bx(cx, cz, 10, 2.4, 2.3, 0xcaa021, 0.5)
  bx(cx, cz, 10.06, 2.46, 0.5, 0x8b4e2a, 0.5)
  bx(cx, cz, 10.06, 2.46, 0.1, 0x4b4034, 1.35)
  bx(cx, cz, 9.8, 2.2, 0.16, 0xb9a35a, 2.8)
  for (const s of [-1, 1]) {
    const zf = cz + s * 1.215
    for (let i = 0; i < 6; i++) {
      const x = cx - 4.1 + i * 1.64
      if (s === -1 && i === 5) continue // door slot
      bx(x, zf, 1.15, 0.03, 0.8, i === 2 ? 0x6f8f8c : 0x2b3a3d, 1.7)
      bx(x, zf + s * 0.01, 0.04, 0.04, 0.8, 0xcaa021, 1.7)
    }
    for (let i = 0; i < 14; i++)
      bx(
        cx - 4.7 + rnd() * 9.4,
        cz + s * 1.2,
        0.3 + rnd() * 0.7,
        0.02,
        0.15 + rnd() * 0.35,
        rnd() < 0.5 ? rust() : 0x8a8f8a,
        0.55 + rnd() * 2,
      )
  }
  // Seized folding doors, rubber seals and a corroded step.
  bx(cx + 3.93, cz - 1.25, 1.24, 0.04, 2.03, 0x282925, 0.53)
  for (const x of [cx + 3.65, cx + 4.21]) {
    bx(x, cz - 1.28, 0.51, 0.035, 1.9, 0xb98926, 0.6)
    for (const y of [0.76, 1.56]) bx(x, cz - 1.31, 0.39, 0.03, 0.69, 0x354548, y)
  }
  bx(cx + 3.93, cz - 1.3, 1.26, 0.24, 0.085, 0x624635, 0.45)
  for (let i = 0; i < 6; i++) bx(cx - 4.48, cz - 1.24, 0.82, 0.042, 0.032, 0x483e30, 0.61 + i * 0.062)
  for (const x of [cx - 4, cx - 1.2, cx + 1.5])
    for (const s of [-1, 1]) {
      bx(x, cz + s * 0.9, 0.05, 0.05, 0.25, 0x4b4742, 2.95)
    }
  // front, rear
  bx(cx + 5.01, cz, 0.04, 2.0, 1.1, 0x2e4244, 1.5)
  bx(cx + 5.02, cz, 0.04, 1.4, 0.25, 0xd88a2a, 2.65)
  bx(cx + 5.02, cz, 0.04, 1.4, 0.35, 0x2a2926, 0.7)
  bx(cx + 5.1, cz, 0.2, 2.5, 0.2, 0x2c2a28, 0.45)
  for (const s of [-1, 1]) {
    m.rod([cx + 5.0, 0.95, cz + s * 0.8], [cx + 5.14, 0.95, cz + s * 0.8], 0.17, 0.17, 0xe8dcae, 8)
    bx(cx - 5.02, cz + s * 0.9, 0.04, 0.25, 0.3, 0xa0302a, 1.0)
    m.rod([cx - 5.1, 0.6, cz + s * 0.3], [cx - 5.1, 2.9, cz + s * 0.3], 0.025, 0.025, 0x4b4742, 4)
  }
  for (let i = 0; i < 5; i++) bx(cx - 5.1, cz, 0.04, 0.6, 0.03, 0x4b4742, 0.8 + i * 0.4)
  // wheels (one missing, bus rests on blocks)
  for (const x of [cx - 3.3, cx + 3.2])
    for (const s of [-1, 1]) {
      if (x > cx && s === -1) {
        for (let i = 0; i < 3; i++)
          bx(x, cz - 1.0, 0.5 - i * 0.05, 0.4, 0.2, mix(0x8a8780, 0xa09c94, rnd()), i * 0.2)
        continue
      }
      m.rod([x, 0.55, cz + s * 1.05], [x, 0.55, cz + s * 1.35], 0.55, 0.55, 0x1f1d1b, 10)
      m.rod([x, 0.55, cz + s * 1.35], [x, 0.55, cz + s * 1.38], 0.25, 0.25, 0x9a5a30, 8)
    }
  m.rod([cx + 0.8, 0.55, cz - 2.0], [cx + 0.8, 0.55, cz - 1.7], 0.55, 0.55, 0x1f1d1b, 10)
  m.rod([cx + 0.8, 0.55, cz - 2.025], [cx + 0.8, 0.55, cz - 2], 0.32, 0.32, 0x645747, 12)
  m.rod([cx + 0.8, 0.55, cz - 2.035], [cx + 0.8, 0.55, cz - 2.025], 0.17, 0.17, 0x302b25, 12)
  solid(cx + 0.8, cz - 1.85, 1.1, 0.4, 1.1)
  // roof rack, luggage, stove pipe and a rooftop garden
  for (const s of [-1, 1])
    m.rod([cx - 4, 3.2, cz + s * 0.9], [cx + 1.5, 3.2, cz + s * 0.9], 0.03, 0.03, 0x4b4742, 4)
  for (let i = 0; i < 4; i++)
    m.rod([cx - 4 + i * 1.8, 3.2, cz - 0.9], [cx - 4 + i * 1.8, 3.2, cz + 0.9], 0.03, 0.03, 0x4b4742, 4)
  bx(cx - 3.1, cz, 1.0, 0.7, 0.45, 0x3f6a8f, 2.96)
  bx(cx - 1.8, cz + 0.2, 0.8, 0.6, 0.35, 0xa8452e, 2.96)
  bx(cx - 0.7, cz - 0.1, 1.3, 1.0, 0.2, 0x40504a, 2.96)
  bx(cx - 2.4, cz, 0.06, 0.8, 0.5, 0x2a2420, 2.96)
  cyl(cx + 2.2, 2.96, cz + 0.3, 0.1, 0.9, 0x4b4742, 6)
  cyl(cx + 2.2, 3.86, cz + 0.3, 0.16, 0.04, 0x8a4a2a, 6)
  for (let i = 0; i < 8; i++) tuft(cx + 2.8 + rnd() * 1.8, 2.96, cz + (rnd() - 0.5) * 1.6, 2, 0x5f8a3a)
  for (const x of [cx + 3.3, cx + 4.3])
    m.clump([x, 3.15, cz], 0.35, 0.2, 0.4, mix(0x6a8a3a, 0xa0a040, rnd()), 6)

  // shelter: partial roof, bench with radio spot, faded posters
  for (const x of [-53.9, -48.1]) {
    cyl(x, 0, 3.3, 0.06, 2.5, 0x5a6b66, 6)
    cyl(x, 0, 5.2, 0.06, 2.2, 0x5a6b66, 6)
  }
  bx(-51, 5.3, 6, 0.08, 2.1, 0x5a6b66)
  solid(-51, 5.35, 6, 0.2, 2.1)
  ;(
    [
      [-53, 0xc8452e],
      [-51.6, 0x2f8f9a],
      [-50, 0xd8a032],
      [-48.6, 0xc07aa0],
    ] as [number, number][]
  ).forEach(([x, c], i) => bx(x, 5.24, 0.95, 0.02, 1.2 - i * 0.1, shade(c, 0.8), 0.45))
  for (let i = 0; i < 6; i++) {
    const x0 = -54.2 + i * 0.53
    const c = i % 2 ? 0x7a8b7e : 0x6a7a6e
    m.quad(
      [x0, 2.5, 3.1],
      [x0 + 0.53, 2.5, 3.1],
      [x0 + 0.53, 2.15, 5.4],
      [x0, 2.15, 5.4],
      shade(c, 0.9 - rnd() * 0.2),
      [0, 0.95, 0.3],
    )
  }
  for (const x of [-50.7, -48.2]) m.rod([x, 2.5, 3.1], [x, 2.15, 5.4], 0.04, 0.04, 0x5a4a38, 4)
  bx(-51, 4.4, 4.6, 0.45, 0.06, mix(0x6b4c33, 0x8a6a48, rnd()), 0.44)
  for (const x of [-53.2, -48.8]) bx(x, 4.4, 0.08, 0.4, 0.44, 0x4a4a46)
  solid(-51, 4.4, 4.6, 0.45, 0.5)
  bx(-52.6, 4.4, 0.35, 0.28, 0.01, 0xd8d4c4, 0.5)
  m.clump([-52.1, 0.62, 4.4], 0.28, 0.12, 0.2, 0x7a4a6e, 5)
  // bench 2 with spray-painted back (teddy spot)
  bx(-44.2, 6.5, 0.45, 3, 0.06, mix(0x6b4c33, 0x8a6a48, rnd()), 0.44)
  bx(-43.95, 6.5, 0.05, 3, 0.5, wood(), 0.55)
  for (const z of [5.2, 7.8]) bx(-44.2, z, 0.4, 0.08, 0.44, 0x4a4a46)
  solid(-44.2, 6.5, 0.5, 3, 0.5)
  for (let i = 0; i < 5; i++)
    bx(-43.92, 5.3 + i * 0.55, 0.02, 0.4, 0.3, [0xc23b2b, 0x2f8f9a, 0xd8a032, 0xc07aa0, 0x6a9a3a][i], 0.65)
  // bus stop pole
  cyl(-46.8, 0, 3, 0.04, 2.6, 0x5a5f60, 6)
  m.rod([-46.8, 2.4, 2.95], [-46.8, 2.4, 2.98], 0.3, 0.3, 0x2d5ea8, 10)
  bx(-46.8, 2.93, 0.06, 0.04, 0.3, 0xe3d8bd, 2.25)
  bx(-46.8, 2.93, 0.2, 0.04, 0.06, 0xe3d8bd, 2.37)
  solid(-46.8, 3, 0.2, 0.2, 2.6)
  // luggage (battery spot on trunk top y=0.5)
  bx(-54, 9, 1.0, 0.6, 0.5, 0x6b3f2a)
  for (const s of [-0.28, 0.28]) bx(-54 + s, 9, 0.06, 0.62, 0.52, 0x2a2420)
  for (const x of [-54.5, -53.5]) for (const z of [8.7, 9.3]) bx(x, z, 0.08, 0.08, 0.08, 0xc9a24a, 0.46)
  solid(-54, 9, 1.0, 0.6, 0.5)
  bx(-55.5, 9.2, 0.9, 0.55, 0.7, 0x3f5f7f)
  bx(-55.5, 9.2, 0.7, 0.5, 0.3, 0xb04a3a, 0.7)
  solid(-55.5, 9.2, 0.9, 0.55, 0.7)
  m.clump([-52.6, 0.15, 9.3], 0.45, 0.25, 0.3, 0x4a5a3a, 6)
  // trolley with cases
  bx(-48, 8.5, 1.2, 0.7, 0.06, 0x4b5a63, 0.3)
  for (const x of [-48.55, -47.45]) {
    m.rod([x, 0.1, 8.5], [x, 1.3, 8.8], 0.025, 0.025, 0x4b5a63, 4)
    m.rod([x, 0.1, 8.15], [x, 0.1, 8.85], 0.1, 0.1, 0x222020, 8)
  }
  bx(-48.2, 8.5, 0.7, 0.45, 0.4, 0xd8c070, 0.36)
  bx(-47.7, 8.5, 0.4, 0.4, 0.5, 0x2f8f9a, 0.36)
  solid(-48, 8.5, 1.2, 0.7, 0.9)
  // fallen bin, cones, litter
  m.rod([-47.5, 0.3, 7.2], [-46.8, 0.3, 7.4], 0.3, 0.3, 0x4f6f5a, 8)
  for (let i = 0; i < 9; i++)
    bx(-48.5 + rnd() * 3, 6.5 + rnd() * 2, 0.2, 0.15, 0.006, rnd() < 0.5 ? 0xd8d4c4 : 0xc08040)
  for (const [x, z] of [
    [-52.2, 1.8],
    [-55.6, 5.4],
    [-45.4, 13.6],
  ])
    m.rod([x, 0, z], [x, 0.6, z], 0.2, 0.04, 0xe0702a, 6)
  puddle(-50.2, 7.1, 2.4, 1.1, 0x3a4a4a)
  for (let i = 0; i < 12; i++) tuft(-56 + rnd() * 12.5, 0, 1.5 + rnd() * 3, 2)

  // ---------------------------------------------------------------- 3. WORKSHOP
  const brick = () => mix(0x7a4a3a, 0xa0624a, rnd())
  for (let i = 0; i < 16; i++) {
    const z = 28.5 + i
    bx(-56.85, z, 0.3, 1.0, i > 12 ? 0.7 + rnd() * 1.5 : 3.1 + rnd() * 0.25, brick())
    bx(-43.15, z, 0.3, 1.0, i > 11 ? 0.9 + rnd() * 1.6 : 3.1 + rnd() * 0.25, brick())
  }
  for (let i = 0; i < 14; i++) {
    const h = i < 4 ? 2.6 : i > 10 ? 2.2 : 0.4 + rnd() * 1.6
    bx(-56.5 + i, 43.85, 1.0, 0.3, h, brick())
  }
  for (const x of [-56.5, -55.5, -54.5, -53.5]) bx(x, 28.15, 1.0, 0.3, 3.2 + rnd() * 0.2, brick())
  bx(-52.75, 28.15, 0.5, 0.3, 3.3, brick())
  bx(-47.25, 28.15, 0.5, 0.3, 2.4, brick())
  for (const x of [-46.5, -45.5, -44.5, -43.5]) bx(x, 28.15, 1.0, 0.3, 2.0 + rnd() * 1.2, brick())
  solid(-56.85, 36, 0.3, 16, 3.3)
  solid(-43.15, 36, 0.3, 16, 3.3)
  solid(-50, 43.85, 14, 0.3, 2.8)
  solid(-54.75, 28.15, 4.5, 0.3, 3.3)
  solid(-45.25, 28.15, 4.5, 0.3, 3.3)
  // Plaster patches, graffiti stripes.
  for (let i = 0; i < 18; i++) {
    const c = rnd() < 0.6 ? 0xb4a68a : [0x2f8f9a, 0xd8a032, 0xc23b2b][i % 3]
    bx(-57.01, 29 + rnd() * 14, 0.02, 0.5 + rnd() * 1.2, 0.4 + rnd() * 1.0, c, 0.3 + rnd() * 2)
    bx(-42.99, 29 + rnd() * 12, 0.02, 0.5 + rnd() * 1.2, 0.4 + rnd() * 1.0, c, 0.3 + rnd() * 2)
  }
  // Entrance: leaning posts, broken lintel, hanging sign.
  cyl(-52.4, 0, 28.15, 0.12, 3.4, 0x6b4c33, 5)
  cyl(-47.6, 0, 28.15, 0.12, 3.1, 0x6b4c33, 5)
  m.rod([-52.4, 3.35, 28.15], [-50.2, 3.1, 28.15], 0.1, 0.08, 0x5a4a38, 4)
  m.rod([-50.3, 3.1, 28.15], [-50.3, 2.9, 28.15], 0.012, 0.012, 0x3a3228, 3)
  bx(-51.4, 28.05, 1.6, 0.05, 0.5, 0xd8a032, 2.4)
  bx(-51.9, 28.02, 0.5, 0.02, 0.3, 0xc23b2b, 2.5)
  bx(-51.1, 28.02, 0.5, 0.02, 0.3, 0x2f6f7e, 2.5)
  // Bicycle-wheel wall outside.
  for (const [x, c] of [
    [-55.8, 0xc23b2b],
    [-54.7, 0x2f8f9a],
    [-55.3, 0xd8a032],
  ] as [number, number][]) {
    const y = x === -55.3 ? 1.9 : 1.3,
      n = 10
    for (let i = 0; i < n; i++)
      m.rod(
        [x + 0.45 * Math.cos((i * tau) / n), y + 0.45 * Math.sin((i * tau) / n), 27.95],
        [x + 0.45 * Math.cos(((i + 1) * tau) / n), y + 0.45 * Math.sin(((i + 1) * tau) / n), 27.95],
        0.02,
        0.02,
        c,
        3,
      )
    m.rod([x, y, 27.95], [x + 0.45, y, 27.95], 0.008, 0.008, 0x8a8a84, 3)
    m.rod([x, y, 27.95], [x - 0.2, y + 0.4, 27.95], 0.008, 0.008, 0x8a8a84, 3)
  }
  // Floor slab and oil.
  bx(-50, 36, 13.7, 15.7, 0.004, 0x77726a)
  for (let i = 0; i < 7; i++)
    puddle(-56 + rnd() * 12, 29.5 + rnd() * 13, 0.6 + rnd() * 1.2, 0.5 + rnd(), 0x34322e)
  for (let i = 0; i < 8; i++) tuft(-56 + rnd() * 12.5, 0.03, 29 + rnd() * 14.4, 2)
  // Ivy in the broken wall tops.
  for (let i = 0; i < 12; i++) {
    const z = 36 + rnd() * 8
    vine(i % 2 ? -56.85 : -43.15, 1.9 + rnd() * 0.8, z, 4 + Math.floor(rnd() * 7), i % 2 ? 1 : -1, 0)
  }
  for (let i = 0; i < 4; i++) vine(-55 + i * 2.5, 2.0 + rnd() * 0.5, 43.85, 5, 0, -1)
  // Rusty microcar on the west side.
  bx(-54.2, 34, 3.6, 1.6, 0.6, 0x3b7f88, 0.35)
  bx(-54.4, 34, 1.9, 1.4, 0.55, 0x3b7f88, 0.95)
  bx(-54.4, 34, 2.0, 1.5, 0.08, 0x2f656c, 1.5)
  solid(-54.2, 34, 3.6, 1.6, 1.5)
  for (const s of [-1, 1]) {
    bx(-54.4, 34 + s * 0.71, 1.5, 0.02, 0.35, 0x20292b, 1.05)
    for (const x of [-55.3, -53.1]) {
      m.rod([x, 0.32, 34 + s * 0.8], [x, 0.32, 34 + s * 0.98], 0.32, 0.32, 0x222020, 9)
      m.rod([x, 0.32, 34 + s * 0.98], [x, 0.32, 34 + s * 1.0], 0.14, 0.14, 0xb9b4a4, 7)
    }
    for (let i = 0; i < 5; i++)
      bx(
        -55.8 + rnd() * 3.2,
        34 + s * 0.81,
        0.4 + rnd() * 0.5,
        0.02,
        0.2 + rnd() * 0.2,
        rust(),
        0.4 + rnd() * 0.5,
      )
    m.clump([-52.4, 0.7, 34 + s * 0.5], 0.12, 0.1, 0.1, 0xe8dcae, 5)
  }
  // Workbench (hammer spot at top y=0.95) and pegboard.
  bx(-56.2, 38, 0.9, 5, 0.08, 0x7e5a3a, 0.87)
  for (const z of [35.6, 40.4]) for (const x of [-56.55, -55.85]) bx(x, z, 0.1, 0.1, 0.87, 0x5a4a38)
  bx(-56.2, 38, 0.8, 4.8, 0.04, 0x5a4a38, 0.3)
  solid(-56.2, 38, 0.9, 5, 0.95)
  bx(-56.67, 38, 0.04, 4.6, 1.2, 0x6b5a44, 1.2)
  for (let i = 0; i < 12; i++)
    bx(
      -56.64,
      36 + i * 0.37,
      0.02,
      0.05 + (i % 3) * 0.04,
      0.25 + (i % 4) * 0.12,
      [0xc23b2b, 0x8a8f90, 0xd8a032, 0x2f6f7e][i % 4],
      1.35 + (i % 3) * 0.2,
    )
  bx(-56.35, 36.2, 0.3, 0.25, 0.28, 0x3a3e40, 0.95)
  cyl(-56.0, 0.95, 36.7, 0.09, 0.18, 0x7fa08a, 7)
  cyl(-56.4, 0.95, 39.5, 0.06, 0.1, 0xc23b2b, 7)
  bx(-56.3, 40.1, 0.5, 0.3, 0.2, 0xb03a2a, 0.95)
  bx(-56.0, 36.9, 0.3, 0.2, 0.02, 0xd8a032, 0.95)
  // Sawhorse table (nails spot at top y=0.8).
  bx(-46, 36, 1.6, 0.8, 0.06, wood(), 0.74)
  for (const x of [-46.7, -45.3]) for (const z of [35.7, 36.3]) bx(x, z, 0.08, 0.08, 0.74, 0x5a4a38)
  solid(-46, 36, 1.6, 0.8, 0.8)
  cyl(-46.7, 0.8, 36.2, 0.07, 0.1, 0xb0b4a8, 7)
  cyl(-45.4, 0.8, 35.8, 0.06, 0.08, 0xc23b2b, 7)
  bx(-45.4, 36.3, 0.3, 0.2, 0.02, 0x7a8a6a, 0.8)
  // Plank pile (spot at top y=0.5).
  bx(-50, 41.5, 2.2, 0.15, 0.1, 0x3a3228, 0)
  for (let i = 0; i < 4; i++)
    bx(-50 + (rnd() - 0.5) * 0.15, 41.5, 2.3 + rnd() * 0.1, 0.95, 0.1, wood(), 0.1 + i * 0.1)
  solid(-50, 41.5, 2.4, 1.0, 0.5)
  for (const [x, t] of [
    [-51.6, 0],
    [-51.9, 0.4],
    [-52.2, 0.8],
  ])
    m.rod([x, 0, 42.8], [x - 0.15 + t * 0.1, 1.9 - t, 43.6], 0.08, 0.08, wood(), 4)
  // Engine gantry.
  for (const x of [-46.6, -44.2]) {
    cyl(x, 0, 39.3, 0.08, 2.6, 0x4d5a63, 6)
    bx(x, 39.3, 0.2, 1.2, 0.08, 0x4d5a63)
    solid(x, 39.3, 0.2, 0.2, 2.6)
  }
  bx(-45.4, 39.3, 2.6, 0.12, 0.14, 0x4d5a63, 2.6)
  m.rod([-45.4, 2.6, 39.3], [-45.4, 1.5, 39.3], 0.02, 0.02, 0x3a3a38, 4)
  bx(-45.4, 39.3, 0.7, 0.5, 0.5, 0x7a4a2e, 0.95)
  bx(-45.4, 39.3, 0.4, 0.3, 0.12, 0xd88a2a, 1.45)
  // East wall shelving, barrels, tyres.
  for (const y of [0.4, 0.9, 1.4, 1.9]) bx(-43.65, 32, 0.5, 2.2, 0.04, 0x6b4c33, y)
  for (const z of [30.95, 33.05]) bx(-43.65, z, 0.5, 0.06, 2.0, 0x5a4a38)
  solid(-43.65, 32, 0.5, 2.2, 2.0)
  for (let i = 0; i < 9; i++)
    bx(
      -43.65,
      31.1 + (i % 3) * 0.7,
      0.35,
      0.4,
      0.3,
      [0x2f8f9a, 0xd8a032, 0xc23b2b][i % 3],
      0.44 + Math.floor(i / 3) * 0.5,
    )
  for (const [x, z, c] of [
    [-44.2, 30.2, 0x3f6aa0],
    [-44.9, 29.6, 0xa43b2b],
    [-44.1, 29.3, 0xc79a2a],
  ] as [number, number, number][])
    barrel(x, z, c, 0.9)
  solid(-44.4, 29.8, 1.6, 1.2, 0.95)
  for (let i = 0; i < 4; i++) cyl(-56, i * 0.2, 30.3, 0.45, 0.18, 0x252321, 10)
  solid(-56, 30.3, 0.9, 0.9, 0.8)
  // Collapsed NE corner: rafters, roof sheets, rubble.
  for (const z of [38.5, 40.6, 42.7]) {
    m.rod([-43.3, 3.35, z], [-47.2, 3.05, z], 0.07, 0.06, 0x5a4a38, 4)
    m.rod([-47.2, 3.05, z], [-47.9, 2.9, z + 0.1], 0.06, 0.05, 0x8a7a60, 4)
  }
  for (let i = 0; i < 5; i++) {
    const z0 = 40.6 + i * 0.6
    const c = i % 2 ? 0x7a8b7e : 0x6a7a6e
    m.quad(
      [-43.4, 2.9, z0],
      [-43.4, 2.9, z0 + 0.6],
      [-46.6, 0.7, z0 + 0.6],
      [-46.6, 0.7, z0],
      shade(c, 0.8),
      [0.5, 0.85, 0],
    )
  }
  for (let i = 0; i < 14; i++)
    bx(
      -46.5 + rnd() * 3,
      40.8 + rnd() * 2.6,
      0.2 + rnd() * 0.3,
      0.15 + rnd() * 0.3,
      0.1 + rnd() * 0.2,
      brick(),
      rnd() * 0.3,
    )
  m.rod([-43.5, 1.0, 40.2], [-46.8, 0.15, 41.4], 0.07, 0.07, 0x5a4a38, 4)
  solid(-45, 42.3, 2.6, 2.2, 0.9)

  // ---------------------------------------------------------------- 4. ORCHARD
  const tree = (x: number, z: number, s: number, leaf: number, fruit: number, lean = 0) => {
    const bark = mix(0x4e3d30, 0x66503c, rnd())
    limb(
      m,
      [x, 0, z],
      [x + 0.05, 0.9 * s, z],
      [x + lean * 0.4, 1.7 * s, z + 0.05],
      [x + lean, 2.4 * s, z],
      0.3 * s,
      0.17 * s,
      bark,
      5,
      7,
    )
    const top: Vec = [x + lean, 2.4 * s, z]
    const arms = leaf ? 4 : 6
    for (let i = 0; i < arms; i++) {
      const a = (i * tau) / arms + rnd() * 0.6,
        L = (1.2 + rnd() * 0.5) * s,
        ca = Math.cos(a),
        sa = Math.sin(a)
      const tip = offset(top, ca * L, (0.9 + rnd() * 0.5) * s, sa * L)
      limb(
        m,
        top,
        offset(top, ca * L * 0.3, 0.5 * s, sa * L * 0.3),
        offset(top, ca * L * 0.7, 0.5 * s, sa * L * 0.7),
        tip,
        0.15 * s,
        0.05 * s,
        bark,
        4,
        5,
      )
      if (!leaf) continue
      m.clump(offset(tip, 0, 0.1 * s, 0), 1.0 * s, 0.7 * s, 1.0 * s, shade(leaf, 0.85 + rnd() * 0.2), 6)
      for (let j = 0; j < 4; j++) {
        const b = rnd() * tau
        leaves.plant(
          1,
          offset(tip, (rnd() - 0.5) * 0.5, 0, (rnd() - 0.5) * 0.5),
          offset(tip, Math.cos(b) * 0.9, 0.5 + rnd() * 0.4, Math.sin(b) * 0.9),
          b,
          1.3 * s,
          mix(leaf, 0xb08a2c, rnd() * 0.4),
        )
      }
      if (fruit)
        for (let j = 0; j < 3; j++) {
          const p = offset(tip, (rnd() - 0.5) * 1.2, -0.45 - rnd() * 0.3, (rnd() - 0.5) * 1.2)
          m.rod(tip, p, 0.024, 0.009, bark, 5)
          leaves.plant(1, offset(p, 0, 0.115, 0), offset(p, 0.19, 0.09, -0.08), a, 0.13, leaf)
          m.clump(p, 0.1, 0.1, 0.1, fruit, 7)
        }
    }
    solid(x + lean * 0.3, z, 0.5, 0.5, 3)
  }
  tree(-32.2, 30.8, 1.0, 0x5d7a32, apple)
  tree(-25, 30, 1.1, 0x6a8032, pear)
  tree(-20.8, 34.5, 0.95, 0x7a8a30, orange, 0.3)
  tree(-32.2, 36.5, 1.05, 0x5d7a32, apple)
  tree(-26.5, 35.6, 1.0, 0x6a8032, plum)
  tree(-32.5, 42.5, 1.0, 0, 0) // dead one
  // Rope swing on tree 4.
  m.rod([-32.2, 2.45, 36.5], [-30.9, 3, 36.5], 0.1, 0.048, 0x584732, 6)
  for (const s of [-1, 1])
    m.rod([-31.0, 2.95, 36.5], [-31.0, 0.47, 36.5 + s * 0.24], 0.015, 0.015, 0xa89268, 3)
  cyl(-31.0, 0.35, 36.5, 0.35, 0.15, 0x252321, 10)
  // Ladder against tree 5.
  for (const s of [-0.25, 0.25]) m.rod([-25.6 + s, 0, 34.4], [-26.2 + s, 3.0, 35.2], 0.035, 0.035, wood(), 4)
  for (let i = 1; i < 8; i++) {
    const t = i / 8.5
    m.rod(
      [-25.85 + -0.6 * t, t * 3.0, 34.4 + 0.8 * t],
      [-25.35 + -0.6 * t, t * 3.0, 34.4 + 0.8 * t],
      0.02,
      0.02,
      wood(),
      4,
    )
  }
  // Apple crates (spot at top y=0.72) on a pallet.
  bx(-29, 32.4, 1.2, 0.9, 0.12, 0x7a6140)
  crate(-29, 32.4, 0.12, 1.1, 0.8, 0)
  crate(-29, 32.4, 0.42, 1.1, 0.8, 0)
  solid(-29, 32.4, 1.2, 0.9, 0.72)
  crate(-27.5, 32.1, 0, 0.7, 0.5, apple)
  m.rod([-28.0, 0.12, 30.7], [-27.4, 0.28, 30.9], 0.2, 0.22, 0x7a6140, 5)
  for (let i = 0; i < 22; i++) {
    const x = -33.5 + rnd() * 14,
      z = 28.5 + rnd() * 16
    m.clump([x, 0.04, z], 0.07, 0.065, 0.07, rnd() < 0.3 ? 0x6b4a2a : rnd() < 0.5 ? apple : lemon, 5)
  }
  // Picnic table (spot at top y=0.78), bench on the north side only.
  bx(-28, 40.5, 1.8, 1.0, 0.06, wood(), 0.72)
  for (const x of [-28.8, -27.2]) for (const z of [40.1, 40.9]) bx(x, z, 0.08, 0.08, 0.72, 0x2f6f7e)
  solid(-28, 40.5, 1.8, 1.0, 0.78)
  bx(-28, 41.7, 1.8, 0.35, 0.05, wood(), 0.42)
  for (const x of [-28.7, -27.3]) bx(x, 41.7, 0.07, 0.3, 0.42, 0x2f6f7e)
  solid(-28, 41.7, 1.8, 0.35, 0.47)
  cyl(-27.2, 0.78, 40.8, 0.05, 0.25, 0x5a8a6a, 6)
  cyl(-28.8, 0.78, 40.3, 0.07, 0.12, 0xd8a032, 7)
  bx(-26.5, 38.8, 1.2, 0.35, 0.05, wood(), 0.1) // fallen bench plank
  // Windmill with lattice tower and bladed wheel.
  const wx = -21,
    wz = 41.6
  const corners: [number, number][] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]
  const legPt = (c: [number, number], y: number): Vec => {
    const half = 1.0 - (0.65 * y) / 7
    return [wx + c[0] * half, y, wz + c[1] * half]
  }
  const steel = 0x7d8a8a
  for (const c of corners) m.rod(legPt(c, 0), legPt(c, 7), 0.07, 0.05, steel, 5)
  for (let k = 0; k < 4; k++) {
    const y0 = k * 1.75,
      y1 = y0 + 1.75
    for (let i = 0; i < 4; i++) {
      const a = corners[i],
        b = corners[(i + 1) % 4]
      m.rod(legPt(a, y0), legPt(b, y0), 0.025, 0.025, steel, 3)
      m.rod(legPt(a, y0), legPt(b, y1), 0.02, 0.02, rust(), 3)
    }
  }
  solid(wx, wz, 2.0, 2.0, 3)
  bx(wx, wz, 0.9, 0.9, 0.08, 0x555a5a, 7)
  bx(wx, wz, 0.5, 0.8, 0.5, 0x3d6a6a, 7.08)
  const hub: Vec = [wx, 7.6, wz - 0.55]
  m.rod([wx, 7.5, wz], hub, 0.07, 0.07, 0x4b4742, 6)
  const ring = (rad: number, c: number) => {
    const n = 16
    for (let i = 0; i < n; i++)
      m.rod(
        [hub[0] + rad * Math.cos((i * tau) / n), hub[1] + rad * Math.sin((i * tau) / n), hub[2]],
        [hub[0] + rad * Math.cos(((i + 1) * tau) / n), hub[1] + rad * Math.sin(((i + 1) * tau) / n), hub[2]],
        0.025,
        0.025,
        c,
        3,
      )
  }
  ring(1.7, 0x6a6f6f)
  ring(0.9, 0x6a6f6f)
  for (let i = 0; i < 18; i++) {
    if (i === 5 || i === 11) continue
    const a = (i * tau) / 18,
      ca = Math.cos(a),
      sa = Math.sin(a)
    const P = (d: number, p: number, dz: number): Vec => [
      hub[0] + ca * d - sa * p,
      hub[1] + sa * d + ca * p,
      hub[2] + dz,
    ]
    m.quad(
      P(0.45, -0.07, 0.04),
      P(0.45, 0.07, -0.04),
      P(1.7, 0.11, -0.06),
      P(1.7, -0.11, 0.06),
      i % 3 === 0 ? 0xb8483a : i % 3 === 1 ? 0x9a9a8f : 0x2f6f7e,
      [0, 0, -1],
    )
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6
    m.rod(hub, [hub[0] + 1.7 * Math.cos(a), hub[1] + 1.7 * Math.sin(a), hub[2]], 0.02, 0.02, 0x6a6f6f, 3)
  }
  m.rod([wx, 7.4, wz + 0.2], [wx, 7.4, wz + 2.4], 0.04, 0.04, 0x4b4742, 4)
  bx(wx, wz + 2.4, 0.05, 1.0, 0.9, 0xc23b2b, 7.15)
  // Pump pedestal (compass spot at top y=0.8).
  bx(-24.2, 41.6, 1.4, 1.0, 0.74, 0x8a857a)
  bx(-24.2, 41.6, 1.5, 1.1, 0.06, 0xa39e90, 0.74)
  solid(-24.2, 41.6, 1.5, 1.1, 0.8)
  cyl(-23.8, 0.8, 41.6, 0.07, 0.7, 0x3a5a5a, 6)
  m.rod([-23.8, 1.4, 41.6], [-23.3, 1.0, 41.6], 0.03, 0.03, 0x3a5a5a, 4)
  m.rod([-23.8, 1.5, 41.6], [-24.3, 1.8, 41.6], 0.025, 0.025, 0x6b4c33, 4)
  for (let i = 0; i < 4; i++) bx(-24.9 + rnd() * 1.4, 41.2 + rnd() * 0.8, 0.2, 0.2, 0.02, 0x5f8a3a, 0.8)
  // Scarecrow.
  cyl(-20.6, 0, 37.2, 0.05, 1.9, 0x6b4c33, 5)
  bx(-20.6, 37.2, 1.4, 0.06, 0.06, 0x6b4c33, 1.4)
  m.clump([-20.6, 1.5, 37.2], 0.3, 0.35, 0.2, 0x6a8fb0, 6)
  m.clump([-20.6, 2.0, 37.2], 0.15, 0.17, 0.15, 0xd9c07a, 6)
  cyl(-20.6, 2.1, 37.2, 0.32, 0.03, 0x3b2f2a, 8)
  m.rod([-20.6, 2.13, 37.2], [-20.6, 2.5, 37.2], 0.2, 0.04, 0x3b2f2a, 8)
  for (const x of [-21.15, -20.5, -20.05])
    m.leaf([x, 1.43, 37.2], [x + 0.14, 1.43, 37.2], [x + 0.07, 0.95, 37.2], 0xb8483a, [0, 0, -1])
  m.clump([-19.95, 1.5, 37.2], 0.08, 0.06, 0.06, 0x181818, 5)
  solid(-20.6, 37.2, 0.4, 0.4, 2.2)
  // Painted beehives.
  for (const [x, cc] of [
    [-21.6, [0xe0c040, 0x2f8f9a, 0xc07aa0]],
    [-20.4, [0xc23b2b, 0xe3d8bd, 0x6a9a3a]],
  ] as [number, number[]][]) {
    for (const dx of [-0.2, 0.2]) bx(x + dx, 29.4, 0.08, 0.4, 0.3, 0x5a4a38)
    for (let i = 0; i < 3; i++) bx(x, 29.4, 0.55, 0.45, 0.22, shade(cc[i], 0.85), 0.3 + i * 0.22)
    bx(x, 29.4, 0.65, 0.55, 0.05, 0x7a7a74, 0.96)
    solid(x, 29.4, 0.7, 0.5, 1.0)
  }
  for (let i = 0; i < 10; i++) tuft(-33 + rnd() * 13.5, 0, 28.8 + rnd() * 15.5, 2)
}
