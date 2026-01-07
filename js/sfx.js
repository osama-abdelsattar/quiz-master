class SoundFX {
  constructor() {
    this.audioContext = null;
    this.enabled = true;
  }
  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext ||
        window.webkitAudioContext)();
    }
  }
  playTone(frequency, duration, type = "sine", volume = 0.3) {
    if (!this.enabled || !this.audioContext) return;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;

    gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      this.audioContext.currentTime + duration
    );

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }
  playCorrect() {
    this.playTone(520, 0.1, "sine", 0.3);
    setTimeout(() => {
      this.playTone(660, 0.1, "sine", 0.3);
    }, 120);
    setTimeout(() => {
      this.playTone(784, 0.2, "sine", 0.35);
    }, 240);
  }
  playWrong() {
    this.playTone(250, 0.22, "sawtooth", 0.3);
  }
  playTimerTick() {
    this.playTone(700, 0.1, "triangle", 0.25);
  }
  playWarning() {
    this.playTone(700, 0.1, "triangle", 0.25);
    setTimeout(() => {
      this.playTone(700, 0.08, "triangle", 0.15);
    }, 140);
  }
  playTimeUp() {
    this.playTone(300, 0.1, "triangle", 0.4);
    setTimeout(() => {
      this.playTone(220, 0.1, "triangle", 0.42);
    }, 150);
    setTimeout(() => {
      this.playTone(150, 0.2, "triangle", 0.45);
    }, 300);
  }
  playVictory() {
    this.playTone(523, 0.1, "sine", 0.3);
    setTimeout(() => {
      this.playTone(659, 0.1, "sine", 0.32);
    }, 200);
    setTimeout(() => {
      this.playTone(784, 0.12, "sine", 0.34);
    }, 400);
    setTimeout(() => {
      this.playTone(1047, 0.5, "sine", 0.38);
    }, 600);
  }
}

export default new SoundFX();
