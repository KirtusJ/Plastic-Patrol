# Plastic Patrol | Big Red field report

**Main result.** On this Windows machine, rapid 1080p zoom rose from 24.9 FPS to 57.4 and 58.5 FPS. The longer 45-second run averaged 58.9 FPS with four gaps over 100 ms. Sustained rendering is much faster. The occasional long stall is still visible.

## What changed on the desk

After the tank falls, the Tan side gets one siege gunner. Big Red chooses among open firing positions according to the squad’s location. He prioritizes dangerous clusters and soldiers on the atlas. He can reposition if nobody is close enough. He pins the square, gives the Greens one full turn, then fires before the other Tans act. Moving away works. Defeating him cancels the rocket. His shot costs 8 HP at the center and 5 on the eight neighboring squares, or 9 and 6 on Veteran. The center receives the direct hit only. The older Tan heavy is now a veteran rifleman so the special weapon has a distinct silhouette.

The fifth infantry casting has a raised ladder sight, rolled muzzle, recessed bore, ribbed exhaust bell, spare rockets, red helmet webbing and rank marks. The flight model, sights and surrounding scenery are Blender meshes. Six exhibits are available in the game. The editable file has the board, opening, workshop and Big Red display scenes. The recorded preview is a 340-frame edit at 22 FPS with the original Sound-generated march and directed camera cuts. It conveys the game and is unsuitable for measuring frame pacing.

## Matched measurements

Each row uses one original and two revised nine-second traces, following 1.6 seconds of warm-up. Rates are drawn-frame intervals in headless Chrome 159.0.8154.113 on Intel UHD Graphics through ANGLE D3D11, device scale 1, file URLs, audio muted. The two figures in a revised cell refer to the two runs, in order. The model viewer uses the same rifleman in both builds.

| Canvas and workload | Original FPS | Revised FPS | Original p95 ms | Revised p95 ms | Worst revised ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1920×1080 rapid zoom | 24.90 | 57.36 / 58.48 | 50.2 | 16.9 / 16.8 | 66.6 |
| 1920×1080 moving figure | 24.46 | 54.47 / 57.36 | 50.2 | 33.3 / 17.0 | 66.7 |
| 1920×1080 orbit and tilt | 29.52 | 49.60 / 60.03 | 50.1 | 33.4 / 16.8 | 183.3 |
| 1920×1080 model viewer zoom | 18.60 | 41.17 / 50.25 | 83.2 | 49.9 / 33.4 | 50.9 |
| 1366×768 rapid zoom | 51.82 | 52.25 / 59.81 | 33.3 | 16.8 / 16.8 | 166.6 |
| 1366×768 moving figure | 46.52 | 60.03 / 60.03 | 33.4 | 16.8 / 16.8 | 17.5 |
| 1366×768 orbit and tilt | 54.70 | 60.03 / 60.03 | 33.3 | 16.8 / 16.7 | 17.4 |

**Long run.** The 45-second zoom trace contains 2,652 frames. The median interval was 16.7 ms, p95 was 16.8 ms, p99 was 17.6 ms, 15 intervals exceeded 25 ms and the largest was 283.2 ms. There was no reported WebGL error, campaign mutation or observed long main-thread task. These counters cannot determine the cause of every stall.

**Method.** The harness generates 120 wheel pulses per second of wall time, batched on animation callbacks, and reverses every 600 ms. The pointer drifts while the camera traverses roughly 0.8× to 4×. March moves one casting continuously and invalidates the light camera. Orbit changes yaw and elevation with static pieces. The system was shared. There was no controlled CPU or GPU clock, physical display instrumentation, or input latency measurement. A busy development session fell as low as 16.69 FPS on a prototype. Later loaded-session trials measured 15.84 FPS on the old edition and 54.59 on an intermediate build. Other processes continued running. Only the table above and the sustained run describe the final game.

**Data.** Open outputs/Performance.html for traces, local testing and CSV export. Its sandbox has a separate opaque origin and loads the game from embedded bytes. The holder page appends the measurement harness to the isolated document. No HTTP requests were observed during the local browser test. The local run uses the real window and therefore may have a different resolution or refresh rate. The recorded source data live under checks/performance. The comparison files are legacyFHD, legacyHD, cabinetOriginal, finalFHD, finalHD, repeatHD and sustained. The tags motion, pairA, pairB and intermediate variants remain as development evidence.

## Where the time went

The Heliograph adaptation keeps genuine 3D geometry and depth. It reverses the submission order so foreground surfaces can reject fragments of the oak beneath, bakes procedural grain in texture space, uses a shorter shadow and contact-lighting kernel on the overhead board, and uses Blender-derived meshes at small screen sizes. Camera culling leaves off-screen shadow casters intact. The wheel handler inverts the board basis directly instead of scanning projected tiles. The dedicated viewer reduces its blur sample count while moving.

On a missed frame, the renderer can latch an internal target at about 80.8% width and height, approximately 65% of the pixels. It restores the regular target after about 94 ms without motion. Projection, picking and UI retain their full output dimensions. The output itself is capped at 1920 pixels wide, 1200 tall and 1.6 device scale. The moving macro lens uses the reduced target. There can be a visible sharpening step at rest. The title and the idle board use their own redraw policies.

Median disjoint-timer samples on the wide view fell from 17.70 to 8.75 ms for the scene and 18.41 to 2.24 ms for post-processing. The moving light pass changed from 1.90 to 1.68 ms. Samples include adaptive quality and host variation. These are separate GPU queries, not time-to-screen readings. See stages-original.json and finalGPU.json.

## Canary, Humboldt and WebAssembly

The migration is a hybrid. The desktop toolchain compiled nine freestanding functions, generated EC01 contracts through Humboldt, checked the contracts and adopted the x86-64 object into a native Canary artifact. Canary accepted all nine and rechecked the artifact. The same C source was compiled independently to wasm32. The game instantiates this module and a second bridge module from inline bytes with no server, native host or WebAssembly imports. The shipped path uses them for distances, movement frontiers, firing checks, health, threat, shell damage, action spending, order dispatch, visibility and pacing.

Humboldt compiles dispatch.hn into actual HB03. The linker translates the fixed eight-byte integer packet subset used here into WebAssembly. It handles the compiler’s shared terminal return and forward branches with bounded arithmetic. It is specific to this dispatcher. JavaScript still owns state, animation queues, path reconstruction, the DOM, WebGL and sound. Python builds the assets and page. Heliograph’s original Canary mesh validation routines retain the project’s JavaScript translation.

- 192 native Canary calls and 288 native Humboldt packets matched browser-module exports in Node. The native adoption checks apply to the native object. They do not establish cross-compiler equivalence.
- Two 49-command campaigns matched a separate JavaScript implementation of the kernel interfaces after every command, including the cues. All 5,929 coordinate pairs, 4,543 sight lines, 472 obstacle and route comparisons, 640 activation cases and 96 refusal combinations were checked.
- Nine paired Node 26 trials, 40 campaign replays per batch, returned median times of 3.469 ms per campaign in the JavaScript control and 3.450 ms with Wasm. That difference is small compared with timing variation. The control shares the new orchestration and is not the historical game. The large frame-rate gain is consistent with lower rendering cost.
- Emperor and Splendida checked 12 unsigned boundaries with one-higher negative controls. Emperor accepted the shapes of three P64 tables and Splendida checked correspondence to the FT01 sources. Three swaps remained valid shapes and failed correspondence. A separate test compared 3,072 defined cells and 393,216 folded transitions against scalar expectations.
- Lean 4.19 checked Orders.lean and Siege.lean, including action bounds, capture persistence, fixed aim, cancellation and the reload gap. These are abstract model results. They do not prove the browser implementation.

## Campaign and geometry

The 59 walkable squares connected in all 3,422 ordered pairs on the open board. Eight of ten Regular and three of ten Veteran scripted variants won. Both crossing preferences reached the victory dialog on turn 10 through Chrome clicks and keys. Save reload, defeat, retry and replay were checked. The test scripts accelerate animation and do not estimate a human win rate.

The siege suite covered 756 ordered pairs of far-bank placements plus direct, adjacent, empty, canceled and reloaded shots on both difficulties. A real late-game save was reloaded with the lock intact. One initial warning panel overlapped the objective at 1024×768. After adjustment, no panel or landing conflicts were found at the five tested alert sizes. Seventeen erratic-input checks passed, including 1,080 seeded camera actions, six sizes and 56 destination picks.

Blender reopened all four scenes with 88 mesh datablocks. The packed file adds 13 reduced derivatives. Every one of 143,819 vertices was inside its recorded bound. Tests sampled 802 directed movements, 1,166,800 base points against approximate platform tops, and 24 weapon headings beside dice. No sampled penetrations were found. Across 1,000 seeded cameras, 70,000 object classifications and 3,272,000 vertex projections, none of the 1,786,863 visible points belonged to a discarded object. This does not exhaust all poses, occlusions, falls or weapon-to-weapon contacts.

The project’s original design references, blind observations and ACR record are preserved in checks/reference/First-pass.md. These reviewers saw the original game. The new tests are automated and visually inspected. Other browsers, mobile hardware and frame rates above 60 Hz remain unverified. The local Lattice history adds Siege and Redline locks to the earlier Plan, Casting, Playtest and Dispatch milestones. Existing authorship and rights notices are in src/upstream/Origin.md.

