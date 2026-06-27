import { db } from "../utils/db";
import type {
  FutureLetter,
  LetterDeliveryTime,
  LetterMood,
  LetterReminder,
} from "../types/letters";

export const letterService = {
  async createLetter(data: {
    title: string;
    content: string;
    mood: LetterMood;
    deliveryInDays: LetterDeliveryTime;
  }): Promise<FutureLetter> {
    const now = Date.now();
    const deliveryDate = now + data.deliveryInDays * 24 * 60 * 60 * 1000;

    const letter: FutureLetter = {
      id: `letter_${now}_${Math.random().toString(36).substr(2, 9)}`,
      title: data.title,
      content: data.content,
      mood: data.mood,
      deliveryInDays: data.deliveryInDays,
      writtenAt: now,
      deliveryDate,
      isRead: false,
      reminderCount: 0,
    };

    db.saveFutureLetter(letter);

    await this.scheduleDelivery(letter);

    return letter;
  },

  async scheduleDelivery(letter: FutureLetter): Promise<void> {
    if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: "SCHEDULE_LETTER_DELIVERY",
        payload: {
          letterId: letter.id,
          deliveryDate: letter.deliveryDate,
          title: letter.title,
        },
      });
    }

    db.saveLetterDelivery({
      letterId: letter.id,
      deliveryDate: letter.deliveryDate,
      isDelivered: false,
    });
  },

  async getPendingDeliveries(): Promise<FutureLetter[]> {
    const now = Date.now();
    const letters: FutureLetter[] = db.getFutureLetters();
    return letters.filter(
      (letter) => letter.deliveryDate <= now && !letter.isRead,
    );
  },

  async markAsRead(
    letterId: string,
    reaction?: string,
    reflection?: string,
  ): Promise<void> {
    db.updateFutureLetter(letterId, {
      isRead: true,
      readAt: Date.now(),
      reaction,
      reflection,
    });
  },

  async getAllLetters(): Promise<FutureLetter[]> {
    return db.getFutureLetters().sort((a, b) => b.writtenAt - a.writtenAt);
  },

  async getUpcomingReminders(): Promise<LetterReminder[]> {
    const now = Date.now();
    const letters: FutureLetter[] = db
      .getFutureLetters()
      .filter((l) => !l.isRead);

    return letters
      .filter((letter) => letter.deliveryDate > now)
      .map((letter) => ({
        letterId: letter.id,
        title: letter.title,
        deliveryDate: letter.deliveryDate,
        daysLeft: Math.ceil(
          (letter.deliveryDate - now) / (24 * 60 * 60 * 1000),
        ),
      }))
      .sort((a, b) => a.daysLeft - b.daysLeft);
  },

  async deleteLetter(letterId: string): Promise<void> {
    db.deleteFutureLetter(letterId);
    db.deleteLetterDelivery(letterId);
  },
};
