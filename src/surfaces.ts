import { RawTexture } from '@babylonjs/core/Materials/Textures/rawTexture'
import { Texture } from '@babylonjs/core/Materials/Textures/texture'
import { Color3 } from '@babylonjs/core/Maths/math.color'
import type { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import type { Scene } from '@babylonjs/core/scene'
import { Batch, randomStream, shade, type Vec } from './environment/geometry'

// Build tileable detail maps once. World-space projection keeps the same material
// scale across stitched ground sections, long branches and short timbers.
const side = 512
function field(seed: number) {
  const rand = randomStream(seed)
  const table = Float32Array.from({ length: 65536 }, () => rand() - 0.5)
  return (u: number, v: number, w: number, h = w) => {
    const x = u * w,
      y = v * h,
      ix = Math.floor(x),
      iy = Math.floor(y)
    const fx = x - ix,
      fy = y - iy
    const a = fx * fx * (3 - 2 * fx),
      b = fy * fy * (3 - 2 * fy)
    const x1 = ix & (w - 1),
      x2 = (ix + 1) & (w - 1)
    const i1 = (iy & (h - 1)) * 256,
      i2 = ((iy + 1) & (h - 1)) * 256
    return (
      (1 - b) * ((1 - a) * table[i1 + x1] + a * table[i1 + x2]) +
      b * ((1 - a) * table[i2 + x1] + a * table[i2 + x2])
    )
  }
}

function tile(scene: Scene, kind: 'earth' | 'bark' | 'patina') {
  const noise = field(1973),
    rand = randomStream(3437)
  const map = new Uint8ClampedArray(side * side * 4)
  for (let i = 0; i < side * side; i++) {
    const u = (i % side) / side,
      v = Math.floor(i / side) / side
    const broad = noise(u, v, 4) + noise(u, v, 8) * 0.6
    const fine = noise(u, v, 64) + noise(u, v, 128) * 0.65
    const grain = rand() - 0.5
    let value = 0
    if (kind === 'bark') {
      const warped = u + noise(u, v, 8, 4) * 0.085 + noise(u, v, 32, 8) * 0.028
      const ridges = noise(warped, v, 32, 4) + noise(warped, v, 128, 16) * 0.44
      const cracks = Math.max(0, 1 - Math.abs(ridges) * 11)
      value = 200 + 97 * ridges - 71 * cracks + 33 * fine + 37 * grain + 23 * broad
    } else if (kind === 'earth') {
      value =
        196 +
        broad * 19 +
        noise(u, v, 16) * 27 +
        noise(u, v, 32) * 22 +
        fine * 43 +
        noise(u, v, 256) * 49 +
        grain * 35
    } else {
      value = 208 + noise(u, v, 64, 16) * 45 + noise(u, v, 256, 32) * 28 + fine * 36 + grain * 29 + 21 * broad
    }
    const warmpatch = broad * 13
    map.set([value + warmpatch, value + fine * 6, value - warmpatch, 255], i * 4)
  }
  const tex = RawTexture.CreateRGBATexture(
    new Uint8Array(map.buffer),
    side,
    side,
    scene,
    true,
    false,
    Texture.TRILINEAR_SAMPLINGMODE,
  )
  tex.wrapU = tex.wrapV = Texture.WRAP_ADDRESSMODE
  tex.anisotropicFilteringLevel = 4
  tex.level = kind === 'earth' ? 1.29 : 1.24
  tex.name = kind
  return tex
}

export function weather(scene: Scene) {
  const textures = { earth: tile(scene, 'earth'), bark: tile(scene, 'bark'), patina: tile(scene, 'patina') }
  for (const mesh of scene.meshes) {
    const type = mesh.name
    if (!['world:trees', 'world:structures', 'world:ground', 'world:distant'].includes(type)) continue
    const pos = mesh.getVerticesData('position')!
    const uv = new Float32Array((pos.length * 2) / 3)
    const ground = type === 'world:ground'
    const bark = type === 'world:trees'
    for (let i = 0, j = 0; i < pos.length; i += 3, j += 2) {
      const x = pos[i],
        y = pos[i + 1],
        z = pos[i + 2]
      uv[j] = ground ? x / 3.8 : (x + 0.74 * z) / (bark ? 2.45 : 3.1)
      uv[j + 1] = ground ? z / 3.8 : bark ? y / 2.1 : (y + 0.56 * z) / 3.1
    }
    mesh.setVerticesData('uv', uv)
    const material = mesh.material as StandardMaterial
    material.diffuseTexture = ground ? textures.earth : bark ? textures.bark : textures.patina
    if (ground) {
      material.specularColor = new Color3(0.064, 0.061, 0.055)
      material.specularPower = 19
    }
  }
}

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
