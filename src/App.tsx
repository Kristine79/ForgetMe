/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Shield,
  BookOpen,
  Activity,
  Users,
  Settings,
  Glasses,
  Brain,
  Leaf,
  Mail,
  MapPin,
  Headphones,
  Menu,
  X,
  Sparkles,
  Timer,
  Trophy,
  HelpCircle,
  ChevronRight,
} from "lucide-react";
import JournalTab from "./components/JournalTab";
import RealityCheckTab from "./components/RealityCheckTab";
import SupportTab from "./components/SupportTab";
import InsightsTab from "./components/InsightsTab";
import SettingsTab from "./components/SettingsTab";
import PINLock from "./components/PINLock";
import UrgeIntercept from "./components/UrgeIntercept";
import { CoachDialog } from "./components/AICoach/CoachDialog";
import GardenTab from "./components/Garden/GardenTab";
import { FutureLetterTab } from "./components/FutureLetter/FutureLetterTab";
import { WriteLetter } from "./components/FutureLetter/WriteLetter";
import { LocationTriggersTab } from "./components/LocationTriggers/LocationTriggersTab";
import { AudioAnchorTab } from "./components/AudioAnchor/AudioAnchorTab";
import { CardDeckTab } from "./components/CardDeck/CardDeckTab";
import { AchievementsTab } from "./components/AchievementsTab";
import { AchievementNotification } from "./components/AchievementNotification";
import { HomeTab } from "./components/HomeTab";
import { RecoveryTab } from "./components/RecoveryTab";
import { FAQTab } from "./components/FAQTab";
import { db, subscribe } from "./utils/db";
import { PinSettings, TriggerDomain, ProtectionModeState } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "react-i18next";
import { letterScheduler } from "./utils/letterScheduler";
import { LetterReminder } from "./components/FutureLetter/LetterReminder";
import { LetterReader } from "./components/FutureLetter/LetterReader";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";
import { auth } from "./lib/firebase";
import { firebaseService } from "./services/firebaseService";
import { Onboarding } from "./components/Onboarding";

type TabType =
  | "home"
  | "journal"
  | "reality"
  | "support"
  | "insights"
  | "settings"
  | "garden"
  | "letters"
  | "write_letter"
  | "locations"
  | "audio"
  | "cards"
  | "recovery"
  | "achievements"
  | "faq";

export default function App() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    const hasCompletedOnboarding = localStorage.getItem("onboarding_completed");
    if (!hasCompletedOnboarding) {
      setShowOnboarding(true);
    }
  }, []);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [pinSettings, setPinSettings] = useState<PinSettings>({
    isEnabled: false,
    pinHash: "",
  });
  const [isUnlocked, setIsUnlocked] = useState<boolean>(true); // Start true, check on mount
  const [isInitializing, setIsInitializing] = useState(true);
  const [showGlobalCoach, setShowGlobalCoach] = useState(false);
  const [showCoachTooltip, setShowCoachTooltip] = useState(false);
  const [isCoachMinimized, setIsCoachMinimized] = useState(true);
  const [readingLetter, setReadingLetter] = useState<any>(null);

  // Intercept state
  const [interceptActive, setInterceptActive] = useState<boolean>(false);
  const [interceptUrl, setInterceptUrl] = useState<string | null>(null);

  // Home Screen triggers
  const [triggers, setTriggers] = useState<TriggerDomain[]>([]);
  const [protection, setProtection] = useState<ProtectionModeState>({
    isActive: false,
    expiresAt: null,
    durationHours: null,
  });
  const [countdownStr, setCountdownStr] = useState<string>("");

  useEffect(() => {
    // Firebase Auth sync
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const state = db.getGamificationState();
        await firebaseService.updateUserProfile(user.uid, state, "User_" + user.uid.slice(0, 4));
      } else {
        try {
          await signInAnonymously(auth);
        } catch (e: any) {
          console.error("Firebase auth failed", e);
          if (e.code === "auth/admin-restricted-operation") {
            console.warn(
              "IMPORTANT: Anonymous Authentication is NOT enabled in your Firebase project. " +
              "To fix this, go to the Firebase Console -> Authentication -> Sign-in method, " +
              "and enable the 'Anonymous' provider. The leaderboard will not work until this is enabled."
            );
          }
        }
      }
    });

    if (localStorage.getItem("coachTooltipDismissed") !== "true") {
      const timer = setTimeout(() => setShowCoachTooltip(true), 3000);
      return () => {
        unsubAuth();
        clearTimeout(timer);
      };
    }
    return () => unsubAuth();
  }, []);

  const dismissCoachTooltip = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setShowCoachTooltip(false);
    localStorage.setItem("coachTooltipDismissed", "true");
  };

  useEffect(() => {
    // Initialize DB with seeds if empty
    db.init();

    const currentPin = db.getPinSettings();
    setPinSettings(currentPin);
    if (currentPin.isEnabled) {
      setIsUnlocked(false);
    }

    setTriggers(db.getTriggers());
    setProtection(db.getProtectionState());

    const subPin = subscribe("pin", () => {
      const pin = db.getPinSettings();
      setPinSettings(pin);
      if (!pin.isEnabled) setIsUnlocked(true);
    });
    const subTrig = subscribe("triggers", () => setTriggers(db.getTriggers()));
    const subProt = subscribe("protection", () =>
      setProtection(db.getProtectionState()),
    );

    const subTheme = subscribe("theme", (newTheme) => {
      applyTheme(newTheme);
    });

    // Apply theme on initial load
    applyTheme(db.getTheme());

    setIsInitializing(false);

    return () => {
      subPin();
      subTrig();
      subProt();
      subTheme();
    };
  }, []);

  const applyTheme = (theme: string) => {
    // Remove existing theme classes
    const html = document.documentElement;
    html.classList.forEach((cls) => {
      if (cls.startsWith("theme-")) html.classList.remove(cls);
    });

    if (theme !== "deep-ocean") {
      html.classList.add(`theme-${theme}`);
    }
  };

  // Cooldown countdown timer for home screen
  useEffect(() => {
    if (!protection.isActive || !protection.expiresAt) return;

    const timer = setInterval(() => {
      const diff = protection.expiresAt! - Date.now();
      if (diff <= 0) {
        db.setProtectionState(null); // expired
        setCountdownStr("");
        clearInterval(timer);
      } else {
        const hrs = Math.floor(diff / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);
        setCountdownStr(
          `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs
            .toString()
            .padStart(2, "0")}`,
        );
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [protection]);

  useEffect(() => {
    // Проверка писем при запуске
    const checkLetters = async () => {
      const pendingLetters = await letterScheduler.checkPendingDeliveries();
      if (pendingLetters.length > 0) {
        // Показать первое доставленное письмо
        setReadingLetter(pendingLetters[0]);
      }
    };
    checkLetters();
  }, []);

  const handleTriggerClick = (url: string) => {
    if (protection.isActive) {
      console.log(
        "Trigger links are completely frozen during active Protection Mode.",
      );
      return;
    }
    setInterceptUrl(url);
    setInterceptActive(true);
  };

  const finishIntercept = () => {
    setInterceptActive(false);
    setInterceptUrl(null);
  };

  const SWIPEABLE_TABS: TabType[] = ["home", "journal", "garden", "cards"];

  const handleDragEnd = (e: any, { offset, velocity }: any) => {
    if (interceptActive) return; // Don't allow swiping away from intercept
    const swipe = offset.x * velocity.x;
    if (swipe < -10000) {
      // next (swipe left)
      const idx = SWIPEABLE_TABS.indexOf(activeTab);
      if (idx !== -1 && idx < SWIPEABLE_TABS.length - 1)
        setActiveTab(SWIPEABLE_TABS[idx + 1]);
    } else if (swipe > 10000) {
      // prev (swipe right)
      const idx = SWIPEABLE_TABS.indexOf(activeTab);
      if (idx !== -1 && idx > 0) setActiveTab(SWIPEABLE_TABS[idx - 1]);
    }
  };

  if (isInitializing)
    return (
      <div className="min-h-screen bg-[#0f0f0f] text-white flex items-center justify-center">
        Loading Shield...
      </div>
    );

  if (!isUnlocked) {
    return (
      <PINLock
        storedHash={pinSettings.pinHash}
        onUnlock={() => setIsUnlocked(true)}
      />
    );
  }

  const MENU_GROUPS = [
    {
      title: t("Protection", "Защита"),
      items: [
        { id: "home", icon: Shield, label: t("Triggers", "Триггеры") },
        { id: "insights", icon: Activity, label: t("Insights", "Статистика") },
        { id: "achievements", icon: Trophy, label: t("Achievements", "Достижения") },
        { id: "recovery", icon: Timer, label: t("Recovery", "Восстановление") },
      ],
    },
    {
      title: t("Tools", "Инструменты"),
      items: [
        { id: "journal", icon: BookOpen, label: t("Journal", "Дневник") },
        { id: "cards", icon: Sparkles, label: t("Cards", "Карты") },
        {
          id: "reality",
          icon: Glasses,
          label: t("Reality Check", "Проверка реальности"),
        },
        { id: "audio", icon: Headphones, label: t("Audio", "Аудио") },
      ],
    },
    {
      title: t("Healing", "Исцеление"),
      items: [
        { id: "garden", icon: Leaf, label: t("Garden", "Сад") },
        { id: "letters", icon: Mail, label: t("Letters", "Письма") },
        { id: "support", icon: Users, label: t("Support", "Поддержка") },
      ],
    },
    {
      title: t("Awareness", "Осознанность"),
      items: [
        {
          id: "locations",
          icon: MapPin,
          label: t("Location Triggers", "Триггеры локаций"),
        },
      ],
    },
    {
      title: t("System", "Система"),
      items: [
        { id: "settings", icon: Settings, label: t("Settings", "Настройки") },
        { id: "faq", icon: HelpCircle, label: t("FAQ", "FAQ") },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-bg-app text-text-main font-sans selection:bg-brand/30 selection:text-brand flex flex-col pb-20 relative overflow-x-hidden">
      <AnimatePresence>
        {showOnboarding && (
          <Onboarding 
            onComplete={() => {
              setShowOnboarding(false);
              localStorage.setItem("onboarding_completed", "true");
            }} 
          />
        )}
      </AnimatePresence>
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Skip to Content */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-brand text-white px-4 py-2 rounded-md z-50 font-bold"
        >
          Skip to content
        </a>

        {/* App Header */}
        <header className="sticky top-0 z-40 bg-bg-app/80 backdrop-blur-md border-b border-zinc-800/80 px-4 py-3 flex items-center justify-between">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setActiveTab("home")}
            onKeyDown={(e) => e.key === "Enter" && setActiveTab("home")}
            role="button"
            tabIndex={0}
            aria-label="Go to Home"
          >
            <div className="text-xl font-bold tracking-tight text-text-main flex items-center select-none">
              <span className="font-sans font-medium">Forget</span>
              <motion.span
                animate={{ opacity: [1, 0.4, 1], scale: [1, 1.1, 1] }}
                transition={{
                  duration: 3.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="text-brand font-display lowercase"
              >
                me
              </motion.span>
            </div>
          </div>
        </header>

        {/* Hamburger Menu Overlay */}
        <AnimatePresence>
          {isMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMenuOpen(false)}
                className="fixed inset-0 bg-bg-app/80 backdrop-blur-sm z-[100]"
              />
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed top-0 left-0 bottom-0 w-64 max-w-[80vw] bg-bg-card z-[100] border-r border-zinc-800/20 shadow-2xl flex flex-col"
              >
                <div className="flex-1 overflow-y-auto pb-32">
                  <div className="px-6 py-8 border-b border-zinc-800/10 mb-2">
                    <div className="text-2xl font-bold tracking-tight text-text-main flex items-center select-none">
                      <span className="font-sans font-medium">Forget</span>
                      <motion.span
                        animate={{ opacity: [1, 0.4, 1], scale: [1, 1.1, 1] }}
                        transition={{
                          duration: 3.5,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="text-brand font-display lowercase"
                      >
                        me
                      </motion.span>
                    </div>
                  </div>
                  {MENU_GROUPS.map((group, idx) => (
                    <div key={idx} className="mb-4 px-4">
                      <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 px-2">
                        {group.title}
                      </h3>
                      <div className="space-y-1">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const isActive = activeTab === item.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => {
                                setActiveTab(item.id as TabType);
                                setIsMenuOpen(false);
                              }}
                              className={`w-full flex items-start gap-2.5 px-3 py-1.5 rounded-xl transition-colors ${
                                isActive
                                  ? "bg-brand/10 text-brand"
                                  : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                              }`}
                            >
                              <Icon className="w-4 h-4 mt-1 shrink-0" />
                              <span className="font-medium text-sm text-left">
                                {item.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <main
          id="main-content"
          className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8"
        >
          <AnimatePresence mode="wait">
            {interceptActive ? (
              <motion.div
                key="intercept"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full"
              >
                <UrgeIntercept onBack={finishIntercept} />
              </motion.div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={handleDragEnd}
                className="h-full touch-pan-y"
              >
                {activeTab === "home" && (
                  <HomeTab
                    triggers={triggers}
                    protection={protection}
                    countdownStr={countdownStr}
                    onTriggerClick={handleTriggerClick}
                    onNavigate={setActiveTab}
                  />
                )}
                {activeTab === "garden" && <GardenTab />}
                {activeTab === "letters" && (
                  <FutureLetterTab
                    onWriteNew={() => setActiveTab("write_letter")}
                  />
                )}
                {activeTab === "write_letter" && (
                  <WriteLetter
                    onComplete={() => setActiveTab("letters")}
                    onCancel={() => setActiveTab("letters")}
                  />
                )}
                {activeTab === "locations" && <LocationTriggersTab />}
                {activeTab === "audio" && <AudioAnchorTab />}
                {activeTab === "cards" && <CardDeckTab />}
                {activeTab === "journal" && <JournalTab />}
                {activeTab === "reality" && <RealityCheckTab />}
                {activeTab === "support" && <SupportTab />}
                {activeTab === "insights" && <InsightsTab />}
                {activeTab === "settings" && <SettingsTab />}
                {activeTab === "recovery" && <RecoveryTab onNavigate={setActiveTab} />}
                {activeTab === "achievements" && <AchievementsTab />}
                {activeTab === "faq" && <FAQTab />}
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <AchievementNotification />

        {/* Global AI Friend Floating Button */}
        <div
          className={`fixed z-50 flex flex-col items-end transition-all duration-700 cubic-bezier(0.4, 0, 0.2, 1) ${
            showGlobalCoach ? "pointer-events-none opacity-0 scale-90 translate-y-10" : "pointer-events-auto opacity-100 scale-100 translate-y-0"
          } ${
            isCoachMinimized ? "bottom-24 -right-6" : "bottom-24 right-4"
          }`}
        >
          <AnimatePresence>
            {showCoachTooltip && !isCoachMinimized && !showGlobalCoach && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-[#1a1a1a] text-zinc-200 text-base px-4 py-3 rounded-2xl shadow-xl mb-3 flex items-center gap-3 border border-zinc-800 relative cursor-default"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <span>
                  {t(
                    "Talk to AI Friend when you feel weak",
                    "Поговори с AI Другом, когда станет тяжело",
                  )}
                </span>
                <button
                  onClick={dismissCoachTooltip}
                  className="text-zinc-500 hover:text-white"
                  aria-label="Dismiss"
                >
                  <X strokeWidth={1.5} className="w-4 h-4" />
                </button>
                {/* Triangle pointer */}
                <div className="absolute -bottom-2 right-6 w-4 h-4 bg-[#1a1a1a] border-r border-b border-zinc-800 transform rotate-45"></div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative group">
            <button
              onClick={() => {
                if (isCoachMinimized) {
                  setIsCoachMinimized(false);
                } else {
                  setShowGlobalCoach(true);
                  dismissCoachTooltip();
                }
              }}
              className={`bg-purple-600 rounded-full shadow-2xl text-white transition-all duration-500 flex items-center justify-center ${
                isCoachMinimized 
                  ? "w-12 h-12 translate-x-4 opacity-40 hover:opacity-100 hover:translate-x-0" 
                  : "w-14 h-14 hover:scale-110 active:scale-90 shadow-purple-500/40"
              }`}
              aria-label="Talk to AI Friend"
            >
              <Brain strokeWidth={2} className={`${isCoachMinimized ? "w-5 h-5 -translate-x-3" : "w-6 h-6"}`} />
            </button>

            {!isCoachMinimized && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsCoachMinimized(true);
                }}
                className="absolute -top-2 -right-2 p-1.5 bg-zinc-800 rounded-full border border-zinc-700 text-zinc-400 opacity-0 group-hover:opacity-100 transition-all hover:text-white hover:bg-zinc-700"
                title={t("Minimize", "Свернуть")}
              >
                <ChevronRight strokeWidth={1.5} className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Global Coach Dialog Modal */}
        <CoachDialog
          open={showGlobalCoach}
          onClose={() => {
            setShowGlobalCoach(false);
            setIsCoachMinimized(true);
          }}
        />

        {/* Letter Reader Modal */}
        {readingLetter && (
          <LetterReader
            letter={readingLetter}
            onClose={() => setReadingLetter(null)}
          />
        )}

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-bg-card shadow-[0_-4px_20px_rgba(0,0,0,0.5)] border-none">
          <div className="flex items-center justify-around px-1 py-1">
            {[
              { id: "home", icon: Shield, label: t("Home", "Главная") },
              { id: "journal", icon: BookOpen, label: t("Journal", "Дневник") },
              { id: "achievements", icon: Trophy, label: t("Achievements", "Достижения") },
              { id: "garden", icon: Leaf, label: t("Garden", "Сад") },
              { id: "cards", icon: Sparkles, label: t("Cards", "Карты") },
              { id: "menu", icon: Menu, label: "" },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeTab;

              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (tab.id === "menu") {
                      setIsMenuOpen(true);
                    } else {
                      setActiveTab(tab.id as TabType);
                    }
                  }}
                  aria-expanded={tab.id === "menu" ? isMenuOpen : undefined}
                  className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-colors relative ${
                    isActive
                      ? "text-brand"
                      : "text-zinc-500 hover:text-zinc-400"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="bottomNavTabIndicator"
                      className="absolute inset-0 bg-brand/10 rounded-2xl"
                      transition={{
                        type: "spring",
                        bounce: 0.2,
                        duration: 0.6,
                      }}
                    />
                  )}
                  <div className="p-1 rounded-xl relative z-10">
                    <Icon className="w-5 h-5 mb-1" />
                  </div>
                  <span className="text-[10px] font-medium relative z-10">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
