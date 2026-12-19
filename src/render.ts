import { rainwater } from './environment/water'
import { hedgerow } from './environment/hedgerow'
import { Engine } from '@babylonjs/core/Engines/engine'
import { Scene } from '@babylonjs/core/scene'
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color'
import { Vector3 } from '@babylonjs/core/Maths/math.vector'
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera'
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight'
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight'
import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator'
import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent'
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { Terrain } from './motion'
import { contact } from './contact'
import { FxaaPostProcess } from '@babylonjs/core/PostProcesses/fxaaPostProcess'
import { SSAO2RenderingPipeline } from '@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/ssao2RenderingPipeline'
import { Texture } from '@babylonjs/core/Materials/Textures/texture'
import { weather, panorama } from './finish'
import { litter } from './surfaces'
import { props } from './props'
import { buildWorld } from './world'
import { createSurvivor } from './survivor'
import type { Game } from './state'

function sky(scene: Scene) {
  scene.clearColor = new Color4(0.7, 0.82, 0.87, 1)
  scene.fogMode = Scene.FOGMODE_LINEAR
  scene.fogStart = 8
  scene.fogEnd = 99
  scene.fogColor = new Color3(0.74, 0.81, 0.88)
  const dome = CreateSphere('sky', { diameter: 220, segments: 24, sideOrientation: 1 }, scene)
  const m = new StandardMaterial('clouds', scene)
  const skyTexture = new Texture(panorama, scene)
  skyTexture.vScale = -1
  skyTexture.vOffset = 1.054
  m.emissiveTexture = skyTexture
  m.emissiveColor.set(0.045, 0.052, 0.054)
  dome.rotation.y = 0.62
  dome.material = m
  m.disableLighting = true
  dome.infiniteDistance = true
  dome.applyFog = false
  dome.isPickable = false
}

export async function renderer(canvas: HTMLCanvasElement, g: Game) {
  const engine = new Engine(canvas, true, { stencil: true, preserveDrawingBuffer: false }, false)
  function resize() {
    engine.setHardwareScalingLevel(
      Math.max(1 / devicePixelRatio, 0.95, Math.sqrt((innerWidth * innerHeight) / 2073600)),
    )
    engine.resize()
  }
  resize()
  window.addEventListener('resize', resize)
  const scene = new Scene(engine)
  scene.skipPointerMovePicking = true
  const camera = new FreeCamera('Over shoulder', new Vector3(0, 2, -3), scene)
  camera.minZ = 0.045
  camera.maxZ = 145
  camera.fov = 0.772
  camera.inputs.clear()
  const hemi = new HemisphericLight('Cloud light', new Vector3(0.1, 1, 0.1), scene)
  hemi.intensity = 0.685
  hemi.diffuse = new Color3(0.83, 0.92, 1)
  hemi.groundColor = new Color3(0.61, 0.57, 0.49)
  const sun = new DirectionalLight('Morning', new Vector3(1.05, -0.86, 1.44).normalize(), scene)
  sun.intensity = 5.42
  sun.diffuse = new Color3(1, 0.795, 0.488)
  sun.shadowMinZ = 2
  sun.shadowMaxZ = 75
  sun.shadowFrustumSize = 32
  // Follow the player in light space, one shadow texel at a time to keep edges stable.
  const resolution = 2048
  const texel = sun.shadowFrustumSize / resolution
  const right = Vector3.Cross(Vector3.Up(), sun.direction).normalize()
  const upLight = Vector3.Cross(sun.direction, right).normalize()
  const snap = (v: number) => Math.round(v / texel) * texel - v
  const shadows = new ShadowGenerator(resolution, sun)
  shadows.usePercentageCloserFiltering = true
  shadows.filteringQuality = ShadowGenerator.QUALITY_MEDIUM
  shadows.bias = 0.00015
  shadows.normalBias = 0.01
  shadows.darkness = 0
  const terrain = new Terrain()
  buildWorld(scene, terrain.solid)
  litter(scene)
  for (const m of scene.meshes) {
    m.receiveShadows = true
    if (/^world:(structures|vehicles|masonry|trees|greenhouse|brambles|canopy)/.test(m.name))
      shadows.addShadowCaster(m, false)
  }
  const boundary = scene.meshes.length
  const refresh = props(scene, terrain)
  weather(scene)
  const [hero] = await Promise.all([createSurvivor(scene), hedgerow(scene)])
  // Soft skylight skimming across the folds when the willow blocks the sun.
  const bounce = new DirectionalLight('Canal reflection', new Vector3(1, -0.35, 0.38).normalize(), scene)
  bounce.diffuse = new Color3(1, 0.88, 0.75)
  bounce.intensity = 0.58
  bounce.includedOnlyMeshes = hero.root.getChildMeshes()
  const rim = new DirectionalLight('Sun through the willow', new Vector3(1, -0.17, -0.68).normalize(), scene)
  rim.diffuse = new Color3(1, 0.75, 0.49)
  rim.intensity = 3.89
  rim.includedOnlyMeshes = hero.root.getChildMeshes()
  for (const m of scene.meshes.slice(boundary)) {
    m.receiveShadows = true
    shadows.addShadowCaster(m, false)
  }
  scene.imageProcessingConfiguration.contrast = 1.22
  scene.imageProcessingConfiguration.exposure = 1.29
  sky(scene)
  rainwater(scene)
  if (SSAO2RenderingPipeline.IsSupported) {
    const ao = new SSAO2RenderingPipeline('Contact shade', scene, { ssaoRatio: 0.5, blurRatio: 1 }, [camera])
    ao.samples = 10
    ao.radius = 0.32
    ao.totalStrength = 0.57
    ao.maxZ = 34
    ao.expensiveBlur = false
  }
  new FxaaPostProcess('Smooth edges', 1, camera)
  refresh(g)
  const feet = contact(scene)
  let arm = 1
  const forward = new Vector3()
  function frame(dt: number, speed: number, facing: number) {
    const p = g.player
    hero.root.position.set(p.x, 0, p.z)
    sun.position.copyFrom(hero.root.position)
    sun.direction.scaleAndAddToRef(-39, sun.position)
    right.scaleAndAddToRef(snap(Vector3.Dot(right, sun.position)), sun.position)
    upLight.scaleAndAddToRef(snap(Vector3.Dot(upLight, sun.position)), sun.position)
    feet.position.copyFrom(hero.root.position)
    const delta = facing - hero.root.rotation.y
    hero.root.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-dt * 16))
    hero.update(dt, speed, g.packed)
    const sin = Math.sin(g.yaw),
      cos = Math.cos(g.yaw)
    const back = 2.72 * Math.cos(g.pitch)
    const shoulder = Math.min(0.78, engine.getAspectRatio(camera) * 0.45)
    const end = { x: p.x - back * sin + cos * shoulder, z: p.z - back * cos - sin * shoulder }
    const h = 0.944,
      up = Math.max(0.24, h + 2.72 * Math.sin(g.pitch))
    const allowed = terrain.fraction(p, h, end, up, 0.12)
    arm = Math.min(allowed, arm + dt * 2.7)
    camera.position.set(p.x + (end.x - p.x) * arm, h + (up - h) * arm, p.z + (end.z - p.z) * arm)
    forward.set(sin * Math.cos(g.pitch), -Math.sin(g.pitch), cos * Math.cos(g.pitch))
    camera.setTarget(camera.position.add(forward))
    hero.root.setEnabled(arm > 0.42)
    scene.render()
  }
  return { frame, terrain, refresh, scene, engine }
}
