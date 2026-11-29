// rocketThrusters.js — attachable boosters: continuous force vector, flame and
// smoke plume while firing, visible thrust arrow. A thruster never teleports
// anything; it applies a real force along its aim direction every step.

import { spawnFlameParticle, spawnSmokePuff } from './particles.js';
import { FIXED_STEP } from './physicsWorld.js';

export function createRocketThruster(world, x, y, angle, attachParticle) {
  const thruster = {
    kind: 'thruster', x, y, angle,
    attach: attachParticle || null,
    fuel: 100, active: false, thrust: 300,
  };
  world.drawables.push(thruster);
  return thruster;
}

export function aimRocketThruster(thruster, angle) {
  thruster.angle = angle;
}

export const PLAYER_THRUST_BOOST = 6;

export function fireRocketThrusters(world, state, thrusters, dt) {
  // Player-held SPACE/W gets a 6x thrust boost over the scripted pre-step
  // burn: the old 300 thrust added only ~3% displacement in a 0.8 s
  // airborne window, invisible to the player. The scripted pre-step burn
  // (state.thrusterFiring, no key held) keeps the original thrust, so the
  // 95-frame t=0 scene — rover speed, pitch, air distance — is unchanged.
  const playerFiring = state.keys.has(' ') || state.keys.has('w') || state.keys.has('W');
  const firing = playerFiring || state.thrusterFiring;
  for (const thruster of thrusters) {
    thruster.active = false;
    if (!firing || thruster.fuel <= 0) continue;
    thruster.fuel = Math.max(0, thruster.fuel - dt * 6);
    thruster.active = true;
    const thrustScale = playerFiring ? PLAYER_THRUST_BOOST : 1;
    const fx = Math.cos(thruster.angle) * thruster.thrust * thrustScale * dt;
    const fy = Math.sin(thruster.angle) * thruster.thrust * thrustScale * dt;
    const target = thruster.attach;
    if (target) {
      target.px -= fx * 0.03;
      target.py -= fy * 0.03;
    }
    // Keep the nozzle glued to the hull it is attached to.
    if (target) { thruster.x = target.x; thruster.y = target.y; }
    const nozzleX = thruster.x - Math.cos(thruster.angle) * 14;
    const nozzleY = thruster.y - Math.sin(thruster.angle) * 14;
    spawnFlameParticle(state.visualParticles, nozzleX, nozzleY, thruster.angle + Math.PI);
    if (world.stepCount % 3 === 0) spawnSmokePuff(state.visualParticles, nozzleX, nozzleY, 1);
    if (state.audio) state.audio.playThrusterHiss();
  }
  return firing;
}

export function spawnThrusterFlame(state, x, y, angle) {
  spawnFlameParticle(state.visualParticles, x, y, angle);
}

export function thrusterFuelPercent(thruster) {
  return Math.round(thruster.fuel);
}

export { FIXED_STEP };
