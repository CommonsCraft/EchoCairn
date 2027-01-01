// @module: echocairn.core.storage
// @purpose: Defensive localStorage persistence for EchoCairn progress records and accessibility toggles.
// @depends-on: core/types
// @exports: STORAGE_KEY, defaultProgress, loadProgress, saveProgress, recordStageClear

import type { ProgressStore } from "./types";

export const STORAGE_KEY = "echocairn.progress.v1";

export function defaultProgress(): ProgressStore {
  return {
    records: {},
    soundEnabled: false,
    highContrast: false,
    echoOnly: false
  };
}

export function loadProgress(): ProgressStore {
  const fallback = defaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return fallback;
    }
    const obj = parsed as Record<string, unknown>;
    const rawRecords =
      obj["records"] && typeof obj["records"] === "object" && !Array.isArray(obj["records"])
        ? (obj["records"] as Record<string, unknown>)
        : {};
    const records: ProgressStore["records"] = {};
    for (const [key, val] of Object.entries(rawRecords)) {
      if (val && typeof val === "object" && !Array.isArray(val)) {
        const rec = val as Record<string, unknown>;
        const best = Number(rec["bestSteps"]);
        if (Number.isFinite(best) && best >= 0) {
          records[key] = {
            bestSteps: Math.floor(best),
            parEarned: Boolean(rec["parEarned"])
          };
        }
      }
    }
    return {
      records,
      soundEnabled: Boolean(obj["soundEnabled"]),
      highContrast: Boolean(obj["highContrast"]),
      echoOnly: Boolean(obj["echoOnly"])
    };
  } catch {
    return fallback;
  }
}

export function saveProgress(store: ProgressStore): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    return;
  }
}

export function recordStageClear(
  store: ProgressStore,
  stageId: string,
  steps: number,
  parSteps: number
): boolean {
  const earnedPar = steps <= parSteps;
  const existing = store.records[stageId];
  if (!existing) {
    store.records[stageId] = { bestSteps: steps, parEarned: earnedPar };
    saveProgress(store);
    return true;
  }
  const betterSteps = steps < existing.bestSteps;
  const gainedPar = earnedPar && !existing.parEarned;
  if (betterSteps || gainedPar) {
    store.records[stageId] = {
      bestSteps: betterSteps ? steps : existing.bestSteps,
      parEarned: existing.parEarned || earnedPar
    };
    saveProgress(store);
    return true;
  }
  return false;
}
