// @module: echocairn.tests.mazeAndSolver
// @purpose: Verifies all 16 stages satisfy parSteps >= optimalSteps, sonar bounces, movement, and Daily Shrine solvability.
// @depends-on: vitest, src/features/engine/maze, src/features/engine/solver, src/features/levels/catalogDeep, src/features/game/boardSvg
// @exports: none

import { describe, expect, it } from "vitest";
import {
  createStageState,
  isExitUnlocked,
  resetStage,
  stepPlayer,
  triggerSonarPing,
  undoMove
} from "../src/features/engine/maze";
import { generateDailyShrine, solveStage } from "../src/features/engine/solver";
import { renderBoardSvg } from "../src/features/game/boardSvg";
import { ALL_STAGES } from "../src/features/levels/catalogDeep";

describe("EchoCairn stage catalog and BFS invariant", () => {
  it("contains 16 unique handcrafted stages that are all solvable with parSteps >= optimalSteps", () => {
    expect(ALL_STAGES).toHaveLength(16);
    const ids = new Set<string>();
    for (const stage of ALL_STAGES) {
      expect(ids.has(stage.id)).toBe(false);
      ids.add(stage.id);
      const optimal = solveStage(stage);
      expect(optimal, `${stage.id} must be solvable`).not.toBeNull();
      expect(
        stage.parSteps,
        `${stage.id} parSteps (${stage.parSteps}) must be >= optimal (${optimal})`
      ).toBeGreaterThanOrEqual(optimal!);
    }
  });

  it("generates deterministic solvable Daily Shrines across 10 dates", () => {
    const dates = [
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
      "2027-01-15",
      "2027-01-31",
      "2027-02-01",
      "2027-02-14",
      "2027-03-01",
      "2027-06-21",
      "2027-12-31"
    ];
    for (const dateKey of dates) {
      const a = generateDailyShrine(dateKey);
      const b = generateDailyShrine(dateKey);
      expect(a.rows).toEqual(b.rows);
      const opt = solveStage(a);
      expect(opt, `daily ${dateKey} must be solvable`).not.toBeNull();
      expect(a.parSteps).toBeGreaterThanOrEqual(opt!);
    }
  });
});

describe("EchoCairn gameplay engine and sonar raycaster", () => {
  it("emits 4-direction rays, verbal compass summaries, and Relay Cairn 90-degree bounces", () => {
    const relayStage = ALL_STAGES.find((s) => s.id === "ch3-09-first-relay")!;
    const state = createStageState(relayStage);
    const ping = triggerSonarPing(state);
    expect(ping.rays.some((r) => r.target === "relay" && !r.bounced)).toBe(true);
    expect(ping.rays.some((r) => r.bounced)).toBe(true);
    expect(ping.compassLines.east).toContain("Relay Cairn");
    expect(ping.summaryText).toContain("North:");
    expect(state.pings).toBe(1);
  });

  it("attunes bells, unlocks exit, supports undo and reset, and toggles Echo-Only SVG veil", () => {
    const stage1 = ALL_STAGES[0]!;
    const state = createStageState(stage1);
    expect(isExitUnlocked(state)).toBe(false);

    expect(stepPlayer(state, "north").bumpedWall).toBe(true);
    expect(state.moves).toBe(0);

    stepPlayer(state, "east");
    const bellStep = stepPlayer(state, "east");
    expect(bellStep.attunedBell).toBe(true);
    expect(isExitUnlocked(state)).toBe(true);

    expect(undoMove(state)).toBe(true);
    expect(isExitUnlocked(state)).toBe(false);

    stepPlayer(state, "east");
    stepPlayer(state, "south");
    const winStep = stepPlayer(state, "south");
    expect(winStep.won).toBe(true);

    const veiledSvg = renderBoardSvg(createStageState(stage1), true, true);
    expect(veiledSvg).toContain('role="img"');
    const reset = resetStage(state);
    expect(reset.moves).toBe(0);
    expect(reset.won).toBe(false);
  });
});
