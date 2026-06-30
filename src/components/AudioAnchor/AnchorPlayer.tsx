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
        className={`w-full accent-brand ${className || ""}`}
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
        isPlaying ? "ring-2 ring-brand bg-brand/10" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Кнопка Play */}
        <Button
          variant={isPlaying ? "default" : "outline"}
          size="icon"
          className={`flex-shrink-0 w-10 h-10 rounded-full cursor-pointer ${
            isPlaying ? "bg-brand animate-pulse" : "bg-bg-inner"
          }`}
          onClick={handlePlayStop}
        >
          {isPlaying ? (
            <Square strokeWidth={1.5} className="w-4 h-4 text-white" />
          ) : (
            <Play strokeWidth={1.5} className="w-4 h-4 ml-0.5 text-brand" />
          )}
        </Button>

        {/* Информация */}
        <div
          className="flex-1 min-w-0 cursor-pointer"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center gap-2">
            <h4 className="font-medium text-base truncate">{anchor.name}</h4>
            {anchor.autoPlayOnUrge && (
              <Badge className="bg-brand/20 border-none text-brand text-[10px]">
                Авто
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <Badge
              variant="outline"
              className="text-[10px] text-text-main/40 border-white/5"
            >
              {TYPE_ICONS[anchor.type]}
              <span className="ml-1">{TYPE_LABELS[anchor.type]}</span>
            </Badge>
            {anchor.lastUsedAt && (
              <span className="text-[10px] text-text-main/30">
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
            className="h-8 w-8 p-0 cursor-pointer"
            onClick={onFavorite}
          >
            <Heart
              strokeWidth={1.5}
              className={`w-4 h-4 ${anchor.isFavorite ? "fill-rose-500 text-rose-500" : "text-text-main/30"}`}
            />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 cursor-pointer"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? (
              <ChevronUp
                strokeWidth={1.5}
                className="w-4 h-4 text-text-main/30"
              />
            ) : (
              <ChevronDown
                strokeWidth={1.5}
                className="w-4 h-4 text-text-main/30"
              />
            )}
          </Button>
        </div>
      </div>

      {/* Расширенная информация */}
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-white/5 space-y-2">
          {/* Громкость */}
          <div className="flex items-center gap-3">
            <Volume2 strokeWidth={1.5} className="w-4 h-4 text-text-main/30" />
            <Slider
              value={[anchor.volume * 100]}
              max={100}
              step={1}
              className="flex-1 cursor-pointer"
            />
            <span className="text-sm text-text-main/40 w-8 text-right">
              {Math.round(anchor.volume * 100)}%
            </span>
          </div>

          {/* Статистика */}
          <div className="flex gap-4 text-sm text-text-main/30">
            <span>Использовано: {anchor.useCount} раз</span>
            <span>Задержка: {anchor.fadeInDuration / 1000}с</span>
          </div>

          {/* Кнопка удаления */}
          <Button
            variant="ghost"
            size="sm"
            className="text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 cursor-pointer"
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
