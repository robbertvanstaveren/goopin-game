import { camp } from './camp'
import type { Scene } from '@babylonjs/core/scene'
import { Vector3 } from '@babylonjs/core/Maths/math.vector'
import { Color3 } from '@babylonjs/core/Maths/math.color'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder'
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder'
import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder'
import { CreateRibbon } from '@babylonjs/core/Meshes/Builders/ribbonBuilder'
import { CreateTube } from '@babylonjs/core/Meshes/Builders/tubeBuilder'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData'
import { bed, position, origins, porch, type Game } from './state'
import type { Terrain } from './motion'

export function props(s: Scene, terrain: Terrain) {
  const mat = new StandardMaterial('salvage', s)
  mat.specularColor = Color3.Black()
  const pieces: Mesh[] = []
  let seed = 9246
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 0x100000000
  }
  const { cos, sin, PI } = Math
  const vec = (x: number, y: number, z: number) => new Vector3(x, y, z)
  function part(m: Mesh, c: string, x: number, y: number, z: number) {
    const color = Color3.FromHexString('#' + c)
    const colors = []
    for (let i = 0; i < m.getTotalVertices(); i++) colors.push(color.r, color.g, color.b, 1)
    m.setVerticesData('color', colors)
    m.position.set(x, y, z)
    pieces.push(m)
    return m
  }
  function box(c: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    return part(CreateBox('', { width: w, height: h, depth: d }, s), c, x, y, z)
  }
  function ball(c: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    const segments = Math.max(w, h, d) < 0.06 ? 3 : 7
    return part(CreateSphere('', { diameterX: w, diameterY: h, diameterZ: d, segments }, s), c, x, y, z)
  }
  function can(c: string, x: number, y: number, z: number, d: number, h: number) {
    return part(CreateCylinder('', { diameter: d, height: h, tessellation: 16 }, s), c, x, y, z)
  }
  function ring(c: string, x: number, y: number, z: number, d: number, t: number) {
    const tessellation = d < 0.12 ? 10 : 16
    return part(CreateTorus('', { diameter: d, thickness: t, tessellation }, s), c, x, y, z)
  }
  function line(c: string, radius: number, path: Vector3[]) {
    return part(CreateTube('', { path, radius, tessellation: 6, cap: Mesh.CAP_ALL }, s), c, 0, 0, 0)
  }
  // Cloth and pottery share a gridded surface. Painted colors remain attached
  // to the material when the panels fold, and need no extra texture fetches.
  function fabric(
    nx: number,
    ny: number,
    point: (u: number, v: number) => Vector3,
    paint: (u: number, v: number) => string,
  ) {
    const pathArray: Vector3[][] = []
    const colors: number[] = []
    for (let i = 0; i <= nx; i++) {
      const row = []
      for (let j = 0; j <= ny; j++) {
        const u = i / nx,
          v = j / ny
        row.push(point(u, v))
        const c = Color3.FromHexString('#' + paint(u, v))
        colors.push(c.r, c.g, c.b, 1)
      }
      pathArray.push(row)
    }
    const mesh = CreateRibbon('', { pathArray, sideOrientation: Mesh.DOUBLESIDE }, s)
    mesh.setVerticesData('color', colors.concat(colors))
    pieces.push(mesh)
    return mesh
  }
  function merge(name: string, x = 0, y = 0, z = 0) {
    const m = Mesh.MergeMeshes(pieces.splice(0), true, true)!
    m.name = name
    m.material = mat
    m.position.set(x, y, z)
    m.isPickable = false
    return m
  }
  const ochre = 'df6228',
    orange = 'eb8b36',
    white = 'efe7cb'
  // Cylindrical tin, paper bands, tomato illustration and pull tab.
  can('a69365', 0, 0.122, 0, 0.187, 0.24)
  can('bb4433', 0, 0.122, 0, 0.19, 0.207)
  can(white, 0, 0.139, 0, 0.192, 0.093)
  for (const y of [0.012, 0.233]) ring('e7d6a5', 0, y, 0, 0.19, 0.012)
  for (let i = -1; i <= 1; i++) ball('87371f', i * 0.039, 0.139, -0.094, 0.027, 0.04, 0.01)
  ring('d8d1b3', 0, 0.248, 0, 0.051, 0.01).scaling.z = 1.5
  const beans = merge('beans')
  const cream = 'f4edda'
  // Finely chipped stoneware. A single turned profile joins the breast,
  // curving neck and head so there are no ball joints in the silhouette.
  ball('998557', 0, 0.014, 0, 0.252, 0.04, 0.235)
  ball('77914b', 0, 0.023, 0.02, 0.236, 0.04, 0.19)
  for (const x of [-0.055, 0.055]) {
    ball(orange, x, 0.044, -0.041, 0.091, 0.039, 0.14)
    for (const k of [-1, 0, 1])
      ball('e77b25', x + k * 0.031, 0.042, -0.09, 0.042, 0.03, 0.075).rotation.y = -k * 0.19
    can('cb651f', x, 0.082, 0, 0.036, 0.081)
  }
  const profile = [
    [0.084, 0.006, 0.003, 0.003],
    [0.094, 0.008, 0.072, 0.097],
    [0.121, 0.006, 0.105, 0.147],
    [0.165, 0, 0.124, 0.179],
    [0.2, -0.004, 0.126, 0.184],
    [0.252, -0.017, 0.12, 0.17],
    [0.286, -0.053, 0.104, 0.14],
    [0.302, -0.096, 0.089, 0.097],
    [0.33, -0.119, 0.066, 0.074],
    [0.375, -0.13, 0.052, 0.054],
    [0.428, -0.128, 0.044, 0.048],
    [0.47, -0.123, 0.042, 0.046],
    [0.495, -0.128, 0.047, 0.052],
    [0.51, -0.14, 0.059, 0.068],
    [0.532, -0.153, 0.069, 0.081],
    [0.565, -0.154, 0.071, 0.082],
    [0.59, -0.15, 0.059, 0.07],
    [0.61, -0.149, 0.035, 0.043],
    [0.619, -0.149, 0.002, 0.003],
  ]
  fabric(
    profile.length - 1,
    36,
    (u, v) => {
      const [y, z, w, d] = profile[Math.round(u * (profile.length - 1))]
      return vec(w * cos(v * PI * 2), y, z + d * sin(v * PI * 2))
    },
    (u, v) =>
      u < 0.1
        ? 'b19868'
        : u < 0.6 && random() < 0.041
          ? 'b79b71'
          : cos(v * PI * 12) > 0.89
            ? 'e6dfc7'
            : cream,
  )
  for (const k of [-1, 1]) {
    ball('d6cbac', k * 0.092, 0.21, 0.044, 0.104, 0.154, 0.275).rotation.x = -0.25
    for (let j = 0; j < 4; j++)
      ball(
        j === 1 ? 'e6d9bb' : 'f8ecd0',
        k * (0.13 - 0.002 * (j - 1) ** 2),
        0.16 + j * 0.027,
        0.064 + 0.017 * j,
        0.042,
        0.046,
        0.184 + 0.009 * j,
      ).rotation.x = -0.21
    ball('eee7d3', k * 0.119, 0.203, -0.01, 0.066, 0.106, 0.145).rotation.x = 0.45
    ball('ae986f', k * 0.062, 0.567, -0.178, 0.018, 0.023, 0.024)
    ball('29231e', k * 0.065, 0.568, -0.179, 0.021, 0.019, 0.02)
    ball('ffffff', k * 0.074, 0.572, -0.181, 0.005, 0.006, 0.006)
    ball('663d25', k * 0.032, 0.556, -0.246, 0.009, 0.009, 0.019)
  }
  ball(cream, 0, 0.245, 0.145, 0.14, 0.083, 0.205).rotation.x = -0.46
  ball('ac4916', 0, 0.529, -0.245, 0.084, 0.023, 0.139)
  ball('ea7324', 0, 0.524, -0.247, 0.086, 0.02, 0.136)
  ball(orange, 0, 0.542, -0.246, 0.085, 0.027, 0.142)
  ball(orange, 0, 0.554, -0.224, 0.073, 0.04, 0.07).rotation.x = -0.35
  const goose = merge('goose')
  goose.rotation.y = 0.96
  for (let j = 0; j < 6; j++)
    ring(j % 2 ? 'bc8953' : 'dcb476', 0, 0.024 + j * 0.027, 0, 0.24, 0.036).scaling.z = 0.73
  for (let j = -1; j <= 1; j++) ring('88643e', j * 0.024, 0.089, 0, 0.237, 0.024).rotation.z = Math.PI / 2
  const cord = merge('cord')
  const cloth = (shelter: boolean) => {
    const pos = (u: number, v: number) => {
      const wave =
        sin(u * 18 + v * 1.1) * 0.041 +
        sin(u * 41 + v * 4.8) * 0.012 +
        sin(u * 9 - v * 5) * 0.021 +
        cos(u * 71 + v * 7) * 0.006
      const sag = sin(u * PI) * 0.105
      return shelter
        ? vec(
            (u - 0.5) * 2.65 + 0.045 * sin(v * PI) * (1 - 2 * u),
            1.49 + 0.64 * u - 0.135 * sin(PI * v) - sag + wave,
            (v - 0.5) * 2.72 + sag * (1 - 2 * v),
          )
        : vec(
            (u - 0.5) * (1.49 + 0.135 * v) + wave * 0.46,
            0.915 * v + (1 - v) * (0.16 - sin(PI * u) * 0.25 + sin(14 * u) * 0.065) - sag * (1.84 - v * 0.84),
            wave * (2.12 - 1.34 * v) - 0.088 * sin(v * PI),
          )
    }
    const count = 52
    fabric(count, 40, pos, (u, v) => {
      if (u < 0.025 || u > 0.975 || v < 0.029 || v > 0.971) return '90401f'
      if (u < 0.05 || u > 0.95 || v < 0.06 || v > 0.94) return 'b54e24'
      if ((u > 0.37 && u < 0.52 && v > 0.14 && v < 0.28) || (u > 0.73 && u < 0.84 && v > 0.67 && v < 0.75))
        return 'a1512c'
      const patina = 0.2 * sin(24 * u + 4 * v) + 0.1 * cos(28 * v - 8 * u) + 0.1 * sin(17 * u + 13 * v)
      const mark = random()
      if (mark < 0.028 + patina * 0.06) return mark < 0.012 ? '633517' : 'a04c2b'
      return patina < -0.17 ? 'c85621' : patina > 0.23 ? 'ea7431' : 'da6027'
    })
    for (const edge of [0, 1]) {
      const border = Array.from({ length: 34 }, (_, i) => i / 33)
      line(
        'c57544',
        0.006,
        border.map((t) => pos(edge, t)),
      )
      line(
        'dd8d49',
        0.007,
        border.map((t) => pos(t, edge)),
      )
      if (!shelter) {
        const top = pos(edge, 1)
        line('b39c6c', 0.009, [top, top.add(vec(0, 0.01, 0.1)), top.add(vec(0.035, -0.08, 0.109))])
      }
      for (const v of [0.055, 0.946]) {
        const p = pos(edge === 0 ? 0.04 : 0.96, v)
        const hole = can('502c1c', p.x, p.y, p.z, 0.061, 0.012)
        const rim = ring('ccb577', p.x, p.y, p.z, 0.057, 0.014)
        if (shelter) hole.rotation.z = rim.rotation.z = 0.27
        else hole.rotation.x = rim.rotation.x = PI / 2
      }
    }
    // A small folded-over section behind the fence keeps the tarp on it.
    if (!shelter) {
      fabric(
        30,
        8,
        (u, v) => {
          const p = pos(u, 1)
          return p.add(vec(0, 0.04 * sin(v * PI) - 0.29 * v ** 3, v * 0.23))
        },
        () => 'b44e24',
      )
    }
  }
  cloth(false)
  const tarp = merge('tarp')
  for (let i = 0; i < 3; i++) box(i % 2 ? ochre : 'c54b1a', 0, 0.04 + i * 0.059, 0, 0.55, 0.067, 0.35)
  const folded = merge('bundle')
  box('674d31', 6, 1, 20, 0.115, 2, 0.115)
  box('876b47', 6, 1.45, 20, 0.7, 0.08, 0.105)
  merge('peg')
  terrain.solid(6, 20, 0.125, 0.125, 2)
  ball('2e4053', 0, 0.31, 0, 0.48, 0.635, 0.29)
  box('44566c', 0, 0.205, -0.111, 0.36, 0.226, 0.122)
  box('bf9262', 0, 0.274, -0.176, 0.352, 0.014, 0.014)
  box('ae8149', 0, 0.441, -0.143, 0.105, 0.105, 0.018).rotation.z = 0.785
  for (const x of [-0.165, 0.165]) ring('59493c', x, 0.288, 0.116, 0.325, 0.043).rotation.z = 1.57
  const pack = merge('pack', origins.pack.x, origins.pack.y, origins.pack.z)
  // Home. The same crate holds the goose before and after the roof is built.
  const woods = ['815f43', '997850', '856748', '91714e']
  function plank(y: number, z: number) {
    for (let i = 0; i < 6; i++) {
      const w = 0.026 + 0.16 * random()
      const m = box(
        i % 2 ? '715336' : 'aa8257',
        (0.5 - random()) * 0.41,
        y + 0.07 * (random() - 0.5),
        z,
        w,
        0.002 + random() * 0.004,
        0.002,
      )
      m.rotation.z = (random() - 0.5) * 0.043
    }
  }
  box('372f28', 0, 0.268, 0, 0.62, 0.49, 0.5)
  for (let j = 0; j < 4; j++) {
    const y = j * 0.13 + 0.069
    for (const k of [-1, 1]) {
      box(woods[j]!, 0, y, k * 0.26, 0.68, 0.115, 0.043)
      box(woods[3 - j]!, k * 0.317, y, 0, 0.044, 0.115, 0.52)
      box('b48d62', 0, y + 0.054, k * 0.282, 0.67, 0.006, 0.003)
      plank(y, k * 0.283)
      for (let i = 0; i < 3; i++)
        box(
          '6d4f34',
          k * 0.34,
          y + (0.5 - random()) * 0.078,
          (random() - 0.5) * 0.3,
          0.003,
          0.004,
          0.085,
        ).rotation.x = 0.032
    }
    const x = j * 0.165 - 0.25
    box(woods[3 - j]!, x, 0.518, 0, 0.16, 0.044, 0.56)
    for (const z of [-0.23, 0.23]) can('473b31', x, 0.541, z, 0.015, 0.003)
    for (let i = 0; i < 5; i++)
      box(
        i % 2 ? 'b58960' : '71583e',
        x + (0.5 - random()) * 0.122,
        0.541,
        (random() - 0.5) * 0.35,
        0.004,
        0.0015,
        0.08 + random() * 0.13,
      )
  }
  for (const x of [-0.28, 0.28]) {
    for (const k of [-1, 1]) {
      box('644931', x, 0.266, k * 0.292, 0.068, 0.51, 0.034)
      box('9a714c', x - 0.028, 0.267, k * 0.31, 0.005, 0.5, 0.002)
      for (let i = 0; i < 4; i++) ball('463f32', x, 0.066 + i * 0.127, k * 0.31, 0.018, 0.018, 0.008)
    }
  }
  // Old fruit export stencil and the storehouse shipping label.
  for (const x of [-0.062, 0.062]) {
    box('423222', x, 0.245, -0.286, 0.022, 0.14, 0.006)
    for (const k of [-1, 1])
      box('423222', x + k * 0.022, 0.307, -0.286, 0.022, 0.071, 0.006).rotation.z = k * 0.79
  }
  box('443123', 0, 0.157, -0.286, 0.236, 0.014, 0.006)
  box('decea4', -0.134, 0.456, -0.285, 0.174, 0.075, 0.006)
  for (let k = 0; k < 8; k++)
    box('473c31', -0.203 + k * 0.011, 0.46, -0.289, k % 2 ? 0.005 : 0.003, 0.039, 0.004)
  box('825735', -0.084, 0.469, -0.289, 0.046, 0.006, 0.002)
  box('825735', -0.09, 0.451, -0.289, 0.034, 0.006, 0.002)
  box('68705b', 0.157, 0.205, -0.29, 0.069, 0.083, 0.01)
  box('423e2d', 0.157, 0.208, -0.299, 0.021, 0.041, 0.018)
  merge('crate', porch.x, 0, porch.z)
  terrain.solid(porch.x, porch.z, 0.67, 0.56, 0.54)

  // Each blade is a bent, tapered strip. Batch all the straw into one mesh.
  function straw() {
    const data = new VertexData()
    const pos: number[] = [],
      indices: number[] = [],
      colors: number[] = [],
      normals: number[] = [],
      uvs: number[] = []
    const shades = ['a87841', 'bda05f', '87633f', 'c8ac75', '967345'].map((c) =>
      Color3.FromHexString('#' + c),
    )
    for (let i = 0; i < 640; i++) {
      const side = i % 2 ? 1 : -1
      const end = i % 3 === 0
      const x = end ? random() * 1.08 - 0.54 : side * (0.462 + random() * 0.115)
      const z = end ? side * (1.008 + random() * 0.106) : random() * 2.13 - 1.08
      const length = 0.05 + random() * 0.14,
        width = 0.0025 + random() * 0.003
      const angle = (end ? 0 : PI / 2) + (random() - 0.5) * 1.48
      const dx = cos(angle),
        dz = sin(angle)
      const y = 0.016 + random() * 0.033,
        rise = 0.008 + random() * 0.038
      const c = shades[Math.floor(random() * shades.length)]
      const start = pos.length / 3
      for (const [t, f] of [
        [-1, -1],
        [-1, 1],
        [0, -1],
        [0, 1],
        [1, 0],
      ]) {
        pos.push(
          x + t * dx * length + f * width * dz,
          y + (1 - t * t) * rise,
          z + t * dz * length - f * width * dx,
        )
        normals.push(0, 1, 0)
        colors.push(c.r, c.g, c.b, 1)
        uvs.push(0, 0)
      }
      for (const n of [0, 2, 1, 2, 3, 1, 2, 4, 3, 1, 2, 0, 1, 3, 2, 3, 4, 2]) indices.push(start + n)
    }
    data.positions = pos
    data.indices = indices
    data.colors = colors
    data.normals = normals
    data.uvs = uvs
    const m = new Mesh('straw', s)
    data.applyToMesh(m)
    pieces.push(m)
  }
  straw()
  // Broken-down cartons with ragged edges, lifted corners and remnants of tape.
  for (let i = 0; i < 4; i++) {
    const stagger = (random() - 0.5) * 0.09
    const center = i * 0.535 - 0.803
    const shade = ['bb965e', 'af814e', 'b48755', 'a27851'][i]
    const bend = (random() - 0.5) * 0.093
    const m = fabric(
      30,
      18,
      (u, v) => {
        const x = u - 0.5,
          z = (v - 0.5) * 0.61
        const torn = u === 0 || u === 1 ? (random() - 0.5) * 0.037 : 0
        const ragged = v === 0 || v === 1 ? (random() - 0.5) * 0.024 : 0
        const curl = (u - 0.5) ** 6 * 1.6 + (v - 0.5) ** 6 * 1.3
        return vec(
          x + stagger + torn,
          0.044 + i * 0.007 + curl + 0.011 * sin(u * 11 + v * 5) + 0.008 * cos(v * 22 + u * 5),
          z + ragged,
        )
      },
      (u, v) => {
        if (u === 0 || v === 0 || u === 1 || v === 1) return '83633d'
        if (v > 0.44 && v < 0.55) return i % 2 ? 'c59b63' : 'cea875'
        if (u === 0.2 || u === 0.8) return '996e47'
        if (i === 2 && u > 0.55 && u < 0.72 && v > 0.63 && v < 0.82) return 'd1b78a'
        return random() < 0.045 ? '91693e' : shade
      },
    )
    m.position.z = center
    m.rotation.y = bend
  }
  for (let i = 0; i < 12; i++) {
    const x = (random() - 0.5) * 1.5,
      z = -1.24 + random() * 0.23
    box(
      i % 2 ? 'aa8353' : '947247',
      x,
      0.018,
      z,
      0.025 + 0.069 * random(),
      0.004,
      0.013 + 0.03 * random(),
    ).rotation.y = random() * PI
  }
  // Crushed corrugation, packing tape and folded flaps along the front edge.
  for (let i = 0; i < 48; i++) {
    const x = (i - 24) * 0.019
    const y = 0.051 + 0.008 * sin(x * 12)
    line('785334', 0.0021, [vec(x, y, -1.1), vec(x + 0.009, y + 0.009, -1.103), vec(x + 0.018, y, -1.1)])
  }
  for (const x of [-0.366, 0.318]) {
    box('ac854b', x, 0.086, -0.93, 0.061, 0.008, 0.31).rotation.y = x * 0.5
    for (let i = 0; i < 8; i++)
      box('886641', x + i * 0.008 - 0.03, 0.091, -0.835, 0.003, 0.001, 0.076).rotation.y = x * 0.5
  }
  const cardboard = merge('cardboard', bed.x, 0, bed.z)

  // Hand-me-down shirt folded into a pillow. Rounded sides and a piping seam.
  function cushion(width: number, depth: number, thickness: number, paint: (u: number, v: number) => string) {
    const superellipse = (t: number) => Math.sign(t) * Math.pow(Math.abs(t), 0.48)
    return fabric(
      56,
      44,
      (u, v) => {
        const angle = u * PI * 2
        const lat = (v - 0.5) * PI
        const a = superellipse(cos(angle)) * superellipse(cos(lat))
        const b = superellipse(sin(angle)) * superellipse(cos(lat))
        const crease =
          0.9 + 0.13 * sin(a * 8 + b) + 0.06 * cos(b * 9 + a * 11) + 0.055 * sin(b * 14 + cos(a * 5))
        return vec(a * width * 0.5, superellipse(sin(lat)) * thickness * 0.5 * crease, b * depth * 0.5)
      },
      (u, v) => {
        const span = cos((v - 0.5) * PI) ** 0.48
        const x = 0.5 + 0.5 * superellipse(cos(u * 2 * PI)) * span
        const z = 0.5 + 0.5 * superellipse(sin(u * 2 * PI)) * span
        return Math.abs(v - 0.5) < 0.013 ? '533e31' : paint(x, z)
      },
    )
  }
  const pillow = cushion(0.816, 0.392, 0.237, (x, z) => {
    const a = (x * 6.5 + 0.065 * sin(12 * z)) % 1,
      b = (z * 4 + 0.041 * cos(7 * x)) % 1
    if (a < 0.09 || b < 0.075) return 'c3a871'
    if (a < 0.47 && b < 0.46) return '262f3a'
    if (a < 0.47 || b < 0.46) return '44525a'
    return '8c473c'
  })
  pillow.position.set(0.03, 0.176, 0.703)
  pillow.rotation.y = -0.12
  const headrest = merge('folded plaid', bed.x, 0, bed.z)

  // Worn enamel mug. A dark inner well and rolled lip read from the camera.
  can('d3c4a4', -0.62, 0.092, -0.506, 0.16, 0.172)
  ring('c6bda8', -0.62, 0.019, -0.506, 0.147, 0.011)
  ring('233f52', -0.62, 0.184, -0.506, 0.164, 0.014)
  ring(white, -0.724, 0.112, -0.506, 0.104, 0.019).rotation.x = PI / 2
  can('453a30', -0.62, 0.18, -0.506, 0.149, 0.007)
  ball('624834', -0.645, 0.156, -0.582, 0.031, 0.023, 0.009)
  ball('88664b', -0.629, 0.147, -0.584, 0.014, 0.011, 0.007)
  ball('624834', -0.591, 0.046, -0.582, 0.022, 0.023, 0.008)
  for (let i = 0; i < 24; i++) {
    const a = 2 * PI * random(),
      y = i % 3 ? 0.167 + random() * 0.017 : 0.025 + random() * 0.014
    ball(
      '754630',
      -0.62 + 0.079 * cos(a),
      y,
      -0.506 + 0.079 * sin(a),
      0.007 + random() * 0.01,
      0.004 + 0.01 * random(),
      0.008,
    )
  }
  merge('mug', bed.x, 0, bed.z)

  // A pallet and a stitched sleeping bag replace the cardboard once covered.
  for (const z of [-0.88, 0, 0.88]) {
    for (const x of [-0.4, 0, 0.4]) box('755538', x, 0.072, z, 0.117, 0.123, 0.114)
    box('896441', 0, 0.026, z, 1.046, 0.044, 0.138)
  }
  for (const x of [-0.4, 0, 0.4]) box('674830', x, 0.119, 0, 0.112, 0.046, 2.1)
  for (let i = 0; i < 11; i++) {
    const z = -0.963 + i * 0.19
    box(woods[i % 4], 0, 0.163, z, 1.045, 0.055, 0.18)
    for (const x of [-0.404, 0.404]) can('51483e', x, 0.192, z, 0.019, 0.004)
  }
  const pad = cushion(0.936, 2.022, 0.127, () => '888565')
  pad.position.set(0, 0.248, 0)
  const blanket = cushion(0.91, 1.55, 0.215, (x, z) => {
    if (x < 0.061) return x < 0.028 ? '484930' : '9b7540'
    if (z > 0.904) return '777a57'
    if (z > 0.83) return '40462c'
    if ((z * 7.4) % 1 < 0.12) return '4a5339'
    return '636e4c'
  })
  blanket.position.set(0.015, 0.373, -0.214)
  blanket.rotation.y = -0.027
  const quilt = blanket.getVerticesData('position')!
  for (let i = 0; i < quilt.length; i += 3) {
    const x = quilt[i],
      z = quilt[i + 2]
    quilt[i + 1] += 0.011 * cos(30 * z + 2 * x) + 0.016 * sin(14 * x + z * 4) + 0.003 * cos(x * 38 - z * 46)
  }
  blanket.setVerticesData('position', quilt)
  const blanketNormals: number[] = []
  VertexData.ComputeNormals(quilt, blanket.getIndices()!, blanketNormals)
  blanket.setVerticesData('normal', blanketNormals)
  const fold = cushion(0.897, 0.204, 0.128, () => '93916c')
  fold.position.set(0.01, 0.463, 0.394)
  fold.rotation.y = -0.052
  const seam = Array.from({ length: 20 }, (_, i) =>
    vec(-0.407 + 0.01 * cos(i * 2), 0.413 + 0.018 * sin(i * 1.6), -0.92 + i * 0.071),
  )
  line('b9854a', 0.009, seam)
  box('ce9954', -0.438, 0.408, 0.117, 0.036, 0.015, 0.083).rotation.y = 0.34

  // Braced poles, rope lashings and a lamp beside the pillow.
  cloth(true)
  for (const k of [-1, 1]) {
    for (const j of [-1, 1]) {
      const h = k < 0 ? 1.49 : 2.13
      const x = k * 1.32,
        z = j * 1.36
      can('765133', x, h * 0.5, z, 0.086, h + 0.14)
      can('b48c5e', x, h + 0.071, z, 0.079, 0.005)
      line('96724a', 0.009, [
        vec(x - 0.023, 0.04, z - 0.034),
        vec(x - 0.027, h * 0.57, z - 0.03),
        vec(x - 0.021, h, z - 0.034),
      ])
      for (let r = 0; r < 5; r++)
        ring(r % 2 ? 'b58950' : 'c9a775', x, h - 0.058 + r * 0.022, z, 0.108, 0.023).rotation.z =
          0.055 * r - 0.12
      line('b88750', 0.011, [
        vec(x, h - 0.026, z),
        vec(x + 0.073, h - 0.081, z - 0.05),
        vec(x + 0.061, h - 0.18, z - 0.054),
      ])
      const stake = vec(x + 0.23 * k, 0.078, z + 0.29 * j)
      can('63422c', stake.x, 0.061, stake.z, 0.049, 0.12).rotation.z = k * 0.29
      line('b99057', 0.008, [vec(x, h, z), stake])
    }
  }
  const lampX = -0.652,
    lampZ = 0.574
  can('39463c', lampX, 0.063, lampZ, 0.194, 0.113)
  ring('657464', lampX, 0.113, lampZ, 0.196, 0.016)
  ball('ffd88c', lampX, 0.206, lampZ, 0.142, 0.206, 0.142)
  can('334539', lampX, 0.302, lampZ, 0.185, 0.049)
  can('4f6049', lampX, 0.35, lampZ, 0.114, 0.066)
  ring('b69053', lampX, 0.382, lampZ, 0.118, 0.008)
  for (const k of [-1, 1])
    line('394937', 0.012, [
      vec(lampX + k * 0.071, 0.099, lampZ),
      vec(lampX + k * 0.1, 0.121, lampZ),
      vec(lampX + k * 0.1, 0.301, lampZ),
      vec(lampX + k * 0.068, 0.323, lampZ),
    ])
  ring('484840', lampX, 0.381, lampZ, 0.207, 0.01).rotation.x = PI * 0.5
  const roof = merge('roof', bed.x, 0, bed.z)
  const updateCamp = camp(s, terrain)
  const map = { beans, tarp, cord, goose }
  return (g: Game) => {
    roof.setEnabled(g.roof)
    cardboard.setEnabled(!g.roof)
    headrest.position.y = g.roof ? 0.247 : 0
    pack.setEnabled(!g.packed)
    updateCamp(g)
    for (const id of ['beans', 'tarp', 'cord', 'goose'] as const) {
      const p = position(g, id),
        m = map[id]
      m.setEnabled(!!p && !(id === 'tarp' && g.dropped.tarp))
      if (p) m.position.set(p.x, p.y, p.z)
    }
    folded.setEnabled(!!g.dropped.tarp)
    if (g.dropped.tarp) folded.position.set(g.dropped.tarp.x, 0.02, g.dropped.tarp.z)
  }
}
