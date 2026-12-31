# Plastic Patrol · Night Mail

## What changed on the desk

Mission 02 is available from the title screen and from a Tape Creek victory. The four Greens escort a wind-up engine across the sorting desk. Each striped crossing connects the two banks and also serves as a stop signal. Standing in the way buys time to set up a shot, but it delays the train and the heal. Both armies can hold it up. Once the line clears, the engine changes which direct shots are possible. Sarge can lob a grenade over it. The engine has its own entry in the collection.

I interpreted the phone experiment as roughly 170% of the original length. The 11 × 7 grid becomes 19 × 7, or 172.7% on the long axis. A quarter-turn in portrait puts the start and finish along the long edge of the screen. The board uses 97 walkable cells and three crossings. With the entire railway visible on a small screen, zooming in helps with individual orders.

The assembled Blender file contains 311 objects. The workshop and exported geometry accompany it. The cover shot uses the in-game renderer with a posed squad and a close camera. Neither the shot nor a flat backdrop stands in for the board.

## Big Red's firing solution

The old one-cell radius charged the same price for a corner as a square immediately beside the target. That punished moving diagonally out of a cluster even when a soldier gained more distance. I kept a predictable, fixed 3 × 3 footprint and a full Green turn to react. A corner is now a glancing hit. The shot still ignores cover, and knocking the gunner over cancels it.

| Green position | Regular HP lost | Veteran HP lost |
| --- | ---: | ---: |
| Red center | 8 | 9 |
| Four sides | 5 | 6 |
| Four amber corners | 3 | 4 |
| Beyond the marks | 0 | 0 |

The center can still drop a healthy signaller on Regular. New aim orders carry a flag so that an older save with an incoming shot resolves at the damage already promised. The warning and squad cards make the risk visible. Press B to frame the gunner and the impact together. An occupied Tan square no longer predicts damage to the Tan. Victory suppresses a stray last targeting order.

**checks/blast-audit.json** covers 34,888 center and destination combinations across both difficulties and both boards, comparing each with the original behavior. On Regular, summing hypothetical damage over playable destinations gives 1,922 → 1,650 for Tape Creek and 3,086 → 2,666 for Night Mail. This measures the footprint, not expected casualties. An unobstructed captain has at least two single-move escape choices from every legal center on both maps. Other soldiers and spent actions can still trap him.

## Playtest findings

- A first pass on Night Mail let a fast squad pre-position for a nearly instant ending. The initial simulation won 10 of 10 Regular variants and 9 of 10 Veteran variants. Patrols now respond to the first two departures. The train blocks direct fire. The handoff gets its own moment at the last stop.
- The same scripted tactics on the final layout won 10 of 10 Regular games in 7–10 turns and 3 of 10 Veteran games. Passing every turn lost. These are deterministic strategy variants. Human win rates are unknown, and Veteran is demanding.
- In offline Chrome, a 56-order replay reached victory on turn eight. It exercised the targeting and command handlers with animation time accelerated, resumed with a live bazooka warning and preserved Tape Creek's save across a reload. No browser errors or network requests were recorded. See **checks/mail-browser.json**.
- Initial framing and picking passed at 320 × 568, 390 × 844, 844 × 390, 1024 × 768, 1366 × 768 and 1920 × 1080. These are desktop browser viewports. Actual phone touch precision and sustained mobile GPU performance remain unmeasured.
- All 9,312 distinct ordered pairs of open railway cells connected. All three signals waited for either army and released after clearance. The station tests also exercise line of sight and the handoff. Movement checks sampled 1,764,000 points on Night Mail and 1,166,800 on Tape Creek with no footing failures. These checks cannot exclude every possible mesh overlap during play.
- **checks/chaos.json**, **checks/red.json** and **checks/performance/lab.json** cover irregular inputs, warning layout and the offline test viewer.

## Native 1920 × 1080

Real animation callbacks in muted headless Chrome, Intel UHD via ANGLE D3D11, device pixel ratio 1. Synthetic rapid wheel changes stress the camera. All six runs stayed at full backing resolution. The frame data counts intervals, including long ones, after warm-up.

| Scene | Seconds | Mean FPS | 95th ms | Worst ms | Over 25 ms | At least 100 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Tape Creek, erratic | 45 | 59.39 | 16.8 | 49.9 | 28 | 0 |
| Tape Creek, sweep | 45 | 59.37 | 16.8 | 50.3 | 28 | 0 |
| Night Mail, erratic with GPU timers | 45 | 58.70 | 17.2 | 116.4 | 49 | 1 |
| Night Mail, erratic without GPU timers | 45 | 59.14 | 16.9 | 50.0 | 38 | 0 |
| Night Mail, Big Red aiming | 35 | 59.20 | 16.9 | 49.9 | 28 | 0 |
| Night Mail, Big Red aiming, extracted build without GPU timers | 60 | 58.86 | 17.0 | 116.6 | 52 | 1 |

Two gaps exceeded 100 ms across 16,249 intervals. In **trainZoom** at about 38.08 s the draw count held at 347 and triangles at 234,117. Adjacent CPU submissions took about 2 and 3.6 ms, with GPU samples around 8–9 ms. The input batch spanned about 81 ms. An independent host heartbeat also paused for about 216 ms. These observations suggest a scheduling delay, but do not isolate its cause. The first run without GPU queries stayed below 100 ms. A later 60-second run of the extracted game, also without GPU queries, reached 116.6 ms. GPU queries therefore cannot account for both observations. This build does not guarantee locked 60 FPS or measure physical display presentation.

Open **outputs/Performance.html** in the kit to explore the first five traces and run a local test. The [complete table](docs/1080p.csv) includes the sixth run. Raw runs are **creekZoom**, **trainSweep** (Tape Creek), **trainZoom**, **trainPlain**, **trainThreat** and **kitCheck** under **checks/native/**. Historical comparisons include the original 283 ms interval. See **checks/reference/Native report.md** for that investigation.

## Implementation boundaries

The existing Heliograph renderer, Canary and Humboldt modules, Emperor and Splendida checks and packed tables carry forward. Tape Creek retains its packed route implementation. The 133 railway cells exceed its two 44-bit masks, so a width-aware JavaScript breadth-first search handles this board. Larger distances also need wider arithmetic. The WebAssembly action and damage rules remain shared. The new diagonal adjustment changes the shell input by two points. **src/Mail.lean** checks the mathematical damage cases and station rule separately from the JavaScript tests. The proof applies to that model, not the entire runtime.

The Node build embeds both boards, sound, geometry and WebAssembly in one offline page. The optional browser launcher is the only Python source in the kit. See [the field guide](docs/Field-guide.md#reproduce-a-timing-run) for the reproduction commands. Lattice tracks the revision and evidence in **checks/Desk.sqlite**.
