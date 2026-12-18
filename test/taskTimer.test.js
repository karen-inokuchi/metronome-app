import assert from "node:assert/strict";
import test from "node:test";
import { validateTaskSettings } from "../src/game/tasks/taskSettings.js";
import { TaskTimer } from "../src/game/time/TaskTimer.js";
import { formatClockTime } from "../src/ui/formatClockTime.js";
import {
  classifyTaskTime,
  taskTimeClass,
} from "../src/game/time/classifyTaskTime.js";

test("formats current local time as a zero-padded 24-hour clock", () => {
  assert.equal(formatClockTime(new Date(2026, 11, 18, 0, 5)), "00:05");
  assert.equal(formatClockTime(new Date(2026, 11, 18, 23, 59)), "23:59");
});

test("task settings require a name and a positive whole number of minutes", () => {
  assert.deepEqual(validateTaskSettings({ taskName: "  ", targetMinutes: "25" }), {
    ok: false,
    error: "タスク名を入力してください。",
  });
  assert.equal(
    validateTaskSettings({ taskName: "仕込み", targetMinutes: "1.5" }).ok,
    false,
  );
  assert.deepEqual(
    validateTaskSettings({ taskName: "  仕込み  ", targetMinutes: "25" }),
    {
      ok: true,
      value: {
        taskName: "仕込み",
        targetMinutes: 25,
        targetMs: 1_500_000,
        turningPoints: [],
      },
    },
  );
});

test("turning point intervals must be positive and leave time for baking", () => {
  const valid = validateTaskSettings({
    taskName: "仕込み",
    targetMinutes: "25",
    turningPoints: [
      { activity: "こね終わり", durationMinutes: "12" },
      { activity: "発酵終了", durationMinutes: "8" },
    ],
  });

  assert.equal(valid.ok, true);
  assert.deepEqual(valid.value.turningPoints, [
    {
      activity: "こね終わり",
      durationMinutes: 12,
      durationMs: 720_000,
    },
    {
      activity: "発酵終了",
      durationMinutes: 8,
      durationMs: 480_000,
    },
  ]);
  assert.equal(
    validateTaskSettings({
      taskName: "仕込み",
      targetMinutes: "25",
      turningPoints: [
        { activity: "こね終わり", durationMinutes: "15" },
        { activity: "発酵終了", durationMinutes: "10" },
      ],
    }).ok,
    false,
  );
});

test("task timer measures elapsed time using timestamps and excludes pauses", () => {
  let now = 1_000;
  const timer = new TaskTimer({ now: () => now });

  timer.start();
  now = 2_500;
  assert.equal(timer.getElapsedMs(), 1_500);

  timer.pause();
  now = 12_500;
  assert.equal(timer.getElapsedMs(), 1_500);

  timer.resume();
  now = 14_000;
  assert.equal(timer.getElapsedMs(), 3_000);
  assert.equal(timer.finish(), 3_000);
  assert.equal(timer.getElapsedMs(), 3_000);
});

test("finishing while paused freezes the time at the pause instant", () => {
  let now = 0;
  const timer = new TaskTimer({ now: () => now });

  timer.start();
  now = 2_000;
  timer.pause();
  now = 9_000;

  assert.equal(timer.finish(), 2_000);
  assert.equal(timer.state, "finished");
});

test("short-task success tolerance is ten percent and its boundaries are inclusive", () => {
  const targetMs = 5 * 60_000;
  const toleranceMs = 30_000;

  assert.equal(classifyTaskTime(0, targetMs).toleranceMs, toleranceMs);
  assert.equal(
    classifyTaskTime(targetMs - toleranceMs, targetMs).classification,
    taskTimeClass.onTime,
  );
  assert.equal(
    classifyTaskTime(targetMs + toleranceMs, targetMs).classification,
    taskTimeClass.onTime,
  );
  assert.equal(
    classifyTaskTime(targetMs - toleranceMs - 1, targetMs).classification,
    taskTimeClass.early,
  );
  assert.equal(
    classifyTaskTime(targetMs + toleranceMs + 1, targetMs).classification,
    taskTimeClass.late,
  );
});

test("long-task success tolerance is five minutes with no overlapping boundaries", () => {
  const targetMs = 20 * 60_000;
  const toleranceMs = 5 * 60_000;

  assert.equal(
    classifyTaskTime(targetMs - toleranceMs, targetMs).classification,
    taskTimeClass.onTime,
  );
  assert.equal(
    classifyTaskTime(targetMs + toleranceMs, targetMs).classification,
    taskTimeClass.onTime,
  );
  assert.equal(
    classifyTaskTime(targetMs + toleranceMs + 1, targetMs).classification,
    taskTimeClass.late,
  );
});
