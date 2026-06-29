import { useState, useEffect } from "react";
import { Lock, Delete, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "react-i18next";

interface PINLockProps {
  storedHash: string;
  onUnlock: () => void;
}

export default function PINLock({ storedHash, onUnlock }: PINLockProps) {
  const { t } = useTranslation();
  const [pin, setPin] = useState<string>("");
  const [error, setError] = useState<boolean>(false);
  const [attempts, setAttempts] = useState<number>(0);
  const [cooldown, setCooldown] = useState<number>(0);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setInterval(() => {
        setCooldown((c) => c - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [cooldown]);

  const handleKeyPress = (num: string) => {
    if (cooldown > 0) return;
    if (pin.length < 4) {
      const nextPin = pin + num;
      setPin(nextPin);
      setError(false);

      if (nextPin.length === 4) {
        // Simple hash comparison (represented as raw string equality for local visual lock)
        if (nextPin === storedHash) {
          onUnlock();
        } else {
          setTimeout(() => {
            setError(true);
            setPin("");
            setAttempts((prev) => {
              const next = prev + 1;
              if (next >= 5) {
                setCooldown(30); // 30-second security lockdown
                return 0;
              }
              return next;
            });
          }, 300);
        }
      }
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-900 text-white p-6 select-none"
      id="pin-lock-screen"
    >
      <div className="text-center mb-8">
        <div className="mx-auto bg-purple-500/10 text-purple-400 p-4 rounded-full w-16 h-16 flex items-center justify-center mb-4 border border-purple-500/20">
          <Lock strokeWidth={1.5} className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">
          {t("Shield Locked", "Shield Locked")}
        </h1>
        <p className="text-zinc-400 text-base leading-relaxed mt-1">
          {t(
            "Enter your 4-digit privacy passcode",
            "Enter your 4-digit privacy passcode",
          )}
        </p>
      </div>

      {cooldown > 0 ? (
        <div className="text-center p-4 bg-red-500/10 border border-red-500/20 rounded-2xl mb-6 max-w-xs">
          <ShieldAlert className="w-8 h-8 text-red-400 mx-auto mb-2 animate-bounce" />
          <p className="text-red-400 text-sm font-bold uppercase tracking-wider">
            {t("Passcode lockout active", "Passcode lockout active")}
          </p>
          <p className="text-sm text-zinc-400 mt-1">
            {t("Please wait {{count}}s before trying again.", {
              count: cooldown,
              defaultValue: `Please wait ${cooldown}s before trying again.`,
            })}
          </p>
        </div>
      ) : (
        <div className="flex justify-center space-x-5 mb-10 h-6 items-center">
          {[0, 1, 2, 3].map((index) => {
            const isActive = pin.length > index;
            return (
              <motion.div
                key={index}
                animate={error ? { x: [-10, 10, -10, 10, 0] } : {}}
                transition={{ duration: 0.4 }}
                className={`w-4 h-4 rounded-full transition-colors duration-200 ${
                  error
                    ? "bg-red-500"
                    : isActive
                      ? "bg-purple-400 shadow-[0_0_12px_rgba(96,165,250,0.6)]"
                      : "bg-zinc-700"
                }`}
              />
            );
          })}
        </div>
      )}

      {cooldown === 0 && (
        <div className="grid grid-cols-3 gap-4 max-w-xs w-full mb-12">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
            <button
              key={num}
              onClick={() => handleKeyPress(num)}
              className="w-16 h-16 mx-auto rounded-full bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-600 transition-colors flex items-center justify-center text-2xl font-medium border border-zinc-700/50"
              id={`pin-btn-${num}`}
            >
              {num}
            </button>
          ))}
          <button
            onClick={() => setPin("")}
            className="w-16 h-16 mx-auto flex items-center justify-center text-sm font-semibold text-zinc-400 hover:text-white"
            id="pin-btn-clear"
          >
            {t("Clear", "Clear")}
          </button>
          <button
            onClick={() => handleKeyPress("0")}
            className="w-16 h-16 mx-auto rounded-full bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-600 transition-colors flex items-center justify-center text-2xl font-medium border border-zinc-700/50"
            id="pin-btn-0"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="w-16 h-16 mx-auto flex items-center justify-center text-zinc-400 hover:text-white"
            id="pin-btn-del"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      )}

      {attempts > 0 && cooldown === 0 && (
        <p className="text-sm text-zinc-500 mt-2">
          {t("{{count}} attempts remaining before temporary lockout.", {
            count: 5 - attempts,
            defaultValue: `${5 - attempts} attempts remaining before temporary lockout.`,
          })}
        </p>
      )}

      <div className="mt-auto text-center text-sm text-zinc-600 flex items-center justify-center gap-1.5">
        <span className="flex items-center">
          <span className="font-sans font-medium">Forget</span>
          <motion.span
            animate={{ opacity: [1, 0.4, 1], scale: [1, 1.1, 1] }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="text-purple-400 font-display lowercase ml-0.5"
          >
            me
          </motion.span>
        </span>
        <span>🛡️ • {t("Privacy First Local Mode", "Приватный локальный режим")}</span>
      </div>
    </div>
  );
}
