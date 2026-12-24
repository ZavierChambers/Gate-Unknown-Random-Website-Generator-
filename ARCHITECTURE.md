# Gate Unknown: universe view

Open `index.html`. No build step, no server, no dependencies.

## How it fits together

```
js/domains.js   invents addresses
      |
js/cosmos.js    the map: cells, clusters, one galaxy per invented address
      |
js/app.js       joins everything: scanning, travel, labels, input
   |     |     |        |            |
verify  flight panels  sound   renderer + shaders
```

| File | Job | Interface |
|---|---|---|
| `verify.js` | Knocks on an address to see if anything answers, with a shared limit of 12 at once | `Verify.check(domain)`, `Verify.createScouts(...)` |
| `cosmos.js` | Streams cells around the camera; no drawing | `update`, `place`, `setEndings`, `stars` |
| `flight.js` | Drifting, orbiting, and routes including jumps | `fly`, `thrust`, `look`, `update` |
| `renderer.js`, `shaders.js` | WebGL 2; knows nothing about websites | `render(view)` |
| `planets.js` | Planet recipes and their shader | `make`, `source`, `moonsAt` |
| `galaxies.js` | Galaxy shapes and patterns: one set of formulas for both the shader and the fly-in stars | `GLSL`, `place` |
| `tour.js` | First visit tips; remembered in localStorage, replayed by Help | `create` → `first`, `again` |
| `phone.js` | App feel on phones: swipeable sheets, More, back button, vibration | `touch`, `buzz`, `backButton` |
| `loading.js` | "Creating space": worker-drawn animation, real progress | `progress`, `done` |
| `endings.js` | Group events for galaxies that failed a nearby scan | `create` → `group`, `update` |
| `panels.js` | Discoveries and endings, saved in localStorage | `discoveries`, `filter` |

## Decisions

- **Plain WebGL 2 instead of Three.js.** Browsers block module imports on pages opened straight from disk, so Three.js would need a server or a build step. The scene is nearly all custom shaders anyway.
- **Real addresses only.** Every galaxy comes from `Domains.make()`. The faint far-off backdrop stars are scenery and can't be selected.
- **One galaxy, one address, one planet.** Clicking zooms down to a tiny planet inside the galaxy.
- **Colours and worlds.** `paint` in `cosmos.js` gives each galaxy one to three colours from the whole wheel, or a rainbow, and one of seven ways to spread them. `planets.js` rolls each planet: surface, body shape, growths, rings, moons, colours. Only the visited recipe is compiled, in the background during the dive; compiling them all at once took 24 seconds. Town lights only appear after an answer.
- **No answer destroys it.** Planet endings (`planetEnding` in `app.js`), single galaxy endings (`end` 0 to 6, drawn in `shaders.js`) and group events (`KINDS` in `endings.js`). Only failed checks trigger them. The check can't tell "down right now" from "never existed".
- **Clusters are groups of endings.** Flying into the Europe cluster finds European addresses.
- **Honest states.** Unscanned, scanning, answered, silent, visited. Only a finished check changes a galaxy to answered or silent. "Answered" means a server replied; browsers don't let a page see more than that.
- **Search always builds a new galaxy.** `search` in `app.js` places a fresh one far away each time and removes any older one for that address. The planet comes from the address, so a site keeps its planet.
- **Opening goes through the planet.** `enter` in `app.js` falls into it for 2.2 s, opens the tab, and holds there. Returning to the page plays the fall backwards to the exact same view. If the browser blocks the tab, the next click is a plain link.
- **Opening is always a click.** The original opened tabs after a countdown, which browsers may block. Here you arrive, then choose to open.

## Keeping it fast

- About 500 cells and 2,000 to 8,000 galaxies loaded at a time, in one draw call; 8 cells built per frame.
- Detail by distance: one sprite per galaxy; the one you enter becomes 15,000 separate stars, a sun and a planet.
- Nebulae are drawn at a third of the resolution and stretched.
- If frames run slow, the resolution drops in steps.

## Limits

- Needs WebGL 2. Without it, the page links to the original version.
- On an `https://` address it can only check sites that support https.
- Unscanned galaxies get new addresses each time the page loads. Discoveries are kept.
