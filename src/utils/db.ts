import {
  UrgeEvent,
  JournalEntry,
  RealityCheckCard,
  SupportContact,
  TriggerDomain,
  PinSettings,
  ProtectionModeState,
  AntiRelapsePlan,
  AppTheme,
} from "../types";
import { processGardenAction } from "./gardenEngine";
import { checkAchievements } from "./gamification";
import { firebaseService } from "../services/firebaseService";
import { auth } from "../lib/firebase";
import { toDemoKey } from "./storageKeys";
import { getAppMode, getAppRuntimeMeta, setAppMode, type AppMode, type AppRuntimeMeta } from "./appMode";
export { getAppMode, getAppRuntimeMeta, setAppMode };
export type { AppMode, AppRuntimeMeta };

function k(realKey: string): string {
  return getAppMode() === "demo" ? toDemoKey(realKey) : realKey;
}

function realK(realKey: string): string { return realKey; }

const USER_DATA_KEYS = [
  "ncs_urges",
  "ncs_journals",
  "ncs_cards",
  "ncs_contacts",
  "ncs_triggers",
  "ncs_pin",
  "ncs_protection",
  "ncs_plans",
  "ncs_garden",
  "ncs_futureLetters",
  "ncs_letterDeliveries",
  "ncs_triggerZones",
  "ncs_locationRecords",
  "ncs_audioAnchors",
  "ncs_gamification",
  "ncs_journal_draft",
] as const;
// Simple pub/sub system to notify components when data changes
type DBEvent =
  | "urges"
  | "journals"
  | "cards"
  | "contacts"
  | "triggers"
  | "pin"
  | "protection"
  | "plans"
  | "garden"
  | "futureLetters"
  | "triggerZones"
  | "locationRecords"
  | "audioAnchors"
  | "gamification"
  | "theme"
  | "achievementUnlocked";
const listeners: Record<DBEvent, Set<(data?: any) => void>> = {
  urges: new Set(),
  journals: new Set(),
  cards: new Set(),
  contacts: new Set(),
  triggers: new Set(),
  pin: new Set(),
  protection: new Set(),
  plans: new Set(),
  garden: new Set(),
  futureLetters: new Set(),
  triggerZones: new Set(),
  locationRecords: new Set(),
  audioAnchors: new Set(),
  gamification: new Set(),
  theme: new Set(),
  achievementUnlocked: new Set(),
};

export function subscribe(
  event: DBEvent,
  callback: (data?: any) => void,
): () => void {
  listeners[event].add(callback);
  return () => {
    listeners[event].delete(callback);
  };
}

function notify(event: DBEvent, data?: any) {
  listeners[event].forEach((cb) => cb(data));
}

// Default system reality checks
const DEFAULT_REALITY_CHECKS: RealityCheckCard[] = [
  {
    id: "rc-1",
    cognitiveDistortion:
      "They are happier, completely over it, and thriving without me right now.",
    objectiveReality:
      "Social media is a curated highlight reel designed to project happiness. Everyone experiences grief, loneliness, and confusion after a breakup, regardless of what they post.",
  },
  {
    id: "rc-2",
    cognitiveDistortion:
      "If I just check their profile one last time, I will finally get the closure I need to move on.",
    objectiveReality:
      "Checking their profile rarely brings peace. Instead, it restarts the grief cycle, feeds the obsessive loop, and leaves you with new details to over-analyze.",
  },
  {
    id: "rc-3",
    cognitiveDistortion:
      "They were my absolute soulmate. I will never find anyone who understands me like they did.",
    objectiveReality:
      "Grief magnifies the good and edits out the friction. While your bond was real, there are millions of people in the world, and you are capable of building deep, healthy love again.",
  },
  {
    id: "rc-4",
    cognitiveDistortion:
      "If I don't check in or remind them of my existence, they will completely forget about me forever.",
    objectiveReality:
      "A breakup is a major life transition; they have not forgotten you. Constantly checking or staying in contact prevents both of you from processing the separation.",
  },
  {
    id: "rc-5",
    cognitiveDistortion:
      "I just want to make sure they are safe and okay. It's coming from a place of pure care.",
    objectiveReality:
      "While you do care, this is often a clever excuse your brain makes to bypass your boundary and seek a temporary dopamine hit of connection. They have their own support system now.",
  },
  {
    id: "rc-6",
    cognitiveDistortion: "If they loved me, they wouldn't have left.",
    objectiveReality:
      "Love and compatibility are different. People can love you deeply and still realize the relationship isn't sustainable for their health or yours.",
  },
  {
    id: "rc-7",
    cognitiveDistortion:
      "I need to explain my side one last time for them to truly understand.",
    objectiveReality:
      "You cannot control their perception of you. Repeatedly explaining often leads to more conflict, not understanding. Acceptance is your own job, not theirs.",
  },
  {
    id: "rc-8",
    cognitiveDistortion:
      "They are already seeing someone else; I've been replaced.",
    objectiveReality:
      "Someone 'new' isn't a replacement for you. It's often a distraction or a different chapter. Your value isn't tied to their relationship status.",
  },
  {
    id: "rc-9",
    cognitiveDistortion:
      "I am falling behind in life because I'm stuck grieving while they move on.",
    objectiveReality:
      "Grief isn't a race. Everyone heals at different speeds. Your only job is to be kind to yourself as you navigate this transition.",
  },
  {
    id: "rc-10",
    cognitiveDistortion:
      "Я никогда не найду кого-то настолько же подходящего, умного и тёплого.",
    objectiveReality:
      "Сейчас эта мысль усилена болью расставания. Со временем вы сможете замечать в людях другие важные качества, и вам не обязательно срочно кого-то искать.",
  },
  {
    id: "rc-11",
    cognitiveDistortion:
      "Хорошие моменты были такими сильными, что значит — нам нужно быть вместе.",
    objectiveReality:
      "Тёплые воспоминания могут быть настоящими и при этом не отменять причин, почему отношения закончились. Память часто подсвечивает хорошее и приглушает трудное.",
  },
  {
    id: "rc-12",
    cognitiveDistortion:
      "Мне нужно проверить его/её соцсети, чтобы убедиться, что с ним/ней всё в порядке.",
    objectiveReality:
      "Желание убедиться понятно, но проверка редко приносит спокойствие. Чаще она возвращает тревогу и откладывает восстановление.",
  },
  {
    id: "rc-13",
    cognitiveDistortion:
      "Если он/она так быстро живёт дальше, значит я ничего не значил(а).",
    objectiveReality:
      "То, как другой человек показывает себя снаружи, не определяет вашу ценность и не отменяет того, что между вами было.",
  },
  {
    id: "rc-14",
    cognitiveDistortion:
      "Если я изменюсь и стану лучше, он/она обязательно вернётся.",
    objectiveReality:
      "Забота о себе полезна ради вас самих. Но изменения не обязаны и не могут гарантировать возвращение другого человека.",
  },
  {
    id: "rc-16",
    cognitiveDistortion:
      "Если я узнаю, чем он/она занимается, мне станет легче.",
    objectiveReality:
      "Проверка обычно даёт короткое облегчение, а потом усиливает тревогу и желание узнать ещё больше. Спокойствие чаще приходит от паузы, а не от контроля.",
  },
  {
    id: "rc-17",
    cognitiveDistortion:
      "Мы были идеальной парой, таких отношений больше не будет.",
    objectiveReality:
      "Боль может идеализировать прошлое. Даже в важных отношениях могли быть сложности, из-за которых им стало тяжело.",
  },
  {
    id: "rc-18",
    cognitiveDistortion:
      "Мне слишком тяжело начинать заново.",
    objectiveReality:
      "Начинать заново не нужно сразу и целиком. Достаточно маленьких шагов в своём темпе — у восстановления нет дедлайна.",
  },
  {
    id: "rc-19",
    cognitiveDistortion:
      "Я должен(на) хранить фото и переписки перед глазами, чтобы не забыть хорошее.",
    objectiveReality:
      "Память о хорошем может остаться с вами и без постоянных триггеров. Если просмотр усиливает боль, расстояние от этих материалов — это забота о себе.",
  },
  {
    id: "rc-20",
    cognitiveDistortion: "Раз он/она нашёл(нашла) кого-то другого, значит со мной что-то не так.",
    objectiveReality:
      "Новые отношения бывшего партнёра не являются мерилом вашей ценности. Сравнение себя с чужой внешней картинкой почти всегда болезненно и неточно.",
  },
  {
    id: "rc-21",
    cognitiveDistortion: "Он/она был(а) идеальным человеком, а я всё испортил(а).",
    objectiveReality:
      "Ни люди, ни отношения не бывают идеальными. Ответственность в отношениях обычно разделена, и вам не нужно нести всю вину в одиночку.",
  },
  {
    id: "rc-22",
    cognitiveDistortion:
      "Если бы я тогда поступил(а) иначе, всё было бы хорошо.",
    objectiveReality:
      "Отношения — сложная система. Один поступок или одна ошибка редко определяют всё. Вы принимали решения исходя из того, что понимали и чувствовали тогда.",
  },
  {
    id: "rc-23",
    cognitiveDistortion: "Мне так одиноко, значит я всегда буду один(одна).",
    objectiveReality:
      "Одиночество сейчас — тяжёлое чувство, но не прогноз на всю жизнь. Оно говорит о потребности в поддержке и времени, а не о вашей «обречённости».",
  },
  {
    id: "rc-24",
    cognitiveDistortion:
      "Мне нужно написать ему/ей, чтобы он/она понял(а), как мне больно.",
    objectiveReality:
      "Желание быть услышанным понятно. Но сообщение бывшему партнёру не гарантирует бережного ответа; иногда безопаснее выразить эти мысли здесь или человеку, которому вы доверяете.",
  },
  {
    id: "rc-25",
    cognitiveDistortion: "Если я буду молчать, значит наши отношения были зря.",
    objectiveReality:
      "Молчание не обесценивает то, что было важным. Это может быть граница, которая защищает вас и даёт больше пространства для восстановления.",
  },
];

// Default trigger domains
const DEFAULT_TRIGGERS: TriggerDomain[] = [
  {
    id: "tr-1",
    name: "Instagram Profile",
    url: "https://instagram.com",
    delaySeconds: 15,
  },
  {
    id: "tr-2",
    name: "Facebook Profile",
    url: "https://facebook.com",
    delaySeconds: 15,
  },
  {
    id: "tr-3",
    name: "TikTok Feed",
    url: "https://tiktok.com",
    delaySeconds: 15,
  },
  { id: "tr-4", name: "X / Twitter", url: "https://x.com", delaySeconds: 15 },
];

// Generate 3 weeks of demo urge events for analytical charts
function generateDemoUrges(): UrgeEvent[] {
  const urges: UrgeEvent[] = [];
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;

  const triggers = [
    "Saw an old photo",
    "Felt lonely late at night",
    "Heard our favorite song",
    "Wanted to share good news",
    "Wondered if they are dating",
    "Boredom / empty room",
    "Saw mutual friend's story",
  ];
  const emotions = [
    "Grief",
    "Anxiety",
    "Anger",
    "Numbness",
    "Nostalgia",
    "Loneliness",
    "FOMO",
  ];
  const remedies = [
    "Guided Breathing",
    "Called Support Contact",
    "Wrote in Journal",
    "Read Reality Checks",
    "Took a long walk",
    "Splashed cold water",
    "Left phone in other room",
  ];

  // 3 weeks = 21 days
  for (let i = 21; i >= 0; i--) {
    const dayTimestamp = now - i * oneDay;
    // Generate 1-3 urges per day with some days having none
    const count = Math.floor(Math.random() * 3);
    for (let c = 0; c < count; c++) {
      // Hour of day: bias towards late night (21:00 - 02:00) and evening
      let hour = Math.floor(Math.random() * 24);
      if (Math.random() > 0.4) {
        const nightHours = [21, 22, 23, 0, 1, 2];
        hour = nightHours[Math.floor(Math.random() * nightHours.length)];
      }

      const urgeTime = new Date(dayTimestamp);
      urgeTime.setHours(hour, Math.floor(Math.random() * 60));

      const intensity = Math.floor(Math.random() * 7) + 3; // 3 to 10
      const trigger = triggers[Math.floor(Math.random() * triggers.length)];
      const emotion = emotions[Math.floor(Math.random() * emotions.length)];
      const whatHelped = remedies[Math.floor(Math.random() * remedies.length)];

      urges.push({
        id: `urge-demo-${i}-${c}`,
        timestamp: urgeTime.getTime(),
        intensity,
        trigger,
        emotion,
        whatHelped,
        notes: `Demo notes: Managed to delay and overcome this urge using ${whatHelped}.`,
      });
    }
  }
  return urges.sort((a, b) => b.timestamp - a.timestamp);
}

function generateDemoJournals(): JournalEntry[] {
  const journals: JournalEntry[] = [];
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;

  const demoEntries = [
    {
      emotion: "Grief",
      trigger: "Saw a post by a mutual friend.",
      whatNeeded: "Validation & Reassurance",
      notes:
        "I miss the daily updates. It feels like an entire part of my routine is completely gone. Journaling helps me put the thoughts somewhere.",
      daysAgo: 1,
    },
    {
      emotion: "Loneliness",
      trigger: "Friday night alone at home.",
      whatNeeded: "Deep Connection",
      notes:
        "Everyone else seems busy. I wanted to text them so badly just to say hey. Called Sarah from my support circle instead, and we talked for 20 mins. It really helped calm me down.",
      daysAgo: 2,
    },
    {
      emotion: "Anger",
      trigger: "Thinking about the final argument.",
      whatNeeded: "Closure & Justice",
      notes:
        "It was so unfair how they twisted things. I want to write a long angry text to explain my side, but I know it won't change anything and will only reopen the wound. Writing it here instead.",
      daysAgo: 4,
    },
    {
      emotion: "Anxiety",
      trigger: "Heard they were going to the same concert.",
      whatNeeded: "Physical Safety & Peace",
      notes:
        "My heart is racing. I'm afraid of running into them. I need to establish a game plan with my friends so I feel safe and supported.",
      daysAgo: 6,
    },
    {
      emotion: "Nostalgia",
      trigger: "Scent of their laundry detergent in a store.",
      whatNeeded: "Comfort",
      notes:
        "A wave of memories hit me in the grocery store aisle. It's wild how sensory details can transport you. I allowed myself to cry in the car. It's okay to feel the sadness.",
      daysAgo: 8,
    },
    {
      emotion: "Numbness",
      trigger: "Waking up from a dream where we were still together.",
      whatNeeded: "Grounding",
      notes:
        "Waking up was hard. The transition from the dream to reality feels like a cold splash of water. Practiced the 90-second breathing immediately.",
      daysAgo: 11,
    },
    {
      emotion: "Grief",
      trigger: "Our anniversary date passed.",
      whatNeeded: "Self-Compassion",
      notes:
        "I survived today. I bought myself my favorite dinner and stayed off social media entirely. Small victories count.",
      daysAgo: 14,
    },
    {
      emotion: "FOMO",
      trigger: "Wondering if they went out this weekend.",
      whatNeeded: "Independence",
      notes:
        "My mind is running wild with scenarios of them having a blast. I need to focus on what I am doing for myself right now. I am building my own life.",
      daysAgo: 16,
    },
    {
      emotion: "Loneliness",
      trigger: "Slight cold, wishing someone was here to make soup.",
      whatNeeded: "Nurturing / Care",
      notes:
        "Being sick alone is the ultimate lonely feeling. Ordered takeout soup and watched a childhood movie. I am fully capable of taking care of myself.",
      daysAgo: 19,
    },
    {
      emotion: "Hopeful",
      trigger: "A whole morning went by without thinking of them.",
      whatNeeded: "Progress Recognition",
      notes:
        "I realized around noon that I hadn't thought about them yet today. It's a tiny shift, but it shows my brain is slowly healing. There is light at the end of the tunnel.",
      daysAgo: 21,
    },
  ];

  for (const entry of demoEntries) {
    journals.push({
      id: `journal-demo-${entry.daysAgo}`,
      timestamp: now - entry.daysAgo * oneDay,
      emotion: entry.emotion,
      trigger: entry.trigger,
      whatNeeded: entry.whatNeeded,
      notes: entry.notes,
    });
  }

  return journals;
}

// Storage Helpers
export const db = {
  // Initialize storage for current mode. Real mode NEVER seeds demo history.
  init: () => {
    if (getAppMode() === "demo") {
      db.initDemoSeed();
      return;
    }
    db.initRealEmpty();
  },

  initRealEmpty: () => {
    const ensure = (key: string, value: unknown) => {
      if (localStorage.getItem(realK(key)) === null) localStorage.setItem(realK(key), JSON.stringify(value));
    };
    ensure("ncs_urges", []);
    ensure("ncs_journals", []);
    ensure("ncs_contacts", []);
    ensure("ncs_cards", DEFAULT_REALITY_CHECKS);
    ensure("ncs_triggers", DEFAULT_TRIGGERS);
    ensure("ncs_pin", { isEnabled: false, pinHash: "" });
    ensure("ncs_protection", { isActive: false, expiresAt: null, durationHours: null });
    ensure("ncs_plans", []);
    ensure("ncs_garden", { plants: [], totalSuccessfulIntercepts: 0, totalJournalEntries: 0, longestStreak: 0, currentStreak: 0, unlockedSpecies: ["lotus"], gardenLevel: 1 });
    ensure("ncs_futureLetters", []);
    ensure("ncs_letterDeliveries", []);
    ensure("ncs_triggerZones", []);
    ensure("ncs_locationRecords", []);
    ensure("ncs_audioAnchors", []);
    ensure("ncs_gamification", { totalJournalEntries: 0, totalUrgeIntercepts: 0, currentStreak: 0, longestStreak: 0, lastActionTimestamp: null, unlockedAchievements: [] });
  },

  initDemoSeed: () => {
    const ensure = (key: string, value: unknown) => {
      const dk = toDemoKey(key);
      if (localStorage.getItem(dk) === null) localStorage.setItem(dk, JSON.stringify(value));
    };
    ensure("ncs_urges", generateDemoUrges());
    ensure("ncs_journals", generateDemoJournals());
    ensure("ncs_contacts", [
      { id: "c-1", name: "Sarah (Best Friend)", phone: "555-0192", relationship: "Best Friend" },
      { id: "c-2", name: "David (Brother)", phone: "555-0143", relationship: "Sibling" },
    ]);
    ensure("ncs_cards", DEFAULT_REALITY_CHECKS);
    ensure("ncs_triggers", DEFAULT_TRIGGERS);
    ensure("ncs_pin", { isEnabled: false, pinHash: "" });
    ensure("ncs_protection", { isActive: false, expiresAt: null, durationHours: null });
    ensure("ncs_plans", []);
    ensure("ncs_garden", { plants: [], totalSuccessfulIntercepts: 0, totalJournalEntries: 0, longestStreak: 0, currentStreak: 0, unlockedSpecies: ["lotus"], gardenLevel: 1 });
    ensure("ncs_futureLetters", []);
    ensure("ncs_letterDeliveries", []);
    ensure("ncs_triggerZones", []);
    ensure("ncs_locationRecords", []);
    ensure("ncs_audioAnchors", []);
    ensure("ncs_gamification", { totalJournalEntries: 0, totalUrgeIntercepts: 0, currentStreak: 0, longestStreak: 0, lastActionTimestamp: null, unlockedAchievements: [] });
  },

  // Urges
  getUrges: (): UrgeEvent[] => {
    return JSON.parse(localStorage.getItem(k("ncs_urges")) || "[]");
  },
  saveUrge: (
    urge: Omit<UrgeEvent, "id" | "timestamp"> & {
      id?: string;
      timestamp?: number;
    },
  ) => {
    const list = db.getUrges();
    const newUrge: UrgeEvent = {
      id:
        urge.id ||
        `urge-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: urge.timestamp || Date.now(),
      intensity: urge.intensity,
      trigger: urge.trigger,
      emotion: urge.emotion,
      whatHelped: urge.whatHelped,
      notes: urge.notes,
    };
    list.unshift(newUrge);
    localStorage.setItem(k("ncs_urges"), JSON.stringify(list));
    notify("urges");

    // Sync to Firebase (real mode only)
    if (getAppMode() !== "demo" && auth.currentUser) {
      firebaseService.addUrge(auth.currentUser.uid, newUrge);
    }

    // Update gamification for urge intercept
    db.updateGamification("urge_intercepts");
  },

  // Journals
  getJournals: (): JournalEntry[] => {
    return JSON.parse(localStorage.getItem(k("ncs_journals")) || "[]");
  },
  saveJournal: (entry: Omit<JournalEntry, "id" | "timestamp">) => {
    const list = db.getJournals();
    const newEntry: JournalEntry = {
      id: `journal-${Date.now()}`,
      timestamp: Date.now(),
      emotion: entry.emotion,
      trigger: entry.trigger,
      whatNeeded: entry.whatNeeded,
      notes: entry.notes,
    };
    list.unshift(newEntry);
    localStorage.setItem(k("ncs_journals"), JSON.stringify(list));
    notify("journals");

    // Sync to Firebase (real mode only)
    if (getAppMode() !== "demo" && auth.currentUser) {
      firebaseService.addJournal(auth.currentUser.uid, newEntry);
    }

    // Update gamification for journal entry
    db.updateGamification("journal_count");
  },
  updateJournal: (id: string, updates: Partial<Omit<JournalEntry, "id" | "timestamp">>) => {
    const list = db.getJournals();
    const idx = list.findIndex((x) => x.id === id);
    if (idx === -1) return;
    list[idx] = { ...list[idx], ...updates };
    localStorage.setItem(k("ncs_journals"), JSON.stringify(list));
    notify("journals");
  },
  deleteJournal: (id: string) => {
    const list = db.getJournals().filter((x) => x.id !== id);
    localStorage.setItem(k("ncs_journals"), JSON.stringify(list));
    notify("journals");
  },

  getJournalDraft: (): any | null => {
    try {
      const raw = localStorage.getItem(k("ncs_journal_draft"));
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  saveJournalDraft: (draft: any) => {
    localStorage.setItem(k("ncs_journal_draft"), JSON.stringify(draft));
  },
  clearJournalDraft: () => {
    localStorage.removeItem(k("ncs_journal_draft"));
  },

  // Reality Checks
  getCards: (): RealityCheckCard[] => {
    const stored = localStorage.getItem(k("ncs_cards"));
    if (!stored) return DEFAULT_REALITY_CHECKS;
    const cards: RealityCheckCard[] = JSON.parse(stored);

    // Merge defaults to ensure new system cards are added for existing users
    const merged = [...DEFAULT_REALITY_CHECKS];
    cards.forEach((card) => {
      if (!merged.find((m) => m.id === card.id)) {
        merged.push(card);
      }
    });
    return merged;
  },
  saveCard: (card: Omit<RealityCheckCard, "id">) => {
    const list = db.getCards();
    const newCard: RealityCheckCard = {
      id: `card-${Date.now()}`,
      cognitiveDistortion: card.cognitiveDistortion,
      objectiveReality: card.objectiveReality,
      isCustom: true,
    };
    list.push(newCard);
    localStorage.setItem(k("ncs_cards"), JSON.stringify(list));
    notify("cards");
  },
  deleteCard: (id: string) => {
    const list = db.getCards().filter((x) => x.id !== id);
    localStorage.setItem(k("ncs_cards"), JSON.stringify(list));
    notify("cards");
  },

  // Support Contacts
  getContacts: (): SupportContact[] => {
    return JSON.parse(localStorage.getItem(k("ncs_contacts")) || "[]");
  },
  saveContact: (contact: Omit<SupportContact, "id"> & { id?: string }) => {
    const list = db.getContacts();
    if (contact.id) {
      const idx = list.findIndex((c) => c.id === contact.id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...contact };
      }
    } else {
      if (list.length >= 3) return; // Limit to 3 contacts
      list.push({
        id: `contact-${Date.now()}`,
        name: contact.name,
        phone: contact.phone,
        relationship: contact.relationship,
      });
    }
    localStorage.setItem(k("ncs_contacts"), JSON.stringify(list));
    notify("contacts");
  },
  deleteContact: (id: string) => {
    const list = db.getContacts().filter((c) => c.id !== id);
    localStorage.setItem(k("ncs_contacts"), JSON.stringify(list));
    notify("contacts");
  },

  // Trigger Domains
  getTriggers: (): TriggerDomain[] => {
    const stored = localStorage.getItem(k("ncs_triggers"));
    if (!stored) return DEFAULT_TRIGGERS;
    return JSON.parse(stored);
  },
  saveTrigger: (trigger: Omit<TriggerDomain, "id">) => {
    const list = db.getTriggers();
    const newTrig: TriggerDomain = {
      id: `trigger-${Date.now()}`,
      name: trigger.name,
      url: trigger.url,
      delaySeconds: trigger.delaySeconds,
    };
    list.push(newTrig);
    localStorage.setItem(k("ncs_triggers"), JSON.stringify(list));
    notify("triggers");
  },
  deleteTrigger: (id: string) => {
    const list = db.getTriggers().filter((t) => t.id !== id);
    localStorage.setItem(k("ncs_triggers"), JSON.stringify(list));
    notify("triggers");
  },

  // Protection Mode
  getProtectionState: (): ProtectionModeState => {
    const empty = { isActive: false, expiresAt: null, durationHours: null };
    const stored = localStorage.getItem(k("ncs_protection"));
    if (!stored) return empty;
    const state = JSON.parse(stored) as ProtectionModeState;

    // Check if expired
    if (state.isActive && state.expiresAt && Date.now() > state.expiresAt) {
      const expiredState = empty;
      localStorage.setItem(k("ncs_protection"), JSON.stringify(expiredState));
      return expiredState;
    }
    return state;
  },
  setProtectionState: (hours: number | null) => {
    if (hours === null) {
      const cleared = { isActive: false, expiresAt: null, durationHours: null };
      localStorage.setItem(k("ncs_protection"), JSON.stringify(cleared));
    } else {
      const expiresAt = Date.now() + hours * 60 * 60 * 1000;
      const state = { isActive: true, expiresAt, durationHours: hours };
      localStorage.setItem(k("ncs_protection"), JSON.stringify(state));
    }
    notify("protection");
  },

  // PIN
  getPinSettings: (): PinSettings => {
    return JSON.parse(
      localStorage.getItem(k("ncs_pin")) || '{"isEnabled":false,"pinHash":""}',
    );
  },
  setPinSettings: (settings: PinSettings) => {
    localStorage.setItem(k("ncs_pin"), JSON.stringify(settings));
    notify("pin");
  },

  // Anti Relapse Plans
  getPlans: (): AntiRelapsePlan[] => {
    return JSON.parse(localStorage.getItem(k("ncs_plans")) || "[]");
  },
  savePlan: (plan: AntiRelapsePlan) => {
    const list = db.getPlans();
    list.unshift(plan);
    localStorage.setItem(k("ncs_plans"), JSON.stringify(list));
    notify("plans");
  },
  deletePlan: (id: string) => {
    const list = db.getPlans().filter((p) => p.id !== id);
    localStorage.setItem(k("ncs_plans"), JSON.stringify(list));
    notify("plans");
  },

  // Garden State
  getGardenState: (): any => {
    const defaultGardenState = {
      plants: [],
      totalSuccessfulIntercepts: 0,
      totalJournalEntries: 0,
      longestStreak: 0,
      currentStreak: 0,
      unlockedSpecies: ["lotus"],
      gardenLevel: 1,
    };
    try {
      const stored = localStorage.getItem(k("ncs_garden"));
      return stored ? JSON.parse(stored) : defaultGardenState;
    } catch {
      return defaultGardenState;
    }
  },
  updateGardenState: (action: any, updateInfo: any) => {
    const current = db.getGardenState();

    // Update stats for real completed actions only
    if (action === "urge_surfed") current.totalSuccessfulIntercepts += 1;
    if (action === "journal_written") current.totalJournalEntries += 1;

    if (updateInfo.plant) {
      const index = current.plants.findIndex(
        (p: any) => p.id === updateInfo.plant.id,
      );
      if (index !== -1) {
        current.plants[index] = updateInfo.plant;
      }
    }

    if (updateInfo.newPlant) {
      current.plants.push(updateInfo.newPlant);
    }

    // Process milstone effects
    if (updateInfo.milestone && updateInfo.milestone.type === "level_up") {
      current.gardenLevel += 1;
    }

    localStorage.setItem(k("ncs_garden"), JSON.stringify(current));
    notify("garden");
  },

  // Future Letters
  getFutureLetters: (): any[] => {
    return JSON.parse(localStorage.getItem(k("ncs_futureLetters")) || "[]");
  },
  saveFutureLetter: (letter: any) => {
    const list = db.getFutureLetters();
    list.unshift(letter);
    localStorage.setItem(k("ncs_futureLetters"), JSON.stringify(list));
    notify("futureLetters");
  },
  updateFutureLetter: (id: string, updates: any) => {
    const list = db.getFutureLetters();
    const idx = list.findIndex((l: any) => l.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      localStorage.setItem(k("ncs_futureLetters"), JSON.stringify(list));
      notify("futureLetters");
    }
  },
  deleteFutureLetter: (id: string) => {
    const list = db.getFutureLetters().filter((l: any) => l.id !== id);
    localStorage.setItem(k("ncs_futureLetters"), JSON.stringify(list));
    notify("futureLetters");
  },
  getLetterDeliveries: (): any[] => {
    return JSON.parse(localStorage.getItem(k("ncs_letterDeliveries")) || "[]");
  },
  saveLetterDelivery: (delivery: any) => {
    const list = db.getLetterDeliveries();
    list.push(delivery);
    localStorage.setItem(k("ncs_letterDeliveries"), JSON.stringify(list));
  },
  deleteLetterDelivery: (id: string) => {
    const list = db.getLetterDeliveries().filter((d: any) => d.letterId !== id);
    localStorage.setItem(k("ncs_letterDeliveries"), JSON.stringify(list));
  },

  // Location Triggers
  getTriggerZones: (): any[] => {
    return JSON.parse(localStorage.getItem(k("ncs_triggerZones")) || "[]");
  },
  saveTriggerZone: (zone: any) => {
    const list = db.getTriggerZones();
    list.push(zone);
    localStorage.setItem(k("ncs_triggerZones"), JSON.stringify(list));
    notify("triggerZones");
  },
  updateTriggerZone: (id: string, updates: any) => {
    const list = db.getTriggerZones();
    const idx = list.findIndex((z: any) => z.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      localStorage.setItem(k("ncs_triggerZones"), JSON.stringify(list));
      notify("triggerZones");
    }
  },
  deleteTriggerZone: (id: string) => {
    const list = db.getTriggerZones().filter((z: any) => z.id !== id);
    localStorage.setItem(k("ncs_triggerZones"), JSON.stringify(list));
    notify("triggerZones");
  },

  getLocationRecords: (): any[] => {
    return JSON.parse(localStorage.getItem(k("ncs_locationRecords")) || "[]");
  },
  saveLocationRecord: (record: any) => {
    const list = db.getLocationRecords();
    list.push(record);
    localStorage.setItem(k("ncs_locationRecords"), JSON.stringify(list));
    notify("locationRecords");
  },

  getAudioAnchors: (): any[] => {
    return JSON.parse(localStorage.getItem(k("ncs_audioAnchors")) || "[]");
  },
  saveAudioAnchor: (anchor: any) => {
    const list = db.getAudioAnchors();
    list.push(anchor);
    localStorage.setItem(k("ncs_audioAnchors"), JSON.stringify(list));
    notify("audioAnchors");
  },
  updateAudioAnchor: (id: string, updates: any) => {
    const list = db.getAudioAnchors();
    const idx = list.findIndex((a: any) => a.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      localStorage.setItem(k("ncs_audioAnchors"), JSON.stringify(list));
      notify("audioAnchors");
    }
  },
  deleteAudioAnchor: (id: string) => {
    const list = db.getAudioAnchors().filter((a: any) => a.id !== id);
    localStorage.setItem(k("ncs_audioAnchors"), JSON.stringify(list));
    notify("audioAnchors");
  },

  // Gamification
  getGamificationState: (): any => {
    const defaultState = {
      totalJournalEntries: 0,
      totalUrgeIntercepts: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastActionTimestamp: null,
      unlockedAchievements: [],
    };
    try {
      const stored = localStorage.getItem(k("ncs_gamification"));
      return stored ? JSON.parse(stored) : defaultState;
    } catch {
      return defaultState;
    }
  },
  updateGamification: (
    type: "journal_count" | "urge_intercepts" | "protection_mode",
    value: number = 1,
  ) => {
    const state = db.getGamificationState();
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    if (type === "journal_count") state.totalJournalEntries += value;
    if (type === "urge_intercepts") state.totalUrgeIntercepts += value;

    // Streak logic
    if (state.lastActionTimestamp) {
      const last = new Date(state.lastActionTimestamp).setHours(0, 0, 0, 0);
      const today = new Date(now).setHours(0, 0, 0, 0);
      const diff = (today - last) / oneDay;

      if (diff === 1) {
        state.currentStreak += 1;
      } else if (diff > 1) {
        state.currentStreak = 1;
      }
    } else {
      state.currentStreak = 1;
    }

    if (state.currentStreak > state.longestStreak) {
      state.longestStreak = state.currentStreak;
    }

    state.lastActionTimestamp = now;

    // Check achievements
    const newlyUnlocked = checkAchievements(state);

    if (newlyUnlocked.length > 0) {
      newlyUnlocked.forEach((ach: any) => {
        state.unlockedAchievements.push(ach.id);
        notify("achievementUnlocked", ach);
      });
    }

    localStorage.setItem(k("ncs_gamification"), JSON.stringify(state));
    notify("gamification");

    // Sync to Firebase (real mode only)
    if (getAppMode() !== "demo" && auth.currentUser) {
      firebaseService.updateUserProfile(
        auth.currentUser.uid,
        state,
        "User_" + auth.currentUser.uid.slice(0, 4),
      );
    }
  },

  // Database Management
  exportAllData: (): string => {
    // Legacy export: real data only, regardless of active mode.
    const read = (key: string, fallback: unknown) => {
      const raw = localStorage.getItem(realK(key));
      return raw ? JSON.parse(raw) : fallback;
    };
    const data = {
      urges: read("ncs_urges", []),
      journals: read("ncs_journals", []),
      cards: read("ncs_cards", DEFAULT_REALITY_CHECKS),
      contacts: read("ncs_contacts", []),
      triggers: read("ncs_triggers", DEFAULT_TRIGGERS),
      pin: read("ncs_pin", { isEnabled: false, pinHash: "" }),
      protection: read("ncs_protection", { isActive: false, expiresAt: null, durationHours: null }),
      plans: read("ncs_plans", []),
      garden: read("ncs_garden", { plants: [], totalSuccessfulIntercepts: 0, totalJournalEntries: 0, longestStreak: 0, currentStreak: 0, unlockedSpecies: ["lotus"], gardenLevel: 1 }),
      futureLetters: read("ncs_futureLetters", []),
      letterDeliveries: read("ncs_letterDeliveries", []),
      triggerZones: read("ncs_triggerZones", []),
      locationRecords: read("ncs_locationRecords", []),
      audioAnchors: read("ncs_audioAnchors", []),
    };
    return JSON.stringify(data, null, 2);
  },

  importAllData: (jsonStr: string): boolean => {
    try {
      const data = JSON.parse(jsonStr);
      if (data.urges)
        localStorage.setItem(k("ncs_urges"), JSON.stringify(data.urges));
      if (data.journals)
        localStorage.setItem(k("ncs_journals"), JSON.stringify(data.journals));
      if (data.cards)
        localStorage.setItem(k("ncs_cards"), JSON.stringify(data.cards));
      if (data.contacts)
        localStorage.setItem(k("ncs_contacts"), JSON.stringify(data.contacts));
      if (data.triggers)
        localStorage.setItem(k("ncs_triggers"), JSON.stringify(data.triggers));
      if (data.pin) localStorage.setItem(k("ncs_pin"), JSON.stringify(data.pin));
      if (data.protection)
        localStorage.setItem(k("ncs_protection"), JSON.stringify(data.protection));
      if (data.plans)
        localStorage.setItem(k("ncs_plans"), JSON.stringify(data.plans));
      if (data.garden)
        localStorage.setItem(k("ncs_garden"), JSON.stringify(data.garden));
      if (data.futureLetters)
        localStorage.setItem(
          "ncs_futureLetters",
          JSON.stringify(data.futureLetters),
        );
      if (data.letterDeliveries)
        localStorage.setItem(
          "ncs_letterDeliveries",
          JSON.stringify(data.letterDeliveries),
        );
      if (data.triggerZones)
        localStorage.setItem(
          "ncs_triggerZones",
          JSON.stringify(data.triggerZones),
        );
      if (data.locationRecords)
        localStorage.setItem(
          "ncs_locationRecords",
          JSON.stringify(data.locationRecords),
        );
      if (data.audioAnchors)
        localStorage.setItem(
          "ncs_audioAnchors",
          JSON.stringify(data.audioAnchors),
        );

      // notify all
      notify("urges");
      notify("journals");
      notify("cards");
      notify("contacts");
      notify("triggers");
      notify("pin");
      notify("protection");
      notify("plans");
      notify("garden");
      notify("futureLetters");
      notify("triggerZones");
      notify("locationRecords");
      notify("audioAnchors");
      return true;
    } catch (e) {
      console.error("Failed to import backup data", e);
      return false;
    }
  },

  // Theme management
  getTheme(): AppTheme {
    return (localStorage.getItem(k("ncs_theme")) as AppTheme) || "deep-ocean";
  },

  setTheme(theme: AppTheme) {
    localStorage.setItem(k("ncs_theme"), theme);
    notify("theme", theme);
  },

  clearRealData: () => {
    for (const key of USER_DATA_KEYS) localStorage.removeItem(realK(key));
    db.initRealEmpty();
  },

  clearDemoData: () => {
    for (const key of USER_DATA_KEYS) localStorage.removeItem(toDemoKey(key));
  },

  clearAllData: () => {
    if (getAppMode() === "demo") {
      db.clearDemoData();
    } else {
      db.clearRealData();
    }
    notify("urges");
    notify("journals");
    notify("cards");
    notify("contacts");
    notify("triggers");
    notify("pin");
    notify("protection");
    notify("plans");
    notify("garden");
    notify("futureLetters");
    notify("triggerZones");
    notify("locationRecords");
    notify("audioAnchors");
    notify("gamification");
  },
};

