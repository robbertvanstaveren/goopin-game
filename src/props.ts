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
import { bed, items, position, origins, porch, type Game } from './state'
import type { Terrain } from './motion'

export function props(s: Scene, terrain: Terrain) {
  const mat = new StandardMaterial('salvage', s)
  mat.specularColor = Color3.Black()
  const pieces: Mesh[] = []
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
    return part(CreateSphere('', { diameterX: w, diameterY: h, diameterZ: d, segments: 9 }, s), c, x, y, z)
  }
  function can(c: string, x: number, y: number, z: number, d: number, h: number) {
    return part(CreateCylinder('', { diameter: d, height: h, tessellation: 16 }, s), c, x, y, z)
  }
  function ring(c: string, x: number, y: number, z: number, d: number, t: number) {
    return part(CreateTorus('', { diameter: d, thickness: t, tessellation: 24 }, s), c, x, y, z)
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
    white = 'efe7cb',
    blue = '394e55'
  // Cylindrical tin, paper bands, tomato illustration and pull tab.
  can('a69365', 0, 0.122, 0, 0.187, 0.24)
  can('bb4433', 0, 0.122, 0, 0.19, 0.207)
  can(white, 0, 0.139, 0, 0.192, 0.093)
  for (const y of [0.012, 0.233]) ring('e7d6a5', 0, y, 0, 0.19, 0.012)
  for (let i = -1; i <= 1; i++) ball('87371f', i * 0.039, 0.139, -0.094, 0.027, 0.04, 0.01)
  ring('d8d1b3', 0, 0.248, 0, 0.051, 0.01).scaling.z = 1.5
  const beans = merge('beans')
  const cream = 'f4edda'
  for (const x of [-0.055, 0.055]) {
    ball(orange, x, 0.023, -0.01, 0.094, 0.044, 0.16)
    can('b96721', x, 0.067, 0, 0.039, 0.08)
  }
  ball(cream, 0, 0.185, 0, 0.25, 0.237, 0.375)
  for (const k of [-1, 1]) {
    ball('dfd9c3', k * 0.092, 0.19, 0.048, 0.105, 0.15, 0.275).rotation.x = -0.19
    for (let j = 0; j < 3; j++)
      ball('ece6cf', k * 0.13, 0.165 + j * 0.025, 0.07, 0.043, 0.044, 0.22).rotation.x = -0.17
  }
  ball(cream, 0, 0.247, 0.155, 0.132, 0.105, 0.196).rotation.x = -0.42
  ball(cream, 0, 0.29, -0.116, 0.132, 0.25, 0.126).rotation.x = -0.14
  ball(cream, 0, 0.412, -0.142, 0.092, 0.22, 0.094).rotation.x = -0.13
  ball(cream, 0, 0.506, -0.165, 0.143, 0.143, 0.163)
  ball(orange, 0, 0.49, -0.262, 0.094, 0.058, 0.151)
  for (const k of [-1, 1]) ball('28241f', k * 0.065, 0.521, -0.191, 0.019, 0.02, 0.02)
  const goose = merge('goose')
  goose.rotation.y = 0.96
  for (let j = 0; j < 6; j++)
    ring(j % 2 ? 'bc8953' : 'dcb476', 0, 0.024 + j * 0.027, 0, 0.24, 0.036).scaling.z = 0.73
  for (let j = -1; j <= 1; j++) ring('88643e', j * 0.024, 0.089, 0, 0.237, 0.024).rotation.z = Math.PI / 2
  const cord = merge('cord')
  const cloth = (shelter: boolean) => {
    const pathArray: Vector3[][] = []
    for (let i = 0; i <= 24; i++) {
      const u = i / 24,
        row = []
      for (let j = 0; j <= 15; j++) {
        const v = j / 15,
          wrinkle = Math.sin(u * 39 + v * 1.6) * 0.023 + Math.sin(v * 18) * 0.013
        row.push(
          shelter
            ? new Vector3(
                (u - 0.5) * 2.65,
                1.47 + 0.66 * u - 0.2 * Math.sin(Math.PI * v) + wrinkle,
                (v - 0.5) * 2.88,
              )
            : new Vector3((u - 0.5) * 1.46, v * 0.87 + 0.08 * Math.sin(u * 6) * (1 - v), wrinkle * 2),
        )
      }
      pathArray.push(row)
    }
    const m = CreateRibbon('', { pathArray, sideOrientation: Mesh.DOUBLESIDE }, s)
    part(m, ochre, 0, 0, 0)
  }
  cloth(false)
  for (const x of [-0.66, 0.66])
    for (const y of [0.13, 0.805]) ring('663e29', x, y, -0.066, 0.062, 0.017).rotation.x = 1.57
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
  const woods = ['806043', 'a9815a', '765438', '976f4d']
  for (let j = 0; j < 4; j++) {
    for (const k of [-1, 1]) {
      box(woods[j]!, 0, j * 0.129 + 0.069, k * 0.26, 0.68, 0.118, 0.043)
      box(woods[3 - j]!, k * 0.317, j * 0.129 + 0.069, 0, 0.044, 0.118, 0.52)
    }
    box(woods[3 - j]!, j * 0.165 - 0.25, 0.518, 0, 0.161, 0.044, 0.56)
  }
  for (const x of [-0.28, 0.28]) box('5a4536', x, 0.257, -0.29, 0.061, 0.49, 0.032)
  merge('crate', porch.x, 0, porch.z)
  terrain.solid(porch.x, porch.z, 0.67, 0.56, 0.54)
  for (let i = 0; i < 8; i++) {
    box(i % 2 ? 'b38b58' : 'b99a66', 0, 0.043 + 0.005 * i, i * 0.265 - 1, 0.97, 0.014, 0.31).rotation.y =
      Math.sin(i * 12) * 0.08
  }
  ball('784b41', 0, 0.16, 0.68, 0.82, 0.22, 0.38)
  for (let i = -2; i <= 2; i++) ball(blue, 0.132 * i, 0.165, 0.68, 0.061, 0.233, 0.385)
  for (let i = 0; i < 3; i++) ball('bd9e75', 0, 0.177, 0.595 + i * 0.078, 0.756, 0.21, 0.023)
  can('e4dabe', -0.62, 0.094, -0.506, 0.16, 0.182)
  ring(blue, -0.62, 0.19, -0.506, 0.16, 0.013)
  ring(white, -0.724, 0.112, -0.506, 0.094, 0.018).rotation.x = 1.57
  can('544331', -0.62, 0.187, -0.506, 0.14, 0.006)
  merge('cardboard', bed.x, 0, bed.z)
  cloth(true)
  for (const k of [-1, 1])
    for (const j of [-1, 1]) {
      const h = k < 0 ? 1.5 : 2.16
      can('795638', k * 1.3, h / 2, j * 1.39, 0.075, h + 0.12)
      for (let r = 0; r < 4; r++) ring('c2a277', k * 1.3, h + r * 0.019, j * 1.39, 0.087, 0.021)
    }
  const roof = merge('roof', bed.x, 0, bed.z)
  const map = { beans, tarp, cord, goose }
  return (g: Game) => {
    roof.setEnabled(g.roof)
    pack.setEnabled(!g.packed)
    for (const id of items) {
      const p = position(g, id),
        m = map[id]
      m.setEnabled(!!p && !(id === 'tarp' && g.dropped.tarp))
      if (p) m.position.set(p.x, p.y, p.z)
    }
    folded.setEnabled(!!g.dropped.tarp)
    if (g.dropped.tarp) folded.position.set(g.dropped.tarp.x, 0.02, g.dropped.tarp.z)
  }
}
