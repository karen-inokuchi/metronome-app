import { Container, Graphics, Rectangle, Text } from "pixi.js";
import {
  drawPaperField,
  storybookFontFamily,
  storybookPalette,
} from "./storybookTheme.js";

export class PixiTextInput {
  #input;
  #valueText;
  #placeholder;
  #focused = false;
  #onInput;
  #width = 320;
  #appearance;

  constructor({
    label,
    value = "",
    placeholder = "",
    inputMode = "text",
    appearance = "storybook",
  }) {
    this.container = new Container();
    this.#placeholder = placeholder;
    this.#appearance = appearance;

    const labelText = new Text({
      text: label,
      style: {
        fill: storybookPalette.softInk,
        fontFamily: storybookFontFamily,
        fontSize: 15,
        fontWeight: "700",
      },
    });
    labelText.visible = Boolean(label);
    labelText.position.set(0, 0);

    this.background = new Graphics();
    this.#valueText = new Text({
      text: value || placeholder,
      style: {
        fill: value
          ? storybookPalette.ink
          : this.#appearance === "startScreen"
            ? 0xb5b5b5
            : storybookPalette.mutedInk,
        fontFamily: storybookFontFamily,
        fontSize: 17,
        fontWeight: "700",
      },
    });
    this.#valueText.position.set(16, 43);
    this.container.addChild(labelText, this.background, this.#valueText);

    this.#input = document.createElement("input");
    this.#input.type = "text";
    this.#input.value = value;
    this.#input.inputMode = inputMode;
    this.#input.autocomplete = "off";
    this.#input.setAttribute("aria-label", label);
    Object.assign(this.#input.style, {
      position: "fixed",
      top: "0",
      left: "0",
      width: "1px",
      height: "1px",
      padding: "0",
      border: "0",
      opacity: "0",
      pointerEvents: "none",
    });
    document.body.appendChild(this.#input);

    this.#onInput = () => this.#renderValue();
    this.#input.addEventListener("input", this.#onInput);
    this.#input.addEventListener("focus", this.#handleFocus);
    this.#input.addEventListener("blur", this.#handleBlur);
    this.container.eventMode = "static";
    this.container.cursor = "text";
    this.container.hitArea = new Rectangle(0, 20, 320, 62);
    this.container.on("pointertap", this.#focusInput);
    this.resize(320);
  }

  get value() {
    return this.#input.value;
  }

  setValue(value) {
    this.#input.value = String(value);
    this.#renderValue();
  }

  setEnabled(enabled) {
    if (!enabled && this.#focused) {
      this.#input.blur();
    }

    this.#input.disabled = !enabled;
    this.#input.tabIndex = enabled ? 0 : -1;
    this.#input.setAttribute("aria-hidden", String(!enabled));
  }

  resize(width) {
    this.#width = width;
    this.container.hitArea = new Rectangle(0, 20, width, 62);
    this.background.clear();
    if (this.#appearance === "startScreen") {
      this.background
        .roundRect(0, 28, width, 52, 26)
        .fill(0xffffff)
        .stroke({ color: 0xb5b5b5, width: 3 });
      return;
    }

    drawPaperField(this.background, {
      x: 0,
      y: 28,
      width,
      height: 52,
      focused: this.#focused,
    });
  }

  destroy() {
    this.#input.removeEventListener("input", this.#onInput);
    this.#input.removeEventListener("focus", this.#handleFocus);
    this.#input.removeEventListener("blur", this.#handleBlur);
    this.container.off("pointertap", this.#focusInput);
    this.#input.remove();
    this.container.destroy({ children: true });
  }

  #focusInput = () => {
    this.#input.focus();
  };

  #handleFocus = () => {
    this.#focused = true;
    this.resize(this.#width);
    if (this.#input.value) {
      this.#input.select();
    }
  };

  #handleBlur = () => {
    this.#focused = false;
    this.resize(this.#width);
  };

  #renderValue() {
    const hasValue = this.#input.value.length > 0;
    this.#valueText.text = hasValue ? this.#input.value : this.#placeholder;
    this.#valueText.style.fill = hasValue
      ? storybookPalette.ink
      : this.#appearance === "startScreen"
        ? 0xb5b5b5
        : storybookPalette.mutedInk;
  }
}
