/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license ForgetMe - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import React, { useState } from "react";
import {
  Play,
  Square,
  Search,
  Volume2,
  Waves,
  CloudRain,
  TreePine,
  Flame,
  Wind,
  Heart,
  VolumeX,
  Music,
} from "lucide-react";
import { BUILT_IN_SOUNDS } from "../../data/soundscapes";
import type { SoundType, SoundCategory } from "../../types/audioAnchor";
import { LucideEmoji } from "../LucideEmoji";

// Inline UI components
const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={`rounded-2xl bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none text-text-main ${className || ""}`}
    {...props}
  />
));
Card.displayName = "Card";

const Button = ({ children, variant, size, className, ...props }: any) => {
  const base =
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";
  const variants: any = {
    ghost: "hover:bg-bg-inner text-text-main/70 hover:text-text-main",
    outline: "border border-white/5 hover:bg-bg-inner",
    default: "bg-brand text-white hover:bg-brand-dark",
  };
  const sizes: any = {
    sm: "h-9 px-3 text-sm",
    default: "h-10 px-4 py-2",
    icon: "h-10 w-10",
  };
  return (
    <button
      className={`${base} ${variants[variant || "default"]} ${sizes[size || "default"]} ${className || ""}`}
      {...props}
    >
      {children}
    </button>
  );
};

const Badge = ({ children, variant, className, ...props }: any) => {
  return (
    <div
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className || ""}`}
      {...props}
    >
      {children}
    </div>
  );
};

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={`flex h-10 w-full rounded-md border border-none bg-bg-inner px-4 py-3 text-base rounded-2xl shadow-inner text-text-main focus:outline-none focus:border-brand/50 ${className || ""}`}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

interface SoundLibraryProps {
  playingSoundId: string | null;
  onPlay: (soundId: SoundType, volume: number) => void;
  onStop: () => void;
}

const CATEGORY_ICONS: Record<SoundCategory, React.ReactNode> = {
  nature: <TreePine className="w-4 h-4" />,
  water: <CloudRain className="w-4 h-4" />,
  ambient: <Wind strokeWidth={1.5} className="w-4 h-4" />,
  body: <Heart strokeWidth={1.5} className="w-4 h-4" />,
  white_noise: <Waves className="w-4 h-4" />,
};

const CATEGORY_LABELS: Record<SoundCategory, string> = {
  nature: "Природа",
  water: "Вода",
  ambient: "Эмбиент",
  body: "Тело",
  white_noise: "Шум",
};

export const SoundLibrary: React.FC<SoundLibraryProps> = ({
  playingSoundId,
  onPlay,
  onStop,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<SoundCategory | "all">(
    "all",
  );
  const [volumes, setVolumes] = useState<Record<string, number>>({});

  const categories: SoundCategory[] = [
    "nature",
    "water",
    "ambient",
    "body",
    "white_noise",
  ];

  const filteredSounds = BUILT_IN_SOUNDS.filter((sound) => {
    if (activeCategory !== "all" && sound.category !== activeCategory)
      return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        sound.nameRu.toLowerCase().includes(q) ||
        sound.name.toLowerCase().includes(q) ||
        sound.descriptionRu.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleVolumeChange = (soundId: string, volume: number) => {
    setVolumes((prev) => ({ ...prev, [soundId]: volume }));
  };

  return (
    <div className="space-y-4">
      {/* Категории */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        <Button
          variant={activeCategory === "all" ? "default" : "outline"}
          size="sm"
          className="text-sm flex-shrink-0"
          onClick={() => setActiveCategory("all")}
        >
          Все
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat}
            variant={activeCategory === cat ? "default" : "outline"}
            size="sm"
            className="text-sm flex-shrink-0"
            onClick={() => setActiveCategory(cat)}
          >
            {CATEGORY_ICONS[cat]}
            <span className="ml-1">{CATEGORY_LABELS[cat]}</span>
          </Button>
        ))}
      </div>

      {/* Список звуков */}
      <div className="space-y-2">
        {filteredSounds.map((sound) => {
          const isPlaying = playingSoundId === sound.id;
          const volume = volumes[sound.id] ?? 0.5;

          return (
            <Card
              key={sound.id}
              className={`p-3 transition-all hover:shadow-md cursor-pointer ${
                isPlaying ? "ring-2 ring-brand bg-brand/10" : ""
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Кнопка Play/Stop */}
                <Button
                  variant={isPlaying ? "default" : "outline"}
                  size="icon"
                  className={`flex-shrink-0 w-10 h-10 rounded-full cursor-pointer ${
                    isPlaying ? "bg-brand animate-pulse" : "bg-bg-inner"
                  }`}
                  onClick={() => {
                    if (isPlaying) {
                      onStop();
                    } else {
                      onPlay(sound.id, volume);
                    }
                  }}
                >
                  {isPlaying ? (
                    <Square strokeWidth={1.5} className="w-4 h-4 text-white" />
                  ) : (
                    <Play
                      strokeWidth={1.5}
                      className="w-4 h-4 ml-0.5 text-brand"
                    />
                  )}
                </Button>

                {/* Информация */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-brand/10">
                      <LucideEmoji
                        emoji={sound.emoji}
                        className="w-5 h-5 text-brand"
                      />
                    </div>
                    <h4 className="font-medium text-base truncate">
                      {sound.nameRu}
                    </h4>
                  </div>
                  <p className="text-sm text-text-main/50 truncate mt-1">
                    {sound.descriptionRu}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge
                      variant="outline"
                      className="text-[10px] text-text-main/30 border-white/5"
                    >
                      {sound.isLoopable ? "🔁 Зациклен" : "⏱️ Одиночный"}
                    </Badge>
                  </div>
                </div>

                {/* Громкость */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Volume2
                    strokeWidth={1.5}
                    className="w-3 h-3 text-text-main/30"
                  />
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={volume * 100}
                    onChange={(e) =>
                      handleVolumeChange(
                        sound.id,
                        parseInt(e.target.value) / 100,
                      )
                    }
                    className="w-16 h-1 accent-brand cursor-pointer"
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>
            </Card>
          );
        })}

        {filteredSounds.length === 0 && (
          <div className="text-center py-8">
            <VolumeX className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
            <p className="text-zinc-500">Звуки не найдены</p>
          </div>
        )}
      </div>
    </div>
  );
};
