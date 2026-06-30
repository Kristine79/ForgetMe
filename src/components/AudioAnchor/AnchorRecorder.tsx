/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license ForgetMe - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import React, { useState } from "react";
import {
  Mic,
  MicOff,
  Square,
  Play,
  Pause,
  Save,
  X,
  Clock,
  RefreshCw,
  Volume2,
} from "lucide-react";
import { useVoiceRecorder } from "../../hooks/useVoiceRecorder";
import { DEFAULT_AFFIRMATIONS } from "../../data/soundscapes";
import type { AudioAnchor, VoiceRecording } from "../../types/audioAnchor";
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

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={`flex min-h-[80px] w-full rounded-md border border-none bg-bg-inner px-4 py-3 text-base rounded-2xl shadow-inner text-text-main focus:outline-none focus:border-brand/50 ${className || ""}`}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

interface AnchorRecorderProps {
  onSave: (anchor: AudioAnchor) => void;
  onClose: () => void;
}

export const AnchorRecorder: React.FC<AnchorRecorderProps> = ({
  onSave,
  onClose,
}) => {
  const {
    state: recorderState,
    isSupported,
    error: recorderError,
    duration,
    requestPermission,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    cancelRecording,
  } = useVoiceRecorder();

  const [name, setName] = useState("");
  const [transcript, setTranscript] = useState("");
  const [selectedAffirmation, setSelectedAffirmation] = useState<string | null>(
    null,
  );
  const [recording, setRecording] = useState<VoiceRecording | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [autoPlayOnUrge, setAutoPlayOnUrge] = useState(false);

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleStartRecording = async () => {
    if (recorderState === "idle" || recorderState === "ready") {
      if (recorderState === "idle") {
        const granted = await requestPermission();
        if (!granted) return;
      }
      setRecording(null);
      startRecording();
    }
  };

  const handleStopRecording = async () => {
    if (recorderState === "recording" || recorderState === "paused") {
      const result = await stopRecording();
      setRecording(result);
      if (!name) {
        setName(`Аффирмация ${new Date().toLocaleDateString("ru-RU")}`);
      }
    }
  };

  const handleSave = async () => {
    if (!recording || !name.trim()) return;

    setIsSaving(true);

    const anchor: AudioAnchor = {
      id: `voice_${Date.now()}`,
      name: name.trim(),
      type: "voice_affirmation",
      createdAt: Date.now(),
      useCount: 0,
      isFavorite: false,
      voiceBlob: recording.blob,
      voiceTranscript: transcript || selectedAffirmation || undefined,
      volume: 0.7,
      fadeInDuration: 1000,
      autoPlayOnUrge,
    };

    onSave(anchor);
  };

  const handleSelectAffirmation = (text: string) => {
    setSelectedAffirmation(text);
    setTranscript(text);
  };

  const isRecording = recorderState === "recording";
  const isPaused = recorderState === "paused";
  const hasRecording = recording !== null;

  if (!isSupported) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-6">
          <div className="text-center">
            <MicOff className="w-12 h-12 text-zinc-400 mx-auto mb-3" />
            <h3 className="text-2xl font-bold tracking-tight mb-2">
              Микрофон недоступен
            </h3>
            <p className="text-zinc-500 text-base mb-4">
              Ваш браузер не поддерживает запись аудио или доступ к микрофону
              ограничен.
            </p>
            <Button variant="outline" onClick={onClose}>
              Закрыть
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold tracking-tight">
            <Mic strokeWidth={1.5} className="w-5 h-5 inline mr-2" />
            Запись аффирмации
          </h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X strokeWidth={1.5} className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-4">
          {/* Why it's important help section */}
          <div className="bg-brand/5 border border-brand/10 rounded-2xl p-4">
            <h4 className="text-sm font-bold text-brand uppercase tracking-wider mb-1.5 flex items-center gap-2">
              Почему это важно?
            </h4>
            <p className="text-sm text-text-main/70 leading-relaxed">
              Твой собственный голос — самый мощный инструмент для твоего мозга.
              Слыша свои слова, ты быстрее возвращаешься в состояние
              осознанности и безопасности, чем при прослушивании чужих записей.
            </p>
          </div>

          {/* Статус записи */}
          {recorderError && (
            <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-xl text-base text-red-600 dark:text-red-400">
              {recorderError}
            </div>
          )}

          {/* Кнопки записи */}
          <div className="flex items-center justify-center gap-4">
            {!hasRecording ? (
              <>
                <Button
                  variant={isRecording ? "default" : "outline"}
                  size="lg"
                  className={`w-16 h-16 rounded-full cursor-pointer ${
                    isRecording
                      ? "bg-rose-500 hover:bg-rose-600 animate-pulse"
                      : "bg-bg-inner"
                  }`}
                  onClick={
                    isRecording ? handleStopRecording : handleStartRecording
                  }
                  disabled={
                    recorderState === "requesting" ||
                    recorderState === "stopping"
                  }
                >
                  {isRecording ? (
                    <Square strokeWidth={1.5} className="w-6 h-6 text-white" />
                  ) : (
                    <Mic strokeWidth={1.5} className="w-6 h-6 text-brand" />
                  )}
                </Button>

                {isRecording && (
                  <Button
                    variant="outline"
                    size="icon"
                    className="w-10 h-10 rounded-full cursor-pointer bg-bg-inner"
                    onClick={isPaused ? resumeRecording : pauseRecording}
                  >
                    {isPaused ? (
                      <Play strokeWidth={1.5} className="w-4 h-4 text-brand" />
                    ) : (
                      <Pause strokeWidth={1.5} className="w-4 h-4 text-brand" />
                    )}
                  </Button>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Badge className="text-base text-brand border-brand/20 bg-brand/10">
                  <Clock strokeWidth={1.5} className="w-4 h-4 mr-1" />
                  {formatDuration(recording.duration)}
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  className="cursor-pointer"
                  onClick={() => {
                    setRecording(null);
                    cancelRecording();
                  }}
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Перезаписать
                </Button>
              </div>
            )}
          </div>

          {/* Таймер */}
          {isRecording && (
            <div className="text-center">
              <span className="text-3xl font-mono font-bold text-rose-500">
                {formatDuration(duration)}
              </span>
            </div>
          )}

          {/* Название */}
          <div>
            <label className="text-sm font-medium text-zinc-500 mb-1 block">
              Название аффирмации
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например: 'Я справляюсь'"
              disabled={!hasRecording && !isRecording}
            />
          </div>

          {/* Транскрипт */}
          <div>
            <label className="text-sm font-medium text-zinc-500 mb-1 block">
              Текст аффирмации (для отображения)
            </label>
            <Textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Введи текст, который ты произносишь..."
              rows={3}
              disabled={!hasRecording && !isRecording}
            />
          </div>

          {/* Готовые аффирмации */}
          {!hasRecording && !isRecording && (
            <div>
              <label className="text-sm font-medium text-zinc-500 mb-2 block">
                Или выбери готовую:
              </label>
              <div className="space-y-1">
                {DEFAULT_AFFIRMATIONS.map((aff) => (
                  <button
                    key={aff.id}
                    onClick={() => handleSelectAffirmation(aff.textRu)}
                    className={`flex items-center gap-2 w-full text-left p-2 rounded-xl text-base transition-colors cursor-pointer ${
                      selectedAffirmation === aff.textRu
                        ? "bg-brand/20 ring-2 ring-brand"
                        : "hover:bg-bg-inner"
                    }`}
                  >
                    <div className="flex-shrink-0 p-1.5 bg-brand/10 rounded-lg">
                      <LucideEmoji
                        emoji={aff.emoji}
                        className="w-4 h-4 text-brand"
                      />
                    </div>
                    <span>{aff.textRu}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Автовоспроизведение */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider">
                Автовоспроизведение
              </p>
              <p className="text-sm text-zinc-500">
                Включать при входе в Urge Intercept
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoPlayOnUrge}
              onChange={(e) => setAutoPlayOnUrge(e.target.checked)}
              className="w-4 h-4 text-brand bg-bg-inner border-white/5 rounded focus:ring-brand cursor-pointer"
            />
          </div>

          {/* Кнопки сохранения */}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Отмена
            </Button>
            <Button
              className="flex-1"
              onClick={handleSave}
              disabled={!hasRecording || !name.trim() || isSaving}
            >
              {isSaving ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save strokeWidth={1.5} className="w-4 h-4 mr-2" />
              )}
              Сохранить
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
