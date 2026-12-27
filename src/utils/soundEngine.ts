// Hybrid Real Foley + Procedural Web Audio Fallback Engine
// Uses real CC0 / public-domain MP3 recordings in /public/audio/ via assetUrl()

import { assetUrl } from './assetUrl';

type SoundKey =
  | 'cardboard-open'
  | 'soda-fizz'
  | 'powder-pour'
  | 'flap-click'
  | 'barcode-beep';

const AUDIO_PATHS: Record<SoundKey, string> = {
  'cardboard-open': '/audio/cardboard-open.mp3',
  'soda-fizz': '/audio/soda-fizz.mp3',
  'powder-pour': '/audio/powder-pour.mp3',
  'flap-click': '/audio/flap-click.mp3',
  'barcode-beep': '/audio/barcode-beep.mp3',
};

class SodaSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private noiseBuffer: AudioBuffer | null = null;
  private buffers: Partial<Record<SoundKey, AudioBuffer>> = {};
  private rawCache: Partial<Record<SoundKey, ArrayBuffer>> = {};
  private loadingStarted = false;
  private decodingStarted = false;

  constructor() {
    // Lightly prefetch 79 KB of real MP3 foley in the background so first tap is instant
    if (typeof window !== 'undefined') {
      this.prefetchRaw();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(val: boolean): void {
    this.enabled = val;
    if (val) {
      const ctx = this.ensureContext();
      if (ctx) {
        this.decodeAll(ctx).then(() => {
          this.playToggleClick();
        });
      }
    }
  }

  private prefetchRaw(): void {
    if (this.loadingStarted) return;
    this.loadingStarted = true;
    (Object.keys(AUDIO_PATHS) as SoundKey[]).forEach((key) => {
      const url = assetUrl(AUDIO_PATHS[key]);
      fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => {
          if (buf) {
            this.rawCache[key] = buf;
            if (this.ctx && !this.buffers[key]) {
              this.decodeOne(this.ctx, key, buf);
            }
          }
        })
        .catch(() => {});
    });
  }

  private async decodeOne(ctx: AudioContext, key: SoundKey, raw: ArrayBuffer): Promise<void> {
    try {
      // Slice copy because decodeAudioData detaches the ArrayBuffer
      const decoded = await ctx.decodeAudioData(raw.slice(0));
      this.buffers[key] = decoded;
    } catch {
      // Fallback stays procedural if decode fails
    }
  }

  private async decodeAll(ctx: AudioContext): Promise<void> {
    if (this.decodingStarted) return;
    this.decodingStarted = true;
    this.prefetchRaw();

    const tasks = (Object.keys(AUDIO_PATHS) as SoundKey[]).map(async (key) => {
      if (this.buffers[key]) return;
      let raw = this.rawCache[key];
      if (!raw) {
        try {
          const res = await fetch(assetUrl(AUDIO_PATHS[key]));
          if (!res.ok) return;
          raw = await res.arrayBuffer();
          this.rawCache[key] = raw;
        } catch {
          return;
        }
      }
      await this.decodeOne(ctx, key, raw);
    });

    await Promise.allSettled(tasks);
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    if (!this.decodingStarted && this.ctx) {
      this.decodeAll(this.ctx).catch(() => {});
    }
    return this.ctx;
  }

  private playSample(
    key: SoundKey,
    volume = 0.8,
    playbackRate = 1.0,
    jitter = 0.03
  ): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return true; // Muted: treat as handled
    const buffer = this.buffers[key];
    if (!buffer) return false;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const rateOffset = jitter > 0 ? (Math.random() * 2 - 1) * jitter : 0;
    src.playbackRate.value = Math.max(0.5, playbackRate + rateOffset);

    const gain = ctx.createGain();
    gain.gain.value = volume;

    src.connect(gain).connect(ctx.destination);
    src.start(ctx.currentTime);
    return true;
  }

  // Cardboard pack landing thump + closing tuck
  public playCardboardThump(): void {
    if (this.playSample('cardboard-open', 0.62, 0.82, 0.04)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(128, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    oscGain.gain.setValueAtTime(0.32, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(oscGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  // Crisp real cardboard flap opening snap
  public playFlapSnap(): void {
    if (this.playSample('cardboard-open', 0.82, 1.0, 0.03)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(700, now + 0.09);
    filter.Q.setValueAtTime(2.8, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.12);
  }

  // Real tactile mechanical click / cardboard flap tick
  public playToggleClick(): void {
    if (this.playSample('flap-click', 0.64, 1.02, 0.05)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.035);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  // Real fine crystalline powder pour
  public playCrystalPour(): void {
    if (this.playSample('powder-pour', 0.78, 1.0, 0.04)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(3400, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.58);
  }

  // Real ASMR effervescent CO2 fizz burst
  public playFizzBurst(duration = 1.4): void {
    if (this.playSample('soda-fizz', 0.85, 1.0, 0.02)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    noise.loop = true;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(4200, now);

    const bp = ctx.createBiquadFilter();
    bp.type = 'peaking';
    bp.frequency.setValueAtTime(7600, now);
    bp.gain.setValueAtTime(7, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(hp).connect(bp).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration + 0.05);
  }

  // Heavy rubber OTK GOST passport stamp slam (real click pitched deep + thud)
  public playRubberStamp(): void {
    const playedSample = this.playSample('flap-click', 0.88, 0.66, 0.03);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.11);
    gain.gain.setValueAtTime(playedSample ? 0.24 : 0.38, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  // Material-specific merch switch sound
  public playMerchSound(kind: 'tin' | 'hoodie' | 'tote' | 'mug'): void {
    if (kind === 'hoodie' || kind === 'tote') {
      this.playFlapSnap();
      return;
    }
    this.playSample('flap-click', 0.45, kind === 'tin' ? 1.25 : 0.92, 0.04);
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (kind === 'tin') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.22);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (kind === 'mug') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(590, now + 0.16);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    }
  }

  // Real checkout barcode scanner beep
  public playBarcodeBeep(): void {
    if (this.playSample('barcode-beep', 0.62, 1.0, 0.01)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2480, now);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.setValueAtTime(0.11, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }
}

export const soundEngine = new SodaSoundEngine();
