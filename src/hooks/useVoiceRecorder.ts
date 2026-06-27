/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license No Contact Shield - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import { useState, useRef, useCallback } from 'react';
import { VoiceRecorder } from '../utils/voiceRecorder';
import type { VoiceRecording } from '../types/audioAnchor';

type RecorderState = 'idle' | 'requesting' | 'ready' | 'recording' | 'paused' | 'stopping';

interface UseVoiceRecorderReturn {
  state: RecorderState;
  isSupported: boolean;
  error: string | null;
  duration: number;
  requestPermission: () => Promise<boolean>;
  startRecording: () => void;
  stopRecording: () => Promise<VoiceRecording>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  cancelRecording: () => void;
}

export const useVoiceRecorder = (): UseVoiceRecorderReturn => {
  const [recorderState, setRecorderState] = useState<RecorderState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  
  const recorderRef = useRef<VoiceRecorder | null>(null);
  const durationIntervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const isSupported = VoiceRecorder.isSupported();

  const clearDurationInterval = () => {
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }
  };

  const requestPermission = useCallback(async (): Promise<boolean> => {
    setRecorderState('requesting');
    setError(null);

    try {
      const recorder = new VoiceRecorder();
      const granted = await recorder.requestPermission();
      
      if (granted) {
        recorderRef.current = recorder;
        setRecorderState('ready');
        return true;
      } else {
        setError('Доступ к микрофону не предоставлен');
        setRecorderState('idle');
        return false;
      }
    } catch (err) {
      setError('Ошибка при запросе доступа к микрофону');
      setRecorderState('idle');
      return false;
    }
  }, []);

  const startRecording = useCallback(() => {
    if (!recorderRef.current) {
      setError('Рекордер не инициализирован');
      return;
    }

    setError(null);
    setDuration(0);
    startTimeRef.current = Date.now();

    recorderRef.current.start(
      undefined,
      (state) => {
        if (state === 'recording') {
          setRecorderState('recording');
          // Запускаем счётчик длительности
          durationIntervalRef.current = window.setInterval(() => {
            setDuration((Date.now() - startTimeRef.current) / 1000);
          }, 100);
        } else if (state === 'paused') {
          setRecorderState('paused');
          clearDurationInterval();
        } else if (state === 'idle') {
          setRecorderState('idle');
          clearDurationInterval();
        }
      }
    );
  }, []);

  const stopRecording = useCallback(async (): Promise<VoiceRecording> => {
    if (!recorderRef.current) {
      throw new Error('Рекордер не инициализирован');
    }

    setRecorderState('stopping');
    clearDurationInterval();

    try {
      const recording = await recorderRef.current.stop();
      setRecorderState('ready');
      return recording;
    } catch (err) {
      setError('Ошибка при остановке записи');
      setRecorderState('ready');
      throw err;
    }
  }, []);

  const pauseRecording = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.pause();
    }
  }, []);

  const resumeRecording = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.resume();
      startTimeRef.current = Date.now() - duration * 1000;
    }
  }, [duration]);

  const cancelRecording = useCallback(() => {
    clearDurationInterval();
    if (recorderRef.current) {
      recorderRef.current.release();
      recorderRef.current = null;
    }
    setRecorderState('idle');
    setDuration(0);
    setError(null);
  }, []);

  return {
    state: recorderState,
    isSupported,
    error,
    duration,
    requestPermission,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    cancelRecording,
  };
};
