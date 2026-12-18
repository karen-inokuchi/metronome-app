import { Rectangle, Sprite, Texture } from "pixi.js";

const workerHeadFrame = Object.freeze({
  x: 0.3,
  y: 0.15,
  width: 0.4,
  height: 0.42,
});

export function createWorkerSprite(assetManager) {
  const sourceTexture = assetManager.getTexture("worker");
  const sourceFrame = sourceTexture.frame;
  const texture = new Texture({
    source: sourceTexture.source,
    frame: new Rectangle(
      sourceFrame.x + sourceFrame.width * workerHeadFrame.x,
      sourceFrame.y + sourceFrame.height * workerHeadFrame.y,
      sourceFrame.width * workerHeadFrame.width,
      sourceFrame.height * workerHeadFrame.height,
    ),
  });
  const sprite = new Sprite(texture);
  sprite.anchor.set(0.5);

  return { sprite, texture };
}
