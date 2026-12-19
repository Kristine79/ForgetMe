import React, { useState, useEffect } from "react";
import {
  Plus,
  Mail,
  MailOpen,
  Clock,
  CheckCircle2,
  PenLine,
  Trash2,
} from "lucide-react";
import { letterService } from "../../services/letterService";
import { LetterReader } from "./LetterReader";
import type { FutureLetter, LetterReminder } from "../../types/letters";
import { subscribe } from "../../utils/db";
import { useTranslation } from "react-i18next";

interface FutureLetterTabProps {
  onWriteNew: () => void;
}

export const FutureLetterTab: React.FC<FutureLetterTabProps> = ({
  onWriteNew,
}) => {
  const { t } = useTranslation();
  const [readingLetter, setReadingLetter] = useState<FutureLetter | null>(null);

  const [allLetters, setAllLetters] = useState<FutureLetter[]>([]);
  const [upcomingReminders, setUpcomingReminders] = useState<LetterReminder[]>(
    [],
  );
  const [pendingDeliveries, setPendingDeliveries] = useState<FutureLetter[]>(
    [],
  );

  const loadData = async () => {
    setAllLetters(await letterService.getAllLetters());
    setUpcomingReminders(await letterService.getUpcomingReminders());
    setPendingDeliveries(await letterService.getPendingDeliveries());
  };

  useEffect(() => {
    loadData();
    return subscribe("futureLetters", loadData);
  }, []);

  useEffect(() => {
    if (pendingDeliveries && pendingDeliveries.length > 0) {
      setReadingLetter(pendingDeliveries[0]);
    }
  }, [pendingDeliveries]);

  const deliveredLetters = allLetters.filter((l) => l.isRead) || [];
  const waitingLetters = allLetters.filter((l) => !l.isRead) || [];

  const handleDeleteLetter = async (id: string) => {
    const ok = window.confirm(t("Delete this letter?", "Удалить это письмо?"));
    if (!ok) return;
    await letterService.deleteLetter(id);
    if (readingLetter?.id === id) setReadingLetter(null);
    await loadData();
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl md:text-4xl font-display text-text-main leading-[1.35]">
            ✉️ {t("Letters to the Future", "Письма в будущее")}
          </h2>
          <p className="text-base text-text-main/50">
            {t(
              "Messages to yourself through time",
              "Послания себе сквозь время",
            )}
          </p>
        </div>
        <button
          onClick={onWriteNew}
          className="flex items-center px-4 py-2 bg-brand/10 border border-brand/20 hover:bg-brand/20 text-text-main rounded-xl font-medium text-base transition-colors cursor-pointer"
        >
          <Plus strokeWidth={1.5} className="w-4 h-4 mr-1 text-brand" />
          {t("Write", "Написать")}
        </button>
      </div>

      {upcomingReminders && upcomingReminders.length > 0 && (
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-text-main/40 mb-2 flex items-center gap-2">
            <Clock strokeWidth={1.5} className="w-4 h-4" />
            {t("To be delivered soon", "Скоро будет доставлено")}
          </h3>
          <div className="space-y-2">
            {upcomingReminders.slice(0, 3).map((reminder) => (
              <div
                key={reminder.letterId}
                className="p-3 bg-brand/10 border border-brand/20 rounded-2xl flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="text-3xl">💌</div>
                  <div>
                    <p className="font-semibold text-text-main">
                      {reminder.title}
                    </p>
                    <p className="text-sm text-brand">
                      {t("In", "Через")} {reminder.daysLeft} {t("days", "дней")}
                    </p>
                  </div>
                </div>
                <div className="px-2 py-1 text-sm border border-brand/20 rounded-md text-brand">
                  {new Date(reminder.deliveryDate).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {waitingLetters.length > 0 && (
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-text-main/40 mb-2 flex items-center gap-2">
            <Mail strokeWidth={1.5} className="w-4 h-4" />
            {t("On the way", "В пути")} ({waitingLetters.length})
          </h3>
          <div className="space-y-2">
            {waitingLetters.map((letter) => (
              <div
                key={letter.id}
                className="p-3 bg-bg-card border border-white/5 rounded-2xl opacity-70 hover:opacity-100 transition-opacity flex items-center gap-3"
              >
                <div className="text-3xl">✉️</div>
                <div className="flex-1">
                  <p className="font-semibold text-text-main">{letter.title}</p>
                  <p className="text-sm text-text-main/30">
                    {t("Delivery:", "Доставка:")}{" "}
                    {new Date(letter.deliveryDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {deliveredLetters.length > 0 && (
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-text-main/40 mb-2 flex items-center gap-2">
            <MailOpen className="w-4 h-4" />
            {t("Read", "Прочитано")} ({deliveredLetters.length})
          </h3>
          <div className="space-y-2">
            {deliveredLetters.map((letter) => (
              <div
                key={letter.id}
                className="p-3 bg-bg-card border border-white/5 rounded-2xl cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setReadingLetter(letter)}
              >
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{letter.reaction || "💌"}</div>
                  <div className="flex-1">
                    <p className="font-semibold text-text-main">
                      {letter.title}
                    </p>
                    <p className="text-sm text-text-main/30">
                      {t("Read on", "Прочитано")}{" "}
                      {new Date(letter.readAt!).toLocaleDateString()}
                    </p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-brand" />
                </div>
                {letter.reflection && (
                  <p className="text-sm text-text-main/30 mt-2 italic line-clamp-2">
                    "{letter.reflection}"
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {allLetters && allLetters.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">💌</div>
          <h3 className="text-xl font-medium text-text-main/60 mb-2">
            {t("You don't have any letters yet", "У тебя пока нет писем")}
          </h3>
          <p className="text-base text-text-main/30 mb-4 max-w-sm mx-auto">
            {t(
              "Write your first letter to the future — it's like a time capsule for your feelings",
              "Напиши первое письмо себе в будущее — это как капсула времени для твоих чувств",
            )}
          </p>
          <button
            onClick={onWriteNew}
            className="inline-flex items-center px-4 py-2 bg-brand/10 border border-brand/20 hover:bg-brand/20 text-text-main rounded-xl font-medium text-base transition-colors cursor-pointer"
          >
            <PenLine strokeWidth={1.5} className="w-4 h-4 mr-2 text-brand" />
            {t("Write first letter", "Написать первое письмо")}
          </button>
        </div>
      )}

      {readingLetter && (
        <LetterReader
          letter={readingLetter}
          onClose={() => setReadingLetter(null)}
        />
      )}
    </div>
  );
};
