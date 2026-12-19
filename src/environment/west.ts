import type { Leaves } from './leaves'
import { limb } from './leaves'
import {
  type Batch,
  type Obstacle,
  type Vec,
  tau,
  randomStream,
  offset,
  shade,
  mix,
  cross,
  plus,
  unit,
} from './geometry'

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

export function west(
  structures: Batch,
  vehicles: Batch,
  masonry: Batch,
  panes: Batch,
  leaves: Leaves,
  solid: Obstacle,
) {
  // Box and loft helpers share the active batch. Route bodywork to a
  // separate material so the timber grain stays on buildings and crates.
  let m = structures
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
  // Vehicle modelling helpers. Own random stream so the shared `rnd` sequence is untouched.
  const vr = randomStream(40417)
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
  // Smooth pseudo-noise 0..1 for coherent grime and fade patches.
  const soft = (p: Vec, f = 1) =>
    0.5 +
    0.25 * Math.sin(p[0] * 2.3 * f + Math.sin(p[1] * 3.1 * f) * 1.9 + p[2] * 1.7 * f) +
    0.25 * Math.sin(p[0] * 5.1 * f - p[1] * 4.3 * f + Math.sin(p[2] * 3.7 * f) * 2.2)
  type Sec = { x: number; y0: number; y1: number; hw: number; rt?: number; rb?: number; nx?: number }
  type Dent = { at: Vec; r: number; d: number; dir: Vec }
  const dent = (p: Vec, ds: Dent[]): Vec => {
    let q = p
    for (const t of ds) {
      const d = Math.hypot(p[0] - t.at[0], p[1] - t.at[1], p[2] - t.at[2]) / t.r
      if (d < 1) q = plus(q, t.dir, t.d * (1 - d * d) ** 2)
    }
    return q
  }
  // Rounded-rectangle ring in the YZ plane (arc corners, optional extra side/top verts for dents).
  const ringAt = (s: Sec, zc: number, k: number, kt: number, n: number): Vec[] => {
    const hw = s.hw,
      h = s.y1 - s.y0
    const rt = Math.min(s.rt ?? 0.1, h * 0.45, hw * 0.9)
    const rb = Math.min(s.rb ?? 0.06, h * 0.45, hw * 0.9)
    const pts: Vec[] = []
    const arc = (cz: number, cy: number, r: number, a0: number, a1: number) => {
      for (let i = 0; i <= n; i++) {
        const a = a0 + ((a1 - a0) * i) / n
        pts.push([s.x, cy + Math.sin(a) * r, cz + Math.cos(a) * r])
      }
    }
    arc(zc + hw - rt, s.y1 - rt, rt, 0, pi / 2)
    for (let i = 1; i <= kt; i++) pts.push([s.x, s.y1, zc + (hw - rt) * (1 - (2 * i) / (kt + 1))])
    arc(zc - hw + rt, s.y1 - rt, rt, pi / 2, pi)
    for (let i = 1; i <= k; i++) pts.push([s.x, s.y1 - rt - ((s.y1 - rt - s.y0 - rb) * i) / (k + 1), zc - hw])
    arc(zc - hw + rb, s.y0 + rb, rb, pi, 1.5 * pi)
    arc(zc + hw - rb, s.y0 + rb, rb, 1.5 * pi, tau)
    for (let i = 1; i <= k; i++) pts.push([s.x, s.y0 + rb + ((s.y1 - rt - s.y0 - rb) * i) / (k + 1), zc + hw])
    return pts
  }
  // Smooth-shaded lofted bodywork along x with per-vertex paint, dents and flat end caps.
  const loft = (
    secs: Sec[],
    zc: number,
    paint: (p: Vec) => number,
    dents: Dent[] = [],
    k = 3,
    kt = 2,
    n = 3,
  ) => {
    const rings = secs.map((s) => ringAt(s, zc, k, kt, n).map((p) => dent(p, dents)))
    const idx = rings.map((r, i) => {
      const cy = (secs[i].y0 + secs[i].y1) / 2
      return r.map((p, j) => {
        const a = r[(j + r.length - 1) % r.length],
          b = r[(j + 1) % r.length]
        let nn = unit(cross([1, 0, 0], plus(b, a, -1)))
        if (nn[1] * (p[1] - cy) + nn[2] * (p[2] - zc) < 0) nn = [-nn[0], -nn[1], -nn[2]]
        return m.vertex(p, unit([secs[i].nx ?? 0, nn[1], nn[2]]), paint(p))
      })
    })
    for (let i = 0; i + 1 < idx.length; i++) {
      const A = idx[i],
        B = idx[i + 1]
      for (let j = 0; j < A.length; j++) {
        const j1 = (j + 1) % A.length
        m.join(A[j], A[j1], B[j1], B[j])
      }
    }
    for (const [i, sg] of [
      [0, -1],
      [rings.length - 1, 1],
    ] as [number, number][]) {
      const r = rings[i]
      const c: Vec = [secs[i].x, (secs[i].y0 + secs[i].y1) / 2, zc]
      const col = shade(paint(c), 0.9)
      for (let j = 0; j < r.length; j++) m.quad(r[j], r[(j + 1) % r.length], c, c, col, [sg, 0, 0])
    }
  }
  // Bevelled slab (trim, hatch, rail).
  const slab = (
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    hw: number,
    zc: number,
    r: number,
    col: number,
  ) => {
    const S = (x: number, i: number, nx: number): Sec => ({
      x,
      y0: y0 + i * 0.6,
      y1: y1 - i * 0.6,
      hw: hw - i,
      rt: r,
      rb: r,
      nx,
    })
    loft(
      [S(x0, r, -0.7), S(x0 + r * 0.7, 0, 0), S(x1 - r * 0.7, 0, 0), S(x1, r, 0.7)],
      zc,
      (p) => shade(col, 0.85 + 0.25 * soft(p, 1.7)),
      [],
      0,
      0,
      1,
    )
  }
  // Quad whose normal faces away from `ref`.
  const outQuad = (a: Vec, b: Vec, c: Vec, d: Vec, col: number, ref: Vec) => {
    let n = unit(cross(plus(b, a, -1), plus(d, a, -1)))
    const o = [
      (a[0] + b[0] + c[0] + d[0]) / 4 - ref[0],
      (a[1] + b[1] + c[1] + d[1]) / 4 - ref[1],
      (a[2] + b[2] + c[2] + d[2]) / 4 - ref[2],
    ]
    if (n[0] * o[0] + n[1] * o[1] + n[2] * o[2] < 0) n = [-n[0], -n[1], -n[2]]
    m.quad(a, b, c, d, col, n)
  }
  // Surface of revolution around a z-parallel axis through c; prof = [radius, axial offset].
  const lathe = (
    c: Vec,
    prof: [number, number][],
    seg: number,
    cols: number[],
    zig = 0,
    jit = 0.12,
    arc: [number, number] = [0, tau],
  ) => {
    const rmax = Math.max(...prof.map((q) => q[0]))
    const pt = (i: number, q: [number, number]): Vec => {
      const t = arc[0] + ((arc[1] - arc[0]) * i) / seg
      const r = q[0] > rmax * 0.97 ? q[0] * (1 - zig * (i % 2)) : q[0]
      return [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r, c[2] + q[1]]
    }
    for (let k = 0; k + 1 < prof.length; k++)
      for (let i = 0; i < seg; i++)
        outQuad(
          pt(i, prof[k]),
          pt(i + 1, prof[k]),
          pt(i + 1, prof[k + 1]),
          pt(i, prof[k + 1]),
          shade(cols[k % cols.length], 1 - jit * vr()),
          c,
        )
  }
  // Tyre with bulged sidewalls and tread blocks, dished rim, hub and lug nuts. o = outward z sign.
  const wheel = (
    x: number,
    y: number,
    z: number,
    R: number,
    wd: number,
    o: number,
    rimCol: number,
    hubCol: number,
    seg = 26,
    both = false,
  ) => {
    const h = wd / 2,
      c: Vec = [x, y, z]
    const tyre = (
      [
        [0.6, 0.96],
        [0.82, 1],
        [0.95, 0.8],
        [1, 0.42],
        [1, -0.42],
        [0.95, -0.8],
        [0.82, -1],
        [0.6, -0.96],
      ] as [number, number][]
    ).map(([r, a]): [number, number] => [r * R, a * h])
    lathe(c, tyre, seg, [0x232120, 0x2a2724, 0x3b372f, 0x2e2b27, 0x3b372f, 0x2a2724, 0x232120], 0.05, 0.25)
    const rimSide = (sd: number) => {
      const P = (
        [
          [0.7, 0.9],
          [0.64, 1.03],
          [0.58, 0.9],
          [0.32, 0.76],
          [0.28, 0.96],
          [0.14, 1.0],
          [0.02, 1.0],
        ] as [number, number][]
      ).map(([r, a]): [number, number] => [r * R, a * h * sd])
      lathe(
        c,
        P,
        seg,
        [rimCol, shade(rimCol, 0.7), shade(rimCol, 0.5), shade(hubCol, 0.7), hubCol, shade(hubCol, 0.8)],
        0,
        0.15,
      )
      for (let i = 0; i < 6; i++) {
        const t = (i * tau) / 6
        m.rod(
          [x + Math.cos(t) * 0.2 * R, y + Math.sin(t) * 0.2 * R, z + sd * h * 0.98],
          [x + Math.cos(t) * 0.2 * R, y + Math.sin(t) * 0.2 * R, z + sd * h * 1.12],
          0.05 * R,
          0.04 * R,
          0x3a3631,
          5,
        )
      }
    }
    rimSide(o)
    if (both) rimSide(-o)
  }
  // Dark wheel well with a flared lip, on a body side at z (s = outward sign).
  const arch = (x: number, y: number, z: number, R: number, s: number, lip = 0x2a2018) => {
    const a0 = -0.07,
      a1 = pi + 0.07,
      n = 12
    const c: Vec = [x, y, z]
    const P = (i: number, dz = 0): Vec => {
      const t = a0 + ((a1 - a0) * i) / n
      return [x + Math.cos(t) * R, y + Math.sin(t) * R, z + s * dz]
    }
    for (let i = 0; i < n; i++) {
      m.leaf(P(i), P(i + 1), c, 0x2a2420, [0, 0, s])
      m.rod(P(i, 0.012), P(i + 1, 0.012), 0.035, 0.035, lip, 4)
    }
  }
  const busSecs = (y0: number, y1: number, hw: number, rt: number, rb: number, L = 5): Sec[] =>
    [-1, -0.988, -0.9, -0.78, -0.64, -0.48, -0.32, -0.16, 0, 0.16, 0.32, 0.48, 0.64, 0.78, 0.9, 0.988, 1].map(
      (f) => {
        const dx = f * L
        const e = Math.max(0, Math.abs(dx) - (L - 0.1))
        const inset = e * 1.2
        return {
          x: cx + dx,
          y0: y0 + inset * 0.5,
          y1: y1 - inset,
          hw: hw - inset,
          rt,
          rb,
          nx: e > 0 ? Math.sign(dx) * (e > 0.05 ? 0.7 : 0.35) : 0,
        }
      },
    )
  m = vehicles
  const cx = -50.5,
    cz = 12.6
  solid(cx, cz, 10, 2.4, 3)
  const busDents: Dent[] = [
    { at: [cx + 1.64, 1.9, cz + 1.2], r: 0.9, d: 0.07, dir: [0, 0, -1] },
    { at: [cx - 3.28, 2.1, cz - 1.2], r: 0.8, d: 0.06, dir: [0, 0, 1] },
    { at: [cx + 5, 1.2, cz + 0.8], r: 0.7, d: 0.1, dir: [-1, 0, 0] },
    { at: [cx - 5, 0.8, cz - 0.2], r: 0.5, d: 0.06, dir: [1, 0, 0] },
    { at: [cx + 3.7, 2.96, cz + 0.5], r: 0.8, d: 0.06, dir: [0, -1, 0] },
    { at: [cx - 1.0, 2.8, cz + 0.9], r: 0.7, d: 0.05, dir: [0, -1, 0] },
    { at: [cx - 1.5, 0.75, cz + 1.23], r: 0.7, d: 0.09, dir: [0, 0, -1] },
    { at: [cx + 0.5, 0.7, cz - 1.23], r: 0.6, d: 0.07, dir: [0, 0, 1] },
  ]
  // Faded chalky yellow, sun-bleached roof line, rusty sills.
  const upperPaint = (p: Vec) => {
    let c = mix(0xc09a26, 0xa4903c, soft(p))
    c = mix(c, 0xb7a872, clamp01((p[1] - 2.25) / 0.6) * 0.45)
    c = mix(c, mix(0x6a4a2a, 0x4e4332, soft(p, 2.3)), clamp01((1.45 - p[1]) / 0.7) * 0.8)
    return mix(c, 0x80602e, clamp01((soft(p, 3.1) - 0.72) / 0.2) * 0.5)
  }
  const skirtPaint = (p: Vec) => {
    const c = mix(0x7d4624, 0x9a6038, soft(p, 1.3))
    return mix(c, mix(0x3e2c20, 0x5a3a22, soft(p, 2.6)), clamp01((0.95 - p[1]) / 0.4) * 0.6)
  }
  const roofPaint = (p: Vec) => {
    const c = mix(0xb4a468, 0x9a8f62, soft(p, 1.4))
    return mix(c, 0x5a6a38, clamp01((soft(p, 2.1) - 0.75) / 0.2) * 0.55)
  }
  loft(busSecs(0.5, 1.02, 1.23, 0.05, 0.05), cz, skirtPaint, busDents, 2, 2)
  loft(busSecs(0.96, 2.8, 1.215, 0.3, 0.05), cz, upperPaint, busDents, 5, 2)
  loft(busSecs(2.74, 2.96, 1.12, 0.09, 0.03, 4.92), cz, roofPaint, busDents, 1, 2, 2)
  slab(cx - 4.9, cx + 4.9, 1.33, 1.45, 1.235, cz, 0.03, 0x4b4034) // belt moulding
  slab(cx + 0.7, cx + 1.3, 2.96, 3.05, 0.3, cz, 0.03, 0x8a8660) // roof hatch
  // Chassis rails, fuel tank and a drooping tailpipe under the floor.
  for (const s of [-1, 1]) bx(cx, cz + s * 0.62, 9.2, 0.12, 0.14, 0x2b2926, 0.38)
  m.rod([cx - 1.8, 0.33, cz + 0.55], [cx - 0.5, 0.33, cz + 0.55], 0.2, 0.2, 0x6a4a30, 8)
  m.rod([cx - 4.4, 0.4, cz + 0.45], [cx - 5.15, 0.36, cz + 0.45], 0.05, 0.05, 0x3a3835, 8)
  for (const s of [-1, 1]) {
    const zf = cz + s * 1.215
    for (let i = 0; i < 6; i++) {
      const x = cx - 4.1 + i * 1.64
      if (s === -1 && i === 5) continue // door slot
      const dusty = i === 2,
        gone = (s === 1 && i === 4) || (s === -1 && i === 1)
      const zg = zf + s * 0.016
      const g0 = dusty ? 0x55706b : 0x1b2b2e,
        g1 = dusty ? 0x86a09a : 0x405c5c
      bx(x, zf, 1.27, 0.02, 0.92, 0x181a17, 1.64) // rubber gasket
      bx(x, zf, 0.045, 0.04, 0.88, 0xa8892c, 1.66) // mullion
      const pane = (ya: number, yb: number, a: number, b: number) =>
        panes.quad(
          [x - 0.55, ya, zg],
          [x + 0.55, ya, zg],
          [x + 0.55, yb, zg],
          [x - 0.55, yb, zg],
          a,
          [0, 0, s],
          b,
        )
      if (gone) {
        m.leaf([x - 0.55, 1.72, zg], [x - 0.05, 1.72, zg], [x - 0.45, 2.1, zg], g0, [0, 0, s])
        m.leaf([x + 0.55, 1.72, zg], [x + 0.1, 1.72, zg], [x + 0.5, 1.95, zg], g0, [0, 0, s])
      } else {
        pane(1.72, 2.1, g0, mix(g0, g1, 0.5))
        pane(2.12, 2.5, mix(g0, g1, 0.5), g1)
      }
      m.rod([x - 0.56, 2.11, zg], [x + 0.56, 2.11, zg], 0.012, 0.012, 0x1a1c1a, 4) // slider rail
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
  // Weathering: panel seams, rust blooms with run-off, curled roof skin, drip moss.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = cx - 3.28 + i * 1.64
      m.rod([x, 1.02, cz + s * 1.218], [x, 2.62, cz + s * 1.218], 0.007, 0.007, 0x4a3c20, 3)
    }
    for (let i = 0; i < 16; i++) {
      const x = cx - 4.6 + vr() * 9.2,
        y = vr() < 0.7 ? 1.08 + vr() * 0.4 : 2.58 + vr() * 0.1,
        w = 0.2 + vr() * 0.5,
        h = 0.1 + vr() * 0.22,
        c = mix(0x6a3a1e, 0x8c5a2c, vr()),
        z = cz + s * 1.222,
        sx = x + w * (0.2 + vr() * 0.6),
        L = 0.2 + vr() * 0.5
      if (s === -1 && x > cx + 3.1 && x < cx + 4.8) continue
      m.quad(
        [x, y, z],
        [x + w, y + 0.03, z],
        [x + w * 0.85, y + h, z],
        [x + 0.04, y + h * 0.9, z],
        shade(c, 0.8),
        [0, 0, s],
        c,
      )
      m.quad(
        [sx, y, z],
        [sx + 0.05, y, z],
        [sx + 0.04, y - L, z],
        [sx - 0.01, y - L, z],
        shade(c, 0.7),
        [0, 0, s],
        mix(c, 0xa4903c, 0.6),
      )
    }
  }
  m.quad(
    [cx - 4.6, 2.97, cz + 0.95],
    [cx - 4.05, 2.97, cz + 0.95],
    [cx - 4.0, 3.07, cz + 1.12],
    [cx - 4.62, 3.1, cz + 1.1],
    0x9a8f62,
    [0, 0.9, 0.4],
    0x7a6f4c,
  )
  for (const [dx, dz] of [
    [-4.5, -0.9],
    [-2.0, 0.95],
    [0.3, -0.95],
    [3.9, 0.9],
  ])
    m.clump([cx + dx, 2.99, cz + dz], 0.2, 0.05, 0.14, 0x56683a, 5)
  m.rod([cx + 3.22, 0.75, cz - 1.3], [cx + 3.22, 2.2, cz - 1.3], 0.022, 0.022, 0x6a665c, 5) // door grab rail
  // Seized folding doors, rubber seals and a corroded step.
  bx(cx + 3.93, cz - 1.25, 1.24, 0.04, 2.03, 0x282925, 0.53)
  for (const x of [cx + 3.65, cx + 4.21]) {
    bx(x, cz - 1.28, 0.51, 0.035, 1.9, 0xb98926, 0.6)
    for (const y of [0.76, 1.56]) panes.box(x, y + 0.345, cz - 1.31, 0.39, 0.69, 0.03, 0x354548)
  }
  bx(cx + 3.93, cz - 1.3, 1.26, 0.24, 0.085, 0x624635, 0.45)
  for (let i = 0; i < 6; i++) bx(cx - 4.48, cz - 1.24, 0.82, 0.042, 0.032, 0x483e30, 0.61 + i * 0.062)
  for (const x of [cx - 4, cx - 1.2, cx + 1.5])
    for (const s of [-1, 1]) {
      bx(x, cz + s * 0.9, 0.05, 0.05, 0.25, 0x4b4742, 2.95)
    }
  // front, rear
  const fx = cx + 5
  bx(fx + 0.012, cz, 0.04, 2.0, 1.1, 0x14181a, 1.5) // gasket
  for (const h of [-1, 1]) {
    const za = cz + h * 0.04,
      zb = cz + h * 0.93
    panes.quad(
      [fx + 0.036, 1.58, za],
      [fx + 0.036, 1.58, zb],
      [fx + 0.036, 1.8, zb],
      [fx + 0.036, 1.8, za],
      0x4c5a52,
      [1, 0, 0],
      0x2a4040,
    )
    panes.quad(
      [fx + 0.036, 1.8, za],
      [fx + 0.036, 1.8, zb],
      [fx + 0.036, 2.54, zb],
      [fx + 0.036, 2.54, za],
      0x2a4040,
      [1, 0, 0],
      0x56726e,
    )
  }
  m.rod([fx + 0.04, 1.5, cz], [fx + 0.04, 2.6, cz], 0.03, 0.03, 0x14181a, 4)
  for (const [dz, y] of [
    [-0.4, 1.7],
    [-0.3, 2.45],
    [0.45, 2.5],
    [0.9, 2.1],
    [0.8, 1.65],
  ])
    m.rod([fx + 0.045, 2.0, cz + 0.5], [fx + 0.045, y, cz + 0.5 + dz], 0.004, 0.004, 0x9db0aa, 3)
  bx(fx - 0.01, cz, 0.04, 1.4, 0.25, 0xb97a30, 2.65) // destination blind
  for (let i = 0; i < 3; i++) bx(fx + 0.012, cz - 0.4 + i * 0.4, 0.01, 0.25, 0.08, 0x4a3a22, 2.74)
  bx(fx + 0.02, cz, 0.04, 1.4, 0.35, 0x2a2926, 0.7) // grille
  for (let i = 0; i < 5; i++)
    m.rod(
      [fx + 0.045, 0.74 + i * 0.075, cz - 0.65],
      [fx + 0.045, 0.74 + i * 0.075, cz + 0.65],
      0.012,
      0.012,
      0x6a665e,
      4,
    )
  // sagging bumper bar with raked ends
  m.rod([fx + 0.1, 0.57, cz - 1.0], [fx + 0.1, 0.52, cz + 1.0], 0.1, 0.1, 0x3a3733, 8)
  m.rod([fx + 0.1, 0.57, cz - 1.0], [fx - 0.05, 0.6, cz - 1.22], 0.09, 0.08, 0x3a3733, 6)
  m.rod([fx + 0.1, 0.52, cz + 1.0], [fx - 0.05, 0.5, cz + 1.22], 0.09, 0.08, 0x3a3733, 6)
  for (const s of [-1, 1]) {
    // headlamp: housing, lens (smashed on one side)
    const hz = cz + s * 0.8
    m.rod([fx - 0.03, 0.95, hz], [fx + 0.1, 0.95, hz], 0.2, 0.19, 0x3b372f, 10)
    if (s === 1) m.rod([fx + 0.1, 0.95, hz], [fx + 0.15, 0.95, hz], 0.15, 0.14, 0xcfc597, 10)
    else {
      m.rod([fx + 0.1, 0.95, hz], [fx + 0.12, 0.95, hz], 0.15, 0.1, 0x58544a, 10)
      m.rod([fx + 0.12, 0.95, hz], [fx + 0.1, 0.62, hz - 0.1], 0.008, 0.008, 0x1a1a18, 3)
    }
    // wiper, parked on one side and standing off the glass on the other
    const pz = cz + s * 0.78
    const P: Vec = [fx + 0.05, 1.6, pz]
    const T: Vec = s === 1 ? [fx + 0.14, 2.22, cz + 0.3] : [fx + 0.05, 1.7, cz + s * -0.07]
    m.rod(P, offset(P, 0, 0.03, 0), 0.03, 0.03, 0x2b2a28, 5)
    m.rod(P, T, 0.01, 0.01, 0x3a3835, 3)
    const A = plus(P, plus(T, P, -1), 0.3)
    m.rod(offset(A, 0, -0.035, 0), offset(T, 0, -0.035, 0), 0.02, 0.02, 0x121212, 4)
    // mirror arm and head (one torn loose)
    const loose = s === -1
    const mz = cz + s * (loose ? 1.4 : 1.5)
    m.rod([fx - 0.15, 2.0, cz + s * 1.2], [fx - 0.08, loose ? 1.75 : 2.05, mz], 0.015, 0.015, 0x2b2b28, 4)
    bx(fx - 0.08, mz, 0.06, 0.05, 0.28, 0x2d2c28, loose ? 1.45 : 1.92)
    m.quad(
      [fx - 0.112, loose ? 1.47 : 1.94, mz - 0.02],
      [fx - 0.112, loose ? 1.47 : 1.94, mz + 0.02],
      [fx - 0.112, loose ? 1.71 : 2.18, mz + 0.02],
      [fx - 0.112, loose ? 1.71 : 2.18, mz - 0.02],
      0x3a4c4c,
      [-1, 0, 0],
      0x6a8482,
    )
    // tail lamp cluster
    bx(cx - 5.03, cz + s * 0.9, 0.06, 0.29, 0.34, 0x1f1d1b, 0.98)
    bx(cx - 5.065, cz + s * 0.9, 0.02, 0.23, 0.28, s === 1 ? 0x8f2e29 : 0x9a8c6a, 1.01)
    m.rod([cx - 5.1, 0.6, cz + s * 0.3], [cx - 5.1, 2.9, cz + s * 0.3], 0.025, 0.025, 0x4b4742, 4)
  }
  // rear window, gasket and plate
  bx(cx - 5.015, cz, 0.03, 1.5, 0.7, 0x14181a, 1.85)
  panes.quad(
    [cx - 5.032, 1.9, cz - 0.7],
    [cx - 5.032, 1.9, cz + 0.7],
    [cx - 5.032, 2.5, cz + 0.7],
    [cx - 5.032, 2.5, cz - 0.7],
    0x2a403f,
    [-1, 0, 0],
    0x55706c,
  )
  bx(cx - 5.06, cz, 0.02, 0.5, 0.2, 0xb6ad8c, 0.75)
  for (let i = 0; i < 5; i++) bx(cx - 5.1, cz, 0.04, 0.6, 0.03, 0x4b4742, 0.8 + i * 0.4)
  // wheels (one missing, bus rests on blocks)
  for (const x of [cx - 3.3, cx + 3.2])
    for (const s of [-1, 1]) {
      arch(x, 0.55, cz + s * 1.234, 0.68, s)
      if (x > cx && s === -1) {
        for (let i = 0; i < 3; i++)
          bx(x, cz - 1.0, 0.5 - i * 0.05, 0.4, 0.2, mix(0x8a8780, 0xa09c94, rnd()), i * 0.2)
        // bare axle stub and brake drum
        m.rod([x, 0.55, cz - 1.0], [x, 0.55, cz - 1.45], 0.09, 0.08, 0x3a3530, 6)
        lathe(
          [x, 0.55, cz - 1.3],
          [
            [0.3, -0.07],
            [0.3, 0.07],
            [0.12, 0.09],
            [0.03, 0.09],
          ],
          12,
          [0x6a4a34, 0x5a4636, 0x3a3128],
          0,
          0.2,
        )
        continue
      }
      wheel(x, 0.55, cz + s * 1.15, 0.55, 0.3, s, 0x6d6254, 0x9a5a30)
    }
  wheel(cx + 0.8, 0.55, cz - 1.85, 0.55, 0.3, -1, 0x6a6050, 0x7a5a3a, 26, true)
  solid(cx + 0.8, cz - 1.85, 1.1, 0.4, 1.1)
  m = structures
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
  m = masonry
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
  m = structures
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
  m = vehicles
  // Rusty microcar on the west side.
  solid(-54.2, 34, 3.6, 1.6, 1.5)
  const carPaint = (p: Vec) => {
    let c = mix(0x3b7f88, 0x4a8a8a, soft(p))
    c = mix(c, 0x7fa3a0, clamp01((p[1] - 0.8) / 0.4) * 0.3)
    c = mix(c, mix(0x6a3a22, 0x4a3a2e, soft(p, 2.4)), clamp01((0.62 - p[1]) / 0.25) * 0.8)
    return mix(c, 0x7a4a2c, clamp01((soft(p, 2.7) - 0.7) / 0.2) * 0.55)
  }
  const roofCarPaint = (p: Vec) =>
    mix(mix(0x2f656c, 0x3f7078, soft(p, 1.3)), 0x56683a, clamp01((soft(p, 2.2) - 0.78) / 0.2) * 0.5)
  const carDents: Dent[] = [
    { at: [-53.0, 0.93, 34.15], r: 0.55, d: 0.09, dir: [0, -1, 0] },
    { at: [-54.6, 0.7, 34.8], r: 0.5, d: 0.08, dir: [0, 0, -1] },
    { at: [-55.2, 0.55, 33.2], r: 0.45, d: 0.07, dir: [0, 0, 1] },
    { at: [-52.4, 0.5, 33.5], r: 0.4, d: 0.09, dir: [1, 0, 0] },
    { at: [-54.2, 1.58, 33.8], r: 0.5, d: 0.04, dir: [0, -1, 0] },
  ]
  const T = (x: number, y0: number, y1: number, hw: number, nx = 0): Sec => ({
    x,
    y0,
    y1,
    hw,
    rt: 0.16,
    rb: 0.07,
    nx,
  })
  loft(
    [
      T(-56.0, 0.44, 0.8, 0.64, -0.7),
      T(-55.92, 0.39, 0.88, 0.74, -0.35),
      T(-55.6, 0.35, 0.95, 0.8),
      T(-55.0, 0.35, 0.97, 0.8),
      T(-54.2, 0.35, 0.96, 0.8),
      T(-53.5, 0.35, 0.95, 0.8),
      T(-53.0, 0.35, 0.92, 0.8),
      T(-52.65, 0.37, 0.86, 0.77),
      T(-52.46, 0.4, 0.8, 0.7),
      T(-52.4, 0.44, 0.74, 0.58, 0.7),
    ],
    34,
    carPaint,
    carDents,
    2,
    4,
  )
  const Cb = (x: number, y1: number, hw: number, nx = 0): Sec => ({
    x,
    y0: 0.92,
    y1,
    hw,
    rt: 0.06,
    rb: 0.02,
    nx,
  })
  loft(
    [
      Cb(-53.42, 1.0, 0.66, 0.7),
      Cb(-53.52, 1.2, 0.69),
      Cb(-53.66, 1.42, 0.7),
      Cb(-53.85, 1.5, 0.7),
      Cb(-54.4, 1.5, 0.7),
      Cb(-55.0, 1.5, 0.7),
      Cb(-55.2, 1.44, 0.69),
      Cb(-55.33, 1.28, 0.67),
      Cb(-55.4, 1.05, 0.62, -0.7),
    ],
    34,
    carPaint,
    carDents,
    1,
    2,
  )
  const Rf = (x: number, y1: number, hw: number, nx = 0): Sec => ({
    x,
    y0: 1.44,
    y1,
    hw,
    rt: 0.07,
    rb: 0.02,
    nx,
  })
  loft(
    [
      Rf(-55.42, 1.46, 0.64, -0.7),
      Rf(-55.34, 1.55, 0.72),
      Rf(-55.0, 1.58, 0.74),
      Rf(-54.4, 1.59, 0.74),
      Rf(-53.8, 1.58, 0.74),
      Rf(-53.5, 1.54, 0.7),
      Rf(-53.4, 1.46, 0.62, 0.7),
    ],
    34,
    roofCarPaint,
    carDents,
    0,
    2,
    2,
  )
  // Windscreen (raked) and rear glass with tinted gradient, wiper and cracks.
  const gw = (u: number, dz: number): Vec => [-53.454 - 0.196 * u + 0.012, 1.06 + 0.34 * u + 0.007, 34 + dz]
  panes.quad(
    gw(0.02, 0.58),
    gw(0.02, -0.58),
    gw(0.98, -0.58),
    gw(0.98, 0.58),
    0x24383a,
    [0.87, 0.5, 0],
    0x587672,
  )
  m.rod(gw(0.05, -0.4), gw(0.45, 0.2), 0.01, 0.01, 0x2a2927, 3)
  m.rod(gw(0.03, -0.2), gw(0.4, 0.3), 0.018, 0.018, 0x121212, 4)
  for (const [u, dz] of [
    [0.9, 0.3],
    [0.7, 0.55],
    [0.2, 0.5],
    [0.95, -0.1],
  ])
    m.rod(gw(0.6, 0.1), gw(u, dz), 0.004, 0.004, 0x9db0aa, 3)
  panes.quad(
    [-55.37, 1.12, 33.54],
    [-55.37, 1.12, 34.46],
    [-55.19, 1.42, 34.46],
    [-55.19, 1.42, 33.54],
    0x2a3a3b,
    [-0.8, 0.6, 0],
    0x4f6866,
  )
  // Pressed grille, bonnet trim, a bent bumper and a faded enamel plate.
  bx(-52.4, 34, 0.028, 0.71, 0.284, 0x252522, 0.466)
  for (let i = 0; i < 17; i++) {
    const z = 33.68 + i * 0.04
    m.rod([-52.371, 0.486, z], [-52.378, 0.73, z], 0.007, 0.006, 0x928775, 5)
  }
  for (const height of [0.463, 0.749]) {
    m.rod([-52.37, height, 33.64], [-52.37, height, 34.36], 0.016, 0.016, 0xb6b0a2, 8)
  }
  m.rod([-52.357, 0.68, 34], [-52.329, 0.68, 34], 0.059, 0.05, 0xaa793d, 16)
  m.rod([-52.36, 0.4, 33.31], [-52.33, 0.36, 34.68], 0.051, 0.054, 0x857f73, 10)
  bx(-52.267, 34, 0.022, 0.408, 0.106, 0xc0ad73, 0.324)
  for (let i = 0; i < 6; i++) bx(-52.253, 33.844 + i * 0.061, 0.008, 0.025, 0.052, 0x332e2b, 0.352)
  for (const side of [-1, 1]) {
    const z = 34 + side * 0.68
    m.rod([-52.342, 0.38, z], [-52.62, 0.39, z + side * 0.144], 0.056, 0.042, 0x776b5a, 8)
    m.rod([-52.42, 0.51, 34 + side * 0.52], [-52.36, 0.51, 34 + side * 0.52], 0.049, 0.042, 0xc8712f, 14)
    // Each glass lens has a raised bezel and vertical flutes.
    const center = 34 + side * 0.5
    m.rod([-52.58, 0.7, center], [-52.35, 0.7, center], 0.148, 0.136, 0x292a27, 24)
    m.rod([-52.35, 0.7, center], [-52.325, 0.7, center], 0.135, 0.124, 0xb4ad9c, 24)
    m.rod([-52.325, 0.7, center], [-52.311, 0.7, center], 0.108, 0.098, 0xd7cfaf, 24)
    for (let i = -5; i <= 5; i++) {
      const dz = i * 0.017,
        dy = Math.sqrt(0.098 ** 2 - dz * dz)
      m.rod([-52.31, 0.7 - dy, center + dz], [-52.31, 0.7 + dy, center + dz], 0.003, 0.003, 0x92886f, 4)
    }
    const rail = 34 + side * 0.51
    m.rod([-53.39, 0.935, rail], [-52.69, 0.84, rail], 0.007, 0.007, 0x233d3b, 4)
    m.rod([-52.69, 0.84, rail], [-52.45, 0.795, rail], 0.007, 0.007, 0x233d3b, 4)
    m.rod([-53.7, 1.035, 34 + side * 0.68], [-53.58, 1.117, 34 + side * 0.92], 0.014, 0.016, 0x585445, 6)
    m.rod([-53.606, 1.151, 34 + side * 0.92], [-53.56, 1.151, 34 + side * 0.92], 0.081, 0.074, 0x4c5c58, 16)
  }
  // Door seams, handles, sills and lamps.
  for (const s of [-1, 1]) {
    const dz = 34 + s * 0.806
    for (const x of [-55.05, -53.95]) m.rod([x, 0.45, dz], [x, 0.93, dz], 0.006, 0.006, 0x14201f, 3)
    m.rod([-55.05, 0.45, dz], [-53.95, 0.45, dz], 0.006, 0.006, 0x14201f, 3)
    m.rod([-54.1, 0.78, dz], [-54.0, 0.78, dz], 0.014, 0.014, 0x7b776c, 4)
    const wz = 34 + s * 0.89
    for (const x of [-55.3, -53.1]) {
      arch(x, 0.32, 34 + s * 0.806, 0.36, s)
      lathe(
        [x, 0.32, wz],
        [
          [0.34, -0.12],
          [0.4, -0.12],
          [0.4, 0.12],
          [0.34, 0.12],
        ],
        10,
        [0x2d6670, 0x3b7f88, 0x336f78],
        0,
        0.2,
        [-0.1, pi + 0.1],
      )
      wheel(x, 0.32, wz, 0.32, 0.18, s, 0x8a8478, 0x6a6458, 24)
    }
    bx(-52.7, 34 + s * 0.74, 0.1, 0.02, 0.1, 0x2a2926, 0.55)
    bx(-56.03, 34 + s * 0.55, 0.04, 0.14, 0.1, 0x8f2e29, 0.7)
    bx(-54.4, 34 + s * 0.707, 1.5, 0.02, 0.35, 0x151a1b, 1.05) // window gasket
    if (s === 1) {
      panes.quad(
        [-55.08, 1.09, 34.724],
        [-53.72, 1.09, 34.724],
        [-53.72, 1.36, 34.724],
        [-55.08, 1.36, 34.724],
        0x2a3c3e,
        [0, 0, 1],
        0x587270,
      )
    } else {
      panes.quad(
        [-55.08, 1.09, 33.276],
        [-53.72, 1.09, 33.276],
        [-53.72, 1.36, 33.276],
        [-55.08, 1.36, 33.276],
        0x1c2a2d,
        [0, 0, -1],
        0x4a6563,
      )
    }
    // Ragged rust patches bleed down from the window and sill.
    for (let i = 0; i < 5; i++) {
      const x = -55.52 + rnd() * 2.38
      const w = 0.08 + 0.21 * rnd(),
        h = 0.05 + rnd() * 0.16,
        colour = rust()
      const y = 0.44 + rnd() * 0.46
      for (let j = 0; j < 12; j++) {
        const t = j / 12,
          fall = h * (0.24 + 0.76 * Math.sin(t * pi)) * (0.38 + 0.71 * vr())
        const u = x + w * t
        m.leaf([u, y, dz], [u + w * 0.124, y + 0.009 * vr(), dz], [u + 0.011, y - fall, dz], colour, [
          0,
          0,
          s,
        ])
      }
    }
  }
  m = structures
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
