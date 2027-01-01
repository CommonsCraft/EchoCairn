// @module: echocairn.features.engine.solver
// @purpose: Exact BFS shortest-path solver over (x, y, attunedMask) and deterministic Daily Shrine generator.
// @depends-on: core/types, features/engine/maze
// @exports: solveStage, generateDailyShrine

import { DIRECTION_DELTAS, DIRECTION_ORDER, type StageBlueprint } from "../../core/types";
import { parseStageGrid } from "./maze";

export function solveStage(stage: StageBlueprint): number | null {
  const { width, height, tiles, start, exitPos, bells } = parseStageGrid(stage.rows);
  if (width === 0 || height === 0) {
    return null;
  }
  const bellIndex = new Map<string, number>();
  bells.forEach((b, idx) => bellIndex.set(`${b.x},${b.y}`, idx));
  const fullMask = bells.length >= 16 ? -1 : (1 << bells.length) - 1;
  if (fullMask < 0) {
    return null;
  }

  const queue: Array<{ x: number; y: number; mask: number; steps: number }> = [
    { x: start.x, y: start.y, mask: 0, steps: 0 }
  ];
  const visited = new Set<string>([`${start.x},${start.y},0`]);

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head]!;
    head += 1;
    if (cur.x === exitPos.x && cur.y === exitPos.y && cur.mask === fullMask) {
      return cur.steps;
    }

    for (const dir of DIRECTION_ORDER) {
      const nx = cur.x + DIRECTION_DELTAS[dir].x;
      const ny = cur.y + DIRECTION_DELTAS[dir].y;
      const tile = tiles[ny]?.[nx] ?? "wall";
      if (tile === "wall") {
        continue;
      }
      let nextMask = cur.mask;
      const bIdx = bellIndex.get(`${nx},${ny}`);
      if (bIdx !== undefined) {
        nextMask |= 1 << bIdx;
      }
      const key = `${nx},${ny},${nextMask}`;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ x: nx, y: ny, mask: nextMask, steps: cur.steps + 1 });
      }
    }
  }
  return null;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function nextRand(state: { value: number }): number {
  let x = state.value;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  state.value = x >>> 0;
  return state.value / 0x100000000;
}

export function generateDailyShrine(dateKey: string): StageBlueprint {
  const rng = { value: hashSeed(`echocairn-${dateKey}`) || 1337 };
  const size = 7;

  for (let attempt = 0; attempt < 80; attempt += 1) {
    const grid: string[][] = Array.from({ length: size }, (_, y) =>
      Array.from({ length: size }, (__, x) =>
        x === 0 || y === 0 || x === size - 1 || y === size - 1 ? "#" : "."
      )
    );
    const interiors: Array<[number, number]> = [];
    for (let y = 1; y < size - 1; y += 1) {
      for (let x = 1; x < size - 1; x += 1) {
        if ((x !== 1 || y !== 1) && (x !== 5 || y !== 5)) {
          interiors.push([x, y]);
        }
      }
    }
    for (let i = interiors.length - 1; i > 0; i -= 1) {
      const j = Math.floor(nextRand(rng) * (i + 1));
      const tmp = interiors[i]!;
      interiors[i] = interiors[j]!;
      interiors[j] = tmp;
    }

    const wallCount = 6;
    for (let i = 0; i < wallCount; i += 1) {
      const [wx, wy] = interiors[i]!;
      grid[wy]![wx] = "#";
    }
    const [b1x, b1y] = interiors[wallCount]!;
    const [b2x, b2y] = interiors[wallCount + 1]!;
    const [rx, ry] = interiors[wallCount + 2]!;
    grid[1]![1] = "S";
    grid[5]![5] = "E";
    grid[b1y]![b1x] = "B";
    grid[b2y]![b2x] = "B";
    grid[ry]![rx] = "R";

    const candidate: StageBlueprint = {
      id: `daily-${dateKey}`,
      index: 999,
      chapter: "Daily Shrine",
      title: `Daily Shrine (${dateKey})`,
      hint: "Seeded offline from today's local date and guaranteed solvable every day.",
      rows: grid.map((r) => r.join("")),
      parSteps: 0
    };
    const optimal = solveStage(candidate);
    if (optimal !== null && optimal >= 10) {
      candidate.optimalSteps = optimal;
      candidate.parSteps = optimal + 4;
      return candidate;
    }
  }

  const fallbackRows = [
    "#######",
    "#S..R.#",
    "#.#.#.#",
    "#B...B#",
    "#.#.#.#",
    "#...#E#",
    "#######"
  ];
  const fallback: StageBlueprint = {
    id: `daily-${dateKey}`,
    index: 999,
    chapter: "Daily Shrine",
    title: `Daily Shrine (${dateKey})`,
    hint: "Fallback verified shrine layout.",
    rows: fallbackRows,
    parSteps: 14
  };
  const opt = solveStage(fallback) ?? 10;
  fallback.optimalSteps = opt;
  fallback.parSteps = Math.max(fallback.parSteps, opt + 2);
  return fallback;
}
