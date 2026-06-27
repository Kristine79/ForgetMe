import React from 'react';
import type { TriggerZone, GeoCoordinate } from '../../types/location';
import { useTranslation } from 'react-i18next';

interface LocationMapProps {
  zones: TriggerZone[];
  currentLocation: GeoCoordinate | null;
  suggestions: GeoCoordinate[];
}

export const LocationMap: React.FC<LocationMapProps> = ({ zones, currentLocation, suggestions }) => {
  const { t } = useTranslation();
  return (
    <div className="bg-slate-100 dark:bg-slate-800/50 rounded-xl p-6 text-center border border-slate-200 dark:border-slate-800">
      <div className="text-4xl mb-3">🗺️</div>
      <h3 className="font-medium text-slate-800 dark:text-slate-200 mb-1">{t("Map visualization", "Визуализация карты")}</h3>
      <p className="text-sm text-slate-500">{t("This feature requires a map provider integration.", "Эта функция требует интеграции с картографическим сервисом.")}</p>
      
      <div className="mt-4 text-xs text-slate-400 flex flex-wrap justify-center gap-3">
        <span>📍 {t("Zones:", "Зон:")} {zones.length}</span>
        <span>🧍 {t("Current location:", "Текущая позиция:")} {currentLocation ? t("Found", "Найдена") : t("Unknown", "Неизвестна")}</span>
      </div>
    </div>
  );
};
