// @module: echocairn.core.types
// @purpose: Core domain types for shrine tiles, stages, sonar rays, compass summaries, and player progress.
// @depends-on: none
// @exports: Direction, TileKind, GridPos, StageBlueprint, SonarTarget, SonarRay, SonarPingResult, GameState, StageRecord, ProgressStore, DIRECTION_ORDER, DIRECTION_LABEL, DIRECTION_DELTAS

export type Direction = "north" | "east" | "south" | "west";
export type TileKind = "floor" | "wall" | "start" | "bell" | "relay" | "exit";
export type SonarTarget = "wall" | "bell" | "bell-attuned" | "relay" | "exit-locked" | "exit-open";

export interface GridPos {
  x: number;
  y: number;
}

export interface StageBlueprint {
  id: string;
  index: number;
  chapter: string;
  title: string;
  hint: string;
  rows: string[];
  parSteps: number;
  optimalSteps?: number;
}

export interface SonarRay {
  direction: Direction;
  origin: GridPos;
  end: GridPos;
  distance: number;
  target: SonarTarget;
  bounced: boolean;
  path: GridPos[];
}

export interface SonarPingResult {
  rays: SonarRay[];
  compassLines: Record<Direction, string>;
  summaryText: string;
  revealedKeys: string[];
}

export interface GameState {
  stage: StageBlueprint;
  width: number;
  height: number;
  tiles: TileKind[][];
  player: GridPos;
  start: GridPos;
  exitPos: GridPos;
  bells: GridPos[];
  attunedKeys: string[];
  moves: number;
  pings: number;
  won: boolean;
  history: Array<{ player: GridPos; attunedKeys: string[]; moves: number }>;
  revealedKeys: string[];
  lastPing: SonarPingResult | null;
  pingPulseId: number;
}

export interface StageRecord {
  bestSteps: number;
  parEarned: boolean;
}

export interface ProgressStore {
  records: Record<string, StageRecord>;
  soundEnabled: boolean;
  highContrast: boolean;
  echoOnly: boolean;
}

export const DIRECTION_ORDER: Direction[] = ["north", "east", "south", "west"];

export const DIRECTION_LABEL: Record<Direction, string> = {
  north: "North",
  east: "East",
  south: "South",
  west: "West"
};

export const DIRECTION_DELTAS: Record<Direction, GridPos> = {
  north: { x: 0, y: -1 },
  east: { x: 1, y: 0 },
  south: { x: 0, y: 1 },
  west: { x: -1, y: 0 }
};

export function posKey(pos: GridPos): string {
  return `${pos.x},${pos.y}`;
}
