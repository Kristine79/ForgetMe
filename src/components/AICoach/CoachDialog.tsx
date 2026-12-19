import React, { useState, useEffect, useRef } from "react";
import { X, Send, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { sendCoachMessage } from "../../services/coachService";
import type { CoachMessage } from "../../types/coach";
import { CoachMessageComponent } from "./CoachMessage";
import { QuickReplies } from "./QuickReplies";
import { db, getAppMode } from "../../utils/db";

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
      const initialText = i18n.language === "ru" 
        ? "Привет. Я здесь, чтобы поддержать тебя. Чувствовать вероятность срыва, боль или растерянность в этом процессе — абсолютно нормально. Что у тебя на уме прямо сейчас? Можешь написать или просто нажать на микрофон и выговориться."
        : "Hello. I'm here to support you. It's totally normal to feel strong urges, pain, or confusion during this process. What's on your mind right now? You can write or just tap the microphone and speak out.";
      
      const initialButtons = i18n.language === "ru"
        ? ["Мне очень плохо прямо сейчас", "Я хочу написать ему/ей", "Просто побудем в тишине"]
        : ["I feel very bad right now", "I want to write to them", "Let's just stay in silence"];

      setMessages([
        {
          id: "initial",
          sender: "coach",
          text: initialText,
          timestamp: Date.now(),
          quickReplies: initialButtons,
        },
      ]);
    }
  }, [open, messages.length, i18n.language]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const parseCoachResponse = (response: string) => {
    if (response.includes("[BUTTONS]")) {
      const parts = response.split("[BUTTONS]");
      const text = parts[0].trim();
      try {
        const buttonsText = parts[1].trim();
        const buttons = JSON.parse(buttonsText);
        return { text, buttons: Array.isArray(buttons) ? buttons : [] };
      } catch (e) {
        console.error("Failed to parse buttons", e);
        return { text: response, buttons: [] };
      }
    }
    return { text: response, buttons: [] };
  };

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;
    if (getAppMode() === "demo") {
      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), sender: "user", text, timestamp: Date.now() },
        { id: (Date.now() + 1).toString(), sender: "coach", text: "AI is disabled in Demo Mode. Switch to real mode to send requests.", timestamp: Date.now() },
      ]);
      setInput("");
      return;
    }

    const existingUserMsg = messages.find((m) => m.sender === "user" && m.text === text && m.id.startsWith("retry-") === false);
    const userMsg: CoachMessage = {
      id: Date.now().toString(),
      sender: "user",
      text,
      timestamp: Date.now(),
    };

    const shouldAddUserMsg = !messages.length || messages[messages.length - 1]?.text !== text || messages[messages.length - 1]?.sender !== "user";
    if (shouldAddUserMsg) {
      setMessages((prev) => [...prev, userMsg]);
    }
    setInput("");
    setIsLoading(true);

    try {
      // Minimal aggregated context only (no journal/letters/personal text)
      const urges = db.getUrges();
      const thisWeekUrges = urges.filter(
        (u: any) => u.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000,
      );

      const context = {
        totalUrgesThisWeek: thisWeekUrges.length,
      };

      const historyForRequest = shouldAddUserMsg ? [...messages, userMsg] : messages;
      const result = await sendCoachMessage(
        text,
        historyForRequest,
        context,
        i18n.language,
      );

      if (!result.ok) {
        const errorText = (result as { ok: false; error: string }).error;
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            sender: "coach",
            text: errorText,
            timestamp: Date.now(),
          },
        ]);
        setInput(text);
        return;
      }

      const { text: replyText, buttons } = parseCoachResponse((result as { ok: true; reply: string }).reply);

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: "coach",
          text: replyText,
          timestamp: Date.now(),
          quickReplies: buttons,
        },
      ]);
    } catch (e) {
      console.error(e);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: "coach",
          text: i18n.language === "ru"
            ? "Не удалось получить ответ. Проверьте соединение и попробуйте ещё раз."
            : "Couldn't get a response. Please check your connection and try again.",
          timestamp: Date.now(),
        },
      ]);
      setInput(text);
    } finally {
      setIsLoading(false);
    }
  };

  if (!open) return null;

  const lastMessage = messages[messages.length - 1];
  const showQuickReplies = lastMessage?.sender === "coach" && !isLoading && lastMessage.quickReplies;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-[#1a1a1a] w-full max-w-md h-[85vh] max-h-[850px] rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col border border-zinc-800 overflow-hidden transition-all duration-500">
        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between bg-[#1a1a1a] border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center ring-1 ring-purple-500/20">
              <span className="text-purple-400 text-sm font-black tracking-tighter">AI</span>
            </div>
            <div>
              <h2 className="font-display tracking-tight text-zinc-100 text-xl leading-none">
                FORGETME AI
              </h2>
              <div className="flex items-center gap-1.5 mt-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-[10px] text-emerald-500 font-sans font-bold uppercase tracking-widest leading-none">Online</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onClose}
              title={t("Minimize", "Свернуть")}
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
          {showQuickReplies && (
            <QuickReplies replies={lastMessage.quickReplies || []} onReply={handleSend} />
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
