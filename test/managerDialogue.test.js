import assert from "node:assert/strict";
import test from "node:test";
import { getManagerDialogue } from "../src/game/progression/getManagerDialogue.js";
import { taskTimeClass } from "../src/game/time/classifyTaskTime.js";

test("manager responds to early and late task completion", () => {
  assert.deepEqual(
    getManagerDialogue(taskTimeClass.early, { quality: "home" }),
    {
      mood: "gentle",
      text: "早めに店閉めるからもう上がっていいよ。",
    },
  );
  assert.equal(
    getManagerDialogue(taskTimeClass.late, { quality: "burnt" }).mood,
    "angry",
  );
});

test("manager dialogue reflects single and combined bread defects", () => {
  assert.equal(
    getManagerDialogue(taskTimeClass.onTime, { quality: "perfect" }).text,
    "いい感じに焼けたね！",
  );
  assert.equal(
    getManagerDialogue(taskTimeClass.onTime, { quality: "hard" }).text,
    "おしい！いい色だけど、ちょっと硬いね！",
  );
  assert.equal(
    getManagerDialogue(taskTimeClass.onTime, { quality: "dry" }).text,
    "形はいいけど、ちょっとパサパサだね！",
  );
  assert.equal(
    getManagerDialogue(taskTimeClass.onTime, { quality: "burnt" }).text,
    "ちょっと焼きすぎちゃったね……！",
  );
  assert.equal(
    getManagerDialogue(taskTimeClass.onTime, {
      quality: "hard-dry-burnt",
    }).text,
    "硬くてパサパサで、焦げちゃったね……！",
  );
});

test("unknown classifications and quality combinations are reported", () => {
  assert.throws(
    () => getManagerDialogue("unknown", { quality: "perfect" }),
    RangeError,
  );
  assert.throws(
    () => getManagerDialogue(taskTimeClass.onTime, { quality: "unknown" }),
    RangeError,
  );
});
