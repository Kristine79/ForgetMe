import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  Smartphone,
  Lock,
  Database,
  FileText,
  Key,
  Download,
  Upload,
  Sparkles,
  Trash2,
  AlertCircle,
  Clock,
  CheckCircle,
  HelpCircle,
  CheckCircle2,
  RefreshCw,
  Palette,
  User,
  LogOut,
  LogIn,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { db, subscribe, getAppMode } from "../utils/db";
import { setAppMode } from "../utils/appMode";
import { clearDemoCardDb } from "../utils/cardDb";
import {
  PinSettings,
  ProtectionModeState,
  TriggerDomain,
  AntiRelapsePlan,
  AppTheme,
} from "../types";
import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";
import { auth } from "../lib/firebase";
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";

export default function SettingsTab() {
  const { t, i18n } = useTranslation();

  const language = i18n.language;
  const setLanguage = (lang: string) => i18n.changeLanguage(lang);

  // Triggers state (so users can add/delete triggers in Settings too)
  const [triggers, setTriggers] = useState<TriggerDomain[]>([]);
  const [newTrigName, setNewTrigName] = useState<string>("");
  const [newTrigUrl, setNewTrigUrl] = useState<string>("");

  const [currentTheme, setCurrentTheme] = useState<AppTheme>(db.getTheme());
  const [appMode, setAppModeState] = useState(getAppMode());

  // Protection mode states
  const [protection, setProtection] = useState<ProtectionModeState>({
    isActive: false,
    expiresAt: null,
    durationHours: null,
  });
  const [countdownStr, setCountdownStr] = useState<string>("");

  // PIN states
  const [pinSettings, setPinSettings] = useState<PinSettings>({
    isEnabled: false,
    pinHash: "",
  });
  const [newPin, setNewPin] = useState<string>("");
  const [confirmPin, setConfirmPin] = useState<string>("");
  const [pinError, setPinError] = useState<string>("");
  const [showPinSetup, setShowPinSetup] = useState<boolean>(false);

  // Anti-Relapse builder states
  const [vulnerabilities, setVulnerabilities] = useState<string>("");
  const [blockerSteps, setBlockerSteps] = useState<string>("");
  const [letterToSelf, setLetterToSelf] = useState<string>("");
  const [savedPlans, setSavedPlans] = useState<AntiRelapsePlan[]>([]);
  const [aiGenerating, setAiGenerating] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>("");

  // Wizard OS selection
  const [osWizard, setOsWizard] = useState<"ios" | "android">("ios");

  const [wipeConfirm, setWipeConfirm] = useState<boolean>(false);

  // Auth state
  const [currentUser, setCurrentUser] = useState<any>(auth.currentUser);

  // Load state on mount
  useEffect(() => {
    setTriggers(db.getTriggers());
    setProtection(db.getProtectionState());
    setPinSettings(db.getPinSettings());
    setSavedPlans(db.getPlans());

    // Subscriptions
    const subTrig = subscribe("triggers", () => setTriggers(db.getTriggers()));
    const subProt = subscribe("protection", () =>
      setProtection(db.getProtectionState()),
    );
    const subPin = subscribe("pin", () => setPinSettings(db.getPinSettings()));
    const subPlan = subscribe("plans", () => setSavedPlans(db.getPlans()));
    const subTheme = subscribe("theme", () => setCurrentTheme(db.getTheme()));

    const unsubAuth = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });

    return () => {
      subTrig();
      subProt();
      subPin();
      subPlan();
      subTheme();
      unsubAuth();
    };
  }, []);

  // Cooldown countdown timer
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

  // Handle Triggers
  const handleAddTrigger = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrigName || !newTrigUrl) return;

    db.saveTrigger({
      name: newTrigName,
      url: newTrigUrl.startsWith("http") ? newTrigUrl : `https://${newTrigUrl}`,
      delaySeconds: 15,
    });

    setNewTrigName("");
    setNewTrigUrl("");
  };

  const handleDeleteTrigger = (id: string) => {
    db.deleteTrigger(id);
  };

  // Handle Protection Lock
  const triggerProtection = (hours: number) => {
    db.setProtectionState(hours);
  };

  const clearProtection = () => {
    const ok = window.confirm(t(
      "Turn off pause mode early? Trigger links inside ForgetMe will become active again.",
      "Отключить режим паузы раньше? Триггерные ссылки внутри ForgetMe снова станут активными."
    ));
    if (!ok) return;
    db.setProtectionState(null);
  };

  // Handle PIN Passcode
  const handleTogglePin = () => {
    if (pinSettings.isEnabled) {
      db.setPinSettings({ isEnabled: false, pinHash: "" });
      setNewPin("");
      setConfirmPin("");
    } else {
      setShowPinSetup(true);
    }
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length !== 4 || isNaN(Number(newPin))) {
      setPinError("Passcode must be exactly 4 digits.");
      return;
    }
    if (newPin !== confirmPin) {
      setPinError("Passcodes do not match.");
      return;
    }

    db.setPinSettings({
      isEnabled: true,
      pinHash: newPin,
    });
    setNewPin("");
    setConfirmPin("");
    setPinError("");
    setShowPinSetup(false);
  };

  // Handle Anti Relapse Plan
  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vulnerabilities || !blockerSteps) return;

    const basePlan: AntiRelapsePlan = {
      id: `plan-${Date.now()}`,
      createdAt: Date.now(),
      vulnerabilities: vulnerabilities.split("\n").filter((x) => x.trim()),
      blockerSteps: blockerSteps.split("\n").filter((x) => x.trim()),
      safeAlternatives: [
        "Launch NCS Guided breathing",
        "Call support lifeline",
        "Splash ice cold water",
      ],
      letterToSelf: letterToSelf,
    };

    // Auto-save local plan
    db.savePlan(basePlan);
    setVulnerabilities("");
    setBlockerSteps("");
    setLetterToSelf("");
  };

  // Gemini AI advice enhancement
  const handleEnhanceWithAI = async (planId: string) => {
    const plan = savedPlans.find((p) => p.id === planId);
    if (!plan) return;
    if (getAppMode() === "demo") {
      setAiError("AI is disabled in Demo Mode.");
      return;
    }

    setAiGenerating(true);
    setAiError("");

    try {
      const response = await fetch("/api/anti-relapse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vulnerabilities: plan.vulnerabilities,
          blockerSteps: plan.blockerSteps,
          letterToSelf: plan.letterToSelf,
        }),
      });

      if (!response.ok) {
        throw new Error(
          "Could not communicate with server-side AI advice portal.",
        );
      }

      const data = await response.json();
      if (data.advice) {
        const updatedPlans = savedPlans.map((p) => {
          if (p.id === planId) {
            return { ...p, aiAdvice: data.advice };
          }
          return p;
        });
        // Save the updated list to local
        localStorage.setItem("ncs_plans", JSON.stringify(updatedPlans));
        setSavedPlans(updatedPlans);
      }
    } catch (err: any) {
      setAiError(err.message || "Something went wrong while generating steps.");
    } finally {
      setAiGenerating(false);
    }
  };

  const handleDeletePlan = (id: string) => {
    db.deletePlan(id);
  };

  // Backups
  const [backupStatus, setBackupStatus] = useState<string>("");
  const [backupError, setBackupError] = useState<string>("");
  const [pendingImportJson, setPendingImportJson] = useState<string | null>(null);
  const [pendingImportName, setPendingImportName] = useState<string>("");
  const [preRestoreBackupJson, setPreRestoreBackupJson] = useState<string | null>(null);

  const downloadJson = (json: string, filename: string) => {
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExport = async () => {
    setBackupError("");
    setBackupStatus("");
    try {
      const { exportBackup } = await import("../utils/backup");
      const result = await exportBackup();
      const warnings: string[] = [];
      if (result.envelope.manifest.includesLocationData) warnings.push("Backup содержит геоданные (координаты/зоны). Храните файл осторожно.");
      if (!result.envelope.manifest.includesAudioBlobs) warnings.push(`Аудиоблобов в backup нет (или они не подтверждены). Метаданные аудио сохранятся, но некоторые аудиозаписи могут не восстановиться.${result.envelope.manifest.missingAudioBlobsCount > 0 ? ` Неподтверждённых аудио: ${result.envelope.manifest.missingAudioBlobsCount}.` : ""}`);
      if (warnings.length > 0) {
        const ok = window.confirm(`Перед экспортом:\n\n- ${warnings.join("\n- ")}\n\nПродолжить экспорт?`);
        if (!ok) return;
      }
      downloadJson(result.json, result.filename);
      setBackupStatus("Backup JSON экспортирован.");
    } catch (error) {
      setBackupError(error instanceof Error ? error.message : "Не удалось экспортировать backup.");
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setBackupError("");
    setBackupStatus("");
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const { parseBackupJson, validateBackupEnvelope } = await import("../utils/backup");
      const parsed = parseBackupJson(text);
      if (parsed.errors.length > 0) { setBackupError(parsed.errors.map((err) => err.message).join(" ")); return; }
      const validation = await validateBackupEnvelope(parsed.data);
      if (!validation.ok) { setBackupError(validation.errors.map((err) => err.message).join(" ")); return; }
      setPendingImportJson(text);
      setPendingImportName(file.name);
      setPreRestoreBackupJson(null);
      const warningText = validation.warnings.map((w) => w.message).join(" ");
      setBackupStatus(`Файл проверен: ${file.name}. ${warningText ? `Предупреждения: ${warningText} ` : ""}Сначала скачайте резервную копию текущего состояния.`);
    } catch (error) {
      setBackupError(error instanceof Error ? error.message : "Не удалось прочитать backup файл.");
    }
  };

  const handleCreatePreRestoreBackup = async () => {
    setBackupError("");
    try {
      const { exportBackup } = await import("../utils/backup");
      const result = await exportBackup();
      downloadJson(result.json, `pre-restore-${result.filename}`);
      setPreRestoreBackupJson(result.json);
      setBackupStatus("Резервная копия текущего состояния скачана. Теперь можно выполнить Replace.");
    } catch (error) {
      setPreRestoreBackupJson(null);
      setBackupError(error instanceof Error ? error.message : "Не удалось создать резервную копию. Replace запрещён.");
    }
  };

  const handleConfirmReplace = async () => {
    if (!pendingImportJson) return;
    if (!preRestoreBackupJson) { setBackupError("Сначала скачайте резервную копию текущего состояния. Replace запрещён без резервной копии."); return; }
    const ok = window.confirm("Replace полностью заменит текущие локальные данные (localStorage + Dexie) из выбранного backup. Продолжить?");
    if (!ok) return;
    setBackupError("");
    setBackupStatus("Выполняется Replace...");
    try {
      const { restoreBackupReplace, parseBackupJson, validateBackupEnvelope } = await import("../utils/backup");
      const preParsed = parseBackupJson(preRestoreBackupJson);
      if (preParsed.errors.length > 0) throw new Error("Pre-restore backup повреждён. Replace отменён.");
      const preValidation = await validateBackupEnvelope(preParsed.data);
      if (!preValidation.ok) throw new Error("Pre-restore backup не прошёл проверку. Replace отменён.");
      const report = await restoreBackupReplace(pendingImportJson, { preApplyBackup: preParsed.data as any });
      if (!report.ok) {
        setBackupError(report.errors.map((e) => e.message).join(" ") || "Replace завершился ошибкой.");
        setBackupStatus("");
        return;
      }
      setBackupStatus("Replace выполнен успешно. Перезагрузите страницу, чтобы увидеть обновлённые данные.");
      setPendingImportJson(null);
      setPendingImportName("");
      setPreRestoreBackupJson(null);
    } catch (error) {
      setBackupError(error instanceof Error ? error.message : "Replace завершился ошибкой.");
      setBackupStatus("");
    }
  };


  const handleToggleDemoMode = () => {
    const next = appMode === "demo" ? "real" : "demo";
    const ok = window.confirm(next === "demo"
      ? "Включить демо-режим? Будут показаны демонстрационные данные. Ваши реальные данные не изменятся."
      : "Выключить демо-режим и вернуться к реальным данным?");
    if (!ok) return;
    setAppMode(next);
    setAppModeState(next);
    window.location.reload();
  };

  const handleResetDemoData = async () => {
    const ok = window.confirm("Сбросить демо-данные? Будут очищены только демо-данные (localStorage + CardDeckDB_demo). Реальные данные не изменятся.");
    if (!ok) return;
    try {
      db.clearDemoData();
      await clearDemoCardDb();
      setAppMode("demo");
      db.initDemoSeed();
      setAppModeState("demo");
      setBackupStatus("Демо-данные сброшены.");
      setBackupError("");
      window.location.reload();
    } catch (error) {
      setBackupError(error instanceof Error ? error.message : "Не удалось сбросить демо-данные.");
    }
  };
  const handleWipeData = async () => {
    if (!wipeConfirm) {
      setWipeConfirm(true);
      setTimeout(() => setWipeConfirm(false), 3000);
      return;
    }
    const wasDemo = appMode === "demo";
    db.clearAllData();
    if (wasDemo) {
      try { await clearDemoCardDb(); } catch {}
      setWipeConfirm(false);
      window.location.reload();
      return;
    }
    setWipeConfirm(false);
  };

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const isAnonymous = currentUser?.isAnonymous;

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-6xl mx-auto text-text-main pb-12"
      id="settings-tab-container"
    >
      {/* LEFT PANEL: PROTECTION & TRIGGER DIRECTORY (lg:col-span-6) */}
      <div className="lg:col-span-6 space-y-8">
        {/* Account Sync Selection */}
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-brand" />
              <h2 className="text-lg font-display text-text-main leading-[1.35]">
                {t("Account & Cloud Sync", "Аккаунт и синхронизация")}
              </h2>
            </div>
          </div>

          {currentUser && !isAnonymous ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-bg-inner rounded-2xl border border-white/5">
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt="Profile"
                    className="w-10 h-10 rounded-full bg-brand/20 border border-brand/20"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-brand/20 border border-brand/20 flex items-center justify-center">
                    <User className="w-5 h-5 text-brand" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-text-main truncate">
                    {currentUser.displayName || "User"}
                  </p>
                  <p className="text-xs text-text-main/50 truncate">
                    {currentUser.email}
                  </p>
                </div>
              </div>
              <p className="text-xs text-brand leading-relaxed">
                {t(
                  "Your data is safely synced to the cloud.",
                  "Ваши данные надежно синхронизируются с облаком.",
                )}
              </p>
              <button
                onClick={handleLogout}
                className="w-full py-2.5 bg-bg-inner hover:bg-bg-inner/80 border border-white/5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer text-text-main hover:border-brand/30"
              >
                <LogOut strokeWidth={1.5} className="w-4 h-4" />
                {t("Log out", "Выйти")}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-text-main/50 leading-relaxed">
                {t(
                  "Log in to safely sync your progress, journals, and triggers across devices.",
                  "Войдите, чтобы безопасно синхронизировать ваш прогресс, дневники и триггеры на всех устройствах.",
                )}
              </p>
              <button
                onClick={handleLogin}
                className="w-full py-3 bg-brand hover:bg-brand-dark border-none rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer text-white shadow-lg shadow-brand/20"
              >
                <LogIn strokeWidth={1.5} className="w-4 h-4" />
                {t("Log in with Google", "Войти через Google")}
              </button>
            </div>
          )}
        </div>

        {/* Language Selection */}
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-brand" />
              <h2 className="text-lg font-display text-text-main leading-[1.35]">
                {t("Language Settings")}
              </h2>
            </div>
            <div className="flex bg-bg-inner rounded-xl p-0.5 text-sm">
              <button
                onClick={() => setLanguage("en")}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                  language.startsWith("en")
                    ? "bg-brand text-white"
                    : "text-text-main/40 hover:text-text-main"
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage("ru")}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                  language.startsWith("ru")
                    ? "bg-brand text-white"
                    : "text-text-main/40 hover:text-text-main"
                }`}
              >
                Русский
              </button>
            </div>
          </div>
          <p className="text-sm text-text-main/50 leading-relaxed">
            {t("Choose your preferred language for the application.")}
          </p>
        </div>

        {/* Theme Selection */}
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-brand" />
            <h2 className="text-lg font-display text-text-main leading-[1.35]">
              {t("Color Theme")}
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(
              [
                {
                  id: "deep-ocean",
                  name: t("Deep Ocean"),
                  color: "bg-[#0a111a]",
                },
                { id: "forest", name: t("Forest"), color: "bg-[#0a1a10]" },
                { id: "sunset", name: t("Sunset"), color: "bg-[#1a0a10]" },
                { id: "lavender", name: t("Lavender"), color: "bg-[#120a1a]" },
                {
                  id: "blueberry",
                  name: t("Blueberry Twilight", "Черничные сумерки"),
                  color: "bg-[#1a1625]",
                },
              ] as const
            ).map((theme) => (
              <button
                key={theme.id}
                onClick={() => db.setTheme(theme.id)}
                className={`group flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all cursor-pointer ${
                  currentTheme === theme.id
                    ? "bg-brand/10 border-brand"
                    : "bg-bg-inner border-white/5 hover:border-text-main/20"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full border-2 border-white/10 ${theme.color} group-hover:scale-110 transition-transform`}
                />
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider ${
                    currentTheme === theme.id
                      ? "text-brand"
                      : "text-text-main/30"
                  }`}
                >
                  {theme.name}
                </span>
              </button>
            ))}
          </div>
          <p className="text-xs text-text-main/40 leading-relaxed">
            {t(
              "Switch between different soothing UI color palettes designed for emotional recovery.",
            )}
          </p>
        </div>

        {/* Demo Mode */}
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-display text-text-main leading-[1.35]">{t("Demo mode", "Демо-режим")}</h2>
              <p className="text-xs text-text-main/40 leading-relaxed mt-1">
                {appMode === "demo"
                  ? t("Demo mode is active. Changes do not affect your real data.", "Демонстрационный режим активен. Изменения не затрагивают ваши реальные данные.")
                  : t("Enable demo mode to explore the app with sample data. Your real data stays unchanged.", "Включите демо-режим, чтобы посмотреть приложение с примерными данными. Ваши реальные данные не изменятся.")}
              </p>
            </div>
            <button
              onClick={handleToggleDemoMode}
              className={`px-3 py-1.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${appMode === "demo" ? "bg-amber-500/15 text-amber-300 border border-amber-500/25" : "bg-brand text-white"}`}
            >
              {appMode === "demo" ? t("Disable", "Выключить") : t("Enable", "Включить")}
            </button>
          </div>
          {appMode === "demo" && (
            <button
              onClick={handleResetDemoData}
              className="w-full py-2.5 bg-bg-inner hover:bg-bg-inner/80 border border-white/5 rounded-xl text-sm font-bold text-text-main cursor-pointer"
            >
              {t("Reset demo data", "Сбросить демо-данные")}
            </button>
          )}
        </div>

        {/* 1. Trigger Domain Freeze (Protection Mode) */}
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 shadow-xl relative overflow-hidden">
          <div className="flex items-center gap-2 mb-3">
            <Clock strokeWidth={1.5} className="w-5 h-5 text-brand" />
            <h2 className="text-lg font-display text-text-main leading-[1.35]">
              {t("In-app pause mode", "Режим паузы в приложении")}
            </h2>
          </div>
          <p className="text-sm text-text-main/50 mb-4 leading-relaxed">
            {t(
              "Need a pause? This mode limits interaction with saved trigger links inside ForgetMe for a selected time. It does not block Instagram, TikTok, browsers, or other apps on your device.",
              "Нужна пауза? Этот режим на выбранное время ограничивает взаимодействие с сохранёнными триггерными ссылками внутри ForgetMe. Он не блокирует Instagram, TikTok, браузеры и другие приложения на устройстве.",
            )}
          </p>

          {protection.isActive ? (
            <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 text-center">
              <span className="relative flex h-3 w-3 mx-auto mb-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
              </span>
              <p className="text-sm text-rose-400 font-bold uppercase tracking-wider">
                {t("Pause mode active", "Режим паузы активен")}
              </p>
              <p className="text-4xl font-black font-mono text-text-main tracking-widest my-2">
                {countdownStr || "00:00:00"}
              </p>
              <button
                onClick={clearProtection}
                className="mt-2.5 px-3 py-1 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/20 rounded-xl text-[10px] font-semibold text-rose-300 transition-colors cursor-pointer"
              >
                {t("Turn off pause mode early", "Отключить режим паузы раньше")}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-text-main/40 font-semibold">
                {t("Pause duration (inside ForgetMe):", "Длительность паузы (внутри ForgetMe):")}
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => triggerProtection(1)}
                  className="py-2.5 bg-bg-inner hover:bg-bg-inner/80 border border-white/5 rounded-2xl text-sm font-bold transition-all hover:border-brand/30 cursor-pointer"
                >
                  {t("❄️ 1 Hour Freeze")}
                </button>
                <button
                  onClick={() => triggerProtection(3)}
                  className="py-2.5 bg-bg-inner hover:bg-bg-inner/80 border border-white/5 rounded-2xl text-sm font-bold transition-all hover:border-brand/30 cursor-pointer"
                >
                  {t("❄️ 3 Hour Freeze")}
                </button>
                <button
                  onClick={() => triggerProtection(24)}
                  className="py-2.5 bg-bg-inner hover:bg-bg-inner/80 border border-white/5 rounded-2xl text-sm font-bold transition-all hover:border-brand/30 cursor-pointer"
                >
                  {t("❄️ 24 Hour Freeze")}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 2. Trigger Directory Directory */}
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 shadow-xl">
          <div className="flex items-center gap-2 mb-3">
            <ShieldAlert className="w-5 h-5 text-brand" />
            <h2 className="text-lg font-display text-text-main leading-[1.35]">
              {t("Saved ex-partner Trigger profiles")}
            </h2>
          </div>
          <p className="text-sm text-text-main/50 mb-4 leading-relaxed">
            {t(
              "Input profiles you obsessively search (e.g., Ex's Instagram). Clicking these inside our app triggers an honest 15-second delay screen with reflection prompts to help you reconsider.",
            )}
          </p>

          <form
            onSubmit={handleAddTrigger}
            className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4"
          >
            <input
              type="text"
              required
              value={newTrigName}
              onChange={(e) => setNewTrigName(e.target.value)}
              placeholder={t("Display Name (e.g. Ex's TikTok)")}
              className="text-sm px-3 py-2 bg-bg-inner border border-white/5 rounded-2xl text-text-main transition-colors focus:outline-none focus:border-brand"
            />
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={newTrigUrl}
                onChange={(e) => setNewTrigUrl(e.target.value)}
                placeholder={t("URL (e.g. instagram.com/ex)")}
                className="flex-1 text-sm px-3 py-2 bg-bg-inner border border-white/5 rounded-2xl text-text-main transition-colors focus:outline-none focus:border-brand"
              />
              <button
                type="submit"
                className="px-3 bg-brand hover:bg-brand-dark rounded-xl font-bold text-sm text-white cursor-pointer"
              >
                {t("Add")}
              </button>
            </div>
          </form>

          {/* Trigger list */}
          <div className="space-y-2 max-h-[160px] overflow-y-auto">
            {triggers.map((triggerItem) => (
              <div
                key={triggerItem.id}
                className="flex items-center justify-between p-2.5 bg-bg-inner border border-white/5 rounded-2xl"
              >
                <div>
                  <p className="text-sm font-bold tracking-tight text-text-main">
                    {triggerItem.name}
                  </p>
                  <p className="text-[10px] text-text-main/40 truncate max-w-[200px]">
                    {triggerItem.url}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] bg-brand/10 text-brand border border-brand/10 px-1.5 py-0.5 rounded font-bold font-mono">
                    15s Delay
                  </span>
                  <button
                    onClick={() => handleDeleteTrigger(triggerItem.id)}
                    className="p-1 text-text-main/30 hover:text-red-400 cursor-pointer"
                    title="Delete trigger"
                  >
                    <Trash2 strokeWidth={1.5} className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. System Restrictions step-by-step Wizard */}
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-brand" />
              <h2 className="text-lg font-display text-text-main leading-[1.35]">
                {t("System restriction Guide")}
              </h2>
            </div>
            <div className="flex bg-bg-inner rounded-xl p-0.5 text-sm">
              <button
                onClick={() => setOsWizard("ios")}
                className={`px-2 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                  osWizard === "ios"
                    ? "bg-brand text-white"
                    : "text-text-main/40 hover:text-text-main"
                }`}
              >
                iOS
              </button>
              <button
                onClick={() => setOsWizard("android")}
                className={`px-2 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                  osWizard === "android"
                    ? "bg-brand text-white"
                    : "text-text-main/40 hover:text-text-main"
                }`}
              >
                Android
              </button>
            </div>
          </div>

          <p className="text-sm text-text-main/50 mb-4 leading-relaxed">
            {t(
              "PWAs cannot block external native apps at the OS level due to sandbox safety. To enforce real, unbreakable block barriers on your device, use your phone's built-in parental features:",
            )}
          </p>

          <div className="bg-bg-inner border border-white/5 rounded-2xl p-4 text-sm space-y-3">
            {osWizard === "ios" ? (
              <ol className="list-decimal pl-4 space-y-2 text-text-main/40">
                <li>
                  {t("Go to", "Go to")}{" "}
                  <span className="font-semibold text-text-main">
                    {t("Settings → Screen Time", "Settings → Screen Time")}
                  </span>
                  .
                </li>
                <li>
                  {t("Tap", "Tap")}{" "}
                  <span className="font-semibold text-text-main">
                    {t(
                      "Content & Privacy Restrictions",
                      "Content & Privacy Restrictions",
                    )}
                  </span>{" "}
                  {t("and turn it on.", "and turn it on.")}
                </li>
                <li>
                  {t("Tap", "Tap")}{" "}
                  <span className="font-semibold text-text-main">
                    {t(
                      "Store, Web, Siri & Game Center",
                      "Store, Web, Siri & Game Center",
                    )}
                  </span>{" "}
                  →{" "}
                  <span className="font-semibold text-text-main">
                    {t("Web Content", "Web Content")}
                  </span>
                  .
                </li>
                <li>
                  {t("Change to", "Change to")}{" "}
                  <span className="font-semibold text-text-main">
                    {t("Limit Adult Websites", "Limit Adult Websites")}
                  </span>{" "}
                  {t("or", "or")}{" "}
                  <span className="font-semibold text-text-main">
                    {t("Allowed Websites Only", "Allowed Websites Only")}
                  </span>
                  .
                </li>
                <li>
                  {t("Under", "Under")}{" "}
                  <span className="font-semibold text-rose-400">
                    {t("Never Allow", "Never Allow")}
                  </span>
                  {t(
                    ", add your ex's exact profile URL paths (e.g. ",
                    ", add your ex's exact profile URL paths (e.g. ",
                  )}
                  <code className="bg-bg-card px-1 py-0.5 rounded text-[10px] text-brand">
                    instagram.com/their_username
                  </code>
                  ).
                </li>
                <li>
                  <span className="text-brand font-semibold">
                    {t("Protip:", "Protip:")}
                  </span>{" "}
                  {t(
                    "Have a trusted support partner type and lock this Screen Time menu with a passcode you do not know!",
                    "Have a trusted support partner type and lock this Screen Time menu with a passcode you do not know!",
                  )}
                </li>
              </ol>
            ) : (
              <ol className="list-decimal pl-4 space-y-2 text-text-main/40">
                <li>
                  {t("Open your phone's", "Open your phone's")}{" "}
                  <span className="font-semibold text-text-main">
                    {t("Settings", "Settings")}
                  </span>{" "}
                  {t("app.", "app.")}
                </li>
                <li>
                  {t("Tap", "Tap")}{" "}
                  <span className="font-semibold text-text-main">
                    {t(
                      "Digital Wellbeing & Parental Controls",
                      "Digital Wellbeing & Parental Controls",
                    )}
                  </span>
                  .
                </li>
                <li>
                  {t("Select", "Select")}{" "}
                  <span className="font-semibold text-text-main">
                    {t("App Timers", "App Timers")}
                  </span>
                  .
                </li>
                <li>
                  {t(
                    "Find social media apps (Instagram, TikTok, Facebook) and set a strict",
                    "Find social media apps (Instagram, TikTok, Facebook) and set a strict",
                  )}{" "}
                  <span className="font-semibold text-text-main">
                    {t("1 Minute Daily Limit", "1 Minute Daily Limit")}
                  </span>
                  .
                </li>
                <li>
                  {t(
                    "Alternatively, utilize Google's",
                    "Alternatively, utilize Google's",
                  )}{" "}
                  <span className="font-semibold text-text-main">
                    {t("Focus Mode", "Focus Mode")}
                  </span>{" "}
                  {t(
                    "(inside Wellbeing) to schedule blocking locks during your most vulnerable hours (e.g., 9:00 PM to 2:00 AM).",
                    "(inside Wellbeing) to schedule blocking locks during your most vulnerable hours (e.g., 9:00 PM to 2:00 AM).",
                  )}
                </li>
                <li>
                  {t(
                    "For browser locks, download blocking extensions (like BlockSite) on Chrome and block target profile sub-paths completely.",
                    "For browser locks, download blocking extensions (like BlockSite) on Chrome and block target profile sub-paths completely.",
                  )}
                </li>
              </ol>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: ANTI-RELAPSE & PASSCODE/DATA (lg:col-span-6) */}
      <div className="lg:col-span-6 space-y-8">
        {/* 1. Offline Anti-Relapse Plan Generator */}
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand" />
            <h2 className="text-lg font-display text-text-main leading-[1.35]">
              {t("Anti-Relapse Strategy guide")}
            </h2>
          </div>
          <p className="text-sm text-text-main/50 leading-relaxed">
            {t(
              "Document your specific vulnerable circumstances and construct a concrete, offline backup action plan.",
            )}
          </p>

          <form onSubmit={handleCreatePlan} className="space-y-3">
            <div>
              <label className="block text-[11px] text-text-main/30 font-bold mb-1 uppercase tracking-wider">
                {t("1. My Core Breakup Vulnerabilities")}
              </label>
              <textarea
                required
                value={vulnerabilities}
                onChange={(e) => setVulnerabilities(e.target.value)}
                rows={2}
                placeholder={t(
                  "List times/situations where you slip (one per line)\ne.g., Late nights alone\ne.g., Seeing mutual friends post",
                )}
                className="w-full text-sm p-2.5 bg-bg-inner border border-white/5 rounded-2xl text-text-main transition-colors focus:outline-none focus:border-brand"
              />
            </div>

            <div>
              <label className="block text-[11px] text-text-main/30 font-bold mb-1 uppercase tracking-wider">
                {t("2. Action Steps To Intercept Spiral")}
              </label>
              <textarea
                required
                value={blockerSteps}
                onChange={(e) => setBlockerSteps(e.target.value)}
                rows={2}
                placeholder={t(
                  "Steps you promise to perform instead (one per line)\ne.g., Put phone on kitchen counter\ne.g., Call brother instantly",
                )}
                className="w-full text-sm p-2.5 bg-bg-inner border border-white/5 rounded-2xl text-text-main transition-colors focus:outline-none focus:border-brand"
              />
            </div>

            <div>
              <label className="block text-[11px] text-text-main/30 font-bold mb-1 uppercase tracking-wider">
                {t("3. Letter to my Vulnerable Self")}
              </label>
              <textarea
                required
                value={letterToSelf}
                onChange={(e) => setLetterToSelf(e.target.value)}
                rows={3}
                placeholder={t(
                  "Remind yourself why you chose No Contact. This will look like a guiding compass when cravings are high.",
                )}
                className="w-full text-sm p-2.5 bg-bg-inner border border-white/5 rounded-2xl text-text-main transition-colors focus:outline-none focus:border-brand"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-brand hover:bg-brand-dark rounded-2xl font-bold text-sm text-white cursor-pointer"
            >
              {t("Compile & Save Strategy Guidebook 📝")}
            </button>
          </form>

          {/* Compiled Plan Archives */}
          {savedPlans.length > 0 && (
            <div className="space-y-4 pt-2 border-t border-white/5 max-h-[300px] overflow-y-auto">
              <h4 className="text-sm font-bold text-text-main/40 uppercase tracking-widest">
                {t("Active Breakup Guides")}
              </h4>
              {savedPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="bg-bg-inner border border-white/5 p-4 rounded-2xl space-y-3 relative group text-sm"
                >
                  <button
                    onClick={() => handleDeletePlan(plan.id)}
                    className="absolute top-3 right-3 text-text-main/30 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 strokeWidth={1.5} className="w-3.5 h-3.5" />
                  </button>

                  <div className="text-[10px] text-text-main/30 font-mono">
                    Compiled: {new Date(plan.createdAt).toLocaleDateString()}
                  </div>

                  <div>
                    <span className="font-semibold text-rose-400 block mb-0.5">
                      {t("⚠️ Vulnerable States:")}
                    </span>
                    <ul className="list-disc pl-4 space-y-0.5 text-text-main/50">
                      {plan.vulnerabilities.map((v, i) => (
                        <li key={i}>{v}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <span className="font-semibold text-brand block mb-0.5">
                      {t("🛡️ Emergency Steps:")}
                    </span>
                    <ul className="list-decimal pl-4 space-y-0.5 text-text-main/50">
                      {plan.blockerSteps.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  {plan.letterToSelf && (
                    <div className="bg-bg-card p-2.5 rounded-xl border border-white/5 italic text-text-main/50">
                      "{plan.letterToSelf}"
                    </div>
                  )}

                  {/* AI Enhancement Section */}
                  {plan.aiAdvice ? (
                    <div className="bg-brand/5 border border-brand/10 p-3 rounded-xl text-brand space-y-1">
                      <p className="font-bold flex items-center gap-1">
                        <Sparkles
                          strokeWidth={1.5}
                          className="w-3.5 h-3.5 text-brand animate-pulse"
                        />{" "}
                        {t("✨ Custom AI Advice Checklist:")}
                      </p>
                      <p className="text-[11px] leading-relaxed whitespace-pre-wrap">
                        {plan.aiAdvice}
                      </p>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleEnhanceWithAI(plan.id)}
                      disabled={aiGenerating}
                      className="w-full py-1.5 bg-brand/10 hover:bg-brand/20 border border-brand/20 rounded-xl text-brand font-semibold text-[11px] flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      {aiGenerating ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin" />{" "}
                          Tailoring emergency guidelines...
                        </>
                      ) : (
                        <>
                          <Sparkles
                            strokeWidth={1.5}
                            className="w-3.5 h-3.5 text-brand"
                          />{" "}
                          Enhance steps with server AI Advice
                        </>
                      )}
                    </button>
                  )}
                  {aiError && plan.id === savedPlans[0].id && (
                    <p className="text-[10px] text-red-400">{aiError}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2. Visual Passcode Locking Settings */}
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock strokeWidth={1.5} className="w-5 h-5 text-brand" />
              <h2 className="text-lg font-display text-text-main leading-[1.35]">
                {t("Local PIN Lock")}
              </h2>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                console.log("Toggle PIN clicked! Current state:", pinSettings);
                handleTogglePin();
              }}
              className={`px-3 py-1.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                pinSettings.isEnabled
                  ? "bg-red-500/15 text-red-400 border border-red-500/25 hover:bg-red-500/25"
                  : "bg-brand text-white hover:bg-brand"
              }`}
            >
              {pinSettings.isEnabled
                ? t("Disable Passcode")
                : t("Enable Passcode")}
            </button>
          </div>

          <p className="text-sm text-text-main/50 leading-relaxed">
            {t(
              "Configure a visual 4-digit numeric lock when launching the application. Perfect for keeping family or friends from opening your journal and triggers if they pick up your phone.",
            )}
          </p>

          <AnimatePresence>
            {showPinSetup && (
              <motion.form
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                onSubmit={handleSavePin}
                className="p-4 bg-bg-inner border border-white/5 rounded-2xl space-y-3"
              >
                <h3 className="text-sm font-bold text-brand uppercase tracking-widest">
                  {t("Set 4-Digit PIN")}
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-text-main/40 font-semibold mb-1">
                      {t("Enter passcode (4 numbers)")}
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      required
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder="****"
                      className="w-full text-center tracking-widest font-bold text-base px-3 py-1.5 bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border border-white/5 rounded-xl text-text-main focus:outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-text-main/40 font-semibold mb-1">
                      {t("Re-enter passcode")}
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      required
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value)}
                      placeholder="****"
                      className="w-full text-center tracking-widest font-bold text-base px-3 py-1.5 bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border border-white/5 rounded-xl text-text-main focus:outline-none focus:border-brand"
                    />
                  </div>
                </div>

                {pinError && (
                  <p className="text-[10px] text-red-400">{pinError}</p>
                )}

                <div className="flex justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPinSetup(false);
                      setPinError("");
                    }}
                    className="px-3 py-1 bg-bg-card hover:bg-bg-inner rounded text-sm text-text-main/50 cursor-pointer"
                  >
                    {t("Cancel")}
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 bg-brand hover:bg-brand-dark rounded text-sm font-bold text-white cursor-pointer"
                  >
                    {t("Save Passcode")}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* 3. Data Administration backups */}
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-brand" />
            <h2 className="text-lg font-display text-text-main leading-[1.35]">
              {t("Backup & Privacy Controls")}
            </h2>
          </div>
          <p className="text-sm text-text-main/50 leading-relaxed">
            {t(
              "Everything stays offline in your browser's IndexedDB. Export your records as a secure JSON backup, restore files, or completely wipe everything with one tap.",
            )}
          </p>

          {appMode === "demo" ? (
            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-3">
              <p className="text-xs text-amber-200 leading-relaxed">
                Резервное копирование и восстановление доступны в обычном режиме. Демонстрационные данные не входят в вашу резервную копию.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Export */}
                <button
                  onClick={handleExport}
                  className="py-3 bg-bg-inner hover:bg-bg-inner/80 border border-white/5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer text-text-main"
                >
                  <Download strokeWidth={1.5} className="w-4 h-4 text-brand" />{" "}
                  {t("Export Backup (JSON)")}
                </button>

                {/* Import */}
                <label className="py-3 bg-bg-inner hover:bg-bg-inner/80 border border-white/5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer text-center relative text-text-main">
                  <Upload strokeWidth={1.5} className="w-4 h-4 text-brand" />{" "}
                  {t("Import Backup (JSON)")}
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    className="hidden"
                  />
                </label>
              </div>

              {(backupStatus || backupError || pendingImportJson) && (
                <div className="space-y-2 rounded-2xl border border-white/5 bg-bg-inner/40 p-3">
                  <p className="text-xs text-text-main/60 leading-relaxed">
                    Экспорт/импорт включает зарегистрированные localStorage keys и Dexie stores. Геоданные экспортируются только в файл и не отправляются автоматически. Аудиометаданные экспортируются; бинарные аудиоблоба могут быть недоступны для восстановления.
                  </p>
                  {backupStatus && <p className="text-xs text-brand leading-relaxed">{backupStatus}</p>}
                  {backupError && <p className="text-xs text-red-400 leading-relaxed">{backupError}</p>}
                  {pendingImportJson && (
                    <div className="flex flex-col gap-2">
                      <p className="text-xs text-text-main/60">Выбран файл для Replace: {pendingImportName}</p>
                      <button onClick={handleCreatePreRestoreBackup} className="py-2 bg-bg-inner hover:bg-bg-inner/80 border border-white/5 rounded-xl text-xs font-bold text-text-main cursor-pointer">
                        Скачать резервную копию текущего состояния
                      </button>
                      <button onClick={handleConfirmReplace} disabled={!preRestoreBackupJson} className="py-2 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/20 rounded-xl text-xs font-bold text-amber-300 disabled:opacity-50 cursor-pointer">
                        Выполнить Replace (только после резервной копии)
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          <div className="pt-2 border-t border-white/5">
            <button
              onClick={handleWipeData}
              className={`w-full py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                wipeConfirm
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400"
              }`}
            >
              <Trash2 strokeWidth={1.5} className="w-4 h-4" />{" "}
              {wipeConfirm
                ? t("Are you sure? Click again to wipe")
                : t("Wipe Entire Local Database 🚨")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
