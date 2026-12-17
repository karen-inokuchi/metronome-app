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

export class TaskResultScene {
  constructor({
    task,
    elapsedMs,
    result,
    breadOutcome,
    managerDialogue,
    onRestart,
  }) {
    this.container = new Container();
    this.root = new Container();
    this.container.addChild(this.root);

    const card = new Graphics();
    drawPaperPanel(card, {
      x: -260,
      y: -260,
      width: 520,
      height: 520,
      radius: 24,
    });
    const outcome = resultLabels[result.classification];
    const title = this.#createText(
      outcome.title,
      26,
      outcome.color,
      "700",
    );
    title.anchor.set(0.5);
    title.position.set(0, -218);

    const taskName = this.#createText(
      `「${task.taskName}」`,
      19,
      storybookPalette.ink,
    );
    taskName.anchor.set(0.5);
    taskName.position.set(0, -174);

    const message = this.#createText(
      managerDialogue.text,
      16,
      dialogueColors[managerDialogue.mood],
      "600",
    );
    message.anchor.set(0.5);
    message.position.set(0, -136);

    const illustration = new BreadOutcomeIllustration(breadOutcome);
    illustration.container.position.set(0, -42);
    const breadQuality = this.#createText(
      breadQualityLabel[breadOutcome.quality],
      17,
      breadOutcome.quality.includes("burnt")
        ? storybookPalette.terracotta
        : storybookPalette.orange,
      "600",
    );
    breadQuality.anchor.set(0.5);
    breadQuality.position.set(0, 31);

    const elapsed = this.#createText(
      `実際の時間  ${formatDuration(elapsedMs)}`,
      17,
      storybookPalette.ink,
    );
    elapsed.anchor.set(0.5);
    elapsed.position.set(0, 83);

    const target = this.#createText(
      `目標時間  ${task.targetMinutes} 分`,
      17,
      storybookPalette.softInk,
    );
    target.anchor.set(0.5);
    target.position.set(0, 119);

    const differenceSign =
      result.differenceMs > 0 ? "+" : result.differenceMs < 0 ? "−" : "±";
    const difference = this.#createText(
      `目標との差  ${differenceSign}${formatDuration(Math.abs(result.differenceMs))}`,
      15,
      storybookPalette.mutedInk,
    );
    difference.anchor.set(0.5);
    difference.position.set(0, 155);

    const restartButton = createButton({
      label: "別のタスクを設定",
      width: 220,
      height: 54,
      primary: true,
      onPress: onRestart,
    });
    restartButton.container.position.set(-110, 207);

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
    const scale = Math.min(1, (width - 32) / 520, (height - 32) / 520);
    this.root.scale.set(Math.max(0.5, scale));
    this.root.position.set(width / 2, height / 2);
  }

  destroy() {
    this.container.destroy({ children: true });
  }

  #createText(text, fontSize, fill, fontWeight = "400") {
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
