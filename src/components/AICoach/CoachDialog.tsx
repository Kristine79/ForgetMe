import React, { useState, useEffect, useRef } from "react";
import { X, Send, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { sendCoachMessage } from "../../services/coachService";
import type { CoachMessage } from "../../types/coach";
import { CoachMessageComponent } from "./CoachMessage";
import { QuickReplies } from "./QuickReplies";
import { db } from "../../utils/db";

interface CoachDialogProps {
  open: boolean;
  onClose: () => void;
}

export const CoachDialog: React.FC<CoachDialogProps> = ({ open, onClose }) => {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          id: "initial",
          sender: "coach",
          text: t(
            "Hello. I'm here to support you. It's totally normal to feel strong urges during this process. What's on your mind right now?",
          ),
          timestamp: Date.now(),
        },
      ]);
    }
  }, [open, messages.length, t]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isCollapsed]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMsg: CoachMessage = {
      id: Date.now().toString(),
      sender: "user",
      text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      // Fetch actual stats for context
      const urges = db.getUrges();
      const thisWeekUrges = urges.filter(
        (u: any) => u.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000,
      );
      const journals = db.getJournals();
      const lastJournal = journals.length > 0 ? journals[0].notes : "";

      const context = {
        totalUrgesThisWeek: thisWeekUrges.length,
        successfulIntercepts: thisWeekUrges.length, // Simplified
        currentStreak: 0, // Simplified
        lastJournalEntry: lastJournal,
      };

      const reply = await sendCoachMessage(
        text,
        messages,
        context,
        i18n.language,
      );

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: "coach",
          text: reply,
          timestamp: Date.now(),
        },
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  if (!open) return null;

  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  return (
    <div
      className={`fixed z-50 flex transition-all duration-500 ${
        isCollapsed
          ? "bottom-24 right-4 items-end justify-end pointer-events-none"
          : "inset-0 items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      }`}
    >
      <div
        className={`bg-[#1a1a1a] w-full max-w-md rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col border border-zinc-800 overflow-hidden transition-all duration-500 pointer-events-auto ${
          isCollapsed ? "h-[500px] w-[350px] scale-90 opacity-0 pointer-events-none translate-x-20 translate-y-20" : "h-[85vh] max-h-[850px]"
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between bg-[#1a1a1a] border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center ring-1 ring-purple-500/20">
              <span className="text-purple-400 text-sm font-black tracking-tighter">AI</span>
            </div>
            <div>
              <h2 className="font-display tracking-tight text-zinc-100 text-xl leading-none">
                AI Friend
              </h2>
              <div className="flex items-center gap-1.5 mt-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-[10px] text-emerald-500 font-sans font-bold uppercase tracking-widest leading-none">Online</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={toggleCollapse}
              title={isCollapsed ? t("Expand") : t("Collapse")}
              className="p-2 text-zinc-500 hover:text-zinc-200 rounded-xl hover:bg-zinc-800 transition-colors"
            >
              <div className={`w-4 h-4 border-2 border-zinc-500 rounded-sm transition-all ${isCollapsed ? "bg-zinc-500" : "group-hover:border-zinc-200"}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-zinc-500 hover:text-zinc-200 rounded-xl hover:bg-zinc-800 transition-colors"
            >
              <X strokeWidth={1.5} className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col scrollbar-hide bg-[#121212]">
          {messages.map((msg) => (
            <CoachMessageComponent key={msg.id} message={msg} />
          ))}
          {isLoading && (
            <div className="flex justify-start mb-4">
              <div className="bg-[#1a1a1a] px-4 py-3 rounded-2xl rounded-tl-sm border border-zinc-800 shadow-sm flex gap-1.5 items-center">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce"
                  style={{ animationDelay: "0ms" }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce"
                  style={{ animationDelay: "150ms" }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce"
                  style={{ animationDelay: "300ms" }}
                />
              </div>
            </div>
          )}
          {messages.length < 3 && !isLoading && (
            <QuickReplies onReply={handleSend} />
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-[#1a1a1a] border-t border-zinc-800">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("Type your message...", "Type your message...")}
              disabled={isLoading}
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-2xl px-5 py-3 text-base text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-purple-500 transition-all shadow-inner"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="p-3.5 rounded-2xl bg-purple-500 text-white disabled:opacity-30 disabled:grayscale flex items-center justify-center transition-all shadow-lg shadow-purple-500/20 active:scale-95"
            >
              {isLoading ? (
                <Loader2 strokeWidth={1.5} className="w-5 h-5 animate-spin" />
              ) : (
                <Send strokeWidth={1.5} className="w-5 h-5" />
              )}
            </button>
          </form>
          <p className="text-[10px] text-zinc-600 text-center mt-3 font-medium uppercase tracking-[0.15em]">ForgetMe AI Protocol v1.0</p>
        </div>
      </div>
    </div>
  );
};
