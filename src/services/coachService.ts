import { getCoachPrompt, buildCoachContext } from "../prompts/coachPrompts";
import type { CoachMessage, CoachContext } from "../types/coach";

const COACH_API_ENDPOINT = "/api/coach";

export type CoachSendResult =
  | { ok: true; reply: string }
  | { ok: false; error: string };

export const sendCoachMessage = async (
  userMessage: string,
  conversationHistory: CoachMessage[],
  userContext: CoachContext,
  locale: string = "ru",
): Promise<CoachSendResult> => {
  try {
    const systemPrompt =
      getCoachPrompt(locale) + "\n" + buildCoachContext(userContext);

    const messages = [
      { role: "user", parts: [{ text: systemPrompt }] },
      {
        role: "model",
        parts: [
          {
            text:
              locale === "ru"
                ? "Понял(а). Я готов(а) поддержать."
                : "Understood. I'm here to support you.",
          },
        ],
      },
      ...conversationHistory.map((msg) => ({
        role: msg.sender === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
      })),
      { role: "user", parts: [{ text: userMessage }] },
    ];

    const response = await fetch(COACH_API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, locale }),
    });

    if (!response.ok) {
      return {
        ok: false,
        error:
          locale === "ru"
            ? "Не удалось получить ответ. Проверьте соединение и попробуйте ещё раз."
            : "Couldn't get a response. Please check your connection and try again.",
      };
    }

    const data = await response.json();
    if (typeof data?.reply !== "string" || !data.reply.trim()) {
      return {
        ok: false,
        error:
          locale === "ru"
            ? "Ответ не получен. Попробуйте отправить сообщение ещё раз."
            : "No response received. Please try sending your message again.",
      };
    }
    return { ok: true, reply: data.reply };
  } catch (error) {
    console.error("Coach API error:", error);
    return {
      ok: false,
      error:
        locale === "ru"
          ? "Не удалось получить ответ. Проверьте соединение и попробуйте ещё раз."
          : "Couldn't get a response. Please check your connection and try again.",
    };
  }
};
