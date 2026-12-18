import { Container } from "pixi.js";
import { TurningPointAlarm } from "../game/audio/TurningPointAlarm.js";
import { BreadProcess } from "../game/progression/BreadProcess.js";
import { getManagerDialogue } from "../game/progression/getManagerDialogue.js";
import { judgeBreadQuality } from "../game/progression/judgeBreadQuality.js";
import { resolveBreadOutcome } from "../game/progression/resolveBreadOutcome.js";
import { TaskTimer } from "../game/time/TaskTimer.js";
import { classifyTaskTime } from "../game/time/classifyTaskTime.js";
import { TaskResultScene } from "../scenes/TaskResultScene.js";
import { TaskSetupScene } from "../scenes/TaskSetupScene.js";
import { TaskTimerScene } from "../scenes/TaskTimerScene.js";
import { StorybookBackdrop } from "../ui/StorybookBackdrop.js";

export class TaskApp {
  constructor(app, assetManager) {
    this.app = app;
    this.assetManager = assetManager;
    this.backdrop = new StorybookBackdrop();
    this.backdrop.resize(window.innerWidth, window.innerHeight);
    this.sceneRoot = new Container();
    this.app.stage.addChild(this.backdrop.container, this.sceneRoot);
    this.currentScene = null;
    this.turningPointAlarm = new TurningPointAlarm({
      onWarning: (message) => this.currentScene?.showAlarmWarning?.(message),
    });

    this.handleResize = () => {
      this.app.renderer.resize(window.innerWidth, window.innerHeight);
      this.backdrop.resize(window.innerWidth, window.innerHeight);
      this.currentScene?.resize(window.innerWidth, window.innerHeight);
    };
    this.handleTick = () => this.currentScene?.update?.();

    window.addEventListener("resize", this.handleResize);
    this.app.ticker.add(this.handleTick);
    this.showSetup();
  }

  destroy() {
    window.removeEventListener("resize", this.handleResize);
    this.app.ticker.remove(this.handleTick);
    this.#replaceScene(null);
    this.turningPointAlarm.destroy();
    this.backdrop.destroy();
    this.sceneRoot.destroy({ children: true });
  }

  showSetup() {
    const scene = new TaskSetupScene({
      assetManager: this.assetManager,
      onStart: (task) => this.startTask(task),
    });
    this.#replaceScene(scene);
  }

  startTask(task) {
    this.task = task;
    this.timer = new TaskTimer();
    this.breadProcess = new BreadProcess(task.targetMs, task.turningPoints);
    this.timer.start();
    this.showTimer();
    if (task.turningPoints.length > 0) {
      void this.turningPointAlarm.prepare();
    }
  }

  showTimer() {
    const scene = new TaskTimerScene({
      task: this.task,
      timer: this.timer,
      breadProcess: this.breadProcess,
      assetManager: this.assetManager,
      onTogglePause: () => this.#togglePause(),
      onCompleteTurningPoint: () => {
        this.breadProcess.completeTurningPoint(this.timer.getElapsedMs());
        this.currentScene.update();
      },
      onAlarm: () => this.turningPointAlarm.play(),
      onFinish: () => this.#finishTask(),
    });
    this.#replaceScene(scene);
  }

  #togglePause() {
    if (this.timer.state === "running") {
      this.timer.pause();
    } else if (this.timer.state === "paused") {
      this.timer.resume();
    } else {
      throw new Error(`Cannot toggle pause while timer is ${this.timer.state}.`);
    }

    this.currentScene.update();
  }

  #finishTask() {
    const elapsedMs = this.timer.finish();
    const result = classifyTaskTime(elapsedMs, this.task.targetMs);
    const quality = judgeBreadQuality(
      this.breadProcess.getStageRecords(elapsedMs),
    );
    const breadOutcome = resolveBreadOutcome(result.classification, quality);
    const managerDialogue = getManagerDialogue(
      result.classification,
      breadOutcome,
    );
    const scene = new TaskResultScene({
      task: this.task,
      elapsedMs,
      result,
      breadOutcome,
      managerDialogue,
      assetManager: this.assetManager,
      onRestart: () => this.showSetup(),
    });
    this.#replaceScene(scene);
  }

  #replaceScene(scene) {
    if (this.currentScene) {
      this.sceneRoot.removeChild(this.currentScene.container);
      this.currentScene.destroy();
    }

    this.currentScene = scene;
    if (scene) {
      this.sceneRoot.addChild(scene.container);
    }
  }
}
