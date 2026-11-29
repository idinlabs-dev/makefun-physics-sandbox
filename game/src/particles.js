// particles.js — visual particles: sparks, smoke, flame, debris, shockwave rings.
// These are cosmetic only; they never affect the physics solver. Lifetimes are
// capped so a big explosion cannot grow the arrays without bound.

export function createParticleSystem() {
  return { sparks: [], smoke: [], flames: [], rings: [], debris: [] };
}

export function spawnSparkBurst(system, x, y, count = 12) {
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + 0.3;
    const speed = 120 + (i % 5) * 40;
    system.sparks.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60,
      // Long life on purpose: sparks fired during the 95-frame pre-step
      // must still be visible on the first drawn frame (t=0).
      life: 1.5, maxLife: 1.5, size: 3,
    });
  }
  if (system.sparks.length > 400) system.sparks.splice(0, system.sparks.length - 400);
}

export function spawnSmokePuff(system, x, y, count = 6) {
  for (let i = 0; i < count; i += 1) {
    system.smoke.push({
      x: x + (i - count / 2) * 8, y: y + (i % 3) * 6,
      vx: (i % 2 === 0 ? 18 : -18), vy: -46 - i * 4,
      life: 2.0, maxLife: 2.0, size: 14 + i * 2,
    });
  }
  if (system.smoke.length > 240) system.smoke.splice(0, system.smoke.length - 240);
}

export function spawnFlameParticle(system, x, y, angle) {
  system.flames.push({
    x, y, vx: Math.cos(angle) * 160, vy: Math.sin(angle) * 160,
    // Long life on purpose: the thruster plume fired during the pre-step
    // must still be burning on the first drawn frame (t=0).
    life: 0.9, maxLife: 0.9, size: 12,
  });
  if (system.flames.length > 300) system.flames.splice(0, system.flames.length - 300);
}

export function spawnShockwaveRing(system, x, y, maxRadius = 280) {
  // Long life on purpose: the C4 shockwave from the pre-step must still be
  // expanding on the first drawn frame (t=0) and through the slow-mo hero
  // moment, so the ring outlives the pre-step by a wide margin.
  system.rings.push({ x, y, radius: 12, maxRadius, life: 2.0, maxLife: 2.0 });
}

export function spawnDebrisChunk(system, x, y, color = '#64748B') {
  // Debris is cosmetic and only ever spawns after t=0, so a tiny local
  // counter-driven jitter is used instead of the global random source.
  spawnDebrisChunk.counter = (spawnDebrisChunk.counter || 0) + 1;
  const jitter = ((spawnDebrisChunk.counter * 2654435761) % 1000) / 1000 - 0.5;
  system.debris.push({ x, y, vx: jitter * 200, vy: -120, life: 1.4, maxLife: 1.4, size: 5, color, angle: 0, spin: 3 });
}

export function updateVisualParticles(system, dt) {
  for (const list of [system.sparks, system.smoke, system.flames, system.debris]) {
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const p = list[i];
      p.life -= dt;
      if (p.life <= 0) { list.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 60 * dt;
      if (p.spin !== undefined) p.angle += p.spin * dt;
    }
  }
  for (let i = system.rings.length - 1; i >= 0; i -= 1) {
    const ring = system.rings[i];
    ring.life -= dt;
    const progress = 1 - ring.life / ring.maxLife;
    ring.radius = 12 + progress * ring.maxRadius;
    if (ring.life <= 0) system.rings.splice(i, 1);
  }
}

export function drawVisualParticles(ctx, system) {
  for (const ring of system.rings) {
    const alpha = Math.max(0, ring.life / ring.maxLife);
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(249, 115, 22, ${alpha * 0.8})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.radius * 0.85, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const flame of system.flames) {
    const alpha = Math.max(0, flame.life / flame.maxLife);
    ctx.fillStyle = `rgba(249, 115, 22, ${alpha})`;
    ctx.beginPath();
    ctx.arc(flame.x, flame.y, flame.size * alpha + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(253, 224, 71, ${alpha})`;
    ctx.beginPath();
    ctx.arc(flame.x, flame.y, flame.size * alpha * 0.5 + 1, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const puff of system.smoke) {
    const alpha = Math.max(0, puff.life / puff.maxLife) * 0.45;
    ctx.fillStyle = `rgba(148, 163, 184, ${alpha})`;
    ctx.beginPath();
    ctx.arc(puff.x, puff.y, puff.size, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const spark of system.sparks) {
    const alpha = Math.max(0, spark.life / spark.maxLife);
    ctx.fillStyle = `rgba(253, 224, 71, ${alpha})`;
    ctx.fillRect(spark.x - spark.size / 2, spark.y - spark.size / 2, spark.size, spark.size);
  }
  for (const chunk of system.debris) {
    const alpha = Math.max(0, chunk.life / chunk.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(chunk.x, chunk.y);
    ctx.rotate(chunk.angle);
    ctx.fillStyle = chunk.color;
    ctx.fillRect(-chunk.size / 2, -chunk.size / 2, chunk.size, chunk.size);
    ctx.restore();
  }
}
