/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license ForgetMe - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import React, { useState } from "react";
import {
  Radio,
  Brain,
  Moon,
  Sparkles,
  Heart,
  Waves,
  Zap,
  X,
  Play,
  Square,
  Info,
} from "lucide-react";
import { BINAURAL_PRESETS, BRAINWAVE_INFO } from "../../data/soundscapes";
import type { BinauralPreset, BrainwaveState } from "../../types/audioAnchor";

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

const Button = ({
  children,
  variant,
  size,
  className,
  disabled,
  ...props
}: any) => {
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
    lg: "h-11 rounded-md px-8",
    icon: "h-10 w-10",
  };
  return (
    <button
      disabled={disabled}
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

interface BinauralBeatsProps {
  onClose: () => void;
  onPlay: (preset: BinauralPreset, volume: number) => void;
}

const BRAINWAVE_ICONS: Record<BrainwaveState, React.ReactNode> = {
  delta: <Moon strokeWidth={1.5} className="w-4 h-4" />,
  theta: <Sparkles strokeWidth={1.5} className="w-4 h-4" />,
  alpha: <Heart strokeWidth={1.5} className="w-4 h-4" />,
  beta: <Zap strokeWidth={1.5} className="w-4 h-4" />,
};

const BRAINWAVE_LABELS: Record<BrainwaveState, string> = {
  delta: "Дельта",
  theta: "Тета",
  alpha: "Альфа",
  beta: "Бета",
};

export const BinauralBeats: React.FC<BinauralBeatsProps> = ({
  onClose,
  onPlay,
}) => {
  const [activeState, setActiveState] = useState<BrainwaveState | "all">("all");
  const [selectedPreset, setSelectedPreset] = useState<BinauralPreset | null>(
    null,
  );
  const [volume, setVolume] = useState(30);
  const [isPlaying, setIsPlaying] = useState(false);

  const brainwaveStates: BrainwaveState[] = ["delta", "theta", "alpha"];

  const filteredPresets = BINAURAL_PRESETS.filter(
    (p) => activeState === "all" || p.brainwaveState === activeState,
  );

  const handlePlay = (preset: BinauralPreset) => {
    if (isPlaying && selectedPreset?.id === preset.id) {
      setIsPlaying(false);
      setSelectedPreset(null);
    } else {
      setSelectedPreset(preset);
      setIsPlaying(true);
      onPlay(preset, volume / 100);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Radio className="w-5 h-5 text-purple-500" />
            Бинауральные ритмы
          </h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X strokeWidth={1.5} className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-4">
          {/* Информация */}
          <div className="p-3 bg-purple-50 dark:bg-purple-950/30 rounded-xl text-sm text-zinc-600 dark:text-zinc-400">
            <Info strokeWidth={1.5} className="w-3 h-3 inline mr-1" />
            Используй наушники! Бинауральные ритмы работают только при
            раздельном звуке в левом и правом ухе.
          </div>

          {/* Частоты мозга */}
          <div className="flex flex-wrap gap-1">
            <Button
              variant={activeState === "all" ? "default" : "outline"}
              size="sm"
              className="text-sm"
              onClick={() => setActiveState("all")}
            >
              Все
            </Button>
            {brainwaveStates.map((state) => (
              <Button
                key={state}
                variant={activeState === state ? "default" : "outline"}
                size="sm"
                className="text-sm"
                onClick={() => setActiveState(state)}
              >
                {BRAINWAVE_ICONS[state]}
                <span className="ml-1">{BRAINWAVE_LABELS[state]}</span>
              </Button>
            ))}
          </div>

          {/* Информация о выбранном состоянии */}
          {activeState !== "all" && (
            <div
              className="p-3 rounded-xl"
              style={{
                backgroundColor: `${BINAURAL_PRESETS.find((p) => p.brainwaveState === activeState)?.color}15`,
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">
                  {BRAINWAVE_INFO[activeState].emoji}
                </span>
                <span className="font-medium text-base">
                  {BRAINWAVE_INFO[activeState].benefitRu}
                </span>
              </div>
              <p className="text-sm text-zinc-500">
                Частоты: {BRAINWAVE_INFO[activeState].range}
              </p>
            </div>
          )}

          {/* Список пресетов */}
          <div className="space-y-2">
            {filteredPresets.map((preset) => {
              const isSelected = selectedPreset?.id === preset.id && isPlaying;

              return (
                <Card
                  key={preset.id}
                  className={`p-3 cursor-pointer transition-all hover:shadow-md ${
                    isSelected ? "ring-2 ring-purple-400" : ""
                  }`}
                  style={{
                    borderLeft: `4px solid ${preset.color}`,
                  }}
                  onClick={() => handlePlay(preset)}
                >
                  <div className="flex items-center gap-3">
                    <Button
                      variant={isSelected ? "default" : "outline"}
                      size="icon"
                      className={`flex-shrink-0 w-8 h-8 rounded-full ${
                        isSelected ? "bg-purple-500 hover:bg-purple-600" : ""
                      }`}
                      onClick={(e: any) => {
                        e.stopPropagation();
                        handlePlay(preset);
                      }}
                    >
                      {isSelected ? (
                        <Square strokeWidth={1.5} className="w-3 h-3" />
                      ) : (
                        <Play strokeWidth={1.5} className="w-3 h-3 ml-0.5" />
                      )}
                    </Button>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-base">{preset.nameRu}</h4>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 truncate">
                        {preset.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-[10px]">
                          {BRAINWAVE_ICONS[preset.brainwaveState]}
                          <span className="ml-1">
                            {BRAINWAVE_LABELS[preset.brainwaveState]}
                          </span>
                        </Badge>
                        <Badge variant="outline" className="text-[10px]">
                          {preset.carrierFrequency} Гц + {preset.beatFrequency}{" "}
                          Гц
                        </Badge>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Громкость */}
          <div>
            <label className="text-sm font-medium text-zinc-500 mb-2 block">
              Громкость: {volume}%
            </label>
            <Slider
              value={[volume]}
              max={100}
              step={1}
              onValueChange={([v]: number[]) => setVolume(v)}
            />
          </div>

          {/* Предупреждение */}
          <p className="text-[10px] text-zinc-400 text-center">
            ⚠️ Не рекомендуется при эпилепсии. Начинай с низкой громкости.
          </p>
        </div>
      </Card>
    </div>
  );
};
