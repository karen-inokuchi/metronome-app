import { Container, Graphics, Text } from "pixi.js";
import { validateTaskSettings } from "../game/tasks/taskSettings.js";
import { createButton } from "../ui/createButton.js";
import { PixiTextInput } from "../ui/PixiTextInput.js";

export class TaskSetupScene {
  constructor({ onStart }) {
    this.container = new Container();
    this.root = new Container();
    this.container.addChild(this.root);

    this.card = new Graphics();
    this.title = new Text({
      text: "パン屋のタスクタイマー",
      style: {
        fill: "#f8fafc",
        fontFamily: "system-ui, sans-serif",
        fontSize: 27,
        fontWeight: "700",
      },
    });
    this.title.anchor.set(0.5);
    this.title.position.set(0, -235);

    this.subtitle = new Text({
      text: "今日の作業を決めて、時間を計ろう",
      style: {
        fill: "#94a3b8",
        fontFamily: "system-ui, sans-serif",
        fontSize: 15,
      },
    });
    this.subtitle.anchor.set(0.5);
    this.subtitle.position.set(0, -195);

    this.taskNameInput = new PixiTextInput({
      label: "タスク名",
      placeholder: "例：新商品の仕込み",
    });
    this.taskNameInput.container.position.set(-205, -145);
    this.taskNameInput.resize(410);

    this.targetInput = new PixiTextInput({
      label: "目標時間（分）",
      value: "25",
      inputMode: "numeric",
    });
    this.targetInput.container.position.set(-65, -38);
    this.targetInput.resize(130);

    this.decrementButton = createButton({
      label: "−",
      width: 48,
      height: 48,
      onPress: () => this.#changeTarget(-1),
    });
    this.decrementButton.container.position.set(-135, 0);

    this.incrementButton = createButton({
      label: "+",
      width: 48,
      height: 48,
      onPress: () => this.#changeTarget(1),
    });
    this.incrementButton.container.position.set(87, 0);

    this.errorText = new Text({
      text: "",
      style: {
        fill: "#fca5a5",
        fontFamily: "system-ui, sans-serif",
        fontSize: 14,
        align: "center",
        wordWrap: true,
        wordWrapWidth: 420,
      },
    });
    this.errorText.anchor.set(0.5);
    this.errorText.position.set(0, 78);

    this.startButton = createButton({
      label: "タスクを開始",
      width: 220,
      height: 56,
      primary: true,
      onPress: () => this.#startTask(onStart),
    });
    this.startButton.container.position.set(-110, 125);

    this.root.addChild(
      this.card,
      this.title,
      this.subtitle,
      this.taskNameInput.container,
      this.targetInput.container,
      this.decrementButton.container,
      this.incrementButton.container,
      this.errorText,
      this.startButton.container,
    );
    this.resize(window.innerWidth, window.innerHeight);
  }

  resize(width, height) {
    const scale = Math.min(1, (width - 32) / 520, (height - 32) / 560);
    this.root.scale.set(Math.max(0.5, scale));
    this.root.position.set(width / 2, height / 2);
    this.card
      .clear()
      .roundRect(-260, -280, 520, 560, 24)
      .fill({ color: 0x111f35 })
      .stroke({ color: 0x263850, width: 1 });
  }

  destroy() {
    this.taskNameInput.destroy();
    this.targetInput.destroy();
    this.container.destroy({ children: true });
  }

  #changeTarget(amount) {
    const current = Number.parseInt(this.targetInput.value, 10);
    const next = Math.max(1, (Number.isSafeInteger(current) ? current : 1) + amount);
    this.targetInput.setValue(String(next));
    this.errorText.text = "";
  }

  #startTask(onStart) {
    const result = validateTaskSettings({
      taskName: this.taskNameInput.value,
      targetMinutes: this.targetInput.value,
    });

    if (!result.ok) {
      this.errorText.text = result.error;
      return;
    }

    this.errorText.text = "";
    onStart(result.value);
  }
}
