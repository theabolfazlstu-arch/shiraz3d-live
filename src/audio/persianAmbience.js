/**
 * Shiraz Multi-Track Audio Engine:
 * 1. Persian Symphonic Orchestra (سمفونی ایرانی — همایون و اصفهان)
 * 2. Lyrical Concert Piano Nocturne (پیانوی شبانه شیراز)
 * Plus independent procedural Spring Rain layer & cobblestone footsteps.
 */

export const AUDIO_MODES = {
  off: {
    key: 'off',
    label: 'نوای شیراز',
    active: false,
    announcement: 'پخش موسیقی متوقف شد',
  },
  symphony: {
    key: 'symphony',
    label: 'نوا: سمفونی ایرانی',
    active: true,
    announcement: 'سمفونی ایرانی در دستگاه همایون و اصفهان در حال پخش است',
  },
  piano: {
    key: 'piano',
    label: 'نوا: پیانوی شب',
    active: true,
    announcement: 'موسیقی پیانوی شبانه شیراز در حال پخش است',
  },
  nature: {
    key: 'nature',
    label: 'نوا: طبیعت و آبشار',
    active: true,
    announcement: 'صدای زنده رودخانه، آبشار و پرندگان باغ‌های شیراز فعال شد',
  },
};

const AUDIO_MODE_ORDER = ['off', 'symphony', 'piano', 'nature'];

export class PersianAmbience {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.rainGain = null;
    this.waterGain = null;
    this.waterFilter = null;
    this.hallBus = null;
    this.mode = 'off';
    this.isPlaying = false;
    this.isRaining = false;
    this.phraseTimer = null;
    this.arpeggioTimer = null;
    this.phraseStep = 0;
    this.pianoStep = 0;
    this.nextBirdTime = 0;

    // Dastgah-e Homayoun / Isfahan orchestral register (Hz)
    this.symphonyProgressions = [
      { bass: 73.42, chord: [146.83, 220.0, 293.66, 369.99, 440.0], ney: [587.33, 523.25, 466.16, 440.0] },
      { bass: 98.0,  chord: [196.0, 246.94, 293.66, 392.0, 466.16], ney: [466.16, 440.0, 392.0, 369.99] },
      { bass: 82.41, chord: [164.81, 220.0, 293.66, 369.99, 440.0], ney: [440.0, 369.99, 392.0, 311.13] },
      { bass: 73.42, chord: [146.83, 220.0, 293.66, 349.23, 440.0], ney: [311.13, 293.66, 369.99, 293.66] },
    ];

    // Lyrical Solo Grand Piano Nocturne in D Minor / Homayoun color (6/8 rolling arpeggios + singing melody)
    this.pianoNocturneBars = [
      {
        arp: [146.83, 220.0, 293.66, 349.23, 440.0, 349.23],
        melody: [
          { f: 587.33, t: 0.0, d: 1.8, v: 0.9 },
          { f: 659.25, t: 1.35, d: 1.1, v: 0.82 },
          { f: 698.46, t: 2.1, d: 2.0, v: 0.95 },
          { f: 659.25, t: 3.45, d: 1.4, v: 0.78 },
        ],
      },
      {
        arp: [116.54, 174.61, 233.08, 293.66, 349.23, 293.66],
        melody: [
          { f: 587.33, t: 0.0, d: 1.5, v: 0.86 },
          { f: 523.25, t: 1.35, d: 1.2, v: 0.8 },
          { f: 466.16, t: 2.1, d: 1.9, v: 0.88 },
          { f: 440.0, t: 3.45, d: 1.5, v: 0.74 },
        ],
      },
      {
        arp: [98.0, 146.83, 196.0, 233.08, 293.66, 233.08],
        melody: [
          { f: 466.16, t: 0.0, d: 1.6, v: 0.85 },
          { f: 440.0, t: 1.35, d: 1.1, v: 0.78 },
          { f: 392.0, t: 2.1, d: 1.8, v: 0.9 },
          { f: 440.0, t: 3.45, d: 1.4, v: 0.8 },
        ],
      },
      {
        arp: [110.0, 164.81, 220.0, 277.18, 329.63, 277.18],
        melody: [
          { f: 440.0, t: 0.0, d: 1.5, v: 0.82 },
          { f: 493.88, t: 1.35, d: 1.1, v: 0.78 },
          { f: 554.37, t: 2.1, d: 1.8, v: 0.9 },
          { f: 659.25, t: 3.45, d: 1.6, v: 0.84 },
        ],
      },
      {
        arp: [146.83, 220.0, 293.66, 369.99, 440.0, 369.99],
        melody: [
          { f: 587.33, t: 0.0, d: 2.1, v: 0.92 },
          { f: 739.99, t: 1.4, d: 1.2, v: 0.86 },
          { f: 783.99, t: 2.2, d: 1.8, v: 0.92 },
          { f: 659.25, t: 3.5, d: 1.5, v: 0.76 },
        ],
      },
      {
        arp: [146.83, 220.0, 293.66, 349.23, 440.0, 293.66],
        melody: [
          { f: 587.33, t: 0.0, d: 2.4, v: 0.88 },
          { f: 523.25, t: 1.5, d: 1.2, v: 0.76 },
          { f: 440.0, t: 2.4, d: 2.2, v: 0.82 },
        ],
      },
    ];
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0;

    // Gentle orchestral compressor to keep swells smooth and pleasant
    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.ratio.value = 3;
    this.masterGain.connect(compressor);
    compressor.connect(this.ctx.destination);

    // Independent Ambient Spring Rain Audio Layer
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.0;
    this.rainGain.connect(compressor);

    const rainLen = this.ctx.sampleRate * 2;
    const rainBuf = this.ctx.createBuffer(1, rainLen, this.ctx.sampleRate);
    const rainData = rainBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < rainLen; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      rainData[i] = lastOut * 2.4;
    }
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = rainBuf;
    rainSrc.loop = true;

    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1150;
    rainFilter.Q.value = 0.55;

    rainSrc.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    rainSrc.start();

    // Spatial River & Waterfall Water Flow Layer
    this.waterGain = this.ctx.createGain();
    this.waterGain.gain.value = 0.0;
    this.waterGain.connect(compressor);

    const streamFilter = this.ctx.createBiquadFilter();
    streamFilter.type = 'lowpass';
    streamFilter.frequency.value = 520;
    streamFilter.Q.value = 0.7;
    this.waterFilter = streamFilter;

    const waterSrc = this.ctx.createBufferSource();
    waterSrc.buffer = rainBuf;
    waterSrc.loop = true;
    waterSrc.connect(streamFilter);
    streamFilter.connect(this.waterGain);
    waterSrc.start();

    // Concert Hall Multi-Tap Reverb Bus
    this.hallBus = this.ctx.createGain();
    this.hallBus.gain.value = 0.48;

    const dryGain = this.ctx.createGain();
    dryGain.gain.value = 0.72;
    this.hallBus.connect(dryGain);
    dryGain.connect(this.masterGain);

    const delayTimes = [0.11, 0.19, 0.31, 0.43];
    delayTimes.forEach((dt, i) => {
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = dt;

      const damp = this.ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 1800 - i * 240;

      const fb = this.ctx.createGain();
      fb.gain.value = 0.32;

      const wet = this.ctx.createGain();
      wet.gain.value = 0.24;

      this.hallBus.connect(delay);
      delay.connect(damp);
      damp.connect(fb);
      fb.connect(delay);
      damp.connect(wet);
      wet.connect(this.masterGain);
    });
  }

  /**
   * Lush Symphonic Strings Pad (ویولن‌ها، ویولا و ویلنسل ارکستر)
   */
  playStringChord(bassFreq, chordFreqs, duration = 6.2) {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;

    // Deep Cello / Contrabass pedal
    const bassOsc = this.ctx.createOscillator();
    bassOsc.type = 'sawtooth';
    bassOsc.frequency.setValueAtTime(bassFreq, now);

    const bassFilter = this.ctx.createBiquadFilter();
    bassFilter.type = 'lowpass';
    bassFilter.frequency.setValueAtTime(240, now);

    const bassGain = this.ctx.createGain();
    bassGain.gain.setValueAtTime(0.0001, now);
    bassGain.gain.linearRampToValueAtTime(0.16, now + 1.4);
    bassGain.gain.setValueAtTime(0.15, now + duration - 1.8);
    bassGain.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    bassOsc.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(this.hallBus);
    bassOsc.start(now);
    bassOsc.stop(now + duration + 0.1);

    // Detuned orchestral string voices
    chordFreqs.forEach((freq, idx) => {
      [-0.35, 0.35].forEach((detuneCents) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(detuneCents * 12, now);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(750, now);
        filter.frequency.linearRampToValueAtTime(1450, now + duration * 0.45);
        filter.frequency.linearRampToValueAtTime(680, now + duration);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.032, now + 1.6);
        gain.gain.setValueAtTime(0.03, now + duration - 1.8);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.hallBus);

        osc.start(now);
        osc.stop(now + duration + 0.1);
      });
    });
  }

  /**
   * Lyrical Persian Ney Flute Solo (تک‌نوازی نی در ارکستر)
   */
  playNeyNote(freq, startOffset, duration = 1.65) {
    if (!this.ctx || !this.isPlaying) return;
    const start = this.ctx.currentTime + startOffset;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.985, start);
    osc.frequency.exponentialRampToValueAtTime(freq, start + 0.14);

    // Subtle Persian Ney Vibrato
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 5.2;
    lfoGain.gain.value = 3.2;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const overtone = this.ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, start);
    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.14;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * 1.4, start);
    filter.Q.value = 1.1;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.085, start + 0.25);
    env.gain.setValueAtTime(0.075, start + duration - 0.45);
    env.gain.exponentialRampToValueAtTime(0.0005, start + duration);

    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(env);
    env.connect(this.hallBus);

    lfo.start(start);
    osc.start(start);
    overtone.start(start);
    lfo.stop(start + duration + 0.05);
    osc.stop(start + duration + 0.05);
    overtone.stop(start + duration + 0.05);
  }

  /**
   * Shimmering Santoor / Harp Arpeggio (آرپژ سنتور و چنگ سمفونیک)
   */
  playSantoorNote(freq, startOffset) {
    if (!this.ctx || !this.isPlaying) return;
    const start = this.ctx.currentTime + startOffset;

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    const shimmer = this.ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(freq * 2, start);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, start);
    filter.frequency.exponentialRampToValueAtTime(520, start + 1.4);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.048, start + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0004, start + 1.6);

    const shimmerGain = this.ctx.createGain();
    shimmerGain.gain.value = 0.28;

    osc.connect(filter);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(filter);
    filter.connect(env);
    env.connect(this.hallBus);

    osc.start(start);
    shimmer.start(start);
    osc.stop(start + 1.7);
    shimmer.stop(start + 1.7);
  }

  /**
   * Soft Orchestral Timpani / Daf Downbeat Swell
   */
  playTimpaniSwell() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.55);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.14, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0005, now + 1.25);

    osc.connect(env);
    env.connect(this.hallBus);
    osc.start(now);
    osc.stop(now + 1.3);
  }

  schedulePhrase() {
    if (!this.isPlaying || this.mode !== 'symphony') return;
    const prog = this.symphonyProgressions[this.phraseStep % this.symphonyProgressions.length];
    this.phraseStep += 1;

    const phraseDuration = 5.8;
    this.playStringChord(prog.bass, prog.chord, phraseDuration + 0.8);
    this.playTimpaniSwell();

    // Lyrical Ney melody across the phrase
    prog.ney.forEach((noteFreq, i) => {
      this.playNeyNote(noteFreq, 0.55 + i * 1.25, 1.35);
    });

    // Gentle Santoor arpeggio cascade
    prog.chord.forEach((freq, i) => {
      this.playSantoorNote(freq * 2, 0.2 + i * 0.28);
    });

    this.phraseTimer = window.setTimeout(() => this.schedulePhrase(), phraseDuration * 1000);
  }

  /**
   * Warm Concert Grand Piano Voice with Felt-Hammer Strike & String Unison Detune
   */
  playPianoNote(freq, startOffset = 0, duration = 2.4, velocity = 0.82) {
    if (!this.ctx || !this.isPlaying) return;
    const start = this.ctx.currentTime + startOffset;

    const fundA = this.ctx.createOscillator();
    const fundB = this.ctx.createOscillator();
    const harm2 = this.ctx.createOscillator();
    const harm3 = this.ctx.createOscillator();

    fundA.type = 'triangle';
    fundB.type = 'sine';
    harm2.type = 'sine';
    harm3.type = 'sine';

    fundA.frequency.setValueAtTime(freq, start);
    fundB.frequency.setValueAtTime(freq, start);
    fundB.detune.setValueAtTime(3.2, start);
    harm2.frequency.setValueAtTime(freq * 2, start);
    harm3.frequency.setValueAtTime(freq * 3, start);

    const gA = this.ctx.createGain();
    const gB = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    const g3 = this.ctx.createGain();
    gA.gain.value = 0.56;
    gB.gain.value = 0.48;
    g2.gain.value = 0.26;
    g3.gain.value = 0.08;

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.Q.value = 0.7;
    const peakCut = Math.min(4800, 1250 + velocity * 2600);
    lowpass.frequency.setValueAtTime(peakCut, start);
    lowpass.frequency.exponentialRampToValueAtTime(380, start + Math.min(duration, 1.7));

    const env = this.ctx.createGain();
    const amp = 0.085 * velocity;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(amp, start + 0.012);
    env.gain.exponentialRampToValueAtTime(amp * 0.42, start + 0.45);
    env.gain.exponentialRampToValueAtTime(0.0004, start + duration);

    fundA.connect(gA);
    fundB.connect(gB);
    harm2.connect(g2);
    harm3.connect(g3);
    gA.connect(lowpass);
    gB.connect(lowpass);
    g2.connect(lowpass);
    g3.connect(lowpass);
    lowpass.connect(env);
    env.connect(this.hallBus);

    [fundA, fundB, harm2, harm3].forEach((osc) => {
      osc.start(start);
      osc.stop(start + duration + 0.08);
    });
  }

  schedulePianoBar() {
    if (!this.isPlaying || this.mode !== 'piano') return;
    const bar = this.pianoNocturneBars[this.pianoStep % this.pianoNocturneBars.length];
    this.pianoStep += 1;

    const barDur = 4.4;
    const stepTime = barDur / bar.arp.length;

    bar.arp.forEach((freq, idx) => {
      const rubato = (idx === 0 ? 0 : (Math.random() - 0.5) * 0.014);
      const vel = (idx === 0 ? 0.85 : 0.62) * 0.92;
      this.playPianoNote(freq, Math.max(0, idx * stepTime + rubato), 2.5, vel);
    });

    bar.melody.forEach((note) => {
      const rubato = (Math.random() - 0.5) * 0.018;
      this.playPianoNote(note.f, Math.max(0, note.t + rubato), note.d, note.v);
    });

    this.phraseTimer = window.setTimeout(
      () => this.schedulePianoBar(),
      barDur * 1000
    );
  }

  clearPlaybackTimers() {
    window.clearTimeout(this.phraseTimer);
    window.clearTimeout(this.arpeggioTimer);
  }

  async setMode(nextMode) {
    const resolvedKey = AUDIO_MODES[nextMode] ? nextMode : 'off';
    if (resolvedKey !== 'off') {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
    }

    this.clearPlaybackTimers();
    this.mode = resolvedKey;
    this.isPlaying = resolvedKey !== 'off';

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.isPlaying ? 0.78 : 0.0, now, this.isPlaying ? 0.42 : 0.25);
    }

    if (this.mode === 'symphony') {
      this.schedulePhrase();
    } else if (this.mode === 'piano') {
      this.schedulePianoBar();
    }

    if (resolvedKey === 'off' && !this.isRaining && this.ctx && this.waterGain) {
      const now = this.ctx.currentTime;
      this.waterGain.gain.cancelScheduledValues(now);
      this.waterGain.gain.setTargetAtTime(0.0, now, 0.25);
    }

    return AUDIO_MODES[this.mode];
  }

  async cycleMode() {
    const idx = AUDIO_MODE_ORDER.indexOf(this.mode);
    const nextKey = AUDIO_MODE_ORDER[(idx + 1) % AUDIO_MODE_ORDER.length];
    return this.setMode(nextKey);
  }

  async toggle() {
    const nextKey = this.isPlaying ? 'off' : 'symphony';
    const info = await this.setMode(nextKey);
    return info.active;
  }

  async setRain(enabled) {
    this.init();
    if (!this.ctx || !this.rainGain) return false;
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    this.isRaining = Boolean(enabled);
    const now = this.ctx.currentTime;
    this.rainGain.gain.cancelScheduledValues(now);
    this.rainGain.gain.setTargetAtTime(this.isRaining ? 0.24 : 0.0, now, 0.45);
    return this.isRaining;
  }

  /**
   * Soft Cobblestone Footstep Sound when walking in First-Person Mode
   */
  playFootstep() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (!this.isPlaying && !this.isRaining) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(105 + Math.random() * 18, now);
    osc.frequency.exponentialRampToValueAtTime(44, now + 0.065);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0004, now + 0.075);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  /**
   * Soft Nightingale / Garden Songbird Chirp (آوای بلبل و پرندگان باغ‌های شیراز)
   */
  playGardenBirdChirp(strength = 1) {
    if (!this.ctx || this.ctx.state !== 'running' || !this.hallBus) return;
    const now = this.ctx.currentTime;
    const notes = 2 + Math.floor(Math.random() * 2);
    const baseFreq = 1950 + Math.random() * 950;

    for (let i = 0; i < notes; i++) {
      const start = now + i * (0.11 + Math.random() * 0.05);
      const dur = 0.08 + Math.random() * 0.06;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      const f0 = baseFreq + i * 190;
      osc.frequency.setValueAtTime(f0, start);
      osc.frequency.exponentialRampToValueAtTime(f0 * (1.14 + Math.random() * 0.14), start + dur * 0.6);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.94, start + dur);

      const env = this.ctx.createGain();
      const peak = Math.min(0.036, 0.022 * strength);
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(peak, start + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0004, start + dur);

      osc.connect(env);
      env.connect(this.hallBus);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    }
  }

  /**
   * Modulates river/waterfall rushing and garden birds based on camera proximity
   */
  updateSpatialEnvironment({
    riverFactor = 0,
    waterfallFactor = 0,
    gardenFactor = 0,
    isNight = false,
    season = 'spring',
  } = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const active = this.isPlaying || this.isRaining;
    const now = this.ctx.currentTime;

    if (this.waterGain && this.waterFilter) {
      const waterMix = Math.min(1, riverFactor * 0.65 + waterfallFactor * 1.15);
      const modeScale = this.mode === 'nature' ? 0.17 : 0.085;
      const targetWater = active ? waterMix * modeScale : 0.0;
      this.waterGain.gain.setTargetAtTime(targetWater, now, 0.35);
      this.waterFilter.frequency.setTargetAtTime(440 + waterfallFactor * 620, now, 0.35);
    }

    if (
      active &&
      !isNight &&
      !this.isRaining &&
      season !== 'winter' &&
      gardenFactor > 0.2 &&
      now >= this.nextBirdTime
    ) {
      this.playGardenBirdChirp(gardenFactor * (this.mode === 'nature' ? 1.2 : 0.8));
      this.nextBirdTime = now + 2.4 + Math.random() * 3.2;
    }
  }
}
