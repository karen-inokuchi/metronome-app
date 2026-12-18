import assert from "node:assert/strict";
import test from "node:test";
import {
  BreadProcess,
  breadStage,
} from "../src/game/progression/BreadProcess.js";

const minute = 60_000;

test("a regular task kneads for half, proofs, then bakes for the final five minutes", () => {
  const process = new BreadProcess(20 * minute);

  assert.equal(process.kneadingDurationMs, 10 * minute);
  assert.equal(process.bakeStartMs, 15 * minute);
  assert.equal(process.bakingDurationMs, 5 * minute);
  assert.equal(process.getSnapshot(0).stage, breadStage.kneading);
  assert.equal(process.getSnapshot(10 * minute).stage, breadStage.fermenting);
  assert.equal(process.getSnapshot(15 * minute).stage, breadStage.baking);
});

test("a five-minute task starts baking at ninety percent", () => {
  const process = new BreadProcess(5 * minute);

  assert.equal(process.kneadingDurationMs, 2.5 * minute);
  assert.equal(process.bakeStartMs, 4.5 * minute);
  assert.equal(process.getSnapshot(4.5 * minute).stage, breadStage.baking);
});

test("a short task keeps kneading first when the five-minute bake window overlaps", () => {
  const process = new BreadProcess(8 * minute);

  assert.equal(process.kneadingDurationMs, 4 * minute);
  assert.equal(process.bakeStartMs, 4 * minute);
  assert.equal(process.fermentingDurationMs, 0);
  assert.equal(process.getSnapshot(4 * minute).stage, breadStage.baking);
});

test("baking progress completes at the target and remains in baking overtime", () => {
  const process = new BreadProcess(20 * minute);

  assert.equal(process.getSnapshot(20 * minute).progress, 1);
  assert.equal(process.getSnapshot(21 * minute).stageOverrunMs, minute);
  assert.equal(process.getSnapshot(21 * minute).stage, breadStage.baking);
});

test("one turning point holds kneading until the player completes it", () => {
  const process = new BreadProcess(20 * minute, [
    { activity: "こね終わり", durationMs: 10 * minute },
  ]);

  const dueSnapshot = process.getSnapshot(10 * minute);
  assert.equal(dueSnapshot.alarmDue, true);
  assert.equal(dueSnapshot.shouldPlayAlarm, true);
  assert.equal(process.getSnapshot(11 * minute).shouldPlayAlarm, false);
  assert.equal(process.getSnapshot(11 * minute).stage, breadStage.kneading);

  const record = process.completeTurningPoint(11 * minute);
  assert.equal(record.differenceMs, minute);
  assert.equal(process.getSnapshot(11 * minute).stage, breadStage.fermenting);
  assert.equal(process.getSnapshot(16 * minute).stage, breadStage.baking);
  assert.equal(process.getSnapshot(16 * minute).stageElapsedMs, 0);
});

test("two turning points end kneading and fermentation on user action", () => {
  const process = new BreadProcess(30 * minute, [
    { activity: "こね終わり", durationMs: 10 * minute },
    { activity: "発酵終了", durationMs: 12 * minute },
  ]);

  process.getSnapshot(12 * minute);
  process.completeTurningPoint(12 * minute);
  assert.equal(process.getSnapshot(23 * minute).stage, breadStage.fermenting);
  assert.equal(process.getSnapshot(24 * minute).alarmDue, true);
  process.completeTurningPoint(26 * minute);
  assert.equal(process.getSnapshot(26 * minute).stage, breadStage.baking);
  assert.equal(process.getSnapshot(26 * minute).stageElapsedMs, 0);

  const records = process.getStageRecords(26 * minute);
  assert.deepEqual(
    records.slice(0, 2).map((record) => record.differenceMs),
    [2 * minute, 2 * minute],
  );
});

test("bread process rejects invalid durations", () => {
  assert.throws(() => new BreadProcess(0), RangeError);
  assert.throws(() => new BreadProcess(1.5), RangeError);
  assert.throws(() => new BreadProcess(minute).getSnapshot(-1), RangeError);
  assert.throws(
    () =>
      new BreadProcess(minute, [
        { activity: "こね", durationMs: minute },
      ]),
    RangeError,
  );
});
