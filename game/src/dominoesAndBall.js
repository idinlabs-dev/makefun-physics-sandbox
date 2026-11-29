// dominoesAndBall.js — domino slabs, pendulum wrecking ball, paddlewheel cart.
// A domino is a tall, high-mass four-corner slab that topples on touch and
// hands its momentum to the next slab. A wrecking ball is a sky-pinned pivot,
// a chain, and a 500 kg iron sphere swinging on gravity alone.

import { addPhysicsParticle, addDistanceConstraint, PIXELS_PER_METRE, FIXED_STEP } from './physicsWorld.js';

export function createDominoSlab(world, x, y, angle = 0, options = {}) {
  const w = options.width || 16;
  const h = options.height || 64;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const corners = [];
  const offsets = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  for (const [ox, oy] of offsets) {
    corners.push(addPhysicsParticle(world, x + ox * cos - oy * sin, y + ox * sin + oy * cos, {
      kind: 'domino', radius: 7, mass: 6, color: '#F59E0B', friction: 0.8,
    }));
  }
  const edges = [
    addDistanceConstraint(world, corners[0], corners[1], { kind: 'dominoEdge', stiffness: 1 }),
    addDistanceConstraint(world, corners[1], corners[2], { kind: 'dominoEdge', stiffness: 1 }),
    addDistanceConstraint(world, corners[2], corners[3], { kind: 'dominoEdge', stiffness: 1 }),
    addDistanceConstraint(world, corners[3], corners[0], { kind: 'dominoEdge', stiffness: 1 }),
    addDistanceConstraint(world, corners[0], corners[2], { kind: 'dominoEdge', stiffness: 1 }),
    addDistanceConstraint(world, corners[1], corners[3], { kind: 'dominoEdge', stiffness: 1 }),
  ];
  const slab = {
    kind: 'domino', corners, edges, width: w, height: h,
    toppled: false,
    angle() {
      return Math.atan2(corners[1].y - corners[0].y, corners[1].x - corners[0].x);
    },
    centre() { return { x: (corners[0].x + corners[2].x) / 2, y: (corners[0].y + corners[2].y) / 2 }; },
  };
  world.drawables.push(slab);
  return slab;
}

export function createPendulumWreckingBall(world, pivotX, pivotY, length = 260, radius = 34) {
  const pivot = addPhysicsParticle(world, pivotX, pivotY, { kind: 'pivot', radius: 8, fixed: true, color: '#E2E8F0' });
  const ball = addPhysicsParticle(world, pivotX + length * 0.5, pivotY + length * 0.86, {
    kind: 'wreckingBall', radius, mass: 500 / 40, color: '#1E293B', restitution: 0.2,
  });
  const chain = addDistanceConstraint(world, pivot, ball, { kind: 'chain', stiffness: 1, rest: length });
  const wreckingBall = { kind: 'wreckingBall', pivot, ball, chain, length, radius };
  world.drawables.push(wreckingBall);
  return wreckingBall;
}

export function createPaddlewheelCart(world, x, y, radius = 46) {
  const centre = addPhysicsParticle(world, x, y, { kind: 'paddlewheel', radius: 10, fixed: true, color: '#0E7490' });
  const cart = { kind: 'paddlewheel', centre, radius, angle: 0, angularVelocity: 0, revolutions: 0 };
  world.drawables.push(cart);
  return cart;
}

export function updatePendulumWreckingBall(world, wreckingBall, dt) {
  const dx = wreckingBall.ball.x - wreckingBall.pivot.x;
  const dy = wreckingBall.ball.y - wreckingBall.pivot.y;
  return Math.atan2(dx, -dy);
}

export function updatePaddlewheelSpin(world, cart, dt) {
  // Beads striking the paddles feed angular velocity; friction bleeds it off.
  // Hit radius is radius + 30 (was + 8): beads pool on the floor at y≈745,
  // below the old 54px reach, so almost no bead ever struck a paddle.
  // The per-hit kick is also larger so a real torrent spins the wheel up
  // to a visible rev/s instead of creeping to 0.03 rev in 12 s.
  let hits = 0;
  for (const p of world.particles) {
    if (p.kind !== 'bead') continue;
    const dist = Math.hypot(p.x - cart.centre.x, p.y - cart.centre.y);
    if (dist < cart.radius + 30) {
      hits += 1;
      const tangential = ((p.x - p.px) / dt) * 0.0004;
      cart.angularVelocity += tangential * 0.05 + 0.03;
    }
  }
  cart.angularVelocity *= 0.985;
  cart.angle += cart.angularVelocity * dt;
  cart.revolutions += Math.abs(cart.angularVelocity * dt) / (Math.PI * 2);
  return hits;
}

export function countDominoChain(world, dominoes) {
  let chain = 0;
  for (const slab of dominoes) {
    // A slab counts as toppled once it has tilted past ~30 degrees, or once
    // it has fallen off its ledge entirely (centre below the deck line).
    const tilt = Math.abs(slab.angle());
    const tipped = tilt > 0.5 || slab.centre().y > 720;
    if (tipped) slab.toppled = true;
    if (slab.toppled) chain += 1;
  }
  world.dominoChain = Math.max(world.dominoChain, chain);
  return chain;
}

export function pushDominoSlab(slab, forceX, forceY) {
  for (const corner of slab.corners) {
    corner.px -= forceX * 0.05;
    corner.py -= forceY * 0.05;
  }
}

export { PIXELS_PER_METRE, FIXED_STEP };
