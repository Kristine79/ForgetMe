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
    ghost: "hover:bg-bg-inner text-text-main/70 hover:text-text-main",
    outline: "border border-white/5 hover:bg-bg-inner",
    default: "bg-brand text-white hover:bg-brand-dark",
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
        className={`w-full accent-brand ${className || ""}`}
        {...props}
      />
    );
  },
);
Slider.displayName = "Slider";

interface BinauralBeatsProps {
  onClose: () => void;
  onPlay: (preset: BinauralPreset, volume: number) => void;
  onStop: () => void;
  activePresetId?: string | null;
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
  onStop,
  activePresetId,
}) => {
  const [activeState, setActiveState] = useState<BrainwaveState | "all">("all");
  const [volume, setVolume] = useState(30);

  const brainwaveStates: BrainwaveState[] = ["delta", "theta", "alpha"];

  const filteredPresets = BINAURAL_PRESETS.filter(
    (p) => activeState === "all" || p.brainwaveState === activeState,
  );

  const handlePlay = (preset: BinauralPreset) => {
    const fullId = `binaural_${preset.id}`;
    if (activePresetId === fullId) {
      onStop();
    } else {
      onPlay(preset, volume / 100);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-display text-text-main flex items-center gap-2">
            Бинауральные ритмы
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="cursor-pointer"
          >
            <X strokeWidth={1.5} className="w-5 h-5 text-text-main/40" />
          </Button>
        </div>

        <div className="space-y-6">
          {/* Detailed Help Section */}
          <div className="bg-brand/5 border border-brand/10 rounded-2xl p-4">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-brand/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Info className="w-5 h-5 text-brand" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-bold text-brand uppercase tracking-wider mb-1.5">
                  Как это работает?
                </h4>
                <p className="text-sm text-text-main/70 leading-relaxed mb-3">
                  Бинауральные ритмы — это звуковая терапия, помогающая мозгу
                  войти в нужное состояние через частотный резонанс. Они
                  эффективно снижают тревогу, улучшают фокус и помогают уснуть.
                </p>
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-500 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20 w-fit">
                  <span>🎧 ОБЯЗАТЕЛЬНО В НАУШНИКАХ</span>
                </div>
              </div>
            </div>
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
            <div className="p-3 rounded-xl bg-bg-inner border border-white/5">
              <div className="flex items-center gap-3 mb-1">
                <div className="p-1.5 rounded-lg bg-brand/10">
                  <LucideEmoji
                    emoji={BRAINWAVE_INFO[activeState].emoji}
                    className="w-5 h-5 text-brand"
                  />
                </div>
                <span className="font-medium text-base text-text-main">
                  {BRAINWAVE_INFO[activeState].benefitRu}
                </span>
              </div>
              <p className="text-sm text-text-main/40">
                Частоты: {BRAINWAVE_INFO[activeState].range}
              </p>
            </div>
          )}

          {/* Список пресетов */}
          <div className="space-y-2">
            {filteredPresets.map((preset) => {
              const isSelected = activePresetId === `binaural_${preset.id}`;

              return (
                <Card
                  key={preset.id}
                  className={`p-4 cursor-pointer transition-all border-2 ${
                    isSelected
                      ? "border-brand bg-brand/5"
                      : "border-transparent bg-bg-inner hover:border-white/5"
                  }`}
                  style={{
                    borderLeft: `4px solid ${preset.color}`,
                  }}
                  onClick={(e: any) => {
                    e.stopPropagation();
                    handlePlay(preset);
                  }}
                >
                  <div className="flex items-center gap-3">
                    <Button
                      variant={isSelected ? "default" : "outline"}
                      size="icon"
                      className={`flex-shrink-0 w-8 h-8 rounded-full cursor-pointer ${
                        isSelected ? "bg-brand" : "bg-bg-inner"
                      }`}
                      onClick={(e: any) => {
                        e.stopPropagation();
                        handlePlay(preset);
                      }}
                    >
                      {isSelected ? (
                        <Square
                          strokeWidth={1.5}
                          className="w-3 h-3 text-white"
                        />
                      ) : (
                        <Play
                          strokeWidth={1.5}
                          className="w-3 h-3 ml-0.5 text-brand"
                        />
                      )}
                    </Button>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-base">{preset.nameRu}</h4>
                      <p className="text-sm text-text-main/40 truncate">
                        {preset.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge
                          variant="outline"
                          className="text-[10px] text-text-main/30 border-white/5"
                        >
                          {BRAINWAVE_ICONS[preset.brainwaveState]}
                          <span className="ml-1">
                            {BRAINWAVE_LABELS[preset.brainwaveState]}
                          </span>
                        </Badge>
                        <Badge
                          variant="outline"
                          className="text-[10px] text-text-main/30 border-white/5"
                        >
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
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium text-text-main/30 mb-2 block">
                Громкость: {volume}%
              </label>
              <Slider
                value={[volume]}
                max={100}
                step={1}
                onValueChange={([v]: number[]) => setVolume(v)}
                className="cursor-pointer"
              />
            </div>
            {activePresetId?.startsWith("binaural_") && (
              <Button
                variant="outline"
                size="icon"
                onClick={onStop}
                className="flex-shrink-0 w-10 h-10 rounded-xl border-brand/20 bg-brand/5 text-brand hover:bg-brand/10 cursor-pointer"
                title="Остановить"
              >
                <Square strokeWidth={1.5} className="w-5 h-5" />
              </Button>
            )}
          </div>

          {/* Предупреждение */}
          <p className="text-[10px] text-text-main/30 text-center">
            ⚠️ Не рекомендуется при эпилепсии. Начинай с низкой громкости.
          </p>
        </div>
      </Card>
    </div>
  );
};
