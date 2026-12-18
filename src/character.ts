import '@fontsource/barlow/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import './character.css'
import { Engine } from '@babylonjs/core/Engines/engine'
import { Scene } from '@babylonjs/core/scene'
import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera'
import { Vector3 } from '@babylonjs/core/Maths/math.vector'
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color'
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight'
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight'
import { CreateGround } from '@babylonjs/core/Meshes/Builders/groundBuilder'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture'
import { createSurvivor } from './survivor'

async function studio() {
  const canvas = document.querySelector('canvas')!
  const engine = new Engine(canvas, true, { alpha: true }, true)
  const scene = new Scene(engine)
  scene.clearColor = new Color4(0, 0, 0, 0)
  const camera = new ArcRotateCamera('Turntable', -1.28, 1.43, 4, new Vector3(0, 0.9, 0), scene)
  camera.minZ = 0.02
  camera.fov = 0.54
  camera.lowerRadiusLimit = 0.68
  camera.upperRadiusLimit = 7
  camera.angularSensibilityX = 2650
  camera.angularSensibilityY = 2650
  camera.wheelDeltaPercentage = 0.055
  camera.panningSensibility = 750
  camera.attachControl(canvas, true)
  const reset = () => {
    camera.setTarget(new Vector3(0, 0.9, 0))
    camera.alpha = -1.28
    camera.beta = 1.43
    camera.radius = innerWidth < 900 ? 4.9 : 4
  }
  reset()
  document.getElementById('reset')!.onclick = reset
  document.getElementById('portrait')!.onclick = () => {
    camera.setTarget(new Vector3(0, 1.59, 0.02))
    camera.alpha = 0.64
    camera.beta = 1.52
    camera.radius = innerWidth < 900 ? 1.15 : 0.93
  }
  const ambient = new HemisphericLight('Overcast', Vector3.Up(), scene)
  ambient.intensity = 0.44
  ambient.groundColor = new Color3(0.48, 0.4, 0.32)
  const key = new DirectionalLight('Window', new Vector3(1, -0.57, 0.35).normalize(), scene)
  key.intensity = 4.3
  key.diffuse = new Color3(1, 0.92, 0.81)
  const rim = new DirectionalLight('Sun', new Vector3(-0.69, -0.38, -0.88).normalize(), scene)
  rim.diffuse = new Color3(1, 0.82, 0.59)
  rim.intensity = 1.95
  const floor = CreateGround('Contact', { width: 1.42, height: 0.99 }, scene)
  const ink = new StandardMaterial('Shade', scene)
  ink.disableLighting = true
  const tex = new DynamicTexture('Falloff', 256, scene, false)
  const ctx = tex.getContext()
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 126)
  gradient.addColorStop(0, '#000c')
  gradient.addColorStop(0.42, '#0006')
  gradient.addColorStop(1, '#0000')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 256, 256)
  tex.update()
  ink.opacityTexture = tex
  floor.material = ink
  const hero = await createSurvivor(scene)
  let speed = 0,
    packed = false
  const modes = document.querySelectorAll<HTMLButtonElement>('[data-speed]')
  modes.forEach(
    (b) =>
      (b.onclick = () => {
        speed = Number(b.dataset.speed)
        modes.forEach((other) => other.setAttribute('aria-pressed', String(b === other)))
      }),
  )
  const bag = document.getElementById('bag')!
  bag.onclick = () => {
    packed = !packed
    bag.textContent = packed ? 'Try carrier' : 'Try backpack'
  }
  addEventListener('resize', () => engine.resize())
  engine.runRenderLoop(() => {
    hero.update(Math.min(0.05, engine.getDeltaTime() / 1000), speed, packed)
    scene.render()
  })
  await scene.whenReadyAsync()
  document.getElementById('loading')!.hidden = true
}
studio().catch((e) => {
  console.error(e)
  document.getElementById('loading')!.textContent = 'Could not load the character. Check WebGL and reload.'
})
