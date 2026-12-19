import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture'
import { Texture } from '@babylonjs/core/Materials/Textures/texture'
import { Material } from '@babylonjs/core/Materials/material'
import type { Scene } from '@babylonjs/core/scene'
import { Batch, type Vec, tau, randomStream, offset, shade, plus, unit, cross } from './geometry'

const tile = 512
const gray = (v: number) => `rgb(${v},${v},${v})`

// A single generated alpha atlas keeps all foliage in one draw. Each tile is
// white/gray so the same brush can take on a local tint from the vertices.
function atlas(ctx: CanvasRenderingContext2D) {
  const rand = randomStream(4711)
  const leaf = (x: number, y: number, angle: number, w: number, h: number, b: number) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(w, h)
    const color = ctx.createLinearGradient(-0.5, 0, 0.5, 0)
    color.addColorStop(0, gray(0.75 * b))
    color.addColorStop(0.47, gray(b))
    color.addColorStop(0.5, gray(1.19 * b))
    color.addColorStop(0.53, gray(0.79 * b))
    color.addColorStop(1, gray(0.96 * b))
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(-0.7, -0.14, -0.52, -0.58, 0.04, -1)
    ctx.bezierCurveTo(0.29, -0.65, 0.91, -0.36, 0, 0)
    ctx.fill()
    ctx.clip()
    ctx.lineWidth = 0.016
    ctx.strokeStyle = 'rgba(255,255,255,.25)'
    ctx.beginPath()
    for (const s of [-1, 1])
      for (let i = 1; i < 5; i++) {
        ctx.moveTo(0, -i * 0.15)
        ctx.quadraticCurveTo(s * 0.34, -i * 0.15 - 0.09, s * 0.43, -i * 0.15 - 0.26)
      }
    ctx.stroke()
    ctx.restore()
  }
  ctx.strokeStyle = gray(145)
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.moveTo(256, 508)
  ctx.bezierCurveTo(217, 352, 303, 274, 243, 92)
  ctx.stroke()
  // Blackberry leaves and the paired leaves of tomato plants.
  for (let i = 0; i < 8; i++) {
    const s = i % 2 === 0 ? -1 : 1
    const l = 188 - i * 6
    leaf(
      254 - i * 2,
      428 - i * 44,
      s * (1.55 - i * 0.116),
      l * 0.69,
      l * (1 + rand() * 0.16),
      170 + rand() * 83,
    )
  }
  leaf(252, 149, 0.17, 102, 138, 238)
  // Willow fronds start at the upper edge and curl down.
  for (let i = 0; i < 3; i++) {
    const start = 115 + i * 132
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(start, 514)
    const len = 330 + rand() * 110
    for (let j = 0; j < len; j += 18) ctx.lineTo(start + 14 * Math.sin(j / 70), 517 + j)
    ctx.stroke()
    for (let j = 0; j < len; j += 16 + rand() * 9) {
      leaf(
        start + 14 * Math.sin(j / 70),
        517 + j,
        Math.PI + (rand() - 0.5) * 1.58,
        14 + rand() * 17,
        67 + rand() * 61,
        130 + rand() * 117,
      )
    }
  }
  // Rounded clusters for the leafy outline of distant trees.
  for (let i = 0; i < 270; i++) {
    const a = rand() * tau,
      d = Math.sqrt(rand()) * 184
    leaf(
      768 + Math.sin(a) * d,
      256 + Math.cos(a) * d,
      rand() * tau,
      22 + rand() * 22,
      44 + rand() * 27,
      130 + rand() * 125,
    )
  }
  // Little arcs of grass with varied blades, grouped into tufts.
  for (let i = 0; i < 48; i++) {
    const x = 768 + (rand() - 0.5) * 229
    const h = 98 + rand() * 374
    const bend = (x - 768) * 0.92 + (rand() - 0.5) * 118
    const b = 137 + rand() * 118
    const w = 2 + rand() * 5
    const height = h * (1 - Math.abs(bend) * 0.0019)
    const tip = Math.min(1005, Math.max(531, x + bend))
    const color = ctx.createLinearGradient(0, 1019, 0, 1019 - height)
    color.addColorStop(0, gray(b * 0.44))
    color.addColorStop(0.64, gray(b * 0.84))
    color.addColorStop(1, gray(b))
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(x - w, 1019)
    ctx.bezierCurveTo(x - w, 1019 - height * 0.62, tip - 0.3 * bend, 1019 - height * 1.03, tip, 1019 - height)
    ctx.bezierCurveTo(tip - 0.3 * bend + w, 1019 - height * 0.97, x + w, 1019 - height * 0.58, x + w, 1019)
    ctx.fill()
  }
}

export class Leaves extends Batch {
  plant(tileIndex: number, base: Vec, tip: Vec, angle: number, width: number, color: number, light = 0.86) {
    const t = tileIndex % 2 === 1
    const u = t ? 0.5 : 0
    const v = tileIndex > 1 ? 0 : 0.5
    const side: Vec = [
      Math.cos(angle) * width * 0.5,
      tileIndex === 0 ? 0.12 * width * Math.sin(base[0] * 9) : 0,
      Math.sin(angle) * width * 0.5,
    ]
    const normal = unit([0.41 * Math.sin(angle), 0.84, -0.41 * Math.cos(angle)])
    this.quad(
      plus(base, side, -1),
      plus(base, side),
      plus(tip, side),
      plus(tip, side, -1),
      shade(color, light),
      normal,
      color,
    )
    this.uv.push(u + 0.005, v + 0.005, u + 0.495, v + 0.005, u + 0.495, v + 0.495, u + 0.005, v + 0.495)
  }
  finishLeaves(scene: Scene) {
    const mat = this.finish(scene, 'leaves')
    if (typeof document === 'undefined') return mat
    const tex = new DynamicTexture('leaf atlas', tile * 2, scene, true, Texture.TRILINEAR_SAMPLINGMODE)
    const ctx = tex.getContext() as CanvasRenderingContext2D
    // Put the large cluster tile on the top right and grass on the bottom right.
    atlas(ctx)
    // Dilation color in rejected pixels avoids dark fringes when filtering mip levels.
    ctx.save()
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = 'rgba(192,192,192,0.016)'
    ctx.fillRect(0, 0, tile * 2, tile * 2)
    ctx.restore()
    tex.update(true)
    tex.hasAlpha = true
    mat.diffuseTexture = tex
    mat.useAlphaFromDiffuseTexture = true
    mat.transparencyMode = Material.MATERIAL_ALPHATEST
    mat.alphaCutOff = 0.43
    return mat
  }
}

// Smooth swept tubes with an irregular, slightly spiralling bark profile.
// A cubic allows the crown to curve out from the knot under the boughs.
export function limb(
  m: Batch,
  a: Vec,
  b: Vec,
  c: Vec,
  d: Vec,
  r: number,
  t: number,
  color: number,
  steps = 6,
  sides = 7,
) {
  const sample = (s: number): Vec => {
    const f = 1 - s
    return plus(plus(plus(plus([0, 0, 0], a, f * f * f), b, 3 * f * f * s), c, 3 * f * s * s), d, s * s * s)
  }
  let right: Vec = [0, 0, 1]
  for (let i = 0; i <= steps; i++) {
    const s = i / steps,
      p = sample(s)
    const axis = unit(plus(sample(s + 0.001), sample(s - 0.001), -1))
    if (i === 0 && Math.abs(axis[2]) > 0.94) right = [1, 0, 0]
    const front = unit(cross(axis, right))
    right = unit(cross(front, axis))
    for (let j = 0; j < sides; j++) {
      const angle = (tau * j) / sides + s * 0.61 + 0.1 * Math.sin(s * 9 + j)
      const normal = plus(plus([0, 0, 0], right, Math.cos(angle)), front, Math.sin(angle))
      const groove = Math.sin(j * 3.64 + s * 2.7) * 0.055 + Math.sin(j * 1.35 + s * 4.77) * 0.029
      const k = m.vertex(
        plus(p, normal, (r * (1 - s) + t * s) * (1 + groove)),
        normal,
        shade(color, 0.924 + groove * 2.62),
      )
      const next = j + 1 === sides ? k + 1 - sides : k + 1
      if (i) m.join(k - sides, next - sides, next, k)
    }
  }
}

export function fronds(leaves: Leaves, start: Vec, len: number, angle: number, color: number) {
  const end = offset(start, 0.16 * Math.cos(angle), -len, 0.16 * Math.sin(angle))
  leaves.plant(2, end, start, angle, 0.45 + 0.37 * len, color, 1.12)
}
