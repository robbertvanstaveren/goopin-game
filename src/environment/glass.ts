import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture'
import { Material } from '@babylonjs/core/Materials/material'
import type { Scene } from '@babylonjs/core/scene'
import { Batch, type Vec, randomStream } from './geometry'

// Use a thin pane texture with transparent grime rather than coloring the
// scene uniformly green. Capillary streaks accumulate under the top frame.
export class Glass extends Batch {
  private rand = randomStream(611)
  override vertex(p: Vec, n: Vec, c: number) {
    this.uv.push((p[0] + p[2]) * 1.15, p[1] * 1.15)
    return super.vertex(p, n, c)
  }
  override quad(a: Vec, b: Vec, c: Vec, d: Vec, color: number, normal?: Vec, top = color) {
    super.quad(a, b, c, d, color, normal, top)
    const f = this.rand() < 0.5 ? 1 : 0
    this.uv.splice(-8, 8, f, 0, 1 - f, 0, 1 - f, 1, f, 1)
  }

  finishGlass(scene: Scene) {
    const material = this.finish(scene, 'glass', 0.68)
    if (typeof document === 'undefined') return
    const tex = new DynamicTexture('allotment glass', 512, scene, true)
    const c = tex.getContext() as CanvasRenderingContext2D
    const g = c.createLinearGradient(0, 0, 0, 512)
    g.addColorStop(0, 'rgba(125,115,75,.72)')
    g.addColorStop(0.11, 'rgba(223,233,218,.26)')
    g.addColorStop(0.79, 'rgba(187,221,214,.12)')
    g.addColorStop(1, 'rgba(150,160,103,.6)')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 420; i++) {
      const x = this.rand() * 512
      const len = this.rand() ** 3 * 352 + 18
      c.fillStyle = this.rand() < 0.41 ? 'rgba(246,255,255,.085)' : 'rgba(80,63,33,.076)'
      c.fillRect(x, 0, this.rand() * 5 + 0.35, len)
    }
    for (let i = 0; i < 3100; i++) {
      const x = this.rand() * 512
      const y = (this.rand() < 0.5 ? 0 : 512) + (this.rand() - 0.5) * 380
      c.fillStyle = this.rand() < 0.65 ? 'rgba(59,63,28,.32)' : 'rgba(141,130,54,.36)'
      c.beginPath()
      c.ellipse(x, y, this.rand() * 3 + 1, this.rand() * 4 + 1, 0, 0, 2 * Math.PI)
      c.fill()
    }
    for (let i = 0; i < 630; i++) {
      const x = this.rand() * 512,
        y = this.rand() * 512
      const size = this.rand() ** 2 * 2 + 0.6
      c.fillStyle = 'rgba(53,76,58,.32)'
      c.beginPath()
      c.ellipse(x, y, size, size * 1.27, 0, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = 'rgba(238,255,255,.62)'
      c.fillRect(x - size * 0.32, y, size, size * 0.94)
    }
    tex.update(true)
    tex.hasAlpha = true
    material.diffuseTexture = tex
    material.useAlphaFromDiffuseTexture = true
    material.transparencyMode = Material.MATERIAL_ALPHABLEND
  }
}
