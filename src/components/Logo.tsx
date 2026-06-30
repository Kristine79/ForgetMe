import React from "react";
import { motion } from "motion/react";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export const Logo: React.FC<LogoProps> = ({ className = "", size = "md" }) => {
  const sizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-3xl md:text-4xl",
  };

  const breathingTransition = {
    duration: 8, // ~7.5 cycles per minute
    repeat: Infinity,
    ease: "easeInOut",
  };

  return (
    <div className={`font-bold tracking-tight text-text-main flex items-center select-none ${sizeClasses[size]} ${className}`}>
      <span className="font-sans font-medium uppercase tracking-wider">FORGET</span>
      <div className="relative flex items-center justify-center ml-1.5">
        {/* Glow Ripple Effect - Soft neon pulse */}
        <motion.div
          animate={{
            scale: [1, 1.5, 2],
            opacity: [0.4, 0.15, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute inset-0 rounded-full bg-brand/40 blur-xl"
        />
        
        {/* The "me" text with breathing animation (Fade & Scale) */}
        <motion.span
          animate={{
            opacity: [0.5, 1, 0.5],
            scale: [0.92, 1.08, 0.92],
            textShadow: [
              "0 0 12px rgba(139, 92, 246, 0.3)",
              "0 0 28px rgba(139, 92, 246, 0.6)",
              "0 0 12px rgba(139, 92, 246, 0.3)"
            ],
          }}
          transition={breathingTransition}
          className="text-brand font-display lowercase relative z-10"
        >
          me
        </motion.span>
      </div>
    </div>
  );
};
