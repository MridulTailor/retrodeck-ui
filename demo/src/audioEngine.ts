import { EQ_BAND_HZ, type MediaTrack } from 'retrodeck-ui';

export const DEMO_TRACKS: MediaTrack[] = [
  {
    id: 'intro-loop',
    artist: 'Classified Synth',
    title: 'Intro Loop',
    durationSeconds: 5,
    kbps: 128,
    khz: 44,
    channels: 'stereo',
  },
  {
    id: 'night-driver',
    artist: 'Cobalt Echo',
    title: 'Night Driver',
    durationSeconds: 322,
    kbps: 192,
    khz: 44,
    channels: 'stereo',
  },
  {
    id: 'horizon-pulse',
    artist: 'Chrome Pulse',
    title: 'Horizon Sequence',
    durationSeconds: 190,
    kbps: 256,
    khz: 44,
    channels: 'stereo',
  },
  {
    id: 'digital-dusk',
    artist: 'Digital Dusk',
    title: 'Overdrive',
    durationSeconds: 214,
    kbps: 320,
    khz: 48,
    channels: 'stereo',
  },
];

/**
 * Lightweight Web Audio engine supporting both real local audio files
 * and built-in synthesized retro patterns through a live 10-band EQ chain.
 */
export class ClassifiedAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private preampGain: GainNode | null = null;
  private panner: StereoPannerNode | null = null;
  private filters: BiquadFilterNode[] = [];
  private audioEl: HTMLAudioElement | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;
  private synthTimer: number | null = null;
  private step = 0;

  private ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();

    const preampGain = ctx.createGain();
    const masterGain = ctx.createGain();
    const panner = ctx.createStereoPanner();

    const filters = EQ_BAND_HZ.map((freq, idx) => {
      const filter = ctx.createBiquadFilter();
      filter.type = idx === 0 ? 'lowshelf' : idx === EQ_BAND_HZ.length - 1 ? 'highshelf' : 'peaking';
      filter.frequency.value = freq;
      filter.Q.value = 1.2;
      filter.gain.value = 0;
      return filter;
    });

    let node: AudioNode = preampGain;
    filters.forEach((f) => {
      node.connect(f);
      node = f;
    });
    node.connect(panner);
    panner.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.ctx = ctx;
    this.preampGain = preampGain;
    this.filters = filters;
    this.panner = panner;
    this.masterGain = masterGain;
    return ctx;
  }

  public setVolume(volumePercent: number) {
    if (!this.masterGain) return;
    this.masterGain.gain.value = Math.max(0, Math.min(1, volumePercent / 100)) * 0.45;
  }

  public setBalance(balance: number) {
    if (!this.panner) return;
    this.panner.pan.value = Math.max(-1, Math.min(1, balance / 100));
  }

  public setEqualizer(enabled: boolean, preampDb: number, bandsDb: number[]) {
    if (!this.ctx || !this.preampGain) return;
    this.preampGain.gain.value = enabled ? Math.pow(10, preampDb / 20) : 1;
    this.filters.forEach((filter, idx) => {
      filter.gain.value = enabled ? bandsDb[idx] ?? 0 : 0;
    });
  }

  public startSynth(trackId: string, volume: number, balance: number, eqEnabled: boolean, preamp: number, bands: number[]) {
    this.stopAllAudio();
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    this.setVolume(volume);
    this.setBalance(balance);
    this.setEqualizer(eqEnabled, preamp, bands);

    const patterns: Record<string, number[]> = {
      'intro-loop': [220, 277.18, 329.63, 440, 329.63, 277.18],
      'night-driver': [146.83, 174.61, 220, 261.63, 220, 196, 174.61, 164.81],
      'horizon-pulse': [110, 110, 220, 146.83, 164.81, 196, 164.81, 130.81],
      'digital-dusk': [196, 246.94, 293.66, 392, 329.63, 293.66, 246.94, 220],
    };
    const notes = patterns[trackId] ?? patterns['digital-dusk'];
    this.step = 0;

    const triggerNote = () => {
      if (!this.ctx || !this.preampGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const freq = notes[this.step % notes.length];
      this.step += 1;

      osc.type = this.step % 4 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      env.gain.setValueAtTime(0.001, now);
      env.gain.exponentialRampToValueAtTime(0.28, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      osc.connect(env);
      env.connect(this.preampGain);
      osc.start(now);
      osc.stop(now + 0.26);
    };

    triggerNote();
    this.synthTimer = window.setInterval(triggerNote, 240);
  }

  public startFile(
    src: string,
    seekSeconds: number,
    volume: number,
    balance: number,
    eqEnabled: boolean,
    preamp: number,
    bands: number[],
    onEnded?: () => void
  ) {
    this.stopSynth();
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.crossOrigin = 'anonymous';
      this.mediaSource = ctx.createMediaElementSource(this.audioEl);
      if (this.preampGain) {
        this.mediaSource.connect(this.preampGain);
      }
    }

    this.setVolume(volume);
    this.setBalance(balance);
    this.setEqualizer(eqEnabled, preamp, bands);

    if (this.audioEl.src !== src) {
      this.audioEl.src = src;
    }
    this.audioEl.currentTime = seekSeconds;
    this.audioEl.onended = onEnded ?? null;
    void this.audioEl.play();
  }

  public seekFile(seconds: number) {
    if (this.audioEl && this.audioEl.src) {
      this.audioEl.currentTime = seconds;
    }
  }

  public stopSynth() {
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
  }

  public stopAllAudio() {
    this.stopSynth();
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  public dispose() {
    this.stopAllAudio();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
