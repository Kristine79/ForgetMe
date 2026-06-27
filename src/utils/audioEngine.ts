import type { SoundType, AudioEngineState } from "../types/audioAnchor";

type AudioNodeType = "oscillator" | "buffer" | "noise";

interface ActiveNode {
  id: string;
  type: AudioNodeType;
  sourceNode: AudioNode;
  gainNode: GainNode;
  panNode?: StereoPannerNode;
  soundId?: SoundType;
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: Map<string, ActiveNode> = new Map();
  private noiseBufferCache: Map<string, AudioBuffer> = new Map();
  private _state: AudioEngineState = {
    isPlaying: false,
    currentAnchorId: null,
    currentVolume: 0.7,
    isMuted: false,
    duration: 0,
    currentTime: 0,
    isLooping: true,
  };

  async init(): Promise<void> {
    if (!this.ctx) {
      this.ctx = new (
        window.AudioContext || (window as any).webkitAudioContext
      )();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
      this.masterGain.gain.value = this._state.currentVolume;
    }
    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }
  }

  get state(): AudioEngineState {
    return { ...this._state };
  }

  private generateWhiteNoise(duration: number = 2): AudioBuffer {
    if (!this.ctx) throw new Error("AudioContext not initialized");

    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    return buffer;
  }

  private generatePinkNoise(duration: number = 2): AudioBuffer {
    if (!this.ctx) throw new Error("AudioContext not initialized");

    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }

    return buffer;
  }

  private generateBrownNoise(duration: number = 2): AudioBuffer {
    if (!this.ctx) throw new Error("AudioContext not initialized");

    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5;
    }

    return buffer;
  }

  playNoise(
    type: "white" | "pink" | "brown",
    id: string,
    volume: number = 0.5,
  ): void {
    if (!this.ctx || !this.masterGain) return;

    let buffer: AudioBuffer;
    const cacheKey = `noise_${type}`;

    if (this.noiseBufferCache.has(cacheKey)) {
      buffer = this.noiseBufferCache.get(cacheKey)!;
    } else {
      switch (type) {
        case "white":
          buffer = this.generateWhiteNoise();
          break;
        case "pink":
          buffer = this.generatePinkNoise();
          break;
        case "brown":
          buffer = this.generateBrownNoise();
          break;
      }
      this.noiseBufferCache.set(cacheKey, buffer);
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gain = this.ctx.createGain();
    gain.gain.value = volume;

    source.connect(gain);
    gain.connect(this.masterGain);
    source.start();

    this.activeNodes.set(id, {
      id,
      type: "noise",
      sourceNode: source,
      gainNode: gain,
    });
  }

  playOscillator(
    id: string,
    frequency: number,
    type: OscillatorType = "sine",
    volume: number = 0.3,
    pan: number = 0,
  ): void {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = frequency;

    const gain = this.ctx.createGain();
    gain.gain.value = volume;

    const panner = this.ctx.createStereoPanner();
    panner.pan.value = pan;

    osc.connect(gain);
    gain.connect(panner);
    panner.connect(this.masterGain);
    osc.start();

    this.activeNodes.set(id, {
      id,
      type: "oscillator",
      sourceNode: osc,
      gainNode: gain,
      panNode: panner,
    });
  }

  playBuffer(
    id: string,
    buffer: AudioBuffer,
    volume: number = 0.7,
    loop: boolean = false,
  ): void {
    if (!this.ctx || !this.masterGain) return;

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;

    const gain = this.ctx.createGain();
    gain.gain.value = volume;

    source.connect(gain);
    gain.connect(this.masterGain);
    source.start();

    this.activeNodes.set(id, {
      id,
      type: "buffer",
      sourceNode: source,
      gainNode: gain,
    });
  }

  startBinauralBeats(
    carrierFreq: number,
    beatFreq: number,
    volume: number = 0.3,
  ): void {
    this.playOscillator("binaural_left", carrierFreq, "sine", volume, -1);
    this.playOscillator(
      "binaural_right",
      carrierFreq + beatFreq,
      "sine",
      volume,
      1,
    );
  }

  stopAll(): void {
    this.activeNodes.forEach((node) => {
      try {
        if (
          node.type === "oscillator" ||
          node.type === "buffer" ||
          node.type === "noise"
        ) {
          (node.sourceNode as OscillatorNode | AudioBufferSourceNode).stop();
        }
        node.sourceNode.disconnect();
        node.gainNode.disconnect();
        node.panNode?.disconnect();
      } catch (e) {}
    });
    this.activeNodes.clear();
    this._state.isPlaying = false;
    this._state.currentAnchorId = null;
  }

  stopNode(id: string): void {
    const node = this.activeNodes.get(id);
    if (node) {
      try {
        if (
          node.type === "oscillator" ||
          node.type === "buffer" ||
          node.type === "noise"
        ) {
          (node.sourceNode as OscillatorNode | AudioBufferSourceNode).stop();
        }
        node.sourceNode.disconnect();
        node.gainNode.disconnect();
        node.panNode?.disconnect();
      } catch (e) {}
      this.activeNodes.delete(id);
    }
  }

  setVolume(volume: number): void {
    this._state.currentVolume = Math.max(0, Math.min(1, volume));
    if (this.masterGain) {
      this.masterGain.gain.value = this._state.isMuted
        ? 0
        : this._state.currentVolume;
    }
  }

  toggleMute(): boolean {
    this._state.isMuted = !this._state.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.value = this._state.isMuted
        ? 0
        : this._state.currentVolume;
    }
    return this._state.isMuted;
  }

  fadeIn(duration: number = 2000): void {
    if (!this.masterGain || !this.ctx) return;
    this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(
      this._state.currentVolume,
      this.ctx.currentTime + duration / 1000,
    );
  }

  fadeOut(duration: number = 2000): Promise<void> {
    return new Promise((resolve) => {
      if (!this.masterGain || !this.ctx) {
        resolve();
        return;
      }
      this.masterGain.gain.linearRampToValueAtTime(
        0,
        this.ctx.currentTime + duration / 1000,
      );
      setTimeout(() => {
        this.stopAll();
        this.masterGain!.gain.value = this._state.currentVolume; // reset for next play
        resolve();
      }, duration + 100);
    });
  }

  getVolume(): number {
    return this._state.currentVolume;
  }

  destroy(): void {
    this.stopAll();
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
    this.noiseBufferCache.clear();
  }
}

export const audioEngine = new AudioEngine();
