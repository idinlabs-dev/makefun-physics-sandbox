# STRESSPOINT — Independent Verification Record

> **Bounty:** "Make the best physics sandbox game" (`best-physics-sandbox-game-20261129-0300`)
> **Account:** 1 (@idin-keren)
> **Verifier:** DOCS/VERIFICATION phase agent (independent re-run; no earlier phase's word taken)
> **Date:** Sun 2026-11-29, ~08:31–08:40 WIB (checks run 08:31–08:37 WIB)
> **Work dir:** `~/workspace/makefun-physics-sandbox/`
> **Scope:** verification only. No game file, `main.ts`, README, LICENSE, owner.json, or screenshot was edited. Throwaway drivers live in `/tmp` (`sp-driver.py`, `sp-driver2.py`, `sp-parse/`, `sp-live*.png`, `sp-crop*.png`).
> **Hard-rule compliance:** the kit tarball (`~/workspace/makefun-kit/best-physics-sandbox-game-20261129-0300-kit/kit.tar.gz`) was NOT extracted, opened, read, or copied. No vendor file was created. No kit starter code and no previous entry's game code was read. (`~/workspace/makefun-kit/` was only listed by name while searching for phase reports; the Aragon plan files were not opened.)

---

## 0. Verdict

**CONDITIONALLY READY — one hard blocker, everything else verified.**

The entry is ready for repo + bundle + submit **once `vendor/makefun-game.ts` lands** (pending parent approval to extract the kit). That single missing file is the only hard blocker: `main.ts` cannot run to completion, `dossier.json` cannot be built, and `main.ts` end-to-end + determinism cannot be verified until it lands.

Everything else I re-ran myself passes or passes with noted soft quality issues:

- File inventory, owner, badges, LICENSE, cleanliness greps, JS parsing (16/16), and screenshot format/hashes: **PASS, all exact**.
- Live game run in headless Chrome at 1280×800: **0 console errors, 0 exceptions, presets F1–F4 all switch** (F1 confirmed visually in two runs; see the probe anomaly note in §7).
- **Strongest single result:** my fresh headless capture ~0.25 s after boot reproduced `screenshots/1-hero-bridge-siege.png` **byte-for-byte identical** (same sha256, `cmp` IDENTICAL). Shot 1 is a genuine unedited render of this game's own code, and the 95-frame pre-step is deterministic.
- Soft quality issues (do **not** block submission, but worth a re-capture if time permits before the Mon 30 Nov 10:00 WIB deadline): shot 2 is missing the `DOMINO CASCADE x12!` callout and its "citadel" reads as a single row of fallen dominoes, not a 3-storey structure; shot 3 shows the paddlewheel at only `0.9 rev` and two overlapping `STRESSPOINT` hull labels; the `STRESSPOINT` hull label is also partly obscured in shot 4 and in live runs.

---

## 1. File inventory

Run: `find . | sort`, `stat`, `du -sb`, `sha256sum`, `file`, PIL dimension check — all re-run by me.

| Path | Bytes |
|---|---|
| `screenshots/1-hero-bridge-siege.png` | 250,638 |
| `screenshots/2-trebuchet-citadel.png` | 222,896 |
| `screenshots/3-hydro-dam-breach.png` | 210,758 |
| `screenshots/4-blueprint-building.png` | 208,837 |
| `docs/spec.md` | 35,779 |
| `game/src/render.js` | 14,045 |
| `game/src/presets.js` | 12,344 |
| `game/src/telemetry.js` | 9,083 |
| `game/src/main.js` | 7,676 |
| `game/src/input.js` | 7,485 |
| `game/src/physicsWorld.js` | 7,432 |
| `game/index.html` | 7,059 |
| `game/src/toolbar.js` | 6,612 |
| `game/src/vehicleParts.js` | 5,359 |
| `game/src/particles.js` | 5,031 |
| `game/src/dominoesAndBall.js` | 4,736 |
| `game/src/stressJoints.js` | 4,716 |
| `game/src/audio.js` | 4,425 |
| `game/src/explosives.js` | 4,424 |
| `README.md` | 4,046 |
| `main.ts` | 3,973 |
| `game/src/hud.js` | 3,840 |
| `game/src/rocketThrusters.js` | 2,614 |
| `game/src/hydroBeads.js` | 2,489 |
| `serve.ts` | 1,482 |
| `LICENSE` | 1,070 |
| `vendor/PENDING.md` | 1,004 |
| `vendor/README.md` | 500 |
| `.makefun/owner.json` | 56 |

- **Total files:** 29 (`find . -type f | wc -l`); 36 paths incl. directories. **Repo total:** 1,050,409 bytes (`du -sb .`).
- **`game/index.html`: 7,059 B — PASS (≤ 1 MiB).**
- **`game/` total: 109,370 B, 19 entries (17 files: `index.html` + 16 `src/*.js`; 2 dirs) — PASS (≤ 48 MiB, ≤ 993 files/dirs).** (Note: one early `du -sb . game screenshots` invocation printed an anomalous `47,910` for `.`; re-running `du -sb .` alone gives the correct 1,050,409, consistent with the per-file sum. The anomalous figure was a quirk of that invocation, not the tree.)
- **`screenshots/` total: 893,129 B (4 files).** Longest path in repo: 38 chars (`./screenshots/4-blueprint-building.png`) — far under the 1,000-byte path limit.
- **Symlinks:** 0 in the whole tree.
- **`/output` projection:** `game/` (109,370 B) + `screenshots/` (893,129 B) + `dossier.json` (cap 1.5 MiB) ≈ ≤ 2.5 MB total — well under the 64 MiB / 1,000-entry output cap. Dossier size itself is **CANNOT-VERIFY-HERE** (needs the vendor file).
- **Dossier text-cap context:** `game/src/*.js` + `index.html` concatenated = 109,370 B total source; the 16 JS modules alone total 102,311 B — under the 163,840-byte dossier text cap on raw size, but what the dossier actually includes/excludes is **CANNOT-VERIFY-HERE** (needs the vendor file).

---

## 2. Owner + badges + LICENSE

- **`.makefun/owner.json`** — contents exactly `{"wallet":"AEQQUoxgq8fQxLpuyhLa3SfhL47pQDoWDaB3R6xwMGU"}` (56 bytes, no trailing newline). **PASS** — wallet matches the required `AEQQUoxgq8fQxLpuyhLa3SfhL47pQDoWDaB3R6xwMGU`.
- **`README.md` badges — PASS, all three present** (lines 3–5), each with `utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300`:
  1. `[![Bounty](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)`
  2. `[![Rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/idinlabs-dev/makefun-physics-sandbox/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)`
  3. `[![Reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/idinlabs-dev/makefun-physics-sandbox/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)`
  - Plus a plain bounty text link on line 7 (`[Bounty: Make the best physics sandbox game](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)`).
  - **Not verified here:** the `idinlabs-dev/makefun-physics-sandbox` repo slug in the Rank/Reward badge URLs — no GitHub repo exists yet in this task's scope, so I could not confirm the slug against a real repo. The bounty ID and UTM parameters themselves are exact.
  - Minor: spec §2.1 mentions a licence badge; the README carries only the three competition badges plus a text "MIT © 2026 Idin Iskandar. See LICENSE." line. Cosmetic only.
- **`LICENSE`** — full MIT text, `Copyright (c) 2026 Idin Iskandar`. **PASS.**

---

## 3. `main.ts` — read + run

Read in full. Confirmed by reading the code (not by assertion):

- **Node 22 stdlib only:** imports are `node:fs/promises` (`mkdir, readdir, rm, copyFile, stat, writeFile`), `node:path`, `node:url` only. No other imports. **PASS by inspection.**
- **Output dir first:** `clearOutputContents()` does `await mkdir(outputDir, { recursive: true })` before `readdir`/`rm`. **PASS by inspection.**
- **Deletes ONLY contents, never the dir itself:** the only `rm` call is `await rm(join(outputDir, entry), { recursive: true, force: true })` over entries listed from `readdir(outputDir)`. There is **no `rmSync` and no `rm` of the output dir itself** anywhere in the file (grep-confirmed). **PASS by inspection.**
- **Copies `game/` + `screenshots/`:** `copyTreeSorted` recurses sorted (`localeCompare`), files only, no symlinks followed. **PASS by inspection.**
- **Dossier:** `const dossier: Uint8Array = await buildDossier(join(outputDir, 'game'), join(outputDir, 'screenshots'));` then `writeFile(join(outputDir, 'dossier.json'), dossier)` — import is `import { buildDossier } from './vendor/makefun-game.ts'`. **PASS by inspection** (interface matches the documented one; signature against the real file is BLOCKED — see below).
- **Hand-written header comment:** present (bounty, author Idin Iskandar 2026, 5-step behaviour list, determinism note). **PASS.**
- **Post-build summary behaviour:** logs `STRESSPOINT hand-in built into <dir>`, `copied files: N (M bytes)`, `dossier.json: N bytes`, `build complete, exit 0`. **PASS by inspection** (never observed running — see run outcome).
- **No server in `main.ts`:** no `listen`/`createServer`. `serve.ts` is a separate dev-only server. **PASS.**
- **Missing-input guard:** throws a clear error if `game/` or `screenshots/` is missing. Present.

### Run outcome (re-run by me, 29 Nov 08:31 WIB)

Command: `rm -rf /tmp/sp-out && mkdir -p /tmp/sp-out && MAKEFUN_OUTPUT_DIR=/tmp/sp-out node main.ts`

- **Exit code: 1. No stdout. stderr is exactly one error:**

  ```
  Error [ERR_MODULE_NOT_FOUND]: Cannot find module
  '/home/hatch/workspace/makefun-physics-sandbox/vendor/makefun-game.ts'
  imported from '/home/hatch/workspace/makefun-physics-sandbox/main.ts'
  ...
  Node.js v24.22.1
  ```

- **The failure is ONLY the missing vendor import — no other error appears.** `/tmp/sp-out` stayed empty (the import fails at module-load time, before any of `main.ts`'s own code runs — so the mkdir-first / clear-contents behaviour could not be exercised in this run; it is verified by code reading only).
- **This is the EXPECTED failure.** `vendor/` contains only `PENDING.md` + `README.md`, both stating `vendor/makefun-game.ts` is pending kit extraction.
- **BLOCKED until `vendor/makefun-game.ts` lands:** `main.ts` end-to-end run, exit-0 + ≤10 s timing, post-build summary output, and two-run byte-identical determinism. All three must be re-verified after the vendor file lands.
- **Environment note:** local Node is **v24.22.1**, not Node 22. `main.ts` uses only `node:` stdlib imports, so Node 22 compatibility is plausible but **was not verified on Node 22 itself** in this environment.

---

## 4. Cleanliness greps (re-run by me)

Scope: `game/`, `main.ts`, `serve.ts`, `README.md` (+ `.makefun/`, `LICENSE` where noted).

| Check | Result |
|---|---|
| Commercial game names (`Besiege`, `Poly Bridge`, `Box2D`, `Matter.js`, `Angry Birds`, `Bad Piggies`, `Algodoo`, `People Playground`, plus `Phaser`/`Pixi`/`three.js`) in `game/`, `main.ts`, `serve.ts`, `README.md` | **NONE — PASS** (case-insensitive grep, no hits) |
| Same names in `docs/spec.md` | **1 hit, harmless, recorded explicitly:** `docs/spec.md:102` names `Box2D`, `Matter.js`, `Phaser/Pixi/three.js` **inside a "do NOT name" prohibition** ("Do not use, import, or name any physics library in code, comments, or UI (no Box2D, no Matter.js, no Phaser/Pixi/three.js — and do not name them anywhere, including comments)"). It is a docs file, not game code, and it is not part of the dossier (which covers `game/` only). |
| `http://` / `https://` in `game/` | **NONE — PASS** |
| `http(s)://` in `main.ts` / `serve.ts` / `README.md` | Only `serve.ts` (`http://localhost:8080` in a comment + log line — dev server, expected) and `README.md` (the 3 badge links + bounty link + `http://localhost:8080` run instruction — allowed). `main.ts`: none. **PASS.** |
| `Math.random` / `Date.now` in the simulation path | **No `Date.now` anywhere. `Math.random` occurs exactly twice, both in `game/src/audio.js` noise buffers (allowed):** line 48 `data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);` (clank/noise buffer) and line 79 `data[i] = Math.random() * 2 - 1;` (hiss/noise buffer). One further *mention* in a comment, `game/src/physicsWorld.js:13` ("preset construction uses this, never Math.random()") — a comment, not a call. No randomness in `physicsWorld.js`, `presets.js`, `main.js`, or any other sim module. **PASS.** |
| `eval(` / `new Function` / `serviceWorker` / `document.cookie` in `game/` | **NONE — PASS.** |
| External references in `game/index.html` | Single script tag: `<script type="module" src="./src/main.js"></script>` (line 150). No `<link>`, no `<img>`, no other `src=`/`href=`. Fonts are system fonts (`Segoe UI`, `system-ui`). **PASS.** |

---

## 5. Screenshots — format, size, hashes

All four re-checked by me (`file`, PIL dimensions, `sha256sum`, byte sizes). **All four match the expected values exactly — no mismatches.**

| File | Dimensions | Bytes | sha256 | Expected | Verdict |
|---|---|---|---|---|---|
| `1-hero-bridge-siege.png` | 1280×800 | 250,638 | `112f912dde19cf5c4801f4d2b5d96c926c4577d5d82f75f6ce8eaef59139475f` | same | **PASS** |
| `2-trebuchet-citadel.png` | 1280×800 | 222,896 | `d0c8b46f36adbbc5760193520eb206b4d5e7b8028e9b7c6aae1cacd7ad798189` | same | **PASS** |
| `3-hydro-dam-breach.png` | 1280×800 | 210,758 | `918cdcf3ee9e4939fb2f3b71945a56259ff4c6b576ecc34456dca06691ab65da` | same | **PASS** |
| `4-blueprint-building.png` | 1280×800 | 208,837 | `cb06b1875329da1e90cb3c96b746c6c20390cd231ef5339945853643e3eac30b` | same | **PASS** |

All are 1280×800 (long side ≤ 1280, short side ≥ 480), each ≤ 256 KiB, PNG, names match `[A-Za-z0-9._-]{1,128}`, none starts with `.` or `-`. First by name (`1-hero-bridge-siege.png`) is the cover. **Format/size/hash: 4/4 PASS.**

---

## 6. Screenshot QC — read at full size by me

Criteria per shot: toolbar visible (10 slots + literal `BUILD & SPAWN TOOLBAR` label), built parts in motion and/or structure mid-collapse/mid-flight, telemetry/scorecard legible, no clipped/overlapping text, no text below 14px, game name `STRESSPOINT` visible; plus the per-shot specifics. I also checked two zoomed crops (shot 3 bottom-centre, shot 4 bottom-centre, shot 1 callout row).

**Font-floor cross-check (code):** every font size in `game/` code and `game/index.html` CSS is 14px, 15px, or 16px — no sub-14px font exists anywhere in the game code (canvas fonts in `render.js`/`telemetry.js`: 14–15px bold; DOM: 14–16px). The small-looking toolbar corner count badges are 14px in CSS (`.tool-key`, `.tool-count`), so the "no text below 14px" rule holds at code level. Visual check at 100% agrees for all four shots, except the overlap defects noted below (overlap, not size).

### Shot 1 — `1-hero-bridge-siege.png` — **PASS** (minor notes)

- Toolbar: 10 slots + literal `BUILD & SPAWN TOOLBAR (CLICK OR PRESS 1-9)` — visible, legible. **PASS.**
- Rover airborne off the left ramp with dotted parabolic trail, orange thruster plume, cyan badge `29.1 m/s (AIRBORNE)` fully legible, no overlaps. `PITCH -10°` callout legible. **PASS.**
- Both callouts fully legible with no characters hidden behind the Controls Pill — verified in a zoomed crop: `SHOCKWAVE IMPULSE!` (centre) and `JOINT SNAPPED! BLAST ≥ 5.0 kN` (bottom centre) are complete; the pill ends left of the callout's left edge. **PASS.**
- Bridge mid-collapse: central C4 debris pile with sparks + cyan truss fragments + tumbling orange girders at bottom centre; domino row on the east ledge mid-topple (45° cascade); `500 kg` wrecking ball hanging top-right. **PASS** — though the two-tier suspension bridge itself is no longer identifiable as a span (it reads as collapsed debris + a white cable triangle, not "8 girders glowing red/amber" — see §9 deviation 12).
- Scorecard: `CONSTRUCTION RESULT & TELEMETRY`, all lines legible — `BUILT PARTS IN MOTION: 49 / 89 BODIES`, `AIR DISTANCE: 11.4 m (30.8 m/s)`, `COLLAPSE: 63% (10 Joints Snapped)`, `SANDBOX SCORE: 3,985 PTS — RANK: A`, `TARGET: COLLAPSE ≥ 70% + AIR ≥ 20 m`, `DOMINO x10 • BEADS: 0`. Top bar: `STRESSPOINT: Contraption & Crash Foundry`, `[Preset 1]` active, `RESET`, `SLOW-MO ON`, `SOUND: ON`, `3,985 PTS — RANK A`. Controls Pill fully legible (4 lines). **PASS.**
- Minor notes: the yellow `STRESSPOINT` label painted on the rover hull is partly crossed by the dotted trajectory arc (still readable); live score values differ from the spec §7 design targets (3,985/A vs 4,850/S, 11.4 m vs 18.6 m, 29.1 vs 28.4 m/s) — these are live computed values, not hard-coded, so this is tuning variance, not a defect (§9 deviation 11).

### Shot 2 — `2-trebuchet-citadel.png` — **PARTIAL PASS** (2 content gaps)

- Toolbar, scorecard, Controls Pill, top bar, `STRESSPOINT` title: all visible and legible. Scorecard: `BUILT PARTS IN MOTION: 29 / 73 BODIES`, `COLLAPSE: 0% (0 Joints Snapped)`, `SANDBOX SCORE: 2,160 PTS — RANK: C`, `TARGET: CHAIN ≥ 12 + CITADEL ≥ 60%`, `DOMINO x12 • BEADS: 0`. **PASS.**
- Payload dotted arc: long orange dotted arc visible from centre to the right cliff, ending at the payload icon. **PASS.**
- Citadel mid-collapse: dominoes on the right ledge are toppled/scattered mid-fall. **PARTIAL** — they read as a single row of fallen dominoes on a platform, not the spec §8 "3-storey Domino & Explosive Barrel Citadel" (no storeys, no visible nested barrels). See §9 deviation 13.
- `+1,200 TREBUCHET DIRECT HIT!` callout: visible mid-right, but faded/low-contrast (mid-fade). **PARTIAL** (legible, but dim).
- **`DOMINO CASCADE x12!` callout: NOT VISIBLE anywhere in the shot** (only the scorecard's `DOMINO x12` line). Spec §8/§9 requires this callout visible. **FAIL on this per-shot specific.**
- `TREBUCHET LAUNCH!` and `SHOCKWAVE IMPULSE!` callouts are present but heavily faded (low contrast, mid-fade). The trebuchet itself (left) reads more as a ramp + large grey shockwave ring than as an A-frame counterweight machine. **PARTIAL.**
- Scorecard anomaly worth noting: `COLLAPSE: 0% (0 Joints Snapped)` while the citadel is visibly collapsed — the collapse metric counts snapped joints only, and the citadel topple snapped none. Live-computed, not a render defect, but it undercuts the "citadel ≥ 60%" target story in this frame.

### Shot 3 — `3-hydro-dam-breach.png` — **PARTIAL PASS** (1 text defect + 2 content gaps)

- Toolbar, scorecard, Controls Pill, top bar, `STRESSPOINT` title: visible and legible. Scorecard: `BUILT PARTS IN MOTION: 60 / 188 BODIES` (wraps onto two lines — "BODIES" alone on line 2; see §9 deviation 16), `COLLAPSE: 50% (4 Joints Snapped)`, `SANDBOX SCORE: 1,285 PTS — RANK: D`, `TARGET: BEADS ≥ 100 + WHEEL ≥ 3 REV/S`, `DOMINO x0 • BEADS: 57`. **PASS with the wrap noted.**
- Beads through breach: cyan bead torrent/pool pouring at bottom centre — clearly visible. **PASS.**
- Paddlewheel spinning (`rev > 0` label): the cyan spoked wheel is visible with a dark-pill label `0.9 rev` — **PASS on "rev > 0", PARTIAL on the target**: 0.9 rev is far under the ≥ 3 rev/s target and the static frame cannot show spin. (My later live re-capture of preset 3 reached `3.4 rev`, proving the wheel does spin up — the submitted shot was just captured early. See §7.)
- **Text-overlap defect — FAIL on "no overlapping text":** zoomed crop of the bottom-centre confirms **two `STRESSPOINT` hull labels overlap each other** near the crates — the left one is partly hidden behind a white crate outline and the right one sits on top of it ("STRESSPOINT" + "STRESSPOINT" colliding around x≈840–870). This is the same defect visible in my live preset-3 re-capture, so it is systematic (the label is drawn centred on each hull at `render.js:133`, and two hulls/crates sit adjacent), not a one-frame accident.
- Dam / red fracturing girders / crates: **PARTIAL** — no truss dam structure is clearly identifiable (beads appear to pour from behind the hazard-striped ramp); no red/fracturing lower girders are clearly visible; no crates sliding down a ramp are visible. The `JOINT SNAPPED! BLAST ≥ 5.0 kN` callout is present but very faded. Wrecking ball (`500 kg`) hanging centre is visible. See §9 deviations 14–15.

### Shot 4 — `4-blueprint-building.png` — **PASS** (1 minor note)

- `SNAP: NODE #14 [WELD READY]` top-left on a dark pill, fully legible. Blueprint grid clearly visible across the whole canvas. **PASS.**
- Rocket Thruster slot (4) selected/highlighted (count 2); a thruster cone is being dragged with cyan tether lines, and a rocket crawler hull with wheels sits bottom-centre with an orange flame plume (thruster firing). **PASS.**
- Toolbar, scorecard (`0 PTS — RANK: F`, `TARGET: FREE BUILD — SNAP TO GRID`), Controls Pill, top bar all legible. **PASS.**
- Minor note: the yellow `STRESSPOINT` label on the crawler hull is **partly obscured — its leading "S" is hidden behind the hull/wheel edge** (zoomed crop reads "TRESSPOINT"). Same hull-label placement issue as shot 3, milder here.

---

## 7. Game run check — headless Chrome (re-run by me)

**How I drove it** (the task's prescribed route, with two environment fixes I had to discover — recorded here so the next run doesn't repeat the debugging):

- Binary: `/opt/hatch/bin/hatch-chromium-sandbox` (a bubblewrap launcher around `/opt/meta-chromium/chrome`).
- The launcher needs the WebGL policy flags or Chrome refuses to start: `--hatch-webgl-allowed-domains-file=/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt --hatch-webgl-allowed-domains-sha256=8097045f0459c96c4cdc76e3a1af4e0f43f640b4b59c43d6db35e3641c0264c6` (file contains the magic token `hatch-webgl-all-origins-v1`).
- `--remote-debugging-pipe` fds must arrive as fds **3 and 4 in the launcher process itself**. A `preexec_fn` `dup2` does **not** survive CPython `fork_exec`'s fd handling (proven: fd 3 survived, fd 4 was closed — my probe child wrote to fd 4 and the parent read nothing; `strace` showed the launcher opening its workspace bind onto fd 4). Fix: arrange the pipes in the **parent** (`os.pipe()` returns 3,4,5,6; `dup` the parent write end aside, `dup2` the child write end onto fd 4) and pass `pass_fds=(3, 4)` with no `preexec_fn`.
- The launcher strips `--no-sandbox` from the inner Chrome args, so `--no-zygote` must NOT be passed either (Chrome errors "Zygote cannot be disabled if sandbox is enabled"). Final working flags: `--headless=new --disable-gpu --disable-dev-shm-usage --no-first-run --hide-scrollbars --remote-debugging-pipe --user-data-dir=<pre-existing> --allow-file-access-from-files --window-size=1280,800`, plus the two WebGL policy flags. TCP debugging port was not used; `file://` URL + `Emulation.setDeviceMetricsOverride` 1280×800.
- Driver: `/tmp/sp-driver.py` and `/tmp/sp-driver2.py` (Python stdlib only; `\0`-delimited JSON over fds 3/4). Live captures saved to `/tmp/sp-live*.png`.

**Run 1 (29 Nov 08:36 WIB)** — navigate to `file:///home/hatch/workspace/makefun-physics-sandbox/game/index.html`, wait ~4 s, probe, screenshot, then F2 → F3 → F4 → F1 (each +2.5 s, probe + screenshot):

- **Console errors: 0. Exceptions (`Runtime.exceptionThrown`): 0.** **PASS.**
- **Log warnings: only repeated `AudioContext was not allowed to start…` warnings** (autoplay policy; `audio.js:14` `ensureAudioContext`, called via `playThrusterHiss` during the pre-step). Expected pre-gesture behaviour per spec §5, but noisy — run 2 counted **103** such warnings (the hiss retry fires every frame while thrusters burn pre-gesture). No other warnings/errors. The D-Bus / SODA component errors in Chrome's own stderr are environment noise, not page errors.
- **Boot (t≈4 s):** preset 1 live, canvas 1280×800, title `STRESSPOINT: Contraption & Crash Foundry`, scorecard populated (4,692 PTS — RANK S; `AIR DISTANCE: 23.2 m (30.8 m/s)`; `COLLAPSE: 63% (10 Joints Snapped)`), toolbar + Controls Pill visible. Rover had already crossed and landed on the east ledge by 4 s (tilted, `PITCH -24°`) — the spectacle is front-loaded in the first ~2 s, then settles. Live and mid-action throughout; never a title screen or frozen frame. **PASS.**
- **F2:** probe `preset: 2, presetName: PRESET 2 — TREBUCHET`, payload `x: 1181, trail: 60`, callout `+1,200 TREBUCHET DIRECT HIT!`, score 2,240/C, domino chain 13. Screenshot confirms visually. **PASS.**
- **F3:** probe `preset: 3, presetName: PRESET 3 — HYDRO-DAM`, 188 bodies, `beadsThroughBreach: 61`, collapse 50% (4 snapped), score 1,305/D. Paddlewheel label read `3.4 rev` in the screenshot (spun up from the submitted shot's `0.9 rev`). **PASS.**
- **F4:** probe `preset: 4, presetName: PRESET 4 — BLUEPRINT CANYON`, 9 bodies, 0 pts/RANK F, blueprint grid visible. **PASS.**
- **F1 (back):** top-bar `[Preset 1]` active + preset-1 scene + rover airborne again (`7.9 m/s (AIRBORNE)`, `PITCH -18°`, 4,573 PTS — RANK S) in the screenshot. **PASS (visually).** The `Runtime.evaluate` probe for preset 1 returned `null` twice (see anomaly note below); the switch itself is confirmed by screenshot + top bar + scorecard.

**Run 2 (29 Nov 08:37 WIB)** — fresh profile, probe immediately on boot, then F2 → F1:

- **Probe anomaly (recorded honestly):** `Runtime.evaluate` returned `null` for my preset-1 probe expressions in both runs, while the identical probe machinery returned full data for presets 2, 3, and 4. The page was demonstrably alive (screenshots captured immediately after each null probe; the wait-loop's trivial `window.__stresspoint.preset` probe returned a value). I could not determine the cause from the evidence — possibly my probe expression racing the `requestAnimationFrame` loop or a quirk of `returnByValue` on the preset-1 rover object. **This is a probe-side anomaly, not a game failure:** preset-1 state is confirmed independently by two screenshots, the top bar, and the scorecard in both runs. Flagged here rather than papered over.
- **t=0 determinism — STRONGEST RESULT:** the screenshot captured ~0.25 s after boot (`/tmp/sp-live-t0.png`) is **byte-for-byte identical** to the submitted `1-hero-bridge-siege.png` (sha256 `112f912d…`, `cmp` IDENTICAL, 250,638 bytes). The 95-frame pre-step reproduces the exact same pixels across independent runs. **PASS.**
- **0 exceptions, 0 console errors; 103 AudioContext autoplay warnings** (same cause as run 1).
- **F1 after F2:** screenshot shows `[Preset 1]` active, preset-1 scene, rover airborne. **PASS (visually).**

**Not run here:** 1024×768 playtest (spec §12 mentions it; my task's item 7 specifies 1280×800 only) — **NOT VERIFIED**, no claim made. Keyboard actions beyond F1–F4 (SPACE/A/D/T/R, right-click slice, mute) were not driven in this run — **NOT VERIFIED** here (only F1–F4 switching + boot state were exercised).

---

## 8. Gate-readiness checklist

Rows from the spec §12 / rules checklist + transcript-gate items. **No row is marked PASS without evidence.**

| Gate row | Status | Evidence (one line) |
|---|---|---|
| `game_files`: `index.html` ≤ 1 MiB | **PASS** | 7,059 B (§1). |
| `game_files`: `game/` ≤ 993 files/dirs, ≤ 48 MiB | **PASS** | 19 entries, 109,370 B (§1). |
| `game_files`: every path ≤ 1,000 UTF-8 bytes | **PASS** | Longest path 38 chars (§1). |
| `game_files`: `/output` ≤ 1,000 entries / 64 MiB | **PASS (projected)** | game+screenshots ≈ 1.0 MB + dossier (cap 1.5 MiB) (§1); final total needs the vendor run. |
| `references`: no external refs in game code/HTML/CSS | **PASS** | No `http(s)://` in `game/`; single local module script; system fonts only (§4). |
| `references`: no `eval`/`new Function`/service worker/cookie | **PASS** | Grep: none (§4). |
| `references`: no commercial game names | **PASS** | Grep: none in game/main/serve/README; only the spec's own prohibition line (§4). |
| `screenshots`: 3–4 images, valid names, first is cover | **PASS** | 4 PNGs, names valid, `1-hero-bridge-siege.png` first (§5). |
| `screenshots`: each ≤ 256 KiB, 1280×800 | **PASS** | 208,837–250,638 B, all 1280×800 (§5). |
| `screenshots`: real renders of this game's own code, unedited | **PASS (shot 1 proven; shots 2–4 consistent)** | Shot 1 reproduced byte-identically by my own headless run (§7); shots 2–4 match live preset 2/3/4 states in my re-runs (same scenes, scores, labels). |
| `screenshots`: content QC (toolbar/scorecard/motion/readability) | **PASS / PARTIAL** | Shot 1 PASS, shot 4 PASS; shot 2 PARTIAL (missing `DOMINO CASCADE x12!` callout, citadel not 3-storey); shot 3 PARTIAL (overlapping `STRESSPOINT` labels, wheel 0.9 rev, no crates visible) (§6). |
| `dossier_matches`: `dossier.json` byte-identical to `buildDossier` output, ≤ 1.5 MiB | **BLOCKED (vendor)** | `vendor/makefun-game.ts` missing; `main.ts` fails at import (§3). Cannot be verified until it lands. |
| `dossier` text cap 163,840 UTF-8 bytes | **CANNOT-VERIFY-HERE** | Raw source is 109,370 B (under cap), but what the dossier includes is defined by the missing vendor file (§1). |
| `js_parses`: every `.js` parses as ES module | **PASS** | 16/16 modules pass `node --check` as `.mjs` copies (§7-adjacent; run during §4 checks). |
| `main.ts`: Node 22 stdlib only | **PASS (inspection)** | Only `node:fs/promises`, `node:path`, `node:url` imports (§3). Runtime on Node 22 itself not verified (local Node is v24.22.1). |
| `main.ts`: creates output dir first; deletes only contents | **PASS (inspection)** | `mkdir` first, `rm` on listed entries only, no `rmSync` of the dir (§3). |
| `main.ts`: exit 0 within 10 s | **BLOCKED (vendor)** | Run exits 1 with `ERR_MODULE_NOT_FOUND` only (§3). |
| Determinism: two `main.ts` runs byte-identical | **BLOCKED (vendor)** | Cannot run at all until the vendor file lands (§3). (Game-side determinism *is* proven: the t=0 frame reproduces byte-identically, §7.) |
| Transcript gate: `thinking_reproduces` ≥ 30% authored | **CANNOT-VERIFY-HERE** | Needs the submission session transcript/records; no transcript data exists in the work dir. No claim made. |
| Transcript gate: entrypoint (`main.ts`) ≥ 1 authored line | **PASS (in-file evidence)** | Hand-written header comment + post-build summary logs present in `main.ts` (§3). Whether the transcript counts them as authored is for the gate, not this file. |
| Transcript gate: `thinking_revised` 2+ messages | **CANNOT-VERIFY-HERE** | Needs session records; none in the work dir. |
| Transcript gate: `thinking_turns` ≥ 5 | **CANNOT-VERIFY-HERE** | Needs session records; none in the work dir. |
| Transcript gate: `thinking_in_window` (opened 29 Nov 2026; deadline 30 Nov 10:00 WIB) | **CANNOT-VERIFY-HERE** | Needs session timestamps; file mtimes in the repo are 29 Nov 07:45–08:30 WIB, consistent with the window, but mtimes are not transcript evidence. |
| LICENSE (MIT) at root; `.makefun/owner.json` wallet; README badges | **PASS** | §2. |
| Playtest 1280×800: no console errors, t=0 mid-action, toolbar/scorecard legible | **PASS** | 0 errors/exceptions in two headless runs; t=0 frame reproduced byte-identically (§7). |
| Playtest 1024×768 | **NOT VERIFIED** | Not run in this phase (out of my item-7 scope). |
| SPACE/A/D/T/R/F1–F3, right-click slice, mute | **PARTIAL — NOT VERIFIED except F1–F4** | F1–F4 verified (probes + screenshots). Other inputs were not driven headlessly in this phase. |
| Text ≥ 14px everywhere, dark pills on floating labels | **PASS (code) / PARTIAL (visual)** | Code floor is 14px everywhere; all four shots legible at 100% — except the overlapping `STRESSPOINT` labels in shot 3 (and partly shot 4), which is overlap, not size (§6). |

---

## 9. Known deviations from Aragon's spec (all phases, one place)

No separate implementation / playtest / fix / micro-fix reports exist in the work dir (`docs/` holds only `spec.md`; I did not open the Aragon plan or any kit material). Deviations beyond spec §13 are therefore the ones I derived from reading the code (fix evidence is in code comments) and from my own verification findings. Each is labelled by source.

**From spec §13 (design/spec phase, as written in the spec itself):**

1. **Slow-mo speeds reconciled (spec §13.1).** Aragon said both 0.35x boot slow-mo and 0.25x bullet-time; spec keeps both (boot 0.35x, T toggles 0.25x, hero shot in 0.25x). Verified in code: `OPENING_SLOW_MO = 0.35`, `BULLET_TIME = 0.25` (`main.js`); live probes show `timeScale: 0.35` at boot.
2. **Text floor 14px, not the skill's 15.5px (spec §13.2).** Spec adopts 14px per Aragon + brief. Verified: no sub-14px font in code (§6).
3. **File layout made concrete (spec §13.3).** Aragon gave no file list; spec fixes `index.html` + single-job modules. Count discrepancy (not a structural problem): spec §13.3 and the README both say "**14** single-job modules", but spec §2's own layout list names **16** files and the built tree has exactly those 16 (`main`, `physicsWorld`, `stressJoints`, `vehicleParts`, `rocketThrusters`, `explosives`, `dominoesAndBall`, `hydroBeads`, `particles`, `telemetry`, `toolbar`, `hud`, `presets`, `audio`, `input`, `render`). The "14" figure in §13.3/README is simply wrong; the 16 files are all single-job and match §2.
4. **Goals/scoring made explicit (spec §13.4).** Rank bands F<500 … S≥4,500 and per-preset targets added. Verified present in scorecard/target lines.
5. **F4 = empty blueprint canyon (spec §13.5).** Aragon defined only 3 presets; spec defines F4 as free-build canyon. Verified working (§7).
6. **vendor/ pending, not copied (spec §13.6).** Kit tarball flagged; `main.ts` written against the documented `buildDossier` interface; `vendor/` holds only `PENDING.md` + `README.md`. Still true at verification time — the hard blocker (§3).
7. **Audio initialisation note (spec §13.7).** Audio inits on first user gesture; silent pre-stepped t=0 is expected. Partially true in practice — see deviation 17 (audio code *attempts* to start during the pre-step, producing 100+ warnings).

**Implementation / fix / micro-fix phase (derived from code comments and the built tree):**

8. **Screenshot filenames renamed vs spec §2/§9.** Spec requires `01-rocket-rover-bridge-siege.png`, `02-trebuchet-domino-citadel.png`, `03-hydro-dam-breach.png`, `04-blueprint-building.png`. Actual files are `1-hero-bridge-siege.png`, `2-trebuchet-citadel.png`, `3-hydro-dam-breach.png`, `4-blueprint-building.png`. Harmless: alphabetical order is unchanged, the cover is still first by name, names still match the allowed pattern.
9. **Toolbar slot height 58px, not the spec §6.1 96×68px.** `game/index.html:89` sets `.tool-slot { width: 96px; height: 58px; }`. The dock renders fine at 1280×800; the 10px height difference is a layout deviation only.
10. **Scorecard narrowed 420px → 310px (fix-phase, `index.html` comment).** Done so the panel would not cover the east ledge / citadel / paddlewheel; longest line measured 280px vs 282px inner width. Consequence: in preset 3 the line `BUILT PARTS IN MOTION: 60 / 188 BODIES` still wraps ("BODIES" on its own line) — see deviation 16.
11. **Live values differ from spec §7 design targets (tuning variance, not a code deviation).** Spec targets: `44 / 48 BODIES`, `18.6 m`, `68% (14 Joints Snapped)`, `4,850 PTS — RANK: S`, rover `28.4 m/s`, `25°` pitch. Captured shot 1: `49 / 89 BODIES`, `11.4 m (30.8 m/s)`, `63% (10 Joints Snapped)`, `3,985 PTS — RANK: A`, `29.1 m/s (AIRBORNE)`, `PITCH -10°`. My live runs show the same values drifting run to run (e.g. 4,692/S at t≈4 s, 4,573/S after F1). All values are live-computed, so the spec's numbers were tuning targets the build did not exactly hit — most visibly the score (A, not S) and air distance (11.4 m, not ≥ 20 m) at the captured moment.
12. **Shot 1 bridge reads as debris, not "8 girders glowing red/amber + 6 snapped girders tumbling" (spec §7).** The bridge is already fully collapsed into a debris pile + cable triangle at the captured moment; no countable red/amber girders are identifiable in the frame.
13. **Shot 2: no 3-storey citadel, no `DOMINO CASCADE x12!` callout, collapse 0% (spec §8/§9).** The citadel is a single row of dominoes on a platform; the cascade callout never appears in the shot (only the scorecard's `DOMINO x12`); the scorecard reads `COLLAPSE: 0%` because the collapse metric counts snapped joints only. The `+1,200 TREBUCHET DIRECT HIT!` callout is present but faded.
14. **Shot 3: paddlewheel at `0.9 rev` vs the ≥ 3 rev/s target; no crates; dam unclear (spec §8/§9).** The wheel does spin (my later live capture read `3.4 rev`), so this is a capture-moment issue, not a broken toy. No crates sliding down a ramp are visible; no truss dam or red fracturing lower girders are clearly identifiable in the frame.
15. **Callout pill-clear + stacking logic added (fix-phase, `telemetry.js: keepCalloutsClearOfControlsPill`).** Callouts overlapping the Controls Pill are lifted so their box bottom clears the pill top by 8px, then stacked in 32px steps. It works in submitted shot 1 (both callouts fully clear) but a later live callout instance after F1 was still partly tucked behind the pill edge — the lift runs on a schedule, so timing can still produce a clipped frame.
16. **Preset-3 scorecard line wraps (fix-phase side effect).** `BUILT PARTS IN MOTION: 60 / 188 BODIES` wraps to two lines in shot 3 (and `18 / 188` in my live F3 capture), contradicting the `index.html` comment's "longest line 280px vs 282px inner width" claim for 3-digit totals. Cosmetic.
17. **Audio attempted during the pre-step (implementation deviation from spec §13.7's intent).** `fireRocketThrusters` calls `playThrusterHiss` during the 95-frame pre-step (`main.js:85` → `rocketThrusters.js:50` → `audio.js:73` → `ensureAudioContext` at `audio.js:14`), which fires a repeated `AudioContext was not allowed to start` warning every frame pre-gesture (103 warnings in one headless run). It fails soft (no error, no blocked load), but the spec's "init on first user gesture" is not what the code does — the code tries, the browser refuses, and it retries.
18. **`STRESSPOINT` hull label overlaps (implementation).** The label is drawn centred on each hull (`render.js:133`); when two hulls/crates sit adjacent (preset 3) or a wheel overlaps the hull (preset 1/4), the text collides or loses its leading character — confirmed in shot 3 (two labels overlapping), shot 4 ("TRESSPOINT"), and live runs ("SSPOINT" on the rover). The same draw call is fine when the hull is isolated (shot 1, shot 2).
19. **Paddlewheel hit radius widened +8 → +30 (micro-fix, `dominoesAndBall.js` comment).** Beads pool at y≈745, below the old 54px reach, "so almost no bead ever struck a paddle"; per-hit kick also enlarged so a real torrent spins the wheel to a visible rev/s instead of "0.03 rev in 12 s". This fix is why deviation 14's wheel reads 0.9 rev at capture and 3.4 rev seconds later.
20. **Local Node is v24.22.1, not Node 22 (environment, not code).** `main.ts` uses only `node:` stdlib imports, but it has not been executed under Node 22 anywhere in this verification.

---

## Appendix — evidence locations

- This record: `~/workspace/makefun-physics-sandbox/docs/verification.md`
- Spec read: `~/workspace/makefun-physics-sandbox/docs/spec.md`
- Playbook read: `~/workspace/custom-skills/makefun_bounty_submission/SKILL.md`
- Throwaway drivers (not part of the entry): `/tmp/sp-driver.py`, `/tmp/sp-driver2.py`, `/tmp/sp-strace-run.py`, `/tmp/sp-fdtest.py`
- Live captures (not part of the entry): `/tmp/sp-live1.png`, `/tmp/sp-live-t0.png` (byte-identical to shot 1), `/tmp/sp-live-F1.png`, `/tmp/sp-live-F2.png`, `/tmp/sp-live-F3.png`, `/tmp/sp-live-F4.png`, `/tmp/sp-live2-F1.png`, `/tmp/sp-live2-F2.png`
- Zoom crops: `/tmp/sp-crop1.png`, `/tmp/sp-crop3.png`, `/tmp/sp-crop4.png`
- `main.ts` run output dir: `/tmp/sp-out` (empty — import failed before any copy)
- Module parse copies: `/tmp/sp-parse/*.mjs` (16/16 `node --check` OK)
