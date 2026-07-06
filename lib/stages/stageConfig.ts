// Static, DISPLAY-ONLY mirror of the backend's MondShield.Domain.Stages.StageCatalog.
// This is allowed under CLAUDE.md's rule ("the frontend renders server-provided values; it
// does NOT recompute money or stage logic") because these are fixed configuration constants,
// not a computation — the same way the backend itself treats them as a lookup table, not
// derived math. Keep this in lockstep with the backend catalog if the broker ever changes a
// stage's rate; there is no API endpoint that returns this table today.

import type { StageLevel } from "@/lib/api/domainTypes";

export interface StageConfig {
  level: StageLevel;
  name: string;
  subtitle: string;
  coveragePercent: number;
  brokerSharePercent: number;
  levelUpRequirement: string;
}

// Mirrors MondShield.Domain.Money.MoneyConstants.LifetimeCompensationCap.
export const LIFETIME_COMPENSATION_CAP = 5_000;

export const STAGE_ORDER: StageLevel[] = [
  "Revival",
  "Rebuild",
  "Stage1",
  "Stage2",
  "Stage3",
  "Vip",
];

export const STAGE_CONFIG: Record<StageLevel, StageConfig> = {
  Revival: {
    level: "Revival",
    name: "Revival",
    subtitle: "Last chance",
    coveragePercent: 20,
    brokerSharePercent: 10,
    levelUpRequirement: "15% profit in 30 days",
  },
  Rebuild: {
    level: "Rebuild",
    name: "Rebuild",
    subtitle: "Recovery",
    coveragePercent: 30,
    brokerSharePercent: 20,
    levelUpRequirement: "15% profit in 30 days",
  },
  Stage1: {
    level: "Stage1",
    name: "Stage 1",
    subtitle: "Start",
    coveragePercent: 50,
    brokerSharePercent: 30,
    levelUpRequirement: "10% profit in 30 days",
  },
  Stage2: {
    level: "Stage2",
    name: "Stage 2",
    subtitle: "",
    coveragePercent: 55,
    brokerSharePercent: 25,
    levelUpRequirement: "10% profit in 30 days",
  },
  Stage3: {
    level: "Stage3",
    name: "Stage 3",
    subtitle: "",
    coveragePercent: 60,
    brokerSharePercent: 20,
    levelUpRequirement: "10% profit in 30 days",
  },
  Vip: {
    level: "Vip",
    name: "VIP",
    subtitle: "Golden Peak",
    coveragePercent: 30,
    brokerSharePercent: 0,
    levelUpRequirement: "Top tier",
  },
};

export function stageIndex(level: StageLevel): number {
  return STAGE_ORDER.indexOf(level);
}

/** Mirrors the backend's down-transition rule (CLAUDE.md "Down transitions"): a compensation
 * payout from Stage1/2/3/VIP drops to Rebuild, from Rebuild drops to Revival, and from Revival
 * exits the program entirely. Display-only — the backend applies the actual transition. */
export function downTransitionTarget(level: StageLevel): StageLevel | "Exit" {
  if (level === "Revival") return "Exit";
  if (level === "Rebuild") return "Revival";
  return "Rebuild";
}
