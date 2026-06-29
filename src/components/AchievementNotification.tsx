import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { subscribe } from "../utils/db";
import { Achievement } from "../types";
import { X, Trophy } from "lucide-react";

export const AchievementNotification: React.FC = () => {
  const [activeAchievement, setActiveAchievement] = useState<Achievement | null>(
    null,
  );

  useEffect(() => {
    const unsubscribe = subscribe("achievementUnlocked", (achievement: Achievement) => {
      setActiveAchievement(achievement);
      
      // Fire confetti
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

      const randomInRange = (min: number, max: number) =>
        Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        // since particles fall down, start a bit higher than random
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        });
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        });
      }, 250);
    });

    return unsubscribe;
  }, []);

  if (!activeAchievement) return null;

  return (
    <AnimatePresence>
      {activeAchievement && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="bg-bg-card border border-white/5 rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl text-center relative overflow-hidden"
          >
            {/* Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-brand/20 blur-[60px] rounded-full" />

            <button
              onClick={() => setActiveAchievement(null)}
              className="absolute top-4 right-4 p-2 text-text-main/20 hover:text-text-main transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="mb-6 relative">
              <div className="w-24 h-24 bg-brand/10 rounded-full flex items-center justify-center mx-auto border border-brand/20">
                <span className="text-5xl">{activeAchievement.icon}</span>
              </div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
                className="absolute -bottom-2 -right-2 w-10 h-10 bg-brand rounded-full flex items-center justify-center shadow-lg border-4 border-bg-card"
              >
                <Trophy className="w-5 h-5 text-white" />
              </motion.div>
            </div>

            <h3 className="text-text-main/40 text-xs font-bold uppercase tracking-[0.2em] mb-2">
              Достижение получено!
            </h3>
            <h2 className="text-2xl font-bold text-text-main mb-3 tracking-tight">
              {activeAchievement.title}
            </h2>
            <p className="text-text-main/50 text-base leading-relaxed mb-8">
              {activeAchievement.description}
            </p>

            <button
              onClick={() => setActiveAchievement(null)}
              className="w-full py-4 bg-brand hover:bg-brand-dark text-white font-bold rounded-2xl transition-all shadow-lg shadow-brand/20 active:scale-[0.98]"
            >
              Круто!
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
