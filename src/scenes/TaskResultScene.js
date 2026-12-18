import { Container, Graphics, Text } from "pixi.js";
import { taskTimeClass } from "../game/time/classifyTaskTime.js";
import { breadQualityLabel } from "../game/progression/judgeBreadQuality.js";
import { createButton } from "../ui/createButton.js";
import { BreadOutcomeIllustration } from "../ui/BreadOutcomeIllustration.js";
import { formatDuration } from "../ui/formatDuration.js";
import {
  drawPaperPanel,
  storybookFontFamily,
  storybookPalette,
} from "../ui/storybookTheme.js";

const resultLabels = Object.freeze({
  [taskTimeClass.early]: {
    title: "目標より早く終了",
    color: storybookPalette.dustyBlue,
  },
  [taskTimeClass.onTime]: {
    title: "予定時間内に終了",
    color: storybookPalette.green,
  },
  [taskTimeClass.late]: {
    title: "目標時間を超過",
    color: storybookPalette.terracotta,
  },
});

const dialogueColors = Object.freeze({
  gentle: storybookPalette.dustyBlue,
  happy: storybookPalette.green,
  concerned: storybookPalette.orange,
  angry: storybookPalette.terracotta,
});

const resultCardWidth = 560;
const resultCardHeight = 640;

export class TaskResultScene {
  constructor({
    task,
    elapsedMs,
    result,
    breadOutcome,
    managerDialogue,
    assetManager,
    onRestart,
  }) {
    this.container = new Container();
    this.root = new Container();
    this.container.addChild(this.root);

    const card = new Graphics();
    drawPaperPanel(card, {
      x: -resultCardWidth / 2,
      y: -resultCardHeight / 2,
      width: resultCardWidth,
      height: resultCardHeight,
      radius: 24,
    });
    const outcome = resultLabels[result.classification];
    const title = this.#createText(
      outcome.title,
      24,
      outcome.color,
      "700",
    );
    title.anchor.set(0.5);
    title.position.set(0, -282);

    const taskName = this.#createText(
      `「${task.taskName}」`,
      18,
      storybookPalette.ink,
      "700",
    );
    taskName.anchor.set(0.5);
    taskName.position.set(0, -244);

    const message = this.#createText(
      managerDialogue.text,
      15,
      dialogueColors[managerDialogue.mood],
      "700",
    );
    message.style.wordWrap = true;
    message.style.wordWrapWidth = resultCardWidth - 64;
    message.style.align = "center";
    message.anchor.set(0.5);
    message.position.set(0, -207);

    const illustration = new BreadOutcomeIllustration(
      breadOutcome,
      assetManager,
    );
    illustration.container.position.set(0, -66);
    const breadQuality = this.#createText(
      breadQualityLabel[breadOutcome.quality],
      17,
      breadOutcome.quality.includes("burnt")
        ? storybookPalette.terracotta
        : storybookPalette.orange,
      "700",
    );
    breadQuality.anchor.set(0.5);
    breadQuality.position.set(0, 38);

    const elapsed = this.#createText(
      `実際の時間  ${formatDuration(elapsedMs)}`,
      18,
      storybookPalette.ink,
      "700",
    );
    elapsed.anchor.set(0.5);
    elapsed.position.set(0, 88);

    const target = this.#createText(
      `目標時間  ${task.targetMinutes} 分`,
      18,
      storybookPalette.softInk,
      "700",
    );
    target.anchor.set(0.5);
    target.position.set(0, 126);

    const differenceSign =
      result.differenceMs > 0 ? "+" : result.differenceMs < 0 ? "−" : "±";
    const difference = this.#createText(
      `目標との差  ${differenceSign}${formatDuration(Math.abs(result.differenceMs))}`,
      16,
      storybookPalette.mutedInk,
      "700",
    );
    difference.anchor.set(0.5);
    difference.position.set(0, 164);

    const restartButton = createButton({
      label: "別のタスクを設定",
      width: 240,
      height: 56,
      primary: true,
      onPress: onRestart,
    });
    restartButton.container.position.set(-120, 228);

    this.root.addChild(
      card,
      title,
      taskName,
      message,
      illustration.container,
      breadQuality,
      elapsed,
      target,
      difference,
      restartButton.container,
    );
    this.resize(window.innerWidth, window.innerHeight);
  }

  resize(width, height) {
    const scale = Math.min(
      1,
      (width - 32) / resultCardWidth,
      (height - 32) / resultCardHeight,
    );
    this.root.scale.set(Math.max(0.5, scale));
    this.root.position.set(width / 2, height / 2);
  }

  destroy() {
    this.container.destroy({ children: true });
  }

  #createText(text, fontSize, fill, fontWeight = "700") {
    return new Text({
      text,
      style: {
        fill,
        fontFamily: storybookFontFamily,
        fontSize,
        fontWeight,
      },
    });
  }
}
