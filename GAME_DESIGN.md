# GOOPIN'

**Game design document · v0.2 · 18 December 2026**  
Pre-production · Working draft · Single-player browser game

> You went out for a tarp. You came home with a porcelain goose.  
> It's still raining, but the place looks better.

You wake up under a bush on the edge of a deserted town. You have a plastic bag, a patch of dry grass and a clear view of somebody else's greenhouse. By the end of the first afternoon you want a roof. By the third, you have opinions about curtains.

**The promise** is to build a life out of things you find. Explore on foot, decide what deserves the space in your bag, carry it home and give it a place in the world. The best souvenir of a good outing is something you still see twenty outings later.

**The first design question** is whether someone will make a second trip across town for an object they simply like. If they do, we have a reason to build a bigger town.

## 1. Direction agreed for now

These are the starting decisions Rob selected. We can revisit any of them. The specific locations, quantities, controls and rules in later sections are proposals to test.

| Decision | Direction |
|---|---|
| Camera | Third-person, over the shoulder, freely rotating. Keep the survivor and their gear visible. |
| Look | Stylized 3D realism with recognizable objects, believable scale and slightly exaggerated shapes. |
| World | An overgrown European town and its surrounding countryside after society has fallen apart. Begin with Dutch influences. Other regions can follow. |
| Mood | Peaceful and lonely outdoors, sometimes tense, warm at home. Find humor in ordinary objects and the lengths people go to keep them. |
| Stakes | Collapse puts carried loot at risk. The player can return to recover it. Possessions at home stay safe. |
| Inventory | A spatial grid with rotatable items. The shape of a find matters. |
| Home | Begin under the willow. Exploration eventually leads to a new address, where repairs and personal touches can turn a derelict building into a house. |
| Players | Single-player first. Co-op remains a possible later direction. |
| Platform | Desktop browser with keyboard and mouse first. Keep a future downloadable PC release in mind. |

**No guns or combat.** Distance, dwindling daylight and the contents of your bag give you reasons to turn back. There is no enemy waiting behind a door. The sound you heard might be a loose shutter, and the room might contain the exact chair you've been looking for.

## 2. What the player does

**Wake up → pick a reason to leave → explore → search → pack → get home → use what you found → make a new plan.**

The town is one continuous place. The player walks out in any direction and can turn around at any time. Home is the extraction point. Early on, the music settles as you cross under the willow. Much later, you might hear that same familiar phrase when you step onto a porch you repaired yourself.

| Timescale | What keeps play moving | Example |
|---|---|---|
| A few seconds | Notice, recognize, reach, pick up | A red handle pokes out from under a potting bench. |
| A minute | Search a space and decide what fits | Turn the hand fork sideways to make room for a tin. |
| An outing, roughly 5–15 minutes | Choose a route and a moment to turn back | Follow the canal home or cut through the greenhouse for one last look. |
| An evening of play | Make a visible change and choose tomorrow's goal | Hang the tarp, put the goose underneath it, notice how dark it gets. Go looking for a lamp. |
| A long-running save | Grow attached to a place and its contents | A cheap folding chair moves with you from the bush to the porch of a restored house. |

### The first ten minutes

1. **Under the bush.** Start in control. A flattened bed of grass, a cardboard box and a plastic shopping bag establish what belongs to you. Through a gap in the hedge you can see an orange rain sheet snagged on a garden fence.
2. **The first find.** Pick up a tin beside the path. It rattles into the bag. The small inventory preview shows where it landed. At the fence, take the folded sheet. Inspecting it suggests hanging it with cord.
3. **A clue in the scenery.** Through the greenhouse glass you can see twine wound around tomato stakes. The front door sticks, but a broken pane at the back is large enough to walk through.
4. **The choice.** Beside the twine sits a porcelain goose. You can fit the roof materials and dinner, or the goose and dinner. You can also take the sheet home now and return for everything else. The world remembers what you leave.
5. **The return.** Follow the bent willow back. Hang the sheet between two branches. Rain begins to drum overhead. A dry patch appears where you were sleeping. Or set the goose beside the cardboard box, eat your dinner and sleep under the bush again.
6. **The hook.** On the way back you saw a rucksack hanging from a school cloakroom peg across the canal. You know exactly where you're going tomorrow.

The opening positions are deliberate. There is no required order, objective checklist or penalty for choosing the goose. A player who heads straight for the school should have a perfectly good first day.

## 3. The bag is the main puzzle

Start with a **3 × 3 shopping bag**. A quick pickup automatically places an item if it fits. When it doesn't, open the grid with the new item beside it. Show its footprint before the player commits. Allow rotation, rearrangement and putting things back. Closing the panel leaves an uncollected object where it was.

| First finds | Footprint | Why take it? |
|---|---|---|
| Tin of beans | 1 × 1 | Eat it on the road for enough energy to make a detour. |
| Folded rain sheet | 2 × 3 | Hang it at home with the cord. |
| Coil of cord | 1 × 2 | Finish the first roof. |
| Porcelain goose | 2 × 2 | Looks like it owns the place. |

Two possible bags after the greenhouse visit, shown one row at a time.

| | Bring the roof | Bring the goose |
|---|---|---|
| Top | Sheet · Sheet · Cord | Goose · Goose · Cord |
| Middle | Sheet · Sheet · Cord | Goose · Goose · Cord |
| Bottom | Sheet · Sheet · Beans | Empty · Empty · Beans |

The sheet and goose together need ten cells. The bag has nine. Leaving dinner behind won't solve this one. The second bag has room for two more small finds on the way home.

**The first backpack should change the answer.** A 4 × 4 school bag fits all four finds with three cells to spare. Let players equip it on the spot, moving the contents across safely. Later, try a 5 × 4 hiking pack. Keep awkward objects in the world so a bigger bag opens up new plans.

- Use space as the only carrying limit in the first test. Skip weight, durability and stack management.
- Let a player eat food directly from a shelf or their bag. Ask before consuming anything that would be wasted.
- Make dropped items visible and persistent. Preserve their location through sleep and reload.
- Use a small **Remember this** action for a find left behind. Record the item and a landmark, such as “Porcelain goose · greenhouse by the canal.” Test whether players prefer this to a permanent marker.
- Keep bulky furniture for a later experiment. Carrying a chair home with both hands could be an outing in itself.

## 4. A town worth learning

### The Outskirts

Start with a small district that can be crossed on foot. The willow and the water tower give the player bearings. The canal divides near and far, and the two crossings make a loop. A player can see tempting places long before reaching them.

| Place | What draws you in | Likely finds | What it teaches |
|---|---|---|---|
| Bent willow and hedge | The only warm light in the field at dusk | Your stash, bed and saved treasures | How to recognize home from a distance |
| Allotments and greenhouse | Orange sheet, glass glinting through leaves | Twine, tools, pots, ceramic ornaments | Follow visual clues and look for another entrance |
| Primary school | A bag visible through a cloakroom window | Rucksacks, lunch boxes, stationery, toys | A better bag changes what you can bring back |
| Corner supermarket | A faded sign above a row of empty bike racks | Food, candles, shopping baskets | Familiar places are useful when you need something specific |
| Canal houses | Open back doors and gardens running down to the water | Soft furnishings, tableware, clothes, records | Every house has a different story and taste |
| Bicycle workshop | A yellow wheel suspended above the towpath | Tools, lamps, reflectors, panniers | Learn a longer route with a dependable reward |

**Three trips through the same map**

- **Short trip.** Follow the hedge to the allotments and back. Home stays in sight for most of the walk.
- **Tempting detour.** Cross the footbridge to the school. Its back gate opens onto the supermarket loading yard. From there, the second bridge offers a different way home.
- **Dusk gamble.** The workshop is just beyond the second bridge. The bright wheel makes it look close. The towpath bends away from home before it comes back.

Use the first test to measure walking time. A 300 × 300 m neighborhood can feel tiny if everyone runs straight through it. Spend the space on rooms worth searching, short cuts and sightlines. Keep walking speeds comfortable.

### How the town gives up its treasures

Search places with your eyes first. A visible object can be picked up directly. A closed cupboard can hide a small assortment. An opened cupboard stays open. Use a subtle outline at interaction range and a distinct sound for each material.

Hand-place the opening choices, the first better bag and one memorable object in each location. Vary everyday supplies by room type between new saves. Keep the same finds in the same places within a save. Saving and reopening a cupboard should never reroll it.

For the first 30-minute test, provide enough supplies for several outings and leave searched rooms depleted. Before expanding, test how the world renews useful supplies while preserving the player's memory of a place. A washed-up crate by the canal is one candidate. A house the player carefully emptied should still feel empty tomorrow.

## 5. Getting home in one piece

The player should be able to predict when a trip is becoming risky. They should also have time to do something about it.

### A first set of survival rules

| Condition | How the player notices | What they can do |
|---|---|---|
| Energy falling | Breathing changes and the energy indicator appears. | Take the short route, walk instead of sprinting, eat something or head home. |
| Low energy | At a quarter remaining, the survivor slows to a walk and says “Long way back.” | Check the direction home. Eat from the bag or search nearby for food. |
| Dusk | The water tower catches the last sunlight. Birds go quiet and the camp light becomes easier to spot. | Keep searching in fading light or follow the towpath home. |
| Rain | Drops strike glass and leaves. Rain muffles distant sounds. | Take shelter or keep going. Let the sound of rain make the first roof feel valuable. |

Try a full reserve that lasts roughly 12 minutes of ordinary travel, with the low-energy warning leaving about three minutes of walking. Sprinting uses it faster. Standing still, inspecting a room and arranging the bag are free. Test a tin that restores roughly three minutes. Keep a single energy meter until we know what extra survival systems would add.

Nightfall changes visibility. The player can stay out after dark. Introduce collapse in the second experiment, triggered only by running out of energy. Pause time while managing inventory, decorating, reading menus or switching away from the browser tab.

### What counts as safe?

1. **Arrive.** Crossing into camp gives a soft sound and a brief “Home” cue. Energy drain stops. Place, use or stash anything here. Going back outside with something in your bag puts it at risk again.
2. **Collapse.** Wake at home the next morning with full energy, equipped clothes and your equipped bag. Loose contents stay together in a visible bundle at the last reachable spot. Show what was left and where.
3. **Recover.** The player can retrieve some or all of a bundle with the usual packing rules. A second collapse leaves the earlier bundle intact. An empty bag creates no bundle. Start without a countdown.
4. **Resume.** Autosave pickups, transfers, construction, collapse and recovery together with their effects on the world. Reopening the browser should restore the same outing, including loose items and remaining energy. Start with one local save and make its device-local nature clear.

Sleeping under the bush is always free and restores enough energy for a fresh day, even with no food. Nobody can lose their way into a dead end. The cost of failure is another journey and whatever plans you had for that morning.

## 6. Making a home

The player chooses what “better” means. One person wants a bigger pantry. Another wants matching mugs. Both should have good reasons to explore the same kitchen.

| First stages | How to get there | What changes |
|---|---|---|
| **The bush** | Start here. | A bed of grass, a cardboard stash and space to display a find. At dusk a small light marks home. |
| **Under cover** | Hang the sheet with the cord. | A bright roof appears overhead. Rain shifts from a hiss to a soft drum. A hanging pocket adds storage. |
| **A tent of your own** | Find tent fabric at the school and poles at the workshop. | A sheltered sleeping space, room for a bedside object and a larger storage area. The old tarp becomes a porch. |

At home, inspect a potential improvement to see its materials and a preview. Use supplies from the stash or bag. Show exactly what will be consumed. If construction would cover a placed object, let the player move it first. Leave the old layout intact if they cancel.

**Decorating starts on day one.** Choose an item, preview it at actual size, rotate it and set it down. Allow repositioning or packing it up again at any time. A crate can hold a lamp. A goose can stand guard outside. A placed item keeps its orientation when the player returns.

**Give objects a history.** Try a tiny label on inspected keepsakes that remembers where and when they were found. “Found at the allotments, day 1” might be enough to make an ordinary goose irreplaceable. Test this before adding collection scores or rarity tiers.

### Moving day

The willow is the first address. **Exploration is how you find the next one.** The player eventually moves on, at a time that makes sense for the life they've built. The days in the concept art illustrate progress. Sleeping through a month unlocks nothing on its own.

One possible route begins on an outing for bicycle parts. A loose gate behind the workshop leads to a neglected lock keeper's shack. Rain has got through the roof. From the kitchen window you can see a stretch of canal you have never explored. There is a dry corner for a bed and a windowsill just wide enough for a goose.

| Proposed step | What the player does | What changes |
|---|---|---|
| Discover | Explore the shack, note the leak and spot a useful path along the far bank. | The building stays where you found it. You can come back with supplies. |
| Make it habitable | Patch one section of roof, clear a sleeping space and fit a door that closes. | Preview where you will wake up and how the trip to the market changes. |
| Move in | Choose “Make this home” at the bed. Carry over the first things you care about. | The shack becomes the return point and the place you wake after collapse. The willow and everything left there stay in the world. |
| Turn it into a house | Restore one room at a time. Fit a kitchen, repair windows, add a porch or plant a garden. | Improvements open new uses for familiar finds. A pan becomes useful when you finally have a stove. |

**What travels with you?** For the first moving test, keep one active home and a separate stash at each site. A change of address leaves both layouts and their contents intact. The old stash stays safe and accessible. The new home cue and recovery point switch together. The original orange tarp can stay on the old porch while the chipped goose rides in your bag. If hauling a dozen tins becomes tedious, try a borrowed handcart or one bulk move for ordinary supplies.

**What to test later.** Let someone discover the shack without a quest marker. Ask what would convince them to leave their tent and which three objects they'd carry first. Watch whether moving feels like a new opportunity or a loss of progress. Keep the shack out of the first greenhouse test.

### Longer-term possibilities

| Desire | Early answer | Eventually |
|---|---|---|
| Somewhere dry | Salvaged tarp | Restore a canal house room by room |
| Something good to eat | A dented tin | Grow vegetables and cook in a fitted kitchen |
| Clothes that feel like mine | A yellow raincoat | Assemble outfits from wardrobes around town |
| A way to bring back more | School bag | Repair a cargo bicycle and carry furniture |
| A reason to look in one more attic | A ceramic bird | Find the rest of the set, or build an entire room around one odd piece |

The first move sets a pattern for later discoveries. The player decides what a finished home looks like and when to go looking again.

## 7. How it should feel to play

### Camera and controls

Keep the camera close enough to recognize small objects and wide enough to see the next landmark. Ease it inward near walls. In tight rooms, shift the survivor aside when they obscure a shelf. Test the smallest kitchen before making more interiors.

| Action | Proposed desktop input |
|---|---|
| Walk, look, sprint | WASD, mouse, hold Shift |
| Pick up, open, search or use | E on the highlighted target |
| Open or close bag | Tab |
| Move an item | Drag, or click to select and click to place |
| Rotate a held item | R |
| Confirm placement or cancel | Left click or Escape |
| Pause and release the pointer | Escape outside an interaction |

Keep the screen quiet while walking. Show the focused object's name and the available action. Bring up the bag when a decision is needed. Keep rotation, fit and blocked placement legible using shapes and text alongside color. Offer adjustable sensitivity, remapping and reduced camera motion. Let players disable camera shake entirely.

### Art and sound

Give useful objects distinct silhouettes at arm's length. A coil of cord has a loose end. The school bag has one dangling strap. The porcelain goose has a chipped orange beak. Use color, wear and the way things sit on a shelf to suggest who once lived here.

Outside, start with moss greens, pale brick, canal gray and broad patches of sky. Save warm pools of light for places the player has made their own. Let the first orange tarp be recognizable all the way from the far bank.

The world sounds inhabited by weather and wildlife. Wind taps a bicycle bell. Reeds scrape a fence. A tin clunks against another tin in the bag. Music leaves room for those sounds. A short, familiar phrase comes back when the player reaches the willow.

### Visual references

| Reference | What to keep |
|---|---|
| [Day Eight](concept-art/GOOPIN-One-Week-Later-v01.png) | **Primary art reference.** Soft daylight, muted natural colors, matte surfaces, restrained detail. Keep the patched hoodie, mustard beanie and recognizable silhouette. |
| [Day One](concept-art/GOOPIN-Day-One-v02.png) | Camera framing, weathered greenhouse, empty houses and muddy path. The orange sheet starts on the fence. Apply Day Eight's softer light. |
| [Inside the greenhouse](concept-art/GOOPIN-Greenhouse-v01.png) | **Inventory reference.** Right-hand pine-green panel, illustrated items, cream lettering and amber feedback. Leave the focused object visible. The exact keys can change in testing. |
| [One month later](concept-art/GOOPIN-One-Month-Later-v01.png) | Tent and porch study. Earlier finds have new uses. The shopping bag hangs on a post, the tarp shades the porch and the goose has a scarf. |

## 8. What to make first

### First experiment · One trip and a reason to take another

Build only the willow, the greenhouse, a glimpse of the school and a short path between them. Include the four opening finds, a shopping bag, the better bag on a reachable peg, a stash, one shelter improvement and a spot to place the goose. Use simple shapes and temporary sounds. Test walking, searching, packing, returning, placing and reloading before introducing pressure.

**The experiment works if** a new player can find home, make a visible change, close and reopen the game, and name something they want to go back for. Watch whether they actually set off again without prompting.

### Second experiment · How far is too far?

Open the footbridge and a longer route past the supermarket. Add energy, food, dusk, collapse and recovery. Play the route once without pressure and once with it. Ask where the player first considered turning back. If they spend the whole trip staring at a meter, lengthen the reserve or change the warning. If they never hesitate, try a more enticing detour before increasing penalties.

### First playable neighborhood · The Outskirts

Treat these as planning targets. Expand only when the smaller tests work.

| Area | Target |
|---|---|
| World | One connected district of roughly 300 × 300 m, 5–10 enterable buildings, two crossings and a distinct home landmark |
| Things to find | About 50 item types, including 10 small placeable furnishings and a few wearable finds |
| Progression | Three bag sizes and three shelter stages including the starting bush |
| Conditions | Day and night, clear weather and rain, one energy reserve |
| Session | Several 5–15 minute trips in a satisfying half hour, with local autosave |
| Performance | Aim for 60 frames per second on an agreed desktop test machine. Choose the machine and browser before treating this as a benchmark. |

**Outside this milestone** are multiplayer, cloud accounts, vehicles, procedural regions, large furniture transport, electricity networks, full house renovation, farming and a general crafting system. Revisit them when a playtest reveals a need. Combat stays outside the game's premise.

## 9. Playtest sheet

Give a new player one prompt. **“Make this place yours. I'll be back in ten minutes.”** Let them choose their first destination. Record what they do before asking what they thought.

| Watch for | What to ask afterward | If it falls flat |
|---|---|---|
| They spot the first useful find without instructions. | “What caught your eye first?” | Improve the sightline and silhouette before adding a marker. |
| They hesitate over a full bag, then make a choice. | “What did you leave, and why?” | If the controls caused the delay, simplify packing. If the choice was obvious, change the objects. |
| They recognize the way home. | “How did you know where to go?” | Move the willow or open a view through the hedge. |
| They place or use an item and look at the result. | “What feels different here now?” | Strengthen the change in appearance, sound or usefulness. |
| They set off again of their own accord. | “What are you going back for?” | Put a more desirable find in view or make its use at home clearer. |
| After a collapse, they know what is safe and what to do. | “What do you expect to find on the way back?” | Clarify the wake-up summary and recovery landmark. |

**The most useful story to hear after a session** is “I went back for the goose.” It means the player remembered a place, cared about an object and made a plan of their own.

### Open decisions for the next revision

- Does a free return trip make the bag choice interesting enough, or do we need daylight pressure sooner?
- Is remembering the landmark fun? Compare the short written reminder with finding the way back unaided.
- Does the roof feel valuable through shelter and storage alone? Test before adding penalties for getting wet.
- Once the nearby houses are empty, what brings players back to familiar streets?
- Which improvement makes the shack worth moving into, and how much of the move is enjoyable to do by hand?

**Next step** — Follow the [technical plan](TECHNICAL_DESIGN.md) for the willow and greenhouse experiment. The first playtest asks whether the player chooses to make another trip.
