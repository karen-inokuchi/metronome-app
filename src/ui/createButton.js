import { Container, Graphics, Rectangle, Text } from "pixi.js";
import {
  drawStorybookControl,
  storybookFontFamily,
  storybookPalette,
} from "./storybookTheme.js";

export function createButton({
  label,
  width,
  height,
  onPress,
  primary = false,
  outlined = false,
}) {
  const container = new Container();
  const background = new Graphics();
  let buttonWidth = width;
  let buttonHeight = height;
  const text = new Text({
    text: label,
    style: {
      fill: outlined ? storybookPalette.softInk : storybookPalette.paperHighlight,
      fontFamily: storybookFontFamily,
      fontSize: primary ? 18 : 19,
      fontWeight: primary ? "700" : "600",
    },
  });

  const drawBackground = (hovered = false) => {
    drawStorybookControl(background, {
      x: 0,
      y: 0,
      width: buttonWidth,
      height: buttonHeight,
      primary,
      outlined,
      hovered,
    });
  };

  drawBackground();
  text.anchor.set(0.5);
  text.position.set(buttonWidth / 2, buttonHeight / 2);
  container.addChild(background, text);
  container.eventMode = "static";
  container.cursor = "pointer";
  container.hitArea = new Rectangle(0, 0, buttonWidth, buttonHeight);
  container.on("pointerover", () => drawBackground(true));
  container.on("pointerout", () => drawBackground());
  container.on("pointertap", onPress);

  return {
    container,
    text,
    resize(nextWidth, nextHeight) {
      buttonWidth = nextWidth;
      buttonHeight = nextHeight;
      container.hitArea = new Rectangle(0, 0, buttonWidth, buttonHeight);
      text.position.set(buttonWidth / 2, buttonHeight / 2);
      drawBackground();
    },
  };
}
