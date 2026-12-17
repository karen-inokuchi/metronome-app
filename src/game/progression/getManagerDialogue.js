import { taskTimeClass } from "../time/classifyTaskTime.js";

const qualityDialogue = Object.freeze({
  perfect: "いい感じに焼けたね！",
  hard: "おしい！いい色だけど、ちょっと硬いね！",
  dry: "形はいいけど、ちょっとパサパサだね！",
  burnt: "ちょっと焼きすぎちゃったね……！",
  "hard-dry": "ちょっと硬くて、パサパサになっちゃったね。",
  "hard-burnt": "硬くて、焼きすぎちゃったね……！",
  "dry-burnt": "パサパサなうえに、焼きすぎちゃったね……！",
  "hard-dry-burnt": "硬くてパサパサで、焦げちゃったね……！",
});

export function getManagerDialogue(classification, breadOutcome) {
  if (classification === taskTimeClass.early) {
    return {
      mood: "gentle",
      text: "早めに店閉めるからもう上がっていいよ。",
    };
  }

  if (classification === taskTimeClass.late) {
    return {
      mood: "angry",
      text: "遅くまで何してるんだ！パンまで焦がしちゃったじゃないか！",
    };
  }

  if (classification !== taskTimeClass.onTime) {
    throw new RangeError(`Unknown task time classification: ${classification}`);
  }

  const text = qualityDialogue[breadOutcome?.quality];
  if (!text) {
    throw new RangeError(
      `No manager dialogue for bread quality: ${breadOutcome?.quality}`,
    );
  }

  return {
    mood: breadOutcome.quality === "perfect" ? "happy" : "concerned",
    text,
  };
}
