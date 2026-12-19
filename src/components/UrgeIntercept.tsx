import { useState, useEffect, useRef } from "react";
import {
  Wind,
  Phone,
  FileText,
  Heart,
  Compass,
  CheckCircle2,
  RefreshCw,
  Volume2,
  VolumeX,
  ArrowLeft,
  Brain,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "react-i18next";
import { db } from "../utils/db";
import { SupportContact } from "../types";
import { CoachDialog } from "./AICoach/CoachDialog";
import { processGardenAction } from "../utils/gardenEngine";
import { audioAnchorService } from "../services/audioAnchorService";

interface UrgeInterceptProps {
  onBack: () => void;
}

type StepType = "intro" | "breathing" | "alternatives" | "complete";

export default function UrgeIntercept({ onBack }: UrgeInterceptProps) {
  const { t } = useTranslation();
  const [step, setStep] = useState<StepType>("intro");
  const [intensity, setIntensity] = useState<number>(5);
  const [trigger, setTrigger] = useState<string>("");
  const [emotion, setEmotion] = useState<string>("Loneliness");
  const [customTrigger, setCustomTrigger] = useState<string>("");

  // Breathing variables
  const [timeLeft, setTimeLeft] = useState<number>(60); // 60 seconds
  const [breathPhase, setBreathPhase] = useState<
    "Inhale" | "Hold (Full)" | "Exhale" | "Hold (Empty)"
  >("Inhale");
  const [breathCounter, setBreathCounter] = useState<number>(4);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Completed log
  const [postIntensity, setPostIntensity] = useState<number>(3);
  const [selectedAlternative, setSelectedAlternative] =
    useState<string>("Guided Breathing");
  const [notes, setNotes] = useState<string>("");
  const [showCoach, setShowCoach] = useState<boolean>(false);

  useEffect(() => {
    // Attempt to auto-play anchor if configured
    let didPlay = false;
    audioAnchorService.getAutoPlayAnchor().then((anchor) => {
      if (anchor) {
        audioAnchorService.playAnchor(anchor);
        didPlay = true;
      }
    });

    return () => {
      if (didPlay) {
        audioAnchorService.stopPlayback();
      }
    };
  }, []);

  const contacts = db.getContacts();
  const realityChecks = db.getCards();

  const commonTriggers = [
    t("Saw mutual friend's story", "Saw mutual friend's story"),
    t("Felt lonely late at night", "Felt lonely late at night"),
    t("Heard a song we loved", "Heard a song we loved"),
    t("Wanted to share news", "Wanted to share news"),
    t("Wondered if they are dating", "Wondered if they are dating"),
    t("Boredom / silence", "Boredom / silence"),
  ];

  const commonEmotions = [
    t("Loneliness", "Loneliness"),
    t("Grief / Sadness", "Grief / Sadness"),
    t("Anxiety / Panic", "Anxiety / Panic"),
    t("Anger / Betrayal", "Anger / Betrayal"),
    t("Nostalgia / Yearning", "Nostalgia / Yearning"),
    t("FOMO / Jealously", "FOMO / Jealously"),
  ];

  // Box breathing state machine
  useEffect(() => {
    if (step !== "breathing") return;

    const mainTimer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(mainTimer);
          setStep("complete");
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const phaseTimer = setInterval(() => {
      setBreathCounter((bc) => {
        if (bc <= 1) {
          // Play a gentle tone if sound is enabled
          if (soundEnabled) {
            playGentleTone();
          }

          setBreathPhase((phase) => {
            switch (phase) {
              case "Inhale":
                return "Hold (Full)";
              case "Hold (Full)":
                return "Exhale";
              case "Exhale":
                return "Hold (Empty)";
              case "Hold (Empty)":
                return "Inhale";
            }
          });
          return 4;
        }
        return bc - 1;
      });
    }, 1000);

    return () => {
      clearInterval(mainTimer);
      clearInterval(phaseTimer);
    };
  }, [step, soundEnabled]);

  const playGentleTone = () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (
          window.AudioContext || (window as any).webkitAudioContext
        )();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = "triangle";
      // Gentle soft frequency (Solfeggio 528Hz - Transformation & Peace)
      osc.frequency.setValueAtTime(528, ctx.currentTime);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

      osc.start();
      osc.stop(ctx.currentTime + 1.3);
    } catch (e) {
      console.error("Audio Web API not fully supported or blocked", e);
    }
  };

  const handleStartBreathing = () => {
    setStep("breathing");
    setTimeLeft(60);
    setBreathPhase("Inhale");
    setBreathCounter(4);
    if (soundEnabled) {
      playGentleTone();
    }
  };

  const handleSaveUrgeLog = () => {
    try {
      db.saveUrge({
        intensity,
        trigger: trigger === "other" ? customTrigger : trigger,
        emotion,
        whatHelped: selectedAlternative,
        notes:
          notes ||
          t(
            "Sat through urge. Intensity went from {{intensity}}/10 to {{postIntensity}}/10.",
            {
              intensity,
              postIntensity,
              defaultValue: `Sat through urge. Intensity went from ${intensity}/10 to ${postIntensity}/10.`,
            },
          ),
      });

      // Trigger Garden progress
      const gardenState = db.getGardenState();
      const result = processGardenAction("urge_surfed", gardenState);
      db.updateGardenState("urge_surfed", result);
    } catch (error) {
      console.error("Failed to save urge log", error);
    } finally {
      onBack();
    }
  };

  // Renders the animation state of breathing circle
  const getCircleScale = () => {
    switch (breathPhase) {
      case "Inhale":
        return 1.4; // Grows larger
      case "Hold (Full)":
        return 1.4; // Stays large
      case "Exhale":
        return 0.8; // Contracts smaller
      case "Hold (Empty)":
        return 0.8; // Stays small
    }
  };

  const getPhaseDescription = () => {
    switch (breathPhase) {
      case "Inhale":
        return t(
          "Breathe in slowly through your nose...",
          "Breathe in slowly through your nose...",
        );
      case "Hold (Full)":
        return t(
          "Hold your lungs full and feel calm...",
          "Hold your lungs full and feel calm...",
        );
      case "Exhale":
        return t(
          "Let the breath go through your mouth...",
          "Let the breath go through your mouth...",
        );
      case "Hold (Empty)":
        return t(
          "Rest in the empty quiet space...",
          "Rest in the empty quiet space...",
        );
    }
  };

  return (
    <div
      className="max-w-xl mx-auto bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none shadow-2xl p-6 text-text-main overflow-hidden relative"
      id="urge-intercept-container"
    >
      {/* Absolute top decoration */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-brand/10   " />

      {/* STEP 1: INTRO TRIGGER CAPTURE */}
      {step === "intro" && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={onBack}
              className="text-text-main/50 hover:text-text-main flex items-center text-base gap-1 cursor-pointer"
            >
              <ArrowLeft strokeWidth={1.5} className="w-4 h-4" /> {t("Cancel", "Cancel")}
            </button>
            <span className="bg-brand/10 text-brand border border-brand/20 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 animate-spin-slow" />{" "}
              {t("Boundary Intercept", "Boundary Intercept")}
            </span>
          </div>

          <div className="text-center mb-6">
            <h1 className="text-3xl md:text-4xl font-display text-text-main leading-[1.35]">
              {t("Take a pause.", "Сделай паузу.")}
            </h1>
            <p className="text-text-main/50 text-base font-sans leading-relaxed mt-1">
              {t(
                "You don't have to decide anything right now. A short pause is enough.",
                "Необязательно принимать решение прямо сейчас. Короткой паузы достаточно.",
              )}
            </p>
          </div>

          <div className="flex gap-3 mb-6">
            <button
              onClick={handleStartBreathing}
              className="flex-1 py-3 bg-brand hover:bg-brand-dark active:bg-brand-dark rounded-2xl font-medium text-base text-white shadow-lg shadow-brand/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Wind strokeWidth={1.5} className="w-4 h-4 animate-pulse" />{" "}
              {t("Start 60s pause", "Пауза 60 сек")}
            </button>
            <button
              onClick={() => setStep("alternatives")}
              className="flex-1 py-3 bg-bg-inner hover:bg-bg-inner/80 rounded-2xl font-medium text-base border border-white/5 transition-colors cursor-pointer"
            >
              {t("Skip to support", "Пропустить к помощи")}
            </button>
          </div>

          <details className="mb-4">
            <summary className="text-sm text-text-main/40 cursor-pointer mb-3">
              {t("Optional: note what you feel (can skip)", "Необязательно: отметить, что чувствуешь (можно пропустить)")}
            </summary>

          {/* Intensity Slider */}
          <div className="bg-bg-inner/50 rounded-2xl p-4 border border-white/5 mb-5 mt-3">
            <label className="text-sm font-bold uppercase tracking-wider text-text-main/40 flex justify-between">
              <span>
                {t(
                  "How strong is the urge right now?",
                  "How strong is the urge right now?",
                )}
              </span>
              <span className="text-brand font-bold text-xl">
                {intensity}/10
              </span>
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-full h-2 bg-bg-inner rounded-xl appearance-none cursor-pointer mt-3 accent-brand"
            />
            <div className="flex justify-between text-sm text-text-main/30 mt-1.5 leading-relaxed">
              <span>{t("Slight pinch", "Slight pinch")}</span>
              <span>{t("Intense pain", "Intense pain")}</span>
            </div>
          </div>

          {/* Trigger Question */}
          <div className="mb-4">
            <label className="block text-sm font-bold uppercase tracking-wider text-text-main/40 mb-2">
              {t("What triggered this urge?", "What triggered this urge?")}
            </label>
            <div className="grid grid-cols-2 gap-2 mb-2">
              {commonTriggers.map((tItem) => (
                <button
                  key={tItem}
                  type="button"
                  onClick={() => {
                    setTrigger(tItem);
                    setCustomTrigger("");
                  }}
                  className={`text-left text-sm p-2.5 rounded-xl border transition-all ${
                    trigger === tItem
                      ? "border-brand bg-brand/10 text-text-main font-medium"
                      : "border-white/5 bg-bg-inner/40 text-text-main/40 hover:bg-bg-inner"
                  }`}
                >
                  {tItem}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setTrigger("other")}
                className={`text-left text-sm p-2.5 rounded-xl border transition-all ${
                  trigger === "other"
                    ? "border-brand bg-brand/10 text-text-main font-medium"
                    : "border-white/5 bg-bg-inner/40 text-text-main/40 hover:bg-bg-inner"
                }`}
              >
                {t("Something else...", "Something else...")}
              </button>
            </div>
            {trigger === "other" && (
              <input
                type="text"
                placeholder={t("Type your trigger...", "Type your trigger...")}
                value={customTrigger}
                onChange={(e) => setCustomTrigger(e.target.value)}
                className="w-full mt-2 px-3 py-2 bg-bg-inner border border-white/5 rounded-xl text-base text-text-main focus:outline-none focus:border-brand"
              />
            )}
          </div>

          {/* Emotion selection */}
          <div className="mb-6">
            <label className="block text-sm font-bold uppercase tracking-wider text-text-main/40 mb-2">
              {t(
                "What emotion is driving this?",
                "What emotion is driving this?",
              )}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {commonEmotions.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmotion(e)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                    emotion === e
                      ? "border-brand/40 bg-brand/10 text-text-main font-medium"
                      : "border-white/5 bg-bg-inner/30 text-text-main/40 hover:bg-bg-inner/60"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          </details>
        </motion.div>
      )}

      {/* STEP 2: GUIDED BREATHING TIMER SCREEN */}
      {step === "breathing" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center py-4"
        >
          <div className="w-full flex justify-between items-center text-text-main/40 mb-8">
            <button
              onClick={() => setStep("intro")}
              className="text-text-main/40 hover:text-text-main flex items-center text-sm gap-1 cursor-pointer"
            >
              <ArrowLeft strokeWidth={1.5} className="w-3.5 h-3.5" /> {t("Back", "Back")}
            </button>
            <span className="text-sm font-mono bg-bg-inner px-2.5 py-1 rounded-full text-text-main/40 flex items-center gap-1.5 border border-white/5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand/40 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand"></span>
              </span>
              {t("Intercept Timer: {{timeLeft}}s", {
                timeLeft,
                defaultValue: `Intercept Timer: ${timeLeft}s`,
              })}
            </span>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-1.5 bg-bg-inner hover:bg-bg-inner/80 rounded-xl text-text-main/40 cursor-pointer"
              title={soundEnabled ? "Mute bell" : "Enable bell"}
            >
              {soundEnabled ? (
                <Volume2 strokeWidth={1.5} className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Box Breathing Circle Graphic */}
          <div className="relative w-72 h-72 flex items-center justify-center my-6">
            {/* Pulsing Outer Rings */}
            <div className="absolute inset-0 border border-brand/5 rounded-full animate-ping" />
            <div className="absolute w-64 h-64 border border-brand/10 rounded-full animate-pulse" />

            {/* Circular breathing core */}
            <motion.div
              animate={{
                scale: getCircleScale(),
                borderColor: breathPhase.startsWith("Hold")
                  ? "rgba(var(--accent-primary-rgb),0.6)"
                  : "rgba(var(--accent-primary-rgb),0.6)",
                backgroundColor: breathPhase.startsWith("Hold")
                  ? "rgba(var(--accent-primary-rgb),0.06)"
                  : "rgba(var(--accent-primary-rgb),0.06)",
              }}
              transition={{
                duration: 4,
                ease: "easeInOut",
              }}
              className="w-40 h-40 rounded-full border-4 flex flex-col items-center justify-center text-center relative shadow-[0_0_30px_rgba(var(--accent-primary-rgb),0.15)]"
            >
              <motion.div
                key={breathPhase}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-2xl font-display tracking-wider text-brand leading-[1.35]"
              >
                {breathPhase}
              </motion.div>
              <div className="text-4xl font-black text-text-main font-sans mt-1">
                {breathCounter}s
              </div>
            </motion.div>
          </div>

          <div className="text-center max-w-sm mt-4 min-h-[60px]">
            <p className="text-xl font-semibold text-text-main">
              {getPhaseDescription()}
            </p>
            <p className="text-sm text-text-main/30 mt-2">
              {t(
                "This feeling can rise and fall like a wave. You don't have to fight it.",
                "Это чувство может нарастать и спадать, как волна. Тебе не нужно с ним бороться.",
              )}
            </p>
          </div>

          <button
            onClick={() => setStep("alternatives")}
            className="mt-8 text-sm text-text-main/40 hover:text-red-400 underline cursor-pointer"
          >
            {t(
              "Skip to support options",
              "Пропустить к вариантам помощи",
            )}
          </button>
        </motion.div>
      )}

      {/* STEP 3: ALTERNATIVES LIST */}
      {step === "alternatives" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setStep("intro")}
              className="text-text-main/40 hover:text-text-main flex items-center text-base gap-1 cursor-pointer"
            >
              <ArrowLeft strokeWidth={1.5} className="w-4 h-4" />{" "}
              {t("Back to Intro", "Back to Intro")}
            </button>
            <span className="text-sm font-semibold text-text-main/40">
              {t(
                "Choose an Alternative Action",
                "Choose an Alternative Action",
              )}
            </span>
          </div>

          <h2 className="text-2xl font-display mb-1 text-center text-text-main leading-[1.35]">
            {t("We don't block. We redirect.", "We don't block. We redirect.")}
          </h2>
          <p className="text-sm text-text-main/40 text-center mb-6">
            {t(
              "If you need contact or reassurance, let's fulfill it safely without harming your growth.",
              "If you need contact or reassurance, let's fulfill it safely without harming your growth.",
            )}
          </p>

          <div className="space-y-4 max-h-[380px] overflow-y-auto pr-2">
            {/* OPTION A: Support Circle */}
            <div className="bg-bg-inner/40 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border border-white/5 p-4">
              <h3 className="text-base font-semibold text-brand flex items-center gap-1.5 mb-2">
                <Phone className="w-4 h-4" />{" "}
                {t("Reach Support Circle", "Reach Support Circle")} (
                {contacts.length}/3)
              </h3>
              {contacts.length === 0 ? (
                <p className="text-sm text-text-main/30">
                  {t(
                    "No contacts saved in your local Support Circle yet. Configure this in the Support tab.",
                    "No contacts saved in your local Support Circle yet. Configure this in the Support tab.",
                  )}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2 mt-2">
                  {contacts.map((c) => (
                    <div
                      key={c.id}
                      className="flex justify-between items-center bg-bg-inner/40 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border border-white/5 p-2.5 text-sm"
                    >
                      <div>
                        <p className="font-bold tracking-tight text-text-main">
                          {t(c.name, c.name)}
                        </p>
                        <p className="text-[10px] text-text-main/40">
                          {t(c.relationship, c.relationship)} • {c.phone}
                        </p>
                      </div>
                      <div className="flex gap-1.5">
                        <a
                          href={`tel:${c.phone}`}
                          onClick={() => {
                            setSelectedAlternative("Called Support Contact");
                            setStep("complete");
                          }}
                          className="px-2.5 py-1.5 bg-brand/10 hover:bg-brand/20 border border-brand/20 text-brand rounded-md font-semibold text-[11px]"
                        >
                          {t("Call", "Call")}
                        </a>
                        <a
                          href={`sms:${c.phone}`}
                          onClick={() => {
                            setSelectedAlternative("Texted Support Contact");
                            setStep("complete");
                          }}
                          className="px-2.5 py-1.5 bg-brand/10 hover:bg-brand/20 border border-brand/20 text-brand rounded-md font-semibold text-[11px]"
                        >
                          {t("Text", "Text")}
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* OPTION B: Read Reality Cards */}
            <div className="bg-bg-inner/40 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border border-white/5 p-4">
              <h3 className="text-base font-semibold text-brand flex items-center gap-1.5 mb-2">
                <Heart strokeWidth={1.5} className="w-4 h-4" />{" "}
                {t(
                  "Read Breakup Reality Checks",
                  "Read Breakup Reality Checks",
                )}
              </h3>
              <p className="text-sm text-text-main/50 mb-3">
                {t(
                  "Disrupt your thinking traps by seeing what's actually true.",
                  "Disrupt your thinking traps by seeing what's actually true.",
                )}
              </p>
              {realityChecks.length > 0 && (
                <div className="border border-brand/10 bg-brand/5 p-3 rounded-xl text-sm">
                  <p className="font-semibold text-red-400">
                    {t("💭 Mind's Lie:", "💭 Mind's Lie:")}
                  </p>
                  <p className="text-text-main/50 mt-1">
                    "{realityChecks[0].cognitiveDistortion}"
                  </p>
                  <p className="font-semibold text-brand mt-2.5">
                    {t("🛡️ Grounded Truth:", "🛡️ Grounded Truth:")}
                  </p>
                  <p className="text-text-main mt-1">
                    {realityChecks[0].objectiveReality}
                  </p>
                </div>
              )}
              <button
                onClick={() => {
                  setSelectedAlternative("Read Reality Checks");
                  setStep("complete");
                }}
                className="w-full mt-2.5 py-1.5 bg-brand/10 hover:bg-brand/20 border border-brand/20 rounded-xl text-brand font-semibold text-sm cursor-pointer"
              >
                {t(
                  "Let me read all reality checks",
                  "Let me read all reality checks",
                )}
              </button>
            </div>

            {/* OPTION C: Writing in Journal */}
            <div className="bg-bg-inner/40 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border border-white/5 p-4">
              <h3 className="text-base font-semibold text-brand flex items-center gap-1.5 mb-2">
                <FileText className="w-4 h-4" />{" "}
                {t("Pour into your Journal", "Pour into your Journal")}
              </h3>
              <p className="text-sm text-text-main/50 mb-3">
                {t(
                  "Write a raw letter to them that you will NEVER send. Keep your power.",
                  "Write a raw letter to them that you will NEVER send. Keep your power.",
                )}
              </p>
              <button
                onClick={() => {
                  setSelectedAlternative("Wrote in Journal");
                  setStep("complete");
                }}
                className="w-full py-2 bg-brand/10 hover:bg-brand/20 border border-brand/20 rounded-xl text-brand font-semibold text-sm cursor-pointer"
              >
                {t(
                  "Start Logging Emotion & Diary",
                  "Start Logging Emotion & Diary",
                )}
              </button>
            </div>

            {/* Other suggestions */}
            <div className="bg-bg-inner/20 rounded-2xl p-3 border border-white/5 text-sm space-y-2 text-text-main/40">
              <p className="font-medium text-text-main/50">
                {t(
                  "Other gentle suggestions to break the loop:",
                  "Other gentle suggestions to break the loop:",
                )}
              </p>
              <ul className="list-disc pl-4 space-y-1">
                <li>
                  {t(
                    "Splash ice-cold water on your face. This activates the mammalian dive reflex to drop panic immediately.",
                    "Splash ice-cold water on your face. This activates the mammalian dive reflex to drop panic immediately.",
                  )}
                </li>
                <li>
                  {t(
                    "Leave your phone in another room, set a physical timer, and do 10 pushups or write 3 things you see.",
                    "Leave your phone in another room, set a physical timer, and do 10 pushups or write 3 things you see.",
                  )}
                </li>
                <li>
                  {t(
                    "Go for a fast 5-minute walk outside without looking at your screen. Focus on the sky.",
                    "Go for a fast 5-minute walk outside without looking at your screen. Focus on the sky.",
                  )}
                </li>
              </ul>
            </div>

            {/* AI Coach Section */}
            <div className="mt-6 p-4 rounded-2xl bg-brand/10 border border-brand/20 text-text-main">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-brand/10   flex items-center justify-center shadow-lg shadow-brand/20">
                  <Brain strokeWidth={1.5} className="w-5 h-5 text-brand" />
                </div>
                <div>
                  <h3 className="font-semibold text-brand">
                    {t("AI Friend", "AI Друг")}
                  </h3>
                  <p className="text-sm text-text-main/50 mt-0.5">
                    {t(
                      "Talk it out. Get personalized CBT guidance right now.",
                      "Поговорите об этом. Получите персонализированную КПТ-поддержку прямо сейчас.",
                    )}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCoach(true)}
                className="w-full py-2 bg-brand hover:bg-brand-dark border border-brand/50 rounded-xl text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Brain strokeWidth={1.5} className="w-4 h-4" />
                {t("Talk to AI Friend", "Поговорить с AI Другом")}
              </button>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={onBack}
              className="flex-1 py-2.5 bg-bg-inner hover:bg-bg-inner/80 rounded-xl text-sm font-semibold text-text-main cursor-pointer"
            >
              {t(
                "I'm feeling steadier, go back",
                "Мне стало спокойнее, вернуться",
              )}
            </button>
            <button
              onClick={() => {
                setSelectedAlternative("Stood through urge");
                setStep("complete");
              }}
              className="flex-1 py-2.5 bg-brand hover:bg-brand-dark rounded-xl text-sm font-semibold text-white cursor-pointer"
            >
              {t("I feel calmer now", "Мне стало спокойнее")}
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 4: URGE PASSED / SPIRAL DEFEATED CELEBRATION */}
      {step === "complete" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-4"
        >
          <div className="bg-brand/10 text-brand w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-brand/20 shadow-[0_0_20px_rgba(var(--accent-primary-rgb),0.1)]">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <h2 className="text-3xl font-display text-brand leading-[1.35]">
            {t("You gave yourself a pause.", "Ты дал(а) себе паузу.")}
          </h2>
          <p className="text-text-main/50 text-base leading-relaxed mt-1 max-w-sm mx-auto">
            {t(
              "That matters. You can choose what supports you next, without pressure or shame.",
              "Это важно. Можно выбрать, что поддержит тебя дальше, без давления и стыда.",
            )}
          </p>

          <div className="bg-bg-inner/40 rounded-2xl p-4 border border-white/5 my-6 text-left max-w-sm mx-auto space-y-4">
            <div>
              <span className="text-sm text-text-main/30 block">
                {t("Dopamine Substitute Chosen", "Dopamine Substitute Chosen")}
              </span>
              <span className="text-base font-semibold text-brand flex items-center gap-1.5 mt-0.5">
                <Compass className="w-3.5 h-3.5 text-brand" />{" "}
                {t(selectedAlternative, selectedAlternative)}
              </span>
            </div>

            {/* Post-Urge intensity rating */}
            <div>
              <label className="text-sm text-text-main/30 block mb-1">
                {t(
                  "How strong is the urge now? (1-10)",
                  "How strong is the urge now? (1-10)",
                )}
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <button
                    key={num}
                    onClick={() => setPostIntensity(num)}
                    className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all ${
                      postIntensity === num
                        ? "bg-brand text-white"
                        : "bg-bg-inner text-text-main/50 hover:bg-bg-inner/80"
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm text-text-main/30 block mb-1">
                {t(
                  "Add details (e.g. what helped you most?)",
                  "Add details (e.g. what helped you most?)",
                )}
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t(
                  "Write down any notes for your future self...",
                  "Write down any notes for your future self...",
                )}
                className="w-full text-sm p-2.5 bg-bg-inner shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border border-white/5 rounded-xl text-text-main focus:outline-none focus:border-brand"
                rows={3}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 items-center">
            <button
              onClick={handleSaveUrgeLog}
              className="w-full max-w-xs py-3 bg-brand hover:bg-brand-dark active:bg-brand-dark rounded-2xl font-semibold text-base text-white shadow-lg shadow-brand/20 transition-colors cursor-pointer"
            >
              {t("Save note (optional)", "Сохранить заметку (необязательно)")}
            </button>
            <button
              onClick={onBack}
              className="w-full max-w-xs py-3 bg-bg-inner hover:bg-bg-inner/80 rounded-2xl font-semibold text-base text-text-main border border-white/5 transition-colors cursor-pointer"
            >
              {t("Close", "Закрыть")}
            </button>
          </div>
        </motion.div>
      )}

      {/* Coach Dialog Modal */}
      <CoachDialog open={showCoach} onClose={() => setShowCoach(false)} />
    </div>
  );
}
