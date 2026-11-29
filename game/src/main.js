// main.js — entry: boot, init(), the 95-frame pre-step, the rAF loop, wiring.
// The game boots straight into live simulation. init() loads Preset 1 and
// synchronously pre-steps 95 physics frames (1/60) before the first draw, so
// t=0 already shows the rover airborne, the bridge mid-collapse, the C4
// shockwave expanding, and the dominoes mid-topple. No title screen, no
// tutorial modal, no frozen build mode.

import { stepPhysicsWorld, FIXED_STEP } from './physicsWorld.js';
import { fractureJointOverLimit } from './stressJoints.js';
import { applyDriveTorque, updateRoverTelemetry, updateSuspensionSprings } from './vehicleParts.js';
import { fireRocketThrusters } from './rocketThrusters.js';
import { checkVolatilityBarrelImpacts, checkC4ImpactTriggers } from './explosives.js';
import { countDominoChain, updatePaddlewheelSpin } from './dominoesAndBall.js';
import { spawnHydroBeadStream, countBeadsThroughBreach } from './hydroBeads.js';
import { createParticleSystem, updateVisualParticles } from './particles.js';
import { updateFloatingCallouts, computeSandboxScore } from './telemetry.js';
import { createBuildToolbar, selectBuildTool, updateToolbarCounts } from './toolbar.js';
import { createTopBarControls, updateScorecardPanel, updateControlsPill, updateSlowMoIndicator, showSnapNodeLabel, setActivePresetButton } from './hud.js';
import { loadPresetScene } from './presets.js';
import { createAudioEngine } from './audio.js';
import { attachMouseBuildControls, attachKeyboardControls, updateSpringTether, detonateAllC4Charges } from './input.js';
import { drawGameFrame } from './render.js';

export const PRESTEP_FRAMES = 95;
export const OPENING_SLOW_MO = 0.35;
export const BULLET_TIME = 0.25;

export function createSandboxState(canvas) {
  return {
    canvas,
    ctx: canvas.getContext('2d'),
    world: null,
    visualParticles: createParticleSystem(),
    callouts: [],
    score: { snapped: 0, directHits: 0, latest: null },
    selectedTool: 1,
    keys: new Set(),
    mouse: { x: 640, y: 400, down: false },
    hoveredNode: null,
    dragStart: null,
    tether: null,
    rover: null,
    thrusters: [],
    jets: [],
    dominoes: [],
    barrels: [],
    c4Charges: [],
    wreckingBall: null,
    paddlewheel: null,
    trebuchet: null,
    payload: null,
    scriptedEvents: [],
    preset: 1,
    presetName: 'PRESET 1 — BRIDGE SIEGE',
    presetTarget: 'COLLAPSE ≥ 70% + AIR ≥ 20 m',
    blueprintMode: false,
    thrusterFiring: false,
    timeScale: OPENING_SLOW_MO,
    bulletTime: false,
    muted: false,
    audio: createAudioEngine(),
    elapsed: 0,
    frameCount: 0,
  };
}

export function advanceSimulationFrame(state, dt) {
  const world = state.world;
  stepPhysicsWorld(world, dt);
  fractureJointOverLimit(world, state);
  checkVolatilityBarrelImpacts(world, state);
  checkC4ImpactTriggers(world, state);
  // Driving: A/D or arrow keys push the rover wheels.
  const driveLeft = state.keys.has('a') || state.keys.has('A') || state.keys.has('ArrowLeft');
  const driveRight = state.keys.has('d') || state.keys.has('D') || state.keys.has('ArrowRight');
  if (state.rover) {
    if (driveLeft) applyDriveTorque(world, state.rover, -1, dt);
    if (driveRight) applyDriveTorque(world, state.rover, 1, dt);
    updateSuspensionSprings(world, state.rover);
    updateRoverTelemetry(world, state.rover, dt);
  }
  // Thrusters fire while SPACE/W is held, or while the pre-step script says
  // so. fireRocketThrusters itself distinguishes the two (player burn gets
  // the boost; the scripted burn keeps the t=0 launch intact), so call it
  // whenever thrusters exist instead of injecting a fake ' ' key.
  if (state.thrusters.length > 0) fireRocketThrusters(world, state, state.thrusters, dt);
  if (state.keys.has(' ')) detonateAllC4Charges(world, state);
  // Trebuchet payload trail: the payload's body particle carries the trail
  // so render.js can draw its dotted trajectory arc, same as the rover's.
  // The payload still explodes on launch (speed > 14 m/s trips its
  // volatility barrel), but the body keeps flying and the trail keeps
  // growing, so the arc is visible across the screen before/after the blast.
  if (state.payload) {
    const payloadBody = state.payload.body;
    payloadBody.trail.push({ x: payloadBody.x, y: payloadBody.y });
    if (payloadBody.trail.length > 60) payloadBody.trail.shift();
  }
  for (const jet of state.jets) spawnHydroBeadStream(world, state, jet, dt);
  if (state.paddlewheel) updatePaddlewheelSpin(world, state.paddlewheel, dt);
  if (state.dominoes.length > 0) countDominoChain(world, state.dominoes);
  if (state.preset === 3) countBeadsThroughBreach(world, 560, 700, 1);
  updateSpringTether(state, dt);
  updateVisualParticles(state.visualParticles, dt);
  updateFloatingCallouts(state, dt);
}

export function runPresetPreStep(state) {
  for (let frame = 0; frame < PRESTEP_FRAMES; frame += 1) {
    for (const event of state.scriptedEvents) {
      if (event.frame === frame) event.run();
    }
    advanceSimulationFrame(state, FIXED_STEP);
  }
}

export function switchSandboxPreset(state, presetNumber) {
  loadPresetScene(state, presetNumber);
  runPresetPreStep(state);
  state.timeScale = OPENING_SLOW_MO;
  state.bulletTime = false;
  setActivePresetButton(presetNumber);
  updateToolbarCounts(state);
  updateScorecardPanel(state);
  updateSlowMoIndicator(state);
}

export function toggleBulletTime(state) {
  state.bulletTime = !state.bulletTime;
  state.timeScale = state.bulletTime ? BULLET_TIME : 1;
  updateSlowMoIndicator(state);
}

export function resetSandboxToBlueprint(state) {
  switchSandboxPreset(state, state.preset);
}

export function bootSandboxGame() {
  const canvas = document.getElementById('gameCanvas');
  const state = createSandboxState(canvas);
  window.__stresspoint = state;
  loadPresetScene(state, 1);
  runPresetPreStep(state);
  createBuildToolbar(state, (toolId) => selectBuildTool(state, toolId));
  createTopBarControls(state, {
    onPreset: (n) => switchSandboxPreset(state, n),
    onReset: () => resetSandboxToBlueprint(state),
    onToggleSlowMo: () => toggleBulletTime(state),
  });
  updateControlsPill(state);
  attachMouseBuildControls(canvas, state);
  attachKeyboardControls(state, {
    onPreset: (n) => switchSandboxPreset(state, n),
    onReset: () => resetSandboxToBlueprint(state),
    onToggleSlowMo: () => toggleBulletTime(state),
  });
  updateToolbarCounts(state);
  updateScorecardPanel(state);
  updateSlowMoIndicator(state);
  setActivePresetButton(1);

  let lastTime = performance.now();
  function animationFrameLoop(now) {
    const rawDt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    state.elapsed += rawDt;
    // Opening climax runs at 0.35x slow-mo, then eases back to full speed.
    if (!state.bulletTime && state.elapsed > 7) state.timeScale = 1;
    const dt = FIXED_STEP * state.timeScale;
    advanceSimulationFrame(state, dt);
    drawGameFrame(state.ctx, state);
    state.frameCount += 1;
    if (state.frameCount % 6 === 0) {
      updateScorecardPanel(state);
      updateToolbarCounts(state);
      if (state.hoveredNode) {
        let nodeIndex = 0;
        for (const node of state.world.nodes.values()) {
          nodeIndex += 1;
          if (node === state.hoveredNode) break;
        }
        showSnapNodeLabel(state, nodeIndex);
      } else {
        showSnapNodeLabel(state, null);
      }
    }
    requestAnimationFrame(animationFrameLoop);
  }
  drawGameFrame(state.ctx, state);
  requestAnimationFrame(animationFrameLoop);
  return state;
}

document.addEventListener('DOMContentLoaded', () => {
  bootSandboxGame();
});
