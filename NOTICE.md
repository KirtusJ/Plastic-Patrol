# Credits and notices

Plastic Patrol is a project by Kirtus Justus. Codex assisted with implementation, Blender modeling, testing, and publication. The models and desk scenes in this release were built in Blender. The score is bundled in `art/Tape Creek.mp3`. The contact sounds are synthesized at play time.

The promotional [box art](brand/box-art.png) was generated with OpenAI image generation for this game. The board screenshots come from the running game. The cover is separate from the runtime artwork.

## Engine and tools

- The renderer and packed mesh format build on Kirtus Justus’s Heliograph work. [Origin.md](src/upstream/Origin.md) is the retained provenance note from Sunskip 64. Its launcher, Linux and guest image references describe that upstream project.
- The original Heliograph source carries a proprietary notice. No new project-wide license is granted in this release.
- The [Canary](src/upstream/Canary-MIT.txt) and [Humboldt](src/upstream/Humboldt-MIT.txt) component notices are reproduced in full. They apply to their respective components.
- The repository includes compiled WebAssembly modules, packed tables, source material and check results. External compilers, Blender, Chrome and Playwright are separate tools. System fonts are used when available.

See [the development guide](docs/Development.md) for the exact boundaries of the offline build and the optional tooling.
