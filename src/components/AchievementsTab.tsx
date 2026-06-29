import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Trophy, Star, Medal, Target, Calendar, ShieldCheck, Flame } from "lucide-react";
import { db, subscribe } from "../utils/db";
import { ACHIEVEMENTS } from "../utils/gamification";
import { Achievement, GamificationState } from "../types";
import { firebaseService } from "../services/firebaseService";
import { auth } from "../lib/firebase";

export const AchievementsTab: React.FC = () => {
  const [state, setState] = useState<GamificationState>(db.getGamificationState());
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  useEffect(() => {
    const unsubLocal = subscribe("gamification", () => {
      setState(db.getGamificationState());
    });
    
    const unsubLeaderboard = firebaseService.subscribeToLeaderboard((data) => {
      setLeaderboard(data);
    });

    return () => {
      unsubLocal();
      unsubLeaderboard();
    };
  }, []);

  return (
    <div className="space-y-6 pb-24">
      {/* Stats Summary Card */}
      <div className="bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-6 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-3xl -mr-16 -mt-16 rounded-full" />
        
        <div className="relative z-10 flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-display text-white leading-[1.35]">Ваш прогресс</h2>
            <p className="text-zinc-400 text-sm font-sans mt-1">Каждый шаг приближает к покою</p>
          </div>
          <div className="bg-purple-500/20 p-3 rounded-2xl border border-purple-500/20">
            <Trophy className="w-8 h-8 text-purple-400" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative z-10">
          {[
            { icon: Calendar, label: "Стрик", value: `${state.currentStreak} дн.`, color: "text-orange-400" },
            { icon: Star, label: "Записи", value: state.totalJournalEntries, color: "text-amber-400" },
            { icon: ShieldCheck, label: "Срывы", value: state.totalUrgeIntercepts, color: "text-green-400" },
            { icon: Medal, label: "Ачивки", value: state.unlockedAchievements.length, color: "text-purple-400" },
          ].map((stat, i) => (
            <div key={i} className="bg-black/20 rounded-2xl p-4 border border-white/5">
              <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
              <div className="text-xl font-bold">{stat.value}</div>
              <div className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Leaderboard Section */}
      <div className="bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-6 text-white">
        <div className="flex items-center gap-2 mb-6">
          <Target className="w-5 h-5 text-purple-400" />
          <h3 className="text-xl font-display text-white leading-[1.35]">Лидеры сообщества</h3>
        </div>
        
        <div className="space-y-3">
          {leaderboard.length > 0 ? (
            leaderboard.map((user, idx) => {
              const isMe = user.id === auth.currentUser?.uid;
              return (
                <div 
                  key={user.id} 
                  className={`flex items-center justify-between p-3 rounded-2xl border ${
                    isMe ? "bg-purple-500/10 border-purple-500/30" : "bg-black/20 border-white/5"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                      idx === 0 ? "bg-amber-400 text-amber-900" : idx === 1 ? "bg-zinc-300 text-zinc-900" : idx === 2 ? "bg-orange-400 text-orange-900" : "bg-zinc-800 text-zinc-400"
                    }`}>
                      {idx + 1}
                    </div>
                    <span className="font-semibold">{user.displayName || "Аноним"}</span>
                    {isMe && <span className="text-[10px] bg-purple-500/20 text-purple-400 px-1.5 py-0.5 rounded-md font-bold uppercase">Вы</span>}
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-purple-400">{user.score || 0}</span>
                    <span className="text-[10px] text-zinc-500 uppercase font-bold">🌱</span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8 text-zinc-500 text-sm">
              Загрузка таблицы лидеров...
            </div>
          )}
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-6 text-white">
        <div className="flex items-center gap-2 mb-6">
          <Medal className="w-5 h-5 text-purple-400" />
          <h3 className="text-xl font-display text-white leading-[1.35]">Все достижения</h3>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-y-8 gap-x-4">
          {ACHIEVEMENTS.map((achievement) => {
            const isUnlocked = state.unlockedAchievements.includes(achievement.id);
            return (
              <div key={achievement.id} className="flex flex-col items-center text-center">
                <div className="relative group">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-2 transition-all duration-500 ${
                    isUnlocked 
                      ? "bg-purple-500/20 border-2 border-purple-500/50 grayscale-0 opacity-100" 
                      : "bg-zinc-800/50 border-2 border-dashed border-zinc-700 grayscale opacity-40"
                  }`}>
                    {achievement.icon}
                  </div>
                  
                  {isUnlocked && (
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -bottom-1 -right-1 bg-amber-400 rounded-full p-1 border-2 border-[#1a1a1a]"
                    >
                      <Star className="w-3 h-3 text-amber-900 fill-amber-900" />
                    </motion.div>
                  )}
                </div>
                
                <h4 className={`text-[11px] font-bold mt-1 leading-tight ${isUnlocked ? "text-zinc-100" : "text-zinc-500"}`}>
                  {achievement.title}
                </h4>
                
                <div className="flex gap-0.5 mt-1">
                  {[1, 2, 3].map((star) => (
                    <Star 
                      key={star} 
                      className={`w-2.5 h-2.5 ${isUnlocked ? "text-amber-400 fill-amber-400" : "text-zinc-700"}`} 
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
