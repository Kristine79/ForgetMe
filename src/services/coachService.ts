import { getCoachPrompt, buildCoachContext } from "../prompts/coachPrompts";
import type { CoachMessage, CoachContext } from "../types/coach";

const COACH_API_ENDPOINT = "/api/coach";

const OFFLINE_RESPONSES_RU = [
  "Похоже, я сейчас без связи. Но знаешь, это хороший момент — давай просто подышим вместе. Квадратное дыхание: вдох 4 секунды, задержка 4, выдох 4, задержка 4. Попробуешь?",
  "Я оффлайн, но ты не один/одна. Что если прямо сейчас написать все мысли в дневник? Просто выгрузить их из головы на бумагу. Это помогает, правда.",
  "Нет связи со мной, но есть связь с тобой. Положи руку на грудь. Чувствуешь сердцебиение? Сделай 3 глубоких вдоха. Ты справляешься.",
];

const OFFLINE_RESPONSES_EN = [
  "It looks like I'm offline right now. But you know, this is a good moment—let's just breathe together. Box breathing: inhale 4 seconds, hold 4, exhale 4, hold 4. Want to try?",
  "I'm offline, but you are not alone. What if you write all your thoughts in the journal right now? Just get them out of your head and onto paper. It really helps.",
  "No connection with me, but there is a connection with you. Place your hand on your chest. Feel your heartbeat? Take 3 deep breaths. You can handle this.",
];

export const sendCoachMessage = async (
  userMessage: string,
  conversationHistory: CoachMessage[],
  userContext: CoachContext,
  locale: string = "ru",
): Promise<string> => {
  try {
    const systemPrompt =
      getCoachPrompt(locale) + "\n" + buildCoachContext(userContext);

    // Формируем историю для Gemini
    const messages = [
      { role: "user", parts: [{ text: systemPrompt }] },
      {
        role: "model",
        parts: [
          {
            text:
              locale === "ru"
                ? "Поняла. Я готов помогать."
                : "Understood. I am ready to help.",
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

    if (!response.ok) throw new Error("API error");

    const data = await response.json();
    return data.reply;
  } catch (error) {
    console.error("Coach API error:", error);
    // Fallback к оффлайн-ответам
    const responses =
      locale === "ru" ? OFFLINE_RESPONSES_RU : OFFLINE_RESPONSES_EN;
    return responses[Math.floor(Math.random() * responses.length)];
  }
};
