// toolbar.js — the bottom BUILD & SPAWN TOOLBAR: 10 slots, each 96x68px with a
// procedural icon, a hotkey badge (1-0), a bold 14px label, and a live part
// count where meaningful. Clicking a slot or pressing its hotkey selects it.

export const BUILD_TOOL_SLOTS = [
  { id: 1, key: '1', label: 'Steel Girder', hint: 'Rigid truss beam, snaps at >5.0 kN', icon: 'girder' },
  { id: 2, key: '2', label: 'Tension Cable', hint: 'Elastic suspension rope', icon: 'cable' },
  { id: 3, key: '3', label: 'Drive Wheel', hint: 'Motorized tyre + suspension', icon: 'wheel' },
  { id: 4, key: '4', label: 'Rocket Thruster', hint: 'SPACE fires continuous thrust', icon: 'thruster' },
  { id: 5, key: '5', label: 'Armored Hull', hint: 'Heavy chassis / counterweight', icon: 'hull' },
  { id: 6, key: '6', label: 'Domino Slab', hint: 'Tall high-mass kinetic block', icon: 'domino' },
  { id: 7, key: '7', label: 'C4 Detonator', hint: 'SPACE or heavy impact sets it off', icon: 'c4' },
  { id: 8, key: '8', label: 'Wrecking Ball', hint: 'Sky-pinned 500 kg iron sphere', icon: 'ball' },
  { id: 9, key: '9', label: 'Hydro-Bead Jet', hint: 'Pressurized fluid sphere stream', icon: 'jet' },
  { id: 0, key: '0', label: 'Weld / Cutter', hint: 'Pin anchor, or slice joints', icon: 'weld' },
];

export function drawToolIcon(canvas, icon) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#E2E8F0';
  ctx.fillStyle = '#E2E8F0';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  if (icon === 'girder') {
    ctx.beginPath(); ctx.moveTo(6, 26); ctx.lineTo(58, 26); ctx.moveTo(6, 34); ctx.lineTo(58, 34); ctx.stroke();
    for (let x = 10; x < 58; x += 10) { ctx.beginPath(); ctx.moveTo(x, 26); ctx.lineTo(x + 8, 34); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(6, 30, 4, 0, Math.PI * 2); ctx.arc(58, 30, 4, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'cable') {
    ctx.beginPath(); ctx.moveTo(6, 8); ctx.quadraticCurveTo(32, 48, 58, 8); ctx.stroke();
  } else if (icon === 'wheel') {
    ctx.beginPath(); ctx.arc(32, 30, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(32, 30, 8, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(32 + Math.cos(a) * 8, 30 + Math.sin(a) * 8); ctx.lineTo(32 + Math.cos(a) * 20, 30 + Math.sin(a) * 20); ctx.stroke();
    }
  } else if (icon === 'thruster') {
    ctx.fillStyle = '#F97316';
    ctx.beginPath(); ctx.moveTo(20, 10); ctx.lineTo(44, 10); ctx.lineTo(38, 34); ctx.lineTo(26, 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath(); ctx.moveTo(28, 36); ctx.lineTo(36, 36); ctx.lineTo(32, 52); ctx.closePath(); ctx.fill();
  } else if (icon === 'hull') {
    ctx.strokeRect(8, 18, 48, 24);
    ctx.beginPath(); ctx.moveTo(8, 30); ctx.lineTo(56, 30); ctx.stroke();
    ctx.beginPath(); ctx.arc(20, 42, 6, 0, Math.PI * 2); ctx.arc(44, 42, 6, 0, Math.PI * 2); ctx.stroke();
  } else if (icon === 'domino') {
    ctx.fillStyle = '#F59E0B';
    ctx.save(); ctx.translate(32, 30); ctx.rotate(0.3); ctx.fillRect(-8, -22, 16, 44); ctx.restore();
    ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(32, 22, 3, 0, Math.PI * 2); ctx.arc(32, 38, 3, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'c4') {
    ctx.fillStyle = '#991B1B'; ctx.fillRect(16, 18, 32, 24);
    ctx.strokeStyle = '#FDE047'; ctx.beginPath(); ctx.moveTo(32, 18); ctx.lineTo(32, 8); ctx.stroke();
    ctx.fillStyle = '#FDE047'; ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif'; ctx.fillText('C4', 24, 35);
  } else if (icon === 'ball') {
    ctx.beginPath(); ctx.moveTo(32, 6); ctx.lineTo(32, 26); ctx.stroke();
    ctx.beginPath(); ctx.arc(32, 42, 14, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'jet') {
    ctx.fillStyle = '#22D3EE';
    for (let i = 0; i < 5; i += 1) { ctx.beginPath(); ctx.arc(20 + i * 6, 18 + i * 7, 4, 0, Math.PI * 2); ctx.fill(); }
  } else if (icon === 'weld') {
    ctx.beginPath(); ctx.moveTo(12, 48); ctx.lineTo(52, 12); ctx.stroke();
    ctx.strokeStyle = '#EF4444'; ctx.beginPath(); ctx.moveTo(12, 12); ctx.lineTo(52, 48); ctx.stroke();
  }
}

export function createBuildToolbar(state, onSelectTool) {
  const container = document.getElementById('toolbarSlots');
  if (!container) return;
  container.innerHTML = '';
  for (const slot of BUILD_TOOL_SLOTS) {
    const button = document.createElement('button');
    button.className = 'tool-slot';
    button.dataset.toolId = String(slot.id);
    button.title = `${slot.label} — ${slot.hint}`;
    button.setAttribute('aria-label', `${slot.label}, hotkey ${slot.key}. ${slot.hint}`);
    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = 64;
    iconCanvas.height = 56;
    iconCanvas.className = 'tool-icon';
    drawToolIcon(iconCanvas, slot.icon);
    const badge = document.createElement('span');
    badge.className = 'tool-key';
    badge.textContent = slot.key;
    const label = document.createElement('span');
    label.className = 'tool-label';
    label.textContent = slot.label;
    const count = document.createElement('span');
    count.className = 'tool-count';
    count.id = `tool-count-${slot.id}`;
    count.textContent = '0';
    button.append(iconCanvas, badge, label, count);
    button.addEventListener('click', () => onSelectTool(slot.id));
    container.appendChild(button);
  }
  selectBuildTool(state, 1);
}

export function selectBuildTool(state, toolId) {
  state.selectedTool = toolId;
  const buttons = document.querySelectorAll('.tool-slot');
  for (const button of buttons) {
    const isSelected = Number(button.dataset.toolId) === toolId;
    button.classList.toggle('selected', isSelected);
    button.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
  }
}

export function updateToolbarCounts(state) {
  const world = state.world;
  if (!world) return;
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 0: 0 };
  for (const d of world.drawables) {
    if (d.kind === 'girder') counts[1] += 1;
    if (d.kind === 'cable') counts[2] += 1;
    if (d.kind === 'wheel') counts[3] += 1;
    if (d.kind === 'thruster') counts[4] += 1;
    if (d.kind === 'hull') counts[5] += 1;
    if (d.kind === 'domino') counts[6] += 1;
    if (d.kind === 'c4') counts[7] += 1;
    if (d.kind === 'wreckingBall') counts[8] += 1;
    if (d.kind === 'hydroJet') counts[9] += 1;
  }
  for (const [id, value] of Object.entries(counts)) {
    const el = document.getElementById(`tool-count-${id}`);
    if (el) el.textContent = String(value);
  }
}
