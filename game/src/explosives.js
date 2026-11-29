// explosives.js — C4 detonator charges and volatility barrels.
// An explosion is a radial impulse with distance falloff, an expanding
// shockwave ring, smoke and fire, a low boom, and a load spike that fractures
// nearby joints — which is what collapses bridges. Barrels chain-react.

import { addPhysicsParticle, addDistanceConstraint, PIXELS_PER_METRE, FIXED_STEP } from './physicsWorld.js';
import { addImpactCallout } from './telemetry.js';
import { spawnShockwaveRing, spawnSmokePuff, spawnSparkBurst } from './particles.js';

export function createC4Charge(world, x, y, options = {}) {
  const block = addPhysicsParticle(world, x, y, { kind: 'c4', radius: 12, mass: 2, color: '#991B1B' });
  const charge = {
    kind: 'c4', particle: block, x, y, armed: true, detonated: false,
    // Blast radius: only girders inside this circle are flagged to fracture,
    // so a bridge charge takes out its centre while the outer spans keep
    // standing under stress — a mid-collapse, not an instant vanishing act.
    radius: options.radius ?? 280, power: options.power ?? 900,
  };
  world.drawables.push(charge);
  return charge;
}

export function createVolatilityBarrel(world, x, y) {
  const body = addPhysicsParticle(world, x, y, { kind: 'barrel', radius: 16, mass: 5, color: '#EF4444', restitution: 0.4 });
  const lid = addPhysicsParticle(world, x, y - 14, { kind: 'barrel', radius: 6, mass: 1, color: '#7F1D1D' });
  addDistanceConstraint(world, body, lid, { kind: 'barrelEdge', stiffness: 1, rest: 14 });
  const barrel = { kind: 'barrel', body, lid, x, y, exploded: false, radius: 220, power: 700 };
  world.drawables.push(barrel);
  return barrel;
}

export function triggerRadialShockwave(state, x, y, radius) {
  spawnShockwaveRing(state.visualParticles, x, y, radius);
}

export function detonateExplosive(world, state, x, y, radius, power) {
  triggerRadialShockwave(state, x, y, radius);
  spawnSmokePuff(state.visualParticles, x, y, 10);
  spawnSparkBurst(state.visualParticles, x, y, 22);
  if (state.audio) state.audio.playBoomSound();
  addImpactCallout(state, x, y - 30, 'SHOCKWAVE IMPULSE!', '#FDE047');
  // Radial impulse with distance falloff.
  for (const p of world.particles) {
    if (p.fixed || p.invMass === 0) continue;
    const dx = p.x - x;
    const dy = p.y - y;
    const dist = Math.hypot(dx, dy);
    if (dist > radius || dist < 1) continue;
    const falloff = 1 - dist / radius;
    const impulse = (power * falloff) / PIXELS_PER_METRE;
    p.px -= (dx / dist) * impulse * FIXED_STEP * 60 * 0.12;
    p.py -= (dy / dist) * impulse * FIXED_STEP * 60 * 0.12;
  }
  // Load spike fractures nearby joints on the next fracture pass. The spike
  // is stored as a pending flag, not as a load value: the solver recomputes
  // loadKn from strain every step, so a bare loadKn assignment would be
  // wiped before the fracture pass ever saw it.
  for (const c of world.constraints) {
    if (c.kind !== 'girder' || c.broken) continue;
    const midX = (c.a.x + c.b.x) / 2;
    const midY = (c.a.y + c.b.y) / 2;
    if (Math.hypot(midX - x, midY - y) < radius) c.fracturePending = true;
  }
  // Chain-react barrels caught in the blast.
  for (const d of world.drawables) {
    if (d.kind === 'barrel' && !d.exploded && Math.hypot(d.body.x - x, d.body.y - y) < radius) {
      d.exploded = true;
      detonateExplosive(world, state, d.body.x, d.body.y, d.radius, d.power);
    }
  }
}

export function detonateC4Charge(world, state, charge) {
  if (!charge.armed || charge.detonated) return;
  charge.detonated = true;
  charge.armed = false;
  detonateExplosive(world, state, charge.particle.x, charge.particle.y, charge.radius, charge.power);
}

export function checkVolatilityBarrelImpacts(world, state) {
  for (const d of world.drawables) {
    if (d.kind !== 'barrel' || d.exploded) continue;
    const speed = Math.hypot(d.body.x - d.body.px, d.body.y - d.body.py) / FIXED_STEP / PIXELS_PER_METRE;
    if (speed > 14) {
      d.exploded = true;
      detonateExplosive(world, state, d.body.x, d.body.y, d.radius, d.power);
    }
  }
}

export function checkC4ImpactTriggers(world, state) {
  for (const d of world.drawables) {
    if (d.kind !== 'c4' || !d.armed || d.detonated) continue;
    const speed = Math.hypot(d.particle.x - d.particle.px, d.particle.y - d.particle.py) / FIXED_STEP / PIXELS_PER_METRE;
    if (speed > 18) detonateC4Charge(world, state, d);
  }
}
