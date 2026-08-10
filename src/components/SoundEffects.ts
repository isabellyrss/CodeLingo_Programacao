// Micro module using the Web Audio API to generate pleasant audio feedback without assets.
class SoundEffectsService {
  private active: boolean = true;

  toggleSound() {
    this.active = !this.active;
    return this.active;
  }

  isSoundActive() {
    return this.active;
  }

  private playTone(frequency: number, type: OscillatorType, duration: number, gainValue: number = 0.1) {
    if (!this.active) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gain.gain.setValueAtTime(gainValue, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Sound reproduction disabled by framework block or absence of user interaction:", e);
    }
  }

  playSuccess() {
    // Elegant arpeggio up
    this.playTone(523.25, "sine", 0.15, 0.15); // C5
    setTimeout(() => {
      this.playTone(659.25, "sine", 0.3, 0.15); // E5
    }, 100);
  }

  playError() {
    // Downwards buzz
    this.playTone(180, "triangle", 0.4, 0.2);
    setTimeout(() => {
      this.playTone(140, "triangle", 0.4, 0.2);
    }, 80);
  }

  playStreak() {
    // Happy flame sound
    this.playTone(440, "sine", 0.1, 0.15);
    setTimeout(() => this.playTone(554, "sine", 0.1, 0.15), 80);
    setTimeout(() => this.playTone(659, "sine", 0.2, 0.15), 160);
  }

  playLevelUp() {
    // Beautiful fanfare
    const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, "triangle", 0.4, 0.15);
      }, idx * 120);
    });
  }
}

export const SoundEffects = new SoundEffectsService();
