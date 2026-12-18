import { Batch } from './environment/geometry'
import type { Terrain } from './motion'
import { drawFind, findIds, type Find } from './finds'
import { position, type Game, type Project } from './state'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { Color3 } from '@babylonjs/core/Maths/math.color'
import { PointLight } from '@babylonjs/core/Lights/pointLight'
import { Vector3 } from '@babylonjs/core/Maths/math.vector'
import type { Scene } from '@babylonjs/core/scene'
import type { Mesh } from '@babylonjs/core/Meshes/mesh'

export function camp(scene: Scene, terrain: Terrain) {
  const surfaces = new Map<Project, ReturnType<Terrain['solid']>>()
  const b = new Batch()
  const models = new Map<Find, Mesh>()
  const glow = new StandardMaterial('Find glint', scene)
  glow.disableLighting = true
  glow.emissiveColor = new Color3(1, 0.79, 0.25)
  const markers: Mesh[] = []
  for (const id of findIds) {
    drawFind(b, id)
    const m = b.mesh(scene, 'find-' + id)
    models.set(id, m)
    b.rod([0, -0.077, 0], [0, 0, 0], 0.001, 0.032, 0xffffff, 4)
    b.rod([0, 0, 0], [0, 0.077, 0], 0.032, 0.001, 0xffffff, 4)
    const marker = b.mesh(scene, 'spark-' + id)
    marker.material?.dispose()
    marker.material = glow
    marker.parent = m
    marker.position.y = ['lantern', 'teddy', 'kettle'].includes(id) ? 0.65 : 0.46
    markers.push(marker)
  }
  const lamp = new PointLight('Storm lantern', new Vector3(1.43, 1.27, 0.45), scene)
  lamp.diffuse = new Color3(1, 0.58, 0.21)
  lamp.range = 4.3
  lamp.intensity = 1.35
  const furniture: [Project, Mesh][] = []
  const wood = 0x865535
  function mount(project: Project) {
    furniture.push([project, b.mesh(scene, 'camp-' + project)])
  }
  function table(project: Project, x: number, z: number, w: number, h: number, d: number, paint = wood) {
    surfaces.set(project, terrain.solid(x, z, w, d, h))
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        b.box(x + i * (w * 0.5 - 0.07), h * 0.5, z + j * (d * 0.5 - 0.07), 0.063, h, 0.063, paint)
    for (let i = 0; i < 5; i++)
      b.box(x, h - 0.025, z + ((i - 2) * d) / 5, w, 0.05, d / 5 - 0.004, i % 2 ? paint : 0x9d7751)
    b.box(x, h - 0.13, z - d * 0.5 + 0.047, w - 0.02, 0.13, 0.06, paint)
  }
  table('workshop', 2.16, -0.95, 1.68, 0.78, 0.67, 0x457764)
  b.box(2.16, 0.83, -0.65, 1.68, 0.15, 0.05, 0x416556)
  for (let i = 0; i < 3; i++) {
    const x = 1.61 + i * 0.55
    b.box(x, 0.63, -1.28, 0.51, 0.18, 0.04, 0x416556)
    b.box(x, 0.64, -1.315, 0.17, 0.032, 0.04, 0xb79859)
    b.box(x, 0.25, -0.95, 0.535, 0.045, 0.58, wood)
  }
  mount('workshop')
  table('kitchen', 1.04, 0.59, 0.65, 0.38, 0.55)
  mount('kitchen')
  table('souvenirs', 3.66, -0.81, 1, 0.48, 0.56)
  mount('souvenirs')
  table('music', 4.09, 0.39, 0.61, 0.43, 0.47)
  mount('music')
  b.box(1.64, 0.095, -0.17, 0.73, 0.19, 0.41, wood)
  for (let k = 0; k < 4; k++) b.box(1.64, 0.04 + 0.045 * k, -0.39, 0.74, 0.034, 0.02, 0xc5985d)
  mount('pantry')
  for (const x of [1.31, 4.35]) b.box(x, 0.94, 0.33, 0.06, 1.88, 0.06, wood)
  const cable = (t: number): [number, number, number] => [
    1.31 + t * 3.04,
    1.86 - 0.21 * Math.sin(t * Math.PI),
    0.33,
  ]
  for (let i = 0; i < 14; i++) {
    b.rod(cable(i / 14), cable((i + 1) / 14), 0.008, 0.008, 0x39372c, 4)
    if (i > 1 && i % 2 === 0) {
      const [x, y, z] = cable(i / 14)
      b.rod([x, y, z], [x, y - 0.068, z], 0.017, 0.02, wood, 5)
      b.clump([x, y - 0.09, z], 0.042, 0.059, 0.042, 0xffdb70, 7)
    }
  }
  mount('light')
  const display: Partial<Record<Find, [number, number, number]>> = {
    stove: [1.04, 0.38, 0.59],
    kettle: [1.01, 0.571, 0.59],
    lantern: [1.43, 1.37, 0.33],
    jam: [1.41, 0.19, -0.17],
    apples: [1.76, 0.19, -0.17],
    teddy: [3.48, 0.48, -0.81],
    compass: [3.95, 0.48, -0.81],
    radio: [4.09, 0.43, 0.39],
    hammer: [1.85, 0.78, -0.95],
    nails: [2.38, 0.78, -0.86],
    paint: [2.74, 0.78, -0.99],
  }
  scene.onBeforeRenderObservable.add(() => {
    const eye = scene.activeCamera!.position
    const t = performance.now() * 0.003
    for (const [i, marker] of markers.entries()) {
      const at = (marker.parent as Mesh).position
      const d = Math.hypot(eye.x - at.x, eye.z - at.z)
      const scale = (0.68 + 0.37 * Math.sin(t + i)) * Math.min(1.45, d * 0.28)
      marker.scaling.setAll(scale)
      marker.isVisible = d < 13
    }
  })
  return (g: Game) => {
    for (const [key, wall] of surfaces) wall.enabled = g.built.includes(key)
    lamp.setEnabled(g.built.includes('light'))
    for (const [key, mesh] of furniture) mesh.setEnabled(g.built.includes(key))
    const bedHeight = g.roof ? 0.46 : 0.098
    display.blanket = [2.92, bedHeight, 1.18]
    display.pillow = [2.78, bedHeight + 0.148, 2.52]
    for (const [id, m] of models) {
      const p = position(g, id)
      const at = display[id]
      const mounted = !p && !g.stash.includes(id) && !g.slots.some((s) => s.id === id) && !!at
      m.setEnabled(!!p || mounted)
      m.getChildMeshes()[0].setEnabled(!!p)
      if (p) m.position.set(p.x, p.y, p.z)
      else if (mounted) m.position.set(...at!)
    }
  }
}
