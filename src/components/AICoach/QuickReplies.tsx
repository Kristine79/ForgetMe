import React from "react";
import { useTranslation } from "react-i18next";

interface QuickRepliesProps {
  replies: string[];
  onReply: (text: string) => void;
}

export const QuickReplies: React.FC<QuickRepliesProps> = ({ replies, onReply }) => {
  if (!replies || replies.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      {replies.map((reply, i) => (
        <button
          key={i}
          onClick={() => onReply(reply)}
          className="text-sm bg-[#1a1a1a] text-purple-400 px-4 py-2 rounded-full border border-purple-500/30 hover:bg-purple-500/10 hover:border-purple-500/50 transition-all shadow-sm active:scale-95 text-left"
        >
          {reply}
        </button>
      ))}
    </div>
  );
};
