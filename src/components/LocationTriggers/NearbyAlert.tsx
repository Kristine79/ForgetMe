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
      className="p-4 bg-bg-card border-l-4 animate-scale-in shadow-2xl rounded-2xl mb-3 border border-white/5"
      style={{ borderLeftColor: ALERT_COLORS[alert.distance] }}
    >
      <div className="flex items-start gap-4">
        <div className="text-4xl filter drop-shadow-md">{getAlertEmoji(alert.distance)}</div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-bold text-lg text-text-main tracking-tight">
              {alert.zone.name}
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-bg-inner text-text-main/40 border border-white/5 font-bold uppercase tracking-widest">
              {ZONE_TYPE_ICONS[alert.zone.type]} {distanceInMeters}
            </span>
          </div>

          <p className="text-sm text-text-main/60 mb-3 leading-relaxed">
            {messages[alert.distance]}
          </p>

          {alert.zone.safeAlternative && (
            <p className="text-sm text-brand mb-4 flex items-center gap-2 bg-brand/5 p-2 rounded-xl border border-brand/10">
              <Shield strokeWidth={1.5} className="w-4 h-4" />
              <span className="font-medium">{alert.zone.safeAlternative}</span>
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button className="flex items-center px-4 py-2 border border-white/5 bg-bg-inner/50 rounded-xl text-xs font-bold uppercase tracking-widest text-text-main/60 hover:text-text-main hover:bg-bg-inner transition-colors cursor-pointer">
              <Brain strokeWidth={1.5} className="w-3.5 h-3.5 mr-2 text-brand" />
              {t("Breathe", "Дыхание")}
            </button>
            <button className="flex items-center px-4 py-2 border border-white/5 bg-bg-inner/50 rounded-xl text-xs font-bold uppercase tracking-widest text-text-main/60 hover:text-text-main hover:bg-bg-inner transition-colors cursor-pointer">
              <MapPin strokeWidth={1.5} className="w-3.5 h-3.5 mr-2 text-brand" />
              {t("Avoid", "Обойти")}
            </button>
            <button
              onClick={onDismiss}
              className="flex items-center px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest text-text-main/40 hover:text-text-main transition-colors ml-auto cursor-pointer"
            >
              <X strokeWidth={1.5} className="w-3.5 h-3.5 mr-1" />
              {t("Ok", "Ок")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
