# Plastic Patrol field guide

[Play online](https://kirtusj.github.io/Plastic-Patrol/) · [Download for offline play](https://github.com/KirtusJ/Plastic-Patrol/releases/latest/download/Plastic-Patrol.html) · [Project guide](Development.md)

Open the downloaded **Plastic-Patrol.html**, or **outputs/Plastic Patrol.html** in the kit, in a hardware-accelerated browser with WebGL 2 and WebAssembly. Chrome on Windows was tested. It runs offline. No install, server, account, gamepad or network is needed. A mouse and a landscape window are recommended. The Windows edition uses the system Stencil and Bahnschrift faces when available.

### 01 · Tape Creek

A desk is divided by a strip of painter’s tape. Three Green soldiers are standing between the kitchen and a small army of Tans. Get a Green to the radio, recruit Fuse, cross the creek, knock out the wind-up tank and plant a flag on the World Atlas. Hold the red book through two consecutive Tan turns.

### 02 · Night Mail

Choose **Night Mail** on the title screen or continue after Tape Creek. All four Greens deploy beside a wind-up engine. Send it through A and B, take down Big Red, then open C and meet the engine at the envelope. Every departure heals the squad by 2 HP. A signal stays open if a toy is standing on its crossing. Move the Green or topple the Tan to clear it. Watch the engine change your firing lanes. A grenade can fly over it.

On a phone the board turns so the railway runs vertically. Drag along the line, zoom in for a closer look and use the warning to find Big Red when he takes aim. Both missions have their own autosave and checkpoint.

### Reading the bazooka

On Tape Creek, **Big Red** arrives on the Tan turn after the tank falls. On Night Mail he intercepts the train after Signal B. Look for the red helmet band and the flared bazooka. He chooses a firing position based on your formation. A broken red sight marks the exact aim point and corner marks show the blast footprint. Hover over a marked square to see the damage. Use **B** or click the warning to frame the attack. Press **R** to pull back.

You have a full Green turn before the shot lands. Leave the red area or topple Big Red. His aim stays fixed even when everyone moves away. A direct hit costs 8 HP on Regular or 9 on Veteran. The four squares beside the center take 5 or 6 HP. The amber diagonals take 3 or 4. A shot already aimed in a save from the previous edition retains its original damage through impact. Tank buster from Fuse and Flint’s Deadeye can help stop him. The blast ignores cover. The gunner needs another aiming turn before he can fire again.

### Your first turn at Tape Creek

Pick Sarge, press Space for his grenade, then click the Tan closest to the green book. Select Pip and move toward the gold radio ring. Finish a move inside the ring to call in the fourth soldier. Choose either ruler for the crossing. The other is worth a medal and a second squad heal.

Each Green gets two actions. Move twice or combine one move with one attack in either order. A special replaces that turn’s attack. Hover to preview range, cover and damage. Pip can heal the squad. A supply box restores one injured Green. End the turn to let the Tans respond. If you lose, retry the current order.

| Input | Command |
| --- | --- |
| Click a model or its card, 1–4, Tab | Select a soldier or cycle those with actions |
| Green brackets, red rings | Move or fire at a marked Tan |
| Space, right-click | Ready a special or cancel targeting |
| Enter | End the turn |
| Drag, WASD | Pan |
| Right-drag, Q / E | Orbit the board. A vertical right-drag adjusts elevation |
| Wheel, + / − | Zoom |
| B | Frame Big Red and the target while a shot is pending |
| C, R | Inspect the selected model or reset the camera |
| V, H | Service medals or field manual |
| Esc, M, F | Pause, mute, fullscreen |

The browser saves each resolved action locally. The GitHub Pages edition has its own saves. Return to the same file in the same browser profile to resume. Moving the file, private browsing or clearing site storage can make the save unavailable. Veteran difficulty is in the title manual or new campaign prompt. The pause menu has a separate music toggle. The model collection lets you rotate, recolor and animate the physical castings, including the tank turret. Open Model collection and use the left arrow once to see Big Red immediately.

## Test the frame rate

Open [the offline performance viewer](https://github.com/KirtusJ/Plastic-Patrol/releases/latest/download/Performance.html) or **outputs/Performance.html** in the kit. Compare seeded wheel reversals and repeating sweeps at 1920 × 1080. Inspect the original 283 ms hitch or the five runs for this edition. Point at a trace to see a single interval. The CSV button exports the selected rows. **Run zoom test here** plays a muted copy for 10 or 45 seconds after warm-up, on either board with the current window size. The isolated copy never reads campaign saves.

For the closest match, use a 1920 × 1080 browser content area at device pixel ratio 1. The game caps its backing buffer at 1920 pixels wide and 1200 high and its pixel ratio at 1.6. Board rendering stays at the full backing size as the camera moves. The test reports the actual buffer dimensions. Other windows, applications and refresh rates affect the result.

## In the kit

- **outputs/Night Mail.blend** contains the assembled railway. **art/Night Mail.blend** contains its castings. **art/Mail.hg**, **art/Mail.json** and **art/MailScene.json** supply geometry and placements. **outputs/Night Mail.png** is a staged close-up from the offline renderer.

- **outputs/Tape Creek.blend** contains the assembled map, the title scene, the casting workshop and the gunner display. **art/Patrol.blend** is the editable workshop. The packed geometry in **art/Patrol.hg** contains 88 original mesh parts and 13 reduced derivatives across 33 assets. **art/Scene.json** stores placements.
- **outputs/Patrol Preview.mp4** and **outputs/Big Red.png** are retained from the preceding release. The video uses directed camera cuts and fixed time steps. Use the live game for performance checks.
- **REVIEW.md** covers the timing investigation, evidence, tests and limits. **checks/native/** contains the raw measurements and stall summaries. **outputs/Native traces.csv** contains frame intervals for the report.
- **checks/Desk.sqlite** and **checks/Desk.json** carry the Lattice history and release locks. Historical records reference older build tools and evidence. **checks/reference/** includes the previous pages and notes for comparison.
- **src/upstream/Origin.md** documents the local Sunskip and Emperor sources. Existing notices and rights remain in force.

## Rebuild

Run from the extracted root. The normal build uses the Node standard library. Node 26.15.0 was tested.

~~~sh
node src/build.cjs
node src/lab.cjs
node src/package.cjs
~~~

The first command bundles the game using the included Blender export, score, Heliograph adapter and both WebAssembly modules. The second rebuilds the report and validates recorded game hashes. Rerecord the relevant profiles if you change the game. The third writes a kit with SHA256SUMS. None of these commands needs Python, a network connection or a server.

Opening the HTML directly is sufficient. The only Python source in this kit, **src/browser_bridge.py**, optionally opens the game in your default browser. Add **--lab** to open the measurements instead or **--print-url** to print the file URI. This bridge is never started by either page.

The [Blender files](Development.md#model-sources) are the editable art sources. The browser build uses their pre-exported meshes. Editing a Blender file alone does not update the game.

## Reproduce a timing run

The browser checks use Chrome and playwright-core installed for Node resolution. Make **work/native** for scratch captures. Use a new tag to preserve the shipped measurements.

~~~sh
node checks/probe.cjs localMail 45 mail "outputs/Plastic Patrol.html" plain
node checks/probe.cjs localThreat 35 mail-late "outputs/Plastic Patrol.html" gpu
node checks/probe.cjs local 90 erratic "outputs/Plastic Patrol.html" plain
node checks/probe.cjs localGPU 45 erratic "outputs/Plastic Patrol.html" gpu
node checks/probe.cjs localLate 90 late "outputs/Plastic Patrol.html" gpu
node checks/probe.cjs previous 45 erratic "checks/reference/Big Red.html" gpu
node checks/probe.cjs localTrace 25 erratic "outputs/Plastic Patrol.html" trace
node checks/chromium-trace.cjs localTrace
node checks/hitches.cjs
~~~

Use **sweep** in place of **erratic** for the oscillating 120 Hz input. **blank** disables rendering for a scheduling control. The probe forces the earlier game to its full-resolution target unless you choose **adaptive**. **trace** adds DevTools overhead and writes the compressed stream under work/native. The portable kit includes compact event summaries. Durations are in milliseconds. Per-run column names are stored alongside the raw rows. The stall summary recomputes strict thresholds from consecutive timestamps.

## Optional development checks

- Use **node checks/mail.cjs**, **node checks/stations.cjs**, **node checks/blast-audit.cjs** and **node checks/mail-footing.cjs** for the railway and blast rules. Run **node checks/mail-browser.cjs** to check the campaign in offline Chrome. Check the added model with **lean +leanprover/lean4:v4.19.0 src/Mail.lean**. Run **node checks/release.cjs** after packaging to extract, verify and rebuild the ZIP.

- Run **node checks/campaign.cjs**, **node checks/compare.cjs**, **node checks/visibility.cjs**, **node checks/footing.cjs** and **node checks/siege.cjs** for rules, projection, contact and late-game checks.
- Run **node checks/browser.cjs 5** to play through with clicks and keys. Use 1 for the other crossing. **checks/chaos.cjs**, **checks/red.cjs**, **checks/recovery.cjs**, **checks/visual-native.cjs**, **checks/surfaces.cjs** and **checks/lab.cjs** also run under Node. These write fresh logs and captures. Only pass **--capture** to surfaces if you want to replace the placement snapshot.
- The prelinked Wasm binaries are included. To regenerate the native reference and browser modules, use **node src/backend/toolchain.cjs**. The **adopt** and **link** arguments run just the corresponding phases. **node checks/backend.cjs** runs the native comparisons. Optional tools are external. Configure ZIG (0.14.1), CANARY, HUMBOLDT, EC01 (the contract directory), EMPEROR, SPLENDIDA_EXE, EMPEROR_PACKED, SPLENDIDA_PACKED, P64 (p64-windows.bin) and WAT2WASM (the wabt Node CLI script) as absolute paths. See **src/backend/toolchain.cjs** for fallback paths.
- Build the included Emperor recognizer with **rustc --edition 2021 -O src/upstream/check.rs -o work/emperor.exe**. The linker includes predicate checks and packed-table mutation tests. Check the separate models with **lean +leanprover/lean4:v4.19.0 src/Orders.lean** and **lean +leanprover/lean4:v4.19.0 src/Siege.lean**.
