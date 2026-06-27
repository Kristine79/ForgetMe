import React from 'react';
import { AlertTriangle, MapPin, X, Shield, Brain } from 'lucide-react';
import { formatDistance, getAlertEmoji } from '../../utils/geoFence';
import { ALERT_COLORS, ZONE_TYPE_ICONS } from '../../types/location';
import type { LocationAlert } from '../../types/location';
import { useTranslation } from 'react-i18next';

interface NearbyAlertProps {
  alert: LocationAlert;
  onDismiss: () => void;
}

export const NearbyAlert: React.FC<NearbyAlertProps> = ({ alert, onDismiss }) => {
  const { t } = useTranslation();
  const distanceInMeters = formatDistance(
    alert.distance === 'close' ? 30 : alert.distance === 'nearby' ? 150 : 400
  );

  const messages = {
    close: t("You are right next to a trigger location. Take a deep breath.", "Ты совсем рядом с триггерным местом. Сделай глубокий вдох."),
    nearby: t("You are approaching a memory zone. Be mindful.", "Ты приближаешься к зоне воспоминаний. Будь внимателен к себе."),
    approaching: t("There is a trigger location ahead. You have time to prepare.", "Впереди место, связанное с прошлым. У тебя есть время подготовиться."),
  };

  return (
    <div 
      className="p-4 bg-white dark:bg-slate-900 border-l-4 animate-scale-in shadow-lg rounded-xl mb-3 border border-slate-200 dark:border-slate-800"
      style={{ borderLeftColor: ALERT_COLORS[alert.distance] }}
    >
      <div className="flex items-start gap-3">
        <div className="text-2xl">
          {getAlertEmoji(alert.distance)}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-sm text-slate-800 dark:text-slate-200">
              {alert.zone.name}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {ZONE_TYPE_ICONS[alert.zone.type]} {distanceInMeters}
            </span>
          </div>
          
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">
            {messages[alert.distance]}
          </p>
          
          {alert.zone.safeAlternative && (
            <p className="text-xs text-green-600 dark:text-green-400 mb-2 flex items-center gap-1">
              <Shield className="w-3 h-3" />
              {alert.zone.safeAlternative}
            </p>
          )}
          
          <div className="flex flex-wrap gap-2 mt-2">
            <button className="flex items-center px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors">
              <Brain className="w-3 h-3 mr-1" />
              {t("Breathe", "Дыхание")}
            </button>
            <button className="flex items-center px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors">
              <MapPin className="w-3 h-3 mr-1" />
              {t("Avoid", "Обойти")}
            </button>
            <button onClick={onDismiss} className="flex items-center px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors">
              <X className="w-3 h-3 mr-1" />
              {t("Ok", "Ок")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
