# Plastic Patrol | Native 1080p investigation

## Result

Four runs of the final offline build submitted **16,060 full-resolution draws** in about 270 seconds. There were **zero intervals at or above 100 ms**, using both animation timestamps and the measured time between callbacks. The longest animation interval was 66.7 ms. The longest callback interval was 71.0 ms. Abrupt wheel changes still cost occasional refreshes. This is close to 60 Hz on the tested system. A permanent 60 FPS lock is unproven.

| Final recording | Duration | FPS | p95 | p99 | Worst | Over 25 ms | At least 100 ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| Erratic wheel, GPU queries | 45 s | 58.90 | 16.9 | 33.3 | 50.5 | 49 | 0 |
| Erratic wheel, queries off | 90 s | 59.01 | 16.9 | 33.3 | 49.9 | 88 | 0 |
| Repeating sweep | 45 s | 60.03 | 16.8 | 16.8 | 17.7 | 0 | 0 |
| Big Red aiming, erratic wheel | 90 s | 59.94 | 16.8 | 17.0 | 66.7 | 6 | 0 |

Intervals are in milliseconds. 143 of 16,056 intervals exceeded 25 ms, about 0.89%. Runs are separate. The two 45-second comparisons use the same input generators as the previous build forced to full resolution.

| Native 1920 × 1080 | Earlier FPS → final | Intervals over 25 ms | CPU submission p95 | GPU p95 |
|---|---|---|---|---|
| Erratic, 240 pulses/s | 55.83 → 58.90 | 182 → 49 | 3.9 → 2.1 ms | 16.43 → 13.22 ms |
| Sweep, 120 pulses/s | 58.01 → 60.03 | 87 → 0 | 3.9 → 2.0 ms | 15.86 → 13.41 ms |

The largest measured improvement in the erratic test was a 73% reduction in intervals over 25 ms. Host load changed during the tests, so the paired observations combine renderer changes and scheduling variation. A separate 25-second control with drawing suppressed ran at 60.03 callbacks/s. Its draw count was zero.

## The original four stalls

The archived 45-second capture is **checks/performance/sustained.json**. Its 2,652 samples came from the previous build at about 81% scene scale on each axis. The 1080p HUD stayed sharp. Comparing its FPS directly with a full-resolution run would hide that difference.

| Frame index | End time from first sample | Interval | CPU submit before → after | Draw calls before → after |
|---|---:|---:|---|---|
| 1832 | 30.750 s | 116.8 ms | 1.1 → 1.5 ms | 211 → 220 |
| 1835 | 30.917 s | 133.2 ms | 1.8 → 1.5 ms | 220 → 220 |
| 1836 | 31.200 s | **283.2 ms** | 1.5 → 2.5 ms | 220 → 220 |
| 1837 | 31.333 s | 133.1 ms | 2.5 → 0.8 ms | 220 → 113 |

A 50.1 ms gap immediately preceded the cluster. The four large interruptions occurred in one 699.4 ms span, measured from the last timestamp before the first large gap through the end of the fourth. The 283.2 ms interval spanned about 17 refresh periods. Both bordering draws had **220 calls, 205,920 triangles and the same render scale**. There was no visible resolution transition or surge in submitted geometry at that point. The recorder measured the render submission within each callback. It could not time every activity between callbacks.

The earlier log recorded zero long tasks. It lacks GPU timestamps, compositor scheduling events and a simultaneous system timeline. No offline analysis can identify the exact cause of the original 283.2 ms interval from those columns. Delayed browser scheduling under host contention is a plausible explanation. A driver stall or an unobserved browser pause remains possible. There is no evidence here for attributing the gap to a particular process, garbage collection, WebAssembly or Python.

## What reproduced

A development run with the first desk shader caught a **199.9 ms** animation interval at 85.686 seconds. Inspect frame 5122 of **checks/native/oakLate.json** and the matching entry in **checks/native/stalls.json**.

- Neighboring submissions took 0.6 and 0.9 ms. Asynchronous GPU timings were 10.72 and 10.08 ms. The wall-clock interval between those two actual callbacks was 104.1 ms. The first callback was already about 108 ms behind its animation timestamp.
- The page heartbeat paused for 124.7 and 105.5 ms. Two long tasks lasted 118 and 103 ms. A separate Node heartbeat was delayed 360 ms across this interval. Its gap began between CPU polls. The surrounding host samples showed zero added idle CPU time.
- The first recorder shared the Node timing thread with Windows CPU counters. Those calls were sometimes slow. The final recorder polls in a separate worker. The correlation in the earlier run is evidence of wider pressure, with no proof that the two incidents share a cause.

In the **final** Big Red run, frame 55 recorded a 66.7 ms animation interval. Chrome's long-animation-frame entry spanned 72.2 ms. Rendering started 66.2 ms into that entry, with zero reported blocking time and no listed slow scripts. Neighboring submissions took 2.2 and 3.3 ms. The corresponding GPU queries took 12.10 and 11.12 ms. The page timer kept ticking. The host recorded no additional idle time over the surrounding sample. This localizes most of that delay to the wait for a rendering opportunity. It cannot identify the process responsible.

## Renderer changes

- Heliograph now renders every board frame directly to the full canvas-sized scene target. The secondary motion framebuffer and timing-based scale transitions are gone. The existing packed cadence table is preserved for binary compatibility. It no longer controls scene resolution.
- Convert each packed Blender vertex from the original 9-byte representation to a 12-byte GPU-aligned representation once at upload. WebGL fetches signed coordinates and normalized normals directly. This spends three extra bytes of vertex storage per vertex on the GPU.
- Reuse submission slots and transform matrices across frames. Cache material classes at upload. Use specialized shadow and game-board programs. Retain the perspective inspection lens and the original meshes.
- A dedicated program handles the oak surface at the origin. Constant lighting work moves to the vertex stage. Grain stays in a prefiltered texture and moving shadows still come from the 3D light camera. The wide oak pass fell from a median 5.491 to 1.422 ms between two isolated stages. The final run measured 1.367 ms. The close ruler pass moved from 0.746 to 0.518 ms after reusing the grain texture. Measurements are per batch and must not be summed as frame totals.

## Measurement boundaries

Chrome 159.0.8154.113 on Windows with Intel UHD Graphics, ANGLE D3D11, hardware WebGL 2, 1920 × 1080 viewport, device pixel ratio 1, offline, headless and muted. The board was already loaded. A 2.2-second warm-up precedes each test. Every new sampled scene target measured 1920 × 1080, scale 1. No missing draws, uncollected GPU queries, disjoint timer results, game-state changes or WebGL errors appeared in the four final captures.

The erratic generator changes direction every 2–31 pulses, varies wheel magnitude and pointer location, and adds occasional sharp reversals. Events are batched by elapsed time with a fixed seed. Real frame timing changes the grouping of events. This is synthetic browser input. The sweep reverses every 600 ms. These tests exercise camera movement on the initial board and a live late-game warning. They do not measure physical monitor presentation, hardware wheel latency, combat animation throughput, title or display-case cadence, cold start, other browsers, mobile GPUs or higher refresh rates. Sound remains available during play.

FPS uses the number of intervals divided by the time between the first and last frame timestamps. Read **checks/native/stalls.json** for strict thresholds, callback-time comparisons and overlap with other clocks. The earlier summary used a small tolerance around 50 ms. Recomputing from the stamps includes a 50.1 ms gap in the older run. The four 100 ms stalls are unchanged. **checks/native/oakStage*.json** are intermediate builds kept for audit. Each run records the hash of its tested page.

## Build and authoring

The runtime was already browser-only. Removing Python changed the build and test workflow. It cannot explain a change in browser frame times. Node now translates the Heliograph validator, assembles the HTML, links the experimental compiler outputs, checks packed-table counterexamples, generates the viewer and packages the kit. The only Python file in the new kit optionally opens one of the offline pages. Blender originals and packed meshes remain available. The former procedural Python authoring scripts are in the earlier kit and a local backup. The installed Lattice workbench continues to use its own external runtime for recording revisions.

The same nine C kernels were adopted into the native Canary reference and compiled separately to WebAssembly. Humboldt produces HB03 packets for the restricted dispatcher. The linker lowers that dispatcher into the second WebAssembly module. JavaScript owns the browser interface, camera, scene submission, animation and campaign orchestration. Rebuilding via Node reproduced both prior Wasm binaries byte for byte. The differential suite matched 192 native Canary cases and 288 Humboldt packets. Emperor and Splendida checked 12 predicate boundaries, the corresponding negative cases and three packed tables. The supplied Lean models are unchanged. These checks cover the tested domains, with no general compiler-equivalence claim.

## Browser trace

A separate 25-second Chrome tracing session measured 59.79 FPS with five animation intervals over 25 ms. This diagnostic carries additional instrumentation overhead and is excluded from the main four runs. **checks/native/nativeTrace-events.json** aligns Chrome events with the in-page clock through a shared performance mark.

- At sample 329, a 50.3 ms gap overlapped a 53.17 ms command-buffer flush on Chrome's GPU process raster thread. Chrome reported 50.39 ms of thread CPU time in that span. Two nested end-of-raster flushes took 18.07 and 13.80 ms. Neighboring WebGL queries were 6.47 and 6.42 ms. There is evidence of work in browser rasterization beyond the board shader. The capture cannot assign that work to a specific page element.
- At sample 194, a 33.5 ms interval coincided with a 33.14 ms swap-buffer span. Asynchronous GPU timers can report work several callbacks later. Matching solely by the nearest individual query would miss this.
- Chrome recorded four major collections and one minor collection on the renderer main thread. The longest lasted 18.39 ms. None overlapped those five intervals. This rules out those recorded GC spans for these particular misses. It provides no retrospective GC timeline for the original 283 ms gap.

The trace summaries retain the event names and timing. Nested spans include their children. The compressed raw Chrome captures stay in the local working area. The previous-build exploratory trace includes warm-up because it predates the shared clock marker.

## Regression checks

- The file-based Chrome campaign ran 49 orders and reached victory on turn 10. Save reload, replay, defeat, retry and a saved Big Red attack were exercised. The gunner warning was checked at five widths.
- All 17 erratic-input assertions passed. The test included 1,080 seeded operations, 387 wheel events, six viewport changes and 56 board picks. It reported zero mismatched picks, WebGL errors or browser exceptions.
- Nine controlled views used a 1920 × 1080 rendering surface sampled to 960 × 540. Draw and triangle counts matched the previous release in each pair. The largest mean absolute RGB difference was 4.97 levels out of 255. The change in wood shading is visible. These are sampled comparisons, with no pixel-identity guarantee.
- The geometric checks cover 143,819 packed vertices, 1,000 camera positions, 70,000 casting classifications and 3,272,000 projections. Movement checks sample 802 paths and 1,166,800 base points against approximate platform tops. They cover representative placements and headings.
- The report offers a close-up of the four original stalls, complete raw timing downloads, a cancel control and an isolated test at the current window size. The local test uses synthetic input in a sandboxed copy. Timing results stay on the device.


- The five tested board layouts reported zero offscreen cells, hidden selectable cells, picking failures or WebGL errors after reset. The motion sampler found no base penetration or weapon-to-die conflict. The rule comparison covered 4,543 sight checks and 472 path checks. Eleven of twenty scripted campaigns won across both difficulties.
- The offline viewer passed switching, early cancellation, completion and CSV export in Chrome. Its isolated 1366 × 820 smoke test completed with no external requests and no script errors. That smaller-window result is excluded from all 1080p measurements.

The active build is pinned by the Native lock in Lattice. Earlier release history and authorship are preserved in **checks/reference/** and **src/upstream/Origin.md**.
