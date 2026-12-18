import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { TransformNode } from '@babylonjs/core/Meshes/transformNode'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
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
const wool = 0xc07b21,
  hood = 0x395559,
  hem = 0x2d464a,
  pants = 0x64503f
const linen = 0xd5c8ae,
  boots = 0x443f38,
  leather = 0x936537

// All cloth panels and details on a rigid body part share one draw call.
// Coordinates are meters in the parent joint's local frame.
class Surface {
  data = new VertexData()
  pos: number[] = []
  colors: number[] = []
  idx: number[] = []

  private point(x: number, y: number, z: number, c: number, light: number) {
    this.pos.push(x, y, z)
    const f = light / 255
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
        const r = sin(3 * a + j * 2) * wrinkle
        const shadow = 1 - 0.18 * max(0, 1 - j / (layers.length * 0.4))
        this.point(
          x + w * (1 + r) * pow(cos(a)),
          y + r * w * 0.75,
          z + d * (1 + r) * pow(sin(a)),
          c,
          shadow * (1 + r),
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
    Object.assign(this.data, { positions: this.pos, indices: this.idx, colors: this.colors, normals })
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
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 14; i++) {
      const a = PI * (0.95 + (i * 1.1) / 13) + 0.08 * j
      const x = 0.113 * cos(a),
        y = 0.084 + j * 0.041 + 0.009 * sin(i * 4) + 0.04 * Math.abs(cos(a)),
        z = -0.03 + 0.111 * sin(a)
      const w = 0.026 + 0.007 * cos(i * 3 + j)
      b.oval(i % 3 ? hair : 0x402c24, [x, y, z], w, 0.031, w).oval(
        0x49342a,
        [x + 0.008, y - 0.01, z - 0.012],
        w * 0.68,
        0.017,
        w * 0.65,
        7,
      )
    }
  }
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
  return b
}

function sweatshirt() {
  const b = new Surface()
  b.shell(
    hood,
    [
      [-0.01, 0.172, 0.12],
      [0.037, 0.181, 0.122],
      [0.068, 0.197, 0.133, -0.003],
      [0.109, 0.186, 0.121],
      [0.134, 0.19, 0.127],
      [0.181, 0.175, 0.118],
      [0.29, 0.181, 0.117],
      [0.405, 0.207, 0.141],
      [0.464, 0.211, 0.125],
      [0.501, 0.164, 0.099],
      [0.513, 0.091, 0.085],
    ],
    20,
    0.9,
    0.026,
  )
  b.shell(
    hem,
    [
      [-0.048, 0.186, 0.121],
      [-0.039, 0.188, 0.124],
      [0.024, 0.185, 0.125],
      [0.042, 0.185, 0.126],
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
    0x3f5b5e,
    [
      [0.294, 0.046, 0.017, -0.136],
      [0.328, 0.109, 0.04, -0.131],
      [0.4, 0.155, 0.066, -0.125],
      [0.46, 0.164, 0.091, -0.093],
      [0.5, 0.152, 0.113, -0.054],
      [0.54, 0.12, 0.093, -0.035],
    ],
    18,
    1,
    0.022,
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
  const b = new Surface()
  b.shell(
    hood,
    [
      [-0.298, 0.066, 0.071],
      [-0.261, 0.079, 0.078],
      [-0.239, 0.075, 0.075],
      [-0.211, 0.083, 0.08],
      [-0.152, 0.076, 0.082],
      [-0.072, 0.081, 0.087],
      [0.01, 0.087, 0.085],
      [0.056, 0.065, 0.067],
      [0.072, 0.022, 0.028],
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
      const c = i === 0 ? 0x30414d : 0x633535
      b.line(c, 0.005, [0.033 * i, -0.287, -0.088], [0.033 * i, -0.226, -0.093], [0.033 * i, -0.156, -0.087])
      const y = -0.223 + 0.037 * i
      b.line(c, 0.006, [-0.055, y, -0.079], [0, y, -0.095], [0.055, y, -0.079])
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
  const b = new Surface()
  b.shell(
    hood,
    [
      [-0.258, 0.05, 0.058],
      [-0.226, 0.063, 0.06],
      [-0.202, 0.058, 0.056],
      [-0.175, 0.07, 0.067],
      [-0.142, 0.068, 0.071],
      [-0.113, 0.081, 0.083],
      [-0.077, 0.074, 0.073],
      [-0.056, 0.079, 0.081],
      [0.008, 0.07, 0.074],
      [0.041, 0.039, 0.037],
    ],
    14,
    1,
    0.045,
  )
    .shell(hem, [
      [-0.278, 0.045, 0.047],
      [-0.238, 0.057, 0.058],
    ])
    .oval(skin, [0, -0.309, 0.003], 0.035, 0.069, 0.047)
    .oval(skin, [-s * 0.022, -0.325, 0.041], 0.022, 0.035, 0.02)
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 0.021
    b.oval(i % 2 ? 0xb56b48 : skin, [s * 0.007, -0.356, z], 0.024, 0.033 + 0.004 * sin(i), 0.013, 7)
  }
  return b
}

function thigh(s: number) {
  const b = new Surface()
  b.shell(
    pants,
    [
      [-0.422, 0.079, 0.085],
      [-0.372, 0.084, 0.085],
      [-0.34, 0.08, 0.08],
      [-0.316, 0.085, 0.087],
      [-0.235, 0.088, 0.089],
      [-0.101, 0.102, 0.107],
      [-0.028, 0.105, 0.113],
      [0.048, 0.084, 0.099],
    ],
    16,
    0.91,
    0.024,
  )
  b.shell(
    0x584638,
    [
      [-0.165, 0.028, 0.012, -0.094],
      [-0.143, 0.066, 0.014, -0.094],
      [-0.057, 0.069, 0.014, -0.106],
      [-0.05, 0.062, 0.015, -0.106],
    ],
    12,
    0.65,
  )
    .line(0x9e8059, 0.0025, [-0.062, -0.059, -0.119], [0.062, -0.059, -0.119])
    .line(0x4c3a2f, 0.004, [s * 0.103, -0.039, 0], [s * 0.087, -0.247, -0.007], [s * 0.081, -0.39, 0.015])
  return b
}

function shin(s: number) {
  const b = new Surface()
  b.shell(
    pants,
    [
      [-0.266, 0.072, 0.076],
      [-0.18, 0.071, 0.074, -0.005],
      [-0.13, 0.08, 0.091, -0.008],
      [-0.089, 0.075, 0.079],
      [-0.061, 0.082, 0.084],
      [-0.032, 0.073, 0.079],
      [0, 0.081, 0.088],
      [0.045, 0.061, 0.064],
    ],
    16,
    0.95,
    0.032,
  )
    .shell(0x715946, [
      [-0.286, 0.073, 0.075],
      [-0.281, 0.08, 0.082],
      [-0.23, 0.08, 0.082],
      [-0.224, 0.073, 0.075],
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
  return b
}

export function createSurvivor(scene: Scene) {
  const mat = new StandardMaterial('survivor-fabric', scene)
  mat.specularColor = new Color3(0.025, 0.025, 0.025)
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
      0.103 * swing * gait + 0.068 * sin(t * 0.71) * (1 - gait),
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
