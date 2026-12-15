/**
 * Shiraz Multi-Track Audio Engine:
 * 1. Instrumental Concert Piano Nocturne (پیانو بی‌کلام)
 * 2. Grand Orchestral Symphony (سمفونی)
 * 3. Traditional Persian Ensemble in Classic Shajarian Style (سازهای سنتی — تار، سنتور، نی، کمانچه و تنبک)
 * 4. Shiraz Nature Soundscape (طبیعت و آبشار)
 * Plus independent procedural Spring Rain layer & cobblestone footsteps.
 */

export const AUDIO_MODES = {
  off: {
    key: 'off',
    label: 'نوای شیراز',
    active: false,
    announcement: 'پخش موسیقی متوقف شد',
  },
  piano: {
    key: 'piano',
    label: 'نوا: پیانو بی‌کلام',
    active: true,
    announcement: 'موسیقی پیانو بی‌کلام در حال پخش است',
  },
  symphony: {
    key: 'symphony',
    label: 'نوا: سمفونی',
    active: true,
    announcement: 'موسیقی سمفونی ارکسترال در حال پخش است',
  },
  traditional: {
    key: 'traditional',
    label: 'نوا: سنتی (شجریان بی‌کلام)',
    active: true,
    announcement: 'نوای سازهای سنتی (تار، سنتور، نی، کمانچه و تنبک) در حال پخش است',
  },
  nature: {
    key: 'nature',
    label: 'نوا: طبیعت و آبشار',
    active: true,
    announcement: 'صدای زنده رودخانه، آبشار و پرندگان باغ‌های شیراز فعال شد',
  },
};

const AUDIO_MODE_ORDER = ['off', 'piano', 'symphony', 'traditional', 'nature'];

export class PersianAmbience {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.rainGain = null;
    this.waterGain = null;
    this.waterFilter = null;
    this.hallBus = null;
    this.noiseBuffer = null;
    this.mode = 'off';
    this.isPlaying = false;
    this.isRaining = false;
    this.phraseTimer = null;
    this.arpeggioTimer = null;
    this.phraseStep = 0;
    this.pianoStep = 0;
    this.traditionalStep = 0;
    this.nextBirdTime = 0;

    // Track 1: Lyrical Instrumental Grand Piano in D Minor / Shiraz Nocturne (rolling 6/8 arpeggios + singing melody)
    this.pianoNocturneBars = [
      {
        arp: [146.83, 220.0, 293.66, 349.23, 440.0, 349.23],
        melody: [
          { f: 587.33, t: 0.0, d: 1.85, v: 0.9 },
          { f: 659.25, t: 1.35, d: 1.15, v: 0.82 },
          { f: 698.46, t: 2.1, d: 2.05, v: 0.95 },
          { f: 659.25, t: 3.45, d: 1.45, v: 0.78 },
        ],
      },
      {
        arp: [116.54, 174.61, 233.08, 293.66, 349.23, 293.66],
        melody: [
          { f: 587.33, t: 0.0, d: 1.55, v: 0.86 },
          { f: 523.25, t: 1.35, d: 1.25, v: 0.8 },
          { f: 466.16, t: 2.1, d: 1.95, v: 0.88 },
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

    // Track 2: Grand Orchestral Symphony (Strings, Cello, Horn & Harp Swells)
    this.symphonyProgressions = [
      {
        bass: 65.41, // C2
        chord: [130.81, 196.0, 261.63, 329.63, 392.0],
        horn: [392.0, 440.0, 523.25, 493.88],
        harp: [261.63, 329.63, 392.0, 523.25, 659.25],
      },
      {
        bass: 87.31, // F2
        chord: [174.61, 220.0, 261.63, 349.23, 440.0],
        horn: [440.0, 523.25, 587.33, 523.25],
        harp: [174.61, 261.63, 349.23, 440.0, 523.25],
      },
      {
        bass: 73.42, // D2
        chord: [146.83, 220.0, 293.66, 349.23, 440.0],
        horn: [523.25, 493.88, 440.0, 392.0],
        harp: [293.66, 349.23, 440.0, 587.33, 698.46],
      },
      {
        bass: 98.0, // G2
        chord: [196.0, 246.94, 293.66, 392.0, 493.88],
        horn: [493.88, 440.0, 392.0, 329.63],
        harp: [196.0, 293.66, 392.0, 493.88, 587.33],
      },
    ];

    // Track 3: Traditional Iranian Dastgah Ensemble (دشتی / اصفهان / همایون با سازهای اصیل سنتی: تار، سنتور، نی، کمانچه و تنبک)
    // Includes authentic Persian quarter-tone pitches (E-koron ~ 318Hz / B-koron ~ 478Hz)
    this.traditionalPhrases = [
      {
        drone: 146.83, // D3 (Shahed / Ist of Bayat-e Isfahan / Homayoun color)
        kamancheh: [293.66, 349.23, 318.2], // Bowed sustain with quarter-tone inflection
        santurArp: [293.66, 349.23, 440.0, 478.5, 587.33, 478.5, 440.0, 349.23],
        tarNotes: [
          { f: 440.0, t: 0.0, d: 0.72, slide: 0.96, riz: false },
          { f: 478.5, t: 0.55, d: 0.65, slide: 0.98, riz: false }, // B-koron
          { f: 587.33, t: 1.05, d: 1.15, slide: 0.97, riz: true },
          { f: 523.25, t: 2.15, d: 0.75, slide: 1.02, riz: false },
          { f: 478.5, t: 2.75, d: 0.7, slide: 1.0, riz: false },
          { f: 440.0, t: 3.35, d: 1.45, slide: 0.98, riz: true },
        ],
        neyNotes: [
          { f: 587.33, t: 0.4, d: 1.65, tahrir: true },
          { f: 440.0, t: 3.2, d: 1.75, tahrir: true },
        ],
        tombakPattern: [
          { t: 0.0, type: 'tom' },
          { t: 0.65, type: 'bak' },
          { t: 1.3, type: 'bak' },
          { t: 1.95, type: 'tom' },
          { t: 2.6, type: 'tom' },
          { t: 3.25, type: 'bak' },
          { t: 3.9, type: 'tom' },
          { t: 4.55, type: 'bak' },
        ],
      },
      {
        drone: 146.83, // D3
        kamancheh: [349.23, 392.0, 349.23],
        santurArp: [349.23, 440.0, 478.5, 587.33, 659.25, 587.33, 478.5, 440.0],
        tarNotes: [
          { f: 349.23, t: 0.0, d: 0.65, slide: 0.97, riz: false },
          { f: 392.0, t: 0.52, d: 0.7, slide: 0.96, riz: false },
          { f: 440.0, t: 1.08, d: 1.1, slide: 0.98, riz: true },
          { f: 392.0, t: 2.2, d: 0.68, slide: 1.02, riz: false },
          { f: 349.23, t: 2.75, d: 0.72, slide: 1.02, riz: false },
          { f: 318.2, t: 3.35, d: 0.65, slide: 1.0, riz: false }, // E-koron
          { f: 293.66, t: 3.95, d: 1.45, slide: 0.97, riz: true },
        ],
        neyNotes: [
          { f: 440.0, t: 0.25, d: 1.55, tahrir: false },
          { f: 392.0, t: 2.05, d: 1.45, tahrir: true },
          { f: 293.66, t: 3.85, d: 1.55, tahrir: true },
        ],
        tombakPattern: [
          { t: 0.0, type: 'tom' },
          { t: 0.65, type: 'bak' },
          { t: 1.3, type: 'tom' },
          { t: 1.95, type: 'bak' },
          { t: 2.6, type: 'tom' },
          { t: 3.25, type: 'bak' },
          { t: 3.9, type: 'bak' },
          { t: 4.55, type: 'tom' },
        ],
      },
      {
        drone: 196.0, // G3 (Ouj transition)
        kamancheh: [392.0, 440.0, 478.5],
        santurArp: [392.0, 478.5, 587.33, 698.46, 783.99, 698.46, 587.33, 478.5],
        tarNotes: [
          { f: 587.33, t: 0.0, d: 0.85, slide: 0.97, riz: true },
          { f: 659.25, t: 0.85, d: 0.7, slide: 0.98, riz: false },
          { f: 698.46, t: 1.45, d: 1.1, slide: 0.98, riz: true },
          { f: 659.25, t: 2.55, d: 0.65, slide: 1.02, riz: false },
          { f: 587.33, t: 3.1, d: 0.72, slide: 1.02, riz: false },
          { f: 478.5, t: 3.7, d: 0.75, slide: 1.01, riz: false },
          { f: 440.0, t: 4.3, d: 1.25, slide: 0.98, riz: true },
        ],
        neyNotes: [
          { f: 698.46, t: 1.2, d: 1.85, tahrir: true },
          { f: 440.0, t: 4.05, d: 1.5, tahrir: true },
        ],
        tombakPattern: [
          { t: 0.0, type: 'tom' },
          { t: 0.65, type: 'bak' },
          { t: 1.3, type: 'bak' },
          { t: 1.95, type: 'tom' },
          { t: 2.6, type: 'bak' },
          { t: 3.25, type: 'tom' },
          { t: 3.9, type: 'bak' },
          { t: 4.55, type: 'bak' },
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

    // Gentle mastering compressor to keep ensembles smooth and musical
    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.ratio.value = 3;
    this.masterGain.connect(compressor);
    compressor.connect(this.ctx.destination);

    // Reusable 2-second pink noise buffer (Rain, Water & Breath filter source)
    const noiseLen = this.ctx.sampleRate * 2;
    const noiseBuf = this.ctx.createBuffer(1, noiseLen, this.ctx.sampleRate);
    const noiseData = noiseBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < noiseLen; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      noiseData[i] = lastOut * 2.4;
    }
    this.noiseBuffer = noiseBuf;

    // Independent Ambient Spring Rain Audio Layer
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.0;
    this.rainGain.connect(compressor);

    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = noiseBuf;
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
    waterSrc.buffer = noiseBuf;
    waterSrc.loop = true;
    waterSrc.connect(streamFilter);
    streamFilter.connect(this.waterGain);
    waterSrc.start();

    // Concert Hall / Traditional Acoustic Room Multi-Tap Reverb Bus
    this.hallBus = this.ctx.createGain();
    this.hallBus.gain.value = 0.48;

    const dryGain = this.ctx.createGain();
    dryGain.gain.value = 0.72;
    this.hallBus.connect(dryGain);
    dryGain.connect(this.masterGain);

    const delayTimes = [0.09, 0.17, 0.29, 0.41];
    delayTimes.forEach((dt, i) => {
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = dt;

      const damp = this.ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 1900 - i * 240;

      const fb = this.ctx.createGain();
      fb.gain.value = 0.31;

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
   * Track 1: Warm Concert Grand Piano Voice (Felt-Hammer Strike + String Resonance)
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
    const amp = 0.09 * velocity;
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
      const rubato = idx === 0 ? 0 : (Math.random() - 0.5) * 0.014;
      const vel = (idx === 0 ? 0.85 : 0.62) * 0.92;
      this.playPianoNote(freq, Math.max(0, idx * stepTime + rubato), 2.5, vel);
    });

    bar.melody.forEach((note) => {
      const rubato = (Math.random() - 0.5) * 0.018;
      this.playPianoNote(note.f, Math.max(0, note.t + rubato), note.d, note.v);
    });

    this.phraseTimer = window.setTimeout(() => this.schedulePianoBar(), barDur * 1000);
  }

  /**
   * Track 2: Grand Orchestral Symphony Voices (Strings, Cello, French Horn & Harp)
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

    // Rich detuned orchestral string ensemble
    chordFreqs.forEach((freq, idx) => {
      [-0.38, 0.38].forEach((detuneCents) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(detuneCents * 12, now);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(750, now);
        filter.frequency.linearRampToValueAtTime(1550, now + duration * 0.45);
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

  playHornNote(freq, startOffset, duration = 1.6) {
    if (!this.ctx || !this.isPlaying) return;
    const start = this.ctx.currentTime + startOffset;

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, start);
    filter.frequency.linearRampToValueAtTime(1250, start + 0.35);
    filter.frequency.exponentialRampToValueAtTime(520, start + duration);
    filter.Q.value = 1.4;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.055, start + 0.22);
    env.gain.setValueAtTime(0.048, start + duration - 0.38);
    env.gain.exponentialRampToValueAtTime(0.0004, start + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.hallBus);
    osc.start(start);
    osc.stop(start + duration + 0.06);
  }

  playHarpNote(freq, startOffset) {
    if (!this.ctx || !this.isPlaying) return;
    const start = this.ctx.currentTime + startOffset;

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, start);
    filter.frequency.exponentialRampToValueAtTime(480, start + 1.4);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.05, start + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0004, start + 1.8);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.hallBus);
    osc.start(start);
    osc.stop(start + 1.9);
  }

  playTimpaniSwell() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(88, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.58);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.14, now + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0005, now + 1.3);

    osc.connect(env);
    env.connect(this.hallBus);
    osc.start(now);
    osc.stop(now + 1.35);
  }

  scheduleSymphonyPhrase() {
    if (!this.isPlaying || this.mode !== 'symphony') return;
    const prog = this.symphonyProgressions[this.phraseStep % this.symphonyProgressions.length];
    this.phraseStep += 1;

    const phraseDuration = 5.6;
    this.playStringChord(prog.bass, prog.chord, phraseDuration + 0.8);
    this.playTimpaniSwell();

    prog.horn.forEach((freq, i) => {
      this.playHornNote(freq, 0.5 + i * 1.25, 1.45);
    });

    prog.harp.forEach((freq, i) => {
      this.playHarpNote(freq, 0.18 + i * 0.24);
    });

    this.phraseTimer = window.setTimeout(() => this.scheduleSymphonyPhrase(), phraseDuration * 1000);
  }

  /**
   * Track 3: Traditional Persian Ensemble (سازهای سنتی داخل موسیقی‌های شجریان — تار، سنتور، نی، کمانچه و تنبک)
   */
  playTarPluck(freq, startOffset, duration = 0.85, { slideFrom = 1, riz = false } = {}) {
    if (!this.ctx || !this.isPlaying) return;
    const strokes = riz ? [0, 0.09, 0.18, 0.27] : [0];

    strokes.forEach((subDelay, sIdx) => {
      const start = this.ctx.currentTime + startOffset + subDelay;
      const strokeDur = riz && sIdx < strokes.length - 1 ? 0.14 : Math.max(0.28, duration - subDelay);

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';

      const initFreq = sIdx === 0 && slideFrom !== 1 ? freq * slideFrom : freq;
      osc1.frequency.setValueAtTime(initFreq, start);
      osc2.frequency.setValueAtTime(initFreq * 2, start);
      if (sIdx === 0 && slideFrom !== 1) {
        osc1.frequency.exponentialRampToValueAtTime(freq, start + 0.075);
        osc2.frequency.exponentialRampToValueAtTime(freq * 2, start + 0.075);
      }

      // Skin-bridge Tar resonance peaks (~820Hz & ~1950Hz)
      const bodyFilter = this.ctx.createBiquadFilter();
      bodyFilter.type = 'bandpass';
      bodyFilter.frequency.setValueAtTime(Math.min(2600, freq * 2.1), start);
      bodyFilter.Q.value = 1.65;

      const g2 = this.ctx.createGain();
      g2.gain.value = 0.28;

      const env = this.ctx.createGain();
      const peak = riz && sIdx < strokes.length - 1 ? 0.055 : 0.088;
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(peak, start + 0.008);
      env.gain.exponentialRampToValueAtTime(peak * 0.36, start + Math.min(0.18, strokeDur * 0.4));
      env.gain.exponentialRampToValueAtTime(0.0004, start + strokeDur);

      osc1.connect(bodyFilter);
      osc2.connect(g2);
      g2.connect(bodyFilter);
      bodyFilter.connect(env);
      env.connect(this.hallBus);

      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + strokeDur + 0.04);
      osc2.stop(start + strokeDur + 0.04);
    });
  }

  playSantoorNote(freq, startOffset) {
    if (!this.ctx || !this.isPlaying) return;
    const start = this.ctx.currentTime + startOffset;

    const oscA = this.ctx.createOscillator();
    const oscB = this.ctx.createOscillator();
    const shimmer = this.ctx.createOscillator();

    oscA.type = 'triangle';
    oscB.type = 'triangle';
    shimmer.type = 'sine';

    oscA.frequency.setValueAtTime(freq, start);
    oscB.frequency.setValueAtTime(freq, start);
    oscB.detune.setValueAtTime(4.5, start); // Classic hammered twin-string chorus
    shimmer.frequency.setValueAtTime(freq * 2, start);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3400, start);
    filter.frequency.exponentialRampToValueAtTime(620, start + 1.45);

    const shimmerGain = this.ctx.createGain();
    shimmerGain.gain.value = 0.32;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.048, start + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0004, start + 1.65);

    oscA.connect(filter);
    oscB.connect(filter);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(filter);
    filter.connect(env);
    env.connect(this.hallBus);

    [oscA, oscB, shimmer].forEach((o) => {
      o.start(start);
      o.stop(start + 1.75);
    });
  }

  playNeyNote(freq, startOffset, duration = 1.65, tahrir = false) {
    if (!this.ctx || !this.isPlaying) return;
    const start = this.ctx.currentTime + startOffset;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.985, start);
    osc.frequency.exponentialRampToValueAtTime(freq, start + 0.14);

    // Traditional Persian Ney Vibrato & Tahrir Ornament
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = tahrir ? 7.2 : 5.1;
    lfoGain.gain.value = tahrir ? 6.5 : 3.0;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const overtone = this.ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, start);
    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.16;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * 1.4, start);
    filter.Q.value = 1.15;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.072, start + 0.24);
    env.gain.setValueAtTime(0.065, start + duration - 0.42);
    env.gain.exponentialRampToValueAtTime(0.0005, start + duration);

    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);

    // Subtle reed breath air noise
    if (this.noiseBuffer) {
      const breathSrc = this.ctx.createBufferSource();
      breathSrc.buffer = this.noiseBuffer;
      breathSrc.loop = true;
      const breathFilter = this.ctx.createBiquadFilter();
      breathFilter.type = 'bandpass';
      breathFilter.frequency.value = freq * 2.1;
      breathFilter.Q.value = 3.2;
      const breathGain = this.ctx.createGain();
      breathGain.gain.value = 0.042;
      breathSrc.connect(breathFilter);
      breathFilter.connect(breathGain);
      breathGain.connect(env);
      breathSrc.start(start);
      breathSrc.stop(start + duration + 0.05);
    }

    filter.connect(env);
    env.connect(this.hallBus);

    lfo.start(start);
    osc.start(start);
    overtone.start(start);
    lfo.stop(start + duration + 0.05);
    osc.stop(start + duration + 0.05);
    overtone.stop(start + duration + 0.05);
  }

  playKamanchehChord(droneFreq, chordNotes, duration = 5.4) {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;

    [droneFreq, ...chordNotes].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 4.4 + idx * 0.2;
      lfoGain.gain.value = idx === 0 ? 0.6 : 1.6;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const formant = this.ctx.createBiquadFilter();
      formant.type = 'bandpass';
      formant.frequency.value = idx === 0 ? 480 : 1080;
      formant.Q.value = 0.9;

      const env = this.ctx.createGain();
      const peak = idx === 0 ? 0.072 : 0.024;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + 1.1);
      env.gain.setValueAtTime(peak * 0.9, now + duration - 1.3);
      env.gain.exponentialRampToValueAtTime(0.0004, now + duration);

      osc.connect(formant);
      formant.connect(env);
      env.connect(this.hallBus);

      lfo.start(now);
      osc.start(now);
      lfo.stop(now + duration + 0.08);
      osc.stop(now + duration + 0.08);
    });
  }

  playTombakHit(startOffset, type = 'tom') {
    if (!this.ctx || !this.isPlaying) return;
    const start = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    osc.type = type === 'tom' ? 'sine' : 'triangle';

    if (type === 'tom') {
      osc.frequency.setValueAtTime(118, start);
      osc.frequency.exponentialRampToValueAtTime(58, start + 0.18);
    } else {
      osc.frequency.setValueAtTime(340, start);
      osc.frequency.exponentialRampToValueAtTime(195, start + 0.08);
    }

    const env = this.ctx.createGain();
    const peak = type === 'tom' ? 0.11 : 0.048;
    const dur = type === 'tom' ? 0.24 : 0.11;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peak, start + 0.007);
    env.gain.exponentialRampToValueAtTime(0.0004, start + dur);

    osc.connect(env);
    env.connect(this.hallBus);
    osc.start(start);
    osc.stop(start + dur + 0.03);
  }

  scheduleTraditionalPhrase() {
    if (!this.isPlaying || this.mode !== 'traditional') return;
    const p = this.traditionalPhrases[this.traditionalStep % this.traditionalPhrases.length];
    this.traditionalStep += 1;

    const phraseDur = 5.2;
    this.playKamanchehChord(p.drone, p.kamancheh, phraseDur + 0.5);

    p.santurArp.forEach((freq, i) => {
      this.playSantoorNote(freq, 0.14 + i * 0.62);
    });

    p.tarNotes.forEach((n) => {
      this.playTarPluck(n.f, n.t, n.d, { slideFrom: n.slide, riz: n.riz });
    });

    p.neyNotes.forEach((n) => {
      this.playNeyNote(n.f, n.t, n.d, n.tahrir);
    });

    p.tombakPattern.forEach((hit) => {
      this.playTombakHit(hit.t, hit.type);
    });

    this.phraseTimer = window.setTimeout(() => this.scheduleTraditionalPhrase(), phraseDur * 1000);
  }

  /**
   * Subtle acoustic Santur flourish when opening a Divan-e Hafez Fal
   */
  async playFalChime() {
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      const notes = [293.66, 349.23, 440.0, 587.33];
      notes.forEach((f, idx) => {
        const start = this.ctx.currentTime + idx * 0.085;
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, start);
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, start);
        env.gain.linearRampToValueAtTime(0.045, start + 0.01);
        env.gain.exponentialRampToValueAtTime(0.0004, start + 1.15);
        osc.connect(env);
        env.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 1.2);
      });
    } catch {
      /* Ignore gesture-blocked chime safely */
    }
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

    if (this.mode === 'piano') {
      this.schedulePianoBar();
    } else if (this.mode === 'symphony') {
      this.scheduleSymphonyPhrase();
    } else if (this.mode === 'traditional') {
      this.scheduleTraditionalPhrase();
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
    const nextKey = this.isPlaying ? 'off' : 'piano';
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
