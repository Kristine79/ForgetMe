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

// Inline UI components
const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={`rounded-2xl border border-zinc-200 bg-white text-zinc-950 shadow dark:border-zinc-800 dark:bg-[#0f0f0f] dark:text-zinc-50 ${className || ""}`}
    {...props}
  />
));
Card.displayName = "Card";

const Button = ({ children, variant, size, className, ...props }: any) => {
  const base =
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";
  const variants: any = {
    ghost:
      "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200",
    outline:
      "border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800",
    default:
      "bg-zinc-900 text-white hover:bg-zinc-900/90 dark:bg-zinc-50 dark:text-zinc-900",
  };
  const sizes: any = {
    sm: "h-9 px-3 text-xs",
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
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className || ""}`}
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
      className={`flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-[#0f0f0f] dark:ring-offset-zinc-950 dark:placeholder:text-zinc-400 dark:focus-visible:ring-zinc-300 ${className || ""}`}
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
  ambient: <Wind className="w-4 h-4" />,
  body: <Heart className="w-4 h-4" />,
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
      {/* Поиск */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -tranzinc-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          className="pl-9"
          placeholder="Поиск звуков..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Категории */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        <Button
          variant={activeCategory === "all" ? "default" : "outline"}
          size="sm"
          className="text-xs flex-shrink-0"
          onClick={() => setActiveCategory("all")}
        >
          Все
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat}
            variant={activeCategory === cat ? "default" : "outline"}
            size="sm"
            className="text-xs flex-shrink-0"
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
              className={`p-3 transition-all hover:shadow-md ${
                isPlaying
                  ? "ring-2 ring-purple-400 bg-purple-50/50 dark:bg-purple-950/20"
                  : ""
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Кнопка Play/Stop */}
                <Button
                  variant={isPlaying ? "default" : "outline"}
                  size="icon"
                  className={`flex-shrink-0 w-10 h-10 rounded-full ${
                    isPlaying ? "bg-purple-500 hover:bg-purple-600" : ""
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
                    <Square className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 ml-0.5" />
                  )}
                </Button>

                {/* Информация */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{sound.emoji}</span>
                    <h4 className="font-medium text-sm truncate">
                      {sound.nameRu}
                    </h4>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                    {sound.descriptionRu}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="text-[10px]">
                      {sound.isLoopable ? "🔁 Зациклен" : "⏱️ Одиночный"}
                    </Badge>
                  </div>
                </div>

                {/* Громкость */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Volume2 className="w-3 h-3 text-gray-400" />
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
                    className="w-16 h-1 accent-purple-500"
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>
            </Card>
          );
        })}

        {filteredSounds.length === 0 && (
          <div className="text-center py-8">
            <VolumeX className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">Звуки не найдены</p>
          </div>
        )}
      </div>
    </div>
  );
};
