import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { TransformNode } from '@babylonjs/core/Meshes/transformNode'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { RawTexture } from '@babylonjs/core/Materials/Textures/rawTexture'
import { Texture } from '@babylonjs/core/Materials/Textures/texture'
import { Color3 } from '@babylonjs/core/Maths/math.color'
import { Vector3 } from '@babylonjs/core/Maths/math.vector'
import type { Scene } from '@babylonjs/core/scene'

type Point = [number, number, number]
type Ring = [y: number, radiusX: number, radiusZ: number, z?: number, x?: number]
const { sin, cos, PI, max, min } = Math
const tau = PI * 2
const sides = [-1, 1]
const skin = 0xbd7451,
  shade = 0x8e4d35,
  hair = 0x302320,
  eye = 0x251e19
const wool = 0xc27b16,
  hood = 0x466671,
  hem = 0x354e53,
  pants = 0x705748
const linen = 0xd5c8ae,
  boots = 0x443f38,
  leather = 0x936537

// Bake a repeating cotton twill, worn patches and mud into one shared map.
// The noise wraps at every octave so moving the UV origin never creates a seam.
function makeFabric(scene: Scene) {
  const size = 512
  let seed = 19384
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const field = (cells: number) => {
    const samples = Float32Array.from({ length: cells * cells }, () => random() - 0.5)
    const sample = (x: number, y: number) => samples[(x % cells) + (y % cells) * cells]
    return (u: number, v: number) => {
      const x = (u * cells) / size,
        y = (v * cells) / size,
        i = Math.floor(x),
        j = Math.floor(y)
      const a = x - i,
        b = y - j
      return (
        (sample(i, j) * (1 - a) + sample(i + 1, j) * a) * (1 - b) +
        (sample(i, j + 1) * (1 - a) + sample(i + 1, j + 1) * a) * b
      )
    }
  }
  const wash = field(8),
    smudge = field(24),
    flecks = field(64),
    grit = field(188)
  const pixels = new Uint8ClampedArray(size * size * 4)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = 4 * (y * size + x)
      const a = wash(x, y),
        b = smudge(x, y),
        c = flecks(x, y),
        f = grit(x, y)
      const mud = max(0, min(1, (a * 0.55 + b * 0.48 + c + f * 0.42 - 0.36) * 8))
      const thread = ((x + 2 * y) % 4 === 0 ? -18 : 6) + (random() - 0.5) * 47
      const value = 176 + 35 * a + 46 * b + 34 * c + 39 * f + thread
      pixels[i] = value + mud * 86
      pixels[i + 1] = value - mud * 8
      pixels[i + 2] = value - mud * 59
      pixels[i + 3] = 255
    }
  // Non-fabric geometry samples a plain texel in the corner.
  pixels.fill(255, 0, 8)
  pixels.fill(255, size * 4, size * 4 + 8)
  const map = RawTexture.CreateRGBATexture(new Uint8Array(pixels.buffer), size, size, scene, true, false)
  map.wrapU = Texture.WRAP_ADDRESSMODE
  map.wrapV = Texture.WRAP_ADDRESSMODE
  map.name = 'Survivor · washed cotton'
  return map
}

const fabricColors = new Set([
  hood,
  hem,
  0x45646c,
  pants,
  0x614e40,
  0x796151,
  wool,
  0xd38c26,
  0x293443,
  0x354254,
  0x27323c,
  boots,
  0x88765e,
  0xc8b38f,
  0xe4ddca,
])

// All cloth panels and details on a rigid body part share one draw call.
// Coordinates are meters in the parent joint's local frame.
class Surface {
  data = new VertexData()
  pos: number[] = []
  colors: number[] = []
  uv: number[] = []
  idx: number[] = []
  private readonly fabricOffset: number
  constructor(fabricOffset = 0) {
    this.fabricOffset = fabricOffset
  }

  private point(x: number, y: number, z: number, c: number, light: number) {
    this.pos.push(x, y, z)
    const cloth = fabricColors.has(c)
    if (cloth) this.uv.push((x - 0.59 * z) * 1.46 + this.fabricOffset, (y + 0.26 * z) * 1.46)
    else this.uv.push(1 / 512, 1 / 512)
    const f = light / (cloth ? 176 : 255)
    this.colors.push((c >> 16) * f, ((c >> 8) & 255) * f, (c & 255) * f, 1)
  }

  private join(n: number, base: number) {
    for (let i = 0; i < n; i++) {
      const a = base + i,
        b = base + ((i + 1) % n)
      this.idx.push(a, b, a + n, b, b + n, a + n)
    }
  }

  // Stacked elliptical cross sections. Square off corners for shoes, bags and seams.
  shell(c: number, rings: Ring[], n = 14, exponent = 1, wrinkle = 0) {
    const pow = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), exponent)
    const first = rings[0],
      last = rings[rings.length - 1]
    const layers: Ring[] = [[first[0], 0, 0, first[3], first[4]], ...rings, [last[0], 0, 0, last[3], last[4]]]
    layers.forEach(([y, w, d, z = 0, x = 0], j) => {
      const base = this.pos.length / 3
      for (let i = 0; i < n; i++) {
        const a = (tau * i) / n
        const r = (sin(3 * a + j * 2) + 0.55 * sin(6 * a - j)) * wrinkle
        const shadow = 1 - 0.18 * max(0, 1 - j / (layers.length * 0.4))
        this.point(
          x + w * (1 + r) * pow(cos(a)),
          y + r * w * 0.6,
          z + d * (1 + r) * pow(sin(a)),
          c,
          shadow * (1 + 1.8 * r),
        )
      }
      if (j) this.join(n, base - n)
    })
    return this
  }

  oval(c: number, [x, y, z]: Point, w: number, h: number, d: number, n = 10) {
    const rings: Ring[] = []
    for (let j = 0; j <= 6; j++) {
      const a = PI * (j / 6 - 0.5)
      rings.push([y + h * sin(a), w * cos(a), d * cos(a), z, x])
    }
    return this.shell(c, rings, n)
  }

  // Raised piping, laces, straps and stitches.
  line(c: number, r: number, ...path: Point[]) {
    const points = path.map((p) => new Vector3(...p))
    let u: Vector3 | undefined
    points.forEach((p, j) => {
      const axis = points[min(points.length - 1, j + 1)].subtract(points[max(j - 1, 0)]).normalize()
      const v = Vector3.Cross(
        u ?? (Math.abs(axis.x) < 0.8 ? Vector3.Right() : Vector3.Up()),
        axis,
      ).normalize()
      u = Vector3.Cross(axis, v).normalize()
      const base = this.pos.length / 3
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6
        const q = p.add(u.scale(r * cos(a))).add(v.scale(r * sin(a)))
        this.point(q.x, q.y, q.z, c, 1)
      }
      if (j) this.join(6, base - 6)
    })
    return this
  }

  bake(name: string, parent: TransformNode, material: StandardMaterial) {
    const normals: number[] = []
    VertexData.ComputeNormals(this.pos, this.idx, normals)
    Object.assign(this.data, {
      positions: this.pos,
      indices: this.idx,
      colors: this.colors,
      uvs: this.uv,
      normals,
    })
    const mesh = new Mesh(name, parent.getScene())
    this.data.applyToMesh(mesh)
    mesh.material = material
    mesh.parent = parent
    mesh.isPickable = false
    mesh.receiveShadows = true
    return mesh
  }
}

function makeHead() {
  const b = new Surface()
  b.shell(
    skin,
    [
      [0.025, 0.044, 0.058, 0.053],
      [0.043, 0.078, 0.084, 0.035],
      [0.095, 0.099, 0.108, 0.018],
      [0.155, 0.106, 0.112, 0.009],
      [0.208, 0.09, 0.09],
      [0.227, 0.055, 0.05],
    ],
    18,
  )
  b.oval(hair, [0, 0.15, -0.037], 0.126, 0.123, 0.119, 16)
  for (const s of sides) {
    b.oval(skin, [s * 0.101, 0.104, 0.006], 0.022, 0.032, 0.018)
      .oval(shade, [s * 0.114, 0.105, 0.013], 0.01, 0.018, 0.012)
      .oval(hair, [s * 0.094, 0.14, 0.054], 0.017, 0.041, 0.018)
      .oval(eye, [s * 0.044, 0.119, 0.115], 0.009, 0.012, 0.007)
      .line(hair, 0.006, [s * 0.022, 0.143, 0.12], [s * 0.047, 0.146, 0.114], [s * 0.064, 0.14, 0.104])
  }
  b.oval(0xc47751, [0, 0.096, 0.124], 0.019, 0.02, 0.018).line(
    shade,
    0.003,
    [-0.025, 0.067, 0.117],
    [0, 0.064, 0.123],
    [0.025, 0.067, 0.117],
  )
  for (let i = 0; i < 26; i++) {
    const a = 2.3 * sin(i * 7.4)
    b.oval(
      0x794736,
      [0.075 * sin(a), 0.044 + 0.009 * sin(i * 4), 0.036 + 0.085 * cos(a)],
      0.002,
      0.003,
      0.002,
      5,
    )
  }
  // Loops fall in irregular layers over the ears and the nape.
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 16; i++) {
      const a = PI * (0.82 + (i * 1.36) / 15) + 0.059 * j
      const x = cos(a),
        z = sin(a)
      const base = 0.076 + j * 0.021 + 0.012 * sin(i * 4 + j * 2) + 0.048 * max(0, z + 0.77)
      const radius = 0.105 + 0.012 * sin(i * 2 - j) + j * 0.005
      const curl = 0.014 + 0.007 * cos(i * 3 + j)
      const points: Point[] = []
      for (let k = 0; k <= 9; k++) {
        const t = k / 9
        const angle = t * PI * 2.35 + sin(i * 4 - j) * 1.3
        const tangent = (curl + 0.009) * cos(angle) + 0.016 * t
        const d = radius + 0.03 * sin(PI * t) - 0.024 * t ** 5
        points.push([
          x * d + z * tangent,
          base + 0.041 * (0.5 - t) + curl * sin(angle),
          -0.029 + z * d - x * tangent,
        ])
      }
      b.line(i % 3 === 0 ? 0x47332a : hair, 0.012, ...points)
      if (i % 2 === 0)
        b.line(0x584135, 0.0035, ...points.map(([u, v, w]): Point => [u + x * 0.01, v + 0.005, w + z * 0.01]))
    }
  }
  const hatStart = b.pos.length
  b.shell(
    wool,
    [
      [0.152, 0.133, 0.154, -0.02],
      [0.2, 0.134, 0.15, -0.022],
      [0.25, 0.114, 0.131, -0.029],
      [0.275, 0.076, 0.085, -0.037],
      [0.283, 0.035, 0.038, -0.039],
    ],
    24,
  )
  b.shell(
    0xd38c26,
    [
      [0.148, 0.133, 0.15, -0.02],
      [0.154, 0.14, 0.158, -0.02],
      [0.204, 0.142, 0.156, -0.02],
      [0.21, 0.134, 0.15, -0.02],
    ],
    32,
  )
  for (let i = 0; i < 44; i++) {
    const a = (tau * i) / 44,
      x = cos(a),
      z = sin(a)
    b.line(0xb9771d, 0.003, [0.14 * x, 0.154, 0.158 * z - 0.02], [0.142 * x, 0.203, 0.156 * z - 0.02]).line(
      0xa5661a,
      0.0025,
      [0.131 * x, 0.21, 0.147 * z - 0.023],
      [0.114 * x, 0.25, 0.13 * z - 0.029],
      [0.074 * x, 0.275, 0.083 * z - 0.037],
      [0.013 * x, 0.284, 0.014 * z - 0.04],
    )
  }
  b.oval(0xac701c, [0, 0.282, -0.04], 0.027, 0.007, 0.026)
  // Two worn spots at the crown, where the cuff has caught on branches.
  b.oval(0x714221, [-0.045, 0.255, -0.148], 0.009, 0.008, 0.006, 7)
    .oval(0x885327, [-0.03, 0.236, -0.161], 0.005, 0.004, 0.004, 6)
    .line(0x6a431f, 0.002, [-0.068, 0.235, -0.151], [-0.059, 0.234, -0.154], [-0.063, 0.249, -0.147])
  // Slouch the beanie backwards and off to one side.
  for (let i = hatStart; i < b.pos.length; i += 3) {
    const height = b.pos[i + 1] - 0.15
    const slouch = max(0, height - 0.051)
    b.pos[i] -= 0.38 * slouch
    b.pos[i + 1] += 0.15 * b.pos[i + 2] + 0.086 * b.pos[i] + 0.012
    b.pos[i + 2] -= 0.45 * slouch
  }
  return b
}

function sweatshirt() {
  const b = new Surface()
  b.shell(
    hood,
    [
      [-0.01, 0.19, 0.12],
      [0.021, 0.209, 0.146, -0.007],
      [0.041, 0.213, 0.147, -0.008],
      [0.061, 0.197, 0.127, -0.003],
      [0.077, 0.2, 0.139, -0.004],
      [0.112, 0.194, 0.124],
      [0.132, 0.202, 0.135],
      [0.203, 0.19, 0.124],
      [0.29, 0.197, 0.13],
      [0.405, 0.207, 0.141],
      [0.464, 0.223, 0.14],
      [0.512, 0.193, 0.113],
      [0.537, 0.11, 0.095],
    ],
    20,
    0.9,
    0.046,
  )
  b.shell(
    hem,
    [
      [-0.051, 0.209, 0.129],
      [-0.04, 0.211, 0.132],
      [0.024, 0.201, 0.13],
    ],
    20,
    0.9,
  )
    .shell(
      hood,
      [
        [0.073, 0.143, 0.024, 0.111],
        [0.113, 0.14, 0.022, 0.111],
        [0.19, 0.084, 0.013, 0.114],
      ],
      14,
      0.5,
    )
    .oval(skin, [0, 0.525, 0.014], 0.07, 0.1, 0.071)
  for (let i = 0; i < 82; i++) {
    const a = (tau * i) / 82,
      x = cos(a),
      z = sin(a)
    b.line(0x496064, 0.002, [0.212 * x, -0.046, 0.134 * z], [0.204 * x, 0.016, 0.133 * z])
  }
  for (const s of sides) {
    b.line(
      hem,
      0.004,
      [s * 0.094, 0.029, -0.112],
      [s * 0.088, 0.137, -0.113],
      [s * 0.092, 0.277, -0.106],
    ).line(
      linen,
      0.004,
      [s * 0.045, 0.512, 0.103],
      [s * 0.049, 0.447, 0.143],
      [s * 0.039, 0.38 - s * 0.013, 0.15],
    )
  }
  // Folded hood with a heavy rolled lip.
  b.shell(
    0x45646c,
    [
      [0.285, 0.046, 0.017, -0.136],
      [0.341, 0.128, 0.051, -0.131],
      [0.392, 0.154, 0.066, -0.125],
      [0.416, 0.145, 0.052, -0.125],
      [0.47, 0.164, 0.102, -0.093],
      [0.52, 0.152, 0.113, -0.054],
      [0.557, 0.12, 0.093, -0.035],
    ],
    18,
    1,
    0.049,
  )
    .line(
      hem,
      0.019,
      [-0.097, 0.53, 0.04],
      [-0.144, 0.496, -0.056],
      [-0.129, 0.439, -0.158],
      [-0.075, 0.409, -0.183],
      [0, 0.397, -0.193],
      [0.074, 0.409, -0.183],
      [0.129, 0.439, -0.158],
      [0.144, 0.496, -0.056],
      [0.097, 0.53, 0.04],
    )
    .line(hem, 0.003, [0, 0.296, -0.154], [0, 0.329, -0.17], [0, 0.407, -0.193])
  return b
}

function schoolBag() {
  const b = new Surface()
  b.shell(
    0x293443,
    [
      [0.025, 0.132, 0.066, -0.196],
      [0.048, 0.159, 0.085, -0.196],
      [0.285, 0.154, 0.092, -0.198],
      [0.338, 0.142, 0.086, -0.207],
      [0.391, 0.104, 0.073, -0.207],
      [0.408, 0.05, 0.058, -0.21],
    ],
    18,
    0.65,
  )
    .shell(
      0x354254,
      [
        [0.05, 0.121, 0.026, -0.289],
        [0.067, 0.132, 0.036, -0.289],
        [0.159, 0.129, 0.036, -0.284],
        [0.17, 0.117, 0.03, -0.284],
      ],
      16,
      0.4,
    )
    .line(leather, 0.006, [-0.131, 0.157, -0.31], [0, 0.157, -0.324], [0.131, 0.157, -0.31])
    .line(
      0x202830,
      0.012,
      [-0.043, 0.385, -0.204],
      [-0.026, 0.452, -0.21],
      [0.024, 0.452, -0.21],
      [0.046, 0.385, -0.204],
    )
    .shell(
      leather,
      [
        [0.202, 0.003, 0.007, -0.29],
        [0.249, 0.048, 0.009, -0.29],
        [0.295, 0.003, 0.007, -0.29],
      ],
      8,
      0.3,
    )
  for (const s of sides) {
    b.line(
      0x27323c,
      0.025,
      [0.095 * s, 0.34, -0.214],
      [0.123 * s, 0.506, -0.107],
      [0.131 * s, 0.515, 0.045],
      [0.137 * s, 0.431, 0.113],
      [0.151 * s, 0.204, 0.091],
      [0.162 * s, 0.127, -0.043],
      [0.141 * s, 0.116, -0.18],
    )
      .line(
        leather,
        0.004,
        [s * 0.144, 0.066, -0.239],
        [s * 0.141, 0.288, -0.245],
        [s * 0.111, 0.356, -0.251],
        [0, 0.396, -0.265],
      )
      .line(eye, 0.004, [s * 0.011, 0.232, -0.3], [s * 0.011, 0.264, -0.3])
  }
  b.line(0xb39465, 0.005, [-0.11, 0.156, -0.317], [-0.12, 0.135, -0.324], [-0.112, 0.113, -0.322]).line(
    0x805a36,
    0.007,
    [-0.112, 0.117, -0.322],
    [-0.12, 0.088, -0.323],
  )
  return b
}

function groceries() {
  const b = new Surface()
  b.shell(
    0xe4ddca,
    [
      [-0.365, 0.08, 0.096],
      [-0.337, 0.098, 0.113],
      [-0.236, 0.091, 0.094],
      [-0.175, 0.073, 0.08],
      [-0.148, 0.051, 0.056],
    ],
    16,
    0.78,
    0.045,
  )
  for (const s of sides) {
    b.line(
      linen,
      0.013,
      [-0.052, -0.177, s * 0.045],
      [-0.011, -0.014, s * 0.02],
      [0, 0, 0],
      [0.018, -0.015, s * 0.021],
      [0.055, -0.166, s * 0.045],
    )
    b.oval(0xc6472b, [0, -0.262, s * 0.105], 0.047, 0.042, 0.012)
      .line(0x456036, 0.006, [-0.028, -0.235, s * 0.115], [0, -0.225, s * 0.115], [0.022, -0.24, s * 0.115])
      .line(0x456036, 0.005, [0, -0.23, s * 0.115], [0.008, -0.207, s * 0.11])
  }
  return b
}

function sleeve(s: number) {
  const b = new Surface(0.21 * s)
  b.shell(
    hood,
    [
      [-0.308, 0.069, 0.07],
      [-0.289, 0.075, 0.077],
      [-0.261, 0.079, 0.078],
      [-0.239, 0.075, 0.075],
      [-0.211, 0.083, 0.08],
      [-0.152, 0.076, 0.082],
      [-0.072, 0.085, 0.091],
      [-0.022, 0.089, 0.098],
      [0.013, 0.084, 0.095, 0, -0.006 * s],
      [0.043, 0.069, 0.073, 0, -0.021 * s],
      [0.067, 0.045, 0.047, 0, -0.04 * s],
      [0.073, 0.018, 0.025, 0, -0.05 * s],
    ],
    14,
    1,
    0.04,
  )
  if (s > 0) {
    // The hand-stitched plaid elbow patch wraps around the back of the right sleeve.
    const wrap = (u: number, y: number, r: number): Point => [sin(u) * r, y, -cos(u) * r]
    b.shell(
      0x9d553c,
      [
        [-0.29, 0.046, 0.016, -0.073],
        [-0.272, 0.056, 0.022, -0.072],
        [-0.17, 0.056, 0.022, -0.072],
        [-0.154, 0.046, 0.016, -0.073],
      ],
      14,
      0.7,
    )
    for (let i = -1; i <= 1; i++) {
      const c = i === 0 ? 0x344961 : 0x70342e
      b.line(c, 0.005, [0.033 * i, -0.287, -0.088], [0.033 * i, -0.226, -0.093], [0.033 * i, -0.156, -0.087])
      const y = -0.223 + 0.037 * i
      b.line(c, 0.006, [-0.055, y, -0.079], [0, y, -0.095], [0.055, y, -0.079])
      b.line(
        0xc49356,
        0.002,
        [-0.055, y + 0.009, -0.079],
        [0, y + 0.009, -0.096],
        [0.055, y + 0.009, -0.079],
      ).line(
        0xbf915a,
        0.002,
        [0.033 * i + 0.008, -0.287, -0.088],
        [0.033 * i + 0.008, -0.226, -0.093],
        [0.033 * i + 0.008, -0.156, -0.087],
      )
    }
    for (let i = -2; i <= 2; i++)
      for (const edge of sides) {
        const y = -0.223 + 0.023 * i
        b.line(0xe4b461, 0.0025, [edge * 0.048, y, -0.085], wrap(edge * 0.96, y + 0.003, 0.084)).line(
          0xe4b461,
          0.0025,
          [0.018 * i, -0.223 + 0.057 * edge, -0.094],
          [0.018 * i + 0.003, -0.223 + 0.075 * edge, -0.076],
        )
      }
  }
  return b
}

function hand(s: number) {
  const b = new Surface(0.21 * s)
  b.shell(
    hood,
    [
      [-0.237, 0.055, 0.053],
      [-0.208, 0.066, 0.064],
      [-0.187, 0.06, 0.06],
      [-0.166, 0.076, 0.072],
      [-0.142, 0.063, 0.068],
      [-0.113, 0.084, 0.087],
      [-0.09, 0.077, 0.075],
      [-0.072, 0.071, 0.072],
      [-0.05, 0.082, 0.085],
      [-0.026, 0.079, 0.075],
      [0.008, 0.074, 0.075],
      [0.041, 0.039, 0.037],
    ],
    14,
    1,
    0.049,
  )
    .shell(hem, [
      [-0.265, 0.049, 0.049],
      [-0.218, 0.057, 0.058],
    ])
    .oval(skin, [0, -0.303, 0.003], 0.031, 0.075, 0.042)
    .oval(skin, [-s * 0.022, -0.325, 0.041], 0.018, 0.035, 0.017)
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 0.02
    const tip = s > 0 ? -0.38 : -0.391 - 0.019 * sin(0.9 * i)
    b.line(
      i % 2 ? 0xb56b48 : skin,
      0.011,
      [s * 0.009, -0.335, z],
      [s * 0.016, -0.365, z],
      [s * (0.011 - 0.006 * i), tip, z],
      [-s * 0.011, tip + 0.007, z],
    )
  }
  for (let i = 0; i < 32; i++) {
    const a = (tau * i) / 32
    b.line(
      0x466469,
      0.002,
      [0.049 * cos(a), -0.262, 0.049 * sin(a)],
      [0.056 * cos(a), -0.222, 0.057 * sin(a)],
    )
  }
  return b
}

function thigh(s: number) {
  const b = new Surface(0.23 * s)
  b.shell(
    pants,
    [
      [-0.445, 0.074, 0.074],
      [-0.422, 0.093, 0.096],
      [-0.39, 0.085, 0.087],
      [-0.361, 0.092, 0.096],
      [-0.34, 0.088, 0.085],
      [-0.316, 0.095, 0.094],
      [-0.235, 0.094, 0.099],
      [-0.101, 0.102, 0.107],
      [-0.028, 0.105, 0.113],
      [0.048, 0.084, 0.099],
    ],
    16,
    0.91,
    0.041,
  )
  b.shell(
    0x614e40,
    [
      [-0.132, 0.024, 0.012, -0.103],
      [-0.113, 0.057, 0.014, -0.104],
      [-0.057, 0.062, 0.014, -0.106],
      [-0.05, 0.062, 0.015, -0.106],
    ],
    12,
    0.65,
  )
    .line(0x9e8059, 0.0025, [-0.06, -0.059, -0.113], [0, -0.071, -0.122], [0.06, -0.059, -0.113])
    .line(0x4c3a2f, 0.003, [-0.057, -0.104, -0.11], [0, -0.13, -0.116], [0.057, -0.104, -0.11])
    .line(0x4c3a2f, 0.004, [s * 0.103, -0.039, 0], [s * 0.087, -0.247, -0.007], [s * 0.081, -0.39, 0.015])
  return b
}

function shin(s: number) {
  const b = new Surface(0.17 * s)
  b.shell(
    pants,
    [
      [-0.266, 0.082, 0.087],
      [-0.203, 0.088, 0.088, -0.009],
      [-0.18, 0.084, 0.083, -0.005],
      [-0.13, 0.093, 0.097, -0.008],
      [-0.089, 0.088, 0.09],
      [-0.061, 0.093, 0.094],
      [-0.032, 0.081, 0.087],
      [0, 0.086, 0.089],
      [0.045, 0.061, 0.064],
    ],
    16,
    0.95,
    0.05,
  )
    .shell(0x796151, [
      [-0.271, 0.082, 0.088],
      [-0.266, 0.093, 0.099],
      [-0.227, 0.094, 0.096],
      [-0.222, 0.085, 0.085],
    ])
    .shell(skin, [
      [-0.408, 0.038, 0.047],
      [-0.257, 0.05, 0.054],
    ])
  const sock = s > 0 ? 0x915768 : linen
  b.shell(sock, [
    [-0.426, 0.043, 0.052],
    [-0.37, 0.048, 0.053],
    [-0.357, 0.053, 0.054],
    [-0.31, 0.048, 0.051],
  ])
  for (const y of [-0.339, -0.319]) {
    const radius = y === -0.339 ? 0.053 : 0.051
    b.shell(s > 0 ? 0x753e59 : 0x9c4635, [
      [y - 0.006, radius, 0.056],
      [y + 0.006, radius, 0.056],
    ])
  }
  return b
}

function sneaker(s: number) {
  const b = new Surface()
  b.shell(
    0x403930,
    [
      [-0.095, 0.055, 0.134, 0.055],
      [-0.081, 0.061, 0.14, 0.055],
    ],
    16,
    0.62,
  )
    .shell(
      0xc8b38f,
      [
        [-0.084, 0.061, 0.14, 0.055],
        [-0.058, 0.064, 0.14, 0.055],
        [-0.052, 0.062, 0.137, 0.055],
      ],
      16,
      0.58,
    )
    .shell(
      boots,
      [
        [-0.054, 0.062, 0.138, 0.055],
        [-0.025, 0.062, 0.134, 0.055],
        [-0.003, 0.057, 0.119, 0.043],
        [0.022, 0.054, 0.084, 0.009],
        [0.034, 0.05, 0.066, -0.002],
      ],
      16,
      0.64,
    )
    .shell(
      0x88765e,
      [
        [-0.056, 0.047, 0.021, -0.064],
        [0.021, 0.04, 0.019, -0.051],
      ],
      10,
      0.6,
    )
  for (let i = 0; i < 3; i++) {
    b.line(
      0xb9a382,
      0.009,
      [s * 0.06, -0.051, 0.045 + i * 0.026],
      [s * 0.059, 0.004 - i * 0.003, 0.017 + i * 0.026],
    )
    b.line(
      linen,
      0.004,
      [-0.036, 0.022 - 0.008 * i, 0.08 + i * 0.026],
      [0, 0.029 - 0.009 * i, 0.08 + i * 0.026],
      [0.036, 0.022 - 0.008 * i, 0.08 + i * 0.026],
    )
  }
  b.line(0xb2a687, 0.006, [-0.043, -0.043, -0.076], [0, -0.045, -0.087], [0.043, -0.043, -0.076]).line(
    0x56493a,
    0.004,
    [0, -0.037, -0.086],
    [0, 0.02, -0.072],
  )
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.021
    b.line(0x736448, 0.003, [x, -0.06, -0.085], [x + 0.009, -0.071, -0.084])
  }
  return b
}

export function createSurvivor(scene: Scene) {
  const mat = new StandardMaterial('survivor-fabric', scene)
  mat.specularColor = new Color3(0.025, 0.025, 0.025)
  mat.diffuseTexture = makeFabric(scene)
  const root = new TransformNode('survivor', scene)
  const joint = (name: string, parent: TransformNode, x = 0, y = 0, z = 0) => {
    const pivot = new TransformNode(name, scene)
    pivot.parent = parent
    pivot.position.set(x, y, z)
    return pivot
  }
  const pelvis = joint('hips', root)
  const chest = joint('chest', pelvis, 0, 0.048)
  const neck = joint('neck', chest, 0, 0.55)
  new Surface().oval(pants, [0, -0.007, 0], 0.185, 0.1, 0.11, 16).bake('trousers', pelvis, mat)
  sweatshirt().bake('hoodie', chest, mat)
  makeHead().bake('survivor-head', neck, mat)
  const pack = schoolBag().bake('rucksack', chest, mat)
  const limbs = sides.map((s) => {
    const shoulder = joint('shoulder', chest, s * 0.206, 0.442)
    const elbow = joint('elbow', shoulder, 0, -0.282)
    const hip = joint('hip', pelvis, s * 0.102)
    const knee = joint('knee', hip, 0, -0.41)
    const ankle = joint('ankle', knee, 0, -0.4)
    sleeve(s).bake('sleeve', shoulder, mat)
    hand(s).bake('forearm', elbow, mat)
    thigh(s).bake('trouser-leg', hip, mat)
    shin(s).bake('sock', knee, mat)
    sneaker(s).bake('trainer', ankle, mat)
    return { s, shoulder, elbow, hip, knee, ankle }
  })
  const bag = joint('bag-handle', limbs[1].elbow, 0, -0.355, 0)
  groceries().bake('shopping-bag', bag, mat)
  let t = 0,
    phase = 0,
    gait = 0,
    running = 0,
    packed: boolean | undefined

  function update(dt: number, speed: number, hasPack: boolean) {
    if (hasPack !== packed) {
      pack.setEnabled(hasPack)
      bag.setEnabled(!hasPack)
      packed = hasPack
    }
    const blend = 1 - Math.exp(-14 * dt)
    gait += (min(1, speed / 2.5) - gait) * blend
    running += (min(1, max(0, (speed - 3.2) / 2.1)) - running) * blend
    const frequency = 1.27 + 0.54 * gait + 0.43 * running
    t += dt
    phase = (phase + dt * frequency) % 1
    const cycle = phase * tau
    const breath = sin(t * 2.15) * (1 - gait)
    const duty = 0.43 - 0.105 * running
    const stride = (3.2 + running * 2.1) / frequency
    const roll = cos(cycle - duty * PI)
    const swing = sin(cycle - duty * PI)
    // Weight shifts to the planted foot. Limit vertical reach near contact
    // so the heel can stay on the ground over the entire support interval.
    const stance = Math.abs(((phase + 0.5 - duty * 0.5 + 0.25) % 0.5) - 0.25)
    const footZ = min(stance, duty * 0.5) * stride * gait
    const height = 0.098 + Math.sqrt(0.794 ** 2 - footZ ** 2)
    pelvis.position.set(0.018 * roll * gait, height, 0)
    chest.position.y = 0.048 + 0.004 * breath
    chest.rotation.set(
      0.025 + 0.074 * gait + 0.115 * running,
      -0.152 * swing * gait,
      0.035 * roll * gait + 0.011 * breath,
    )
    neck.rotation.set(
      -0.03 - 0.045 * gait - 0.065 * running + 0.016 * breath,
      0.103 * swing * gait + (0.127 + 0.16 * sin(t * 0.71)) * (1 - gait),
      -0.032 * roll * gait,
    )

    for (const { s, shoulder, elbow, hip, knee, ankle } of limbs) {
      // Stance travels backwards at walking speed. Hermite swing matches
      // its velocity at lift-off and touchdown to avoid snapping.
      const u = (phase + (s > 0 ? 1.5 : 1)) % 1
      const air = max(0, (u - duty) / (1 - duty))
      const q = air * (1 - air)
      const reach =
        u < duty
          ? duty * 0.5 - u
          : duty * (3 - 2 * air) * air * air - duty * 0.5 - (1 - duty) * q * (1 - 2 * air)
      const z = reach * stride * gait
      const lift = 4 * q * gait * (0.111 + running * 0.117) * (1 + 0.23 * cos(air * PI))
      const tilt = (0.56 + 0.21 * running) * sin(air * tau) * gait
      const down = height - 0.098 - lift
      const d = min(0.8099, Math.hypot(z, down))
      const bend = Math.acos((d * d + 0.41 * 0.41 - 0.4 * 0.4) / (0.82 * d))
      // Law of cosines places the knee between the hip and foot target.
      hip.rotation.x = -Math.atan2(z, down) - bend
      hip.rotation.z = s * 0.029 * (1 - gait)
      knee.rotation.x = Math.acos((d * d - 0.41 * 0.41 - 0.4 * 0.4) / 0.328)
      ankle.rotation.x = tilt - hip.rotation.x - knee.rotation.x
      ankle.rotation.y = s * 0.105 + (1 - gait) * (s > 0 ? 0.109 : -0.028)
      const carrying = s > 0 && !hasPack
      const armDrive = s * swing * gait
      shoulder.rotation.x =
        0.114 + armDrive * (carrying ? 0.205 : 0.397) + running * (carrying ? 0.06 : 0.334)
      shoulder.rotation.z = s * (0.092 + 0.021 * breath + 0.048 * gait + (carrying ? 0.092 : 0))
      elbow.rotation.x = -0.19 - (carrying ? 0.078 : 0.67) * running + armDrive * 0.084
      elbow.rotation.z = -s * 0.026
      if (s > 0) {
        bag.rotation.x =
          -shoulder.rotation.x - elbow.rotation.x - chest.rotation.x + 0.22 * sin(cycle - 0.8) * gait
        bag.rotation.z = -shoulder.rotation.z - elbow.rotation.z + 0.073 + 0.08 * gait * roll
      }
    }
  }
  update(0, 0, false)
  return { root, update }
}
