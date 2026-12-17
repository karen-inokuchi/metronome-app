import { Application } from "pixi.js";
import { TaskApp } from "./app/TaskApp.js";

const mountPoint = document.querySelector("#app");

if (!(mountPoint instanceof HTMLElement)) {
  throw new Error("App mount point #app was not found.");
}

const app = new Application();

await app.init({
  antialias: true,
  autoDensity: true,
  background: "#0f172a",
  height: window.innerHeight,
  resolution: window.devicePixelRatio || 1,
  width: window.innerWidth,
});

mountPoint.appendChild(app.canvas);
new TaskApp(app);
