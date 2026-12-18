import assert from "node:assert/strict";
import test from "node:test";
import { breadStage } from "../src/game/progression/BreadProcess.js";
import { judgeBreadQuality } from "../src/game/progression/judgeBreadQuality.js";
import { resolveBreadOutcome } from "../src/game/progression/resolveBreadOutcome.js";
import { taskTimeClass } from "../src/game/time/classifyTaskTime.js";

function stageRecord(stage, plannedDurationMs, overrunMs) {
  return {
    stage,
    plannedDurationMs,
    actualDurationMs: plannedDurationMs + overrunMs,
  };
}

test("stage quality only changes when overrun exceeds ten percent", () => {
  assert.equal(
    judgeBreadQuality([
      stageRecord(breadStage.kneading, 10_000, 1_000),
    ]).quality,
    "perfect",
  );
  assert.equal(
    judgeBreadQuality([
      stageRecord(breadStage.kneading, 10_000, 1_001),
    ]).quality,
    "hard",
  );
});

test("each overdue process maps to its own bread defect", () => {
  assert.equal(
    judgeBreadQuality([
      stageRecord(breadStage.fermenting, 10_000, 1_001),
    ]).quality,
    "dry",
  );
  assert.equal(
    judgeBreadQuality([
      stageRecord(breadStage.baking, 10_000, 1_001),
    ]).quality,
    "burnt",
  );
});

test("multiple overdue stages combine their defects", () => {
  assert.deepEqual(
    judgeBreadQuality([
      stageRecord(breadStage.kneading, 10_000, 1_001),
      stageRecord(breadStage.fermenting, 10_000, 1_001),
      stageRecord(breadStage.baking, 10_000, 1_001),
    ]),
    {
      quality: "hard-dry-burnt",
      defects: ["hard", "dry", "burnt"],
    },
  );
});

test("overall early and late outcomes override process quality", () => {
  const quality = judgeBreadQuality([
    stageRecord(breadStage.kneading, 10_000, 1_001),
  ]);

  assert.deepEqual(resolveBreadOutcome(taskTimeClass.early, quality), {
    type: "home",
    quality: "home",
    defects: [],
  });
  assert.deepEqual(resolveBreadOutcome(taskTimeClass.late, quality), {
    type: "bread",
    quality: "burnt",
    defects: ["hard", "burnt"],
  });
});
