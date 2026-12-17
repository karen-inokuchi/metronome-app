import { Container, Graphics, Text } from "pixi.js";
import { taskTimeClass } from "../game/time/classifyTaskTime.js";
import { createButton } from "../ui/createButton.js";
import { formatDuration } from "../ui/formatDuration.js";

const resultLabels = Object.freeze({
  [taskTimeClass.early]: {
    title: "目標より早く終了",
    message: "予定より早くタスクを終えました。",
    color: "#7dd3fc",
  },
  [taskTimeClass.onTime]: {
    title: "予定時間内に終了",
    message: "目標時間の範囲内でタスクを終えました。",
    color: "#86efac",
  },
  [taskTimeClass.late]: {
    title: "目標時間を超過",
    message: "タスクにかかった時間が目標を超えました。",
    color: "#fca5a5",
  },
});

export class TaskResultScene {
  constructor({ task, elapsedMs, result, onRestart }) {
    this.container = new Container();
    this.root = new Container();
    this.container.addChild(this.root);

    const card = new Graphics()
      .roundRect(-260, -230, 520, 460, 24)
      .fill({ color: 0x111f35 })
      .stroke({ color: 0x263850, width: 1 });
    const outcome = resultLabels[result.classification];
    const title = this.#createText(outcome.title, 26, outcome.color, "700");
    title.anchor.set(0.5);
    title.position.set(0, -154);

    const taskName = this.#createText(`「${task.taskName}」`, 19, "#f8fafc");
    taskName.anchor.set(0.5);
    taskName.position.set(0, -102);

    const message = this.#createText(outcome.message, 15, "#cbd5e1");
    message.anchor.set(0.5);
    message.position.set(0, -58);

    const elapsed = this.#createText(
      `実際の時間  ${formatDuration(elapsedMs)}`,
      17,
      "#e2e8f0",
    );
    elapsed.anchor.set(0.5);
    elapsed.position.set(0, 8);

    const target = this.#createText(
      `目標時間  ${task.targetMinutes} 分`,
      17,
      "#94a3b8",
    );
    target.anchor.set(0.5);
    target.position.set(0, 45);

    const differenceSign =
      result.differenceMs > 0 ? "+" : result.differenceMs < 0 ? "−" : "±";
    const difference = this.#createText(
      `目標との差  ${differenceSign}${formatDuration(Math.abs(result.differenceMs))}`,
      15,
      "#94a3b8",
    );
    difference.anchor.set(0.5);
    difference.position.set(0, 80);

    const restartButton = createButton({
      label: "別のタスクを設定",
      width: 220,
      height: 54,
      primary: true,
      onPress: onRestart,
    });
    restartButton.container.position.set(-110, 130);

    this.root.addChild(
      card,
      title,
      taskName,
      message,
      elapsed,
      target,
      difference,
      restartButton.container,
    );
    this.resize(window.innerWidth, window.innerHeight);
  }

  resize(width, height) {
    const scale = Math.min(1, (width - 32) / 520, (height - 32) / 460);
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
        fontFamily: "system-ui, sans-serif",
        fontSize,
        fontWeight,
      },
    });
  }
}
