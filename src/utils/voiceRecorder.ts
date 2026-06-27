import type { VoiceRecording } from '../types/audioAnchor';

export class VoiceRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;
  private startTime: number = 0;
  
  private onDataAvailable: ((blob: Blob) => void) | null = null;
  private onStateChange: ((state: 'idle' | 'recording' | 'paused') => void) | null = null;

  async requestPermission(): Promise<boolean> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      return true;
    } catch (err) {
      console.error('Microphone permission denied:', err);
      return false;
    }
  }

  start(onData?: (blob: Blob) => void, onState?: (state: string) => void): void {
    if (!this.stream) throw new Error('No microphone stream');
    
    this.onDataAvailable = onData || null;
    this.onStateChange = onState || null;
    this.audioChunks = [];
    
    this.mediaRecorder = new MediaRecorder(this.stream, {
      mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm',
    });
    
    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        this.audioChunks.push(event.data);
        this.onDataAvailable?.(event.data);
      }
    };
    
    this.mediaRecorder.onstart = () => {
      this.startTime = Date.now();
      this.onStateChange?.('recording');
    };
    
    this.mediaRecorder.onstop = () => {
      this.onStateChange?.('idle');
      const blob = new Blob(this.audioChunks, { type: 'audio/webm' });
      this.onDataAvailable?.(blob);
    };
    
    this.mediaRecorder.start(100);
  }

  stop(): Promise<VoiceRecording> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('No recorder'));
        return;
      }
      
      this.mediaRecorder.onstop = () => {
        this.onStateChange?.('idle');
        const duration = (Date.now() - this.startTime) / 1000;
        const blob = new Blob(this.audioChunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        
        resolve({
          blob,
          duration,
          transcript: '',
          url,
        });
      };
      
      this.mediaRecorder.stop();
    });
  }

  pause(): void {
    if (this.mediaRecorder?.state === 'recording') {
      this.mediaRecorder.pause();
      this.onStateChange?.('paused');
    }
  }

  resume(): void {
    if (this.mediaRecorder?.state === 'paused') {
      this.mediaRecorder.resume();
      this.onStateChange?.('recording');
    }
  }

  release(): void {
    if (this.mediaRecorder) {
      if (this.mediaRecorder.state !== 'inactive') {
          this.mediaRecorder.stop();
      }
      this.mediaRecorder = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    this.audioChunks = [];
  }

  static isSupported(): boolean {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }
}
