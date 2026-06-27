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
    sm: "h-9 px-3 text-xs",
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

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={`flex min-h-[80px] w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-[#0f0f0f] dark:ring-offset-zinc-950 dark:placeholder:text-zinc-400 dark:focus-visible:ring-zinc-300 ${className || ""}`}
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
            <MicOff className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <h3 className="text-xl font-bold tracking-tight mb-2">
              Микрофон недоступен
            </h3>
            <p className="text-gray-500 text-sm mb-4">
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
          <h3 className="text-xl font-bold tracking-tight">
            <Mic className="w-5 h-5 inline mr-2" />
            Запись аффирмации
          </h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-4">
          {/* Статус записи */}
          {recorderError && (
            <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-xl text-sm text-red-600 dark:text-red-400">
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
                  className={`w-16 h-16 rounded-full ${
                    isRecording
                      ? "bg-red-500 hover:bg-red-600 animate-pulse"
                      : ""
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
                    <Square className="w-6 h-6" />
                  ) : (
                    <Mic className="w-6 h-6" />
                  )}
                </Button>

                {isRecording && (
                  <Button
                    variant="outline"
                    size="icon"
                    className="w-10 h-10 rounded-full"
                    onClick={isPaused ? resumeRecording : pauseRecording}
                  >
                    {isPaused ? (
                      <Play className="w-4 h-4" />
                    ) : (
                      <Pause className="w-4 h-4" />
                    )}
                  </Button>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Badge className="text-sm">
                  <Clock className="w-4 h-4 mr-1" />
                  {formatDuration(recording.duration)}
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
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
              <span className="text-2xl font-mono font-bold text-red-500">
                {formatDuration(duration)}
              </span>
            </div>
          )}

          {/* Название */}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">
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
            <label className="text-xs font-medium text-gray-500 mb-1 block">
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
              <label className="text-xs font-medium text-gray-500 mb-2 block">
                Или выбери готовую:
              </label>
              <div className="space-y-1">
                {DEFAULT_AFFIRMATIONS.map((aff) => (
                  <button
                    key={aff.id}
                    onClick={() => handleSelectAffirmation(aff.textRu)}
                    className={`w-full text-left p-2 rounded-xl text-sm transition-colors ${
                      selectedAffirmation === aff.textRu
                        ? "bg-purple-100 dark:bg-purple-900/50 ring-2 ring-purple-400"
                        : "hover:bg-gray-100 dark:hover:bg-gray-800"
                    }`}
                  >
                    <span className="mr-2">{aff.emoji}</span>
                    {aff.textRu}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Автовоспроизведение */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Автовоспроизведение</p>
              <p className="text-xs text-gray-500">
                Включать при входе в Urge Intercept
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoPlayOnUrge}
              onChange={(e) => setAutoPlayOnUrge(e.target.checked)}
              className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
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
                <Save className="w-4 h-4 mr-2" />
              )}
              Сохранить
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
