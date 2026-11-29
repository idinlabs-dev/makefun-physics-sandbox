// hydroBeads.js — pressurized hydro-bead fluid toy.
// Dense, low-friction cyan spheres stream from a jet, pool behind player-built
// dams, pour through breached gaps, and spin paddlewheels. The bead count is
// capped and the oldest beads are recycled so the sim never bogs down.

import { addPhysicsParticle, PIXELS_PER_METRE } from './physicsWorld.js';

export const MAX_HYDRO_BEADS = 160;

export function createHydroBeadJet(world, x, y, angle, options = {}) {
  const jet = {
    kind: 'hydroJet', x, y, angle,
    rate: options.rate || 3,
    emitAccumulator: 0,
    beadsEmitted: 0,
  };
  world.drawables.push(jet);
  return jet;
}

export function spawnHydroBead(world, x, y, vx = 0, vy = 0) {
  // Never let a single spawn push the sim past the bead cap.
  if (hydroBeadCount(world) >= MAX_HYDRO_BEADS) return null;
  const bead = addPhysicsParticle(world, x, y, {
    kind: 'bead', radius: 5, mass: 0.6, color: '#22D3EE',
    restitution: 0.1, friction: 0.05, vx, vy,
  });
  return bead;
}

export function spawnHydroBeadStream(world, state, jet, dt) {
  jet.emitAccumulator += jet.rate;
  let spawned = 0;
  while (jet.emitAccumulator >= 1 && spawned < 4) {
    jet.emitAccumulator -= 1;
    const jitter = (world.rng() - 0.5) * 10;
    const vx = Math.cos(jet.angle) * 320 + jitter;
    const vy = Math.sin(jet.angle) * 320;
    spawnHydroBead(world, jet.x + jitter, jet.y, vx, vy);
    jet.beadsEmitted += 1;
    spawned += 1;
  }
  recycleOldestHydroBeads(world);
}

export function recycleOldestHydroBeads(world) {
  let beadCount = 0;
  for (const p of world.particles) if (p.kind === 'bead') beadCount += 1;
  if (beadCount <= MAX_HYDRO_BEADS) return;
  const excess = beadCount - MAX_HYDRO_BEADS;
  let removed = 0;
  for (let i = 0; i < world.particles.length && removed < excess; i += 1) {
    if (world.particles[i].kind === 'bead') {
      world.particles.splice(i, 1);
      removed += 1;
      i -= 1;
    }
  }
}

export function countBeadsThroughBreach(world, breachX, breachY, direction = 1) {
  let count = 0;
  for (const p of world.particles) {
    if (p.kind !== 'bead') continue;
    if (direction > 0 ? p.x > breachX && p.y > breachY : p.x < breachX && p.y > breachY) count += 1;
  }
  world.beadsThroughBreach = Math.max(world.beadsThroughBreach, count);
  return count;
}

export function hydroBeadCount(world) {
  let count = 0;
  for (const p of world.particles) if (p.kind === 'bead') count += 1;
  return count;
}

export { PIXELS_PER_METRE };
