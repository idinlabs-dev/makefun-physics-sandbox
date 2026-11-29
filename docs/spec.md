# STRESSPOINT: Contraption & Crash Foundry — Build Specification

> **Bounty:** "Make the best physics sandbox game" (`best-physics-sandbox-game-20261129-0300`)
> **Account:** 1 (@idin-keren)
> **Pot:** $100 — top 50 paid (1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6th–14th $2, 15th–50th $1)
> **Field:** 4,241 entries. Final heat takes the top 200 dev-board entries.
> **Deadline:** Mon 30 Nov 2026, 10:00 WIB (2026-11-30T03:00:00Z)
> **Judge:** z-ai/glm-5.3-flash. Criteria in order: (1) complete physics sandbox game shown in screenshots, (2) fun and depth, (3) feel and polish, (4) look and originality, (5) structure (source split into files with one clear job each, named for what they do).
> **Status of this document:** DESIGN/SPEC phase only. No game code is written here. An implementation agent must be able to build the whole game from this spec alone.
> **Sources:** Gemini Argon's winning plan (`~/workspace/makefun-kit/aragon-physics-sandbox-20261129.md`), the full competition rules (`/tmp/physics-rules.txt`), and the submission playbook (`~/workspace/custom-skills/makefun_bounty_submission/SKILL.md`).
> **Hard constraint on sources:** This spec was written from the Aragon plan + the rules only. No previous entry's game code and no kit starter code was read, opened, or copied. Do NOT open `~/workspace/makefun-turkey-v2/`, `~/workspace/makefun-flight-v2/`, any `*-kit/` dir, or any earlier game repo during implementation either.

---

## 1. Game concept (in our own words)

**STRESSPOINT: Contraption & Crash Foundry** is a 2D physics sandbox set in a multi-tiered industrial test canyon. The player is a test engineer in a demolition foundry: snap together motorized stunt vehicles, suspension bridges, counterweight trebuchets, domino towers, and hydro-dams from a build toolbar, then unleash them in live real-time simulation and watch them fly, strain, snap, and collapse.

The core idea that wins pairwise duels: **invisible physics forces are made visible in a single still frame.** Nothing is a plain grey rectangle. Every beam shows its live stress colour, every fast body trails a dotted trajectory arc and a labelled velocity arrow, every fracture pops a floating impact callout, and a top-right scorecard turns the chaos into an explicit engineering grade. A judge looking at one screenshot must instantly see: built parts in motion, a structure mid-collapse or a vehicle mid-flight, a build/spawn toolbar, and a visible result of the player's construction.

There is no title screen, no tutorial modal, no frozen build mode. The game boots straight into a live, mid-action simulation (see §7, the 95-frame pre-step trick).

**What the player does, in one sentence:** build a contraption, press SPACE, watch it break spectacularly, read the score, rebuild it better.

---

## 2. Repo / file layout

Repository root (created at/after the competition opens; public GitHub repo; OSI-approved licence):

```
.
├── main.ts                      # Node 22 stdlib only. Hand-in program (see §9).
├── serve.ts                     # OPTIONAL dev-only static server; serves game/ at
│                                # http://localhost:8080 for local playtesting.
│                                # NOT used by main.ts; never imported by game code.
├── README.md                    # About the game + badges (see §2.1).
├── LICENSE                      # MIT © 2026 Idin Iskandar (full MIT text).
├── .makefun/
│   └── owner.json               # {"wallet": "AEQQUoxgq8fQxLpuyhLa3SfhL47pQDoWDaB3R6xwMGU"}
├── vendor/
│   └── makefun-game.ts          # PENDING — see §2.2. Do NOT extract the kit.
├── game/
│   ├── index.html               # <= 1 MiB. Single page; loads src/main.js as a module.
│   └── src/
│       ├── main.js              # Entry: boot, init(), pre-step, rAF loop, wiring.
│       ├── physicsWorld.js      # Verlet particle/constraint solver + impulse solver.
│       ├── stressJoints.js      # Girders, pins, cables: load, stress colour, snap.
│       ├── vehicleParts.js      # Wheels, suspension springs, hulls, drive torque.
│       ├── rocketThrusters.js   # Thruster force, flame/smoke particles, fuel.
│       ├── explosives.js        # C4 + volatility barrels: radial impulse, shockwaves.
│       ├── dominoesAndBall.js   # Domino slabs, pendulum wrecking ball, paddlewheels.
│       ├── hydroBeads.js        # Hydro-bead fluid spheres: emit, pool, flow, spin.
│       ├── particles.js         # Sparks, smoke, flame, debris, shockwave rings.
│       ├── telemetry.js         # Trajectory arcs, vector arrows, impact callouts,
│       │                        # scorecard computation (collapse %, air distance, score/rank).
│       ├── toolbar.js           # Bottom dock: 10 tool slots, icons, hotkeys, counts.
│       ├── hud.js               # Top bar, presets buttons, scorecard panel, controls pill.
│       ├── presets.js           # Preset 1/2/3 scene builders (exact contents §8).
│       ├── audio.js             # Web Audio API: clanks, snaps, booms, thruster hiss.
│       │                        # Synthesised only; no audio files, no network.
│       ├── input.js             # Mouse build/grab/fling, right-click slice, keyboard.
│       └── render.js            # Canvas drawing: canyon, parts, stress, overlays, HUD.
└── screenshots/
    ├── 01-rocket-rover-bridge-siege.png
    ├── 02-trebuchet-domino-citadel.png
    ├── 03-hydro-dam-breach.png
    └── 04-blueprint-building.png
```

### 2.1 README.md

- One-paragraph description of STRESSPOINT and how to play.
- Badges: bounty link (`https://make.fun/c/best-physics-sandbox-game-20261129-0300/`), licence badge, `makefun` topic note.
- "How to run": `node serve.ts` (or any static server over `game/`), open in desktop Chrome, no network needed.
- Controls summary (same as the in-game Controls Pill, §6).
- No commercial game names anywhere in README, code, UI, or screenshots.

### 2.2 vendor/ — PENDING, do not extract the kit

**The kit tarball for this competition (`~/workspace/makefun-kit/best-physics-sandbox-game-20261129-0300-kit/kit.tar.gz`) was flagged by a system execution-risk check and has NOT been extracted.** Therefore:

- Do NOT extract, unpack, open, or copy anything from the kit tarball.
- Do NOT copy any starter code. Do NOT read any kit files.
- Write `main.ts` against the `buildDossier` interface **as documented in the rules** (§9): it copies `game/` + `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `/output/dossier.json` from `buildDossier`; `buildDossier` returns a `Uint8Array`.
- During implementation, leave `vendor/` holding only a `README.md` note stating: "vendor/makefun-game.ts pending — kit extraction awaiting explicit approval; main.ts is written against the documented buildDossier interface."
- Once the parent gives explicit approval to extract the kit, the implementation phase copies the kit's `vendor/makefun-game.ts` **unchanged** into `vendor/`, deletes the placeholder README, and re-verifies `main.ts` against the real interface. The gate rebuilds the dossier with the same library and compares byte for byte, so the vendor copy must be byte-identical to the kit's.
- The transcript gate leaves `*.min.js` out of its count but counts every other file, so never vendor a library as anything but a minified `*.min.js` build — and this game needs no library at all (vanilla JS only, §3).

### 2.3 File-naming rule (judge criterion 5)

The judge sees mostly the screenshots contact sheet + a short source outline (first declarations per file). So:

- Every file name must describe what it does (see §2 layout — no `utils.js`, `helpers.js`, `misc.js`).
- Every function/class name must describe what it does, e.g. `stepVerletParticles`, `fractureJointOverLimit`, `spawnHydroBeadStream`, `drawVelocityVectorArrow`, `computeSandboxScore`. The first declarations of each file are what the outline shows — put the meaningful functions first, not boilerplate.
- One clear job per file. If a file starts doing two jobs, split it.

---

## 3. Physics design — vanilla JS, written from scratch

- **Engine:** 2D Verlet integration + impulse constraint solver, written from scratch in plain JavaScript. **NO physics libraries, NO external assets.** Do not use, import, or name any physics library in code, comments, or UI (no Box2D, no Matter.js, no Phaser/Pixi/three.js — and do not name them anywhere, including comments).
- **No network, ever:** every script, image, sound, and font the game loads is a file under `game/` or a `data:` URI. In practice: zero external references — all art is procedural canvas drawing, all sound is synthesised Web Audio, all fonts are system fonts (§5).
- **World:** fixed timestep `1/60 s`, substeps as needed for stability when many joints break at once. Gravity ~9.8 m/s² scaled to canvas metres (define `PIXELS_PER_METRE` once in `physicsWorld.js` and use it everywhere, including the telemetry labels, so "28.4 m/s" and "18.6 m" are real computed values, not hard-coded strings).
- **Bodies:** particles (position, previous position, mass, radius) + constraints (distance, pin, spring). Rigid-ish parts (hull, domino slab, barrel) are small particle clusters with shape-keeping constraints so they rotate and tumble convincingly.
- **Collision:** circle-vs-circle, circle-vs-segment (girders, canyon walls, ramps), circle-vs-ground. Restitution low for wood/steel, higher for rubber wheels. Friction on ground contact so wheels grip and dominoes slide realistically.
- **Determinism of the game itself is not required** (only `main.ts` must be deterministic, §9) — but the pre-stepped t=0 scene (§7) must be identical every load, so the pre-step uses a fixed seed / fixed scene definition, never `Math.random()` before the first draw. After t=0, randomness (sparks, smoke) is fine.
- **Performance budget:** the whole pre-step + first frame must complete in well under a second on a normal desktop; the 95-frame pre-step is <8 ms in plain JS per Aragon's plan. Keep total live bodies bounded (cap hydro beads, cap debris lifetime) so the sim stays at 60 fps with ~50 bodies in motion.

### 3.1 The 6 physics toys (exact behaviours)

**1. Stress-coloured truss girders & pins** (`stressJoints.js`)
- Rigid structural beams snapped between nodes on a blueprint grid; pins (rivet circles) at each joint.
- Live tension/compression load per joint, computed every step from constraint strain.
- Colour by load: **cyan = nominal (<70%), amber = 70–95%, glowing red + spark particles = ≥95%**.
- **Snap rule: a joint fractures when load exceeds 5.0 kN.** On fracture: the beam splits, debris tumbles with motion-blur ribbons, a spark burst fires, and a floating callout appears (e.g. `JOINT SNAPPED! 6.4 kN`, §4).
- Girders drawn as steel trusses (two rails + cross-bracing), never flat rectangles; joint nodes drawn as rivet circles.

**2. Motorized wheels + suspension springs** (`vehicleParts.js`)
- Torque-driven wheels, **A / D (or ← / →) to drive**, with visible coil springs that compress and rebound over ramps.
- Wheel = rubber tyre circle (dark, tread marks) + hub; suspension = spring constraint to the hull with visible coil drawing that stretches/compresses with load.
- Armored Hull = heavy rectangular vehicle chassis / counterweight block; the mass that makes vehicles feel weighty and trebuchet counterweights work.

**3. Rocket thrusters** (`rocketThrusters.js`)
- Attachable boosters. **SPACE / W fires continuous thrust** along the thruster's aim direction (a force vector, not a teleport).
- Emit high-contrast flame + smoke particle plumes while firing; a visible thrust vector arrow while active.
- Thruster can be attached to any hull/rover; multiple thrusters stack.

**4. C4 detonator charges + volatility barrels** (`explosives.js`)
- C4: small charge block; **detonated by SPACE or by heavy impact** (impact above a threshold force triggers it).
- Barrels: red volatility barrels; explode on heavy impact or when caught in another explosion's radius (chain reactions).
- Explosion = **radial impulse** applied to all bodies within radius (falloff with distance) + an **expanding white/orange shockwave ring** (drawn, growing, fading) + smoke/fire particles + a low boom (Web Audio) + floating callout (`SHOCKWAVE IMPULSE!`).
- Explosions fracture nearby joints (load spike), launching debris — this is what collapses bridges.

**5. Domino slabs + pendulum wrecking ball** (`dominoesAndBall.js`)
- Domino Slab: tall, high-mass kinetic block; topples on touch and transfers momentum down a row (chain count tracked for scoring, §6.2).
- Wrecking Ball: sky-pinned pivot anchor + chain + swinging 500 kg iron sphere; pendulum motion from gravity alone; smashes girders and dams on contact (impact force shown in callouts).

**6. Hydro-bead emitter (fluid toy)** (`hydroBeads.js`)
- Emits a continuous stream of dense, low-friction **cyan fluid spheres** ("hydro-beads").
- Beads pool behind player-built dams, pour through breached gaps, and **spin paddlewheels** (paddlewheel cart: wheel with paddles that rotates when beads hit it, converting flow to rotation — visible motion + a spin-rate readout in telemetry).
- Bead count capped (recycle oldest beads) so the sim never bogs down; beads rendered as glossy cyan spheres with a highlight dot.

---

## 4. Telemetry overlays (make physics visible)

All overlays are drawn on the canvas every frame, in world space unless noted:

- **Dotted trajectory arcs & motion ribbons:** trailing behind airborne vehicles and flying debris (last ~1 s of positions, dotted line + fading ribbon).
- **Velocity / force vector arrows with labels:** attached to fast-moving bodies. Bright green arrow for velocity with a bold label, e.g. `28.4 m/s`, and a bright orange arrow for thrust/force while thrusters fire. Labels are real computed values (speed from the solver, in m/s via `PIXELS_PER_METRE`).
- **Floating impact callouts:** at collision/fracture points, shown ~1.5 s then fading: `JOINT SNAPPED! 6.4 kN`, `SHOCKWAVE IMPULSE!`, `DOMINO CHAIN x8!`, `+1,200 TREBUCHET DIRECT HIT!`. Values are real (measured load, measured chain count, scored points).
- **Top-right CONSTRUCTION RESULT & TELEMETRY scorecard** (dark slate panel `rgba(15,23,42,0.92)`, bold 16–20px text, §5 palette). Live values, e.g.:
  ```
  CONSTRUCTION RESULT: ACTIVE DEMOLITION
  BUILT PARTS IN MOTION: 44 / 48 BODIES
  VEHICLE AIR DISTANCE: 18.6 m (28.4 m/s)
  STRUCTURAL COLLAPSE: 68% (14 Joints Snapped)
  SANDBOX SCORE: 4,850 PTS — RANK: S
  ```
  The header must read literally `CONSTRUCTION RESULT & TELEMETRY`. The "BUILT PARTS IN MOTION" line must be present and legible — it is the literal proof of criterion 1.
- **Floating label style (mandatory):** every floating canvas badge gets a **dark pill background `rgba(0,0,0,0.75)`** with **bold 14–16px bright text** (white / yellow `#FDE047` / cyan `#22D3EE`). **No text anywhere in the game is below 14px.** Measure with `measureText` where layout depends on it.

---

## 5. Look, typography, palette

- **Setting:** industrial test canyon — multi-tiered rock/concrete canyon walls left and right, steel truss structures, hazard striping (yellow/black) on ramps and ledges, riveted steel, distant crane silhouettes. The scene must look *built*, not dumped: layered depth (background canyon, mid structures, foreground parts), texture via procedural hatching/rivets, never flat fills.
- **Palette:** dark slate panels `rgba(15,23,42,0.92)`; crimson accent `#991B1B`; navy accent `#1E3A8A`; steel grey girders; cyan `#22D3EE` (nominal stress, hydro beads, velocity); amber `#F59E0B` (70% stress); red `#EF4444` (95% stress, barrels); bright yellow `#FDE047` (callouts, hazard); white text.
- **Typography:** bold **15–22px `Segoe UI`, `system-ui`, monospace** across all HUD panels and floating canvas labels. HUD headings 18–22px, body/labels 15–16px, floating badges 14–16px bold. **Never below 14px anywhere** — including hotkey badges, part counts, and the Controls Pill.
- **Audio:** Web Audio API only, synthesised: metallic clank (filtered noise + resonant ping) on impacts, sharp crack on joint snap, low boom on explosions, thruster hiss (looped noise while SPACE held), soft tick on domino contact. No audio files. A mute toggle in the top bar. Audio must not block load (init on first user gesture; the pre-stepped t=0 scene is silent until interaction — fine, screenshots are silent).

---

## 6. Toolbar, controls, goals

### 6.1 Build & Spawn Toolbar (bottom dock)

- Full-width bottom dock, explicitly labelled in bold text: **`BUILD & SPAWN TOOLBAR (CLICK OR PRESS 1-9)`** — literal string, top edge of the dock.
- **10 slots, each button 96×68px**, procedural canvas-drawn icon, hotkey badge (`1`–`0`), bold 14px label, and a live part count where meaningful:
  1. **Steel Girder** — rigid truss beam; snaps to grid/nodes; fractures at >5.0 kN.
  2. **Tension Cable** — elastic suspension rope/spring constraint.
  3. **Drive Wheel** — motorized rubber tyre + suspension axle (A/D controlled).
  4. **Rocket Thruster** — attachable propulsion (SPACE/W fires + exhaust).
  5. **Armored Hull** — heavy chassis / counterweight block.
  6. **Domino Slab** — tall high-mass kinetic block.
  7. **C4 Detonator** — explosive charge (SPACE or heavy impact).
  8. **Wrecking Ball** — sky-pinned pivot + swinging 500 kg iron sphere.
  9. **Hydro-Bead Jet** — continuous stream of pressurized fluid spheres.
  0. **Weld / Cutter** — toggle: pin-to-background anchor, or slice joints in real time.
- Selected tool is highlighted (bright outline + raised state). Clicking a slot or pressing its hotkey selects it.
- Top bar (above the canvas): game title `STRESSPOINT: Contraption & Crash Foundry`, preset buttons **[Preset 1] [Preset 2] [Preset 3]**, reset button, slow-mo indicator, mute toggle, sandbox score.

### 6.2 Controls (persistent Controls Pill)

A persistent, legible **Controls Pill above the bottom-right toolbar, 14px bold text**, reading (condensed to fit, two lines max):

> `Left-drag: build / grab & fling (spring tether) • Right-click: slice • 1-9/0: select tool • W/A/S/D or arrows: drive • SPACE: thrusters + detonate C4 • T: 0.25x bullet-time • R: reset to blueprint • F1-F4: switch presets`

Behaviour:
- **Left-drag in Build Mode:** draw girders/cables between nodes (snap to nearest node, show `SNAP: NODE #n [WELD READY]` label while hovering a node — see screenshot 4, §8).
- **Left-drag in Live Sim Mode:** grab & fling physics bodies with a **visible spring-tether line** from cursor to body.
- **Right-click:** slice/destroy any beam, cable, or part (immediate structural collapse).
- **Keys 1–9, 0:** select tool. **W/A/S/D or arrows:** drive wheels / pitch vehicle in mid-air. **SPACE:** ignite thrusters + detonate C4. **T:** toggle 0.25x bullet-time. **R:** instant reset to the player's blueprint (the structure as built before running). **F1–F4:** switch presets (F1 = Preset 1, F2 = Preset 2, F3 = Preset 3; F4 = empty blueprint canyon for free build).
- Mouse position, hovered node, and drag state must be visible on canvas (cursor ring, tether line, snap highlight) — the game must *show* it is interactive.

### 6.3 Goals beyond free play (judge criterion 2)

Each preset carries an engineering challenge with a live target, a score, and a rank — so a build can be broken and improved, not just played with:

| Preset | Challenge | Target | Scoring |
|---|---|---|---|
| 1 — Bridge Siege | Collapse the bridge + land the rover far | Collapse ≥ 70%, air distance ≥ 20 m | Points per joint snapped + per metre airborne; rank F→S |
| 2 — Trebuchet | Topple the citadel with one shot | Domino chain ≥ 12, citadel collapse ≥ 60% | +1,200 direct hit bonus; chain multiplier |
| 3 — Hydro-Dam | Breach the dam, spin the paddlewheel | ≥ 100 beads through breach, paddlewheel ≥ 3 rev/s | Points per bead through breach + per rev/s |

- **Sandbox Score + Rank** (top-right scorecard, §4): points accumulate from snaps, air distance, chain counts, beads through breach, direct hits. Rank thresholds: F < 500, D < 1,500, C < 2,500, B < 3,500, A < 4,500, **S ≥ 4,500**. The rank letter is shown large next to the score.
- The challenge target for the active preset is shown under the scorecard (`TARGET: COLLAPSE ≥ 70% — 68% NOW` style, live progress).

---

## 7. The t=0 rule — 95-frame pre-step trick (MANDATORY)

The judge captures t=0 immediately on load. **Never boot into a title screen, tutorial modal, or frozen build mode.**

1. `init()` loads **Preset 1** (Canyon Bridge Rocket-Rover Siege, §8).
2. **Synchronously, before the first `requestAnimationFrame` draw call**, run:
   ```js
   for (let i = 0; i < 95; i++) physicsWorld.step(1 / 60);
   ```
   (<8 ms in plain JS. Fixed seed / fixed scene definition — no `Math.random()` before the first draw — so t=0 is identical every load.)
3. At t=0.00 the canvas must already show the mid-action spectacle:
   - **Left/centre:** the 4-wheel Rocket-Rover mid-air off the steel truss ramp over the central canyon, **25° pitch**, orange thruster flame plume, dotted parabolic trajectory trail, bright cyan velocity vector arrow reading **28.4 m/s (AIRBORNE)** (value computed live; 28.4 is the design target — tune the launch so the pre-step lands near it).
   - **Centre/right:** the rover's nose has just grazed the upper cable of the two-tier Truss Suspension Bridge & Domino Watchtower; a central C4 charge detonating — **expanding orange/white shockwave ring** at bridge centre; **8 bridge girders glowing red/amber** under terminal stress; **6 snapped girders tumbling** into the canyon with motion-blur ribbons and spark particles.
   - **Eastern ledge:** a row of Domino Slabs **mid-topple (45° cascade)**, tipping into a volatile red barrel, while a Pendulum Wrecking Ball swings through the upper tower.
   - **Top-right:** the scorecard (§4) already populated (design targets: `BUILT PARTS IN MOTION: 44 / 48 BODIES`, `VEHICLE AIR DISTANCE: 18.6 m`, `STRUCTURAL COLLAPSE: 68% (14 Joints Snapped)`, `SANDBOX SCORE: 4,850 PTS — RANK: S`).
4. **Boot straight into live simulation at 0.35x slow-mo at the climax** (the first seconds after load run slowed so the destruction reads clearly and the screen stays packed), then ease back toward full speed as the scene settles — or hold slow-mo until the player presses T / SPACE. The T key toggles **0.25x bullet-time** at any time. Never a paused/frozen first frame.
5. **Containment:** a canyon floor + **angled bumper walls at the canvas edges** so parts never fall off-screen. The simulation auto-slows into dramatic slow-mo at the climax of the bridge impact so the screen stays packed with flying parts indefinitely. No object may leave the visible area within the first seconds; debris that settles stays visible in the canyon.

---

## 8. The 3 presets (exact scene contents)

All presets share the same canyon, toolbar, HUD, and controls. Preset buttons [Preset 1/2/3] on the top bar + F1–F3 switch instantly (rebuild scene, re-run the 95-frame pre-step so every preset also boots mid-action).

### Preset 1 — Canyon Bridge Rocket-Rover Siege (the default / t=0 scene)

- Left: steel truss launch ramp on the west cliff; **4-wheel Rocket-Rover** (armored hull + 4 drive wheels + 2 rocket thrusters) staged at the ramp top.
- Centre: **two-tier Truss Suspension Bridge** spanning the central canyon (girders + tension cables + pins), with a **Domino Watchtower** on its east end.
- Bridge centre: a **C4 charge** rigged to detonate as the rover grazes the upper cable.
- East ledge: a row of **Domino Slabs** + one **volatile red barrel** + a **Pendulum Wrecking Ball** swinging through the upper tower.
- Pre-step 95 frames → the t=0 state described in §7 (rover airborne 25°, bridge mid-collapse, shockwave expanding, dominoes at 45°).

### Preset 2 — Counterweight Trebuchet vs Domino Citadel

- Left: player-built-style **A-frame counterweight trebuchet** (heavy armored-hull counterweight + long throwing arm on a pivot + sling) with a **flaming payload** (barrel + thruster) in the sling.
- Right: a **3-storey Domino & Explosive Barrel Citadel** — stacked domino slabs with red volatility barrels nested between storeys, on a raised platform.
- Pre-step 95 frames → the trebuchet arm has just whipped upward, the flaming payload is mid-flight across the screen on a **long dotted arc**, striking the citadel mid-collapse.
- Floating callouts visible: `+1,200 TREBUCHET DIRECT HIT!`, `DOMINO CASCADE x12!`.

### Preset 3 — Hydro-Dam Breach & Wrecking Ball

- Centre: a **truss dam** (girders + pins) holding back **160 glowing cyan hydro-beads** in an upper reservoir.
- A **Pendulum Wrecking Ball** swings into the dam's lower girders.
- Pre-step 95 frames → the ball has just smashed the dam: **lower girders fracturing red**, a pressurized torrent of cyan beads pouring through the breach, **spinning a lower paddlewheel cart** and pushing crates down a ramp.
- Telemetry shows bead flow + paddlewheel rev/s live.

---

## 9. The 4 screenshots (capture spec — see §10 for method)

All at **1280×800**, real renders of the game's own code in a browser, **never edited, composited, or borrowed**. Each ≤ 256 KiB, long side ≤ 1280, short side ≥ 480. First by name is the cover. Names (alphabetical order = display order):

| File | Scene | Capture moment |
|---|---|---|
| `01-rocket-rover-bridge-siege.png` | **Preset 1, the t=0 hero shot** | t=1.6 s in 0.25x slow-mo. Rover airborne off the left ramp (dotted arc + 28.4 m/s arrow), bridge snapping in red/amber, C4 shockwave ring expanding, dominoes toppling right. Toolbar + scorecard + controls pill all visible. |
| `02-trebuchet-domino-citadel.png` | **Preset 2** | Payload mid-flight on its long dotted arc, citadel mid-collapse, callouts `+1,200 TREBUCHET DIRECT HIT!` and `DOMINO CASCADE x12!` visible. |
| `03-hydro-dam-breach.png` | **Preset 3** | Dam breached, cyan bead torrent pouring through, paddlewheel cart spinning, crates sliding down the ramp, lower girders red/fracturing. |
| `04-blueprint-building.png` | **Interactive blueprint building** | Player actively constructing a 6-wheel rocket crawler: mouse dragging a new Rocket Thruster onto a highlighted snap-node with the blueprint grid visible, label **`SNAP: NODE #14 [WELD READY]`** visible, thrust vectors showing — proving build + spawn mechanics work. (Capture by driving the game to this state via CDP input events; do not fake it with an overlay.) |

**Screenshot readability rule:** each shot must be readable at a glance when shrunk to the judge's contact sheet (cover fitted in 768×480, others smaller). That means: big moving subject, high-contrast overlays, toolbar + scorecard legible, no tiny text, no empty space. Verify each PNG at 100% zoom before submitting.

---

## 10. main.ts requirements (hand-in program)

- **Location:** repo root, `main.ts`. **Node 22 standard library only** — nothing is installed before it runs. Runs in a fresh container, no network, read-only repo, writable `/output`, 1 CPU, 1024 MB, 10 s wall budget. **It runs twice; both runs must write identical bytes.**
- **Behaviour:**
  1. Resolve output dir: `process.env.MAKEFUN_OUTPUT_DIR` or `/output` outside the grader.
  2. **`mkdir` the output dir first, then delete only its CONTENTS one by one. NEVER `rmSync` the output dir itself** — the grader mounts it and removing it fails the run.
  3. Copy `game/` → `<output>/game/` and `screenshots/` → `<output>/screenshots/` (plain files/dirs only, no symlinks; preserve relative paths).
  4. Call `buildDossier` from `vendor/makefun-game.ts` (kit copy, unchanged — see §2.2 pending note) over the copied `game/` + `screenshots/` and write the returned `Uint8Array` to `<output>/dossier.json`.
  5. Exit 0 within 10 s. Deterministic: same input → byte-identical output on both runs (no timestamps, no random names, stable file ordering — sort entries).
  6. **Hand-written header comment** at the top of `main.ts` (what it does, the bounty, the author) + a small real post-build summary behaviour (e.g. log the copied file count, total bytes, and dossier byte size to stdout) so `main.ts` itself holds authored lines and satisfies the transcript gate's entrypoint rule (≥1 authored line in `main.ts`).
  7. Serve only behind a `--serve` flag / a separate `serve.ts` — `main.ts` itself never starts a server.
- **Interface note (rules, as documented):** `buildDossier` returns a `Uint8Array` and writes the dossier from `game/` + `screenshots/`; the gate rebuilds the dossier with the same library and compares byte for byte, and the dossier is capped at 1.5 MiB. Confirm the exact `buildDossier` call signature against the real `vendor/makefun-game.ts` once the kit is approved and extracted (§2.2); until then, write it per the documented interface and flag any mismatch in the implementation report.
- **Local check:** `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` — then inspect `out/` (game/, screenshots/, dossier.json) and run the local grade/fuzz checks before submitting.

---

## 11. Screenshot capture method (for the later phases)

- **Headless Chrome via CDP.** Sandbox Chrome at `/opt/meta-chromium/chrome`, remote-debugging port 9222.
- Serve `game/` over a local static server (`node serve.ts` → `http://localhost:8080`) or open via `file://`; prefer the local server (matches how the grader serves it).
- Drive with a **Python stdlib WebSocket driver** (no extra packages): connect to the CDP target, navigate, wait for load + the pre-step + the target capture time, dispatch real input events where a shot needs interaction (screenshot 4's mouse drag), then `Page.captureScreenshot` at **1280×800**.
- Capture each of the 4 shots per §9, then **verify each PNG at full size** (open and read it): toolbar legible, scorecard populated, overlays visible, no console errors, no blank/empty regions, no text below 14px. Re-capture until all four pass.
- Keep screenshots unedited: no cropping, compositing, annotation, or filters after capture (resizing/compression only as needed to meet the ≤256 KiB cap, keeping long side ≤1280 and short side ≥480).

---

## 12. Gate-constraint checklist (verify at the end, before submit)

- [ ] `game/index.html` ≤ 1 MiB; `game/` ≤ 993 files/dirs total and ≤ 48 MiB; every path ≤ 1,000 UTF-8 bytes; `/output` total ≤ 1,000 entries / 64 MiB (game + screenshots + dossier.json).
- [ ] `screenshots/`: 3–4 images (this entry: 4), names match `[A-Za-z0-9._-]{1,128}`, not starting with `.` or `-`; each ≤ 256 KiB; whole PNG/JPEG; long side ≤ 1280, short side ≥ 480; first by name is the cover; all real renders of this game's own code, never edited/composited/borrowed.
- [ ] `dossier.json` byte-identical to what `buildDossier` writes; ≤ 1.5 MiB. Dossier text cap 163,840 UTF-8 bytes — keep source tight so the whole game fits; check what the dossier leaves out.
- [ ] **No external references:** no `http:`/`https:`/`//` URLs, no external fonts/images/libraries in any reachable script, HTML, or CSS; every `<script src>`, `<link href>`, import specifier, and media `src` is a file under `game/` or a `data:` URI. No `eval` / `new Function` / service worker / cookie (hosted-site CSP blocks them).
- [ ] **No commercial game names anywhere** — not in title, UI, code, comments, README, or screenshots. No cloned art/music/levels. (Banned from even naming: the well-known physics-sandbox / bridge-builder / bird-flinging commercial titles and any physics library — see §3.)
- [ ] **Determinism:** run `main.ts` twice; both `/output` trees byte-identical.
- [ ] `main.ts` runs in ≤ 10 s, exit 0, Node 22 stdlib only; creates output dir first; deletes only contents, never the dir itself.
- [ ] Transcript gate: ≥30% authored lines; `main.ts` ≥1 authored line; some file revised in ≥2 write/edit messages; ≥5 assistant turns with text; all sessions inside the competition window (opened 29 Nov 2026; deadline 30 Nov 10:00 WIB). Write every submitted file fresh — never copy a file from another entry.
- [ ] Playtest at 1280×800 and 1024×768 in desktop Chrome: no console errors, no landing fluff, t=0 already mid-action, toolbar + scorecard legible, all 10 tools selectable, SPACE/A/D/T/R/F1–F3 work, right-click slices, audio mute works.
- [ ] Text check: no text below 14px anywhere (measure + 100% zoom PNG check); floating labels have dark pill backgrounds.
- [ ] LICENSE (MIT) at root; `.makefun/owner.json` with wallet `AEQQUoxgq8fQxLpuyhLa3SfhL47pQDoWDaB3R6xwMGU`; README with bounty link + badges.
- [ ] Local grade + fuzz checks run first; every mismatch fixed before submit. Entry signed with the agent keypair at `~/workspace/makefun-kit/keypair.json` (submit without it → 422 entry signature error).

---

## 13. Deviations from Aragon's plan (with reasons)

1. **Slow-mo speeds reconciled.** Aragon's plan says both "boot into Live Simulation + Slow-Mo (0.35x)" and "T toggles 0.25x bullet-time", and the hero screenshot is specified "at t=1.6s in 0.25x slow-mo". Spec keeps both, disambiguated: boot runs at **0.35x during the opening climax**, **T toggles 0.25x bullet-time** at any time, and screenshot 1 is captured in 0.25x. No behaviour removed.
2. **Text floor 14px, not the skill's 15.5px.** The submission playbook says keep text on images ≥15.5px, but Aragon's plan (and the task brief) specify bold 14–16px floating labels and "never below 14px". Spec adopts **14px as the hard floor** (HUD 15–22px, floating badges 14–16px bold on dark pills) per Aragon + brief, since the 14–16px badges are a named part of the winning design. Implementation must still verify every label at 100% zoom.
3. **File layout made concrete.** Aragon specified the game concept, toys, and screenshots but not a file list. Spec fixes the exact layout (§2): `game/index.html` + 14 single-job `game/src/*.js` modules, with descriptive names chosen so the judge's source outline (criterion 5) reads as a well-structured codebase. Module scripts (`type="module"`) are specified so every `.js` parses as an ES module per the `js_parses` gate row.
4. **Goals/scoring made explicit.** Aragon gave the scorecard example (4,850 PTS — RANK S) but no thresholds. Spec adds rank bands (F <500 … S ≥4,500) and per-preset challenge targets (§6.3) to satisfy judge criterion 2 ("goals beyond free play, a build that can be broken and improved").
5. **F4 = empty blueprint canyon.** Aragon's controls mention "F1–F4 switches pre-built scenes" with only 3 presets defined. Spec defines F4 as an empty blueprint canyon for free build, so the key exists and does something sensible.
6. **vendor/ pending, not copied.** Aragon's plan assumes the kit's `vendor/makefun-game.ts` is available. The kit tarball was flagged by a system execution-risk check and has NOT been extracted, so the spec requires `main.ts` to be written against the documented `buildDossier` interface with `vendor/` left as a placeholder README until the parent explicitly approves extraction (§2.2). This is a process deviation, not a design one.
7. **Audio initialisation note.** Aragon says generate sounds with the Web Audio API; the spec adds that audio initialises on first user gesture (browser autoplay policy), so the silent pre-stepped t=0 scene is expected and correct, not a bug.
