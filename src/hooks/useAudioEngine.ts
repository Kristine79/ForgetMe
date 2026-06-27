/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license ForgetMe - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import { useEffect, useRef, useCallback, useState } from "react";
import { audioEngine } from "../utils/audioEngine";
import type { AudioEngineState } from "../types/audioAnchor";

interface UseAudioEngineReturn {
  state: AudioEngineState;
  isReady: boolean;
  playNoise: (
    type: "white" | "pink" | "brown",
    id: string,
    volume?: number,
  ) => void;
  playOscillator: (
    id: string,
    frequency: number,
    type?: OscillatorType,
    volume?: number,
    pan?: number,
  ) => void;
  playBuffer: (
    id: string,
    buffer: AudioBuffer,
    volume?: number,
    loop?: boolean,
  ) => void;
  startBinauralBeats: (
    carrierFreq: number,
    beatFreq: number,
    volume?: number,
  ) => void;
  stopAll: () => void;
  stopNode: (id: string) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => boolean;
  fadeIn: (duration?: number) => void;
  fadeOut: (duration?: number) => Promise<void>;
}

export const useAudioEngine = (): UseAudioEngineReturn => {
  const [state, setState] = useState<AudioEngineState>(audioEngine.state);
  const [isReady, setIsReady] = useState(false);
  const stateIntervalRef = useRef<number | null>(null);

  // Инициализация
  useEffect(() => {
    const init = async () => {
      try {
        await audioEngine.init();
        setIsReady(true);
      } catch (error) {
        console.error("Failed to init audio engine:", error);
      }
    };
    init();

    return () => {
      audioEngine.stopAll();
      if (stateIntervalRef.current) {
        clearInterval(stateIntervalRef.current);
      }
    };
  }, []);

  // Обновление состояния
  useEffect(() => {
    stateIntervalRef.current = window.setInterval(() => {
      setState(audioEngine.state);
    }, 100);

    return () => {
      if (stateIntervalRef.current) {
        clearInterval(stateIntervalRef.current);
      }
    };
  }, []);

  const playNoise = useCallback(
    (type: "white" | "pink" | "brown", id: string, volume?: number) => {
      audioEngine.playNoise(type, id, volume);
      setState(audioEngine.state);
    },
    [],
  );

  const playOscillator = useCallback(
    (
      id: string,
      frequency: number,
      type?: OscillatorType,
      volume?: number,
      pan?: number,
    ) => {
      audioEngine.playOscillator(id, frequency, type, volume, pan);
      setState(audioEngine.state);
    },
    [],
  );

  const playBuffer = useCallback(
    (id: string, buffer: AudioBuffer, volume?: number, loop?: boolean) => {
      audioEngine.playBuffer(id, buffer, volume, loop);
      setState(audioEngine.state);
    },
    [],
  );

  const startBinauralBeats = useCallback(
    (carrierFreq: number, beatFreq: number, volume?: number) => {
      audioEngine.startBinauralBeats(carrierFreq, beatFreq, volume);
      setState(audioEngine.state);
    },
    [],
  );

  const stopAll = useCallback(() => {
    audioEngine.stopAll();
    setState(audioEngine.state);
  }, []);

  const stopNode = useCallback((id: string) => {
    audioEngine.stopNode(id);
    setState(audioEngine.state);
  }, []);

  const setVolume = useCallback((volume: number) => {
    audioEngine.setVolume(volume);
    setState(audioEngine.state);
  }, []);

  const toggleMute = useCallback(() => {
    const muted = audioEngine.toggleMute();
    setState(audioEngine.state);
    return muted;
  }, []);

  const fadeIn = useCallback((duration?: number) => {
    audioEngine.fadeIn(duration);
    setState(audioEngine.state);
  }, []);

  const fadeOut = useCallback(async (duration?: number) => {
    await audioEngine.fadeOut(duration);
    setState(audioEngine.state);
  }, []);

  return {
    state,
    isReady,
    playNoise,
    playOscillator,
    playBuffer,
    startBinauralBeats,
    stopAll,
    stopNode,
    setVolume,
    toggleMute,
    fadeIn,
    fadeOut,
  };
};
