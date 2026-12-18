# GOOPIN’ · The Outskirts

A desktop-browser prototype of the walk from the willow to the greenhouse. Everything you see in the playable world is generated with Babylon.js geometry. The reference paintings live in `concept-art`.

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

## Development

- `npm test` runs the inventory, movement and home rules with Vitest.
- `npm run build` checks TypeScript and generates a static build in `dist/`.
- `npm run preview` serves the production build at [the preview address](http://127.0.0.1:4173/). The different port has a separate save.

[Game design](GAME_DESIGN.md) and [technical design](TECHNICAL_DESIGN.md) describe the broader plan. This build covers the short route, four finds, two bags, a crate, one roof and one display spot. The village across the canal is scenery. Food consumption, survival pressure, additional days, the tent, moving into the shack and free decoration are future work. The current interface uses native HTML and CSS. No additional modeling plugins or cloud services are needed.
