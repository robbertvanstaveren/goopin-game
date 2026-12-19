import { Batch, type Vec, tau, mix, shade, randomStream } from './geometry'

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export function district(m: Batch, masonry: Batch, panes: Batch) {
  const rand = randomStream(593)
  // Separate stream for the detail pass keeps canal streaks stable and everything deterministic.
  const R = randomStream(7741)
  const iron = 0x634936
  // Weathered colour: darker, grimier or sun-bleached variant of c.
  const vary = (c: number, a: number) => mix(shade(c, 1 - a), mix(c, 0xffffff, a * 0.3), R())
  const pick = <T>(list: T[]) => list[Math.floor(R() * list.length)]
  const green = () => mix(0x2f4a28, 0x86983f, R())
  // Leaf of ivy lying in the y/z plane of a wall that faces -x.
  const ivyLeaf = (px: number, py: number, pz: number, size: number) => {
    const ang = R() * tau,
      len = size * (0.7 + R() * 0.6),
      sn = Math.sin(ang),
      cs = Math.cos(ang)
    const out = px - 0.03 - R() * 0.06
    m.leaf(
      [px, py + cs * len * 0.3, pz - sn * len * 0.3],
      [px, py - cs * len * 0.3, pz + sn * len * 0.3],
      [out, py + sn * len, pz + cs * len],
      green(),
      [-1, 0.25, 0],
    )
  }

  // Canal bed below the reflective surface.
  m.box(13, -0.25, 15, 8.2, 0.22, 110, 0x538587)
  m.box(38, -0.16, 15, 42, 0.3, 110, 0x738044)
  for (const x of [9, 17]) {
    m.box(x, -0.34, 15, 0.15, 0.65, 95, 0x575041)
    for (let i = 0; i < 45; i++) m.box(x, 0.01, i * 1.6 - 22, 0.16, 0.29, 0.2, 0x594a35)
  }
  for (let i = 0; i < 22; i++) {
    const x = 9.4 + rand() * 1.7,
      z = rand() * 38 - 7
    for (let k = 0; k < 8; k++) {
      const px = x + rand() * 0.8,
        pz = z + rand() * 0.7
      m.rod([px, -0.143, pz], [px, -0.12 + rand() * 0.01, pz], 0.15, 0.145, mix(0x50672e, 0x94a135, rand()))
    }
  }

  // Arched towpath iron bridge just beyond the playable hedge.
  const height = (x: number) => 0.14 + 0.89 * Math.sin(((x - 9) * Math.PI) / 8)
  const bz0 = 34.8,
    bz1 = 37.2
  // Brick abutments with coping and moss.
  for (const ex of [8.8, 17.2]) {
    m.box(ex, -0.02, 36, 0.6, 0.5, 2.9, vary(0x6e4a3a, 0.25))
    m.box(ex, 0.26, 36, 0.7, 0.07, 3.05, 0x8d8777)
    for (let q = 0; q < 5; q++)
      m.box(ex + (ex < 10 ? 0.3 : -0.3), 0.0 + q * 0.08, 36 - 1.3 + q * 0.65, 0.04, 0.1, 0.2, 0xa59b86)
    m.clump([ex, 0.3, 36 + (R() - 0.5) * 2], 0.3, 0.12, 0.3, green(), 5)
  }
  // Deck planks follow the arch, a few missing or bleached.
  for (let i = 0; i < 40; i++) {
    const x0 = 9 + i * 0.2,
      x1 = x0 + 0.185
    if (i === 14 || i === 27 || i === 28) continue
    const y0 = height(x0) + 0.1,
      y1 = height(x1) + 0.1
    const col = vary(0x785943, 0.32)
    m.quad(
      [x0, y0, bz0 - 0.08],
      [x0, y0, bz1 + 0.08],
      [x1, y1, bz1 + 0.08],
      [x1, y1, bz0 - 0.08],
      col,
      [0, 1, 0],
      shade(col, 0.9),
    )
    m.quad(
      [x0, y0 - 0.1, bz0],
      [x0, y0 - 0.1, bz1],
      [x0, y0, bz1],
      [x0, y0, bz0],
      shade(col, 0.55),
      [-1, 0, 0],
    )
    m.quad(
      [x0, y0 - 0.1, bz0],
      [x0, y0 - 0.1, bz1],
      [x1, y1 - 0.1, bz1],
      [x1, y1 - 0.1, bz0],
      0x3a2c22,
      [0, -1, 0],
    )
  }
  for (let j = 0; j < 20; j++) {
    const x = 9 + j * 0.4,
      x2 = x + 0.4,
      h = height(x),
      h2 = height(x2)
    // Longitudinal girders beneath the deck.
    for (const gz of [bz0 + 0.03, 36, bz1 - 0.03])
      m.rod([x, h - 0.04, gz], [x2, h2 - 0.04, gz], 0.09, 0.09, 0x3b4a43, 4)
    if (j % 3 === 0) m.rod([x, h - 0.14, bz0], [x, h - 0.14, bz1], 0.05, 0.05, iron, 4)
    for (const z of [bz0, bz1]) {
      const rust = () => (R() < 0.25 ? mix(0x6b4a33, 0x8a5a36, R()) : vary(0x405e56, 0.3))
      const dir = z < 36 ? 1 : -1
      // Heavy post with ball finial at every second bay.
      if (j % 2 === 0) {
        m.rod([x, h + 0.05, z], [x, h + 1.06, z], 0.05, 0.045, rust(), 4)
        m.rod([x, h + 1.06, z], [x, h + 1.15, z], 0.07, 0.03, rust(), 6)
      }
      // Top, middle and lower rails following the arch.
      const gap = j === 11 && z > 36
      for (const y of [1.05, 0.58, 0.18]) {
        if (gap && y === 1.05) {
          // Snapped top rail hangs from the post.
          m.rod([x, h + y, z], [x + 0.14, h + y - 0.3, z + dir * 0.02], 0.04, 0.035, rust(), 5)
          continue
        }
        m.rod([x, h + y, z], [x2, h2 + y, z], y > 1 ? 0.045 : 0.032, y > 1 ? 0.045 : 0.032, rust(), 5)
      }
      // Thin balusters, two per bay, some bent or lost.
      for (const f of [0.25, 0.75]) {
        if (R() < 0.08) continue
        const bx = lerp(x, x2, f),
          by = lerp(h, h2, f),
          bend = R() < 0.06 ? 0.1 : 0
        m.rod([bx, by + 0.18, z], [bx, by + 1.02, z + bend * dir], 0.016, 0.016, rust(), 3)
      }
      // X bracing in the lattice panels of every fourth bay.
      if (j % 4 === 1) {
        m.rod([x, h + 0.2, z], [x2, h2 + 1.0, z], 0.014, 0.014, 0x405e56, 3)
        m.rod([x, h + 1.0, z], [x2, h2 + 0.2, z], 0.014, 0.014, 0x405e56, 3)
      }
      // Rivet plates and ivy creeping over the ends.
      if (j % 5 === 2) m.box(x, h + 0.62, z + dir * 0.03, 0.14, 0.2, 0.02, 0x2f3d38)
      if (j < 3 || j > 16) {
        for (let q = 0; q < 6; q++)
          m.leaf(
            [x + R() * 0.4, h + 0.2 + R() * 0.9, z],
            [x + R() * 0.4 + 0.1, h + 0.25 + R() * 0.9, z],
            [x + R() * 0.4, h + 0.35 + R() * 0.9, z + dir * (0.12 + R() * 0.1)],
            green(),
            [0, 0.3, dir],
          )
      }
    }
  }
  // A bicycle leaned against the downstream rail.
  {
    const by = height(12.4) + 0.1,
      bz = bz0 + 0.2
    const wheel = (cx: number, r: number) => {
      for (let k = 0; k < 10; k++) {
        const a0 = (k * tau) / 10,
          a1 = ((k + 1) * tau) / 10
        m.rod(
          [cx + Math.cos(a0) * r, by + r + Math.sin(a0) * r, bz],
          [cx + Math.cos(a1) * r, by + r + Math.sin(a1) * r, bz],
          0.016,
          0.016,
          0x26282a,
          3,
        )
      }
      m.rod([cx, by + r, bz - 0.02], [cx, by + r, bz + 0.02], 0.03, 0.03, 0x9a9a92, 4)
    }
    wheel(11.9, 0.33)
    wheel(12.7, 0.33)
    const bb: Vec = [12.25, by + 0.3, bz]
    const seat: Vec = [12.12, by + 0.72, bz]
    const head: Vec = [12.6, by + 0.72, bz]
    m.rod([11.9, by + 0.33, bz], bb, 0.02, 0.02, 0x7a3b2c, 4)
    m.rod(bb, seat, 0.02, 0.02, 0x7a3b2c, 4)
    m.rod(seat, head, 0.02, 0.02, 0x7a3b2c, 4)
    m.rod(bb, head, 0.022, 0.022, 0x7a3b2c, 4)
    m.rod([11.9, by + 0.33, bz], seat, 0.016, 0.016, 0x7a3b2c, 3)
    m.rod(head, [12.7, by + 0.33, bz], 0.018, 0.018, 0x7a7a74, 3)
    m.rod([12.55, by + 0.84, bz], [12.65, by + 0.84, bz + 0.0], 0.02, 0.02, 0x222222, 3)
    m.rod([12.05, by + 0.74, bz], [12.2, by + 0.74, bz], 0.03, 0.03, 0x222222, 4)
  }

  // Canal side brick terraces opposite the bank.
  for (let i = 0; i < 14; i++) {
    const z = -25 + i * 6.05,
      x = 20 + R() * 0.82
    const brick = i % 4 === 0 ? 0xb9ac91 : mix(0x713a2e, 0xc17b59, R())
    const floors = i % 5 === 1 ? 1 : 2
    const h = (floors === 1 ? 3.28 : 5.79) + R() * 0.87
    const trim = i % 3 === 1 ? 0x4a6458 : 0xc6bc9d
    const roof = R() < 0.3 ? 0x474548 : 0x9d4432
    const slate = roof === 0x474548
    const doorCol = pick([0x31403c, 0x6a3a2c, 0x3b4a5a, 0x4a6458])

    // Shell, plinth and cornice.
    masonry.box(x + 3.4, h / 2, z, 6.8, h, 6, brick)
    m.box(x, h, z, 0.19, 0.16, 6.1, 0xddd2bb)
    m.box(x - 0.06, h - 0.14, z, 0.1, 0.1, 6.1, shade(0xddd2bb, 0.8))
    m.box(x, 0.26, z, 0.18, 0.52, 6, 0x605446)
    m.box(x - 0.1, 0.55, z, 0.06, 0.06, 6.08, 0x8a806c)
    if (floors === 2) m.box(x - 0.045, 3.05, z, 0.09, 0.13, 6.05, vary(0xcfc6aa, 0.2))

    // Brick courses with per-brick tonal drift on the street face.
    const wx = x - 0.02
    for (let y = 0.58; y < h - 0.1; y += 0.3) {
      const top = Math.min(y + 0.3, h - 0.02)
      for (let s = 0; s < 4; s++) {
        const z0 = z - 3 + s * 1.5
        const c = vary(brick, 0.2)
        masonry.quad(
          [wx, y, z0],
          [wx, y, z0 + 1.5],
          [wx, top, z0 + 1.5],
          [wx, top, z0],
          c,
          [-1, 0, 0],
          shade(c, 0.9),
        )
      }
    }
    // Damp, moss and rain streaks.
    for (let q = 0; q < 4; q++) {
      const z0 = z - 3 + R() * 4.6
      const c = mix(0x3f5030, brick, 0.45 + R() * 0.3)
      m.quad(
        [wx - 0.012, 0.55, z0],
        [wx - 0.012, 0.55, z0 + 0.6 + R()],
        [wx - 0.012, 0.9 + R() * 0.6, z0 + 0.5 + R() * 0.5],
        [wx - 0.012, 0.9 + R() * 0.6, z0 + 0.1],
        c,
        [-1, 0, 0],
        brick,
      )
    }
    // Wall anchors (tie-rod stars) and a downpipe with brackets.
    for (const az of [-2.2, 0.2, 2.4])
      m.box(x - 0.05, 3.05 - (floors === 1 ? 0.5 : 0), z + az, 0.05, 0.22, 0.05, iron)
    const pz = z - 2.85
    const pipe = R() < 0.5 ? mix(0x5a3d28, 0x7a5232, R()) : 0x3d4640
    m.rod([x - 0.14, h - 0.05, pz], [x - 0.14, 0.4, pz], 0.06, 0.06, pipe, 6)
    m.rod([x - 0.14, 0.4, pz], [x - 0.34, 0.12, pz], 0.06, 0.05, pipe, 6)
    for (const by of [0.8, h * 0.5, h - 0.5]) m.box(x - 0.1, by, pz, 0.1, 0.05, 0.14, iron)
    m.box(x - 0.2, h - 0.1, pz, 0.2, 0.16, 0.2, pipe)

    // Roof: dark underlay, then slate or terracotta courses with gaps and moss.
    for (let j = 0; j < 2; j++) {
      const edge = x - 0.24 + j * 7.28
      const sgn = j ? 1 : -1
      const nrm: Vec = [sgn * 0.564, 0.825, 0]
      m.quad(
        [edge, h + 0.03, z - 3.1],
        [edge, h + 0.03, z + 3.1],
        [x + 3.4, h + 2.52, z + 3.1],
        [x + 3.4, h + 2.52, z - 3.1],
        j ? 0x2d2823 : 0x332b25,
        nrm,
      )
      const P = (t: number, zz: number, lift: number): Vec => [
        lerp(edge, x + 3.4, t) + nrm[0] * lift,
        h + 0.06 + 2.49 * t + nrm[1] * lift,
        zz,
      ]
      const courses = 10,
        segs = 6
      for (let c = 0; c < courses; c++) {
        const t0 = c / courses,
          t1 = (c + 1) / courses
        for (let s = 0; s < segs; s++) {
          if (R() < 0.05) continue
          const z0 = z - 3.08 + s * 1.027,
            z1 = z0 + 1.027
          let col = slate ? vary(0x4d5258, 0.3) : vary(0xa44a33, 0.32)
          if (R() < 0.12) col = mix(col, 0x5d7a34, 0.5)
          m.quad(P(t0, z0, 0.04), P(t0, z1, 0.04), P(t1, z1, 0), P(t1, z0, 0), shade(col, 0.68), nrm, col)
        }
      }
      // Bargeboards on the gable ends.
      for (const gz of [z - 3.1, z + 3.1])
        m.rod([edge, h + 0.04, gz], [x + 3.4, h + 2.58, gz], 0.05, 0.05, vary(0xd2c8b0, 0.3), 4)
      // Gutter in three sagging runs on the street side.
      if (!j) {
        let prev = h - 0.02
        for (let q = 0; q < 3; q++) {
          const next = h - 0.02 - R() * 0.09
          m.rod(
            [x - 0.3, prev, z - 3.05 + q * 2.03],
            [x - 0.3, next, z - 3.05 + (q + 1) * 2.03],
            0.06,
            0.06,
            0x4a4d48,
            5,
          )
          prev = next
        }
        // Weeds rooted in the gutter.
        for (let q = 0; q < 2; q++)
          m.clump([x - 0.3, h + 0.08, z - 2.5 + R() * 5], 0.2, 0.17, 0.2, green(), 5)
      }
    }
    // Ridge capping with the odd missing piece.
    for (let q = 0; q < 6; q++) {
      if (q === 3 && R() < 0.4) continue
      const sag = Math.sin(((q + 0.5) / 6) * Math.PI) * -0.04 * (i % 3)
      m.rod(
        [x + 3.4, h + 2.58 + sag, z - 3.1 + q * 1.03],
        [x + 3.4, h + 2.58 + sag, z - 3.1 + (q + 1) * 1.03],
        0.1,
        0.1,
        slate ? 0x3b3d40 : 0xa5553a,
        5,
      )
    }
    // Gable-end triangles.
    for (const s of [-1, 1]) {
      masonry.leaf([x, h, z + s * 3], [x + 6.8, h, z + s * 3], [x + 3.4, h + 2.55, z + s * 3], brick, [
        0,
        0,
        s,
      ])
    }

    // Chimney stack with corbelled top, pots and flashing.
    if (i % 3 !== 1) {
      const cx = x + 2,
        cz = z + 2
      let lean = 0
      m.box(cx - 0.03, h + 1.62, cz, 0.84, 0.05, 0.9, 0x6c716d)
      for (let c = 0; c < 8; c++) {
        lean += (R() - 0.5) * 0.012
        const wide = c >= 6 ? 0.78 : 0.66
        m.box(cx + lean, h + 0.9 + c * 0.28 + 0.14, cz, wide, 0.28, wide + 0.08, vary(brick, 0.25))
      }
      m.box(cx - 0.335 + lean, h + 2.6, cz + 0.1, 0.02, 0.2, 0.22, 0x2a211c)
      m.box(cx + lean, h + 3.18, cz, 0.84, 0.08, 0.88, 0x4c4947)
      m.rod(
        [cx + lean - 0.15, h + 3.2, cz],
        [cx + lean - 0.15, h + 3.62, cz],
        0.1,
        0.08,
        vary(0xa5532f, 0.3),
        8,
      )
      if (i % 4 === 3)
        m.rod(
          [cx + lean + 0.15, h + 3.2, cz],
          [cx + lean + 0.4, h + 3.45, cz + 0.1],
          0.1,
          0.08,
          vary(0xa5532f, 0.3),
          8,
        )
      else
        m.rod(
          [cx + lean + 0.15, h + 3.2, cz],
          [cx + lean + 0.15, h + 3.55, cz],
          0.1,
          0.08,
          vary(0xa5532f, 0.3),
          8,
        )
      if (R() < 0.4) m.clump([cx + lean, h + 3.4, cz + 0.2], 0.3, 0.26, 0.3, green(), 6)
      // Rusty TV aerial on some stacks.
      if (i % 4 === 2) {
        m.rod([cx, h + 3.2, cz], [cx, h + 4.6, cz], 0.02, 0.014, 0x8a8f8a, 4)
        for (let q = 0; q < 4; q++)
          m.rod(
            [cx, h + 3.8 + q * 0.25, cz - 0.4 + q * 0.04],
            [cx, h + 3.8 + q * 0.25, cz + 0.4 - q * 0.04],
            0.012,
            0.012,
            0x8a8f8a,
            3,
          )
      }
    }

    // Window state: 0 intact, 1 broken, 2 boarded.
    const winState = () => {
      const r = R()
      return r < 0.17 ? 1 : r < 0.27 ? 2 : 0
    }
    const win = (wx0: number, y: number, dz: number, w: number, hh: number, state: number) => {
      const t = 0.07,
        tc = vary(trim, 0.25)
      const glass = mix(0x1f2b30, 0x6f8a8c, R() * 0.5)
      panes.box(wx0 - 0.045, y, dz, 0.03, hh, w, glass)
      m.box(wx0 - 0.05, y + hh / 2 + t / 2, dz, 0.1, t, w + 2 * t, tc)
      m.box(wx0 - 0.05, y - hh / 2 - t / 2, dz, 0.1, t, w + 2 * t, tc)
      for (const s of [-1, 1]) m.box(wx0 - 0.05, y, dz + s * (w / 2 + t / 2), 0.1, hh, t, tc)
      if (state !== 2) {
        m.box(wx0 - 0.07, y, dz, 0.06, hh, 0.04, tc)
        m.box(wx0 - 0.07, y + hh * 0.2, dz, 0.06, 0.04, w, tc)
      }
      m.box(wx0 - 0.1, y - hh / 2 - t - 0.04, dz, 0.2, 0.08, w + 0.34, vary(0xc6bc9d, 0.25))
      m.box(wx0 - 0.06, y + hh / 2 + t + 0.09, dz, 0.12, 0.17, w + 0.36, vary(0xcfc6aa, 0.2))
      // Rain streak below the sill.
      const sz = dz + (R() - 0.5) * w
      m.quad(
        [wx0 - 0.15, y - hh / 2 - 0.4, sz],
        [wx0 - 0.15, y - hh / 2 - 0.4, sz + 0.2],
        [wx0 - 0.15, y - hh / 2 - 0.1, sz + 0.25],
        [wx0 - 0.15, y - hh / 2 - 0.1, sz - 0.05],
        mix(brick, 0x28261f, 0.4),
        [-1, 0, 0],
        mix(brick, 0x28261f, 0.15),
      )
      if (state === 1) {
        m.box(wx0 - 0.065, y - hh * 0.15, dz + w * 0.15, 0.03, hh * 0.5, w * 0.5, 0x0a0c0d)
        for (const s of [0, 1])
          m.leaf(
            [wx0 - 0.07, y + hh / 2, dz - w / 2 + s * 0.5],
            [wx0 - 0.07, y + hh / 2, dz - w / 2 + 0.35 + s * 0.5],
            [wx0 - 0.07, y + hh / 2 - 0.35 - R() * 0.3, dz - w / 2 + 0.1 + s * 0.5],
            0xaeb9b4,
            [-1, 0, 0],
          )
      } else if (state === 2) {
        for (const p of [-0.32, 0, 0.32])
          m.rod(
            [wx0 - 0.1, y + p * hh, dz - w / 2 - 0.15],
            [wx0 - 0.1, y + p * hh + (R() - 0.5) * 0.12, dz + w / 2 + 0.15],
            0.1,
            0.1,
            vary(0x7d6544, 0.3),
            4,
          )
        m.rod(
          [wx0 - 0.15, y - hh * 0.42, dz - w * 0.4],
          [wx0 - 0.15, y + hh * 0.42, dz + w * 0.4],
          0.04,
          0.04,
          0x6a5538,
          4,
        )
      } else if (R() < 0.45) {
        m.leaf(
          [wx0 - 0.065, y + hh / 2, dz - w / 2],
          [wx0 - 0.065, y + hh / 2, dz - w / 2 + 0.45],
          [wx0 - 0.065, y - hh * 0.15, dz - w / 2 + 0.12],
          0xb7aa8d,
          [-1, 0, 0],
        )
      }
      if (R() < 0.28) {
        // Shutter hanging by one hinge.
        const hz = dz + w / 2 + 0.1,
          sg = R() < 0.5 ? 1 : -1,
          z0 = dz + sg * (w / 2 + 0.1)
        m.quad(
          [wx0 - 0.08, y - hh / 2, z0],
          [wx0 - 0.08 - 0.1, y - hh / 2 - 0.1, z0 + sg * 0.5],
          [wx0 - 0.08 - 0.3, y + hh / 2, z0 + sg * 0.46],
          [wx0 - 0.08, y + hh / 2, z0],
          0x4a6458,
          [-1, 0.2, 0],
          0x56705f,
        )
        void hz
      }
      if (R() < 0.3) m.clump([wx0 - 0.13, y - hh / 2 - t, dz + (R() - 0.5) * w], 0.14, 0.18, 0.14, green(), 5)
    }

    for (let k = 0; k < floors * 3; k++) {
      const dz = z + ((k % 3) - 1) * 1.75,
        y = k < 3 ? 1.64 : 4.48
      if (k === 2) {
        // Door with frame, panels, fanlight, hood and worn steps.
        const tc = vary(trim, 0.25)
        if (i % 4 === 3) {
          m.box(x - 0.1, 1.15, dz, 0.04, 2.3, 1.2, 0x806a48)
          m.rod([x - 0.14, 0.2, dz - 0.5], [x - 0.14, 2.2, dz + 0.5], 0.05, 0.05, 0x6a5538, 4)
          m.rod([x - 0.14, 2.2, dz - 0.5], [x - 0.14, 0.2, dz + 0.5], 0.05, 0.05, 0x6a5538, 4)
        } else {
          m.box(x - 0.045, 1.1, dz, 0.07, 2.2, 1.06, vary(doorCol, 0.25))
          for (const sy of [0.65, 1.55])
            for (const sz of [-0.25, 0.25])
              m.box(x - 0.085, sy, dz + sz, 0.03, 0.6, 0.38, vary(shade(doorCol, 1.25), 0.2))
          m.box(x - 0.1, 1.05, dz + 0.4, 0.05, 0.05, 0.14, 0xb08a42)
          m.box(x - 0.09, 0.95, dz - 0.15, 0.03, 0.08, 0.3, 0x8a7a4a)
          m.box(x - 0.1, 2.0, dz - 0.62, 0.02, 0.12, 0.18, 0xd8d4c8)
        }
        for (const s of [-1, 1]) m.box(x - 0.08, 1.2, dz + s * 0.62, 0.16, 2.4, 0.1, tc)
        m.box(x - 0.08, 2.3, dz, 0.16, 0.1, 1.3, tc)
        m.box(x - 0.045, 2.55, dz, 0.04, 0.38, 1.04, mix(0x1f2b30, 0x6f8a8c, R() * 0.5))
        m.box(x - 0.1, 2.43, dz, 0.45, 0.12, 1.46, tc)
        for (const s of [-1, 1])
          m.rod([x, 2.2, dz + s * 0.6], [x - 0.4, 2.42, dz + s * 0.6], 0.025, 0.025, iron, 4)
        m.box(x - 0.3, 0.09, dz, 0.5, 0.18, 1.5, 0x8c8579)
        m.box(x - 0.6, 0.045, dz, 0.2, 0.09, 1.5, vary(0x8c8579, 0.25))
        m.clump([x - 0.62, 0.12, dz + (R() - 0.5) * 1.2], 0.18, 0.15, 0.18, green(), 5)
        continue
      }
      win(x, y, dz, 1.1, 1.68, winState())
      // Barred cellar grille below ground-floor windows.
      if (k < 3 && i % 2 === 0) {
        m.box(x - 0.045, 0.27, dz, 0.04, 0.3, 0.64, 0x151616)
        for (let q = 0; q < 4; q++)
          m.rod(
            [x - 0.08, 0.12, dz - 0.24 + q * 0.16],
            [x - 0.08, 0.42, dz - 0.24 + q * 0.16],
            0.012,
            0.012,
            iron,
            3,
          )
      }
      // Juliet balcony on the first-floor centre window of every third house.
      if (k === 4 && i % 3 === 0) {
        const bx = x - 0.32,
          rc = mix(0x5b4636, 0x70523a, R())
        m.box(bx + 0.12, y - 0.95, dz, 0.45, 0.07, 1.7, 0x6a6458)
        for (const s of [-1, 1])
          m.rod([bx, y - 0.9, dz + s * 0.78], [bx, y + 0.1, dz + s * 0.78], 0.025, 0.02, rc, 4)
        m.rod([bx, y + 0.1, dz - 0.78], [bx, y + 0.08, dz + 0.78], 0.025, 0.025, rc, 4)
        m.rod([bx, y - 0.88, dz - 0.78], [bx, y - 0.88, dz + 0.78], 0.02, 0.02, rc, 4)
        for (let q = 0; q < 8; q++) {
          if (R() < 0.12) continue
          const bz = dz - 0.66 + q * 0.19
          m.rod([bx, y - 0.88, bz], [bx, y + 0.08, bz], 0.012, 0.012, rc, 3)
        }
      }
    }

    // Dormer with pitched cheeks, window and lead hip.
    if (i % 2 === 1) {
      const fx = x + 0.245
      m.box(x + 0.96, h + 0.68, z, 1.43, 1.23, 1.73, brick)
      win(fx, h + 0.7, z, 0.82, 0.76, winState())
      const dr = vary(roof, 0.2)
      const top = h + 1.8
      m.quad(
        [fx - 0.14, h + 1.25, z - 0.98],
        [x + 1.75, h + 1.25, z - 0.98],
        [x + 1.75, top, z],
        [fx - 0.14, top, z],
        dr,
        [0, 0.76, -0.65],
      )
      m.quad(
        [fx - 0.14, h + 1.25, z + 0.98],
        [x + 1.75, h + 1.25, z + 0.98],
        [x + 1.75, top, z],
        [fx - 0.14, top, z],
        dr,
        [0, 0.76, 0.65],
      )
      m.leaf([fx, h + 1.28, z - 0.87], [fx, h + 1.28, z + 0.87], [fx, top - 0.02, z], brick, [-1, 0, 0])
      m.rod([fx - 0.14, top + 0.01, z], [x + 1.75, top + 0.01, z], 0.05, 0.05, 0x3b3d40, 5)
      for (const s of [-1, 1])
        m.rod([fx - 0.15, h + 1.25, z + s * 0.98], [fx - 0.15, top, z], 0.035, 0.035, vary(0xd2c8b0, 0.3), 4)
    }

    // Front-garden railing: pickets with spear heads, rusty posts, a gate gap.
    const fx0 = x - 1.15
    const fc = () => (R() < 0.3 ? mix(0x5a3d28, 0x7a5232, R()) : mix(0x24302c, 0x3a4a40, R()))
    for (let p = 0; p <= 18; p++) {
      const pz = z - 3 + p * 0.333
      if (Math.abs(pz - (z + 1.75)) < 0.55 || R() < 0.14) continue
      const lean = (R() - 0.5) * (R() < 0.15 ? 0.45 : 0.05),
        c = fc()
      m.rod([fx0, 0, pz], [fx0 + lean, 0.9 - R() * 0.05, pz], 0.02, 0.014, c, 4)
      m.rod([fx0 + lean, 0.88, pz], [fx0 + lean, 1.0, pz], 0.026, 0, c, 4)
    }
    for (const ry of [0.22, 0.78]) {
      m.rod([fx0, ry, z - 3], [fx0, ry - R() * 0.03, z + 0.7], 0.03, 0.03, fc(), 4)
      m.rod([fx0, ry, z + 2.8], [fx0, ry - R() * 0.12, z + 3], 0.03, 0.03, fc(), 4)
    }
    for (const pz of [z - 3, z + 0.7, z + 2.8, z + 3]) {
      const c = fc()
      m.rod([fx0, 0, pz], [fx0, 1.05, pz], 0.045, 0.04, c, 4)
      m.rod([fx0, 1.05, pz], [fx0, 1.13, pz], 0.06, 0.03, c, 6)
    }
    m.clump([fx0, 0.1, z + 1.75 + (R() - 0.5)], 0.25, 0.2, 0.25, green(), 5)

    // Ivy: dense curtains on alternate houses, thin tendrils on the rest.
    const dense = i % 2 === 0
    const patches = dense ? 2 : 1
    for (let pa = 0; pa < patches; pa++) {
      const pcz = z - 2.4 + R() * 4.8,
        reach = (dense ? 0.55 : 0.28) + R() * 0.3
      const leaves = dense ? 110 : 40
      for (let q = 0; q < leaves; q++) {
        const ly = Math.pow(R(), 1.4) * h * reach + 0.2
        ivyLeaf(wx - 0.03, ly, pcz + (R() - 0.5) * (1.4 + 1.6 * (1 - ly / (h + 1))), 0.3)
      }
      for (let q = 0; q < 4; q++) {
        const sz = pcz + (R() - 0.5) * 1.2,
          top = 1.5 + h * reach * R()
        m.rod([wx - 0.03, 0.1, sz], [wx - 0.04, top * 0.5, sz + 0.06], 0.014, 0.012, 0x3a2f23, 3)
        m.rod([wx - 0.04, top * 0.5, sz + 0.06], [wx - 0.03, top, sz - 0.04], 0.012, 0.01, 0x3a2f23, 3)
      }
      if (dense)
        for (let q = 0; q < 4; q++)
          m.clump(
            [x - 0.25, R() * 0.8 + 0.2, pcz + (R() - 0.5) * 2],
            0.31,
            0.5,
            0.63,
            mix(0x3c5332, 0x75823a, R()),
          )
    }
  }

  // Landmark framed between the roof and the willow.
  const center: Vec = [12.4, 0, 65]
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
  // Tank staves, gallery with railing, finial and a ladder up one leg.
  for (let j = 0; j < 18; j++) {
    const a = (j * tau) / 18,
      sx = center[0] + Math.cos(a) * 2.24,
      sz = center[2] + Math.sin(a) * 2.24
    m.rod([sx, 10.5, sz], [sx, 13.4, sz], 0.025, 0.025, vary(0x9a937c, 0.25), 3)
  }
  for (let j = 0; j < 12; j++) {
    const a = (j * tau) / 12,
      a2 = ((j + 1) * tau) / 12
    const px = center[0] + Math.cos(a) * 2.5,
      pz = center[2] + Math.sin(a) * 2.5
    m.rod([px, 10.1, pz], [px, 11.1, pz], 0.03, 0.03, iron, 4)
    m.rod(
      [px, 11.1, pz],
      [center[0] + Math.cos(a2) * 2.5, 11.1, center[2] + Math.sin(a2) * 2.5],
      0.03,
      0.03,
      iron,
      4,
    )
  }
  m.rod(at(14.5), at(15.5), 0.05, 0.02, iron, 4)
  for (let q = 0; q < 22; q++) {
    const y = 0.5 + q * 0.46,
      r = 2.05 - (0.61 * y) / 10.8 + 0.22
    const px = center[0] + r
    m.rod([px, y, center[2] - 0.22], [px, y, center[2] + 0.22], 0.016, 0.016, iron, 3)
  }
  for (const s of [-1, 1])
    m.rod(
      [center[0] + 2.27, 0.3, center[2] + s * 0.22],
      [center[0] + 1.66, 10.5, center[2] + s * 0.22],
      0.02,
      0.02,
      iron,
      3,
    )
}
