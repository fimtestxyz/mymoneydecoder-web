/**
 * Freedom Score tests (PRD §4H): each component against its
 * documented threshold table, the 40/25/20/15 weights, and the
 * educational-indicator label.
 *
 * Every expected value is computed BY HAND from the anchor tables
 * in score.ts / METHODOLOGY.md §10.
 */
import { describe, expect, it } from "vitest";
import {
  fiProgressScore,
  passiveCoverageScore,
  resilienceScore,
  trajectoryScore,
  scoreBlueprint,
  scoreFromAnchors,
  BLUEPRINT_SCORE_LABEL,
} from "./score";

describe("scoreFromAnchors (linear interpolation between breakpoints)", () => {
  it("interpolates linearly and clamps outside the table", () => {
    const anchors = [
      [0, 0],
      [0.5, 50],
      [1, 100],
    ] as const;
    expect(scoreFromAnchors(0.25, anchors)).toBe(25);
    expect(scoreFromAnchors(0.75, anchors)).toBe(75);
    expect(scoreFromAnchors(-1, anchors)).toBe(0);
    expect(scoreFromAnchors(2, anchors)).toBe(100);
  });
});

describe("FI progress component (40%)", () => {
  // Anchors: 0->0, 0.25->25, 0.5->50, 0.75->75, 1->100.
  it("scores the progress ratio as a percentage, capped at 100", () => {
    expect(fiProgressScore(0)).toBe(0);
    expect(fiProgressScore(0.5)).toBe(50);
    expect(fiProgressScore(1)).toBe(100);
    expect(fiProgressScore(2)).toBe(100);
    expect(fiProgressScore(0.125)).toBe(12.5);
  });
});

describe("passive coverage component (25%)", () => {
  // Anchors: 0->0, 0.25->25, 0.5->50, 0.75->75, 1->100.
  it("scores reliable coverage the same way", () => {
    expect(passiveCoverageScore(0)).toBe(0);
    expect(passiveCoverageScore(0.25)).toBe(25);
    expect(passiveCoverageScore(0.6)).toBe(60);
    expect(passiveCoverageScore(1.5)).toBe(100);
  });
});

describe("resilience component (20%)", () => {
  // Anchors: 0 months->0, 3->25, 6->50, 9->75, 12->100.
  it("scores emergency months on the 3/6/9/12-month table", () => {
    expect(resilienceScore(0)).toBe(0);
    expect(resilienceScore(3)).toBe(25);
    expect(resilienceScore(6)).toBe(50);
    expect(resilienceScore(9)).toBe(75);
    expect(resilienceScore(12)).toBe(100);
    expect(resilienceScore(18)).toBe(100);
    // 4.5 months is halfway between the 3- and 6-month anchors:
    // 25 + (1.5/3) x 25 = 37.5.
    expect(resilienceScore(4.5)).toBe(37.5);
    expect(resilienceScore(null)).toBe(0);
  });
});

describe("trajectory component (15%)", () => {
  // Working: target month 240, horizon 600, so the runway is 360
  // months. Freedom at 240 (on target) -> 100. Freedom at 420
  // (180 months late, half the runway) -> 50. Freedom at 600 ->
  // 0. Not reached -> 0.
  it("scores on-time freedom 100, halfway late 50, not reached 0", () => {
    const base = { targetMonthOffset: 240, horizonMonths: 600 };
    expect(trajectoryScore({ ...base, freedomMonthsFromAsOf: 240 })).toBe(100);
    expect(trajectoryScore({ ...base, freedomMonthsFromAsOf: 200 })).toBe(100);
    expect(trajectoryScore({ ...base, freedomMonthsFromAsOf: 420 })).toBe(50);
    expect(trajectoryScore({ ...base, freedomMonthsFromAsOf: 600 })).toBe(0);
    expect(trajectoryScore({ ...base, freedomMonthsFromAsOf: null })).toBe(0);
  });
});

describe("scoreBlueprint total and weights", () => {
  // Working: FI progress 0.5 -> 50; coverage 0.4 -> 40; resilience
  // 6 months -> 50; trajectory on target -> 100.
  // Total = 50x0.4 + 40x0.25 + 50x0.2 + 100x0.15
  //       = 20 + 10 + 10 + 15 = 55.
  it("weights the components 40/25/20/15", () => {
    const score = scoreBlueprint({
      fiProgress: 0.5,
      passiveCoverage: 0.4,
      emergencyMonths: 6,
      freedomMonthsFromAsOf: 240,
      targetMonthOffset: 240,
      horizonMonths: 600,
    });
    expect(score.components).toEqual([
      { id: "fi-progress", label: "FI Progress", weight: 0.4, score: 50 },
      { id: "passive-coverage", label: "Passive Income Coverage", weight: 0.25, score: 40 },
      { id: "resilience", label: "Financial Resilience", weight: 0.2, score: 50 },
      { id: "trajectory", label: "Financial Trajectory", weight: 0.15, score: 100 },
    ]);
    expect(score.total).toBe(55);
    expect(score.weakest.id).toBe("passive-coverage");
    expect(score.label).toBe(BLUEPRINT_SCORE_LABEL);
    expect(score.label).toContain("Educational MyMoneyDecoder indicator");
  });

  // Working: all components 0 => total 0; all components 100 =>
  // total 100. (Progress 1 -> 100, coverage 1 -> 100, 12 months ->
  // 100, on-target freedom -> 100.)
  it("spans the full 0-100 range", () => {
    const zero = scoreBlueprint({
      fiProgress: 0,
      passiveCoverage: 0,
      emergencyMonths: 0,
      freedomMonthsFromAsOf: null,
      targetMonthOffset: 240,
      horizonMonths: 600,
    });
    expect(zero.total).toBe(0);
    const full = scoreBlueprint({
      fiProgress: 1,
      passiveCoverage: 1,
      emergencyMonths: 12,
      freedomMonthsFromAsOf: 240,
      targetMonthOffset: 240,
      horizonMonths: 600,
    });
    expect(full.total).toBe(100);
  });
});
