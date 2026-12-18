export const storybookPalette = Object.freeze({
  background: 0xe7d8b8,
  paper: 0xf5ebd6,
  paperInset: 0xe9dbc0,
  paperHighlight: 0xfff5df,
  paperGrain: 0x9d815b,
  ink: 0x4c3929,
  softInk: 0x71563d,
  mutedInk: 0x8d7559,
  shadow: 0x92734f,
  terracotta: 0xb85f40,
  terracottaLight: 0xd17a4f,
  orange: 0xd7954e,
  dustyBlue: 0x718892,
  dustyBlueLight: 0x91a49c,
  green: 0x738252,
  greenLight: 0x9aa476,
  smoke: 0x827b70,
  darkCrust: 0x4a2d21,
});

export const storybookFontFamily =
  '"Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans JP", Meiryo, sans-serif';

export function drawPaperGrain(
  graphics,
  { x, y, width, height, count = 34, seed = 1 },
) {
  if (width <= 0 || height <= 0) {
    return;
  }

  let state = Math.floor(seed) >>> 0;
  const random = () => {
    state = (state * 1_664_525 + 1_013_904_223) >>> 0;
    return state / 0x1_0000_0000;
  };
  const grainColors = [
    storybookPalette.paperGrain,
    storybookPalette.terracotta,
    storybookPalette.dustyBlue,
  ];

  for (let index = 0; index < count; index += 1) {
    const grainX = x + random() * width;
    const grainY = y + random() * height;
    const radius = 0.35 + random() * 0.8;
    const color = grainColors[index % grainColors.length];
    graphics
      .circle(grainX, grainY, radius)
      .fill({ color, alpha: 0.12 + random() * 0.07 });

    if (index % 4 === 0) {
      graphics
        .moveTo(grainX - 1.4, grainY + 1)
        .lineTo(grainX + 1.1, grainY - 0.6)
        .stroke({ color: storybookPalette.paperGrain, width: 0.65, alpha: 0.12 });
    }
  }
}

export function drawPaperPanel(
  graphics,
  { x, y, width, height, radius = 24 },
) {
  graphics.clear();
  graphics
    .roundRect(x + 2, y + 4, width, height, radius)
    .fill({ color: storybookPalette.shadow, alpha: 0.28 });
  graphics
    .roundRect(x, y, width, height, radius)
    .fill({ color: storybookPalette.paper })
    .stroke({ color: storybookPalette.ink, width: 2.5 });
  graphics
    .roundRect(x + 3, y + 3, width - 6, height - 6, Math.max(2, radius - 3))
    .stroke({ color: storybookPalette.paperHighlight, width: 1, alpha: 0.9 });
  drawPaperGrain(graphics, {
    x: x + radius,
    y: y + radius,
    width: width - radius * 2,
    height: height - radius * 2,
    count: Math.max(18, Math.floor((width * height) / 5_500)),
    seed: x * 17 + y * 31 + width * 13 + height,
  });
}

export function drawStorybookControl(
  graphics,
  { x, y, width, height, primary, outlined = false, hovered = false },
) {
  const fill = outlined
    ? hovered
      ? storybookPalette.paperHighlight
      : storybookPalette.paper
    : primary
      ? hovered
        ? storybookPalette.terracottaLight
        : storybookPalette.terracotta
      : hovered
        ? storybookPalette.dustyBlueLight
        : storybookPalette.dustyBlue;
  const borderColor = outlined
    ? storybookPalette.terracotta
    : storybookPalette.ink;
  const radius = Math.min(14, height / 2);

  graphics.clear();
  graphics
    .roundRect(x + 1.5, y + 3, width, height, radius)
    .fill({ color: storybookPalette.shadow, alpha: 0.35 });
  graphics
    .roundRect(x, y, width, height, radius)
    .fill({ color: fill })
    .stroke({ color: borderColor, width: outlined ? 2.5 : 2 });
  graphics
    .roundRect(x + 2, y + 2, width - 4, height - 4, Math.max(3, radius - 2))
    .stroke({ color: storybookPalette.paperHighlight, width: 1, alpha: 0.52 });
  graphics
    .moveTo(x + 12, y + 4)
    .lineTo(x + width * 0.42, y + 3)
    .stroke({ color: storybookPalette.paperHighlight, width: 1, alpha: 0.38 });
}

export function drawPaperField(
  graphics,
  { x, y, width, height, focused = false },
) {
  const borderColor = focused
    ? storybookPalette.terracotta
    : storybookPalette.softInk;
  graphics
    .clear()
    .roundRect(x + 1, y + 2, width, height, 12)
    .fill({ color: storybookPalette.shadow, alpha: 0.16 });
  graphics
    .roundRect(x, y, width, height, 12)
    .fill({ color: storybookPalette.paperInset })
    .stroke({ color: borderColor, width: focused ? 2 : 1.4 });
  graphics
    .moveTo(x + 10, y + height - 4)
    .lineTo(x + width - 14, y + height - 3)
    .stroke({ color: storybookPalette.paperHighlight, width: 1, alpha: 0.78 });
}
