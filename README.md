[![Plastic Patrol box art. A green sergeant leads his squad past a wind-up train under a desk lamp.](brand/social-preview.jpg)](https://kirtusj.github.io/Plastic-Patrol/)

# Plastic Patrol

The river is painter’s tape. The bridges are rulers. The tank is very much a problem.

Take command of four green army men in a **single-player, turn-based tactics game** built on a real 3D tabletop. Find a way across the desk, outwit the Tans, and get the last letter home before lights out.

**[Play in your browser](https://kirtusj.github.io/Plastic-Patrol/)** · [Download the game · 6 MB](https://github.com/KirtusJ/Plastic-Patrol/releases/latest/download/Plastic-Patrol.html) · [Watch the Tape Creek preview](https://github.com/KirtusJ/Plastic-Patrol/releases/latest/download/Tape-Creek.mp4) · [Field guide](docs/Field-guide.md) · [Developer kit](https://github.com/KirtusJ/Plastic-Patrol/releases/latest/download/Plastic-Patrol-Kit.zip)

For offline play, open the downloaded HTML in a browser with WebGL 2 and WebAssembly. The models, music, and both missions travel in that one file. Each mission saves separately. The website and the downloaded file keep different saves, so return to the same address or file in the same browser profile.

## Two missions on one desk

| 01 &nbsp; Tape Creek | 02 &nbsp; Night Mail |
| --- | --- |
| [![Tape Creek gameplay with bridges over a blue tape river](docs/media/tape-creek.jpg)](docs/media/tape-creek.jpg) | [![Night Mail gameplay with a brass wind-up engine and three crossings](docs/media/night-mail.jpg)](docs/media/night-mail.jpg) |
| Get Pip to the radio, bring in Fuse, and pick a crossing. Topple the wind-up tank and hold the World Atlas for two enemy turns. | Escort the train through three signals. A single toy on a crossing can hold up the entire railway. The engine also blocks direct fire. |

Both missions are available from the start. Try **Tape Creek** first to meet the squad. Open **Model collection** on the title screen to rotate the castings, change their color, and see them move.

## Your first turn

1. Pick **Sarge**. Press **Space** to ready a grenade, then click a Tan beside the green book.
2. Select **Pip** and move toward the radio. A Green must finish a move inside the gold ring to call in **Fuse**.
3. Put **Flint** where he has a clear shot. Each soldier can move twice or move and shoot in either order. Press **Enter** to end the turn.

Drag to pan, scroll to zoom, right-drag to orbit, and press **R** to see the whole board. Press **H** for the manual. [All controls](docs/Field-guide.md#your-first-turn-at-tape-creek) · [Portrait view](docs/media/portrait.png)

<details>
<summary><strong>When Big Red takes aim</strong></summary>

![An incoming bazooka shot marks Pip’s position and shows the damage before the turn ends.](docs/media/incoming.jpg)

Press **B** to see the gunner and the blast together. You have a full turn to scatter or take him down. His sight stays where he put it. A direct hit on Regular deals 8 damage, the sides take 5, and the amber corners take 3. Cover cannot save a soldier who stays inside the blast.

</details>

## Under the lid

The soldiers, books, bridges, and railway were modeled in Blender. The Heliograph renderer draws the board in WebGL 2. JavaScript handles the campaign and animation, with WebAssembly modules for shared rules and camera work.

| Looking for | Where to start |
| --- | --- |
| Playable game in a checkout | [outputs/Plastic Patrol.html](outputs/Plastic%20Patrol.html) |
| Editable scenes | [Tape Creek](outputs/Tape%20Creek.blend) · [Night Mail](outputs/Night%20Mail.blend) · [Casting workshops](art/) |
| Source and tests | [Project guide](docs/Development.md) · [Game rules](src/tactics.js) · [Checks](checks/) |
| Frame times and playtesting | [Audit](REVIEW.md) · [Six 1080p runs](docs/1080p.csv) · [Offline performance viewer](https://github.com/KirtusJ/Plastic-Patrol/releases/latest/download/Performance.html) |
| Release history and artwork | [Changelog](CHANGELOG.md) · [Brand files](brand/) · [Credits and notices](NOTICE.md) |

To rebuild from the repository root with Node.js, run `node src/build.cjs`. The normal build uses only the standard library.

A game by [Kirtus Justus](https://github.com/KirtusJ). Built with Codex. The banner is promotional artwork. The board images show the game running in Chrome.
