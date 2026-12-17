const imageModules = import.meta.glob("../../image/*.png", {
  import: "default",
  query: "?url",
});

const imageModulesByName = new Map(
  Object.entries(imageModules).map(([path, load]) => [
    path.slice(path.lastIndexOf("/") + 1).normalize("NFC"),
    load,
  ]),
);

export const assetManifest = Object.freeze({
  bakeryBackground: "背景.png",
  worker: "バイト.png",
  manager: "店長.png",
  oven: "焼き-オーブン.png",
  dough: "発酵-パン生地.png",
  perfectBread: "完成パン-ちょうど.png",
  burntBread: "完成パン-焼きすぎ.png",
});

export async function loadImageUrl(assetKey) {
  const fileName = assetManifest[assetKey];
  if (!fileName) {
    throw new RangeError(`Unknown image asset: ${assetKey}`);
  }

  const loadModule = imageModulesByName.get(fileName.normalize("NFC"));
  if (!loadModule) {
    throw new Error(`Image asset was not found: ${fileName}`);
  }

  return loadModule();
}
