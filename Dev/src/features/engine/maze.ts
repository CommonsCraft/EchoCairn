// @module: echocairn.features.engine.maze
// @purpose: Pure shrine grid parser, movement logic, undo/reset, and 4-way sonar + Relay Cairn bounce raycaster.
// @depends-on: core/types
// @exports: parseStageGrid, createStageState, isExitUnlocked, stepPlayer, undoMove, resetStage, triggerSonarPing

import {
  DIRECTION_DELTAS,
  DIRECTION_LABEL,
  DIRECTION_ORDER,
  posKey,
  type Direction,
  type GameState,
  type GridPos,
  type SonarPingResult,
  type SonarRay,
  type SonarTarget,
  type StageBlueprint,
  type TileKind
} from "../../core/types";

const PERP_DIRECTIONS: Record<Direction, [Direction, Direction]> = {
  north: ["west", "east"],
  south: ["east", "west"],
  east: ["north", "south"],
  west: ["south", "north"]
};

const CHAR_TO_TILE: Record<string, TileKind> = {
  "#": "wall",
  ".": "floor",
  S: "start",
  B: "bell",
  R: "relay",
  E: "exit"
};

export function parseStageGrid(rows: string[]): {
  width: number;
  height: number;
  tiles: TileKind[][];
  start: GridPos;
  exitPos: GridPos;
  bells: GridPos[];
} {
  const height = rows.length;
  const width = rows[0]?.length ?? 0;
  const tiles: TileKind[][] = [];
  let start: GridPos = { x: 1, y: 1 };
  let exitPos: GridPos = { x: 1, y: 1 };
  const bells: GridPos[] = [];

  for (let y = 0; y < height; y += 1) {
    const rowStr = rows[y] ?? "";
    const row: TileKind[] = [];
    for (let x = 0; x < width; x += 1) {
      const ch = rowStr[x] ?? "#";
      const kind = CHAR_TO_TILE[ch] ?? "wall";
      row.push(kind);
      if (kind === "start") {
        start = { x, y };
      } else if (kind === "exit") {
        exitPos = { x, y };
      } else if (kind === "bell") {
        bells.push({ x, y });
      }
    }
    tiles.push(row);
  }
  return { width, height, tiles, start, exitPos, bells };
}

function tileAt(tiles: TileKind[][], x: number, y: number): TileKind {
  return tiles[y]?.[x] ?? "wall";
}

function collectAround(pos: GridPos, width: number, height: number): string[] {
  const keys: string[] = [posKey(pos)];
  for (const d of DIRECTION_ORDER) {
    const nx = pos.x + DIRECTION_DELTAS[d].x;
    const ny = pos.y + DIRECTION_DELTAS[d].y;
    if (nx >= 0 && ny >= 0 && nx < width && ny < height) {
      keys.push(posKey({ x: nx, y: ny }));
    }
  }
  return keys;
}

export function isExitUnlocked(state: GameState): boolean {
  return state.attunedKeys.length >= state.bells.length;
}

export function createStageState(stage: StageBlueprint): GameState {
  const parsed = parseStageGrid(stage.rows);
  const initialReveal = collectAround(parsed.start, parsed.width, parsed.height);
  return {
    stage,
    width: parsed.width,
    height: parsed.height,
    tiles: parsed.tiles,
    player: { ...parsed.start },
    start: parsed.start,
    exitPos: parsed.exitPos,
    bells: parsed.bells,
    attunedKeys: [],
    moves: 0,
    pings: 0,
    won: false,
    history: [],
    revealedKeys: initialReveal,
    lastPing: null,
    pingPulseId: 0
  };
}

function mergeRevealed(existing: string[], extra: string[]): string[] {
  const set = new Set<string>(existing);
  for (const key of extra) {
    set.add(key);
  }
  return Array.from(set);
}

export interface StepOutcome {
  moved: boolean;
  bumpedWall: boolean;
  attunedBell: boolean;
  reachedLockedExit: boolean;
  won: boolean;
}

export function stepPlayer(state: GameState, dir: Direction): StepOutcome {
  if (state.won) {
    return {
      moved: false,
      bumpedWall: false,
      attunedBell: false,
      reachedLockedExit: false,
      won: true
    };
  }
  const delta = DIRECTION_DELTAS[dir];
  const nx = state.player.x + delta.x;
  const ny = state.player.y + delta.y;
  const nextTile = tileAt(state.tiles, nx, ny);
  if (nextTile === "wall") {
    state.revealedKeys = mergeRevealed(state.revealedKeys, [posKey({ x: nx, y: ny })]);
    return {
      moved: false,
      bumpedWall: true,
      attunedBell: false,
      reachedLockedExit: false,
      won: false
    };
  }

  state.history.push({
    player: { ...state.player },
    attunedKeys: [...state.attunedKeys],
    moves: state.moves
  });
  state.player = { x: nx, y: ny };
  state.moves += 1;
  state.revealedKeys = mergeRevealed(
    state.revealedKeys,
    collectAround(state.player, state.width, state.height)
  );

  let attunedBell = false;
  const curKey = posKey(state.player);
  if (nextTile === "bell" && !state.attunedKeys.includes(curKey)) {
    state.attunedKeys.push(curKey);
    attunedBell = true;
  }

  let reachedLockedExit = false;
  if (nextTile === "exit") {
    if (isExitUnlocked(state)) {
      state.won = true;
    } else {
      reachedLockedExit = true;
    }
  }

  return { moved: true, bumpedWall: false, attunedBell, reachedLockedExit, won: state.won };
}

export function undoMove(state: GameState): boolean {
  const prev = state.history.pop();
  if (!prev) {
    return false;
  }
  state.player = prev.player;
  state.attunedKeys = prev.attunedKeys;
  state.moves = prev.moves;
  state.won = false;
  return true;
}

export function resetStage(state: GameState): GameState {
  return createStageState(state.stage);
}

function castSingleRay(
  state: GameState,
  origin: GridPos,
  direction: Direction,
  bounced: boolean
): SonarRay {
  const delta = DIRECTION_DELTAS[direction];
  const path: GridPos[] = [{ ...origin }];
  let x = origin.x;
  let y = origin.y;
  let distance = 0;
  let target: SonarTarget = "wall";
  const exitOpen = isExitUnlocked(state);

  for (let step = 0; step < Math.max(state.width, state.height) + 1; step += 1) {
    const nx = x + delta.x;
    const ny = y + delta.y;
    const kind = tileAt(state.tiles, nx, ny);
    distance += 1;
    path.push({ x: nx, y: ny });
    if (kind === "wall") {
      target = "wall";
      x = nx;
      y = ny;
      break;
    }
    x = nx;
    y = ny;
    if (kind === "bell") {
      target = state.attunedKeys.includes(posKey({ x, y })) ? "bell-attuned" : "bell";
      break;
    }
    if (kind === "relay") {
      target = "relay";
      break;
    }
    if (kind === "exit") {
      target = exitOpen ? "exit-open" : "exit-locked";
      break;
    }
  }

  return { direction, origin: { ...origin }, end: { x, y }, distance, target, bounced, path };
}

function describeTarget(target: SonarTarget): string {
  switch (target) {
    case "bell":
      return "unattuned Bell";
    case "bell-attuned":
      return "attuned Bell";
    case "relay":
      return "Relay Cairn";
    case "exit-open":
      return "open Exit Shrine";
    case "exit-locked":
      return "sealed Exit Shrine";
    default:
      return "stone wall";
  }
}

export function triggerSonarPing(state: GameState): SonarPingResult {
  const rays: SonarRay[] = [];
  const revealed = new Set<string>(state.revealedKeys);
  const compassLines: Record<Direction, string> = {
    north: "",
    east: "",
    south: "",
    west: ""
  };

  for (const dir of DIRECTION_ORDER) {
    const primary = castSingleRay(state, state.player, dir, false);
    rays.push(primary);
    for (const pt of primary.path) {
      revealed.add(posKey(pt));
    }

    const openSteps = Math.max(0, primary.distance - 1);
    const baseDesc =
      primary.target === "wall" && openSteps === 0
        ? "wall adjacent"
        : primary.target === "wall"
          ? `open ${openSteps} then wall`
          : `${primary.distance} to ${describeTarget(primary.target)}`;

    if (primary.target === "relay") {
      const bounceNotes: string[] = [];
      for (const side of PERP_DIRECTIONS[dir]) {
        const bounce = castSingleRay(state, primary.end, side, true);
        rays.push(bounce);
        for (const pt of bounce.path) {
          revealed.add(posKey(pt));
        }
        if (bounce.target !== "wall" || bounce.distance > 1) {
          bounceNotes.push(
            `${DIRECTION_LABEL[side]} ${bounce.distance} ${describeTarget(bounce.target)}`
          );
        }
      }
      compassLines[dir] = bounceNotes.length
        ? `${baseDesc} (echo: ${bounceNotes.join(", ")})`
        : baseDesc;
    } else {
      compassLines[dir] = baseDesc;
    }
  }

  const summaryText = DIRECTION_ORDER.map(
    (dir) => `${DIRECTION_LABEL[dir]}: ${compassLines[dir]}`
  ).join("; ");
  const result: SonarPingResult = {
    rays,
    compassLines,
    summaryText: `${summaryText}.`,
    revealedKeys: Array.from(revealed)
  };
  state.revealedKeys = result.revealedKeys;
  state.lastPing = result;
  state.pings += 1;
  state.pingPulseId += 1;
  return result;
}
