// stressJoints.js — truss girders, pins, cables: live load, stress colour, snap.
// A girder is a steel truss (two rails + cross-bracing in the drawing), never a
// flat rectangle. A joint fractures when its measured load exceeds 5.0 kN.

import { addPhysicsParticle, addDistanceConstraint, FIXED_STEP } from './physicsWorld.js';
import { addImpactCallout } from './telemetry.js';
import { spawnSparkBurst } from './particles.js';

export const SNAP_LOAD_KN = 5.0;
export const STRESS_NOMINAL = 0.7;
export const STRESS_CRITICAL = 0.95;

export function stressColourForLoad(loadKn) {
  const ratio = loadKn / SNAP_LOAD_KN;
  if (ratio >= STRESS_CRITICAL) return '#EF4444';
  if (ratio >= STRESS_NOMINAL) return '#F59E0B';
  return '#22D3EE';
}

export function getOrCreateSnapNode(world, x, y) {
  const key = `${Math.round(x / 20)}:${Math.round(y / 20)}`;
  if (world.nodes.has(key)) return world.nodes.get(key);
  const node = addPhysicsParticle(world, x, y, { kind: 'node', radius: 7, mass: 0.5, color: '#CBD5E1' });
  world.nodes.set(key, node);
  world.drawables.push({ kind: 'node', particle: node });
  return node;
}

export function createTrussGirder(world, x1, y1, x2, y2, options = {}) {
  const a = options.a || getOrCreateSnapNode(world, x1, y1);
  const b = options.b || getOrCreateSnapNode(world, x2, y2);
  const beam = addDistanceConstraint(world, a, b, {
    type: 'distance', kind: 'girder', stiffness: 1, maxLoadKn: SNAP_LOAD_KN,
  });
  // Cross-bracing: a mid node stiffens the truss so it reads as a truss, not a rod.
  const midX = (a.x + b.x) / 2;
  const midY = (a.y + b.y) / 2;
  const mid = addPhysicsParticle(world, midX, midY, { kind: 'brace', radius: 3, mass: 0.2, color: '#64748B' });
  addDistanceConstraint(world, a, mid, { type: 'distance', kind: 'brace', stiffness: 1 });
  addDistanceConstraint(world, mid, b, { type: 'distance', kind: 'brace', stiffness: 1 });
  const girder = { kind: 'girder', a, b, mid, beam, broken: false };
  world.drawables.push(girder);
  return girder;
}

export function createPinJoint(world, x, y) {
  const pin = addPhysicsParticle(world, x, y, { kind: 'pin', radius: 6, mass: 0.4, color: '#E2E8F0' });
  world.drawables.push({ kind: 'pin', particle: pin });
  return pin;
}

export function createTensionCable(world, a, b, options = {}) {
  const cable = addDistanceConstraint(world, a, b, {
    type: 'spring', kind: 'cable', stiffness: 0.35,
    rest: options.rest ?? Math.hypot(b.x - a.x, b.y - a.y),
    maxLoadKn: 99,
  });
  world.drawables.push({ kind: 'cable', constraint: cable });
  return cable;
}

export function computeJointLoads(world) {
  for (const c of world.constraints) {
    if (c.kind !== 'girder' || c.broken) continue;
    const dist = Math.hypot(c.b.x - c.a.x, c.b.y - c.a.y);
    const strain = Math.abs(dist - c.rest) / Math.max(c.rest, 1);
    c.loadKn = strain * 60;
  }
}

export function fractureJointOverLimit(world, state) {
  for (const c of world.constraints) {
    if (c.kind !== 'girder' || c.broken) continue;
    // A joint fractures when its measured load exceeds 5.0 kN, or when an
    // explosion flagged it pending (see explosives.js: the solver recomputes
    // loadKn from strain every step, so the blast flag must survive that).
    if (c.loadKn <= SNAP_LOAD_KN && !c.fracturePending) continue;
    // Blast-triggered fractures carry fracturePending, not a measured load:
    // the solver recomputes loadKn from strain every step, so a blast
    // fracture would otherwise print its small measured load (0.0-1.7 kN)
    // as the snap cause. Never print a sub-threshold load: blast fractures
    // show BLAST, genuine overloads show their real measured load.
    const blastTriggered = !!c.fracturePending;
    c.broken = true;
    c.fracturePending = false;
    world.snappedJoints += 1;
    state.score.snapped += 1;
    const midX = (c.a.x + c.b.x) / 2;
    const midY = (c.a.y + c.b.y) / 2;
    spawnSparkBurst(state.visualParticles, midX, midY, 14);
    const loadText = blastTriggered
      ? 'BLAST ≥ 5.0 kN'
      : `${Math.max(c.loadKn, SNAP_LOAD_KN).toFixed(1)} kN`;
    addImpactCallout(state, midX, midY - 18, `JOINT SNAPPED! ${loadText}`, '#FDE047');
    if (state.audio) state.audio.playSnapSound();
    for (const d of world.drawables) {
      if (d.kind === 'girder' && d.beam === c) d.broken = true;
    }
  }
}

export function stressRatioOfConstraint(constraint) {
  return constraint.loadKn / SNAP_LOAD_KN;
}

export function countStressedGirders(world, ratio = STRESS_NOMINAL) {
  let count = 0;
  for (const c of world.constraints) {
    if (c.kind === 'girder' && !c.broken && c.loadKn / SNAP_LOAD_KN >= ratio) count += 1;
  }
  return count;
}

export { FIXED_STEP };
