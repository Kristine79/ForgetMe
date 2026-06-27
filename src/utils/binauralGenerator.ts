/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license ForgetMe - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import { BINAURAL_PRESETS } from "../data/soundscapes";
import type { BinauralPreset, BrainwaveState } from "../types/audioAnchor";

interface BinauralOptions {
  carrierFrequency?: number;
  beatFrequency?: number;
  volume?: number;
  fadeInDuration?: number;
}

interface BinauralPlayer {
  start: () => void;
  stop: () => Promise<void>;
  setVolume: (volume: number) => void;
  getState: () => BinauralState;
}

interface BinauralState {
  isPlaying: boolean;
  carrierFrequency: number;
  beatFrequency: number;
  brainwaveState: BrainwaveState;
  volume: number;
}

/**
 * Генератор бинауральных ритмов
 */
export class BinauralGenerator {
  private audioContext: AudioContext | null = null;
  private leftOscillator: OscillatorNode | null = null;
  private rightOscillator: OscillatorNode | null = null;
  private leftGain: GainNode | null = null;
  private rightGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private _state: BinauralState = {
    isPlaying: false,
    carrierFrequency: 200,
    beatFrequency: 10,
    brainwaveState: "alpha",
    volume: 0.3,
  };

  /**
   * Определить состояние мозга по частоте биений
   */
  static getBrainwaveState(beatFrequency: number): BrainwaveState {
    if (beatFrequency <= 4) return "delta";
    if (beatFrequency <= 8) return "theta";
    if (beatFrequency <= 14) return "alpha";
    return "beta";
  }

  /**
   * Получить информацию о пресете
   */
  static getPreset(presetId: string): BinauralPreset | undefined {
    return BINAURAL_PRESETS.find((p) => p.id === presetId);
  }

  /**
   * Получить все пресеты
   */
  static getAllPresets(): BinauralPreset[] {
    return BINAURAL_PRESETS;
  }

  /**
   * Получить пресеты по состоянию мозга
   */
  static getPresetsByState(state: BrainwaveState): BinauralPreset[] {
    return BINAURAL_PRESETS.filter((p) => p.brainwaveState === state);
  }

  get state(): BinauralState {
    return { ...this._state };
  }

  /**
   * Инициализация аудиоконтекста
   */
  private async initContext(): Promise<AudioContext> {
    if (!this.audioContext) {
      this.audioContext = new (
        window.AudioContext || (window as any).webkitAudioContext
      )();
    }
    if (this.audioContext.state === "suspended") {
      await this.audioContext.resume();
    }
    return this.audioContext;
  }

  /**
   * Запустить бинауральные ритмы
   */
  async start(options: BinauralOptions = {}): Promise<void> {
    const ctx = await this.initContext();

    const {
      carrierFrequency = 200,
      beatFrequency = 10,
      volume = 0.3,
      fadeInDuration = 2000,
    } = options;

    // Останавливаем предыдущее воспроизведение
    await this.stop();

    this._state.carrierFrequency = carrierFrequency;
    this._state.beatFrequency = beatFrequency;
    this._state.brainwaveState =
      BinauralGenerator.getBrainwaveState(beatFrequency);
    this._state.volume = volume;

    // Создаём мастер-гейн
    this.masterGain = ctx.createGain();
    this.masterGain.connect(ctx.destination);
    this.masterGain.gain.value = 0;

    // Левый канал: несущая частота
    this.leftOscillator = ctx.createOscillator();
    this.leftOscillator.type = "sine";
    this.leftOscillator.frequency.value = carrierFrequency;

    this.leftGain = ctx.createGain();
    this.leftGain.gain.value = volume;

    const leftPanner = ctx.createStereoPanner();
    leftPanner.pan.value = -1;

    this.leftOscillator.connect(this.leftGain);
    this.leftGain.connect(leftPanner);
    leftPanner.connect(this.masterGain);
    this.leftOscillator.start();

    // Правый канал: несущая частота + частота биений
    this.rightOscillator = ctx.createOscillator();
    this.rightOscillator.type = "sine";
    this.rightOscillator.frequency.value = carrierFrequency + beatFrequency;

    this.rightGain = ctx.createGain();
    this.rightGain.gain.value = volume;

    const rightPanner = ctx.createStereoPanner();
    rightPanner.pan.value = 1;

    this.rightOscillator.connect(this.rightGain);
    this.rightGain.connect(rightPanner);
    rightPanner.connect(this.masterGain);
    this.rightOscillator.start();

    // Плавное появление
    this.masterGain.gain.setValueAtTime(0, ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(
      volume,
      ctx.currentTime + fadeInDuration / 1000,
    );

    this._state.isPlaying = true;
  }

  /**
   * Остановить бинауральные ритмы
   */
  async stop(fadeOutDuration: number = 1500): Promise<void> {
    if (!this._state.isPlaying) return;

    return new Promise((resolve) => {
      const ctx = this.audioContext;
      if (!ctx || !this.masterGain) {
        this.cleanup();
        resolve();
        return;
      }

      this.masterGain.gain.linearRampToValueAtTime(
        0,
        ctx.currentTime + fadeOutDuration / 1000,
      );

      setTimeout(() => {
        this.cleanup();
        resolve();
      }, fadeOutDuration + 100);
    });
  }

  /**
   * Установить громкость
   */
  setVolume(volume: number): void {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    this._state.volume = clampedVolume;

    if (this.leftGain) {
      this.leftGain.gain.value = clampedVolume;
    }
    if (this.rightGain) {
      this.rightGain.gain.value = clampedVolume;
    }
  }

  /**
   * Изменить частоту биений (плавно)
   */
  async changeBeatFrequency(
    newBeatFrequency: number,
    rampTime: number = 1,
  ): Promise<void> {
    if (!this.rightOscillator || !this.audioContext) return;

    const ctx = this.audioContext;
    const newFreq = this._state.carrierFrequency + newBeatFrequency;

    this.rightOscillator.frequency.linearRampToValueAtTime(
      newFreq,
      ctx.currentTime + rampTime,
    );

    this._state.beatFrequency = newBeatFrequency;
    this._state.brainwaveState =
      BinauralGenerator.getBrainwaveState(newBeatFrequency);
  }

  /**
   * Очистка ресурсов
   */
  private cleanup(): void {
    try {
      this.leftOscillator?.stop();
      this.rightOscillator?.stop();
    } catch (e) {
      // Уже остановлены
    }

    this.leftOscillator?.disconnect();
    this.rightOscillator?.disconnect();
    this.leftGain?.disconnect();
    this.rightGain?.disconnect();
    this.masterGain?.disconnect();

    this.leftOscillator = null;
    this.rightOscillator = null;
    this.leftGain = null;
    this.rightGain = null;
    this.masterGain = null;

    this._state.isPlaying = false;
  }

  /**
   * Уничтожить генератор
   */
  destroy(): void {
    this.cleanup();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

// Синглтон
export const binauralGenerator = new BinauralGenerator();
