// render.js — canvas drawing: the industrial test canyon, steel truss parts
// with live stress colours, hydro beads, trajectory arcs, velocity arrows,
// floating callouts, and the mouse cursor / spring tether / snap highlight.
// Nothing here is a plain flat rectangle: girders are trusses with rivets,
// the canyon is layered with hatching, cranes, and hazard striping.

import { PIXELS_PER_METRE } from './physicsWorld.js';
import { stressColourForLoad } from './stressJoints.js';
import { drawVisualParticles } from './particles.js';
import { drawFloatingCallout, drawVelocityVectorArrow, drawDottedTrajectoryArc, drawFloatingPillLabel } from './telemetry.js';

export function drawCanyonScene(ctx, state) {
  const world = state.world;
  // Sky + distant canyon walls.
  const sky = ctx.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, '#0F172A');
  sky.addColorStop(0.6, '#1E293B');
  sky.addColorStop(1, '#334155');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 800);
  // Distant crane silhouettes.
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(180, 240); ctx.lineTo(180, 120); ctx.lineTo(420, 120); ctx.lineTo(420, 150);
  ctx.moveTo(980, 260); ctx.lineTo(980, 140); ctx.lineTo(1180, 140);
  ctx.stroke();
  // Canyon rock walls, left and right, with hatching.
  ctx.fillStyle = '#3F3F46';
  ctx.fillRect(0, 380, 130, 420);
  ctx.fillRect(1150, 380, 130, 420);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 400; y < 790; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(130, y + 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1150, y); ctx.lineTo(1280, y + 18); ctx.stroke();
  }
  // Hazard striping on the ramp and ledges.
  drawHazardStripe(ctx, 140, 612, 300, 14, -0.28);
  drawHazardStripe(ctx, 860, 692, 380, 14, 0);
  // Blueprint grid in free-build mode.
  if (state.blueprintMode) {
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 1280; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 800); ctx.stroke(); }
    for (let y = 0; y <= 800; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  }
  // Floor + canyon pit.
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 750, 520, 50);
  ctx.fillRect(760, 750, 520, 50);
  ctx.fillRect(520, 795, 240, 5);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(520, 750, 240, 45);
  // Static segments (ramps, ledges, bumpers).
  for (const seg of world.staticSegments) {
    ctx.strokeStyle = seg.kind === 'ramp' ? '#F59E0B' : '#64748B';
    ctx.lineWidth = seg.kind === 'floor' ? 2 : 8;
    ctx.beginPath();
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
    ctx.stroke();
  }
}

export function drawHazardStripe(ctx, x, y, width, height, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  for (let i = 0; i < width; i += 24) {
    ctx.fillStyle = i % 48 === 0 ? '#FDE047' : '#0F172A';
    ctx.fillRect(i, 0, 24, height);
  }
  ctx.restore();
}

function drawTrussGirder(ctx, girder) {
  if (girder.broken) return;
  const { a, b, mid } = girder;
  const color = stressColourForLoad(girder.beam.loadKn);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const off = 7;
  // Translucent steel backing plate so the truss reads as a structure,
  // not a hairline, even when the canvas is scaled down for screenshots.
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(a.x + nx * off, a.y + ny * off);
  ctx.lineTo(b.x + nx * off, b.y + ny * off);
  ctx.moveTo(a.x - nx * off, a.y - ny * off);
  ctx.lineTo(b.x - nx * off, b.y - ny * off);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(mid.x, mid.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  // Rivet circles at both joints.
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath(); ctx.arc(a.x, a.y, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(b.x, b.y, 6, 0, Math.PI * 2); ctx.fill();
  if (girder.beam.loadKn / 5.0 >= 0.95) {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.5)';
    ctx.beginPath(); ctx.arc((a.x + b.x) / 2, (a.y + b.y) / 2, 12, 0, Math.PI * 2); ctx.fill();
  }
}

function drawHull(ctx, hull) {
  const [tl, tr, br, bl] = hull.corners;
  // Bright steel-blue hull so the vehicle reads against the dark canyon.
  ctx.fillStyle = '#4B6584';
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(tl.x, tl.y); ctx.lineTo(tr.x, tr.y); ctx.lineTo(br.x, br.y); ctx.lineTo(bl.x, bl.y);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#991B1B';
  ctx.fillRect((tl.x + tr.x) / 2 - 14, (tl.y + tr.y) / 2 - 4, 28, 8);
  ctx.fillStyle = '#FDE047';
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('STRESSPOINT', (tl.x + br.x) / 2, (tl.y + br.y) / 2 + 5);
}

function drawDomino(ctx, slab) {
  const [tl, tr, br, bl] = slab.corners;
  ctx.fillStyle = slab.toppled ? '#B45309' : '#F59E0B';
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tl.x, tl.y); ctx.lineTo(tr.x, tr.y); ctx.lineTo(br.x, br.y); ctx.lineTo(bl.x, bl.y);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  const cx = (tl.x + br.x) / 2;
  const cy = (tl.y + br.y) / 2;
  ctx.fillStyle = '#0F172A';
  ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
}

export function drawGameFrame(ctx, state) {
  const world = state.world;
  drawCanyonScene(ctx, state);
  // Cables and suspension springs under the girders.
  for (const d of world.drawables) {
    if (d.kind === 'cable') {
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(d.constraint.a.x, d.constraint.a.y);
      ctx.lineTo(d.constraint.b.x, d.constraint.b.y);
      ctx.stroke();
    }
    if (d.kind === 'suspension') {
      const { a, b } = d.constraint;
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const segments = 5;
      for (let i = 0; i <= segments; i += 1) {
        const t = i / segments;
        const x = a.x + (b.x - a.x) * t + (i % 2 === 0 ? 6 : -6) * Math.sin(t * Math.PI);
        const y = a.y + (b.y - a.y) * t;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  for (const d of world.drawables) {
    if (d.kind === 'girder') drawTrussGirder(ctx, d);
    if (d.kind === 'hull') drawHull(ctx, d);
    if (d.kind === 'domino') drawDomino(ctx, d);
    if (d.kind === 'wheel') {
      const w = d;
      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.arc(w.centre.x, w.centre.y, w.radius, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(w.centre.x, w.centre.y, w.radius - 4, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath(); ctx.arc(w.centre.x, w.centre.y, 7, 0, Math.PI * 2); ctx.fill();
      // Tread marks.
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2 + w.centre.x * 0.01;
        ctx.beginPath();
        ctx.moveTo(w.centre.x + Math.cos(a) * (w.radius - 2), w.centre.y + Math.sin(a) * (w.radius - 2));
        ctx.lineTo(w.centre.x + Math.cos(a) * w.radius, w.centre.y + Math.sin(a) * w.radius);
        ctx.stroke();
      }
    }
    if (d.kind === 'wreckingBall') {
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(d.pivot.x, d.pivot.y); ctx.lineTo(d.ball.x, d.ball.y); ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.arc(d.ball.x, d.ball.y, d.radius, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(d.ball.x, d.ball.y, d.radius - 6, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#FDE047';
      ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('500 kg', d.ball.x, d.ball.y + 5);
    }
    if (d.kind === 'barrel') {
      ctx.fillStyle = d.exploded ? '#7F1D1D' : '#EF4444';
      ctx.beginPath(); ctx.arc(d.body.x, d.body.y, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FECACA';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(d.body.x, d.body.y, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', d.body.x, d.body.y + 5);
    }
    if (d.kind === 'c4') {
      ctx.fillStyle = d.detonated ? '#450A0A' : '#991B1B';
      ctx.fillRect(d.particle.x - 12, d.particle.y - 10, 24, 20);
      ctx.fillStyle = '#FDE047';
      ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('C4', d.particle.x, d.particle.y + 5);
    }
    if (d.kind === 'thruster') {
      // Keep the nozzle glued to the hull it is attached to, firing or not.
      if (d.attach) { d.x = d.attach.x; d.y = d.attach.y; }
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-10, -8, 20, 16);
      ctx.fillStyle = '#F97316';
      ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(22, 0); ctx.lineTo(10, 6); ctx.closePath(); ctx.fill();
      ctx.restore();
      if (d.active) {
        ctx.strokeStyle = '#F97316';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + Math.cos(d.angle) * 46, d.y + Math.sin(d.angle) * 46);
        ctx.stroke();
      }
    }
    if (d.kind === 'hydroJet') {
      ctx.fillStyle = '#0E7490';
      ctx.beginPath(); ctx.arc(d.x, d.y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#22D3EE';
      ctx.beginPath(); ctx.arc(d.x, d.y, 6, 0, Math.PI * 2); ctx.fill();
    }
    if (d.kind === 'paddlewheel') {
      ctx.save();
      ctx.translate(d.centre.x, d.centre.y);
      ctx.rotate(d.angle);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 5;
      for (let i = 0; i < 4; i += 1) {
        const a = (i / 4) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * d.radius, Math.sin(a) * d.radius); ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = '#0E7490';
      ctx.beginPath(); ctx.arc(d.centre.x, d.centre.y, 10, 0, Math.PI * 2); ctx.fill();
      const revs = d.revolutions.toFixed(1);
      drawFloatingPillLabel(ctx, d.centre.x + 30, d.centre.y - 40, `${revs} rev`, '#22D3EE');
    }
    if (d.kind === 'trebuchetArm') {
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(d.pivot.x, d.pivot.y); ctx.lineTo(d.armTip.x, d.armTip.y); ctx.stroke();
    }
    if (d.kind === 'node' || d.kind === 'pin') {
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath(); ctx.arc(d.particle.x, d.particle.y, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Hydro beads: glossy cyan spheres with a highlight dot.
  for (const p of world.particles) {
    if (p.kind !== 'bead') continue;
    ctx.fillStyle = '#22D3EE';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath(); ctx.arc(p.x - 1.5, p.y - 1.5, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  drawVisualParticles(ctx, state.visualParticles);
  // Dotted trajectory arc + velocity arrow on the rover.
  if (state.rover) {
    const centre = state.rover.hull.centre();
    const trail = state.rover.hull.corners[0].trail;
    drawDottedTrajectoryArc(ctx, trail, '#FDE047');
    // Velocity comes from updateRoverTelemetry, stored on the rover: it is
    // computed before lastX/lastY are refreshed, so it is the real speed.
    // (Recomputing it here from centre - lastX always gave 0, because the
    // telemetry update had just set lastX/lastY to the current centre.)
    const speed = state.rover.speedMs ?? 0;
    if (speed > 2) {
      drawVelocityVectorArrow(ctx, centre.x, centre.y - 30, state.rover.vxMs ?? 0, state.rover.vyMs ?? 0, `${speed.toFixed(1)} m/s${state.rover.airborne ? ' (AIRBORNE)' : ''}`);
    }
    const pitch = state.rover.hull.angle() * (180 / Math.PI);
    drawFloatingPillLabel(ctx, centre.x - 70, centre.y - 84, `PITCH ${pitch.toFixed(0)}°`, '#FFFFFF');
  }
  // Dotted trajectory arc for the trebuchet payload (was rover-only): the
  // payload body trail is tracked in main.js, so the arc spans its flight
  // to the citadel even though the payload barrel explodes on launch.
  if (state.payload) {
    drawDottedTrajectoryArc(ctx, state.payload.body.trail, '#F97316');
  }
  // Floating impact callouts.
  for (const callout of state.callouts) drawFloatingCallout(ctx, callout, state.canvas);
  // Mouse cursor ring, spring tether, snap highlight, drag preview.
  if (state.hoveredNode) {
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(state.hoveredNode.x, state.hoveredNode.y, 14, 0, Math.PI * 2); ctx.stroke();
  }
  if (state.dragStart) {
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(state.dragStart.node.x, state.dragStart.node.y);
    ctx.lineTo(state.mouse.x, state.mouse.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (state.tether) {
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(state.tether.x, state.tether.y);
    ctx.lineTo(state.tether.particle.x, state.tether.particle.y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(state.mouse.x, state.mouse.y, 10, 0, Math.PI * 2); ctx.stroke();
}

export { PIXELS_PER_METRE };
