# GOOPIN’ · The Outskirts

A desktop-browser prototype of the walk from the willow to the greenhouse. The survivor is a rigged Blender model. Babylon.js builds the surrounding world. The reference paintings live in `concept-art`.

## Start locally

Use Node and npm. The first build was tested with Node 26.7.0. On a fresh checkout, run `npm ci`. Start the game with `npm run dev` and open [the local game](http://127.0.0.1:5173/). Keep the server running while you play.

Click the scene once, then move the mouse freely. In browsers without pointer capture, move toward the left or right edge to keep turning. Esc opens the pause menu and mouse sensitivity slider.

| Action | Controls |
|---|---|
| Move and sprint | WASD and Shift |
| Look | Mouse |
| Pick up, build or display | E when the prompt appears |
| Remember the goose | F near the goose |
| Open or close your bag | Tab |
| Pack | Select an item and click a destination, or drag. Use R to rotate and X to drop a selected item. Right-click cancels a preview. Arrows and Enter also work. |
| Open or close the crate | C beside it |
| Track home | H |
| Performance overlay | P |
| Pause, toggle sound or restart | Esc or the pause button. New game asks twice. |

**First outing.** Look for the orange sheet on the fence. Search the potting bench for the cord and decide what to leave behind. Bring both roof materials to the sleeping spot and press E. Keep an eye out for a bigger bag on the canal side of the greenhouse. A chipped porcelain goose looks good on the crate.

One IndexedDB save lives in the current browser profile and origin. Closing the game keeps the save. Clearing site data removes it. Use a single tab for play. A second tab with an older save will show a reload warning if it tries to overwrite newer progress.

## Character

Open [the survivor preview](http://127.0.0.1:5173/character/) to rotate, zoom, switch bags and try idle, walk and run. Select **Close-up** for the head study or **Hands** to inspect the grip. **Freeze pose** holds a stride while you rotate the view. **Reset view** returns to the full character. It uses the game model and pose code without accessing your save.

The editable source is [survivor-v3.blend](art/survivor/survivor-v3.blend). The game loads [survivor.glb](public/models/survivor.glb) directly. Blender is only needed to edit or regenerate the art.

The first model uses Day One v02 for the outfit and Day Eight for the backpack. The front of the face is an interpretation. The Blender file contains 15 meshes on one 14-joint armature. Use the Outliner to show the hidden Willow rig or Satchel. For material preview use the packed texture and Dye vertex colors. The rest pose in Blender differs from the game because `src/survivor.ts` drives the joints at runtime.

To edit by hand, save a separate copy of the blend file. Export all objects, including both bags, as glTF Binary with skinning, active vertex colors and Y up. Keep the joint names, Tomatoes and Satchel unchanged. Replace the GLB and run the tests. Check both bags and the sleeves, waist and shoes through a full stride.

To reproduce the current model, run [tailor.py](art/survivor/tailor.py) on the preserved [v2 model](art/survivor/survivor-v2.blend). This script sculpts the hair and clothing, rebuilds both hands, adds the Grip shape key to the right hand and refines the shoes. **It overwrites survivor-v3.blend and the game GLB**. Make copies before hand editing. Export shape keys when exporting by hand.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup art/survivor/survivor-v2.blend --python-exit-code 1 --python art/survivor/tailor.py
```

To reproduce the v2 head study, run [sculpt.py](art/survivor/sculpt.py) in Blender on the preserved [v1 model](art/survivor/survivor.blend). It reshapes the cap, replaces the face and curls, and bakes shading around the head and collar. **This overwrites survivor-v2.blend and the game GLB**. Keep independent hand edits in a separate file.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup art/survivor/survivor.blend --python-exit-code 1 --python art/survivor/sculpt.py
```

Only if you need to regenerate v1, run the following command at the project root. **This overwrites survivor.blend and the game GLB**. Run the v2 and then the v3 commands afterwards to restore the current model. Tested with Blender 5.3.1 and the bundled glTF exporter.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 --python art/survivor/build.py
```

## Development

- `npm test` checks the inventory, movement and home rules plus the character rig and asset format with Vitest.
- `npm run build` checks TypeScript and generates a static build in `dist/`.
- `npm run preview` serves the production build at [the preview address](http://127.0.0.1:4173/). The different port has a separate save.

[Game design](GAME_DESIGN.md) and [technical design](TECHNICAL_DESIGN.md) describe the broader plan. This build covers the short route, four finds, two bags, a crate, one roof and one display spot. The village across the canal is scenery. Food consumption, survival pressure, additional days, the tent, moving into the shack and free decoration are future work. The current interface uses native HTML and CSS. No additional modeling plugins or cloud services are needed.
