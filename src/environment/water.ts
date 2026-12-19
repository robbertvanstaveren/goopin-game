import { MirrorTexture } from '@babylonjs/core/Materials/Textures/mirrorTexture'
import { Plane } from '@babylonjs/core/Maths/math.plane'
import type { Scene } from '@babylonjs/core/scene'
import type { UniformBuffer } from '@babylonjs/core/Materials/uniformBuffer'
import type { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { scan, SurfacePlugin } from '../finish'
import { Batch, type Vec, tau, randomStream } from './geometry'

class Ripple extends SurfacePlugin {
  private gravel
  constructor(mat: StandardMaterial) {
    super(mat, 'Ripple', 213, {}, true, true)
    this.gravel = scan(mat.getScene(), 'brown_mud_02')
  }
  override getSamplers(samplers: string[]) {
    samplers.push('shore')
  }
  override getUniforms() {
    return { ubo: [{ name: 'rainTime', size: 1, type: 'float' }], fragment: 'uniform float rainTime;' }
  }
  override bindForSubMesh(buf: UniformBuffer) {
    buf.setTexture('shore', this.gravel)
    buf.updateFloat('rainTime', performance.now() * 0.001)
  }
  override getCustomCode(stage: string) {
    if (stage !== 'fragment') return null
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: 'uniform sampler2D shore;',
      CUSTOM_FRAGMENT_BEFORE_FOG: `
      #ifdef REFLECTIONMAP_PROJECTION
      vec2 p = vPositionW.xz;
      float breeze=sin(22.*p.y+4.*sin(4.5*p.x+rainTime)+rainTime*2.7)
                +.61*sin(37.*p.x+54.*p.y-rainTime*3.1)
                +.28*sin(82.*p.y+31.*p.x+rainTime*1.6);
      float canal=step(9.,p.x);
      vec3 grit=texture2D(shore,p*.76).rgb;
      float wet=canal>.5?1.:smoothstep(.48,.69,vColor.r-.43*grit.r);
      if(wet<.04)discard;
      float ripple=breeze*mix(.0022,.005,canal)+.021*(grit.r-.32);
      vec3 ref=texture2D(reflection2DSampler,coords+vec2(ripple*.25,ripple)).rgb;
      float strength=.28+.64*pow(1.-abs(viewDirectionW.y),2.6);
      color.rgb=mix(grit*.74,mix(mix(vec3(.18,.137,.094),vec3(.118,.23,.21),canal),ref,strength),wet);
      #endif`,
    }
  }
}

export function rainwater(scene: Scene) {
  const b = new Batch(),
    rand = randomStream(4175)
  const mirror = new MirrorTexture('Canal and rain reflection', 512, scene, false)
  mirror.mirrorPlane = new Plane(0, -1, 0, 0.005)
  mirror.renderList = scene.meshes.filter(
    (m) =>
      !!m.skeleton ||
      /^(sky|world:(trees|woodland|greenhouse|vehicles|panes|masonry|distant|structures|leaves|canopy|brambles)|roof|tarp|crate|glass)$/.test(
        m.name,
      ),
  )
  b.quad([9, -0.122, -40], [9, -0.122, 69], [17, -0.122, 69], [17, -0.122, -40], 0x384335)
  for (const [x, z, r, d] of [
    [0.88, 0.18, 0.36, 0.71],
    [0.52, 1.26, 0.205, 0.48],
    [-0.39, 2.38, 0.22, 0.33],
    [0.13, 4.14, 0.59, 1.27],
    [-0.7, 5.33, 0.16, 0.29],
    [-1.69, 9.4, 0.31, 0.38],
    [0.6, 15.4, 0.67, 0.91],
    [-12, 8.4, 0.67, 0.42],
    [-21, 9, 0.54, 0.27],
    [-37, 9.3, 0.73, 0.41],
    [-50, 7, 1.3, 0.76],
    [-30, 36, 0.52, 0.33],
    [-46, 22.4, 0.78, 0.4],
    [5.2, 31, 0.38, 0.9],
  ]) {
    const center: Vec = [x, 0.012, z]
    const ring: Vec[] = []
    for (let i = 0; i < 76; i++) {
      const a = (i / 76) * tau
      const size = 0.84 + rand() * 0.16 + 0.17 * Math.sin(a * 3 + z) + 0.08 * Math.sin(a * 9 - x)
      ring.push([x + r * size * Math.cos(a), 0.008, z + d * size * Math.sin(a)])
    }
    for (let i = 0; i < ring.length; i++) b.leaf(ring[(i + 1) % ring.length], ring[i], center, 0xff3626)
  }
  const m = b.finish(scene, 'rain')
  m.reflectionTexture = mirror
  new Ripple(m)
}
