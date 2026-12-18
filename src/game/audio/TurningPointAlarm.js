export class TurningPointAlarm {
  constructor({ onWarning }) {
    if (typeof onWarning !== "function") {
      throw new TypeError("TurningPointAlarm requires an onWarning callback.");
    }

    this.onWarning = onWarning;
    this.audioContext = null;
    this.warningReported = false;
  }

  async prepare() {
    const AudioContextConstructor =
      globalThis.AudioContext ?? globalThis.webkitAudioContext;

    if (!AudioContextConstructor) {
      this.#reportWarning(new Error("Web Audio is not available."));
      return false;
    }

    try {
      this.audioContext ??= new AudioContextConstructor();
      await this.audioContext.resume();
      return true;
    } catch (error) {
      this.#reportWarning(error);
      return false;
    }
  }

  play() {
    if (!this.audioContext || this.audioContext.state !== "running") {
      this.#reportWarning(new Error("Turning point audio is not ready."));
      return false;
    }

    try {
      const oscillator = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      const startAt = this.audioContext.currentTime;

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, startAt);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.16, startAt + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.42);
      oscillator.connect(gain);
      gain.connect(this.audioContext.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + 0.43);
      return true;
    } catch (error) {
      this.#reportWarning(error);
      return false;
    }
  }

  destroy() {
    if (this.audioContext && this.audioContext.state !== "closed") {
      void this.audioContext.close().catch((error) => {
        this.#reportWarning(error);
      });
    }
  }

  #reportWarning(error) {
    if (this.warningReported) {
      return;
    }

    this.warningReported = true;
    console.error("Turning point audio could not be played.", error);
    this.onWarning("音声アラームを再生できません。画面の区切り表示をご確認ください。");
  }
}
