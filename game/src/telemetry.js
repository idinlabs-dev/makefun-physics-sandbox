// telemetry.js — live physics overlays turned into numbers: trajectory arcs,
// velocity vector arrows, floating impact callouts, and the sandbox score
// with its rank band. Every label value is computed from the solver, never
// hard-coded.

import { PIXELS_PER_METRE, FIXED_STEP, particleSpeedMetresPerSecond } from './physicsWorld.js';

export const RANK_BANDS = [
  { min: 4500, rank: 'S' },
  { min: 3500, rank: 'A' },
  { min: 2500, rank: 'B' },
  { min: 1500, rank: 'C' },
  { min: 500, rank: 'D' },
  { min: 0, rank: 'F' },
];

export function computeRankBand(points) {
  for (const band of RANK_BANDS) {
    if (points >= band.min) return band.rank;
  }
  return 'F';
}

export function computeSandboxScore(world, state) {
  const snapped = state.score.snapped;
  const chain = world.dominoChain;
  const airM = state.rover ? state.rover.airDistanceM : 0;
  const beads = world.beadsThroughBreach;
  const hits = world.directHits;
  const points = Math.round(
    snapped * 250 + chain * 80 + airM * 60 + beads * 5 + hits * 1200,
  );
  const totalJoints = Math.max(world.totalJointsBuilt, 1);
  const collapsePct = Math.round((world.snappedJoints / totalJoints) * 100);
  const moving = countBodiesInMotion(world);
  const total = world.particles.length;
  return {
    points, rank: computeRankBand(points), collapsePct,
    snappedJoints: world.snappedJoints, totalJoints,
    dominoChain: chain, airDistanceM: airM, beadsThroughBreach: beads,
    directHits: hits, bodiesInMotion: moving, totalBodies: total,
    topSpeedMs: state.rover ? state.rover.topSpeedMs : 0,
  };
}

export function countBodiesInMotion(world) {
  let moving = 0;
  for (const p of world.particles) {
    if (p.fixed) continue;
    if (particleSpeedMetresPerSecond(p) > 0.8) moving += 1;
  }
  return moving;
}

export function trackTrajectoryTrail(particle, maxPoints = 60) {
  particle.trail.push({ x: particle.x, y: particle.y });
  if (particle.trail.length > maxPoints) particle.trail.shift();
  return particle.trail;
}

export const MAX_CONCURRENT_CALLOUTS = 5;

export function addImpactCallout(state, x, y, text, color = '#FDE047') {
  // Merge: a callout landing within 80px of a live one refreshes that one
  // instead of piling a second label on the same spot (the bridge-centre
  // pileup: a dozen JOINT SNAPPED! labels stacked on one pixel).
  for (const existing of state.callouts) {
    if (Math.hypot(existing.x - x, existing.y - y) < 80) {
      existing.life = existing.maxLife;
      return existing;
    }
  }
  // Cap: at most 5 concurrent callouts; the oldest drops off.
  if (state.callouts.length >= MAX_CONCURRENT_CALLOUTS) state.callouts.shift();
  // Stagger: spread simultaneous callouts across a small grid so even
  // distinct nearby fractures never sit exactly on top of each other.
  const slot = state.callouts.length;
  const staggeredX = x + ((slot % 3) - 1) * 48;
  const staggeredY = y - Math.floor(slot / 3) * 30;
  const callout = { x: staggeredX, y: staggeredY, text, color, life: 1.5, maxLife: 1.5 };
  state.callouts.push(callout);
  return callout;
}

// The Controls Pill is a DOM overlay (bottom-left of the canvas wrap), so
// a canvas callout anchored near the floor can end up underneath it and
// read as clipped text. Its rectangle in canvas coordinates is measured
// live from the DOM, so the avoidance below tracks the real pill at any
// viewport instead of assuming one screenshot size.
const CALLOUT_FONT = 'bold 15px "Segoe UI", system-ui, sans-serif';
const CALLOUT_BOX_HEIGHT = 26;

let calloutMeasureCtx = null;
export function measureCalloutTextWidth(text) {
  if (typeof document === 'undefined') return text.length * 9;
  if (!calloutMeasureCtx) {
    calloutMeasureCtx = document.createElement('canvas').getContext('2d');
  }
  calloutMeasureCtx.font = CALLOUT_FONT;
  return calloutMeasureCtx.measureText(text).width;
}

export function controlsPillRectInCanvasCoords(canvas) {
  if (typeof document === 'undefined' || !canvas) return null;
  const pill = document.getElementById('controlsPill');
  if (!pill) return null;
  const pillRect = pill.getBoundingClientRect();
  const canvasRect = canvas.getBoundingClientRect();
  if (!canvasRect.width || !canvasRect.height) return null;
  const scaleX = canvas.width / canvasRect.width;
  const scaleY = canvas.height / canvasRect.height;
  return {
    x: (pillRect.left - canvasRect.left) * scaleX,
    y: (pillRect.top - canvasRect.top) * scaleY,
    w: pillRect.width * scaleX,
    h: pillRect.height * scaleY,
  };
}

export function floatingCalloutBox(callout) {
  const width = measureCalloutTextWidth(callout.text) + 20;
  return { x: callout.x - width / 2, y: callout.y - 12, w: width, h: CALLOUT_BOX_HEIGHT };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function keepCalloutsClearOfControlsPill(state) {
  const pill = controlsPillRectInCanvasCoords(state.canvas);
  if (!pill) return;
  // Lift any callout whose dark pill would sit under the Controls Pill so
  // its box bottom clears the pill top by 8px. Callouts only drift upward,
  // so once lifted they never fall back under it.
  for (const callout of state.callouts) {
    if (boxesOverlap(floatingCalloutBox(callout), pill)) {
      callout.y = pill.y - 8 - 14;
    }
  }
  // Stacking: lifted callouts can land on the same row as each other, so
  // push later ones up in 32px steps (26px box + 6px gap) until no two
  // callout boxes overlap.
  for (let pass = 0; pass < 8; pass += 1) {
    let moved = false;
    for (let i = 1; i < state.callouts.length; i += 1) {
      for (let j = 0; j < i; j += 1) {
        if (boxesOverlap(floatingCalloutBox(state.callouts[i]), floatingCalloutBox(state.callouts[j]))) {
          state.callouts[i].y -= 32;
          moved = true;
        }
      }
    }
    if (!moved) break;
  }
  for (const callout of state.callouts) {
    if (callout.y < 16) callout.y = 16;
  }
}

export function updateFloatingCallouts(state, dt) {
  for (let i = state.callouts.length - 1; i >= 0; i -= 1) {
    const callout = state.callouts[i];
    callout.life -= dt;
    callout.y -= 12 * dt;
    if (callout.life <= 0) state.callouts.splice(i, 1);
  }
  keepCalloutsClearOfControlsPill(state);
}

export function drawFloatingCallout(ctx, callout, canvas) {
  const alpha = Math.max(0, Math.min(1, callout.life / callout.maxLife));
  ctx.font = CALLOUT_FONT;
  const width = ctx.measureText(callout.text).width + 20;
  const x = callout.x - width / 2;
  let y = callout.y - 12;
  // Render-time backstop for the same Controls Pill rule: a callout drawn
  // under the DOM pill would be hidden, so lift it above the pill instead.
  const pill = controlsPillRectInCanvasCoords(canvas);
  if (pill && boxesOverlap({ x, y, w: width, h: CALLOUT_BOX_HEIGHT }, pill)) {
    y = Math.max(4, pill.y - CALLOUT_BOX_HEIGHT - 8);
  }
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, 26, 8);
  ctx.fill();
  ctx.fillStyle = callout.color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(callout.text, x + 10, y + 14);
  ctx.globalAlpha = 1;
}

export function drawVelocityVectorArrow(ctx, x, y, vxMs, vyMs, label) {
  const speed = Math.hypot(vxMs, vyMs);
  if (speed < 2) return;
  const scale = 2.2;
  const endX = x + vxMs * scale;
  const endY = y + vyMs * scale;
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  ctx.stroke();
  const headAngle = Math.atan2(endY - y, endX - x);
  ctx.fillStyle = '#22D3EE';
  ctx.beginPath();
  ctx.moveTo(endX, endY);
  ctx.lineTo(endX - 14 * Math.cos(headAngle - 0.4), endY - 14 * Math.sin(headAngle - 0.4));
  ctx.lineTo(endX - 14 * Math.cos(headAngle + 0.4), endY - 14 * Math.sin(headAngle + 0.4));
  ctx.closePath();
  ctx.fill();
  drawFloatingPillLabel(ctx, endX + 10, endY - 10, label, '#22D3EE');
}

export function drawFloatingPillLabel(ctx, x, y, text, color = '#FFFFFF') {
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  const width = ctx.measureText(text).width + 20;
  // Keep the pill inside the canvas so a fast body at the right edge does
  // not push its label off-screen.
  const clampedX = Math.max(4, Math.min(x, 1280 - width - 4));
  const clampedY = Math.max(4, Math.min(y, 800 - 30));
  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.beginPath();
  ctx.roundRect(clampedX, clampedY, width, 26, 8);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, clampedX + 10, clampedY + 14);
}

export function drawDottedTrajectoryArc(ctx, trail, color = '#FDE047') {
  if (trail.length < 2) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.setLineDash([2, 10]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(trail[0].x, trail[0].y);
  for (let i = 1; i < trail.length; i += 1) ctx.lineTo(trail[i].x, trail[i].y);
  ctx.stroke();
  ctx.setLineDash([]);
}

export { PIXELS_PER_METRE, FIXED_STEP };
