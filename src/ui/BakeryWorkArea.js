import { Container, Graphics, Sprite } from "pixi.js";
import { breadStage } from "../game/progression/BreadProcess.js";
import { storybookPalette } from "./storybookTheme.js";

const burntBreadOverrunRatio = 0.1;

export class BakeryWorkArea {
  constructor(assetManager) {
    this.container = new Container();
    this.background = this.#createSprite(assetManager, "bakeryBackground");
    this.workerBody = new Graphics();
    this.worker = this.#createSprite(assetManager, "worker");
    this.dough = this.#createSprite(assetManager, "dough");
    this.oven = this.#createSprite(assetManager, "oven");
    this.perfectBread = this.#createSprite(assetManager, "perfectBread");
    this.burntBread = this.#createSprite(assetManager, "burntBread");
    this.manager = this.#createSprite(assetManager, "manager");
    this.manager.visible = false;
    this.burntBread.visible = false;
    this.perfectBread.visible = false;
    this.oven.visible = false;

    this.container.addChild(
      this.background,
      this.workerBody,
      this.worker,
      this.dough,
      this.oven,
      this.perfectBread,
      this.burntBread,
      this.manager,
    );
    this.resize(window.innerWidth, window.innerHeight);
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.frameScale = Math.max(
      width / this.background.texture.width,
      height / this.background.texture.height,
    );

    this.background.scale.set(this.frameScale);
    this.background.position.set(width / 2, height / 2);
    this.worker.scale.set(this.frameScale * 0.54);
    this.worker.position.set(width / 2, height * 0.44);
    this.doughScaleX = width < 720 ? 0.82 : 1;
    this.dough.scale.set(
      this.frameScale * this.doughScaleX,
      this.frameScale * 0.5,
    );
    this.dough.position.set(width * 0.72, height * 0.49);
    this.oven.scale.set(this.frameScale * 0.68);
    this.oven.position.set(width / 2, height * 0.48);
    this.perfectBread.scale.set(this.frameScale * 0.55);
    this.perfectBread.position.set(width / 2, height * 0.58);
    this.burntBread.scale.set(this.frameScale * 0.55);
    this.burntBread.position.set(width / 2, height * 0.58);
    this.manager.scale.set(this.frameScale * 0.18);
    this.manager.position.set(width * 0.12, height * 0.2);
    this.workerBaseX = width / 2;
    this.workerBaseY = height * 0.44;
    this.workerBody.position.x = 0;
    this.#drawWorkerBody(width, height);
  }

  update(snapshot) {
    const isKneading = snapshot.stage === breadStage.kneading;
    const isFermenting = snapshot.stage === breadStage.fermenting;
    const isBaking = snapshot.stage === breadStage.baking;
    const isBurnt =
      isBaking &&
      snapshot.stageOverrunMs >
        snapshot.stageDurationMs * burntBreadOverrunRatio;

    this.worker.visible = isKneading || isFermenting;
    this.workerBody.visible = isKneading || isFermenting;
    this.dough.visible = isFermenting;
    this.oven.visible = isBaking;
    this.perfectBread.visible =
      isBaking && !isBurnt && snapshot.progress >= 0.6;
    this.burntBread.visible = isBurnt;

    const kneadingMotion = isKneading
      ? Math.sin(snapshot.stageElapsedMs / 260) * 2.5
      : 0;
    const workerX = isFermenting ? this.width * 0.27 : this.width / 2;
    this.worker.position.x = workerX;
    this.workerBody.position.x = workerX - this.workerBaseX;
    this.worker.position.y = this.workerBaseY + kneadingMotion;

    const risingScale = isFermenting
      ? 1 + Math.min(snapshot.progress, 1) * 0.45
      : 1;
    this.dough.scale.set(
      this.frameScale * this.doughScaleX * risingScale,
      this.frameScale * 0.5 * risingScale,
    );
  }

  showManager(show) {
    this.manager.visible = show;
  }

  destroy() {
    this.container.destroy({ children: true });
  }

  #createSprite(assetManager, assetKey) {
    const sprite = new Sprite(assetManager.getTexture(assetKey));
    sprite.anchor.set(0.5);
    return sprite;
  }

  #drawWorkerBody(width, height) {
    const centerX = width / 2;
    const bodyTop = height * 0.52;
    const bodyWidth = Math.min(width * 0.2, 190);
    const bodyHeight = Math.min(height * 0.19, 132);
    const graphics = this.workerBody;
    graphics
      .clear()
      .roundRect(
        centerX - bodyWidth / 2,
        bodyTop,
        bodyWidth,
        bodyHeight,
        bodyWidth * 0.22,
      )
      .fill({ color: storybookPalette.paperHighlight })
      .stroke({ color: storybookPalette.softInk, width: 2.4 });
    graphics
      .moveTo(centerX - bodyWidth * 0.36, bodyTop + bodyHeight * 0.26)
      .lineTo(centerX - bodyWidth * 0.76, bodyTop + bodyHeight * 0.72)
      .moveTo(centerX + bodyWidth * 0.36, bodyTop + bodyHeight * 0.26)
      .lineTo(centerX + bodyWidth * 0.76, bodyTop + bodyHeight * 0.72)
      .stroke({
        color: storybookPalette.paperHighlight,
        width: Math.max(19, width * 0.027),
        cap: "round",
      });
    graphics
      .moveTo(centerX - bodyWidth * 0.36, bodyTop + bodyHeight * 0.26)
      .lineTo(centerX - bodyWidth * 0.76, bodyTop + bodyHeight * 0.72)
      .moveTo(centerX + bodyWidth * 0.36, bodyTop + bodyHeight * 0.26)
      .lineTo(centerX + bodyWidth * 0.76, bodyTop + bodyHeight * 0.72)
      .stroke({
        color: storybookPalette.softInk,
        width: 1.8,
        alpha: 0.72,
        cap: "round",
      });
  }
}
