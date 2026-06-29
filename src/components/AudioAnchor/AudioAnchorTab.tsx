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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl md:text-4xl font-display text-zinc-200 leading-[1.35]">
            🎧 {t("Audio Anchor", "Аудио-якорь")}
          </h2>
          <p className="text-base text-zinc-500 dark:text-zinc-400">
            {t(
              "Sounds and affirmations for quick calming",
              "Звуки и аффирмации для быстрого успокоения",
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowRecorder(true)}
            className="flex items-center px-3 py-1.5 border border-zinc-200 dark:border-zinc-700 bg-[#1a1a1a] shadow-md text-zinc-200 rounded-xl text-sm font-bold uppercase tracking-wider hover:bg-zinc-800 transition-colors"
          >
            <Mic strokeWidth={1.5} className="w-4 h-4 mr-1" />
            {t("Record", "Записать")}
          </button>
          <button
            onClick={() => setShowBinaural(true)}
            className="flex items-center px-3 py-1.5 border border-zinc-200 dark:border-zinc-700 bg-[#1a1a1a] shadow-md text-zinc-200 rounded-xl text-sm font-bold uppercase tracking-wider hover:bg-zinc-800 transition-colors"
          >
            <Radio className="w-4 h-4 mr-1" />
            {t("Beats", "Ритмы")}
          </button>
        </div>
      </div>

      {playingAnchor && (
        <div className="p-4 bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none rounded-3xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center animate-pulse">
                <Volume2 strokeWidth={1.5} className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="font-medium text-base text-zinc-200">
                  {playingAnchor.name}
                </p>
                <p className="text-sm text-purple-400 font-medium">
                  {t("Playing now", "Сейчас играет")}
                </p>
              </div>
            </div>
            <button
              onClick={handleStop}
              className="p-2 bg-[#0f0f0f] rounded-2xl hover:bg-zinc-800 transition-colors shadow-inner"
            >
              <Square strokeWidth={1.5} className="w-4 h-4 text-zinc-400" />
            </button>
          </div>
        </div>
      )}

      <div className="flex border-b border-zinc-200 dark:border-zinc-800 mt-6">
        {[
          { id: "library", icon: Library, label: t("Library", "Библиотека") },
          {
            id: "my_anchors",
            icon: Sparkles,
            label: t("My Anchors", "Мои якоря"),
          },
          { id: "favorites", icon: Heart, label: t("Favorites", "Избранное") },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-bold uppercase tracking-wider border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-purple-500 text-purple-600 dark:text-purple-400"
                : "border-transparent text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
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
              <div className="text-center py-10 bg-[#1a1a1a] border border-dashed border-zinc-800 shadow-inner rounded-2xl">
                <div className="text-4xl mb-3">💜</div>
                <p className="text-zinc-700 dark:text-zinc-400 font-medium">
                  {t("No favorite anchors", "Нет избранных якорей")}
                </p>
                <p className="text-sm text-zinc-500 mt-1.5 leading-relaxed">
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
            setShowBinaural(false);
          }}
        />
      )}
    </div>
  );
};
