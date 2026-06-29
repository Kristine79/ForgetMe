import React from "react";
import { Brain, User } from "lucide-react";
import type { CoachMessage } from "../../types/coach";

interface CoachMessageProps {
  message: CoachMessage;
}

export const CoachMessageComponent: React.FC<CoachMessageProps> = ({
  message,
}) => {
  const isCoach = message.sender === "coach";

  return (
    <div
      className={`flex w-full mb-4 ${isCoach ? "justify-start" : "justify-end"}`}
    >
      <div
        className={`flex max-w-[85%] gap-2 ${isCoach ? "flex-row" : "flex-row-reverse"}`}
      >
        <div
          className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 ${isCoach ? "bg-purple-500/10  " : "bg-zinc-700"}`}
        >
          {isCoach ? (
            <Brain strokeWidth={1.5} className="w-4 h-4 text-white" />
          ) : (
            <User className="w-4 h-4 text-zinc-400" />
          )}
        </div>
        <div
          className={`px-4 py-3 rounded-2xl ${isCoach ? "bg-[#1a1a1a] text-zinc-300 shadow-sm border border-zinc-800 rounded-tl-sm" : "bg-purple-600 text-white rounded-tr-sm shadow-lg shadow-purple-500/10"}`}
        >
          <p className="text-base whitespace-pre-wrap leading-relaxed font-sans">
            {message.text}
          </p>
          <p
            className={`text-[10px] mt-1 text-right font-sans ${isCoach ? "text-zinc-400" : "text-purple-200"}`}
          >
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      </div>
    </div>
  );
};
