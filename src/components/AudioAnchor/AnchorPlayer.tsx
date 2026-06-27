/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license ForgetMe - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import React, { useState } from "react";
import {
  Play,
  Square,
  Heart,
  Trash2,
  Volume2,
  Mic,
  Radio,
  Music,
  Clock,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { AudioAnchor } from "../../types/audioAnchor";

// Inline UI components
const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={`rounded-2xl border border-zinc-200 bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border-none text-zinc-200 ${className || ""}`}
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

const Slider = React.forwardRef<HTMLInputElement, any>(
  ({ className, value, onValueChange, max = 100, step = 1, ...props }, ref) => {
    return (
      <input
        type="range"
        ref={ref}
        min={0}
        max={max}
        step={step}
        value={value?.[0] || 0}
        onChange={(e) => onValueChange?.([Number(e.target.value)])}
        className={`w-full accent-purple-500 ${className || ""}`}
        {...props}
      />
    );
  },
);
Slider.displayName = "Slider";

interface AnchorPlayerProps {
  anchor: AudioAnchor;
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
  onFavorite: () => void;
  onDelete: () => void;
}

const TYPE_ICONS: Record<string, React.ReactNode> = {
  voice_affirmation: <Mic strokeWidth={1.5} className="w-4 h-4" />,
  soundscape: <Music className="w-4 h-4" />,
  binaural_beats: <Radio className="w-4 h-4" />,
  mixed: <Volume2 strokeWidth={1.5} className="w-4 h-4" />,
};

const TYPE_LABELS: Record<string, string> = {
  voice_affirmation: "Голос",
  soundscape: "Звук",
  binaural_beats: "Ритмы",
  mixed: "Микс",
};

export const AnchorPlayer: React.FC<AnchorPlayerProps> = ({
  anchor,
  isPlaying,
  onPlay,
  onStop,
  onFavorite,
  onDelete,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handlePlayStop = () => {
    if (isPlaying) {
      onStop();
    } else {
      onPlay();
    }
  };

  return (
    <Card
      className={`p-3 transition-all ${
        isPlaying ? "ring-2 ring-purple-500 bg-purple-500/10" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Кнопка Play */}
        <Button
          variant={isPlaying ? "default" : "outline"}
          size="icon"
          className={`flex-shrink-0 w-10 h-10 rounded-full ${
            isPlaying ? "bg-purple-500 hover:bg-purple-600 animate-pulse" : ""
          }`}
          onClick={handlePlayStop}
        >
          {isPlaying ? (
            <Square strokeWidth={1.5} className="w-4 h-4" />
          ) : (
            <Play strokeWidth={1.5} className="w-4 h-4 ml-0.5" />
          )}
        </Button>

        {/* Информация */}
        <div
          className="flex-1 min-w-0"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center gap-2">
            <h4 className="font-medium text-base truncate">{anchor.name}</h4>
            {anchor.autoPlayOnUrge && (
              <Badge className="bg-purple-500/20 border-none text-purple-400 text-[10px]">
                Авто
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <Badge variant="outline" className="text-[10px]">
              {TYPE_ICONS[anchor.type]}
              <span className="ml-1">{TYPE_LABELS[anchor.type]}</span>
            </Badge>
            {anchor.lastUsedAt && (
              <span className="text-[10px] text-zinc-400">
                <Clock strokeWidth={1.5} className="w-3 h-3 inline mr-0.5" />
                {new Date(anchor.lastUsedAt).toLocaleDateString("ru-RU")}
              </span>
            )}
          </div>
        </div>

        {/* Кнопки действий */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={onFavorite}
          >
            <Heart strokeWidth={1.5} className={`w-4 h-4 ${anchor.isFavorite ? "fill-red-500 text-red-500" : "text-zinc-400"}`}
            />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? (
              <ChevronUp strokeWidth={1.5} className="w-4 h-4" />
            ) : (
              <ChevronDown strokeWidth={1.5} className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Расширенная информация */}
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 space-y-2">
          {/* Громкость */}
          <div className="flex items-center gap-3">
            <Volume2 strokeWidth={1.5} className="w-4 h-4 text-zinc-400" />
            <Slider
              value={[anchor.volume * 100]}
              max={100}
              step={1}
              className="flex-1"
            />
            <span className="text-sm text-zinc-500 w-8 text-right">
              {Math.round(anchor.volume * 100)}%
            </span>
          </div>

          {/* Статистика */}
          <div className="flex gap-4 text-sm text-zinc-500">
            <span>Использовано: {anchor.useCount} раз</span>
            <span>Задержка: {anchor.fadeInDuration / 1000}с</span>
          </div>

          {/* Кнопка удаления */}
          <Button
            variant="ghost"
            size="sm"
            className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
            onClick={onDelete}
          >
            <Trash2 strokeWidth={1.5} className="w-3 h-3 mr-1" />
            Удалить якорь
          </Button>
        </div>
      )}
    </Card>
  );
};
