import { Texture } from '@babylonjs/core/Materials/Textures/texture'
import { MaterialPluginBase } from '@babylonjs/core/Materials/materialPluginBase'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import type { UniformBuffer } from '@babylonjs/core/Materials/uniformBuffer'
import type { Scene } from '@babylonjs/core/scene'
import { Color3 } from '@babylonjs/core/Maths/math.color'

export const panorama = import.meta.env.BASE_URL + 'scans/kloofendal_48d_partly_cloudy_puresky.jpg'
export function scan(scene: Scene, id: string, normal = false) {
  const t = new Texture(
    import.meta.env.BASE_URL + 'scans/' + id + (normal ? '_nor_dx' : '_diff') + '_1k.jpg',
    scene,
  )
  t.anisotropicFilteringLevel = 8
  t.gammaSpace = !normal
  return t
}

// Babylon keys compiled shaders by plugin class. Each surface injects a
// different shader, sometimes with a different set of texture samplers.
// Use explicit names so minifying production code cannot merge those keys.
export abstract class SurfacePlugin extends MaterialPluginBase {
  override getClassName() {
    return 'Goopin' + this.name
  }
}

// Blend the track into the verge per fragment. Use the same lighting, fog
// and shadow passes as all other StandardMaterials in the scene.
class Roadside extends SurfacePlugin {
  private grass: Texture
  private detail: Texture
  constructor(mat: StandardMaterial, scene: Scene) {
    super(mat, 'Roadside', 210, {}, true, true)
    this.grass = scan(scene, 'leafy_grass')
    this.detail = scan(scene, 'leafy_grass', true)
  }
  override getSamplers(names: string[]) {
    names.push('grassColor', 'grassNormal')
  }
  override bindForSubMesh(buffer: UniformBuffer) {
    buffer.setTexture('grassColor', this.grass)
    buffer.setTexture('grassNormal', this.detail)
  }
  override getCustomCode(stage: string) {
    if (stage !== 'fragment') return null
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: `
      uniform sampler2D grassColor;
      uniform sampler2D grassNormal;`,
      CUSTOM_FRAGMENT_UPDATE_DIFFUSE: `
      vec2 p=vPositionW.xz;
      vec2 turf=mat2(.8,-.6,.6,.8)*p*.42;
      vec3 grass=texture2D(grassColor,turf).rgb;
      float verge=smoothstep(.03,.85,vColor.g*1.25+grass.g*.84-.37);
      vec3 soil=baseColor.rgb/max(vColor.rgb,vec3(.001));
      vec3 sod=grass*vec3(.81,.96,.58);
      baseColor.rgb=mix(soil*vec3(.97,.92,.91),sod,verge)*vColor.r;
      vec3 n=texture2D(grassNormal,turf).rgb*2.-1.;
      normalW=normalize(mix(normalW,vec3(n.x*.5,n.z,n.y*.5),verge));`,
    }
  }
}

// Retain the painted colours, sampling only weave contrast from the denim scan.
class Cotton extends SurfacePlugin {
  constructor(mat: StandardMaterial) {
    super(mat, 'Weave', 212, {}, true, true)
  }
  override getCustomCode(stage: string) {
    if (stage !== 'fragment') return null
    return {
      CUSTOM_FRAGMENT_UPDATE_DIFFUSE: `
      float weft=dot(baseColor.rgb/max(vColor.rgb,vec3(.001)), vec3(.24,.56,.2));
      baseColor.rgb=vColor.rgb*clamp(weft,.63,1.35);`,
    }
  }
}

// StandardMaterial clips the diffuse term at white. Reuse the directional
// energy above that threshold to light thin tissue from the other side.
// Shadowed pixels only receive the cooler sky contribution.
const transmission = `
  float lightThroughLeaf = smoothstep(.71, 2.64, diffuseBase.r);
  float tissue = smoothstep(.0,.054,vColor.g-vColor.r+.025);
  float glow = lightThroughLeaf * tissue;
  color.rgb *= mix(vec3(.91,.97,.99),vec3(1.31,1.14,.86),glow);
  color.rgb += vec3(.103,.078,.023)*glow*clamp(baseColor.g*2.,.0,1.);`

class Breeze extends SurfacePlugin {
  constructor(mat: StandardMaterial) {
    super(mat, 'Breeze', 217, {}, true, true)
  }
  override getUniforms() {
    return { ubo: [{ name: 'leafSeconds', size: 1, type: 'float' }], vertex: 'uniform float leafSeconds;' }
  }
  override bindForSubMesh(buf: UniformBuffer) {
    buf.updateFloat('leafSeconds', performance.now() * 0.001)
  }
  override getCustomCode(stage: string): Record<string, string> | null {
    if (stage === 'vertex')
      return {
        CUSTOM_VERTEX_UPDATE_POSITION: `
      #ifdef UV1
      // The four atlas tiles run in opposite directions on hanging twigs
      // and growing shoots. Pin their attachment ends in the same gust.
      float hanging = (1.-step(.5,uv.x))*(1.-step(.5,uv.y));
      float tip = mix(fract(uv.y*2.),1.-uv.y*2.,hanging);
      float breeze = sin(leafSeconds*1.35+position.x*1.4+position.z*.46)
                    +.34*sin(leafSeconds*2.7+position.z*2.1-position.y);
      float drift = breeze*tip*tip*mix(.009,.051,hanging)*smoothstep(.0,.35,position.y);
      positionUpdated.xz += vec2(drift,.46*drift);
      #endif`,
      }
    if (stage === 'fragment') return { CUSTOM_FRAGMENT_BEFORE_FOG: transmission }
    return null
  }
}

// The berry canes are real geometry. Preserve the berries' vertex paint
// and use the grass scan for fine-scale colour variation in the leaf tissue.
class Thicket extends SurfacePlugin {
  constructor(mat: StandardMaterial) {
    super(mat, 'Thicket', 214, {}, true, true)
  }
  override getCustomCode(stage: string) {
    if (stage !== 'fragment') return null
    return {
      CUSTOM_FRAGMENT_UPDATE_DIFFUSE: `
      #ifdef DIFFUSE
      vec2 local = vDiffuseUV;
      vec2 bed = vPositionW.xz + vPositionW.y*vec2(.41,.8);
      float grain = texture2D(diffuseSampler,bed*.94).g;
      float fleck = clamp(.54+grain*1.35,.67,1.29);
      float side = abs(local.y);
      float axis = local.x-.19*side+.04*side*side;
      float rib = abs(fract(7.5*axis+.27*local.y)-.5);
      float width = fwidth(axis)*7.5;
      float pin = (1.-smoothstep(.0,.049+width,rib))*(1.-smoothstep(.03,.46,width));
      float spine = 1.-smoothstep(.0,.043+fwidth(local.y),side);
      float vein = max(pin*.41,spine)*(1.-local.x*.6);
      float edge = smoothstep(.89,.99,side);
      vec3 pigment=vColor.rgb*vec3(.69,.84,1.07)*fleck*(1.-.17*side);
      pigment+=vec3(.23,.193,.067)*vein + vec3(.07,.059,.014)*edge;
      baseColor.rgb=mix(vColor.rgb,pigment,step(0.,local.x));
      #endif`,
      CUSTOM_FRAGMENT_BEFORE_FOG: transmission,
    }
  }
}

// A second bark projection avoids stretching the knots and broken boughs.
// Moss prefers upward-facing surfaces on the damp side of the tree.
class Willow extends SurfacePlugin {
  constructor(mat: StandardMaterial) {
    super(mat, 'Willow', 211, {}, true, true)
  }
  override getCustomCode(stage: string) {
    if (stage !== 'fragment') return null
    return {
      CUSTOM_FRAGMENT_UPDATE_DIFFUSE: `
    #ifdef DIFFUSE
      vec3 point=vPositionW;
      vec3 side=texture2D(diffuseSampler,vec2(point.z*.64,point.y*.57+point.x*.12)).rgb;
      vec3 top=texture2D(diffuseSampler,point.zx*.58).rgb;
      vec3 w=pow(abs(normalize(vNormalW)),vec3(3.));
      w/=max(.01,w.x+w.y+w.z);
      vec3 roughBark=baseColor.rgb*w.z+(side*w.x+top*w.y)*vColor.rgb*vDiffuseInfos.y;
      float growth=sin(point.z*5.+point.x*4.)*.4+sin(point.x*16.+point.y*7.)*.2;
      growth+=dot(top,vec3(.43,.92,.16))+normalW.y*.53;
      baseColor.rgb=roughBark*mix(vec3(1.),vec3(.77,1.36,.41),smoothstep(.97,1.46,growth));
    #endif`,
      CUSTOM_FRAGMENT_BEFORE_FOG: `
      float sunlit = smoothstep(.71,2.4,diffuseBase.r);
      color.rgb *= mix(vec3(.85,.91,.94),vec3(1.24,1.18,.88),sunlit);`,
    }
  }
}

// Sample the same sky as the dome on the sealed windows. The separate
// transparent glasshouse still lets players see all the way to the bench.
class Glazing extends SurfacePlugin {
  private sky: Texture
  constructor(mat: StandardMaterial, scene: Scene) {
    super(mat, 'Glazing', 215, {}, true, true)
    this.sky = new Texture(panorama, scene)
  }
  override getSamplers(names: string[]) {
    names.push('windowSky')
  }
  override bindForSubMesh(buf: UniformBuffer) {
    buf.setTexture('windowSky', this.sky)
  }
  override getCustomCode(stage: string) {
    if (stage !== 'fragment') return null
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: 'uniform sampler2D windowSky;',
      CUSTOM_FRAGMENT_BEFORE_FOG: `
      vec3 r=reflect(-viewDirectionW,normalW);
      vec2 uv=vec2(.5+atan(r.z,r.x)*.159155+.099,.47+asin(clamp(r.y,-1.,1.))*.31831);
      vec3 sky=texture2D(windowSky,uv).rgb;
      float grime=texture2D(diffuseSampler, vDiffuseUV).r;
      float fresnel=pow(1.-clamp(abs(dot(normalW,viewDirectionW)),0.,1.),3.);
      float horizon=smoothstep(-.24,.23,r.y+.014*sin(36.*r.x+20.*r.z));
      color.rgb=vColor.rgb*(.54+grime*.36)+sky*(.16+.32*fresnel)*horizon;
      `,
    }
  }
}

class Paintwork extends SurfacePlugin {
  constructor(mat: StandardMaterial) {
    super(mat, 'Paintwork', 216, {}, true, true)
  }
  override getCustomCode(stage: string) {
    if (stage !== 'fragment') return null
    return {
      CUSTOM_FRAGMENT_UPDATE_DIFFUSE: `
      vec3 metal=baseColor.rgb/max(vColor.rgb,vec3(.001));
      float relief=dot(metal,vec3(.31,.52,.17));
      float chipped=smoothstep(.22,.62,metal.r-metal.g);
      baseColor.rgb=mix(vColor.rgb*clamp(relief,.46,1.3),vec3(.39,.21,.115),chipped*.83);
      `,
    }
  }
}

export function weather(scene: Scene) {
  function finish(id: string, level: number, roughness: number) {
    const material = new StandardMaterial(id, scene)
    material.backFaceCulling = false
    material.diffuseTexture = scan(scene, id)
    material.diffuseTexture.level = level
    material.bumpTexture = scan(scene, id, true)
    material.bumpTexture.level = roughness
    material.specularColor = new Color3(0.038, 0.037, 0.032)
    material.specularPower = 24
    return material
  }
  const foliage = scene.getMeshByName('world:canopy')?.material
  if (foliage instanceof StandardMaterial) new Breeze(foliage)
  const mud = finish('brown_mud_02', 1.39, 0.53)
  new Roadside(mud, scene)
  const thicket = new StandardMaterial('Ground elder and brambles', scene)
  thicket.backFaceCulling = false
  thicket.diffuseTexture = scan(scene, 'leafy_grass')
  thicket.emissiveColor.set(0.064, 0.054, 0.03)
  thicket.specularColor.set(0.12, 0.12, 0.064)
  new Thicket(thicket)
  const bark = finish('bark_willow_02', 2.44, 0.86)
  new Willow(bark)
  const wood = finish('old_planks_02', 2.52, 0.48)
  const bricks = finish('factory_brick', 2.26, 0.62)
  const paint = finish('green_metal_rust', 3.88, 0.37)
  new Paintwork(paint)
  const glazing = new StandardMaterial('Dusty window', scene)
  glazing.diffuseTexture = scan(scene, 'brown_mud_02')
  glazing.backFaceCulling = false
  new Glazing(glazing, scene)
  const rust = finish('green_metal_rust', 3.3, 0.49)
  const cloth = finish('denim_fabric_03', 3.35, 0.38)
  new Cotton(cloth)
  cloth.backFaceCulling = true
  const surfaces: Record<string, StandardMaterial> = {
    'world:ground': mud,
    'world:trees': bark,
    'world:woodland': bark,
    'world:masonry': bricks,
    'world:panes': glazing,
    'world:vehicles': paint,
    'world:greenhouse': rust,
    'world:brambles': thicket,
    'world:structures': wood,
    'world:distant': wood,
    crate: wood,
    cardboard: cloth,
    'folded plaid': cloth,
    roof: cloth,
    tarp: cloth,
    bundle: cloth,
    pack: cloth,
  }
  for (const mesh of scene.meshes) {
    const type = mesh.name
    const surface = type.startsWith('world:camp-') ? wood : surfaces[type]
    if (!surface) continue
    const ground = surface === mud,
      tree = surface === bark,
      board = surface === wood
    const vehicle = surface === paint,
      masonry = surface === bricks,
      panes = surface === glazing
    const metal = surface === rust || vehicle,
      shrub = surface === thicket,
      woven = surface === cloth
    if (shrub) {
      mesh.material = thicket
      continue
    }
    const normals = mesh.getVerticesData('normal')!
    const pos = mesh.getVerticesData('position')!
    const uv = new Float32Array((pos.length * 2) / 3)
    const scale = tree ? 1.46 : metal ? 2.05 : woven ? 0.47 : type === 'crate' ? 0.96 : 2.86
    for (let i = 0, j = 0; i < pos.length; i += 3, j += 2) {
      const x = pos[i],
        y = pos[i + 1],
        z = pos[i + 2]
      if (ground) {
        uv[j] = x * 0.31 + 0.06 * Math.sin(z * 1.45)
        uv[j + 1] = z * 0.31 + 0.046 * Math.cos(x * 1.7)
      } else if (masonry || board || vehicle || panes) {
        // Axis-aligned mortar courses and timber grain across adjoining faces.
        const nx = Math.abs(normals[i]),
          ny = Math.abs(normals[i + 1]),
          nz = Math.abs(normals[i + 2])
        const span = masonry ? 1.68 : scale
        uv[j] = (nx > nz && nx > ny ? z : x) / span
        uv[j + 1] = (ny > nx && ny > nz ? z : y) / span
      } else if (tree) {
        uv[j] = (x + z * 0.74) / scale
        uv[j + 1] = (y + 0.26 * z) / scale
      } else {
        uv[j] = (y + 0.87 * z + 0.08 * x) / scale
        uv[j + 1] = (x + 0.63 * z - 0.09 * y) / scale
      }
    }
    mesh.setVerticesData('uv', uv)
    mesh.material = surface
  }
}
