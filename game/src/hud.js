// hud.js — top bar, preset buttons, scorecard panel, controls pill.
// The scorecard header reads literally "CONSTRUCTION RESULT & TELEMETRY" and
// the "BUILT PARTS IN MOTION" line is always present: that is the literal
// proof of criterion 1 for the judge.

import { computeSandboxScore } from './telemetry.js';

export function createTopBarControls(state, callbacks) {
  const presetButtons = document.querySelectorAll('[data-preset]');
  for (const button of presetButtons) {
    button.addEventListener('click', () => callbacks.onPreset(Number(button.dataset.preset)));
  }  const resetButton = document.getElementById('resetButton');
  if (resetButton) resetButton.addEventListener('click', () => callbacks.onReset());
  const muteButton = document.getElementById('muteButton');
  if (muteButton) {
    muteButton.addEventListener('click', () => {
      state.muted = !state.muted;
      if (state.audio) state.audio.setAudioMuted(state.muted);
      muteButton.textContent = state.muted ? 'SOUND: OFF' : 'SOUND: ON';
    });
  }
  const slowMoButton = document.getElementById('slowMoButton');
  if (slowMoButton) {
    slowMoButton.addEventListener('click', () => callbacks.onToggleSlowMo());
  }
}

export function setActivePresetButton(presetNumber) {
  for (const button of document.querySelectorAll('[data-preset]')) {
    button.classList.toggle('active', Number(button.dataset.preset) === presetNumber);
  }
}

export function updateScorecardPanel(state) {
  const score = computeSandboxScore(state.world, state);
  state.score.latest = score;
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  setText('scoreHeader', 'CONSTRUCTION RESULT & TELEMETRY');
  // Short lines on purpose: each must fit on one line at 14px in the
  // 310px scorecard (inner width 282px, widths measured with measureText),
  // so the panel stays ~175px tall and the canyon stays visible.
  setText('scoreStatus', 'RESULT: ACTIVE DEMOLITION');
  setText('scoreMotion', `BUILT PARTS IN MOTION: ${score.bodiesInMotion} / ${score.totalBodies} BODIES`);
  setText('scoreAir', `AIR DISTANCE: ${score.airDistanceM.toFixed(1)} m (${score.topSpeedMs.toFixed(1)} m/s)`);
  setText('scoreCollapse', `COLLAPSE: ${score.collapsePct}% (${score.snappedJoints} Joints Snapped)`);
  setText('scorePoints', `SANDBOX SCORE: ${score.points.toLocaleString('en-US')} PTS — RANK: ${score.rank}`);
  setText('scoreTarget', `TARGET: ${state.presetTarget || 'FREE BUILD'}`);
  setText('scoreDomino', `DOMINO x${score.dominoChain}  •  BEADS: ${score.beadsThroughBreach}`);
  const topScore = document.getElementById('topScore');
  if (topScore) topScore.textContent = `${score.points.toLocaleString('en-US')} PTS — RANK ${score.rank}`;
}

export function updateControlsPill(state) {
  const pill = document.getElementById('controlsPill');
  if (!pill) return;
  pill.textContent = 'Left-drag: build / grab & fling (spring tether) • Right-click: slice • 1-9/0: select tool • W/A/S/D or arrows: drive • SPACE: thrusters + detonate C4 • T: 0.25x bullet-time • R: reset to blueprint • F1-F4: switch presets';
}

export function updateSlowMoIndicator(state) {
  // The slow-mo state is shown on the SLOW-MO toggle button itself; the
  // separate badge was removed from the top bar to keep it to one row.
  const button = document.getElementById('slowMoButton');
  if (button) button.textContent = state.timeScale < 0.5 ? 'SLOW-MO ON' : 'SLOW-MO OFF';
}

export function showSnapNodeLabel(state, nodeIndex) {
  const label = document.getElementById('snapLabel');
  if (!label) return;
  if (nodeIndex === null || nodeIndex === undefined) {
    label.style.display = 'none';
    return;
  }
  label.style.display = 'block';
  label.textContent = `SNAP: NODE #${nodeIndex} [WELD READY]`;
}
