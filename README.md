# STRESSPOINT: Contraption & Crash Foundry

[![Bounty](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![Rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/idinlabs-dev/makefun-physics-sandbox/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![Reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/idinlabs-dev/makefun-physics-sandbox/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)

[Bounty: Make the best physics sandbox game](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)

STRESSPOINT is a 2D physics sandbox set in a multi-tiered industrial test canyon. You are a test engineer in a demolition foundry: snap together motorized stunt vehicles, suspension bridges, counterweight trebuchets, domino towers, and hydro-dams from a build toolbar, then unleash them in live real-time simulation and watch them fly, strain, snap, and collapse. Every beam shows its live stress colour, every fast body trails a dotted trajectory arc and a labelled velocity arrow, every fracture pops a floating impact callout, and a top-right scorecard turns the chaos into an explicit engineering grade.

## How to play

The game boots straight into live simulation — Preset 1 is already mid-action: the rocket-rover is airborne off the launch ramp, the bridge is collapsing under a C4 shockwave, and the dominoes are mid-topple.

- **Build:** left-drag with the Steel Girder or Tension Cable tool to snap beams between nodes. Click any other slot (or press 1–9/0) to select a tool, then click the canyon to spawn wheels, thrusters, hulls, dominoes, C4, wrecking balls, and hydro-bead jets.
- **Grab & fling:** left-drag any live body to grab it on a spring tether.
- **Slice:** right-click any beam, cable, or part to cut it and trigger a collapse.
- **Drive:** A / D or arrow keys drive the wheels. W / SPACE fires rocket thrusters and detonates C4.
- **Bullet-time:** T toggles 0.25x slow motion. R resets to the blueprint.
- **Presets:** F1 bridge siege, F2 trebuchet vs domino citadel, F3 hydro-dam breach, F4 empty blueprint canyon for free building.

Each preset carries an engineering challenge with a live target, a sandbox score, and a rank from F to S. Break your build, read the score, rebuild it better.

## How to run

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No network is needed: the game is vanilla JavaScript with a hand-written Verlet + impulse physics solver, procedural canvas art, system fonts, and synthesized Web Audio. No libraries, no external assets, no external requests.

## Controls

| Input | Action |
|---|---|
| Left-drag | Build girders/cables, or grab & fling bodies (spring tether) |
| Right-click | Slice beams, cables, and parts |
| 1–9, 0 | Select build/spawn tool |
| W / A / S / D or arrows | Drive wheels / pitch in mid-air |
| SPACE | Thrusters + detonate C4 |
| T | 0.25x bullet-time |
| R | Reset to blueprint |
| F1–F4 | Switch presets |
| M | Mute |

## Tech

- `game/index.html` + `game/src/*.js` — 16 single-job ES modules, vanilla JS only.
- `main.ts` — Node 22 stdlib hand-in program: copies `game/` + `screenshots/` to the output directory and writes `dossier.json` via the kit's `buildDossier`.
- Physics: 2D Verlet integration + impulse constraint solver, written from scratch. Stress-coloured truss girders fracture above 5.0 kN. Radial-impulse explosions, domino chains, pendulum wrecking balls, and a capped hydro-bead fluid toy.
- Screenshots: captured at 1280×800 from the live game (see `screenshots/`).

## License

MIT © 2026 Idin Iskandar. See [LICENSE](LICENSE).
