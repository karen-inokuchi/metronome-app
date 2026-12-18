import { breadStage } from "./BreadProcess.js";

const qualityOverrunRatio = 0.1;

const stageDefects = Object.freeze({
  [breadStage.kneading]: "hard",
  [breadStage.fermenting]: "dry",
  [breadStage.baking]: "burnt",
});

const defectOrder = Object.freeze(["hard", "dry", "burnt"]);

export const breadQualityLabel = Object.freeze({
  perfect: "きれいに焼けたパン",
  hard: "硬いパン",
  dry: "パサパサのパン",
  burnt: "焦げたパン",
  "hard-dry": "硬くてパサパサのパン",
  "hard-burnt": "硬くて焦げたパン",
  "dry-burnt": "パサパサで焦げたパン",
  "hard-dry-burnt": "硬くてパサパサで焦げたパン",
  home: "おうちでひと休み",
});

export function judgeBreadQuality(stageRecords) {
  if (!Array.isArray(stageRecords)) {
    throw new TypeError("Bread quality requires stage records.");
  }

  const overrunDefects = new Set();
  for (const record of stageRecords) {
    const defect = stageDefects[record?.stage];
    if (!defect) {
      throw new RangeError(`Unknown bread stage: ${record?.stage}`);
    }

    if (
      !Number.isFinite(record.actualDurationMs) ||
      record.actualDurationMs < 0 ||
      !Number.isFinite(record.plannedDurationMs) ||
      record.plannedDurationMs < 0
    ) {
      throw new RangeError("Bread stage records must contain valid durations.");
    }

    const overrunMs = record.actualDurationMs - record.plannedDurationMs;
    if (overrunMs > record.plannedDurationMs * qualityOverrunRatio) {
      overrunDefects.add(defect);
    }
  }

  const defects = defectOrder.filter((defect) => overrunDefects.has(defect));
  return {
    quality: defects.length > 0 ? defects.join("-") : "perfect",
    defects,
  };
}
