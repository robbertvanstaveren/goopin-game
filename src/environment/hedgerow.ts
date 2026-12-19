import { ImportMeshAsync } from '@babylonjs/core/Loading/sceneLoader'
import { Matrix, Quaternion, Vector3 } from '@babylonjs/core/Maths/math.vector'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import '@babylonjs/core/Meshes/thinInstanceMesh'
import { Material } from '@babylonjs/core/Materials/material'
import type { PBRMaterial } from '@babylonjs/core/Materials/PBR/pbrMaterial'
import type { Scene } from '@babylonjs/core/scene'
import { randomStream, tau } from './geometry'

// Use one GPU instance buffer per botanical variant. Keep tall shoots off the trail.
export async function hedgerow(scene: Scene) {
  const { meshes } = await ImportMeshAsync(import.meta.env.BASE_URL + 'models/hedgerow.glb', scene)
  const rand = randomStream(7717)
  const spots: Record<string, number[][]> = { shrub: [], fern: [], nettle: [], grass: [] }
  for (const [x, z, r] of [
    [-1.42, -0.45, 1.15],
    [-1.85, 0.56, 1.1],
    [-2.08, 1.6, 1.2],
    [-2.58, 2.77, 1.2],
    [3.82, -0.24, 1],
    [4.4, 0.51, 1.23],
    [4.45, 1.45, 1],
    [3.59, 3.54, 0.87],
    [-2.6, 5.6, 0.89],
    [2.65, 5.28, 0.8],
    [-4.7, 13.7, 0.91],
    [4.2, 17, 0.92],
    [-3.4, 18, 1.1],
    [3.51, 25, 1.24],
    [4.3, 1.79, 1.65],
    [-1.88, -1.23, 1.28],
  ]) {
    spots.shrub.push([x, z, r])
    const dir = Math.sign(x)
    spots.fern.push([x - dir * 0.66, z + 0.38, 0.8 + rand() * 0.84])
    spots.nettle.push([x - dir * 0.58, z - 0.21, 1.68 + rand() * 1.04])
  }
  for (const [x, z] of [
    [-28, 32],
    [-35, 39],
    [-43, 7],
    [-52, 13],
    [-43, 27],
    [-56, 26],
    [-23, 13],
    [-15, 8],
    [-10, 42],
    [-12, 36],
    [6, 42],
    [8, 27],
    [8, 22],
    [7, 10],
    [-5, 11],
  ]) {
    spots.fern.push([x, z, 1.4 + rand() * 0.53])
    spots.shrub.push([x + 0.48, z + 0.7, 0.8 + rand() * 0.52])
  }
  for (let i = 0; i < 292; i++) {
    const z = rand() * 18 - 2,
      side = i % 2 ? 1 : -1
    const x = -1.05 * Math.sin(Math.max(0, Math.min(1, z / 15)) * Math.PI) + side * (1.09 + rand() * 1.5)
    if ((z < 3.42 && x > 0) || Math.abs(z - 8.8) < 1.12) continue
    spots.grass.push([x, z, 0.83 + rand() * 1.37])
    if (i % 13 === 0) spots.fern.push([x + 0.27 * side, z, 1.05 + rand() * 0.53])
  }
  for (const kind of Object.keys(spots)) {
    const variants = meshes.filter((m): m is Mesh => m instanceof Mesh && m.name.startsWith(kind + '_'))
    variants.forEach((m, index) => {
      const mat = m.material as PBRMaterial
      mat.transparencyMode = Material.MATERIAL_ALPHATEST
      mat.alphaCutOff = 0.42
      mat.albedoTexture!.hasAlpha = true
      mat.useAlphaFromAlbedoTexture = true
      mat.backFaceCulling = false
      mat.twoSidedLighting = true
      mat.roughness = 0.81
      mat.emissiveTexture = mat.albedoTexture
      mat.emissiveColor.set(0.19, 0.21, 0.103)
      const base = m.computeWorldMatrix(true).clone()
      m.parent = null
      m.rotationQuaternion = Quaternion.Identity()
      m.scaling.setAll(1)
      m.position.setAll(0)
      m.isPickable = false
      m.receiveShadows = true
      const samples = spots[kind].filter((_, i) => i % variants.length === index)
      const data = new Float32Array(samples.length * 16)
      samples.forEach(([x, z, r], i) => {
        const local = Matrix.Compose(
          new Vector3(r, r, r),
          Quaternion.RotationYawPitchRoll(rand() * tau, 0, 0),
          new Vector3(x, -0.013, z),
        )
        base.multiply(local).copyToArray(data, i * 16)
      })
      m.thinInstanceSetBuffer('matrix', data, 16, true)
    })
  }
}
