import { db } from "../utils/db";
import { audioEngine } from "../utils/audioEngine";
import type {
  AudioAnchor,
  SoundType,
  BinauralPreset,
} from "../types/audioAnchor";

export const audioAnchorService = {
  async saveAnchor(anchor: AudioAnchor): Promise<void> {
    db.saveAudioAnchor(anchor);
  },

  async getAllAnchors(): Promise<AudioAnchor[]> {
    return db.getAudioAnchors();
  },

  async getFavorites(): Promise<AudioAnchor[]> {
    return db.getAudioAnchors().filter((a: AudioAnchor) => a.isFavorite);
  },

  async getAutoPlayAnchor(): Promise<AudioAnchor | undefined> {
    return db.getAudioAnchors().find((a: AudioAnchor) => a.autoPlayOnUrge);
  },

  async updateAnchor(id: string, updates: Partial<AudioAnchor>): Promise<void> {
    db.updateAudioAnchor(id, updates);
  },

  async deleteAnchor(id: string): Promise<void> {
    db.deleteAudioAnchor(id);
  },

  async playAnchor(anchor: AudioAnchor): Promise<void> {
    await audioEngine.init();
    audioEngine.stopAll();

    switch (anchor.type) {
      case "voice_affirmation":
        if (anchor.voiceBlob) {
          const arrayBuffer = await anchor.voiceBlob.arrayBuffer();
          const ctx = (audioEngine as any).ctx;
          if (ctx) {
            const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
            audioEngine.playBuffer(anchor.id, audioBuffer, anchor.volume);
          }
        }
        break;

      case "soundscape":
        if (anchor.soundId) {
          this.playBuiltInSound(anchor.soundId, anchor.volume);
        }
        break;

      case "binaural_beats":
        if (anchor.binauralPreset) {
          audioEngine.startBinauralBeats(
            anchor.binauralPreset.carrierFrequency,
            anchor.binauralPreset.beatFrequency,
            anchor.volume,
          );
        }
        break;

      case "mixed":
        if (anchor.mixLayers) {
          for (const layer of anchor.mixLayers) {
            this.playBuiltInSound(layer.soundId, layer.volume);
          }
        }
        break;
    }

    if (anchor.fadeInDuration > 0) {
      audioEngine.fadeIn(anchor.fadeInDuration);
    }

    await this.updateAnchor(anchor.id, {
      lastUsedAt: Date.now(),
      useCount: anchor.useCount + 1,
    });
  },

  playBuiltInSound(soundId: SoundType, volume: number = 0.5): void {
    const noiseMap: Record<string, "white" | "pink" | "brown"> = {
      white_noise: "white",
      pink_noise: "pink",
      brown_noise: "brown",
      rain_light: "pink",
      rain_heavy: "brown",
      ocean_waves: "brown",
      forest: "pink",
      campfire: "brown",
      wind_chimes: "pink",
      tibetan_bowl: "white",
      heartbeat: "brown",
      deep_breathing: "pink",
    };

    if (soundId in noiseMap) {
      audioEngine.playNoise(noiseMap[soundId], soundId, volume);
    }
  },

  async stopPlayback(): Promise<void> {
    await audioEngine.fadeOut(1500);
  },

  getVoiceUrl(blob: Blob): string {
    return URL.createObjectURL(blob);
  },
};
