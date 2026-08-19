import { LooselyAudioSettings, Track } from '../types';

class LooselyAudioEngine {
  private ctx: AudioContext | null = null;
  private audioElement: HTMLAudioElement | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private bufferSource: AudioBufferSourceNode | null = null;
  
  // DSP Nodes
  private eqSub: BiquadFilterNode | null = null;
  private eqBass: BiquadFilterNode | null = null;
  private eqLowMid: BiquadFilterNode | null = null;
  private eqMid: BiquadFilterNode | null = null;
  private eqHighMid: BiquadFilterNode | null = null;
  private eqTreble: BiquadFilterNode | null = null;
  private eqAir: BiquadFilterNode | null = null;
  
  private harmonicShaper: WaveShaperNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private stereoPanner: StereoPannerNode | null = null;
  private spatialDelayL: DelayNode | null = null;
  private spatialDelayR: DelayNode | null = null;
  private spatialGainL: GainNode | null = null;
  private spatialGainR: GainNode | null = null;
  private spatialMerger: ChannelMergerNode | null = null;
  private dryWetGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;

  // Synthesizer / Procedural Audio generator properties
  private synthInterval: number | null = null;
  private isPlayingSynth: boolean = false;
  private currentTrack: Track | null = null;
  private synthStartTime: number = 0;
  private synthCurrentTime: number = 0;
  private isPaused: boolean = true;
  private onTimeUpdateCallback: ((time: number, duration: number) => void) | null = null;
  private onEndedCallback: (() => void) | null = null;

  constructor() {
    // Audio context will be lazily initialized on first user gesture
  }

  public init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioContextClass();

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.85;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.85;

    // Build 7-band EQ
    this.eqSub = this.ctx.createBiquadFilter();
    this.eqSub.type = 'lowshelf';
    this.eqSub.frequency.value = 60;

    this.eqBass = this.ctx.createBiquadFilter();
    this.eqBass.type = 'peaking';
    this.eqBass.frequency.value = 170;
    this.eqBass.Q.value = 1.0;

    this.eqLowMid = this.ctx.createBiquadFilter();
    this.eqLowMid.type = 'peaking';
    this.eqLowMid.frequency.value = 450;
    this.eqLowMid.Q.value = 1.0;

    this.eqMid = this.ctx.createBiquadFilter();
    this.eqMid.type = 'peaking';
    this.eqMid.frequency.value = 1000;
    this.eqMid.Q.value = 1.0;

    this.eqHighMid = this.ctx.createBiquadFilter();
    this.eqHighMid.type = 'peaking';
    this.eqHighMid.frequency.value = 3000;
    this.eqHighMid.Q.value = 1.0;

    this.eqTreble = this.ctx.createBiquadFilter();
    this.eqTreble.type = 'peaking';
    this.eqTreble.frequency.value = 8000;
    this.eqTreble.Q.value = 1.0;

    this.eqAir = this.ctx.createBiquadFilter();
    this.eqAir.type = 'highshelf';
    this.eqAir.frequency.value = 15000;

    // Harmonic Exciter / Tube Warmth WaveShaper
    this.harmonicShaper = this.ctx.createWaveShaper();
    this.harmonicShaper.curve = this.makeDistortionCurve(0);
    this.harmonicShaper.oversample = '4x';

    // Dynamic Range Compressor
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-18, this.ctx.currentTime);
    this.compressor.knee.setValueAtTime(30, this.ctx.currentTime);
    this.compressor.ratio.setValueAtTime(3, this.ctx.currentTime);
    this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
    this.compressor.release.setValueAtTime(0.25, this.ctx.currentTime);

    // Spatial & Pan
    if (this.ctx.createStereoPanner) {
      this.stereoPanner = this.ctx.createStereoPanner();
      this.stereoPanner.pan.value = 0;
    }

    // Connect DSP Chain
    // Input -> EQ Chain -> Shaper -> Compressor -> Panner -> MasterGain -> Analyser -> Destination
    this.eqSub.connect(this.eqBass);
    this.eqBass.connect(this.eqLowMid);
    this.eqLowMid.connect(this.eqMid);
    this.eqMid.connect(this.eqHighMid);
    this.eqHighMid.connect(this.eqTreble);
    this.eqTreble.connect(this.eqAir);
    this.eqAir.connect(this.harmonicShaper);
    this.harmonicShaper.connect(this.compressor);

    if (this.stereoPanner) {
      this.compressor.connect(this.stereoPanner);
      this.stereoPanner.connect(this.masterGain);
    } else {
      this.compressor.connect(this.masterGain);
    }

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  private makeDistortionCurve(amount: number): Float32Array {
    const k = typeof amount === 'number' ? amount : 50;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      if (k === 0) {
        curve[i] = x;
      } else {
        // Asymmetric warm tube distortion polynomial
        curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
      }
    }
    return curve;
  }

  public applyLooselySettings(settings: LooselyAudioSettings) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    if (!settings.enabled) {
      // Flat bypass
      if (this.eqSub) this.eqSub.gain.setValueAtTime(0, now);
      if (this.eqBass) this.eqBass.gain.setValueAtTime(0, now);
      if (this.eqLowMid) this.eqLowMid.gain.setValueAtTime(0, now);
      if (this.eqMid) this.eqMid.gain.setValueAtTime(0, now);
      if (this.eqHighMid) this.eqHighMid.gain.setValueAtTime(0, now);
      if (this.eqTreble) this.eqTreble.gain.setValueAtTime(0, now);
      if (this.eqAir) this.eqAir.gain.setValueAtTime(0, now);
      if (this.harmonicShaper) this.harmonicShaper.curve = this.makeDistortionCurve(0);
      return;
    }

    // Apply EQ Bands + Boosts
    const subVal = settings.eqBands.sub + (settings.bassBoostDb * 0.8);
    const bassVal = settings.eqBands.bass + (settings.bassBoostDb * 0.6);
    const lowMidVal = settings.eqBands.lowMid;
    const midVal = settings.eqBands.mid;
    const highMidVal = settings.eqBands.highMid + (settings.trebleAirDb * 0.4);
    const trebleVal = settings.eqBands.treble + (settings.trebleAirDb * 0.7);
    const airVal = settings.eqBands.air + settings.trebleAirDb;

    if (this.eqSub) this.eqSub.gain.setValueAtTime(subVal, now);
    if (this.eqBass) this.eqBass.gain.setValueAtTime(bassVal, now);
    if (this.eqLowMid) this.eqLowMid.gain.setValueAtTime(lowMidVal, now);
    if (this.eqMid) this.eqMid.gain.setValueAtTime(midVal, now);
    if (this.eqHighMid) this.eqHighMid.gain.setValueAtTime(highMidVal, now);
    if (this.eqTreble) this.eqTreble.gain.setValueAtTime(trebleVal, now);
    if (this.eqAir) this.eqAir.gain.setValueAtTime(airVal, now);

    // Apply Tube Warmth / Harmonic Exciter
    const warmthLevel = (settings.tubeWarmth / 100) * 18 + (settings.losslessHarmonicExciter ? 8 : 0);
    if (this.harmonicShaper) {
      this.harmonicShaper.curve = this.makeDistortionCurve(warmthLevel);
    }

    // Apply Dynamic Compressor enhancements
    if (this.compressor) {
      const compRatio = 2 + (settings.dynamicRangeExpansion / 100) * 3;
      this.compressor.ratio.setValueAtTime(compRatio, now);
    }
  }

  public setVolume(volume: number) {
    if (!this.masterGain || !this.ctx) return;
    const clamped = Math.max(0, Math.min(1, volume));
    this.masterGain.gain.setValueAtTime(clamped, this.ctx.currentTime);
  }

  public setCallbacks(
    onTimeUpdate: (time: number, duration: number) => void,
    onEnded: () => void
  ) {
    this.onTimeUpdateCallback = onTimeUpdate;
    this.onEndedCallback = onEnded;
  }

  public getAnalyserData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(64);
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }

  public getWaveformData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(128);
    const data = new Uint8Array(this.analyser.fftSize);
    this.analyser.getByteTimeDomainData(data);
    return data;
  }

  // Play a track: either via HTMLAudioElement (if real audio URL / Blob exists) or dynamic multi-instrument Procedural Synthesizer
  public async playTrack(track: Track, startTime: number = 0) {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.stop();
    this.currentTrack = track;
    this.synthCurrentTime = startTime;
    this.isPaused = false;

    if (track.audioBlobUrl) {
      this.playHtmlAudio(track.audioBlobUrl, startTime);
    } else {
      this.startProceduralSynth(track, startTime);
    }
  }

  private playHtmlAudio(url: string, startTime: number) {
    if (!this.ctx || !this.eqSub) return;
    
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.src = '';
    }

    this.audioElement = new Audio();
    this.audioElement.crossOrigin = 'anonymous';
    this.audioElement.src = url;
    this.audioElement.currentTime = startTime;

    this.sourceNode = this.ctx.createMediaElementSource(this.audioElement);
    this.sourceNode.connect(this.eqSub);

    this.audioElement.ontimeupdate = () => {
      if (this.audioElement && this.onTimeUpdateCallback && this.currentTrack) {
        this.synthCurrentTime = this.audioElement.currentTime;
        this.onTimeUpdateCallback(this.synthCurrentTime, this.currentTrack.duration);
      }
    };

    this.audioElement.onended = () => {
      if (this.onEndedCallback) {
        this.onEndedCallback();
      }
    };

    this.audioElement.play().catch((err) => {
      console.warn('HTMLAudioElement play fallback to synth:', err);
      if (this.currentTrack) {
        this.startProceduralSynth(this.currentTrack, startTime);
      }
    });
  }

  public pause() {
    this.isPaused = true;
    if (this.audioElement) {
      this.audioElement.pause();
    }
    if (this.synthInterval) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
  }

  public resume() {
    if (!this.currentTrack) return;
    this.isPaused = false;
    if (this.audioElement && this.audioElement.src) {
      this.audioElement.play();
    } else {
      this.startProceduralSynth(this.currentTrack, this.synthCurrentTime);
    }
  }

  public seek(timeInSeconds: number) {
    this.synthCurrentTime = timeInSeconds;
    if (this.audioElement && this.audioElement.src) {
      this.audioElement.currentTime = timeInSeconds;
    }
    if (this.onTimeUpdateCallback && this.currentTrack) {
      this.onTimeUpdateCallback(this.synthCurrentTime, this.currentTrack.duration);
    }
  }

  public stop() {
    this.isPaused = true;
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.src = '';
    }
    if (this.synthInterval) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
    this.isPlayingSynth = false;
  }

  // Procedural Music Synthesis Engine
  // Generates real, melodic chords, drums, basslines, and atmospheric textures based on track genre and BPM!
  private startProceduralSynth(track: Track, startTime: number) {
    if (!this.ctx || !this.eqSub) return;
    this.isPlayingSynth = true;
    this.synthCurrentTime = startTime;
    this.synthStartTime = Date.now() - (startTime * 1000);

    const bpm = track.bpm || 115;
    const beatDuration = 60 / bpm; // duration of 1 beat in seconds
    const sixteenth = beatDuration / 4;
    let step = Math.floor(startTime / sixteenth);

    // Root frequency mapping
    const rootNotes: Record<string, number> = {
      'C': 261.63, 'C#': 277.18, 'Db': 277.18, 'D': 293.66, 'Eb': 311.13,
      'E': 329.63, 'F': 349.23, 'F#': 369.99, 'G': 392.00, 'Ab': 415.30,
      'A': 440.00, 'Bb': 466.16, 'B': 493.88
    };
    const keyRoot = track.key ? (rootNotes[track.key.split(' ')[0]] || 261.63) : 261.63;
    const isMinor = track.key ? track.key.toLowerCase().includes('minor') : true;

    // Chord scale intervals
    const minorIntervals = [1, 1.189, 1.334, 1.498, 1.681, 1.781, 2.0];
    const majorIntervals = [1, 1.122, 1.259, 1.334, 1.498, 1.681, 1.887, 2.0];
    const scale = isMinor ? minorIntervals : majorIntervals;

    // Timer loop for musical clock
    const timerIntervalMs = 80;
    let lastScheduledTime = this.ctx.currentTime;

    const scheduleNotes = () => {
      if (this.isPaused || !this.ctx || !this.eqSub) return;

      const currentTime = Date.now();
      this.synthCurrentTime = (currentTime - this.synthStartTime) / 1000;

      if (this.onTimeUpdateCallback && track) {
        this.onTimeUpdateCallback(this.synthCurrentTime, track.duration);
      }

      if (this.synthCurrentTime >= track.duration) {
        this.stop();
        if (this.onEndedCallback) {
          this.onEndedCallback();
        }
        return;
      }

      const scheduleAheadTime = 0.2; // 200ms ahead
      while (lastScheduledTime < this.ctx.currentTime + scheduleAheadTime) {
        const beatInMeasure = (step % 16);
        const barNumber = Math.floor(step / 16);
        const chordIndex = (barNumber % 4);

        // Musical chord roots (i - VI - III - VII progression)
        const chordRoots = [0, 4, 2, 5];
        const currentRootFreq = keyRoot * scale[chordRoots[chordIndex] % scale.length];

        // 1. Kick Drum (Beat 0, 4, 8, 12 or syncopated for Afrobeats)
        const isKick = track.synthesizerStyle === 'afrobeat' 
          ? (beatInMeasure === 0 || beatInMeasure === 6 || beatInMeasure === 10)
          : (beatInMeasure % 4 === 0);
        
        if (isKick) {
          this.triggerKick(lastScheduledTime);
        }

        // 2. Snare / Claps (Beat 4, 12)
        if (beatInMeasure === 4 || beatInMeasure === 12) {
          this.triggerSnare(lastScheduledTime);
        }

        // 3. Hi-Hats (every 2 sixteenth notes, or shakers for afrobeats)
        if (beatInMeasure % 2 === 0) {
          this.triggerHiHat(lastScheduledTime, beatInMeasure % 4 === 2 ? 0.08 : 0.04);
        }

        // 4. Bassline (Syncopated pulse)
        if (beatInMeasure === 0 || beatInMeasure === 3 || beatInMeasure === 8 || beatInMeasure === 11) {
          this.triggerBass(currentRootFreq / 2, lastScheduledTime, sixteenth * 1.5);
        }

        // 5. Arpeggio / Melodic Lead
        if (beatInMeasure % 2 === 1) {
          const arpInterval = scale[(beatInMeasure * 2) % scale.length];
          this.triggerLead(currentRootFreq * arpInterval, lastScheduledTime, sixteenth * 0.9, track.synthesizerStyle);
        }

        // 6. Warm Pad / Chords on every bar start
        if (beatInMeasure === 0) {
          this.triggerPad([currentRootFreq, currentRootFreq * scale[2], currentRootFreq * scale[4]], lastScheduledTime, sixteenth * 15);
        }

        step++;
        lastScheduledTime += sixteenth;
      }
    };

    this.synthInterval = window.setInterval(scheduleNotes, timerIntervalMs);
  }

  // Instrument 1: Punchy Deep Sub Kick
  private triggerKick(time: number) {
    if (!this.ctx || !this.eqSub) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.12);

    gain.gain.setValueAtTime(0.7, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);

    osc.connect(gain);
    gain.connect(this.eqSub);

    osc.start(time);
    osc.stop(time + 0.25);
  }

  // Instrument 2: Crisp Snare / Acoustic Rim
  private triggerSnare(time: number) {
    if (!this.ctx || !this.eqSub) return;
    // Noise buffer
    const bufferSize = this.ctx.sampleRate * 0.15;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 800;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.eqSub);

    whiteNoise.start(time);
    whiteNoise.stop(time + 0.15);
  }

  // Instrument 3: Hi-Hat / Shaker
  private triggerHiHat(time: number, vol: number = 0.05) {
    if (!this.ctx || !this.eqSub) return;
    const bufferSize = this.ctx.sampleRate * 0.05;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 9000;
    filter.Q.value = 3;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.eqSub);

    noise.start(time);
    noise.stop(time + 0.05);
  }

  // Instrument 4: Warm Analog Bassline
  private triggerBass(freq: number, time: number, duration: number) {
    if (!this.ctx || !this.eqSub) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, time);
    filter.frequency.exponentialRampToValueAtTime(120, time + duration);

    gain.gain.setValueAtTime(0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.eqSub);

    osc.start(time);
    osc.stop(time + duration);
  }

  // Instrument 5: Lead Melody / Pluck
  private triggerLead(freq: number, time: number, duration: number, style?: string) {
    if (!this.ctx || !this.eqSub) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = style === 'synthwave' ? 'sawtooth' : style === 'afrobeat' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq * 2, time);

    gain.gain.setValueAtTime(0.18, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.eqSub);

    osc.start(time);
    osc.stop(time + duration);
  }

  // Instrument 6: Lush Ambient Chords / Pad
  private triggerPad(frequencies: number[], time: number, duration: number) {
    if (!this.ctx || !this.eqSub) return;
    frequencies.forEach((freq) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.06, time + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc.connect(gain);
      gain.connect(this.eqSub!);

      osc.start(time);
      osc.stop(time + duration);
    });
  }

  // Generates a real standalone Audio Blob for downloading tracks offline
  public async generateOfflineAudioBlob(track: Track): Promise<Blob> {
    const sampleRate = 44100;
    const durationSeconds = 30; // 30-second high fidelity offline preview loop
    const numChannels = 2;
    const totalSamples = sampleRate * durationSeconds;

    const offlineCtx = new OfflineAudioContext(numChannels, totalSamples, sampleRate);
    
    // Build procedural arrangement in offline context
    const bpm = track.bpm || 115;
    const beatDuration = 60 / bpm;
    const sixteenth = beatDuration / 4;
    const steps = Math.floor(durationSeconds / sixteenth);

    const rootNotes: Record<string, number> = {
      'C': 261.63, 'D': 293.66, 'E': 329.63, 'F': 349.23, 'G': 392.00, 'A': 440.00, 'B': 493.88
    };
    const keyRoot = rootNotes[track.key?.charAt(0) || 'C'] || 261.63;

    for (let step = 0; step < steps; step++) {
      const time = step * sixteenth;
      const beatInMeasure = step % 16;
      
      // Kick
      if (beatInMeasure % 4 === 0) {
        const osc = offlineCtx.createOscillator();
        const gain = offlineCtx.createGain();
        osc.frequency.setValueAtTime(140, time);
        osc.frequency.exponentialRampToValueAtTime(38, time + 0.12);
        gain.gain.setValueAtTime(0.7, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
        osc.connect(gain);
        gain.connect(offlineCtx.destination);
        osc.start(time);
        osc.stop(time + 0.25);
      }

      // Snare
      if (beatInMeasure === 4 || beatInMeasure === 12) {
        const osc = offlineCtx.createOscillator();
        const gain = offlineCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, time);
        gain.gain.setValueAtTime(0.4, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
        osc.connect(gain);
        gain.connect(offlineCtx.destination);
        osc.start(time);
        osc.stop(time + 0.15);
      }

      // Melody
      if (beatInMeasure % 2 === 1) {
        const osc = offlineCtx.createOscillator();
        const gain = offlineCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(keyRoot * (1 + (beatInMeasure * 0.15)), time);
        gain.gain.setValueAtTime(0.18, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + sixteenth);
        osc.connect(gain);
        gain.connect(offlineCtx.destination);
        osc.start(time);
        osc.stop(time + sixteenth);
      }
    }

    const renderedBuffer = await offlineCtx.startRendering();
    return this.bufferToWaveBlob(renderedBuffer, totalSamples);
  }

  private bufferToWaveBlob(abuffer: AudioBuffer, len: number): Blob {
    const numOfChan = abuffer.numberOfChannels;
    const length = len * numOfChan * 2 + 44;
    const outBuffer = new ArrayBuffer(length);
    const view = new DataView(outBuffer);
    const channels: Float32Array[] = [];
    let pos = 0;
    let offset = 0;

    function setUint16(data: number) {
      view.setUint16(pos, data, true);
      pos += 2;
    }
    function setUint32(data: number) {
      view.setUint32(pos, data, true);
      pos += 4;
    }

    // write WAVE header
    setUint32(0x46464952); // "RIFF"
    setUint32(length - 8);  // file length - 8
    setUint32(0x45564157); // "WAVE"

    setUint32(0x20746d66); // "fmt " chunk
    setUint32(16);         // length = 16
    setUint16(1);          // PCM (uncompressed)
    setUint16(numOfChan);
    setUint32(abuffer.sampleRate);
    setUint32(abuffer.sampleRate * 2 * numOfChan); // avg. bytes/sec
    setUint16(numOfChan * 2);                      // block-align
    setUint16(16);                                 // 16-bit

    setUint32(0x61746164); // "data" - chunk
    setUint32(length - pos - 4); // chunk length

    for (let i = 0; i < abuffer.numberOfChannels; i++) {
      channels.push(abuffer.getChannelData(i));
    }

    while (pos < length) {
      for (let i = 0; i < numOfChan; i++) {
        let sample = Math.max(-1, Math.min(1, channels[i][offset]));
        sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0;
        view.setInt16(pos, sample, true);
        pos += 2;
      }
      offset++;
    }

    return new Blob([outBuffer], { type: 'audio/wav' });
  }
}

export const audioEngine = new LooselyAudioEngine();
