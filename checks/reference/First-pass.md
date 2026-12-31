# Plastic Patrol | Field test record

## Question and scope

The user commissioned a single-player toy-soldier game under ACR with a small, substantial 3D campaign, Blender authorship, a realistic green-plastic finish, animated movement and an eagle-eye camera. They specified Lattice, the Heliograph rewrite, Emperor, Splendida and Lean, then requested two blind reviews and a further erratic-input test. The artifact under review is the self-contained Windows browser edition in this package. Local work only. No external release was made.

Focused ACR, Core 1.0, G1, G5, G6. Personal PCP review package 1.0.17, Core descriptor f15686b385002bf597c2625bc18e98a390531a21ce91f64bdb249f2fe04a86a7. The build was reviewed with retrieved rules, tool-assisted inspection and executed tests. The game, model sources and records are inspectable. The blind assessments used visible behavior. Three separate agent sessions received relayed briefs on the same computer. Their reports are play observations, with shared hardware and tooling. No independent human evaluation or certification is implied.

## Design grounding

- The user's two images anchored the combat poses, thin plinths and stencil identity. The range of roles in the [Tim Mee figure assortment](https://timmeeusa.com/collections/plastic-army-men-figures/products/timmee-army-green-48) informed the different silhouettes. The captain points, Pip carries a radio handset and Fuse braces a launcher. The original shapes were built in Blender Python using lofts, bevels, layered kit and separate weapon parts.
- The combination of diorama strategy and close-up action in [Toy Soldiers HD](https://store.steampowered.com/app/1446160/Toy_Soldiers_HD/) informed the change of scale. Here the player issues alternating orders on a paper-and-wood board. A hop with alternating weight transfer keeps each base joined to its boots. The turntable shows the rigid construction.
- The [Blender camera manual](https://docs.blender.org/manual/en/latest/render/cameras.html) informed the parallel projection used during play. The opening and collection use a perspective lens with depth-based defocus. The board uses matching projection math for rendering and pointer tests. All playable scenery, actors, platforms, objective props, ground markers and projectiles are Blender meshes. Interface labels, health bars and buttons are browser UI.

## Evidence and changes

| Check | Observed result | Limit |
| --- | --- | --- |
| Blender and Heliograph | Reopened three scenes with 80 unique mesh datablocks. Heliograph accepted all 80 parts from 30 assets. A broken vertex count and an out-of-range index were refused. | Rejection tests cover two malformed examples. |
| Route sweep | The rear corner initially had no exit. A crate moved. All 3,422 ordered pairs among 59 free squares connect on the empty map. | In play, other pieces can occupy a path. |
| Clipping | The first pass found 10 tank path penetrations and 21 rifle headings against dice. Restricted the tank to the eastern oak, reduced play dice and adjusted the hop. The new pass found zero sampled penetrations on 648 paths and no weapon conflicts at the checked headings. | 951,200 sampled low-vertex checks at 25 times per path against simplified tops and 24 static headings by dice. This does not cover every triangle pair, recoil, fall, or camera. |
| Camera | An earlier browser run clicked a helmet instead of the landing behind it. Reserved cell centers and cleared stale previews. All 59 starting centers picked correctly in five window tests. | The user can pan the map out of view. R resets it. |
| Balance | A fixed group of 20 scripted games initially won 3. After adjustments, 10 of 10 Regular and 3 of 10 Veteran variants won. The new tank spends one turn deploying. | Deterministic strategies are regression cases, not population estimates. |
| Browser campaign | Chrome on Intel UHD reached the victory dialog at turn 10 using the two approach preferences. Real clicks and keys, fast-forward, saved-state reload, checked final state and replay. Each committed state was compared with the resolver. | This comparison catches UI divergence. Both use the same resolver. The last narrow-screen CSS change was covered separately. |
| Recovery | Passing every turn produced defeat on turn 9. Retry restored the first turn with three Greens. A healthy soldier left a kit, an injured one was restored and consumed it. | Browser storage is local to the profile and file location. |
| Blind play | A fresh player reported first-attempt victory without the manual in six turns, with 6 Tans toppled and 38 squares marched. The victory screen was checked. Their feedback prompted the kit fix and medal panel. | One playthrough on the pre-release build. |
| Blind camera review | The reviewer reached the radio, checked both laptop sizes and inspected the collection. Faint brackets, narrow view cropping and stale hover state led to changes. | Screens were inspected on Windows. |
| Erratic input | Focus could leave a modal with Shift+Tab, and a tiny toolbar overlapped a landing. Corrected both. Final run passed 17 checks, including 1,080 seeded inputs, 12 drags, 24 board-click clusters and 56 accessible destinations at six sizes. | Headless Chrome with mouse and keyboard. Physical touch devices and other browsers remain unverified. |

The **checks** directory contains transcripts, test outputs, scripts, the blind victory screenshot and Lattice records. The empty-board route sweep, specific loss run and malformed geometry controls were deliberate adverse checks. The preview is edited from actual game draws and uses the Sound-generated instrumental. Its frame rate is chosen for the preview and is not a hardware benchmark.

## Technology and limits

The local Sunskip 64 Internet / Palace Duet archive supplied the Heliograph rewrite. The build translates the actual Canary shape and validation functions in **src/upstream/render.txt** into JavaScript. It reuses the HeliographGL buffer uploader, nine-byte attribute layout, signed decoding, post-process triangle, program and texture helpers from **src/upstream/gl.js**. The new adapter adds arbitrary model transforms, two lenses, material capture, wood grain, a depth camera for cast shadows and screen-space occlusion. The browser path has no server or borrowed game meshes. See **src/upstream/Origin.md** for the original authorship and rights. Kirtus Justus created [Heliograph](https://github.com/KirtusJ/Heliograph), [Sunskip 64](https://github.com/KirtusJ/Sunskip-64) and the Emperor family.

Eleven unsigned limits use eight-byte [Emperor](https://github.com/KirtusJ/Emperor) predicates. Both the local reference checker and [Splendida](https://github.com/KirtusJ/Splendida) admitted the selected limits. Each one-higher requirement failed with the expected witness. The game interprets the checked borrow form in JavaScript. Lean 4.19 checked action cost, the two-action bound, the one-attack rule and capture-bit persistence in **src/Orders.lean**. Those theorems cover an abstract turn model. No equivalence proof for the full JavaScript game, graphics or opponent behavior is claimed.

Lattice records four points in the project. Plan fixes the intended game, Casting records the brighter reference, Playtest links the first balance and placement changes, and Dispatch pins the delivered artifacts. The dependency impact outputs identify which checks needed another look.

**Scoped finding — SUPPORTED_IN_SCOPE.** The local build runs the commissioned five-order single-player campaign and the inspected source and checks substantiate the named tools, geometry and interaction paths. Visual likeness and humor are creative judgments. Unrestricted camera motion can temporarily hide a model behind scenery. No universal clipping guarantee is made.
