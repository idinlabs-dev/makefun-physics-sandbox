// vehicleParts.js — motorized wheels, suspension springs, armored hulls.
// A wheel is a rubber tyre particle on a coil-spring suspension constraint;
// a hull is a four-corner particle cluster with shape-keeping constraints so
// it rotates and tumbles like a rigid chassis instead of a sliding box.

import { addPhysicsParticle, addDistanceConstraint, PIXELS_PER_METRE } from './physicsWorld.js';

export function createDriveWheel(world, x, y, radius = 22) {
  const centre = addPhysicsParticle(world, x, y, {
    kind: 'wheel', radius, mass: 3, color: '#1E293B', restitution: 0.55, friction: 0.9,
  });
  const wheel = { kind: 'wheel', centre, radius, angle: 0, drive: 0 };
  world.drawables.push(wheel);
  return wheel;
}

export function createArmoredHull(world, x, y, width = 120, height = 44) {
  const hw = width / 2;
  const hh = height / 2;
  const tl = addPhysicsParticle(world, x - hw, y - hh, { kind: 'hull', radius: 8, mass: 4, color: '#334155' });
  const tr = addPhysicsParticle(world, x + hw, y - hh, { kind: 'hull', radius: 8, mass: 4, color: '#334155' });
  const br = addPhysicsParticle(world, x + hw, y + hh, { kind: 'hull', radius: 8, mass: 4, color: '#334155' });
  const bl = addPhysicsParticle(world, x - hw, y + hh, { kind: 'hull', radius: 8, mass: 4, color: '#334155' });
  const edges = [
    addDistanceConstraint(world, tl, tr, { kind: 'hullEdge', stiffness: 1 }),
    addDistanceConstraint(world, tr, br, { kind: 'hullEdge', stiffness: 1 }),
    addDistanceConstraint(world, br, bl, { kind: 'hullEdge', stiffness: 1 }),
    addDistanceConstraint(world, bl, tl, { kind: 'hullEdge', stiffness: 1 }),
    addDistanceConstraint(world, tl, br, { kind: 'hullEdge', stiffness: 1 }),
    addDistanceConstraint(world, tr, bl, { kind: 'hullEdge', stiffness: 1 }),
  ];
  const hull = {
    kind: 'hull', corners: [tl, tr, br, bl], edges,
    width, height,
    centre() { return { x: (tl.x + br.x) / 2, y: (tl.y + br.y) / 2 }; },
    angle() { return Math.atan2(tr.y - tl.y, tr.x - tl.x); },
  };
  world.drawables.push(hull);
  return hull;
}

export function createSuspensionSpring(world, hullCorner, wheel, restLength = 34) {
  const spring = addDistanceConstraint(world, hullCorner, wheel.centre, {
    type: 'spring', kind: 'suspension', stiffness: 0.45, rest: restLength, maxLoadKn: 99,
  });
  world.drawables.push({ kind: 'suspension', constraint: spring });
  return spring;
}

export function createRocketRover(world, x, y, state) {
  const hull = createArmoredHull(world, x, y, 132, 46);
  const wheels = [
    createDriveWheel(world, x - 48, y + 34, 22),
    createDriveWheel(world, x - 16, y + 34, 22),
    createDriveWheel(world, x + 16, y + 34, 22),
    createDriveWheel(world, x + 48, y + 34, 22),
  ];
  const springs = [
    createSuspensionSpring(world, hull.corners[3], wheels[0]),
    createSuspensionSpring(world, hull.corners[3], wheels[1]),
    createSuspensionSpring(world, hull.corners[2], wheels[2]),
    createSuspensionSpring(world, hull.corners[2], wheels[3]),
  ];
  const rover = {
    kind: 'rover', hull, wheels, springs,
    startX: x, airDistanceM: 0, topSpeedMs: 0, airborne: false,
    vxMs: 0, vyMs: 0, speedMs: 0,
    thrusters: [],
  };
  state.rover = rover;
  world.drawables.push({ kind: 'roverLabel', rover });
  return rover;
}

export function applyDriveTorque(world, rover, direction, dt) {
  if (!rover) return;
  // Torque becomes a horizontal push on the wheels plus a pitch nudge in air.
  const push = direction * 2600 * dt;
  for (const wheel of rover.wheels) {
    wheel.centre.px -= push * 0.02;
    wheel.drive = direction;
  }
  for (const corner of rover.hull.corners) {
    corner.px -= push * 0.004;
  }
}

export function updateSuspensionSprings(world, rover) {
  if (!rover) return 0;
  let compression = 0;
  for (const spring of rover.springs) {
    const dist = Math.hypot(spring.b.x - spring.a.x, spring.b.y - spring.a.y);
    compression += Math.max(0, spring.rest - dist);
  }
  return compression / rover.springs.length;
}

export function updateRoverTelemetry(world, rover, dt) {
  if (!rover) return;
  const centre = rover.hull.centre();
  const vx = (centre.x - (rover.lastX ?? centre.x)) / dt;
  const vy = (centre.y - (rover.lastY ?? centre.y)) / dt;
  const speed = Math.hypot(vx, vy) / PIXELS_PER_METRE;
  // Remember the live velocity for the render pass: render.js runs after
  // this update, so by draw time centre == lastX/lastY and recomputing the
  // velocity there always yields 0 — which is why the rover's velocity
  // arrow and speed label never appeared. These stored values are the real
  // per-step velocity, in m/s, and the arrow/label read them.
  rover.vxMs = vx / PIXELS_PER_METRE;
  rover.vyMs = vy / PIXELS_PER_METRE;
  rover.speedMs = speed;
  rover.topSpeedMs = Math.max(rover.topSpeedMs, speed);
  rover.lastX = centre.x;
  rover.lastY = centre.y;
  rover.airborne = centre.y < 700;
  if (rover.airborne) {
    rover.airDistanceM = Math.max(rover.airDistanceM, (centre.x - rover.startX) / PIXELS_PER_METRE);
  }
  // Trail for the dotted trajectory arc: the hull's first corner particle
  // carries the trail so the arc follows the rover, not the world origin.
  const trailAnchor = rover.hull.corners[0];
  trailAnchor.trail.push({ x: centre.x, y: centre.y });
  if (trailAnchor.trail.length > 60) trailAnchor.trail.shift();
}
