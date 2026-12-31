# Inside Plastic Patrol

[Back to the game](../README.md) · [Field guide](Field-guide.md) · [Playtest and timing review](../REVIEW.md)

## Build the offline game

Use a recent Node.js with `zlib.crc32`. The release was built and tested with Node 26.15.0. Run from the repository root. No dependency install is needed for the following steps.

~~~sh
node src/build.cjs
node checks/verify.cjs
~~~

Open **outputs/Plastic Patrol.html**. The source checkout also includes this file ready to play. The verifier creates an isolated working copy, compares the game to a clean build, runs the rule and geometry tests, and recalculates all six recorded timing summaries. A deliberate change to the game will invalidate the recorded build hash. Use the individual tests below when developing new behavior.

## Project map

| Component | Responsibility |
| --- | --- |
| [tactics.js](../src/tactics.js) | Board topology, paths, sight, combat, enemy planning and mission rules. One order returns a new state and animation cues. |
| [play.js](../src/play.js) | Camera, picking, save slots, stage prompts and timing of motion cues |
| [desk.js](../src/desk.js) and [cabinet.js](../src/cabinet.js) | Board placement and inspection of the seven castings |
| [heliograph.js](../src/heliograph.js) | WebGL 2 renderer, lighting, visibility and mesh submission |
| [backend](../src/backend/) and [gates.js](../src/gates.js) | Native source, packed tables and WebAssembly interfaces |
| [art](../art/) and [pack.cjs](../src/pack.cjs) | Workshop sources, score, exported meshes, palettes and placement data |
| [checks](../checks/) | Executable checks, saved orders, measurements and historical comparisons |
| [brand](../brand/) and [media](media/) | Promotional assets and in-game screenshots |

### Model sources

The two assembled boards are [Tape Creek](../outputs/Tape%20Creek.blend) and [Night Mail](../outputs/Night%20Mail.blend). The casting workshops are [Patrol](../art/Patrol.blend) and [Night Mail](../art/Night%20Mail.blend). They were opened in Blender 4.5.9 LTS. The assembled Night Mail scene has 311 objects. The public copies use relative paths.

The runtime reads pre-exported `Patrol.hg` and `Mail.hg` from disk **at build time**. Editing a Blender scene alone will not update the game. An export must also update its matching JSON part offsets and placement data. The original Blender authoring automation is outside this distribution.

### Rules and performance

The three Lean files check small models of the rules. The route bit masks fit Tape Creek. Night Mail uses a JavaScript breadth-first search for its larger board. Both missions use the same prebuilt WebAssembly action and damage functions. The offline build needs neither a compiler toolchain nor a local server.

Run `node checks/mail.cjs` for path connectivity and simulated play, `node checks/stations.cjs` for crossing occupancy and sight, and `node checks/blast-audit.cjs` for old and new bazooka damage. Individual checks write results into **checks/**. Run them on a disposable checkout to preserve a reference run. For browser checks, install Chrome and make `playwright-core` available to Node. Version 1.66.1 was used for this release. The [field guide](Field-guide.md#optional-development-checks) lists additional checks and environment variables.

## GitHub Pages

Run `node src/pages.cjs` after the game build. The contents of **work/site/** go at the root of the **gh-pages** branch. Only the page, browser icon, preview card and **.nojekyll** marker are served there. The browser script matches the offline game byte for byte. The head adds the site title and sharing metadata. The canvas label covers both missions. Browser storage is local to each origin.

## Recreate the release

~~~sh
node src/build.cjs
node src/lab.cjs
node src/package.cjs
node checks/release.cjs
~~~

The viewer build checks the game hash against recorded runs. It generates **outputs/Performance.html** and **outputs/Native traces.csv**. The six-run [timing table](1080p.csv) also includes the final test of the extracted game. The viewer contains the earlier five and historical comparisons.

The kit contains the game, both scenes, the report, source, test data and a SHA-256 manifest. The final check extracts the kit, checks every file and rebuilds it. Use the same Node version and zlib implementation for a byte-identical ZIP. Windows needs `tar.exe` for the extraction test. Other systems need `unzip`.

**checks/Desk.sqlite** and **checks/Desk.json** preserve the Lattice development history as recorded before public packaging. Those records include earlier revisions and hashes of the original local files. Publication removed workstation paths from the Blender files and logs, made optional tool defaults portable, omitted a compiler intermediate, updated the packaging scripts and added documentation and branding. Use the release checksums and the kit's own manifest to verify the distributed files.
