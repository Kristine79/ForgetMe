/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { Shield, BookOpen, Activity, Users, Settings, Glasses, Brain, Leaf, Mail, MapPin } from "lucide-react";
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
import { db, subscribe } from "./utils/db";
import { PinSettings, TriggerDomain, ProtectionModeState } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "react-i18next";

type TabType = "home" | "journal" | "reality" | "support" | "insights" | "settings" | "garden" | "letters" | "write_letter" | "locations";

export default function App() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [pinSettings, setPinSettings] = useState<PinSettings>({ isEnabled: false, pinHash: "" });
  const [isUnlocked, setIsUnlocked] = useState<boolean>(true); // Start true, check on mount
  const [isInitializing, setIsInitializing] = useState(true);
  const [showGlobalCoach, setShowGlobalCoach] = useState(false);

  // Intercept state
  const [interceptActive, setInterceptActive] = useState<boolean>(false);
  const [interceptUrl, setInterceptUrl] = useState<string | null>(null);

  // Home Screen triggers
  const [triggers, setTriggers] = useState<TriggerDomain[]>([]);
  const [protection, setProtection] = useState<ProtectionModeState>({ isActive: false, expiresAt: null, durationHours: null });
  const [countdownStr, setCountdownStr] = useState<string>("");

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
    const subProt = subscribe("protection", () => setProtection(db.getProtectionState()));

    setIsInitializing(false);

    return () => {
      subPin();
      subTrig();
      subProt();
    };
  }, []);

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
            .padStart(2, "0")}`
        );
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [protection]);

  const handleTriggerClick = (url: string) => {
    if (protection.isActive) {
      alert("Trigger links are completely frozen during active Protection Mode.");
      return;
    }
    setInterceptUrl(url);
    setInterceptActive(true);
  };

  const finishIntercept = () => {
    setInterceptActive(false);
    setInterceptUrl(null);
  };

  if (isInitializing) return <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">Loading Shield...</div>;

  if (!isUnlocked) {
    return <PINLock storedHash={pinSettings.pinHash} onUnlock={() => setIsUnlocked(true)} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500/30 selection:text-indigo-200 flex flex-col">
      {/* App Header */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2" onClick={() => setActiveTab("home")} role="button" tabIndex={0}>
          <div className="bg-indigo-500/20 p-1.5 rounded-lg border border-indigo-500/30">
            <Shield className="w-5 h-5 text-indigo-400" />
          </div>
          <h1 className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            {t("No Contact Shield")}
          </h1>
        </div>
        <div className="text-xs font-mono text-slate-500 border border-slate-800 px-2 py-1 rounded-md bg-slate-900/50">
          {t("Local Mode")}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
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
            >
              {activeTab === "home" && (
                <div className="max-w-2xl mx-auto space-y-6 pt-4">
                  <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold tracking-tight text-white">{t("Pause Before You Check.")}</h2>
                    <p className="text-slate-400 mt-2 text-sm">{t("Select a trigger domain to test your boundaries.")}</p>
                  </div>

                  {protection.isActive && (
                    <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-6 text-center shadow-lg">
                      <Shield className="w-10 h-10 text-rose-400 mx-auto mb-3" />
                      <h3 className="text-rose-400 font-bold uppercase tracking-widest text-sm mb-2">{t("Protection Mode Active")}</h3>
                      <p className="text-slate-300 text-xs mb-4">{t("All trigger links are disabled. Sit with the feeling. It will pass.")}</p>
                      <p className="text-4xl font-black font-mono text-white tracking-widest">{countdownStr}</p>
                    </div>
                  )}

                  <div className="space-y-3">
                    {triggers.map((triggerItem) => (
                      <button
                        key={triggerItem.id}
                        onClick={() => handleTriggerClick(triggerItem.url)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between group ${
                          protection.isActive 
                            ? "bg-slate-900/50 border-slate-800 opacity-50 cursor-not-allowed" 
                            : "bg-slate-900 border-slate-800 hover:border-indigo-500/50 hover:bg-slate-850 cursor-pointer shadow-sm hover:shadow-md"
                        }`}
                      >
                        <div>
                          <p className="font-semibold text-slate-200 text-sm group-hover:text-indigo-300 transition-colors">{triggerItem.name}</p>
                          <p className="text-xs text-slate-500 font-mono mt-0.5">{triggerItem.url}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">
                            + {triggerItem.delaySeconds}s
                          </span>
                        </div>
                      </button>
                    ))}
                    {triggers.length === 0 && (
                      <div className="text-center p-8 border border-dashed border-slate-800 rounded-2xl">
                        <p className="text-slate-500 text-sm">{t("No trigger domains added yet.")}</p>
                        <button onClick={() => setActiveTab("settings")} className="text-indigo-400 hover:text-indigo-300 text-xs mt-2 underline">
                          {t("Go to Settings to add profiles")}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
              {activeTab === "garden" && <GardenTab />}
              {activeTab === "letters" && <FutureLetterTab onWriteNew={() => setActiveTab("write_letter")} />}
              {activeTab === "write_letter" && <WriteLetter onComplete={() => setActiveTab("letters")} onCancel={() => setActiveTab("letters")} />}
              {activeTab === "locations" && <LocationTriggersTab />}
              {activeTab === "journal" && <JournalTab />}
              {activeTab === "reality" && <RealityCheckTab />}
              {activeTab === "support" && <SupportTab />}
              {activeTab === "insights" && <InsightsTab />}
              {activeTab === "settings" && <SettingsTab />}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      {!interceptActive && (
        <nav className="sticky bottom-0 z-40 bg-slate-950/90 backdrop-blur-xl border-t border-slate-800/80 pb-safe">
          <div className="max-w-md mx-auto flex items-center justify-between px-2 py-2 overflow-x-auto">
            {[
              { id: "home", icon: Shield, label: t("Home") },
              { id: "letters", icon: Mail, label: t("Letters", "Letters") },
              { id: "garden", icon: Leaf, label: t("Garden", "Garden") },
              { id: "locations", icon: MapPin, label: t("Map", "Карта") },
              { id: "journal", icon: BookOpen, label: t("Journal") },
              { id: "reality", icon: Glasses, label: t("Mirrors") },
              { id: "support", icon: Users, label: t("Support") },
              { id: "insights", icon: Activity, label: t("Insights") },
              { id: "settings", icon: Settings, label: t("Settings") },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex flex-col items-center justify-center w-14 h-12 rounded-xl transition-all cursor-pointer ${
                    isActive ? "text-indigo-400" : "text-slate-500 hover:text-slate-300 hover:bg-slate-900"
                  }`}
                >
                  <Icon className={`w-5 h-5 mb-1 ${isActive ? "drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]" : ""}`} />
                  <span className="text-[9px] font-medium tracking-wide">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Global AI Coach Floating Button for Testing */}
      <button
        onClick={() => setShowGlobalCoach(true)}
        className="fixed bottom-20 right-4 z-50 p-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full shadow-lg shadow-purple-500/20 text-white hover:scale-105 transition-transform"
        aria-label="Talk to AI Coach"
      >
        <Brain className="w-6 h-6" />
      </button>

      {/* Global Coach Dialog Modal */}
      <CoachDialog
        open={showGlobalCoach}
        onClose={() => setShowGlobalCoach(false)}
      />
    </div>
  );
}

