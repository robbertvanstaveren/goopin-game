import { Batch, type Vec, tau, randomStream, shade, mix, plus, offset, unit } from './geometry'
import { limb } from './leaves'

// Close brambles have folded blades, raised veins, fruit and woody canes.
// All leaves on a cane grow from the same curve.
export function brambles(b: Batch) {
  const rand = randomStream(7412)
  const { sin, cos, PI } = Math
  function blade(
    start: Vec,
    angle: number,
    length: number,
    lift: number,
    width: number,
    color: number,
    detail: boolean,
  ) {
    const dx = cos(angle),
      dz = sin(angle),
      bend = 0.111 + rand() * 0.15,
      roll = rand() - 0.5
    const n = detail ? 14 : 7
    const at = (u: number, v: number): Vec => {
      const w =
        v *
        width *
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
        const k = b.vertex(at(u, j), norm, shade(color, value * (j === 0 ? 1.14 : 0.96)))
        if (i > 0 && j > -1) b.join(k - 4, k - 3, k, k - 1)
      }
      if (detail && i) {
        b.rod(at(u - 1 / n, 0), at(u, 0), 0.0014, 0.0011, shade(color, 1.42), 3)
        if (i % 2 === 0 && i < 9)
          for (const s of [-1, 1])
            b.rod(at(u - 0.08, 0), at(u + 0.1, s * 0.87), 0.0008, 0.00035, shade(color, 1.24), 3)
      }
    }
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
      for (let j = 0; j < 7; j++) {
        const t = 0.23 + j * 0.122
        const angle = a + (j % 2 ? 1.04 : -1.04) + rand() * 0.64
        const size = 0.133 + rand() * 0.151
        const color = shade(green, 0.57 + 0.42 * t + rand() * 0.16)
        const p = at(t)
        blade(p, angle, size, size * (rand() * 0.7 - 0.29), size * 0.37, color, near && j > 3)
        if (j > 4) blade(p, angle + 1.6, size * 0.76, size * 0.18, size * 0.27, color, false)
      }
      if (i % 4 || !near) continue
      const p = at(0.92)
      for (let k = 0; k < 4; k++) {
        const q = offset(p, rand() * 0.113, -0.09 - rand() * 0.13, rand() * 0.11)
        b.rod(p, q, 0.003, 0.0019, 0x754f38, 4)
        const c = rand() < 0.4 ? 0x9c3640 : 0x3a2333
        for (let l = 0; l < 19; l++) {
          const y = l / 18,
            r = 0.017 * sin(0.36 + 2.5 * y)
          b.clump(
            offset(q, r * sin(l * 2.4), -0.046 * y, r * cos(l * 2.4)),
            0.011,
            0.012,
            0.011,
            shade(c, rand() * 0.48 + 0.84),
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
    const h = 0.11 + rand() * 0.26
    for (let j = 0; j < 11; j++) {
      const a = tau * rand()
      const c = mix(0x627b29, 0xb5ae4b, rand())
      if (i % 6 === 0) blade(p, a, h * rand() + 0.04, h * 0.58, h * 0.085, c, false)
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
    const q = offset(p, 0.095, h + 0.09, 0)
    b.rod(p, q, 0.003, 0.002, 0x7d9135, 4)
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12
      const v = offset(q, 0.043 * cos(a), 0.018 * rand(), 0.043 * sin(a))
      const half: Vec = [-0.008 * sin(a), 0.002, 0.008 * cos(a)]
      b.quad(plus(q, half), plus(v, half, 0.72), plus(v, half, -0.72), plus(q, half, -1), 0xfff3cf, [0, 1, 0])
    }
    b.clump(offset(q, 0, 0.005, 0), 0.016, 0.011, 0.016, 0xe3a129, 7)
  }
}
