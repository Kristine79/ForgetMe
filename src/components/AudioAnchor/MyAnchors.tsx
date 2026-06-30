/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license ForgetMe - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import React from "react";
import { Plus, Mic, Music } from "lucide-react";
import { AnchorPlayer } from "./AnchorPlayer";
import type { AudioAnchor } from "../../types/audioAnchor";

// Inline UI components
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

interface MyAnchorsProps {
  anchors: AudioAnchor[];
  playingAnchorId: string | null;
  onPlay: (anchor: AudioAnchor) => void;
  onStop: () => void;
  onFavorite: (anchor: AudioAnchor) => void;
  onDelete: (id: string) => void;
  onAddVoice: () => void;
  onAddSound: () => void;
}

export const MyAnchors: React.FC<MyAnchorsProps> = ({
  anchors,
  playingAnchorId,
  onPlay,
  onStop,
  onFavorite,
  onDelete,
  onAddVoice,
  onAddSound,
}) => {
  if (anchors.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-3">🎙️</div>
        <p className="text-text-main/60 mb-1">
          У тебя пока нет своих аудио-якорей
        </p>
        <p className="text-sm text-text-main/30 mb-4">
          Создай голосовую аффирмацию или выбери звук
        </p>
        <div className="flex gap-2 justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={onAddVoice}
            className="cursor-pointer"
          >
            <Mic strokeWidth={1.5} className="w-4 h-4 mr-1 text-brand" />
            Записать голос
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onAddSound}
            className="cursor-pointer"
          >
            <Music className="w-4 h-4 mr-1 text-brand" />
            Выбрать звук
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-text-main/40">
          Якоря ({anchors.length})
        </h3>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="text-sm cursor-pointer"
            onClick={onAddVoice}
          >
            <Mic strokeWidth={1.5} className="w-3 h-3 mr-1" />
            Голос
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-sm cursor-pointer"
            onClick={onAddSound}
          >
            <Music className="w-3 h-3 mr-1" />
            Звук
          </Button>
        </div>
      </div>

      {anchors.map((anchor) => (
        <AnchorPlayer
          key={anchor.id}
          anchor={anchor}
          isPlaying={playingAnchorId === anchor.id}
          onPlay={() => onPlay(anchor)}
          onStop={onStop}
          onFavorite={() => onFavorite(anchor)}
          onDelete={() => onDelete(anchor.id)}
        />
      ))}
    </div>
  );
};
