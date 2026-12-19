import { Batch, type Vec, tau, randomStream, shade, mix, plus, offset, unit } from './geometry'
import { limb } from './leaves'

// The leaf's own UVs encode distance from the stalk and signed distance
// from the centre vein. Non-leaf triangles use a negative U sentinel.
export class CaneBatch extends Batch {
  override vertex(p: Vec, n: Vec, c: number, u = -1, v = 0) {
    this.uv.push(u, v)
    return super.vertex(p, n, c)
  }
}

// Close brambles have folded blades, raised veins, fruit and woody canes.
// All leaves on a cane grow from the same curve.
export function brambles() {
  const b = new CaneBatch()
  const rand = randomStream(7412)
  const { sin, cos, PI } = Math
  function blade(
    start: Vec,
    angle: number,
    length: number,
    lift: number,
    width: number,
    color: number,
    n = 7,
  ) {
    const dx = cos(angle),
      dz = sin(angle),
      bend = 0.111 + rand() * 0.15,
      roll = rand() - 0.5
    const at = (u: number, v: number): Vec => {
      // serrated margin: sawtooth teeth on the edge only, midrib stays smooth
      const tooth = n > 7 ? 1 + 0.085 * Math.abs(v) * (((u * 9) % 1) - 0.4) : 1
      const w =
        v *
        width *
        tooth *
        (0.96 + 0.04 * cos(PI * u * n)) *
        Math.pow(Math.max(0, sin(u * PI)), 0.78) *
        (1.12 - 0.29 * u)
      const h =
        lift * u + length * bend * sin(u * PI * 0.97) + roll * w + 0.24 * Math.abs(w) - 0.16 * length * u * u
      return offset(start, length * u * dx - w * dz, h, length * u * dz + w * dx)
    }
    for (let i = 0; i <= n; i++) {
      const u = i / n
      const slope = lift / length + bend * PI * 0.97 * cos(0.97 * PI * u) - 0.32 * u
      const value = 0.55 + 0.51 * sin(PI * u * 0.81) + 0.065 * cos(PI * i)
      for (let j = -1; j <= 1; j++) {
        const d = roll + j * 0.31
        const norm = unit([-slope * dx + d * dz, 1, -slope * dz - d * dx])
        const k = b.vertex(at(u, j), norm, shade(color, value * (j === 0 ? 1.04 : 0.9)), u, j)
        if (i > 0 && j > -1) b.join(k - 4, k - 3, k, k - 1)
      }
    }
  }
  // Compound bramble leaf: petiole, terminal leaflet and lateral pairs.
  function compound(p: Vec, angle: number, size: number, color: number, five: boolean) {
    const dx = cos(angle),
      dz = sin(angle)
    const q = offset(p, dx * size * 0.34, size * 0.05, dz * size * 0.34)
    b.rod(p, q, 0.0017, 0.0012, shade(color, 0.8), 3)
    const lf = five ? 12 : 8
    const mid = five ? offset(p, dx * size * 0.17, size * 0.03, dz * size * 0.17) : q
    blade(q, angle + (rand() - 0.5) * 0.3, size * 0.82, size * 0.08, size * 0.3, color, lf)
    for (const s of [-1, 1]) {
      blade(q, angle + s * (0.95 + rand() * 0.3), size * 0.6, size * 0.04, size * 0.22, shade(color, 0.92), 8)
      if (five)
        blade(
          mid,
          angle + s * (1.35 + rand() * 0.3),
          size * 0.4,
          size * 0.02,
          size * 0.15,
          shade(color, 0.86),
          8,
        )
    }
  }
  // Small five-petal bramble flower.
  function flower(q: Vec, s: number) {
    for (let k = 0; k < 5; k++) {
      const a = (k * tau) / 5 + rand() * 0.3
      const v = offset(q, s * cos(a), s * 0.25, s * sin(a))
      const half: Vec = [-0.5 * s * sin(a), 0, 0.5 * s * cos(a)]
      b.quad(
        plus(q, half, 0.3),
        plus(v, half, 0.8),
        plus(v, half, -0.8),
        plus(q, half, -0.3),
        shade(0xfdf6ee, 0.87 + rand() * 0.13),
        [0, 1, 0],
      )
    }
    b.clump(offset(q, 0, 0.002, 0), s * 0.2, s * 0.12, s * 0.2, 0xd9c35a, 4)
  }
  for (const [x, z, r] of [
    [-1.42, -0.45, 1.32],
    [-1.85, 0.56, 1.15],
    [-2.08, 1.6, 1.34],
    [-2.58, 2.77, 1.32],
    [3.82, -0.24, 1.09],
    [4.4, 0.51, 1.31],
    [4.45, 1.45, 1.27],
    [3.59, 3.54, 0.9],
    [-2.6, 5.6, 0.89],
    [2.65, 5.28, 0.8],
    [2.72, -0.34, 0.83],
    [-1.55, -0.58, 1.52],
  ]) {
    for (let i = 0; i < 19; i++) {
      const a = i * 2.4,
        reach = r * (rand() * 0.59 + 0.33),
        height = r * (0.45 + rand() * 0.81)
      const cx = cos(a) * reach,
        cz = sin(a) * reach
      const at = (t: number): Vec => [x + cx * t, height * (1.68 * t - 0.78 * t * t), z + cz * t]
      limb(
        b,
        at(0),
        [x + cx * 0.33, 0.56 * height, z + cz * 0.33],
        [x + cx * 0.67, 0.86 * height, z + cz * 0.67],
        at(1),
        0.012,
        0.003,
        0x684727,
        6,
        5,
      )
      const near = z < 3.6 && cx * x < 0.45
      const green = mix(0x3e5b29, 0x86963e, rand())
      // hooked thorns along the arching cane
      for (let j = 0; j < (near ? 7 : 3); j++) {
        const t = 0.1 + j * 0.13 + rand() * 0.06,
          ta = rand() * tau
        const p = at(t)
        b.rod(p, offset(p, cos(ta) * 0.012, -0.007, sin(ta) * 0.012), 0.0022, 0.0004, 0x8a4a35, 3)
      }
      for (let j = 0; j < 6; j++) {
        const t = 0.2 + j * 0.138 + rand() * 0.03
        const angle = a + (j % 2 ? 1.04 : -1.04) + rand() * 0.64
        const size = 0.2 + rand() * 0.2
        const color = shade(green, 0.57 + 0.42 * t + rand() * 0.16)
        compound(at(t), angle, size, color, near && j > 2)
        if (near && j > 3 && rand() < 0.5) flower(offset(at(t), 0, 0.03, 0), 0.02 + rand() * 0.012)
      }
      if (i % 3 || !near) continue
      const p = at(0.92)
      for (let k = 0; k < 4; k++) {
        const q = offset(p, rand() * 0.113, -0.09 - rand() * 0.13, rand() * 0.11)
        b.rod(p, q, 0.003, 0.0019, 0x754f38, 4)
        // irregular truss: green, red and black ripeness, varied size
        const ripe = rand()
        const c = ripe < 0.25 ? 0x6f8a3a : ripe < 0.5 ? 0xb23a3a : 0x3a2333
        const sc = 0.7 + rand() * 0.6,
          count = 8 + Math.floor(rand() * 12)
        for (let l = 0; l < count; l++) {
          const y = l / count,
            rr = 0.017 * sc * sin(0.36 + 2.5 * y)
          b.clump(
            offset(q, rr * sin(l * 2.4) + (rand() - 0.5) * 0.004, -0.046 * sc * y, rr * cos(l * 2.4)),
            0.011 * sc,
            0.012 * sc,
            0.011 * sc,
            shade(rand() < 0.15 ? 0x9c3640 : c, rand() * 0.48 + 0.84),
            5,
          )
        }
      }
    }
  }
  // Arched grasses, docks and oxeye daisies growing in the damp margins.
  for (let i = 0; i < 400; i++) {
    const z = rand() * 18 - 2,
      side = i % 2 ? 1 : -1
    const x = -1.05 * sin(Math.max(0, Math.min(1, z / 15)) * PI) + side * (1.15 + rand() * 1.34)
    if ((z < 3.42 && x > 0) || (z < 3 && x > -0.88) || Math.abs(z - 8.8) < 1.2) continue
    const p: Vec = [x, 0.001, z]
    const h = 0.08 + rand() * rand() * 0.3 // mostly low, ground-hugging tufts
    for (let j = 0; j < 11; j++) {
      const a = tau * rand()
      const c = mix(0x627b29, 0xb5ae4b, rand())
      if (i % 6 === 0) blade(p, a, h * rand() + 0.04, h * 0.58, h * 0.085, c)
      else {
        const dir: Vec = [cos(a), 0, sin(a)],
          axis: Vec = [-sin(a), 0, cos(a)]
        const len = h * (0.68 + rand() * 0.76),
          kink = rand() * 0.9
        for (let k = 0; k < 5; k++) {
          const t = k * 0.25
          const v = plus(
            offset(p, 0, len * (1.64 * t - t * t * (0.7 + kink * 0.74)), 0),
            dir,
            len * (0.11 + kink * t * t),
          )
          const w = (1.03 - t) * 0.012
          const col = shade(c, 0.37 + 0.69 * t)
          const m = b.vertex(plus(v, axis, -w), [0, 1, 0], col)
          b.vertex(plus(v, axis, w), [0, 1, 0], col)
          if (k) b.join(m - 2, m - 1, m + 1, m)
        }
      }
    }
    if (i % 4) continue
    const q = offset(p, 0.06 + rand() * 0.07, h + 0.06 + rand() * 0.06, 0)
    const fs = 0.65 + rand() * 0.45 // delicate, varied daisy size
    b.rod(p, q, 0.0022, 0.0014, 0x7d9135, 4)
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12
      const v = offset(q, 0.034 * fs * cos(a), 0.018 * rand(), 0.034 * fs * sin(a))
      const half: Vec = [-0.006 * fs * sin(a), 0.002, 0.006 * fs * cos(a)]
      b.quad(plus(q, half), plus(v, half, 0.72), plus(v, half, -0.72), plus(q, half, -1), 0xfff3cf, [0, 1, 0])
    }
    b.clump(offset(q, 0, 0.005, 0), 0.016, 0.011, 0.016, 0xe3a129, 7)
  }
  // Small white flowers reach out of the shade at the foot of the hedge.
  const flowering = randomStream(48)
  for (const [x, z] of [
    [-0.94, 0.18],
    [-0.99, 1.12],
    [-1.42, 3.8],
    [2.78, -0.31],
    [2.31, 4.26],
  ]) {
    for (let j = 0; j < 8; j++) {
      const a = j * 2.4
      const root: Vec = [x, 0, z]
      const tip = offset(root, 0.19 * cos(a), 0.16 + flowering() * 0.28, 0.21 * sin(a))
      b.rod(root, tip, 0.004, 0.002, 0x748e38, 4)
      flower(tip, 0.024 + 0.021 * flowering())
    }
  }
  return b
}
