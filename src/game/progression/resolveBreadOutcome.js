import { taskTimeClass } from "../time/classifyTaskTime.js";

export const breadOutcomeType = Object.freeze({
  home: "home",
  bread: "bread",
});

export function resolveBreadOutcome(classification, qualityResult) {
  if (classification === taskTimeClass.early) {
    return {
      type: breadOutcomeType.home,
      quality: "home",
      defects: [],
    };
  }

  if (classification === taskTimeClass.late) {
    return {
      type: breadOutcomeType.bread,
      quality: "burnt",
      defects: [...new Set([...qualityResult.defects, "burnt"])],
    };
  }

  if (classification === taskTimeClass.onTime) {
    return {
      type: breadOutcomeType.bread,
      ...qualityResult,
    };
  }

  throw new RangeError(`Unknown task time classification: ${classification}`);
}
