export type AnchorType =
  | 'voice_affirmation'
  | 'soundscape'
  | 'binaural_beats'
  | 'mixed';

export type SoundCategory =
  | 'nature'
  | 'water'
  | 'ambient'
  | 'body'
  | 'white_noise';

export type SoundType =
  | 'rain_light'
  | 'rain_heavy'
  | 'ocean_waves'
  | 'forest'
  | 'campfire'
  | 'wind_chimes'
  | 'tibetan_bowl'
  | 'heartbeat'
  | 'deep_breathing'
  | 'white_noise'
  | 'pink_noise'
  | 'brown_noise';

export interface BuiltInSound {
  id: SoundType;
  name: string;
  nameRu: string;
  category: SoundCategory;
  emoji: string;
  description: string;
  descriptionRu: string;
  duration: number;
  isLoopable: boolean;
  baseFrequency?: number;
  color?: string;
}

export interface AudioAnchor {
  id: string;
  name: string;
  type: AnchorType;
  createdAt: number;
  lastUsedAt?: number;
  useCount: number;
  isFavorite: boolean;
  
  voiceBlob?: Blob;
  voiceTranscript?: string;
  
  soundId?: SoundType;
  
  binauralPreset?: BinauralPreset;
  
  mixLayers?: MixLayer[];
  
  volume: number;
  fadeInDuration: number;
  autoPlayOnUrge: boolean;
}

export interface BinauralPreset {
  id: string;
  name: string;
  nameRu: string;
  carrierFrequency: number;
  beatFrequency: number;
  brainwaveState: BrainwaveState;
  description: string;
  color: string;
}

export type BrainwaveState =
  | 'delta'
  | 'theta'
  | 'alpha'
  | 'beta';

export interface MixLayer {
  soundId: SoundType;
  volume: number;
  pan: number;
  delay: number;
}

export interface AudioEngineState {
  isPlaying: boolean;
  currentAnchorId: string | null;
  currentVolume: number;
  isMuted: boolean;
  duration: number;
  currentTime: number;
  isLooping: boolean;
}

export interface VoiceRecording {
  blob: Blob;
  duration: number;
  transcript: string;
  url: string;
}
