/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license ForgetMe - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import React, { useState } from "react";
import {
  Plus,
  Trash2,
  Volume2,
  Play,
  Square,
  Save,
  X,
  Layers,
  AlignLeft,
  AlignRight,
} from "lucide-react";
import { BUILT_IN_SOUNDS } from "../../data/soundscapes";
import type { SoundType, MixLayer, AudioAnchor } from "../../types/audioAnchor";
import { LucideEmoji } from "../LucideEmoji";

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

interface SoundMixerProps {
  onSave: (anchor: AudioAnchor) => void;
  onClose: () => void;
}

export const SoundMixer: React.FC<SoundMixerProps> = ({ onSave, onClose }) => {
  const [layers, setLayers] = useState<MixLayer[]>([
    { soundId: "rain_light", volume: 0.5, pan: 0, delay: 0 },
  ]);
  const [name, setName] = useState("Мой микс");
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoPlayOnUrge, setAutoPlayOnUrge] = useState(false);

  const addLayer = () => {
    if (layers.length >= 4) return;
    setLayers([
      ...layers,
      {
        soundId: "ocean_waves",
        volume: 0.3,
        pan: 0,
        delay: 0,
      },
    ]);
  };

  const removeLayer = (index: number) => {
    if (layers.length <= 1) return;
    setLayers(layers.filter((_, i) => i !== index));
  };

  const updateLayer = (index: number, updates: Partial<MixLayer>) => {
    setLayers(
      layers.map((layer, i) =>
        i === index ? { ...layer, ...updates } : layer,
      ),
    );
  };

  const handleSave = () => {
    if (!name.trim()) return;

    const anchor: AudioAnchor = {
      id: `mixed_${Date.now()}`,
      name: name.trim(),
      type: "mixed",
      createdAt: Date.now(),
      useCount: 0,
      isFavorite: false,
      mixLayers: layers,
      volume: 0.7,
      fadeInDuration: 2000,
      autoPlayOnUrge,
    };

    onSave(anchor);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Layers className="w-5 h-5 text-purple-500" />
            Микшер звуков
          </h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X strokeWidth={1.5} className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-4">
          {/* Название */}
          <div>
            <label className="text-sm font-medium text-zinc-500 mb-1 block">
              Название микса
            </label>
            <input
              className="w-full rounded-xl border p-2 text-base"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например: 'Дождь и костёр'"
            />
          </div>

          {/* Слои */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-zinc-500">
                Слои ({layers.length}/4)
              </label>
              <Button
                variant="ghost"
                size="sm"
                className="text-sm"
                onClick={addLayer}
                disabled={layers.length >= 4}
              >
                <Plus strokeWidth={1.5} className="w-3 h-3 mr-1" />
                Добавить
              </Button>
            </div>

            <div className="space-y-3">
              {layers.map((layer, index) => {
                const sound = BUILT_IN_SOUNDS.find(
                  (s) => s.id === layer.soundId,
                );

                return (
                  <Card key={index} className="p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-brand/10">
                          <LucideEmoji
                            emoji={sound?.emoji || "🎵"}
                            className="w-5 h-5 text-brand"
                          />
                        </div>
                        <select
                          className="text-sm rounded border p-1 bg-white dark:bg-gray-800"
                          value={layer.soundId}
                          onChange={(e) =>
                            updateLayer(index, {
                              soundId: e.target.value as SoundType,
                            })
                          }
                        >
                          {BUILT_IN_SOUNDS.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.nameRu}
                            </option>
                          ))}
                        </select>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 text-red-400"
                        onClick={() => removeLayer(index)}
                        disabled={layers.length <= 1}
                      >
                        <Trash2 strokeWidth={1.5} className="w-3 h-3" />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {/* Громкость */}
                      <div className="flex items-center gap-2">
                        <Volume2
                          strokeWidth={1.5}
                          className="w-3 h-3 text-zinc-400 flex-shrink-0"
                        />
                        <Slider
                          value={[layer.volume * 100]}
                          max={100}
                          step={1}
                          onValueChange={([v]: number[]) =>
                            updateLayer(index, { volume: v / 100 })
                          }
                          className="flex-1"
                        />
                        <span className="text-[10px] text-zinc-500 w-8 text-right">
                          {Math.round(layer.volume * 100)}%
                        </span>
                      </div>

                      {/* Панорама */}
                      <div className="flex items-center gap-2">
                        <AlignLeft className="w-3 h-3 text-zinc-400 flex-shrink-0" />
                        <Slider
                          value={[layer.pan * 50 + 50]}
                          max={100}
                          step={1}
                          onValueChange={([v]: number[]) =>
                            updateLayer(index, { pan: (v - 50) / 50 })
                          }
                          className="flex-1"
                        />
                        <AlignRight className="w-3 h-3 text-zinc-400 flex-shrink-0" />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Автовоспроизведение */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider">
                Автовоспроизведение
              </p>
              <p className="text-sm text-zinc-500">
                При входе в Urge Intercept
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoPlayOnUrge}
              onChange={(e) => setAutoPlayOnUrge(e.target.checked)}
            />
          </div>

          {/* Кнопки */}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Отмена
            </Button>
            <Button className="flex-1" onClick={handleSave}>
              <Save strokeWidth={1.5} className="w-4 h-4 mr-2" />
              Сохранить микс
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
