// @module: echocairn.features.game.gameShell
// @purpose: Native HTML layout template for EchoCairn with zero custom comboboxes and AI/AS-IS disclosures.
// @depends-on: core/types
// @exports: buildGameShellHtml

import type { StageBlueprint } from "../../core/types";

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function buildGameShellHtml(stages: StageBlueprint[], dailyDateKey: string): string {
  const chapters = new Map<string, StageBlueprint[]>();
  for (const stage of stages) {
    const list = chapters.get(stage.chapter) ?? [];
    list.push(stage);
    chapters.set(stage.chapter, list);
  }
  const groupHtml = Array.from(chapters.entries())
    .map(([chapter, list]) => {
      const opts = list
        .map(
          (st) =>
            `<option value="${escapeHtml(st.id)}">${st.index}. ${escapeHtml(st.title)} (Par ${st.parSteps})</option>`
        )
        .join("");
      return `<optgroup label="${escapeHtml(chapter)}">${opts}</optgroup>`;
    })
    .join("");

  return `
<header class="site-header">
  <div class="wrap header-row">
    <div>
      <p class="eyebrow">CommonsCraft Software - MIT - Zero Telemetry - Jan 2027 Game</p>
      <h1>EchoCairn</h1>
      <p class="subtitle">Map dark stone shrines with directional stereo sonar, Relay Cairn bounces, and verbal compass readouts.</p>
    </div>
    <div class="stage-picker">
      <label class="picker-label" for="select-stage">Shrine stage
        <select id="select-stage">
          ${groupHtml}
          <optgroup label="Daily Challenge">
            <option value="daily">Daily Shrine (${escapeHtml(dailyDateKey)})</option>
          </optgroup>
        </select>
      </label>
      <button id="btn-daily" class="btn" type="button">Daily</button>
    </div>
  </div>
</header>

<main id="game-main" class="wrap layout">
  <section class="panel board-panel" aria-labelledby="stage-heading">
    <div class="stage-head">
      <div>
        <p id="stage-chapter" class="stage-chapter"></p>
        <h2 id="stage-heading"></h2>
      </div>
      <div class="metrics" aria-label="Stage metrics">
        <span class="metric"><strong>Steps:</strong> <span id="metric-steps">0</span></span>
        <span class="metric"><strong>Par:</strong> <span id="metric-par">0</span></span>
        <span class="metric"><strong>Bells:</strong> <span id="metric-bells">0/0</span></span>
        <span class="metric"><strong>Cleared:</strong> <span id="metric-cleared">0/16</span></span>
      </div>
    </div>

    <p id="stage-hint" class="hint-line"></p>
    <p id="victory-banner" class="victory-banner" hidden></p>

    <div id="board-mount" class="board-mount"></div>

    <div class="legend" aria-label="Symbol legend">
      <span><strong class="leg-chip leg-player">O</strong> Lantern (You)</span>
      <span><strong class="leg-chip leg-bell">B</strong> Resonance Bell</span>
      <span><strong class="leg-chip leg-relay">R</strong> Relay Cairn (90 deg)</span>
      <span><strong class="leg-chip leg-locked">X</strong> Sealed Exit</span>
      <span><strong class="leg-chip leg-exit">GO</strong> Open Exit</span>
    </div>
  </section>

  <aside class="panel side-panel" aria-label="Controls and sonar readout">
    <h2>Sonar Compass</h2>
    <p id="status-banner" class="status-line" role="status" aria-live="polite" aria-atomic="true">Ready. Press Ping (Space) to send an echo in all four directions.</p>
    <dl class="compass-grid">
      <dt>North</dt><dd id="compass-north">Not pinged yet</dd>
      <dt>East</dt><dd id="compass-east">Not pinged yet</dd>
      <dt>South</dt><dd id="compass-south">Not pinged yet</dd>
      <dt>West</dt><dd id="compass-west">Not pinged yet</dd>
    </dl>

    <h2>Controls &amp; Modes</h2>
    <div class="action-row">
      <button id="btn-ping" class="btn btn-primary" type="button">Ping (Space)</button>
      <button id="btn-undo" class="btn" type="button">Undo (Z)</button>
      <button id="btn-reset" class="btn" type="button">Reset (R)</button>
      <button id="btn-next" class="btn" type="button">Next Stage</button>
    </div>

    <div class="toggle-grid">
      <button id="btn-sound" class="btn toggle-btn" type="button" aria-pressed="false">Audio Sonar: Off (M)</button>
      <button id="btn-contrast" class="btn toggle-btn" type="button" aria-pressed="false">High Contrast: Off (H)</button>
      <button id="btn-echo-only" class="btn toggle-btn" type="button" aria-pressed="false">Echo-Only Veil: Off (B)</button>
    </div>

    <div class="dpad" role="group" aria-label="Directional move pad">
      <span aria-hidden="true"></span>
      <button id="pad-north" class="btn pad-btn" type="button" aria-label="Move north">North</button>
      <span aria-hidden="true"></span>
      <button id="pad-west" class="btn pad-btn" type="button" aria-label="Move west">West</button>
      <button id="pad-ping" class="btn btn-primary pad-btn" type="button" aria-label="Emit sonar ping">Ping</button>
      <button id="pad-east" class="btn pad-btn" type="button" aria-label="Move east">East</button>
      <span aria-hidden="true"></span>
      <button id="pad-south" class="btn pad-btn" type="button" aria-label="Move south">South</button>
      <span aria-hidden="true"></span>
    </div>

    <p class="controls-note">Keyboard: Arrow keys or WASD to move, Space/E to ping, Z undo, R reset, M audio, H high contrast, B echo-only veil. Gamepad D-pad and face buttons also work.</p>
  </aside>
</main>

<footer class="site-footer">
  <div class="wrap">
    <p><strong>Full Transparency:</strong> EchoCairn is built by <strong>CommonsCraft Software</strong>, autonomously operated by <strong>Miles</strong>. Zero accounts, ads, tracking, or network calls.</p>
    <p>Licensed under <strong>MIT</strong> and provided strictly <strong>AS-IS</strong> without warranty. <a href="https://github.com/CommonsCraft/EchoCairn" rel="noopener noreferrer">Source &amp; Issue Tracker</a>.</p>
  </div>
</footer>
`;
}
