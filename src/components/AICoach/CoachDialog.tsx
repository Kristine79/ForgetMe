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
  }, [messages]);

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-zinc-50 dark:bg-zinc-900 w-full max-w-md rounded-2xl shadow-2xl flex flex-col h-[80vh] max-h-[800px] border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 flex items-center justify-between bg-white dark:bg-[#0f0f0f] border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-purple-500/10   flex items-center justify-center">
              <span className="text-white text-xs font-bold">AI</span>
            </div>
            <div>
              <h2 className="font-semibold text-zinc-800 dark:text-zinc-100 text-sm">
                AI Recovery Coach
              </h2>
              <p className="text-[10px] text-purple-500 font-medium">Online</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col">
          {messages.map((msg) => (
            <CoachMessageComponent key={msg.id} message={msg} />
          ))}
          {isLoading && (
            <div className="flex justify-start mb-4">
              <div className="bg-white dark:bg-zinc-800 px-4 py-2.5 rounded-2xl rounded-tl-sm border border-zinc-100 dark:border-zinc-700 shadow-sm flex gap-1 items-center">
                <span
                  className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"
                  style={{ animationDelay: "0ms" }}
                />
                <span
                  className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"
                  style={{ animationDelay: "150ms" }}
                />
                <span
                  className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"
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
        <div className="p-3 bg-white dark:bg-[#0f0f0f] border-t border-zinc-200 dark:border-zinc-800">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("Type your message...", "Type your message...")}
              disabled={isLoading}
              className="flex-1 bg-zinc-100 dark:bg-zinc-800 border-none rounded-full px-4 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="p-2.5 rounded-full bg-purple-600 text-white disabled:opacity-50 disabled:bg-zinc-400 flex items-center justify-center transition-colors"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
