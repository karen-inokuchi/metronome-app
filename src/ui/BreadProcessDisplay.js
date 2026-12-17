import { Container, Graphics, Text } from "pixi.js";
import { breadStage } from "../game/progression/BreadProcess.js";

const stageLabels = Object.freeze({
  [breadStage.kneading]: "こねています",
  [breadStage.fermenting]: "発酵しています",
  [breadStage.baking]: "焼いています",
});

export class BreadProcessDisplay {
  constructor() {
    this.container = new Container();
    this.stageText = new Text({
      text: "",
      style: {
        fill: "#e2e8f0",
        fontFamily: "system-ui, sans-serif",
        fontSize: 15,
        fontWeight: "500",
      },
    });
    this.stageText.anchor.set(0.5);

    this.art = new Graphics();
    this.art.position.set(-198, 27);
    this.progressTrack = new Graphics()
      .roundRect(-168, 23, 300, 8, 4)
      .fill({ color: 0x334155 });
    this.progressFill = new Graphics();
    this.progressText = new Text({
      text: "0%",
      style: {
        fill: "#94a3b8",
        fontFamily: "system-ui, sans-serif",
        fontSize: 12,
      },
    });
    this.progressText.anchor.set(0.5);
    this.progressText.position.set(151, 27);

    this.container.addChild(
      this.stageText,
      this.art,
      this.progressTrack,
      this.progressFill,
      this.progressText,
    );
  }

  update(snapshot) {
    const progressPercent = Math.floor(snapshot.progress * 100);
    const animationFrame =
      snapshot.stage === breadStage.kneading
        ? Math.floor(snapshot.stageElapsedMs / 500)
        : 0;
    const displayKey = `${snapshot.stage}:${progressPercent}:${animationFrame}`;

    if (displayKey === this.lastDisplayKey) {
      return;
    }

    this.lastDisplayKey = displayKey;
    this.stageText.text = stageLabels[snapshot.stage];
    this.progressText.text = `${progressPercent}%`;
    this.progressFill
      .clear()
      .roundRect(-168, 23, 300 * snapshot.progress, 8, 4)
      .fill({
        color: snapshot.stage === breadStage.baking ? 0xf59e0b : 0x38bdf8,
      });
    this.#drawProcessArt(snapshot);
  }

  #drawProcessArt(snapshot) {
    const progress = snapshot.progress;
    const graphics = this.art;
    graphics.clear();

    if (snapshot.stage === breadStage.kneading) {
      const bounce = Math.floor(snapshot.stageElapsedMs / 500) % 2 === 0 ? 0 : 3;
      graphics
        .ellipse(0, 5 + bounce, 13, 8)
        .fill({ color: 0xf2c078 });
      graphics
        .moveTo(-20, -8 + bounce)
        .lineTo(-9, 0 + bounce)
        .stroke({ color: 0xf8fafc, width: 4, cap: "round" });
      graphics
        .moveTo(20, -8 + bounce)
        .lineTo(9, 0 + bounce)
        .stroke({ color: 0xf8fafc, width: 4, cap: "round" });
      return;
    }

    if (snapshot.stage === breadStage.fermenting) {
      graphics
        .ellipse(0, 3, 12 + progress * 5, 8 + progress * 6)
        .fill({ color: 0xf2c078 });
      graphics
        .ellipse(0, 3, 12 + progress * 5, 8 + progress * 6)
        .stroke({ color: 0xf8d49a, width: 2 });
      return;
    }

    graphics
      .roundRect(-18, -15, 36, 32, 5)
      .fill({ color: 0x334155 })
      .stroke({ color: 0x64748b, width: 2 });
    graphics
      .roundRect(-12, -9, 24, 21, 4)
      .fill({ color: 0x1e293b });
    graphics
      .ellipse(0, 3, 8 + progress * 2, 5 + progress * 2)
      .fill({ color: this.#bakedBreadColor(progress) });
  }

  #bakedBreadColor(progress) {
    const start = { red: 0xf2c078, green: 0xc07832, blue: 0x48 };
    const end = { red: 0x9c, green: 0x49, blue: 0x24 };
    const red = Math.round(start.red + (end.red - start.red) * progress);
    const green = Math.round(start.green + (end.green - start.green) * progress);
    const blue = Math.round(start.blue + (end.blue - start.blue) * progress);

    return (red << 16) | (green << 8) | blue;
  }
}
