import { Graphics, Rectangle, Texture } from "pixi.js";
import { assetManifest, loadImageUrl } from "./assetManifest.js";

const maximumImageDimension = 2048;
const placeholderWidth = 600;
const placeholderHeight = 375;

export class AssetManager {
  constructor(renderer) {
    this.renderer = renderer;
    this.textures = new Map();
  }

  async load(assetKeys = Object.keys(assetManifest)) {
    for (const assetKey of assetKeys) {
      if (this.textures.has(assetKey)) {
        continue;
      }

      if (!Object.hasOwn(assetManifest, assetKey)) {
        throw new RangeError(`Unknown image asset: ${assetKey}`);
      }

      try {
        const url = await loadImageUrl(assetKey);
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Image request failed with status ${response.status}.`);
        }

        const image = await createImageBitmap(await response.blob(), {
          resizeQuality: "high",
          resizeWidth: maximumImageDimension,
        });
        this.textures.set(assetKey, Texture.from(image));
      } catch (error) {
        console.warn(
          `Using a placeholder for image asset "${assetKey}".`,
          error,
        );
        this.textures.set(assetKey, this.#createPlaceholderTexture(assetKey));
      }
    }
  }

  getTexture(assetKey) {
    const texture = this.textures.get(assetKey);
    if (!texture) {
      throw new Error(`Image asset "${assetKey}" has not been loaded.`);
    }

    return texture;
  }

  #createPlaceholderTexture(assetKey) {
    const placeholder = new Graphics();

    if (assetKey === "bakeryBackground") {
      placeholder.rect(0, 0, placeholderWidth, placeholderHeight).fill(0xe9d8b8);
      for (let y = 55; y < placeholderHeight; y += 68) {
        placeholder
          .moveTo(0, y)
          .lineTo(placeholderWidth, y)
          .stroke({ color: 0xcbb797, width: 3, alpha: 0.6 });
      }
    } else if (assetKey === "worker" || assetKey === "manager") {
      placeholder
        .roundRect(215, 72, 170, 45, 16)
        .fill(0xf7edd7)
        .stroke({ color: 0x594338, width: 6 });
      placeholder
        .circle(300, 190, 92)
        .fill(assetKey === "worker" ? 0xf0c66f : 0xc66a43)
        .stroke({ color: 0x594338, width: 6 });
      placeholder
        .roundRect(210, 282, 180, 90, 28)
        .fill(0x708d96)
        .stroke({ color: 0x594338, width: 6 });
    } else if (assetKey === "oven") {
      placeholder
        .roundRect(125, 45, 350, 290, 28)
        .fill(0x879ca0)
        .stroke({ color: 0x594338, width: 8 });
      placeholder
        .roundRect(170, 135, 260, 145, 22)
        .fill(0x493a33)
        .stroke({ color: 0xf2df91, width: 8 });
    } else if (assetKey === "incrementButton" || assetKey === "decrementButton") {
      placeholder
        .circle(300, 188, 155)
        .fill(0xe98270)
        .stroke({ color: 0xcf725f, width: 12 });
    } else if (assetKey === "addTurningPointButton") {
      placeholder.roundRect(15, 105, 570, 165, 82).fill(0x7db8df);
    } else if (assetKey === "startTaskButton") {
      placeholder.roundRect(15, 105, 570, 165, 82).fill(0xe98270);
    } else if (
      assetKey === "setupTitle" ||
      assetKey === "taskNameLabel" ||
      assetKey === "targetTimeLabel"
    ) {
      placeholder
        .roundRect(20, 120, 560, 135, 28)
        .fill(0xfff0bf)
        .stroke({ color: 0x514b47, width: 8 });
    } else {
      placeholder
        .ellipse(300, 222, 172, 112)
        .fill(assetKey === "burntBread" ? 0x493a33 : 0xe7a352)
        .stroke({ color: 0x594338, width: 7 });
    }

    const texture = this.renderer.generateTexture({
      target: placeholder,
      frame: new Rectangle(0, 0, placeholderWidth, placeholderHeight),
    });
    placeholder.destroy();
    return texture;
  }
}
