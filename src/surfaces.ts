import type { Scene } from '@babylonjs/core/scene'
import { Batch, randomStream, shade, type Vec } from './environment/geometry'

// Fallen willow leaves and little forked twigs collect along the edge of the path.
export function litter(scene: Scene) {
  const draw = new Batch(),
    rand = randomStream(5023)
  for (let i = 0; i < 1620; i++) {
    const z = rand() * 21 - 5
    const verge = rand() > 0.5 ? 1 : -1
    const u = z < 3 ? 1 + 2.55 * verge : -1.05 * Math.sin(z * 0.209) + verge
    const x = u + (rand() - 0.5) * (rand() < 0.77 ? 1.35 : 5)
    const a = rand() * Math.PI * 2,
      cs = Math.cos(a),
      sn = Math.sin(a)
    const h = 0.011 + rand() * 0.007
    const p = (s: number, t: number, y = 0): Vec => [x + cs * s - sn * t, h + y, z + sn * s + cs * t]
    const len = 0.033 + rand() * 0.115
    if (rand() < 0.18) {
      draw.rod(p(0, 0), p(len * 1.6, 0), 0.005, 0.002, 0x51371e, 4)
      draw.rod(p(len, 0), p(len * 1.36, 0.035), 0.003, 0.0015, 0x5c402c, 4)
    } else {
      const c = [0xb38243, 0x967439, 0x9b9247, 0x74602b, 0xbb984b, 0x6a612b][i % 6]
      const w = len * (0.09 + rand() * 0.108),
        tip = p(len, -0.003, 0.003)
      draw.quad(p(0, 0), p(len * 0.35, w), tip, p(len * 0.44, 0, 0.009), c, [0.15, 0.88, 0.15])
      draw.quad(p(0, 0), p(len * 0.44, 0, 0.009), tip, p(len * 0.35, -w), shade(c, 0.81), [-0.22, 0.91, 0.08])
    }
  }
  draw.finish(scene, 'litter')
}
