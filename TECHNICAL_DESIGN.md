# GOOPIN' · Technical design

**Draft 0.1 · 18 December 2026 · Desktop browser · Single-player**

Companion to [Game Design v0.2](GAME_DESIGN.md). The engineering choices below are recommendations for the first playable experiment. The game design and approved images define the intended experience.

## 1. The first build

**Walk from the willow into the greenhouse. Bring home a roof or a goose. Reload and find everything where you left it.** This is the shortest way to find out whether picking up an object, leaving another behind and choosing to return for it feels good.

Build one small continuous outdoor scene with an enterable greenhouse. Use a single local save. Make the walk, sightlines and object handling work with simple geometry before spending time on finished art. The shack needs a place in the save design now. Its building, repairs and moving day can wait.

### Test route

| Stop | What the player sees or does | What we need to learn |
|---|---|---|
| Willow | The survivor stands left of center, the cardboard bed is on the right, and the orange sheet is visible through a gap. | Can a new player identify home and pick a destination unaided? |
| Path and fence | Pick up beans, then the sheet. The sheet disappears from the fence. | Does picking up an object feel immediate? Is the change easy to see? |
| Potting bench | Take the cord. Aim at the goose. See a full bag, leave the goose or exchange it for the tarp. | Is the player thinking about what to keep or fighting the controls? |
| Home | Hang the roof or display the goose. Leave and re-enter the browser. | Is the payoff visible? Did the placement and remaining loot survive? |
| A second outing | Retrieve the other find. Try the school bag from a reachable peg on a short side path. | Do players return without a prompt? Does the bigger bag change how they explore? |

Start with a roughly 60 m path and a 5 × 8 m greenhouse. At 3 m/s the direct walk takes about 20 seconds. This intentionally compresses the opening for repeated tests. Time the walk separately from searching and packing. Adjust the hedge and curve of the path before adding distance. Use a school facade and cloakroom peg as a stand-in for the longer route.

## 2. Environment audit

Read-only inspection on 18 December 2026. These are local observations. No performance measurements or export tests have been run.

| Area | Observed | Decision |
|---|---|---|
| Development machine | Apple M4, 16 GiB memory, arm64, macOS 26.5.2 | Use this Mac for the first reproducible measurements. |
| Project volume | About 529 GiB available on 990PRO at inspection | Keep sources and exports in the project. |
| Runtime | Node 26.7.0, npm 11.19.0. The active Node executable is managed by Hermes. | Check project dependencies against this runtime during setup. Leave the global Node installation alone. |
| Version control | Git 2.52.0 available. No Git repository found in the project. | Initialize locally at setup. Keep publishing and remote hosting separate. |
| Modeling | Blender 5.3.1 in Applications. The bundled glTF exporter is present. | No extra add-ons needed for the planned first export. Test one prop before producing a set. |
| Desktop browsers | Chrome 159.0.8154.108, Firefox 159.0, Safari 26.5.2 | Start in Chrome. Check pointer capture, inventory and save recovery in Safari and Firefox early. |
| Starting materials | Design document and five PNG studies. No package manifest or playable build at inspection. | Treat the PNGs as visual references. Create real geometry for movement, collisions and interaction. |

## 3. Stack and boundaries

Use one TypeScript project with a single lockfile. Keep the rules independent of browser and graphics APIs so they can be tested without drawing a frame. Extract a reusable library only after another scene or game has a concrete need for it.

| Responsibility | Proposed choice | First use |
|---|---|---|
| Build and development | npm, strict TypeScript and [Vite](https://vite.dev/guide/) | Local development server, type check and production build. |
| World | Babylon.js core, WebGL 2, one canvas | Follow camera, lighting, picking and simple [mesh collisions](https://doc.babylonjs.com/features/featuresDeepDive/cameras/camera_collisions). Try static collision shapes before adding a physics engine. |
| Menus | React and CSS over the canvas | Inventory, focused item, pause and save feedback. Introduce with the first menu. Keep the render loop outside React. |
| Storage | [IndexedDB transactions](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB) | One versioned local world with one previous known-good snapshot. |
| Art | Blender to GLB, matching Babylon.js core and loader versions | Import the first finished prop after the walking test. |
| Verification | Vitest for rules, Playwright for browser flows, manual on-device checks | Run packing and save tests first. Capture repeatable scene views and test camera feel by hand. |

Defer WebGPU, Havok, multiplayer, procedural terrain, a custom editor, custom Blender plug-ins, accounts and hosting. Revisit when a playtest or profile identifies a need. A static local build is enough to evaluate the first trip.

### Who owns each decision?

| Part | Owns | Boundary |
|---|---|---|
| Game rules | Item locations, inventory fit, recipes, housing, time and recovery | Accept a player action and current state. Return a valid change or a reason for refusal. |
| Content | Item definitions, footprints, scene anchor IDs, recipes and interaction text | Stable IDs survive art replacements. Validate references and duplicate IDs at load. |
| 3D world | Input sampling, motion, collision, visible objects, camera and sound | Translate a hit to an item ID. Update visible objects from the accepted state. |
| Interface | Focus, grid preview, keyboard navigation and readable feedback | A drag is a preview until the rules accept it. Never maintain a second copy of the bag. |
| Persistence | Save revisions, migrations, validation and recovery | Serialize plain data. Leave meshes, UI focus, file paths and engine objects out of saves. |

**Example.** Aiming at the goose gives the interaction its stable ID. A pickup request checks range, visibility and bag space. If the bag is full, the goose stays on the bench, the grid opens and the player can remember it. If accepted, the same object changes location once. The scene and the inventory read that change. A reload must never give the player two geese.

## 4. Camera, movement and input

Start with one world unit per meter. Try a 1.75 m survivor, a follow camera 3 m back, a 0.55 m shoulder offset and a 55° vertical field of view. Tune against the [opening frame](concept-art/GOOPIN-Day-One-v02.png) at 16:9. Preserve a clear view of the path, the player's feet and the bed. These are test values.

- Use camera-relative WASD movement. Normalize diagonal input. Separate simulation time from drawing and cap catch-up after a stall. Clear held keys and discard elapsed time after focus loss.
- Use simple collision shapes for walls, benches and tree trunks. Keep leaves and small clutter passable. Shorten the camera arm when geometry intervenes and ease it back out. Test turning in the doorway and backing into the potting bench.
- Cast from the reticle to choose a target. Check again from the survivor for reach and obstruction. Start at 2 m. An intact pane must block pickup even when the goose is fully visible.
- Use a click to enter mouse look. In the bag, release the pointer, freeze movement and give the grid keyboard focus. On close, offer a click to resume when required by [browser pointer lock](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_Lock_API). Provide drag-to-look if capture fails.
- Escape cancels an active drag first, then closes the menu or pauses play. Tab opens the bag in captured gameplay. While browsing the grid, use arrows to select, Enter to pick up or place, and R to rotate. Keep a visible close control and return focus to the game on dismissal. Pause on blur or hidden tab.

## 5. Inventory and the first roof

Match the [greenhouse interface](concept-art/GOOPIN-Greenhouse-v01.png). A dark pine-green panel occupies roughly the right third of the screen. Keep the goose visible beside it. Use cream labels, amber feedback, clear footprints and the tomato bag icon. Let the grid scale with available height. Test at 1280 × 720 and 1920 × 1080.

Represent each occupied rectangle by its top-left cell, item ID and rotation. Derive the cells and occupied count. Scan top to bottom and left to right, trying the current orientation then a quarter turn at each position. Leave existing items where the player put them. Distinguish a full bag from free cells that have the wrong shape.

| Test | Expected outcome |
|---|---|
| Beans first, then sheet, then cord in a 3 × 3 bag | All three fit. The goose remains in the world. |
| Leave the sheet and take the goose, cord and beans | Seven cells occupied. Nothing vanishes on cancel. |
| Place a 2 × 2 object into four disconnected empty cells | Refuse and highlight the needed shape. |
| Equip a 4 × 4 pack with all four items available | All 13 occupied cells fit after arranging. Three remain. |
| Resize, cancel a drag or lose focus mid-transfer | The last confirmed arrangement remains intact. |
| Build the roof with ingredients split between bag and local stash | Check both first. Move the same tarp and cord into the roof in one action. No duplicate loose tarp. |

The approved image shows one valid arrangement. A player who picks up the beans first may see a different layout. Test the reference layout as a separate fixture. When an upgrade would cover a keepsake, highlight the conflict and keep the old layout until the player resolves it.

## 6. Saving a world with more than one home

Keep the first save small. Store changes to a stable starting map, the player and item records. Load the base scene, apply the saved changes and only then reveal the world.

| Record | Minimum information |
|---|---|
| Save header | Schema version, map revision, increasing save revision, timestamp |
| Player | Area, safe position, facing, equipment IDs, active home ID and later energy and time |
| Item definition | Stable type ID, display name, dimensions, allowed actions, model and icon references |
| Unique find | Instance ID, type ID, provenance, optional condition and one location |
| Site | Stable site ID, discovery and repair progress, safe spawn, local stash and placement anchors |
| World changes | Opened containers, moved or consumed finds, short reminders and later recovery bundles |

**One object, one location.** The goose can be on the bench, in a bag, in a stash, on a surface or in a recovery bundle. Its original discovery record travels with it. A shelf placement stores a site, supporting surface and local position and rotation. Check for unsupported objects before moving a shelf. A remembered location references the object and clears when collected.

**One active address.** Start with only the willow. Later, discovering a shack creates a second site. Confirming a move requires a safe bed and changes the active home ID. Derive the return cue and recovery spawn from that ID. Do not copy storage or clear the willow. Test the change with two small fixture sites before building a second neighborhood. A failed move should leave the old home active.

**Save policy.** Queue committed actions in revision order. Write the new snapshot and previous valid revision together in one transaction. Confirm a save only on completion. Checkpoint position periodically while moving. On a blocked or failed write, keep the session playable, flag unsaved progress and offer retry. Guard against stale writes from a second tab by checking the stored revision in the transaction. Never silently replace an unreadable or newer save with a new game.

Use a fixed local origin during testing, including hostname and port. Browser data is [scoped to the origin and subject to storage limits](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). Explain local-only progress and test storage disabled, clearing site data, reload during a transfer and restoring a previous revision. Add export and import before asking players to invest in long saves.

## 7. Getting the look into the browser

Use [Day Eight](concept-art/GOOPIN-One-Week-Later-v01.png) for light and material response. Check it alongside [the tent](concept-art/GOOPIN-One-Month-Later-v01.png) from the same camera. Start with muted daylight, a soft sky fill, one directional light and limited close shadows. Give foliage broad shapes. Reserve strong orange for the tarp and warmer light for objects under shelter.

1. **Prove scale.** Use a meter cube, door opening, shoulder-height shelf and simple character. Walk through the doorway and inspect the bench.
2. **Prove the art path with the goose.** Make one approximately 30 cm prop with a base pivot, readable neck silhouette and chipped orange bill. Export a GLB from Blender and import it using [Babylon's Blender workflow](https://doc.babylonjs.com/features/featuresDeepDive/Exporters/Blender_to_glTF). Check axes, scale, color, contact with the shelf and the icon at its smallest size.
3. **Prove continuity.** Show the same orange sheet on the fence, folded in the inventory and stretched over the bed. Swap the visual representation while retaining its item identity.
4. **Build one finished view.** Prioritize the survivor silhouette, willow, greenhouse frames and potting bench. Check their combined cost before adding more streets. Keep editable art, exported assets and concept references separate. Record the source and usage rights of any external asset.

## 8. Build order and exit checks

| Milestone | Work | Ready when |
|---|---|---|
| A · Walk | Set up the local project. Make a simple 3D blockout of the willow, path, angled fence, greenhouse, bench and return route. | Walk both directions, circle the survivor, enter the greenhouse and regain control after switching tabs. No clipping through walls. Measure the route. |
| B · Choose | Add the four finds, focus prompts, grid, rotation, dropping, remembering and school bag. | Both opening choices work with keyboard and mouse. Nothing can be picked through glass. |
| C · Return | Add the stash, tarp improvement, goose placement and save recovery. | Make either choice, close the browser, return, collect the other find and reload again without loss or duplication. |
| D · Observe | Let a new player try the trip with the prompt in the game design. | Record the first thing they notice, what they leave, how they find home and whether they start a second trip unprompted. |
| E · Extend | Based on that observation, adjust the loop, then test the longer path, energy, dusk and recovery. | The player can explain the risk and recover a bundle. Validate a later address change with a small test shack before planning full renovations. |

### Measurement plan

Run a production build in Chrome on the audited Mac at a fixed 1920 × 1080 drawing buffer. Record browser version, display refresh rate, render scale, cold transfer size and time to control. After warm-up, record three 60-second runs of the same route. Include a camera turn in foliage, the greenhouse doorway, opening the bag and returning home.

Aim for 60 fps, about 16.7 ms per frame, on this first machine. Record median and 95th-percentile frame times, long stalls, draw calls and loaded textures. A sustained miss warrants profiling before increasing scene density. Compare an empty scene with vegetation, shadows and the interface enabled separately. Repeat the functional route in Safari and Firefox. A fast blockout is only a baseline for the finished art.

**First decision after the test.** If the player remembers the goose but the walk is dull, improve the route. If they love exploring but never unpack, improve the home interaction. If they make another trip unprompted, give them a little more distance and a reason to consider turning back.
