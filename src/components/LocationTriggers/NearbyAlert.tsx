import React from "react";
import { AlertTriangle, MapPin, X, Shield, Brain } from "lucide-react";
import { formatDistance, getAlertEmoji } from "../../utils/geoFence";
import { ALERT_COLORS, ZONE_TYPE_ICONS } from "../../types/location";
import type { LocationAlert } from "../../types/location";
import { useTranslation } from "react-i18next";

interface NearbyAlertProps {
  alert: LocationAlert;
  onDismiss: () => void;
}

export const NearbyAlert: React.FC<NearbyAlertProps> = ({
  alert,
  onDismiss,
}) => {
  const { t } = useTranslation();
  const distanceInMeters = formatDistance(
    alert.distance === "close" ? 30 : alert.distance === "nearby" ? 150 : 400,
  );

  const messages = {
    close: t(
      "You are right next to a trigger location. Take a deep breath.",
      "Ты совсем рядом с триггерным местом. Сделай глубокий вдох.",
    ),
    nearby: t(
      "You are approaching a memory zone. Be mindful.",
      "Ты приближаешься к зоне воспоминаний. Будь внимателен к себе.",
    ),
    approaching: t(
      "There is a trigger location ahead. You have time to prepare.",
      "Впереди место, связанное с прошлым. У тебя есть время подготовиться.",
    ),
  };

  return (
    <div
      className="p-4 bg-white dark:bg-zinc-900 border-l-4 animate-scale-in shadow-lg rounded-2xl mb-3 border border-zinc-200 dark:border-zinc-800"
      style={{ borderLeftColor: ALERT_COLORS[alert.distance] }}
    >
      <div className="flex items-start gap-3">
        <div className="text-3xl">{getAlertEmoji(alert.distance)}</div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-base text-zinc-200">
              {alert.zone.name}
            </span>
            <span className="text-sm px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
              {ZONE_TYPE_ICONS[alert.zone.type]} {distanceInMeters}
            </span>
          </div>

          <p className="text-base text-zinc-600 dark:text-zinc-400 mb-2">
            {messages[alert.distance]}
          </p>

          {alert.zone.safeAlternative && (
            <p className="text-sm text-purple-600 dark:text-purple-400 mb-2 flex items-center gap-1">
              <Shield strokeWidth={1.5} className="w-3 h-3" />
              {alert.zone.safeAlternative}
            </p>
          )}

          <div className="flex flex-wrap gap-2 mt-2">
            <button className="flex items-center px-3 py-1.5 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm font-medium text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors">
              <Brain strokeWidth={1.5} className="w-3 h-3 mr-1" />
              {t("Breathe", "Дыхание")}
            </button>
            <button className="flex items-center px-3 py-1.5 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm font-medium text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors">
              <MapPin strokeWidth={1.5} className="w-3 h-3 mr-1" />
              {t("Avoid", "Обойти")}
            </button>
            <button
              onClick={onDismiss}
              className="flex items-center px-3 py-1.5 rounded-xl text-sm font-medium text-zinc-500 hover:text-zinc-700 hover:bg-zinc-50 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 transition-colors"
            >
              <X strokeWidth={1.5} className="w-3 h-3 mr-1" />
              {t("Ok", "Ок")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
