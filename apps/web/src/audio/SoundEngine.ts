import type { AmbientTrackId } from '@veil/game-core/public';

export interface AudioSettings {
  enabled: boolean;
  muted: boolean;
  masterVolume: number; // 0..1
  ambientVolume: number; // 0..1
  sfxVolume: number; // 0..1
}

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  enabled: false, // Respects browser autoplay policy — opt-in via Sound Toggle!
  muted: false,
  masterVolume: 0.7,
  ambientVolume: 0.45,
  sfxVolume: 0.75,
};

/**
 * Self-contained Procedural Web Audio Engine for VEIL.
 * Generates dark cinematic ambient soundscapes per scenario and tactile archival SFX
 * with zero external audio file dependencies (works 100% offline in Local Pass & Play).
 */
class VeilSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private activeAmbientStop: (() => void) | null = null;
  private currentTrack: AmbientTrackId | null = null;
  private settings: AudioSettings = { ...DEFAULT_AUDIO_SETTINGS };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.ambientGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applyGains();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private applyGains(): void {
    if (!this.ctx || !this.masterGain || !this.ambientGain || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const effMaster =
      this.settings.enabled && !this.settings.muted
        ? this.settings.masterVolume
        : 0;
    this.masterGain.gain.setTargetAtTime(effMaster, now, 0.08);
    this.ambientGain.gain.setTargetAtTime(
      this.settings.ambientVolume * 0.35,
      now,
      0.12
    );
    this.sfxGain.gain.setTargetAtTime(this.settings.sfxVolume * 0.45, now, 0.05);
  }

  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  updateSettings(partial: Partial<AudioSettings>): AudioSettings {
    this.settings = { ...this.settings, ...partial };
    if (this.settings.enabled && !this.settings.muted) {
      this.ensureContext();
      if (this.currentTrack && !this.activeAmbientStop) {
        this.startAmbient(this.currentTrack);
      }
    }
    this.applyGains();
    return this.getSettings();
  }

  enableAndUnlock(track?: AmbientTrackId): AudioSettings {
    this.settings.enabled = true;
    this.settings.muted = false;
    this.ensureContext();
    this.applyGains();
    if (track) {
      this.startAmbient(track);
    } else if (this.currentTrack) {
      this.startAmbient(this.currentTrack);
    }
    this.playDocumentTurn();
    return this.getSettings();
  }

  startAmbient(track: AmbientTrackId): void {
    this.currentTrack = track;
    if (!this.settings.enabled || this.settings.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;

    this.stopAmbient(false);

    const nodes: AudioNode[] = [];
    const intervals: number[] = [];

    // Filtered atmospheric noise buffer (rain / fog / wind / room tone)
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 2.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';

    // Dark cinematic harmonic drone
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const droneGain = ctx.createGain();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    droneGain.gain.value = 0.14;

    const presets: Record<
      AmbientTrackId,
      { cutoff: number; f1: number; f2: number; pulseMs: number }
    > = {
      'rain-manor': { cutoff: 620, f1: 55, f2: 82.4, pulseMs: 5500 },
      'empty-sanatorium': { cutoff: 340, f1: 61.7, f2: 92.5, pulseMs: 4200 },
      'signal-station': { cutoff: 480, f1: 49, f2: 73.4, pulseMs: 6500 },
      'glass-conservatory': { cutoff: 760, f1: 65.4, f2: 98, pulseMs: 5000 },
      'coastal-lighthouse': { cutoff: 420, f1: 46.2, f2: 69.3, pulseMs: 7000 },
    };

    const preset = presets[track];
    filter.frequency.value = preset.cutoff;
    osc1.frequency.value = preset.f1;
    osc2.frequency.value = preset.f2;

    noise.connect(filter);
    filter.connect(this.ambientGain);
    osc1.connect(droneGain);
    osc2.connect(droneGain);
    droneGain.connect(this.ambientGain);

    noise.start();
    osc1.start();
    osc2.start();
    nodes.push(noise, filter, osc1, osc2, droneGain);

    // Subtle haunting minimal piano harmonic note every few seconds
    const minorScale = [220, 261.63, 293.66, 329.63, 392.0];
    const id = window.setInterval(() => {
      if (!this.settings.enabled || this.settings.muted || !this.ctx || !this.ambientGain) {
        return;
      }
      const noteFreq = minorScale[Math.floor(Math.random() * minorScale.length)]!;
      const noteOsc = this.ctx.createOscillator();
      const noteEnv = this.ctx.createGain();
      noteOsc.type = 'sine';
      noteOsc.frequency.value = noteFreq;
      const t0 = this.ctx.currentTime;
      noteEnv.gain.setValueAtTime(0.0001, t0);
      noteEnv.gain.exponentialRampToValueAtTime(0.055, t0 + 0.18);
      noteEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.2);
      noteOsc.connect(noteEnv);
      noteEnv.connect(this.ambientGain);
      noteOsc.start(t0);
      noteOsc.stop(t0 + 3.3);
    }, preset.pulseMs);
    intervals.push(id);

    this.activeAmbientStop = () => {
      intervals.forEach((iv) => window.clearInterval(iv));
      try {
        noise.stop();
        osc1.stop();
        osc2.stop();
      } catch {
        // ignore
      }
      nodes.forEach((n) => {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      });
    };
  }

  stopAmbient(clearTrack = true): void {
    if (this.activeAmbientStop) {
      this.activeAmbientStop();
      this.activeAmbientStop = null;
    }
    if (clearTrack) {
      this.currentTrack = null;
    }
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    peak = 0.25,
    endFreq?: number
  ): void {
    if (!this.settings.enabled || this.settings.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + durationSec);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t0);
    osc.stop(t0 + durationSec + 0.05);
  }

  playCardOpen(): void {
    this.playTone(196, 0.22, 'triangle', 0.22, 293.66);
  }

  playCardClose(): void {
    this.playTone(260, 0.16, 'triangle', 0.18, 165);
  }

  playDocumentTurn(): void {
    this.playTone(320, 0.12, 'sine', 0.14, 240);
  }

  playMessageChime(): void {
    this.playTone(440, 0.35, 'sine', 0.16);
    window.setTimeout(() => this.playTone(523.25, 0.45, 'sine', 0.12), 110);
  }

  playVoteStamp(): void {
    this.playTone(130, 0.18, 'triangle', 0.3, 82);
  }

  playPhaseTransition(): void {
    this.playTone(110, 0.9, 'sine', 0.26);
    window.setTimeout(() => this.playTone(164.81, 1.1, 'triangle', 0.16), 140);
  }

  playTruthReveal(): void {
    [110, 164.81, 220, 261.63].forEach((freq, i) => {
      window.setTimeout(() => this.playTone(freq, 2.1, 'sine', 0.18), i * 160);
    });
  }
}

export const soundEngine = new VeilSoundEngine();
