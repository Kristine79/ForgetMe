/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license ForgetMe - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import React, { useState } from "react";
import { X, Save, Volume2, Clock, Mic, Radio } from "lucide-react";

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

const Switch = React.forwardRef<HTMLButtonElement, any>(
  ({ className, checked, onCheckedChange, ...props }, ref) => {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        ref={ref}
        onClick={() => onCheckedChange?.(!checked)}
        className={`peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-50 ${checked ? "bg-purple-600" : "bg-zinc-200 dark:bg-zinc-800"} ${className || ""}`}
        {...props}
      >
        <span
          className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform ${checked ? "tranzinc-x-5" : "tranzinc-x-0"}`}
        />
      </button>
    );
  },
);
Switch.displayName = "Switch";

const Slider = React.forwardRef<HTMLInputElement, any>(
  (
    { className, value, onValueChange, max = 100, step = 1, min = 0, ...props },
    ref,
  ) => {
    return (
      <input
        type="range"
        ref={ref}
        min={min}
        max={max}
        step={step}
        value={value?.[0] || min}
        onChange={(e) => onValueChange?.([Number(e.target.value)])}
        className={`w-full accent-purple-500 ${className || ""}`}
        {...props}
      />
    );
  },
);
Slider.displayName = "Slider";

interface AnchorSettingsProps {
  settings: {
    autoPlayOnUrge: boolean;
    defaultVolume: number;
    fadeInDuration: number;
    preferredType:
      "voice_affirmation" | "soundscape" | "binaural_beats" | "mixed";
  };
  onSave: (settings: AnchorSettingsProps["settings"]) => void;
  onClose: () => void;
}

export const AnchorSettings: React.FC<AnchorSettingsProps> = ({
  settings: initialSettings,
  onSave,
  onClose,
}) => {
  const [settings, setSettings] = useState(initialSettings);

  const handleSave = () => {
    onSave(settings);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold tracking-tight">
            Настройки аудио-якоря
          </h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X strokeWidth={1.5} className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-4">
          {/* Автовоспроизведение */}
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-base">Автовоспроизведение</p>
              <p className="text-sm text-zinc-500">
                Запускать якорь при входе в Urge Intercept
              </p>
            </div>
            <Switch
              checked={settings.autoPlayOnUrge}
              onCheckedChange={(checked: boolean) =>
                setSettings({ ...settings, autoPlayOnUrge: checked })
              }
            />
          </div>

          {/* Громкость по умолчанию */}
          <div>
            <label className="text-sm font-medium text-zinc-500 mb-2 flex items-center gap-2">
              <Volume2 strokeWidth={1.5} className="w-4 h-4" />
              Громкость по умолчанию: {Math.round(settings.defaultVolume * 100)}
              %
            </label>
            <Slider
              value={[settings.defaultVolume * 100]}
              max={100}
              step={5}
              onValueChange={([v]: number[]) =>
                setSettings({ ...settings, defaultVolume: v / 100 })
              }
            />
          </div>

          {/* Длительность затухания */}
          <div>
            <label className="text-sm font-medium text-zinc-500 mb-2 flex items-center gap-2">
              <Clock strokeWidth={1.5} className="w-4 h-4" />
              Плавное появление: {settings.fadeInDuration / 1000} сек
            </label>
            <Slider
              value={[settings.fadeInDuration / 1000]}
              max={10}
              min={0}
              step={1}
              onValueChange={([v]: number[]) =>
                setSettings({ ...settings, fadeInDuration: v * 1000 })
              }
            />
            <div className="flex justify-between text-[10px] text-zinc-400 mt-1">
              <span>Мгновенно</span>
              <span>10 сек</span>
            </div>
          </div>

          {/* Предпочитаемый тип */}
          <div>
            <label className="text-sm font-medium text-zinc-500 mb-2 block">
              Предпочитаемый тип якоря
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  value: "voice_affirmation" as const,
                  label: "Голос",
                  icon: <Mic strokeWidth={1.5} className="w-4 h-4" />,
                },
                {
                  value: "soundscape" as const,
                  label: "Звуки",
                  icon: <Volume2 strokeWidth={1.5} className="w-4 h-4" />,
                },
                {
                  value: "binaural_beats" as const,
                  label: "Ритмы",
                  icon: <Radio className="w-4 h-4" />,
                },
                {
                  value: "mixed" as const,
                  label: "Миксы",
                  icon: <Volume2 strokeWidth={1.5} className="w-4 h-4" />,
                },
              ].map((opt) => (
                <Button
                  key={opt.value}
                  variant={
                    settings.preferredType === opt.value ? "default" : "outline"
                  }
                  size="sm"
                  className="text-sm"
                  onClick={() =>
                    setSettings({ ...settings, preferredType: opt.value })
                  }
                >
                  {opt.icon}
                  <span className="ml-1">{opt.label}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Кнопки */}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Отмена
            </Button>
            <Button className="flex-1" onClick={handleSave}>
              <Save strokeWidth={1.5} className="w-4 h-4 mr-2" />
              Сохранить
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
