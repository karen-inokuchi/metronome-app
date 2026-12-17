import { Application } from "pixi.js";
import { TaskApp } from "./app/TaskApp.js";
import { AssetManager } from "./assets/AssetManager.js";

const mountPoint = document.querySelector("#app");

if (!(mountPoint instanceof HTMLElement)) {
  throw new Error("App mount point #app was not found.");
}

const app = new Application();

await app.init({
  antialias: true,
  autoDensity: true,
  background: 0xe7d8b8,
  height: window.innerHeight,
  resolution: window.devicePixelRatio || 1,
  width: window.innerWidth,
});

mountPoint.appendChild(app.canvas);
const assetManager = new AssetManager(app.renderer);
await assetManager.load();
new TaskApp(app, assetManager);
