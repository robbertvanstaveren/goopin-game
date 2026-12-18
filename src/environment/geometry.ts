import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { Color3 } from '@babylonjs/core/Maths/math.color'
import type { Scene } from '@babylonjs/core/scene'

export type Vec = [number, number, number]
export type Obstacle = (x: number, z: number, width: number, depth: number, height: number) => void
export const tau = Math.PI * 2
export const up: Vec = [0, 1, 0]
export const offset = (v: Vec, x: number, y: number, z: number): Vec => [v[0] + x, v[1] + y, v[2] + z]
export const plus = (a: Vec, b: Vec, t = 1): Vec => offset(a, b[0] * t, b[1] * t, b[2] * t)
export const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
export const unit = (p: Vec): Vec => {
  const d = Math.hypot(...p) || 1
  return [p[0] / d, p[1] / d, p[2] / d]
}
export const mix = (a: number, b: number, t: number) => {
  const s = 1 - t
  return (
    ((s * (a >> 16) + t * (b >> 16)) << 16) |
    ((s * ((a >> 8) & 255) + t * ((b >> 8) & 255)) << 8) |
    (s * (a & 255) + t * (b & 255)) |
    0
  )
}
export const shade = (a: number, t: number) => mix(0, a, t)
export const randomStream = (seed: number) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}

// Bake painted colors and contact shading into a handful of static meshes.
// Positions are world space, avoiding one draw and transform per leaf.
export class Batch {
  private p: number[] = []
  private n: number[] = []
  private c: number[] = []
  private f: number[] = []
  protected uv: number[] = []

  finish(scene: Scene, name: string, alpha = 1) {
    const mesh = this.mesh(scene, name, alpha)
    mesh.freezeWorldMatrix()
    return mesh.material as StandardMaterial
  }
  mesh(scene: Scene, name: string, alpha = 1) {
    const mesh = new Mesh('world:' + name, scene)
    const mat = new StandardMaterial('paint:' + name, scene)
    mat.specularColor = alpha === 1 ? Color3.Black() : new Color3(0.3, 0.35, 0.34)
    mat.alpha = alpha
    mat.backFaceCulling = false
    const data = new VertexData()
    data.positions = new Float32Array(this.p)
    data.normals = new Float32Array(this.n)
    data.colors = new Float32Array(this.c)
    data.indices = new Uint32Array(this.f)
    if (this.uv.length) data.uvs = new Float32Array(this.uv)
    data.applyToMesh(mesh)
    mesh.material = mat
    mesh.receiveShadows = alpha === 1
    mesh.isPickable = false
    this.p = []
    this.n = []
    this.c = []
    this.f = []
    this.uv = []
    return mesh
  }
  vertex(p: Vec, n: Vec, c: number) {
    this.p.push(...p)
    this.n.push(...n)
    this.c.push((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255, 1)
    return this.p.length / 3 - 1
  }
  quad(a: Vec, b: Vec, c: Vec, d: Vec, color: number, normal?: Vec, top = color) {
    const n = normal ?? unit(cross(plus(b, a, -1), plus(d, a, -1)))
    const k = this.vertex(a, n, color)
    this.vertex(b, n, color)
    this.vertex(c, n, top)
    this.vertex(d, n, top)
    this.join(k, k + 1, k + 2, k + 3)
  }
  join(a: number, b: number, c: number, d: number) {
    this.f.push(a, c, b, a, d, c)
  }
  leaf(a: Vec, b: Vec, tip: Vec, color: number, normal: Vec = up) {
    const k = this.vertex(a, normal, shade(color, 0.62))
    this.vertex(b, normal, shade(color, 0.65))
    this.vertex(tip, normal, color)
    this.f.push(k, k + 2, k + 1)
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, col: number) {
    const a: Vec = [x - w / 2, y - h / 2, z - d / 2],
      b = offset(a, w, 0, 0),
      c = offset(b, 0, 0, d),
      e = offset(c, -w, 0, 0)
    const A = offset(a, 0, h, 0),
      B = offset(b, 0, h, 0),
      C = offset(c, 0, h, 0),
      E = offset(e, 0, h, 0)
    this.quad(A, E, C, B, col)
    this.quad(a, b, c, e, col)
    this.quad(b, a, A, B, col)
    this.quad(e, c, C, E, col)
    this.quad(c, b, B, C, col)
    this.quad(a, e, E, A, col)
  }
  // Polygonal beam, post, pot, or tapered tree limb between arbitrary endpoints.
  rod(a: Vec, b: Vec, r: number, t: number, color: number, sides = 6) {
    const axis = unit(plus(b, a, -1))
    const right = unit(cross(axis, Math.abs(axis[1]) > 0.95 ? [0, 0, 1] : up))
    const front = cross(axis, right)
    const dir = (i: number) =>
      plus(plus([0, 0, 0], right, Math.cos((i * tau) / sides)), front, Math.sin((i * tau) / sides))
    const k = this.vertex(b, axis, color)
    for (let i = 0; i < sides; i++) this.vertex(plus(b, dir(i), t), axis, color)
    for (let i = 0; i < sides; i++) {
      const u = dir(i),
        v = dir(i + 1)
      this.f.push(k, k + 1 + ((i + 1) % sides), k + 1 + i)
      this.quad(
        plus(a, u, r),
        plus(a, v, r),
        plus(b, v, t),
        plus(b, u, t),
        shade(color, 0.83),
        undefined,
        color,
      )
    }
  }
  // Low-poly bulb with lighter top and irregular outline.
  clump(center: Vec, w: number, h: number, d: number, col: number, n = 6) {
    // Reserve the third ring for close, broad silhouettes.
    const round = w > 0.6 && center[2] < 35 && center[2] > -6 && center[0] > -16 && center[0] < 10
    const stride = round ? 3 : 2
    const top = offset(center, 0, h * 0.93, 0),
      bottom = offset(center, 0, -h * 0.83, 0)
    const start = this.vertex(top, up, col)
    this.vertex(bottom, [0, -1, 0], shade(col, 0.52))
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n + center[0] + center[2],
        ca = Math.cos(a),
        sa = Math.sin(a)
      const normal: Vec = [ca * 0.81, 0.58, sa * 0.81]
      this.vertex(offset(center, w * ca * 0.79, h * 0.64, d * sa * 0.79), normal, shade(col, 0.96))
      this.vertex(
        offset(center, w * ca, -h * (round ? 0.19 : 0.47), d * sa),
        [ca, 0.08, sa],
        shade(col, 0.84),
      )
      if (round)
        this.vertex(
          offset(center, w * ca * 0.68, -h * 0.68, d * sa * 0.68),
          [ca * 0.75, -0.66, sa * 0.75],
          shade(col, 0.65),
        )
    }
    for (let i = 0; i < n; i++) {
      const j = start + 2 + i * stride,
        k = start + 2 + ((i + 1) % n) * stride
      this.f.push(start, j, k, start + 1, k + stride - 1, j + stride - 1)
      this.join(j, k, k + 1, j + 1)
      if (round) this.join(j + 1, k + 1, k + 2, j + 2)
    }
  }
}
