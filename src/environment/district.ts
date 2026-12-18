import { Batch, type Vec, tau, mix, randomStream } from './geometry'

export function district(m: Batch) {
  const rand = randomStream(593)
  const iron = 0x634936
  // Wastewater canal, reflections fragmented with flat streaks of color.
  m.box(13, -0.25, 15, 8.2, 0.22, 110, 0x538587)
  m.box(38, -0.16, 15, 42, 0.3, 110, 0x738044)
  for (const x of [9, 17]) {
    m.box(x, -0.34, 15, 0.15, 0.65, 95, 0x575041)
    for (let i = 0; i < 45; i++) m.box(x, 0.01, i * 1.6 - 22, 0.16, 0.29, 0.2, 0x594a35)
  }
  for (let i = 0; i < 720; i++) {
    const x = 9.4 + rand() * 7.2,
      z = rand() * 50 - 11
    m.box(x, -0.13, z, 0.16 + rand() * 0.84, 0.006, 0.02 + rand() * 0.07, mix(0xacc2af, 0x325c60, rand()))
  }
  for (let i = 0; i < 22; i++) {
    const x = 9.4 + rand() * 1.7,
      z = rand() * 38 - 7
    for (let k = 0; k < 8; k++) {
      const px = x + rand() * 0.8,
        pz = z + rand() * 0.7
      m.rod([px, -0.143, pz], [px, -0.127 + rand() * 0.01, pz], 0.15, 0.145, mix(0x50672e, 0x94a135, rand()))
    }
  }
  // Arched towpath bridge just beyond the playable hedge.
  const height = (x: number) => 0.14 + 0.89 * Math.sin(((x - 9) * Math.PI) / 8)
  for (let j = 0; j < 20; j++) {
    const x = 9 + j * 0.4,
      h = height(x)
    m.box(x + 0.2, height(x + 0.2), 36, 0.39, 0.2, 2.52, 0x785943)
    for (const z of [34.8, 37.2]) {
      m.box(x, h + 0.5, z, 0.065, 1, 0.065, iron)
      for (const y of [0.5, 1.02])
        m.rod([x, h + y, z], [x + 0.4, height(x + 0.4) + y, z], 0.05, 0.05, 0x405e56)
    }
  }
  // Canal side brick terraces opposite the bank.
  for (let i = 0; i < 14; i++) {
    const z = -25 + i * 6.05,
      x = 20 + rand() * 0.82
    const brick = i % 4 === 0 ? 0xb9ac91 : mix(0x713a2e, 0xc17b59, rand())
    const floors = i % 5 === 1 ? 1 : 2
    const h = (floors === 1 ? 3.28 : 5.79) + rand() * 0.87
    m.box(x + 3.4, h / 2, z, 6.8, h, 6, brick)
    m.box(x, h, z, 0.19, 0.16, 6.1, 0xddd2bb)
    m.box(x, 0.26, z, 0.18, 0.52, 6, 0x605446)
    m.box(x - 0.13, h / 2, z - 2.85, 0.114, h, 0.12, 0x485857)
    const roof = rand() < 0.3 ? 0x474548 : 0x9d4432
    for (let j = 0; j < 2; j++) {
      const edge = x - 0.24 + j * 7.28
      m.quad(
        [edge, h + 0.06, z - 3],
        [edge, h + 0.06, z + 3],
        [x + 3.4, h + 2.55, z + 3],
        [x + 3.4, h + 2.55, z - 3],
        roof,
        [j ? 0.58 : -0.58, 0.81, 0],
      )
    }
    if (i % 3 !== 1) {
      m.box(x + 2, h + 2, z + 2, 0.65, 2.5, 0.75, brick)
      m.box(x + 2, h + 3.28, z + 2, 0.77, 0.14, 0.81, 0x4c4947)
    }
    if (i % 2 === 1) {
      m.box(x + 0.96, h + 0.68, z, 1.43, 1.23, 1.73, brick)
      m.box(x + 0.96, h + 1.33, z, 1.68, 0.14, 1.97, 0x393e3d)
      m.box(x + 0.18, h + 0.71, z, 0.12, 0.87, 1.36, 0x303d43)
      m.box(x + 0.11, h + 0.71, z, 0.09, 0.93, 0.06, 0xd4caae)
    }
    for (const s of [-1, 1]) {
      m.leaf([x, h, z + s * 3], [x + 6.8, h, z + s * 3], [x + 3.4, h + 2.55, z + s * 3], brick, [0, 0, s])
    }
    for (let k = 0; k < floors * 3; k++) {
      const dz = z + ((k % 3) - 1) * 1.75,
        y = k < 3 ? 1.64 : 4.48
      const trim = i % 3 === 1 ? 0x4a6458 : 0xc6bc9d
      if (k === 2) {
        m.box(x, 1.2, dz, 0.12, 2.4, 1.1, 0x31403c)
        m.box(x - 0.1, 2.43, dz, 0.45, 0.12, 1.46, trim)
        continue
      }
      m.box(x, y, dz, 0.085, 1.84, 1.25, trim)
      m.box(x - 0.05, y, dz, 0.08, 1.68, 1.1, 0x29353a)
      m.box(x - 0.12, y + 0.28, dz, 0.07, 0.07, 1.16, trim)
      m.box(x - 0.085, y - 0.94, dz, 0.22, 0.076, 1.36, trim)
      if (rand() < 0.26) {
        m.rod([x - 0.17, y - 0.45, dz + 0.7], [x - 0.17, y + 0.52, dz - 0.73], 0.16, 0.16, 0x886141, 4)
        m.box(x - 0.24, y - 0.39, dz, 0.12, 0.29, 1.59, 0x755139)
      } else m.box(x - 0.11, y, dz, 0.07, 1.7, 0.065, trim)
    }
    if (i % 2 === 0)
      for (let j = 0; j < 17; j++) {
        m.clump([x - 0.23, rand() * h, z + 2 + rand()], 0.31, 0.91, 0.63, mix(0x3c5332, 0x75823a, rand()))
      }
  }

  // Landmark framed between the roof and the willow.
  const center: Vec = [8, 0, 42]
  const ring = (i: number, y: number, r: number): Vec => [
    center[0] + Math.cos((i * tau) / 6) * r,
    y,
    center[2] + Math.sin((i * tau) / 6) * r,
  ]
  for (let i = 0; i < 6; i++) {
    m.rod(ring(i, 0, 2.05), ring(i, 10.8, 1.44), 0.13, 0.1, iron)
    for (let j = 0; j < 3; j++) {
      m.rod(ring(i, j * 3.5, 2 - j * 0.19), ring(i + 1, (j + 1) * 3.5, 1.81 - j * 0.19), 0.052, 0.052, iron)
      m.rod(ring(i, j * 3.5, 2 - j * 0.19), ring(i + 1, j * 3.5, 2 - j * 0.19), 0.065, 0.065, iron)
    }
  }
  const at = (y: number): Vec => [center[0], y, center[2]]
  m.rod(at(10.3), at(13.45), 2.2, 2.2, 0xb7af97, 18)
  for (const y of [10.4, 11.86, 13.43]) m.rod(at(y), at(y + 0.13), 2.3, 2.3, 0x84472d, 18)
  m.rod(at(13.5), at(14.55), 2.54, 0.06, 0x784c38, 18)
  for (let j = 0; j < 26; j++)
    m.rod(ring(j * 0.23, 12.96, 2.17), ring(j * 0.23, 11 + rand(), 2.17), 0.15, 0.036, 0x975534)
}
