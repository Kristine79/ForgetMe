import React, { useState, useEffect } from "react";
import {
  Plus,
  Mail,
  MailOpen,
  Clock,
  CheckCircle2,
  PenLine,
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

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl md:text-4xl font-display text-zinc-200 leading-[1.35]">
            ✉️ {t("Letters to the Future", "Письма в будущее")}
          </h2>
          <p className="text-base text-zinc-500 dark:text-zinc-400">
            {t(
              "Messages to yourself through time",
              "Послания себе сквозь время",
            )}
          </p>
        </div>
        <button
          onClick={onWriteNew}
          className="flex items-center px-4 py-2 bg-purple-500/10   hover: hover: text-white rounded-xl font-medium text-base transition-colors"
        >
          <Plus strokeWidth={1.5} className="w-4 h-4 mr-1" />
          {t("Write", "Написать")}
        </button>
      </div>

      {upcomingReminders && upcomingReminders.length > 0 && (
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 flex items-center gap-2">
            <Clock strokeWidth={1.5} className="w-4 h-4" />
            {t("To be delivered soon", "Скоро будет доставлено")}
          </h3>
          <div className="space-y-2">
            {upcomingReminders.slice(0, 3).map((reminder) => (
              <div
                key={reminder.letterId}
                className="p-3 bg-purple-50/50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 rounded-2xl flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="text-3xl">💌</div>
                  <div>
                    <p className="font-semibold text-zinc-100">
                      {reminder.title}
                    </p>
                    <p className="text-sm text-purple-500 dark:text-purple-300">
                      {t("In", "Через")} {reminder.daysLeft} {t("days", "дней")}
                    </p>
                  </div>
                </div>
                <div className="px-2 py-1 text-sm border border-purple-200 dark:border-purple-700 rounded-md text-purple-600 dark:text-purple-300">
                  {new Date(reminder.deliveryDate).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {waitingLetters.length > 0 && (
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 flex items-center gap-2">
            <Mail strokeWidth={1.5} className="w-4 h-4" />
            {t("On the way", "В пути")} ({waitingLetters.length})
          </h3>
          <div className="space-y-2">
            {waitingLetters.map((letter) => (
              <div
                key={letter.id}
                className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl opacity-70 hover:opacity-100 transition-opacity flex items-center gap-3"
              >
                <div className="text-3xl">✉️</div>
                <div className="flex-1">
                  <p className="font-semibold text-zinc-100">{letter.title}</p>
                  <p className="text-sm text-zinc-500">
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
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 flex items-center gap-2">
            <MailOpen className="w-4 h-4" />
            {t("Read", "Прочитано")} ({deliveredLetters.length})
          </h3>
          <div className="space-y-2">
            {deliveredLetters.map((letter) => (
              <div
                key={letter.id}
                className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setReadingLetter(letter)}
              >
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{letter.reaction || "💌"}</div>
                  <div className="flex-1">
                    <p className="font-semibold text-zinc-100">
                      {letter.title}
                    </p>
                    <p className="text-sm text-zinc-500">
                      {t("Read on", "Прочитано")}{" "}
                      {new Date(letter.readAt!).toLocaleDateString()}
                    </p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-purple-500" />
                </div>
                {letter.reflection && (
                  <p className="text-sm text-zinc-500 mt-2 italic line-clamp-2">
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
          <h3 className="text-xl font-medium text-zinc-600 dark:text-zinc-400 mb-2">
            {t("You don't have any letters yet", "У тебя пока нет писем")}
          </h3>
          <p className="text-base text-zinc-500 dark:text-zinc-400 mb-4 max-w-sm mx-auto">
            {t(
              "Write your first letter to the future — it's like a time capsule for your feelings",
              "Напиши первое письмо себе в будущее — это как капсула времени для твоих чувств",
            )}
          </p>
          <button
            onClick={onWriteNew}
            className="inline-flex items-center px-4 py-2 bg-purple-500/10   hover: hover: text-white rounded-xl font-medium text-base transition-colors"
          >
            <PenLine strokeWidth={1.5} className="w-4 h-4 mr-2" />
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
