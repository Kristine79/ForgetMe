import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "react-i18next";
import {
  Heart,
  BookOpen,
  MapPin,
  Music,
  Trophy,
  ArrowRight,
  X,
} from "lucide-react";
import { ONBOARDING_STEPS } from "../data/onboardingData";

interface OnboardingProps {
  onComplete: () => void;
}

const ICONS: Record<string, React.ElementType> = {
  Heart,
  BookOpen,
  MapPin,
  Music,
  Trophy,
};

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const step = ONBOARDING_STEPS[currentStep];
  const Icon = ICONS[step.icon];

  return (
    <div className="fixed inset-0 z-[100] bg-zinc-950 flex flex-col items-center p-6 text-zinc-100 overflow-y-auto overflow-x-hidden">
      {/* Background elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-brand/5 rounded-full blur-[120px]" />
      </div>

      {/* Skip button */}
      <button
        onClick={handleSkip}
        className="absolute top-8 right-8 text-zinc-500 hover:text-zinc-300 transition-colors z-10 text-sm font-medium flex items-center gap-1 cursor-pointer"
      >
        {t("onboarding.skip")}
        <X className="w-4 h-4" />
      </button>

      <div className="w-full max-w-md flex flex-col items-center justify-center min-h-[60vh] my-auto pt-16 pb-8 z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="w-full flex flex-col items-center text-center space-y-8"
          >
            <div className="p-8 bg-zinc-900/50 rounded-[40px] border border-zinc-800 relative group">
              <div className="absolute inset-0 bg-brand/5 rounded-[40px] opacity-0 group-hover:opacity-100 transition-opacity" />
              <Icon className="w-16 h-16 text-brand relative z-10" />
            </div>

            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-display text-white leading-[1.35] tracking-tight">
                {t(step.title)}
              </h2>
              <p className="text-zinc-400 text-lg font-sans leading-relaxed px-4">
                {t(step.description)}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="w-full max-w-md space-y-8 flex flex-col items-center z-10 pb-6 md:pb-12 mt-4 shrink-0">
        {/* Progress indicators */}
        <div className="flex gap-2">
          {ONBOARDING_STEPS.map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentStep ? "w-8 bg-brand" : "w-1.5 bg-zinc-800"
              }`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="w-full bg-brand text-white py-5 rounded-[24px] font-sans font-bold text-lg flex items-center justify-center gap-2 hover:bg-brand/90 transition-all active:scale-[0.98] shadow-lg shadow-brand/20"
        >
          {currentStep === ONBOARDING_STEPS.length - 1 ? (
            t("onboarding.getStarted")
          ) : (
            <>
              {t("onboarding.next")}
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
