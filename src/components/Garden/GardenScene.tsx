import React, { useEffect, useState } from "react";
import { PLANT_SPECIES_INFO } from "../../data/gardenPlants";
import type { GardenPlant, GardenMilestone } from "../../types/garden";
import { useTranslation } from "react-i18next";

interface GardenSceneProps {
  plants: GardenPlant[];
  milestone?: GardenMilestone;
}

// SVG-компонент для одного растения
const PlantSVG: React.FC<{ plant: GardenPlant }> = ({ plant }) => {
  const { t } = useTranslation();
  const speciesInfo = PLANT_SPECIES_INFO[plant.species];
  const stageInfo = speciesInfo.growthStages[plant.stage];

  return (
    <div
      className="absolute transition-all duration-1000 ease-in-out"
      style={{
        left: `${plant.position.x}%`,
        top: `${plant.position.y}%`,
        transform: `scale(${plant.stage === "seed" ? 0.5 : plant.stage === "flourishing" ? 1.3 : 1})`,
        opacity: plant.stage === "wilted" ? 0.6 : 1,
      }}
    >
      {/* Эмодзи растения */}
      <div className="text-4xl filter drop-shadow-lg text-center">
        {stageInfo.emoji}
      </div>

      {/* Название и стадия */}
      <div className="text-center mt-1">
        <span className="text-sm bg-white/80 dark:bg-zinc-800/80 rounded-full px-2 py-0.5 backdrop-blur-sm whitespace-nowrap shadow-sm">
          {t(speciesInfo.nameRu, speciesInfo.nameRu)}
        </span>
      </div>

      {/* Эффект увядания */}
      {plant.stage === "wilted" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-3xl animate-pulse">💧</div>
        </div>
      )}

      {/* Эффект свежего роста */}
      {plant.daysWithoutRelapse === 1 && plant.stage !== "wilted" && (
        <div className="absolute -top-2 -right-2">
          <span className="text-xl animate-bounce">✨</span>
        </div>
      )}
    </div>
  );
};

// Компонент для частиц-поздравлений
const CelebrationParticles: React.FC<{ type: string }> = ({ type }) => {
  const emojiMap: Record<string, string[]> = {
    petals: ["🌸", "💮", "🏵️", "🌺"],
    fireflies: ["✨", "💫", "⭐", "🌟"],
    rainbow: ["🌈", "🎨", "💖", "💫"],
    stars: ["⭐", "🌟", "💫", "✨"],
  };

  const particles = emojiMap[type] || emojiMap.fireflies;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className="absolute animate-fall"
          style={{
            left: `${Math.random() * 100}%`,
            top: `-20%`,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${2 + Math.random() * 3}s`,
            fontSize: `${1 + Math.random() * 1.5}rem`,
          }}
        >
          {particles[Math.floor(Math.random() * particles.length)]}
        </div>
      ))}
    </div>
  );
};

export const GardenScene: React.FC<GardenSceneProps> = ({
  plants,
  milestone,
}) => {
  const { t } = useTranslation();
  const [showMilestone, setShowMilestone] = useState(false);

  useEffect(() => {
    if (milestone) {
      setShowMilestone(true);
      const timer = setTimeout(() => setShowMilestone(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [milestone]);

  return (
    <div className="relative w-full aspect-[4/3] bg-purple-500/10   dark: dark: rounded-2xl overflow-hidden border border-purple-200 dark:border-purple-800 shadow-inner">
      {/* Земля */}
      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-purple-500/10 /40 to-transparent dark:/30" />

      {/* Трава */}
      <div className="absolute bottom-0 left-0 right-0 flex justify-around">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="text-purple-600 dark:text-purple-400 text-xl"
            style={{
              transform: `rotate(${-10 + Math.random() * 20}deg)`,
              opacity: 0.6 + Math.random() * 0.4,
            }}
          >
            🌿
          </div>
        ))}
      </div>

      {/* Растения */}
      {plants.map((plant) => (
        <PlantSVG key={plant.id} plant={plant} />
      ))}

      {/* Небо с облаками */}
      <div className="absolute top-4 left-8 text-3xl opacity-40 animate-float text-white">
        ☁️
      </div>
      <div className="absolute top-12 right-12 text-4xl opacity-30 animate-float-delayed text-white">
        ☁️
      </div>

      {/* Частицы при milestone */}
      {showMilestone && milestone && (
        <CelebrationParticles type={milestone.celebration} />
      )}

      {/* Сообщение о milestone */}
      {showMilestone && milestone && (
        <div className="absolute top-4 left-1/2 -tranzinc-x-1/2 bg-white/90 dark:bg-zinc-800/90 backdrop-blur rounded-2xl px-4 py-2 shadow-lg text-center animate-scale-in z-20 border border-purple-500/30">
          <div className="text-xl font-semibold text-purple-600 dark:text-purple-400">
            {t(milestone.title, milestone.title)}
          </div>
          <div className="text-base text-zinc-600 dark:text-zinc-400">
            {t(milestone.message, milestone.message)}
          </div>
        </div>
      )}

      {/* Пустой сад */}
      {plants.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 z-10">
          <div className="text-6xl mb-3">🌱</div>
          <h3 className="text-xl font-medium text-zinc-600 dark:text-zinc-400">
            {t("Your garden is currently empty", "Твой сад пока пуст")}
          </h3>
          <p className="text-base text-zinc-500 dark:text-zinc-400 mt-1">
            {t(
              "Overcome your first urge or write a journal entry to plant your first seed.",
              "Предотврати первый срыв или напиши запись в дневнике, чтобы посадить первое семя.",
            )}
          </p>
        </div>
      )}
    </div>
  );
};
