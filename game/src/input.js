// input.js — mouse build/grab/fling, right-click slice, keyboard controls.
// Left-drag with a build tool draws girders/cables between snap nodes; with
// any other tool it grabs a body on a visible spring tether and flings it.
// Right-click slices beams, cables, and parts in real time.

import { getOrCreateSnapNode, createTrussGirder, createTensionCable } from './stressJoints.js';
import { createDriveWheel, createArmoredHull } from './vehicleParts.js';
import { createRocketThruster } from './rocketThrusters.js';
import { createC4Charge, createVolatilityBarrel, detonateC4Charge } from './explosives.js';
import { createDominoSlab, createPendulumWreckingBall } from './dominoesAndBall.js';
import { createHydroBeadJet } from './hydroBeads.js';
import { addImpactCallout } from './telemetry.js';
import { selectBuildTool } from './toolbar.js';

export function canvasMousePosition(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
}

export function findNearestParticle(world, x, y, maxDist = 40) {
  let best = null;
  let bestDist = maxDist;
  for (const p of world.particles) {
    if (p.fixed) continue;
    const dist = Math.hypot(p.x - x, p.y - y);
    if (dist < bestDist) { best = p; bestDist = dist; }
  }
  return best;
}

export function findNearestSnapNode(world, x, y, maxDist = 48) {
  let best = null;
  let bestDist = maxDist;
  for (const node of world.nodes.values()) {
    const dist = Math.hypot(node.x - x, node.y - y);
    if (dist < bestDist) { best = node; bestDist = dist; }
  }
  return best;
}

export function slicePartAtPoint(world, state, x, y) {
  let sliced = 0;
  for (const c of world.constraints) {
    if (c.broken) continue;
    const midX = (c.a.x + c.b.x) / 2;
    const midY = (c.a.y + c.b.y) / 2;
    if (Math.hypot(midX - x, midY - y) < 36) {
      c.broken = true;
      if (c.kind === 'girder') world.snappedJoints += 1;
      sliced += 1;
    }
  }
  for (const d of world.drawables) {
    if (d.kind === 'girder' && d.beam.broken) d.broken = true;
  }
  if (sliced > 0) {
    addImpactCallout(state, x, y - 16, `SLICED ${sliced} JOINT${sliced > 1 ? 'S' : ''}!`, '#EF4444');
    if (state.audio) state.audio.playSnapSound();
  }
  return sliced;
}

export function spawnToolAtPoint(world, state, toolId, x, y) {
  if (toolId === 3) return createDriveWheel(world, x, y, 22);
  if (toolId === 5) return createArmoredHull(world, x, y, 120, 44);
  if (toolId === 4) {
    const thruster = createRocketThruster(world, x, y, -Math.PI / 2, null);
    state.thrusters.push(thruster);
    return thruster;
  }
  if (toolId === 6) {
    const slab = createDominoSlab(world, x, y, 0);
    state.dominoes.push(slab);
    return slab;
  }
  if (toolId === 7) {
    const charge = createC4Charge(world, x, y);
    state.c4Charges.push(charge);
    return charge;
  }
  if (toolId === 8) {
    const ball = createPendulumWreckingBall(world, x, y - 260, 260, 34);
    state.wreckingBall = ball;
    return ball;
  }
  if (toolId === 9) {
    const jet = createHydroBeadJet(world, x, y, 0.4);
    state.jets.push(jet);
    return jet;
  }
  return null;
}

export function attachMouseBuildControls(canvas, state) {
  canvas.addEventListener('mousedown', (event) => {
    if (state.audio) state.audio.ensureAudioContext();
    const pos = canvasMousePosition(canvas, event);
    state.mouse.x = pos.x;
    state.mouse.y = pos.y;
    state.mouse.down = true;
    if (event.button === 2) {
      slicePartAtPoint(state.world, state, pos.x, pos.y);
      return;
    }
    const toolId = state.selectedTool;
    if (toolId === 1 || toolId === 2) {
      const node = findNearestSnapNode(state.world, pos.x, pos.y) || getOrCreateSnapNode(state.world, pos.x, pos.y);
      state.dragStart = { node, x: pos.x, y: pos.y };
      return;
    }
    if (toolId === 0) {
      const node = findNearestSnapNode(state.world, pos.x, pos.y);
      if (node) { node.fixed = true; node.invMass = 0; }
      return;
    }
    const grabbed = findNearestParticle(state.world, pos.x, pos.y, 60);
    if (grabbed) {
      state.tether = { particle: grabbed, x: pos.x, y: pos.y };
    } else {
      spawnToolAtPoint(state.world, state, toolId, pos.x, pos.y);
    }
  });

  canvas.addEventListener('mousemove', (event) => {
    const pos = canvasMousePosition(canvas, event);
    state.mouse.x = pos.x;
    state.mouse.y = pos.y;
    if (state.tether) { state.tether.x = pos.x; state.tether.y = pos.y; }
    const node = findNearestSnapNode(state.world, pos.x, pos.y);
    state.hoveredNode = node;
  });

  canvas.addEventListener('mouseup', (event) => {
    const pos = canvasMousePosition(canvas, event);
    if (state.dragStart) {
      const endNode = findNearestSnapNode(state.world, pos.x, pos.y) || getOrCreateSnapNode(state.world, pos.x, pos.y);
      const startNode = state.dragStart.node;
      if (endNode !== startNode) {
        if (state.selectedTool === 1) createTrussGirder(state.world, startNode.x, startNode.y, endNode.x, endNode.y, { a: startNode, b: endNode });
        if (state.selectedTool === 2) createTensionCable(state.world, startNode, endNode);
      }
      state.dragStart = null;
    }
    state.tether = null;
    state.mouse.down = false;
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}

export function attachKeyboardControls(state, callbacks) {
  window.addEventListener('keydown', (event) => {
    if (state.audio) state.audio.ensureAudioContext();
    const key = event.key;
    if (key === ' ') { event.preventDefault(); state.keys.add(' '); }
    if (key === 'w' || key === 'W') state.keys.add('w');
    if (key === 'a' || key === 'A') state.keys.add('a');
    if (key === 's' || key === 'S') state.keys.add('s');
    if (key === 'd' || key === 'D') state.keys.add('d');
    if (key.startsWith('Arrow')) { event.preventDefault(); state.keys.add(key); }
    if (key >= '0' && key <= '9') selectBuildTool(state, Number(key));
    if (key === 't' || key === 'T') callbacks.onToggleSlowMo();
    if (key === 'r' || key === 'R') callbacks.onReset();
    if (key === 'm' || key === 'M') {
      state.muted = !state.muted;
      if (state.audio) state.audio.setAudioMuted(state.muted);
    }
    if (key === 'F1') { event.preventDefault(); callbacks.onPreset(1); }
    if (key === 'F2') { event.preventDefault(); callbacks.onPreset(2); }
    if (key === 'F3') { event.preventDefault(); callbacks.onPreset(3); }
    if (key === 'F4') { event.preventDefault(); callbacks.onPreset(4); }
  });
  window.addEventListener('keyup', (event) => {
    state.keys.delete(' ');
    state.keys.delete('w');
    state.keys.delete('W');
    state.keys.delete('a');
    state.keys.delete('A');
    state.keys.delete('s');
    state.keys.delete('S');
    state.keys.delete('d');
    state.keys.delete('D');
    state.keys.delete(event.key);
  });
}

export function updateSpringTether(state, dt) {
  if (!state.tether) return;
  // Spring-tether grab: pull the grabbed body toward the cursor each frame.
  const { particle, x, y } = state.tether;
  particle.x += (x - particle.x) * 0.18;
  particle.y += (y - particle.y) * 0.18;
}

export function detonateAllC4Charges(world, state) {
  for (const charge of state.c4Charges) {
    if (charge.armed && !charge.detonated) detonateC4Charge(world, state, charge);
  }
}
