/**
 * @copyright Copyright (c) 2024 [Your Full Name]
 * @license ForgetMe - Dual License (MIT Non-Commercial / Commercial)
 * @see https://github.com/[username]/no-contact-shield
 */

import { db } from "./db";
import type { FutureLetter } from "../types/letters";

interface ScheduledDelivery {
  letterId: string;
  deliveryDate: number;
  isDelivered: boolean;
  notificationSent: boolean;
}

/**
 * Планировщик доставки писем в будущее
 * Работает через localStorage
 */
export const letterScheduler = {
  /**
   * Запланировать доставку письма
   */
  async schedule(letter: FutureLetter): Promise<void> {
    const scheduled: ScheduledDelivery = {
      letterId: letter.id,
      deliveryDate: letter.deliveryDate,
      isDelivered: false,
      notificationSent: false,
    };

    db.saveLetterDelivery(scheduled);

    // Если есть Service Worker — регистрируем отложенное уведомление
    if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
      const delay = letter.deliveryDate - Date.now();

      if (delay > 0 && delay < 30 * 24 * 60 * 60 * 1000) {
        // Максимум 30 дней
        navigator.serviceWorker.controller.postMessage({
          type: "SCHEDULE_LETTER_DELIVERY",
          payload: {
            letterId: letter.id,
            deliveryDate: letter.deliveryDate,
            title: letter.title,
          },
        });
      }
    }
  },

  /**
   * Проверить письма, которые пора доставить
   */
  async checkPendingDeliveries(): Promise<FutureLetter[]> {
    const now = Date.now();
    const allDeliveries = db.getLetterDeliveries() as ScheduledDelivery[];

    // Получаем все неотправленные доставки
    const pendingDeliveries = allDeliveries.filter(
      (d) => !d.isDelivered && d.deliveryDate <= now,
    );

    if (pendingDeliveries.length === 0) return [];

    // Получаем сами письма
    const letterIds = pendingDeliveries.map((d) => d.letterId);
    const letters = (db.getFutureLetters() as FutureLetter[]).filter(
      (l) => letterIds.includes(l.id) && !l.isRead,
    );

    return letters;
  },

  /**
   * Отметить письмо как доставленное
   */
  async markAsDelivered(letterId: string): Promise<void> {
    const all = db.getLetterDeliveries() as ScheduledDelivery[];
    const item = all.find((d) => d.letterId === letterId);
    if (item) {
      item.isDelivered = true;
      db.deleteLetterDelivery(letterId);
      db.saveLetterDelivery(item);
    }
  },

  /**
   * Отметить уведомление как отправленное
   */
  async markNotificationSent(letterId: string): Promise<void> {
    const all = db.getLetterDeliveries() as ScheduledDelivery[];
    const item = all.find((d) => d.letterId === letterId);
    if (item) {
      item.notificationSent = true;
      db.deleteLetterDelivery(letterId);
      db.saveLetterDelivery(item);
    }
  },

  /**
   * Получить статистику доставок
   */
  async getStats(): Promise<{
    total: number;
    pending: number;
    delivered: number;
    upcomingToday: number;
    upcomingWeek: number;
  }> {
    const now = Date.now();
    const allDeliveries = db.getLetterDeliveries() as ScheduledDelivery[];

    const weekFromNow = now + 7 * 24 * 60 * 60 * 1000;
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    return {
      total: allDeliveries.length,
      pending: allDeliveries.filter(
        (d) => !d.isDelivered && d.deliveryDate > now,
      ).length,
      delivered: allDeliveries.filter((d) => d.isDelivered).length,
      upcomingToday: allDeliveries.filter(
        (d) =>
          !d.isDelivered &&
          d.deliveryDate > now &&
          d.deliveryDate <= endOfToday.getTime(),
      ).length,
      upcomingWeek: allDeliveries.filter(
        (d) =>
          !d.isDelivered &&
          d.deliveryDate > now &&
          d.deliveryDate <= weekFromNow,
      ).length,
    };
  },

  /**
   * Отменить доставку
   */
  async cancelDelivery(letterId: string): Promise<void> {
    db.deleteLetterDelivery(letterId);
  },

  /**
   * Перепланировать доставку
   */
  async reschedule(letterId: string, newDeliveryDate: number): Promise<void> {
    const all = db.getLetterDeliveries() as ScheduledDelivery[];
    const item = all.find((d) => d.letterId === letterId);
    if (item) {
      item.deliveryDate = newDeliveryDate;
      db.deleteLetterDelivery(letterId);
      db.saveLetterDelivery(item);
    }
  },

  /**
   * Очистить старые доставки
   */
  async cleanOldDeliveries(): Promise<void> {
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const all = db.getLetterDeliveries() as ScheduledDelivery[];
    const toRemove = all.filter((d) => d.deliveryDate < thirtyDaysAgo);
    for (const item of toRemove) {
      db.deleteLetterDelivery(item.letterId);
    }
  },
};
