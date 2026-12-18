import { Batch, type Obstacle, type Vec, shade, randomStream } from './geometry'
import type { Leaves } from './leaves'

// Four salvage surfaces on the towpath. Each point sits on the top plank.
export const lockSpots = {
  lantern: { x: 4.8, y: 0.835, z: 41.5 },
  wire: { x: -3.85, y: 0.815, z: 47.4 },
  pillow: { x: -8.05, y: 0.495, z: 44.2 },
  stove: { x: -8.1, y: 0.695, z: 36.4 },
}

export function towpath(m: Batch, leaves: Leaves, solid: Obstacle) {
  const rand = randomStream(419)
  const wood = 0x855b3c,
    dark = 0x473b30,
    green = 0x35615a,
    rust = 0x984b30
  const post = (x: number, z: number, h: number, w = 0.14) => m.box(x, h / 2, z, w, h, w, dark)
  function bench(x: number, z: number, w: number, h: number, d = 0.84) {
    for (const k of [-1, 1])
      for (const j of [-1, 1]) post(x + k * (w / 2 - 0.13), z + j * (d / 2 - 0.1), h - 0.05, 0.09)
    for (let i = 0; i < 5; i++)
      m.box(x, h - 0.04, z + ((i - 2) * d) / 5, w, 0.08, d / 5 - 0.012, shade(wood, 0.79 + rand() * 0.32))
    solid(x, z, w, d, h)
  }
  // Old lock keeper's hut. The towpath door is open, as is half the roof.
  const x = -6,
    z = 45
  for (const k of [-1, 1]) for (const j of [-1, 1]) post(x + k * 3.5, z + j * 3, 3.37, 0.19)
  for (let i = 0; i < 19; i++) {
    const y = 0.1 + i * 0.162
    for (const side of [-1, 1]) {
      const color = shade(i < 3 ? dark : green, 0.82 + rand() * 0.33)
      for (const end of [-1, 1]) {
        if (i > 6 && i < 15 && end === 1) continue
        m.box(x + 3.49 * side, y, z + 1.79 * end, 0.16, 0.152, 2.4, color)
      }
      m.box(x + 3.49 * side, y, z, 0.16, 0.151, 1.24, color)
      if (i < 14) m.box(x + 2.35 * side, y, z - 3, 2.31, 0.153, 0.17, color)
    }
    if (i >= 14) m.box(x, y, z - 3, 7, 0.155, 0.17, green)
    m.box(x, y, z + 3, 7, 0.15, 0.17, shade(green, 0.79 + rand() * 0.35))
  }
  for (const side of [-1, 1]) {
    solid(x + 3.49 * side, z, 0.21, 6, 3.3)
    solid(x + 2.35 * side, z - 3, 2.34, 0.2, 3.2)
    post(x + 1.2 * side, z - 3, 2.38)
    m.box(x + 3.49 * side, 1.14, z + 1.79, 0.32, 0.11, 2.6, wood)
    m.box(x + 3.49 * side, 1.82, z + 1.79, 0.12, 1.43, 0.07, wood)
    m.box(x + 3.49 * side, 1.82, z + 1.79, 0.095, 0.07, 2.46, wood)
  }
  solid(x, z + 3, 7.1, 0.22, 3.25)
  for (let i = 0; i < 28; i++)
    m.box(x - 3.375 + i * 0.25, 0.014, z, 0.239, 0.028, 5.92, shade(wood, 0.74 + rand() * 0.26))
  for (const end of [-3, 0, 3]) {
    for (const k of [-1, 1]) m.rod([x + k * 3.85, 3.08, z + end], [x, 4.63, z + end], 0.12, 0.13, wood, 5)
  }
  m.box(x, 4.6, z, 0.19, 0.19, 6.8, dark)
  for (const side of [-1, 1])
    for (let i = 0; i < 18; i++) {
      if (i < 11 && (side > 0 || i % 3 !== 0)) continue
      const a = z - 3.29 + i * 0.37
      m.quad(
        [x, 4.68, a],
        [x, 4.68, a + 0.355],
        [x + side * 3.99, 3.1, a + 0.355],
        [x + side * 3.99, 3.1, a],
        shade(rust, 0.76 + rand() * 0.37),
        [0.39 * side, 0.92, 0],
      )
    }
  // White and red striped boards and a pulley mark the old water station.
  for (const k of [-1, 1]) {
    for (let i = 0; i < 8; i++)
      m.box(x + 1.2 * k, 0.16 + i * 0.3, z - 3.09, 0.22, 0.295, 0.06, i % 2 ? 0xa63721 : 0xefdbaf)
  }
  bench(-3.85, 47.4, 1.92, 0.8)
  bench(-8.05, 44.2, 1.56, 0.48, 1)
  bench(-8.1, 36.4, 2.25, 0.68)
  bench(4.8, 41.5, 2.1, 0.82)
  for (const k of [-1, 1]) bench(-8.1, 36.4 + k * 0.95, 2.25, 0.39, 0.33)
  // Fishing landing, lock gates, winch, life ring and marker poles.
  for (let i = 0; i < 19; i++)
    m.box(7.46, 0.016, 39.06 + i * 0.29, 3.02, 0.04, 0.281, shade(wood, 0.8 + rand() * 0.33))
  for (const dz of [39, 41.6, 44.23]) {
    post(8.76, dz, 1.15, 0.22)
    solid(8.76, dz, 0.22, 0.22, 1.16)
    m.box(8.76, 1.17, dz, 0.24, 0.1, 0.24, 0xebd8a2)
  }
  for (let i = 0; i < 28; i++) {
    const a = (i * Math.PI) / 14,
      b = ((i + 1) * Math.PI) / 14
    m.rod(
      [8.45, 0.75 + 0.43 * Math.cos(a), 41.6 + 0.43 * Math.sin(a)],
      [8.45, 0.75 + 0.43 * Math.cos(b), 41.6 + 0.43 * Math.sin(b)],
      0.088,
      0.088,
      i % 7 < 2 ? 0xf9dfaa : 0xe0502d,
      8,
    )
  }
  for (let i = 0; i < 39; i++)
    m.box(9.2 + i * 0.2, 0.36, 48.2, 0.195, 1.22, 0.21, shade(dark, 0.8 + rand() * 0.32))
  for (const q of [9.18, 12.95, 16.79]) {
    post(q, 48.2, 2.35, 0.32)
    for (let j = 0; j < 5; j++) m.box(q, 1.54 + j * 0.16, 48.2, 0.34, 0.15, 0.34, j % 2 ? 0xc84329 : 0xeaddb1)
    m.box(q, 2.4, 48.2, 0.44, 0.12, 0.43, dark)
  }
  for (const h of [0.46, 1.09, 1.9]) m.box(13, h, 48.19, 7.96, 0.11, 0.31, 0x563f2d)
  for (let i = 0; i < 28; i++) {
    const root: Vec = [x - 3.55 + rand() * 2.13, rand() * 3, z - 3.14]
    leaves.plant(0, root, [root[0] - 0.18, root[1] + 0.58, root[2] - 0.05], 0, 0.44, 0x73934d)
  }
}
