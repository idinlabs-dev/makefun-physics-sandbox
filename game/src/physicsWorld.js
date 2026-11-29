// physicsWorld.js — Verlet particle + impulse constraint solver, written from scratch.
// No physics library is used anywhere in this game. Every body is a particle
// (position, previous position, mass, radius) and every link is a distance,
// spring, or pin constraint solved by relaxation.

export const PIXELS_PER_METRE = 40;
export const FIXED_STEP = 1 / 60;
export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 800;
export const FLOOR_Y = 750;

// Deterministic seeded generator. The pre-stepped t=0 scene must be identical
// on every load, so preset construction uses this, never Math.random().
export function mulberry32SeededRandom(seed) {
  let state = seed >>> 0;
  return function nextSeededRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function createPhysicsWorld(width, height) {
  return {
    width,
    height,
    gravity: 9.8 * PIXELS_PER_METRE,
    particles: [],
    constraints: [],
    staticSegments: [],
    drawables: [],
    nodes: new Map(),
    rng: mulberry32SeededRandom(20261129),
    stepCount: 0,
    totalJointsBuilt: 0,
    snappedJoints: 0,
    dominoChain: 0,
    beadsThroughBreach: 0,
    directHits: 0,
  };
}

export function addPhysicsParticle(world, x, y, options = {}) {
  const particle = {
    x, y, px: x, py: y,
    mass: options.mass || 1,
    invMass: options.fixed ? 0 : 1 / (options.mass || 1),
    radius: options.radius || 6,
    fixed: !!options.fixed,
    kind: options.kind || 'node',
    color: options.color || '#94A3B8',
    label: options.label || '',
    trail: [],
    restitution: options.restitution ?? 0.25,
    friction: options.friction ?? 0.6,
  };
  if (options.vx !== undefined || options.vy !== undefined) {
    const vx = options.vx || 0;
    const vy = options.vy || 0;
    particle.px = x - vx * FIXED_STEP;
    particle.py = y - vy * FIXED_STEP;
  }
  world.particles.push(particle);
  return particle;
}

export function addDistanceConstraint(world, a, b, options = {}) {
  const rest = options.rest ?? Math.hypot(b.x - a.x, b.y - a.y);
  const constraint = {
    a, b, rest,
    stiffness: options.stiffness ?? 1,
    type: options.type || 'distance',
    kind: options.kind || 'girder',
    maxLoadKn: options.maxLoadKn ?? 5.0,
    loadKn: 0,
    broken: false,
    label: options.label || '',
  };
  world.constraints.push(constraint);
  if (constraint.kind === 'girder') world.totalJointsBuilt += 1;
  return constraint;
}

export function addStaticSegment(world, x1, y1, x2, y2, options = {}) {
  const segment = {
    x1, y1, x2, y2,
    restitution: options.restitution ?? 0.3,
    friction: options.friction ?? 0.7,
    kind: options.kind || 'floor',
    color: options.color || '#475569',
  };
  world.staticSegments.push(segment);
  return segment;
}

export function particleSpeedMetresPerSecond(particle, dt = FIXED_STEP) {
  const vx = (particle.x - particle.px) / dt;
  const vy = (particle.y - particle.py) / dt;
  return Math.hypot(vx, vy) / PIXELS_PER_METRE;
}

export function stepVerletParticles(world, dt) {
  const gravityStep = world.gravity * dt * dt;
  for (const p of world.particles) {
    if (p.fixed || p.invMass === 0) continue;
    const vx = (p.x - p.px) * 0.99;
    const vy = (p.y - p.py) * 0.99;
    p.px = p.x;
    p.py = p.y;
    p.x += vx;
    p.y += vy + gravityStep;
  }
}

export function solveDistanceConstraints(world, iterations = 3) {
  for (let iter = 0; iter < iterations; iter += 1) {
    for (const c of world.constraints) {
      if (c.broken) continue;
      const dx = c.b.x - c.a.x;
      const dy = c.b.y - c.a.y;
      const dist = Math.hypot(dx, dy) || 0.0001;
      const diff = (dist - c.rest) / dist;
      const totalInv = c.a.invMass + c.b.invMass;
      if (totalInv === 0) continue;
      const stiffness = c.type === 'spring' ? c.stiffness * 0.5 : c.stiffness;
      const offsetX = dx * diff * stiffness;
      const offsetY = dy * diff * stiffness;
      c.a.x += offsetX * (c.a.invMass / totalInv);
      c.a.y += offsetY * (c.a.invMass / totalInv);
      c.b.x -= offsetX * (c.b.invMass / totalInv);
      c.b.y -= offsetY * (c.b.invMass / totalInv);
    }
  }
}

function collideParticleWithSegment(p, seg) {
  const dx = seg.x2 - seg.x1;
  const dy = seg.y2 - seg.y1;
  const lenSq = dx * dx + dy * dy || 0.0001;
  let t = ((p.x - seg.x1) * dx + (p.y - seg.y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = seg.x1 + dx * t;
  const cy = seg.y1 + dy * t;
  const ox = p.x - cx;
  const oy = p.y - cy;
  const dist = Math.hypot(ox, oy);
  if (dist < p.radius && dist > 0.0001) {
    const nx = ox / dist;
    const ny = oy / dist;
    const push = p.radius - dist;
    p.x += nx * push;
    p.y += ny * push;
    // Friction + restitution on the velocity implied by the Verlet step.
    const vx = (p.x - p.px) * (1 - seg.friction * 0.08);
    const vy = (p.y - p.py) * (1 - seg.friction * 0.08);
    p.px = p.x - vx;
    p.py = p.y - vy * (ny < -0.5 ? -seg.restitution : 1);
  }
}

export function collideParticlesWithWorld(world) {
  for (const p of world.particles) {
    if (p.fixed) continue;
    for (const seg of world.staticSegments) collideParticleWithSegment(p, seg);
    // Angled bumper walls keep every part inside the visible canyon.
    if (p.x < p.radius + 4) { p.x = p.radius + 4; p.px = p.x - (p.x - p.px) * -0.4; }
    if (p.x > world.width - p.radius - 4) { p.x = world.width - p.radius - 4; p.px = p.x - (p.x - p.px) * -0.4; }
    if (p.y > world.height - p.radius - 4) { p.y = world.height - p.radius - 4; p.py = p.y - (p.y - p.py) * -0.3; }
    if (p.y < p.radius) { p.y = p.radius; }
  }
  // Cheap circle-vs-circle pass over the live bodies only.
  const live = world.particles;
  for (let i = 0; i < live.length; i += 1) {
    const a = live[i];
    if (a.fixed) continue;
    for (let j = i + 1; j < live.length; j += 1) {
      const b = live[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const minDist = a.radius + b.radius;
      if (Math.abs(dx) > minDist || Math.abs(dy) > minDist) continue;
      const dist = Math.hypot(dx, dy);
      if (dist === 0 || dist >= minDist) continue;
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = (minDist - dist) / 2;
      const totalInv = a.invMass + b.invMass;
      if (totalInv === 0) continue;
      // Split the overlap by inverse mass so heavy bodies barely move.
      a.x -= nx * overlap * (a.invMass / totalInv);
      a.y -= ny * overlap * (a.invMass / totalInv);
      b.x += nx * overlap * (b.invMass / totalInv);
      b.y += ny * overlap * (b.invMass / totalInv);
    }
  }
}

export function computeConstraintLoads(world) {
  for (const c of world.constraints) {
    if (c.broken) { c.loadKn = 0; continue; }
    const dist = Math.hypot(c.b.x - c.a.x, c.b.y - c.a.y);
    const strain = Math.abs(dist - c.rest) / Math.max(c.rest, 1);
    // Strain maps to kiloNewtons so the 5.0 kN snap rule is a real threshold.
    c.loadKn = strain * 60;
  }
}

export function stepPhysicsWorld(world, dt) {
  stepVerletParticles(world, dt);
  solveDistanceConstraints(world, 3);
  collideParticlesWithWorld(world);
  solveDistanceConstraints(world, 1);
  computeConstraintLoads(world);
  world.stepCount += 1;
}
