// @module: echocairn.features.game.boardSvg
// @purpose: Accessible geometric SVG cavern board with sonar beams, Echo-Only veil, and high-contrast mode.
// @depends-on: core/types, features/engine/maze
// @exports: renderBoardSvg

import { posKey, type GameState, type SonarRay } from "../../core/types";
import { isExitUnlocked } from "../engine/maze";

const TILE_PX = 64;
const PAD_PX = 16;

function renderRayLine(ray: SonarRay): string {
  const x1 = PAD_PX + (ray.origin.x + 0.5) * TILE_PX;
  const y1 = PAD_PX + (ray.origin.y + 0.5) * TILE_PX;
  const x2 = PAD_PX + (ray.end.x + 0.5) * TILE_PX;
  const y2 = PAD_PX + (ray.end.y + 0.5) * TILE_PX;
  const color = ray.bounced
    ? "#c4b5fd"
    : ray.target === "bell"
      ? "#fbbf24"
      : ray.target === "exit-open"
        ? "#34d399"
        : "#38bdf8";
  const dash = ray.bounced ? ' stroke-dasharray="7 5"' : "";
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${ray.bounced ? 3.5 : 4}" stroke-linecap="round"${dash} opacity="0.95" />`;
}

export function renderBoardSvg(state: GameState, highContrast: boolean, echoOnly: boolean): string {
  const widthPx = state.width * TILE_PX + PAD_PX * 2;
  const heightPx = state.height * TILE_PX + PAD_PX * 2;
  const revealed = new Set<string>(state.revealedKeys);
  const attuned = new Set<string>(state.attunedKeys);
  const exitOpen = isExitUnlocked(state);

  const bg = highContrast ? "#000000" : "#0b1220";
  const floorFill = highContrast ? "#0a0a0a" : "#152238";
  const wallFill = highContrast ? "#e5e7eb" : "#334155";
  const wallStroke = highContrast ? "#ffffff" : "#475569";
  const hiddenFill = highContrast ? "#050505" : "#090f1b";
  const parts: string[] = [];
  const overlayParts: string[] = [];

  parts.push(
    `<svg class="board-svg" viewBox="0 0 ${widthPx} ${heightPx}" role="img" aria-label="EchoCairn shrine grid ${state.width} by ${state.height}, ${state.attunedKeys.length} of ${state.bells.length} bells attuned, exit ${exitOpen ? "unlocked" : "sealed"}">`
  );
  parts.push(`<rect width="${widthPx}" height="${heightPx}" rx="14" fill="${bg}" />`);

  for (let y = 0; y < state.height; y += 1) {
    for (let x = 0; x < state.width; x += 1) {
      const px = PAD_PX + x * TILE_PX;
      const py = PAD_PX + y * TILE_PX;
      const cx = px + TILE_PX / 2;
      const cy = py + TILE_PX / 2;
      const key = `${x},${y}`;
      const kind = state.tiles[y]?.[x] ?? "wall";
      const isVisible = !echoOnly || revealed.has(key);

      if (!isVisible) {
        parts.push(
          `<rect x="${px + 2}" y="${py + 2}" width="${TILE_PX - 4}" height="${TILE_PX - 4}" rx="8" fill="${hiddenFill}" stroke="#1e293b" stroke-width="1" />`
        );
        parts.push(`<circle cx="${cx}" cy="${cy}" r="2" fill="#334155" />`);
        continue;
      }

      if (kind === "wall") {
        parts.push(
          `<rect x="${px + 2}" y="${py + 2}" width="${TILE_PX - 4}" height="${TILE_PX - 4}" rx="8" fill="${wallFill}" stroke="${wallStroke}" stroke-width="2" />`
        );
        parts.push(
          `<rect x="${px + 10}" y="${py + 10}" width="${TILE_PX - 20}" height="${TILE_PX - 20}" rx="4" fill="none" stroke="${highContrast ? "#111827" : "#1e293b"}" stroke-width="2" />`
        );
        continue;
      }

      parts.push(
        `<rect x="${px + 2}" y="${py + 2}" width="${TILE_PX - 4}" height="${TILE_PX - 4}" rx="8" fill="${floorFill}" stroke="${highContrast ? "#64748b" : "#223454"}" stroke-width="1.5" />`
      );

      if (kind === "bell") {
        const isDone = attuned.has(key);
        const fill = isDone ? "#10b981" : "#f59e0b";
        const stroke = isDone ? "#d1fae5" : "#fef3c7";
        overlayParts.push(
          `<polygon points="${cx},${cy - 18} ${cx + 18},${cy} ${cx},${cy + 18} ${cx - 18},${cy}" fill="${fill}" stroke="${stroke}" stroke-width="3" />`
        );
        overlayParts.push(
          `<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#0e1726">${isDone ? "OK" : "B"}</text>`
        );
      } else if (kind === "relay") {
        const pts = [
          [cx - 8, cy - 18],
          [cx + 8, cy - 18],
          [cx + 18, cy - 8],
          [cx + 18, cy + 8],
          [cx + 8, cy + 18],
          [cx - 8, cy + 18],
          [cx - 18, cy + 8],
          [cx - 18, cy - 8]
        ]
          .map((p) => p.join(","))
          .join(" ");
        overlayParts.push(
          `<polygon points="${pts}" fill="#6366f1" stroke="#e0e7ff" stroke-width="2.5" />`
        );
        overlayParts.push(
          `<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">R</text>`
        );
      } else if (kind === "exit") {
        const outer = exitOpen ? "#34d399" : "#94a3b8";
        overlayParts.push(
          `<circle cx="${cx}" cy="${cy}" r="21" fill="none" stroke="${outer}" stroke-width="4" ${exitOpen ? "" : 'stroke-dasharray="5 5"'} />`
        );
        overlayParts.push(
          `<circle cx="${cx}" cy="${cy}" r="11" fill="${exitOpen ? "#059669" : "#334155"}" stroke="#f8fafc" stroke-width="2" />`
        );
        overlayParts.push(
          `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">${exitOpen ? "GO" : "X"}</text>`
        );
      }
    }
  }

  if (state.lastPing) {
    for (const ray of state.lastPing.rays) {
      parts.push(renderRayLine(ray));
    }
    const px = PAD_PX + (state.player.x + 0.5) * TILE_PX;
    const py = PAD_PX + (state.player.y + 0.5) * TILE_PX;
    parts.push(
      `<circle class="sonar-ring" data-pulse="${state.pingPulseId}" cx="${px}" cy="${py}" r="28" fill="none" stroke="#38bdf8" stroke-width="3" opacity="0.85" />`
    );
    parts.push(
      `<circle class="sonar-ring sonar-ring-outer" cx="${px}" cy="${py}" r="46" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-dasharray="8 6" opacity="0.65" />`
    );
  }

  parts.push(...overlayParts);

  const lx = PAD_PX + (state.player.x + 0.5) * TILE_PX;
  const ly = PAD_PX + (state.player.y + 0.5) * TILE_PX;
  const playerIsOnBell = state.tiles[state.player.y]?.[state.player.x] === "bell";
  const lanternKey = posKey(state.player);
  parts.push(
    `<circle cx="${lx}" cy="${ly}" r="${playerIsOnBell ? 13 : 16}" fill="#38bdf8" stroke="#f0f9ff" stroke-width="3.5" data-player="${lanternKey}" />`
  );
  parts.push(`<circle cx="${lx}" cy="${ly}" r="5" fill="#0e1726" />`);
  parts.push(`</svg>`);
  return parts.join("");
}
