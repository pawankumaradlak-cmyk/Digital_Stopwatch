// High-Precision Digital Stopwatch Engine
class DigitalStopwatchEngine {
  constructor() {
    this.totalSeconds = 0;
    this.state = 'STOPPED'; // 'STOPPED', 'RUNNING', 'PAUSED'
    this.timerId = null;
    this.speed = 1; // 1x, 5x, 10x, 60x
    this.lastTimestamp = null;
    this.accumulator = 0;
    this.pulsesGenerated = 0;
    this.listeners = [];
  }

  subscribe(callback) {
    this.listeners.push(callback);
    this.notify();
  }

  notify() {
    const formatted = this.getFormatted();
    const data = {
      state: this.state,
      totalSeconds: this.totalSeconds,
      pulses: this.pulsesGenerated,
      speed: this.speed,
      digits: formatted.digits,
      formatted: formatted.text,
      bcd: this.getBCD()
    };
    this.listeners.forEach(cb => cb(data));
  }

  getFormatted() {
    const minutes = Math.floor(this.totalSeconds / 60) % 60;
    const seconds = this.totalSeconds % 60;

    const mTens = Math.floor(minutes / 10);
    const mUnits = minutes % 10;
    const sTens = Math.floor(seconds / 10);
    const sUnits = seconds % 10;

    return {
      text: `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
      digits: [mTens, mUnits, sTens, sUnits]
    };
  }

  getBCD() {
    const [m10, m1, s10, s1] = this.getFormatted().digits;
    const to4Bit = (val) => [
      (val >> 3) & 1,
      (val >> 2) & 1,
      (val >> 1) & 1,
      val & 1
    ];
    return {
      minTens: to4Bit(m10),
      minUnits: to4Bit(m1),
      secTens: to4Bit(s10),
      secUnits: to4Bit(s1)
    };
  }

  tick() {
    this.totalSeconds++;
    this.pulsesGenerated++;
    if (this.totalSeconds >= 3600) {
      // 59:59 rollover to 00:00
      this.totalSeconds = 0;
    }
    if (window.cyberAudio) window.cyberAudio.playClick('tick');
    this.notify();
  }

  start() {
    if (this.state === 'RUNNING') return;
    this.state = 'RUNNING';
    this.lastTimestamp = performance.now();
    this.accumulator = 0;
    if (window.cyberAudio) window.cyberAudio.playClick('start');

    if (!this.timerId) {
      this.loop = (now) => {
        if (this.state !== 'RUNNING') return;
        const delta = (now - this.lastTimestamp) / 1000;
        this.lastTimestamp = now;
        
        // Interval for 1 pulse = 1.0 / speed seconds
        this.accumulator += delta * this.speed;
        while (this.accumulator >= 1.0) {
          this.accumulator -= 1.0;
          this.tick();
        }

        this.timerId = requestAnimationFrame(this.loop);
      };
      this.timerId = requestAnimationFrame(this.loop);
    }
    this.notify();
  }

  stop() {
    if (this.state === 'RUNNING') {
      this.state = 'PAUSED';
      if (this.timerId) {
        cancelAnimationFrame(this.timerId);
        this.timerId = null;
      }
      if (window.cyberAudio) window.cyberAudio.playClick('stop');
      this.notify();
    }
  }

  resume() {
    if (this.state === 'PAUSED') {
      this.start();
    }
  }

  reset() {
    this.state = 'STOPPED';
    if (this.timerId) {
      cancelAnimationFrame(this.timerId);
      this.timerId = null;
    }
    this.totalSeconds = 0;
    this.accumulator = 0;
    if (window.cyberAudio) window.cyberAudio.playClick('reset');
    this.notify();
  }

  stepOnce() {
    if (this.state === 'RUNNING') this.stop();
    this.tick();
  }

  setSpeed(val) {
    this.speed = Math.max(0.5, Math.min(120, val));
    this.notify();
  }

  jumpTo(seconds) {
    this.totalSeconds = Math.max(0, Math.min(3599, seconds));
    this.notify();
  }
}

window.stopwatchEngine = new DigitalStopwatchEngine();
