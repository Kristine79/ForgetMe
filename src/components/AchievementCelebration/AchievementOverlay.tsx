import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Trophy,
  Heart,
  Flame,
  Star,
  Zap,
  Target,
  Award,
} from "lucide-react";
import { useTranslation } from "react-i18next";

export interface Achievement {
  id: string;
  type:
    | "streak_milestone"
    | "urge_resisted"
    | "first_journal"
    | "protection_mode"
    | "garden_milestone"
    | "week_streak"
    | "custom_milestone";
  title: string;
  message: string;
  icon?: "trophy" | "heart" | "fire" | "star" | "zap" | "target" | "award";
  color?: "purple" | "rose" | "amber" | "green" | "blue";
  duration?: number; // milliseconds
}

const ICON_MAP = {
  trophy: Trophy,
  heart: Heart,
  fire: Flame,
  star: Star,
  zap: Zap,
  target: Target,
  award: Award,
};

const COLOR_MAP: Record<string, { bg: string; text: string; border: string }> =
  {
    purple: {
      bg: "bg-purple-500/20",
      text: "text-purple-400",
      border: "border-purple-500/40",
    },
    rose: {
      bg: "bg-rose-500/20",
      text: "text-rose-400",
      border: "border-rose-500/40",
    },
    amber: {
      bg: "bg-amber-500/20",
      text: "text-amber-400",
      border: "border-amber-500/40",
    },
    green: {
      bg: "bg-green-500/20",
      text: "text-green-400",
      border: "border-green-500/40",
    },
    blue: {
      bg: "bg-blue-500/20",
      text: "text-blue-400",
      border: "border-blue-500/40",
    },
  };

const Confetti = () => {
  const confetti = Array.from({ length: 20 }).map((_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.2,
    duration: 2 + Math.random() * 1,
  }));

  return (
    <>
      {confetti.map((c) => (
        <motion.div
          key={c.id}
          initial={{
            opacity: 1,
            y: 0,
            rotate: 0,
          }}
          animate={{
            opacity: 0,
            y: 100,
            rotate: 360,
          }}
          transition={{
            duration: c.duration,
            delay: c.delay,
            ease: "easeOut",
          }}
          className={`absolute w-2 h-2 rounded-full pointer-events-none`}
          style={{
            left: `${c.left}%`,
            background: [
              "bg-purple-400",
              "bg-rose-400",
              "bg-amber-400",
              "bg-green-400",
              "bg-blue-400",
            ][Math.floor(Math.random() * 5)],
          }}
        />
      ))}
    </>
  );
};

const Sparkle = ({ delay = 0, left = 50, top = 50 }) => {
  return (
    <motion.div
      initial={{ opacity: 1, scale: 0 }}
      animate={{ opacity: 0, scale: 1 }}
      transition={{
        duration: 1.5,
        delay,
        ease: "easeOut",
      }}
      className="absolute"
      style={{ left: `${left}%`, top: `${top}%` }}
    >
      <Sparkles className="w-6 h-6 text-purple-300" />
    </motion.div>
  );
};

export const AchievementOverlay: React.FC<{
  achievement: Achievement | null;
  onComplete: () => void;
}> = ({ achievement, onComplete }) => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(!!achievement);

  useEffect(() => {
    setIsVisible(!!achievement);
    if (achievement) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onComplete, 600);
      }, achievement.duration || 4000);

      return () => clearTimeout(timer);
    }
  }, [achievement, onComplete]);

  if (!achievement) return null;

  const IconComponent = ICON_MAP[achievement.icon || "trophy"];
  const colors = COLOR_MAP[achievement.color || "purple"];

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Fullscreen overlay background */}
          <motion.div
            key="overlay-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center pointer-events-none"
          >
            {/* Confetti explosion */}
            <div className="absolute inset-0 pointer-events-none">
              <Confetti />
            </div>

            {/* Sparkle effects around */}
            {Array.from({ length: 8 }).map((_, i) => (
              <Sparkle
                key={i}
                delay={i * 0.1}
                left={20 + i * 10}
                top={20 + Math.random() * 60}
              />
            ))}

            {/* Main card */}
            <motion.div
              key="achievement-card"
              initial={{ scale: 0.5, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.5, opacity: 0, y: -20 }}
              transition={{
                type: "spring",
                damping: 15,
                stiffness: 200,
                duration: 0.5,
              }}
              className={`relative max-w-sm mx-auto px-6 py-8 rounded-3xl border-2 ${colors.bg} ${colors.border} shadow-2xl pointer-events-auto`}
            >
              {/* Animated background glow */}
              <motion.div
                animate={{ opacity: [0.2, 0.5, 0.2] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className={`absolute inset-0 rounded-3xl ${colors.bg} blur-xl -z-10`}
              />

              {/* Icon container with pulsing animation */}
              <motion.div
                animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className={`w-20 h-20 mx-auto mb-4 rounded-full ${colors.bg} flex items-center justify-center`}
              >
                <IconComponent className={`w-10 h-10 ${colors.text}`} />
              </motion.div>

              {/* Title */}
              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="text-2xl font-bold text-white text-center mb-3"
              >
                {achievement.title}
              </motion.h2>

              {/* Message */}
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="text-sm text-zinc-300 text-center mb-6 leading-relaxed"
              >
                {achievement.message}
              </motion.p>

              {/* Animated success checkmark */}
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                className="flex justify-center"
              >
                <div className={`w-12 h-12 rounded-full ${colors.bg} flex items-center justify-center`}>
                  <motion.svg
                    className="w-6 h-6 text-green-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                    />
                  </motion.svg>
                </div>
              </motion.div>

              {/* Decorative sparkles around card */}
              {Array.from({ length: 4 }).map((_, i) => (
                <motion.div
                  key={`spark-${i}`}
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0],
                  }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    delay: i * 0.3,
                  }}
                  className={`absolute w-2 h-2 ${colors.bg} rounded-full pointer-events-none`}
                  style={{
                    top: i % 2 === 0 ? "-8px" : "auto",
                    bottom: i % 2 !== 0 ? "-8px" : "auto",
                    left: i < 2 ? "-8px" : "auto",
                    right: i >= 2 ? "-8px" : "auto",
                  }}
                />
              ))}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
