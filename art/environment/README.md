# Environment assets

The game serves these files from `public`. No asset API calls or credentials are needed to play. The source assets are available under [CC0 from Poly Haven](https://polyhaven.com/license). Source identifiers match the file names.

| Use | Source |
| --- | --- |
| Willow, branches and roots | [Bark Willow 02](https://polyhaven.com/a/bark_willow_02) |
| Track and puddle margins | [Brown Mud 02](https://polyhaven.com/a/brown_mud_02) |
| Verge and foliage detail | [Leafy Grass](https://polyhaven.com/a/leafy_grass) |
| Clothing, bedding and tarp | [Denim Fabric 03](https://polyhaven.com/a/denim_fabric_03) |
| Greenhouse and vehicle bodywork | [Green Metal Rust](https://polyhaven.com/a/green_metal_rust) |
| Timber and camp furniture | [Old Planks 02](https://polyhaven.com/a/old_planks_02) |
| Canal terraces and workshop | [Factory Brick](https://polyhaven.com/a/factory_brick) |
| Background and window reflections | [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) |
| Instanced vegetation | [Fern 02](https://polyhaven.com/a/fern_02), [Shrub 02](https://polyhaven.com/a/shrub_02), [Grass Medium 01](https://polyhaven.com/a/grass_medium_01), [Nettle Plant](https://polyhaven.com/a/nettle_plant) |

The seven surface sets in `public/scans` use the 1K diffuse and DirectX normal JPEGs. The panorama is an equirectangular JPEG. See [finish.ts](../../src/finish.ts) for the material assignments and [water.ts](../../src/environment/water.ts) for the shared 512-pixel planar reflection. The canal sits slightly below the puddles, so its reflection uses an approximate plane.

## Rebuilding the plants

The checked-in [hedgerow.glb](../../public/models/hedgerow.glb) contains ten variants with embedded PNG cutouts. To rebuild with Blender 5.3.1, place four files per plant in the ignored `output/flora/` directory, using the source identifier in place of `ID`. The file list for each asset is available at `https://api.polyhaven.com/files/ID`.

- `ID_1k.gltf` and the accompanying `ID.bin` from the 1K glTF download
- `ID_diff_1k.jpg` and `ID_alpha_1k.jpg` from the 1K texture downloads

Run from the repository root. This replaces the game foliage model.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 --python art/environment/flora.py
npm test
```

[flora.py](flora.py) selects variants by source node index, combines colour and opacity and packs cutout textures at 512 or 768 pixels. Keep the four plant name prefixes intact. [hedgerow.ts](../../src/environment/hedgerow.ts) uses them to group the instances. The berry canes, flowers, grass strips and willow are generated separately in the game.
