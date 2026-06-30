import React, { useState, useEffect } from "react";
import {
  Volume2,
  Mic,
  Radio,
  Library,
  Play,
  Square,
  Heart,
  Sparkles,
} from "lucide-react";
import { audioAnchorService } from "../../services/audioAnchorService";
import { SoundLibrary } from "./SoundLibrary";
import { AnchorRecorder } from "./AnchorRecorder";
import { BinauralBeats } from "./BinauralBeats";
import { AnchorPlayer } from "./AnchorPlayer";
import { MyAnchors } from "./MyAnchors";
import type { AudioAnchor } from "../../types/audioAnchor";
import { subscribe } from "../../utils/db";
import { useTranslation } from "react-i18next";
import { motion } from "motion/react";

export const AudioAnchorTab: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("library");
  const [playingAnchor, setPlayingAnchor] = useState<AudioAnchor | null>(null);
  const [showRecorder, setShowRecorder] = useState(false);
  const [showBinaural, setShowBinaural] = useState(false);

  const [anchors, setAnchors] = useState<AudioAnchor[]>([]);
  const [favorites, setFavorites] = useState<AudioAnchor[]>([]);

  const loadData = async () => {
    setAnchors(await audioAnchorService.getAllAnchors());
    setFavorites(await audioAnchorService.getFavorites());
  };

  useEffect(() => {
    loadData();
    return subscribe("audioAnchors", loadData);
  }, []);

  const handlePlayAnchor = async (anchor: AudioAnchor) => {
    if (playingAnchor?.id === anchor.id) {
      await audioAnchorService.stopPlayback();
      setPlayingAnchor(null);
    } else {
      await audioAnchorService.playAnchor(anchor);
      setPlayingAnchor(anchor);
    }
  };

  const handleStop = async () => {
    await audioAnchorService.stopPlayback();
    setPlayingAnchor(null);
  };

  const handleToggleFavorite = async (anchor: AudioAnchor) => {
    await audioAnchorService.updateAnchor(anchor.id, {
      isFavorite: !anchor.isFavorite,
    });
  };

  const handleSaveRecording = async (anchor: AudioAnchor) => {
    await audioAnchorService.saveAnchor(anchor);
    setShowRecorder(false);
  };

  const handleDeleteAnchor = async (id: string) => {
    if (playingAnchor?.id === id) {
      await handleStop();
    }
    await audioAnchorService.deleteAnchor(id);
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="space-y-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-display text-text-main leading-[1.35]">
            {t("Audio Anchor", "Аудио-якорь")}
          </h2>
          <p className="text-base text-text-main/50 mb-4">
            {t(
              "Sounds and affirmations for quick calming",
              "Звуки и аффирмации для быстрого успокоения",
            )}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowRecorder(true)}
            className="flex-1 flex items-center justify-center py-3 border border-white/5 bg-bg-card shadow-md text-text-main rounded-2xl text-sm font-bold uppercase tracking-wider hover:bg-bg-inner transition-all active:scale-95 cursor-pointer"
          >
            {t("Record", "Записать")}
          </button>
          <button
            onClick={() => setShowBinaural(true)}
            className="flex-1 flex items-center justify-center py-3 border border-white/5 bg-bg-card shadow-md text-text-main rounded-2xl text-sm font-bold uppercase tracking-wider hover:bg-bg-inner transition-all active:scale-95 cursor-pointer"
          >
            {t("Beats", "Ритмы")}
          </button>
        </div>
      </div>

      {playingAnchor && (
        <div className="p-4 bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none rounded-3xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand/20 flex items-center justify-center animate-pulse">
                <Volume2 strokeWidth={1.5} className="w-5 h-5 text-brand" />
              </div>
              <div>
                <p className="font-medium text-base text-text-main">
                  {playingAnchor.name}
                </p>
                <p className="text-sm text-brand font-medium">
                  {t("Playing now", "Сейчас играет")}
                </p>
              </div>
            </div>
            <button
              onClick={handleStop}
              className="p-2 bg-bg-inner rounded-2xl hover:bg-bg-inner/80 transition-colors shadow-inner cursor-pointer"
            >
              <Square strokeWidth={1.5} className="w-4 h-4 text-text-main/30" />
            </button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-white/5 mt-8 px-2 overflow-x-auto no-scrollbar">
        {[
          { id: "library", icon: Library, label: t("Library", "Библиотека") },
          {
            id: "my_anchors",
            icon: Sparkles,
            label: t("Anchors", "Якоря"),
          },
          { id: "favorites", icon: Heart, label: t("Favorites", "Избранное") },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-4 text-base font-medium transition-all relative whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? "text-brand"
                : "text-text-main/40 hover:text-text-main/60"
            }`}
          >
            <tab.icon strokeWidth={1.5} className="w-5 h-5" />
            <span className="tracking-tight">{tab.label}</span>
            {activeTab === tab.id && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand"
              />
            )}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {activeTab === "library" && (
          <SoundLibrary
            playingSoundId={playingAnchor?.soundId || null}
            onPlay={(soundId, volume) => {
              const anchor: AudioAnchor = {
                id: `builtin_${soundId}`,
                name: soundId,
                type: "soundscape",
                createdAt: Date.now(),
                useCount: 0,
                isFavorite: false,
                soundId,
                volume,
                fadeInDuration: 2000,
                autoPlayOnUrge: false,
              };
              handlePlayAnchor(anchor);
            }}
            onStop={handleStop}
          />
        )}

        {activeTab === "my_anchors" && (
          <MyAnchors
            anchors={anchors}
            playingAnchorId={playingAnchor?.id || null}
            onPlay={handlePlayAnchor}
            onStop={handleStop}
            onFavorite={handleToggleFavorite}
            onDelete={handleDeleteAnchor}
            onRecordNew={() => setShowRecorder(true)}
          />
        )}

        {activeTab === "favorites" && (
          <div className="space-y-3">
            {favorites?.length === 0 ? (
              <div className="text-center py-10 bg-bg-card border border-dashed border-white/5 shadow-inner rounded-2xl">
                <div className="text-4xl mb-3">💜</div>
                <p className="text-text-main/60 font-medium">
                  {t("No favorite anchors", "Нет избранных якорей")}
                </p>
                <p className="text-sm text-text-main/30 mt-1.5 leading-relaxed">
                  {t(
                    "Tap the heart icon to add favorites",
                    "Нажми на сердечко, чтобы добавить в избранное",
                  )}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {favorites?.map((anchor) => (
                  <AnchorPlayer
                    key={anchor.id}
                    anchor={anchor}
                    isPlaying={playingAnchor?.id === anchor.id}
                    onPlay={() => handlePlayAnchor(anchor)}
                    onStop={handleStop}
                    onFavorite={() => handleToggleFavorite(anchor)}
                    onDelete={() => handleDeleteAnchor(anchor.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {showRecorder && (
        <AnchorRecorder
          onSave={handleSaveRecording}
          onClose={() => setShowRecorder(false)}
        />
      )}

      {showBinaural && (
        <BinauralBeats
          onClose={() => setShowBinaural(false)}
          activePresetId={playingAnchor?.id}
          onStop={handleStop}
          onPlay={(preset, volume) => {
            const anchor: AudioAnchor = {
              id: `binaural_${preset.id}`,
              name: preset.nameRu,
              type: "binaural_beats",
              createdAt: Date.now(),
              useCount: 0,
              isFavorite: false,
              binauralPreset: preset,
              volume,
              fadeInDuration: 3000,
              autoPlayOnUrge: false,
            };
            handlePlayAnchor(anchor);
          }}
        />
      )}
    </div>
  );
};
