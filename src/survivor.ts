import type { PBRMaterial } from '@babylonjs/core/Materials/PBR/pbrMaterial'
import { scan } from './finish'
import { TransformNode } from '@babylonjs/core/Meshes/transformNode'
import { ImportMeshAsync } from '@babylonjs/core/Loading/sceneLoader'
import '@babylonjs/loaders/glTF/2.0/glTFLoader'
import type { Scene } from '@babylonjs/core/scene'

const { sin, cos, PI, max, min } = Math
const tau = PI * 2

export async function createSurvivor(scene: Scene) {
  const { meshes, transformNodes } = await ImportMeshAsync(
    import.meta.env.BASE_URL + 'models/survivor.glb',
    scene,
  )
  // Match the cloth in the viewer and in the world. The UVs follow the
  // skinned geometry, so the weave stays on the cloth as the sleeves bend.
  const fabric = meshes.find((m) => m.material?.name === 'Darned cotton')?.material as PBRMaterial | undefined
  if (fabric) {
    const weave = scan(scene, 'denim_fabric_03', true)
    weave.level = 0.24
    weave.uScale = weave.vScale = 1.7
    fabric.bumpTexture = weave
  }
  const root = new TransformNode('survivor', scene)
  // The artist faces +Y in Blender. Keep the GLB's Z reflection but remove
  // Babylon's extra half-turn so the player looks along the path (+Z).
  meshes[0].parent = root
  meshes[0].rotationQuaternion = null
  meshes[0].rotation.setAll(0)
  const joint = (name: string) => {
    const bone = transformNodes.find((node) => node.name === name)
    if (!bone) throw new Error('Missing survivor joint ' + name)
    bone.rotationQuaternion = null
    return bone
  }
  const pelvis = joint('Hips')
  const chest = joint('Chest')
  const neck = joint('Neck')
  const bag = joint('Handle')
  const pack = meshes.find((m) => m.name === 'Satchel')!
  const carrier = meshes.find((m) => m.name === 'Tomatoes')!
  const grip = meshes.find((m) => m.name === '03 • Hands.R')?.morphTargetManager?.getTargetByName('Grip')
  const blink = meshes.find((m) => m.name === '06 • Freckles')?.morphTargetManager?.getTargetByName('Blink')
  let nextBlink = 3.19
  const limbs = [-1, 1].map((s) => {
    const side = s < 0 ? '.L' : '.R'
    return {
      s,
      shoulder: joint('Arm' + side),
      elbow: joint('Elbow' + side),
      hip: joint('Thigh' + side),
      knee: joint('Shin' + side),
      ankle: joint('Foot' + side),
    }
  })
  let t = 0,
    phase = 0,
    gait = 0,
    running = 0,
    packed: boolean | undefined

  function update(dt: number, speed: number, hasPack: boolean) {
    const blend = 1 - Math.exp(-14 * dt)
    if (grip) {
      const target = hasPack ? 0 : 1
      grip.influence =
        dt === 0 || Math.abs(target - grip.influence) < 0.001
          ? target
          : grip.influence + (target - grip.influence) * blend
    }
    if (hasPack !== packed) {
      pack.setEnabled(hasPack)
      carrier.setEnabled(!hasPack)
      packed = hasPack
    }
    gait += (min(1, speed / 2.5) - gait) * blend
    running += (min(1, max(0, (speed - 3.2) / 2.1)) - running) * blend
    const frequency = 1.27 + 0.54 * gait + 0.43 * running
    t += dt
    if (blink) {
      // Short closing phase followed by a slower opening. Freezing the
      // turntable also holds the facial pose.
      const since = t - nextBlink
      if (since >= 0) {
        const lid = max(0, min(since / 0.069, (0.193 - since) / 0.124))
        blink.influence = lid * lid * (3 - 2 * lid)
        if (since > 0.193) nextBlink = t + 3.57 + 1.24 * sin(t * 2.8)
      }
    }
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
    const height = 0.082 + Math.sqrt(0.806 ** 2 - footZ ** 2)
    pelvis.position.set(0.018 * roll * gait, height, 0)
    chest.position.y = 0.048 + 0.004 * breath
    chest.rotation.set(
      -0.025 - 0.074 * gait - 0.115 * running,
      0.152 * swing * gait - 0.105 * (1 - gait),
      0.035 * roll * gait + 0.011 * breath,
    )
    neck.rotation.set(
      0.03 + 0.045 * gait + 0.065 * running + 0.016 * breath,
      -0.103 * swing * gait - (0.39 + 0.16 * sin(t * 0.71)) * (1 - gait),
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
      const z = reach * stride * gait - s * 0.056 * (1 - gait)
      const lift = 4 * q * gait * (0.111 + running * 0.117) * (1 + 0.23 * cos(air * PI))
      const tilt = (0.56 + 0.21 * running) * sin(air * tau) * gait
      const down = height - 0.082 - lift
      const d = min(0.8099, Math.hypot(z, down))
      const bend = Math.acos((d * d + 0.41 * 0.41 - 0.4 * 0.4) / (0.82 * d))
      // Law of cosines places the knee between the hip and foot target.
      hip.rotation.x = Math.atan2(z, down) + bend
      hip.rotation.z = s * 0.029 * (1 - gait)
      knee.rotation.x = -Math.acos((d * d - 0.41 * 0.41 - 0.4 * 0.4) / 0.328)
      ankle.rotation.x = -tilt - hip.rotation.x - knee.rotation.x
      ankle.rotation.y = -s * 0.105 - (1 - gait) * (s > 0 ? 0.269 : 0.028)
      const carrying = s > 0 && !hasPack
      const armDrive = s * swing * gait
      shoulder.rotation.x =
        -0.114 - armDrive * (carrying ? 0.205 : 0.397) - running * (carrying ? 0.06 : 0.334)
      shoulder.rotation.z = s * (0.092 + 0.021 * breath + 0.048 * gait + (carrying ? 0.092 : 0))
      elbow.rotation.x = 0.19 + (carrying ? 0.078 : 0.67) * running - armDrive * 0.084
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
