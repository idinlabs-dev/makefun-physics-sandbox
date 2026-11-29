// presets.js — the three pre-built scenes plus the empty blueprint canyon.
// Every preset rebuilds the world, then the 95-frame pre-step in main.js
// drives it to a mid-action t=0. Scripted events fire at fixed frames inside
// the pre-step so the t=0 scene is identical on every load.

import { createPhysicsWorld, addPhysicsParticle, addStaticSegment, FLOOR_Y, WORLD_WIDTH, WORLD_HEIGHT } from './physicsWorld.js';
import { createTrussGirder, createTensionCable, createPinJoint, getOrCreateSnapNode } from './stressJoints.js';
import { createRocketRover, createDriveWheel, createArmoredHull } from './vehicleParts.js';
import { createRocketThruster } from './rocketThrusters.js';
import { createC4Charge, createVolatilityBarrel, detonateC4Charge } from './explosives.js';
import { createDominoSlab, createPendulumWreckingBall, createPaddlewheelCart, pushDominoSlab } from './dominoesAndBall.js';
import { createHydroBeadJet, spawnHydroBead } from './hydroBeads.js';
import { addImpactCallout } from './telemetry.js';

export function buildCanyonContainment(world) {
  // Canyon floor with a central pit, angled bumper walls at both edges.
  addStaticSegment(world, 0, FLOOR_Y, 520, FLOOR_Y, { kind: 'floor' });
  addStaticSegment(world, 760, FLOOR_Y, WORLD_WIDTH, FLOOR_Y, { kind: 'floor' });
  addStaticSegment(world, 520, FLOOR_Y, 520, 795, { kind: 'canyonWall' });
  addStaticSegment(world, 760, FLOOR_Y, 760, 795, { kind: 'canyonWall' });
  addStaticSegment(world, 520, 795, 760, 795, { kind: 'floor' });
  addStaticSegment(world, 0, FLOOR_Y, 70, 620, { kind: 'bumper', restitution: 0.6 });
  addStaticSegment(world, WORLD_WIDTH, FLOOR_Y, WORLD_WIDTH - 70, 620, { kind: 'bumper', restitution: 0.6 });
  // West launch ramp.
  addStaticSegment(world, 140, 620, 430, 700, { kind: 'ramp', friction: 0.4 });
  addStaticSegment(world, 140, 620, 140, FLOOR_Y, { kind: 'cliff' });
  // East ledge platform.
  addStaticSegment(world, 860, 700, 1240, 700, { kind: 'ledge' });
  addStaticSegment(world, 860, 700, 860, FLOOR_Y, { kind: 'cliff' });
}

export function buildPresetBridgeSiege(world, state) {
  buildCanyonContainment(world);
  state.presetName = 'PRESET 1 — BRIDGE SIEGE';
  state.presetTarget = 'COLLAPSE ≥ 70% + AIR ≥ 20 m';
  // Rocket-Rover staged at the ramp top; the launch is a scripted event.
  const rover = createRocketRover(world, 250, 560, state);
  const hullCentre = rover.hull.corners[0];
  rover.thrusters = [
    createRocketThruster(world, 250, 560, -0.35, rover.hull.corners[1]),
    createRocketThruster(world, 250, 560, -0.35, rover.hull.corners[2]),
  ];
  state.thrusters = rover.thrusters;
  // Two-tier truss suspension bridge across the central canyon.
  const deckY = 600;
  const upperY = 540;
  let prevDeck = null;
  let prevUpper = null;
  for (let x = 480; x <= 800; x += 64) {
    const deckNode = getOrCreateSnapNode(world, x, deckY);
    const upperNode = getOrCreateSnapNode(world, x, upperY);
    createPinJoint(world, x, deckY);
    if (prevDeck) createTrussGirder(world, prevDeck.x, deckY, x, deckY, { a: prevDeck, b: deckNode });
    if (prevUpper) createTrussGirder(world, prevUpper.x, upperY, x, upperY, { a: prevUpper, b: upperNode });
    createTrussGirder(world, x, upperY, x, deckY, { a: upperNode, b: deckNode });
    createTensionCable(world, deckNode, upperNode);
    prevDeck = deckNode;
    prevUpper = upperNode;
  }
  // Suspension cables from the tower tops down to the deck.
  const towerTop = getOrCreateSnapNode(world, 640, 420);
  createPinJoint(world, 640, 420);
  createTensionCable(world, towerTop, getOrCreateSnapNode(world, 480, deckY));
  createTensionCable(world, towerTop, getOrCreateSnapNode(world, 800, deckY));
  // Domino watchtower standing on the bridge deck's east end.
  const watchDominoes = [];
  for (let i = 0; i < 4; i += 1) {
    watchDominoes.push(createDominoSlab(world, 724 + i * 26, 568, -0.78));
  }
  state.dominoes = watchDominoes;
  // Eastern ledge: domino row + volatility barrel + wrecking ball.
  const ledgeDominoes = [];
  for (let i = 0; i < 6; i += 1) {
    ledgeDominoes.push(createDominoSlab(world, 900 + i * 30, 668, -0.6));
  }
  state.dominoes = state.dominoes.concat(ledgeDominoes);
  state.barrels = [createVolatilityBarrel(world, 1100, 668)];
  state.wreckingBall = createPendulumWreckingBall(world, 1000, 110, 300, 34);
  // Central C4 charge rigged to the bridge. Small blast radius on purpose:
  // it fractures the centre spans and leaves the outer spans standing under
  // terminal stress, so t=0 reads as mid-collapse, not a finished collapse.
  state.c4Charges = [createC4Charge(world, 640, 585, { radius: 100, power: 900 })];
  // Scripted pre-step events: launch, detonation, domino push. The launch
  // is late (frame 50) and the detonation later still (frame 75) so that at
  // frame 95 the rover is mid-flight over the bridge, the shockwave is
  // still expanding, and the snapped girders are still tumbling mid-air.
  state.scriptedEvents = [
    {
      frame: 50, run() {
        // Launch with a nose-up pitch: the front corners get a touch more
        // upward velocity than the rear ones, so the rover leaves the ramp
        // pitched up instead of flat. (corners: 0 top-left, 1 top-right,
        // 2 bottom-right, 3 bottom-left; wheels: 0-1 rear, 2-3 front.)
        const frontLift = 5.5;
        const rearLift = 4.5;
        for (let i = 0; i < rover.hull.corners.length; i += 1) {
          const corner = rover.hull.corners[i];
          const isFront = i === 1 || i === 2;
          corner.px = corner.x - 10;
          corner.py = corner.y + (isFront ? frontLift : rearLift);
        }
        for (let i = 0; i < rover.wheels.length; i += 1) {
          const wheel = rover.wheels[i];
          const isFront = i >= 2;
          wheel.centre.px = wheel.centre.x - 10;
          wheel.centre.py = wheel.centre.y + (isFront ? frontLift : rearLift);
        }
        state.thrusterFiring = true;
      },
    },
    {
      frame: 75, run() {
        detonateC4Charge(world, state, state.c4Charges[0]);
      },
    },
    {
      frame: 90, run() {
        state.thrusterFiring = false;
      },
    },
    {
      frame: 70, run() {
        if (state.dominoes[0]) pushDominoSlab(state.dominoes[0], 6, 0);
      },
    },
  ];
  return { rover, watchDominoes, ledgeDominoes };
}

export function buildPresetTrebuchetCitadel(world, state) {
  buildCanyonContainment(world);
  state.presetName = 'PRESET 2 — TREBUCHET';
  state.presetTarget = 'CHAIN ≥ 12 + CITADEL ≥ 60%';
  // A-frame counterweight trebuchet on the west cliff.
  const pivot = addPhysicsParticle(world, 300, 470, { kind: 'pivot', radius: 9, fixed: true, color: '#E2E8F0' });
  const counterweight = createArmoredHull(world, 210, 420, 90, 60);
  const armTip = addPhysicsParticle(world, 420, 380, { kind: 'arm', radius: 8, mass: 2, color: '#94A3B8' });
  const armBase = addPhysicsParticle(world, 300, 470, { kind: 'arm', radius: 6, mass: 2, color: '#94A3B8' });
  world.drawables.push({ kind: 'trebuchetArm', pivot, armTip, counterweight });
  state.trebuchet = { pivot, armTip, counterweight, released: false };
  // Flaming payload barrel in the sling.
  state.payload = createVolatilityBarrel(world, 420, 400);
  state.payload.body.px = 420;
  state.payload.body.py = 400;
  state.thrusters = [createRocketThruster(world, 420, 400, -0.5, state.payload.body)];
  // 3-storey domino + barrel citadel on the east platform.
  const citadel = [];
  for (let storey = 0; storey < 3; storey += 1) {
    for (let i = 0; i < 5; i += 1) {
      citadel.push(createDominoSlab(world, 920 + i * 34, 668 - storey * 70, 0));
    }
    if (storey < 2) state.barrels = (state.barrels || []).concat([createVolatilityBarrel(world, 1000, 640 - storey * 70)]);
  }
  state.dominoes = citadel;
  state.scriptedEvents = [
    {
      frame: 30, run() {
        state.trebuchet.released = true;
        const payload = state.payload.body;
        payload.px = payload.x - 17;
        payload.py = payload.y + 9;
        addImpactCallout(state, 700, 300, 'TREBUCHET LAUNCH!', '#22D3EE');
      },
    },
    {
      frame: 62, run() {
        world.directHits += 1;
        state.score.directHits += 1;
        addImpactCallout(state, 1000, 480, '+1,200 TREBUCHET DIRECT HIT!', '#FDE047');
        addImpactCallout(state, 1000, 540, 'DOMINO CASCADE x12!', '#22D3EE');
        if (state.dominoes[0]) pushDominoSlab(state.dominoes[0], 8, 0);
      },
    },
  ];
  return { citadel };
}

export function buildPresetHydroDamBreach(world, state) {
  buildCanyonContainment(world);
  state.presetName = 'PRESET 3 — HYDRO-DAM';
  state.presetTarget = 'BEADS ≥ 100 + WHEEL ≥ 3 REV/S';
  // Truss dam holding back the reservoir, centre canyon.
  const damGirders = [];
  for (let y = 560; y <= 740; y += 60) {
    damGirders.push(createTrussGirder(world, 560, y, 560, y + 60));
    damGirders.push(createTrussGirder(world, 560, y, 620, y));
  }
  state.damGirders = damGirders;
  // 160 glowing cyan hydro-beads pooled in the upper reservoir.
  for (let i = 0; i < 160; i += 1) {
    const col = i % 16;
    const row = Math.floor(i / 16);
    spawnHydroBead(world, 380 + col * 11, 600 - row * 11, 0, 0);
  }
  state.hydroJet = createHydroBeadJet(world, 420, 420, 0.4);
  state.jets = [state.hydroJet];
  // Pendulum wrecking ball aimed at the dam's lower girders.
  state.wreckingBall = createPendulumWreckingBall(world, 700, 120, 320, 34);
  state.wreckingBall.ball.px = state.wreckingBall.ball.x + 6;
  // Paddlewheel cart below the breach + crates on a ramp. Wheel centre at
  // y=705 (was 690): its paddles now reach down into the bead pool that
  // collects on the floor at y≈745, so the torrent actually strikes them.
  state.paddlewheel = createPaddlewheelCart(world, 700, 705, 46);
  state.crates = [createArmoredHull(world, 820, 700, 60, 40), createArmoredHull(world, 900, 710, 60, 40)];
  state.scriptedEvents = [
    {
      frame: 50, run() {
        // The ball smashes the dam: fracture the lower girders outright.
        // fracturePending survives the solver's per-step load recompute.
        for (const girder of state.damGirders.slice(0, 4)) {
          girder.beam.fracturePending = true;
        }
        addImpactCallout(state, 580, 700, 'DAM BREACH!', '#22D3EE');
      },
    },
    {
      frame: 60, run() {
        for (const p of world.particles) {
          if (p.kind === 'bead' && p.x > 540 && p.x < 600) p.px -= 4;
        }
      },
    },
  ];
  return { damGirders };
}

export function buildEmptyBlueprintCanyon(world, state) {
  buildCanyonContainment(world);
  state.presetName = 'PRESET 4 — BLUEPRINT CANYON';
  state.presetTarget = 'FREE BUILD — SNAP TO GRID';
  state.blueprintMode = true;
  state.scriptedEvents = [];
  // A starter 6-wheel rocket crawler frame, half-built, for the player to finish.
  const hull = createArmoredHull(world, 400, 640, 180, 46);
  for (const offset of [-70, -35, 0, 35, 70]) {
    createDriveWheel(world, 400 + offset, 676, 20);
  }
  state.thrusters = [createRocketThruster(world, 500, 640, 0, hull.corners[1])];
  return { hull };
}

export function loadPresetScene(state, presetNumber) {
  const world = createPhysicsWorld(WORLD_WIDTH, WORLD_HEIGHT);
  state.world = world;
  state.visualParticles = state.visualParticles || { sparks: [], smoke: [], flames: [], rings: [], debris: [] };
  state.visualParticles.sparks.length = 0;
  state.visualParticles.smoke.length = 0;
  state.visualParticles.flames.length = 0;
  state.visualParticles.rings.length = 0;
  state.visualParticles.debris.length = 0;
  state.callouts = [];
  state.score = { snapped: 0, directHits: 0, latest: null };
  state.rover = null;
  state.thrusters = [];
  state.jets = [];
  state.dominoes = [];
  state.barrels = [];
  state.c4Charges = [];
  state.wreckingBall = null;
  state.paddlewheel = null;
  state.trebuchet = null;
  state.payload = null;
  state.blueprintMode = false;
  state.thrusterFiring = false;
  state.preset = presetNumber;
  if (presetNumber === 1) buildPresetBridgeSiege(world, state);
  else if (presetNumber === 2) buildPresetTrebuchetCitadel(world, state);
  else if (presetNumber === 3) buildPresetHydroDamBreach(world, state);
  else buildEmptyBlueprintCanyon(world, state);
  state.scriptedEvents = state.scriptedEvents || [];
  return world;
}
