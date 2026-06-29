import React, { useState } from "react";
import type { GeoCoordinate, TriggerZoneType } from "../../types/location";
import { useTranslation } from "react-i18next";
import { ZONE_TYPE_LABELS, ZONE_TYPE_ICONS } from "../../types/location";
import { X, MapPin } from "lucide-react";

interface AddTriggerZoneProps {
  currentLocation: GeoCoordinate;
  onSave: (data: {
    name: string;
    type: TriggerZoneType;
    center: GeoCoordinate;
    radius: number;
    safeAlternative?: string;
  }) => void;
  onClose: () => void;
}

export const AddTriggerZone: React.FC<AddTriggerZoneProps> = ({
  currentLocation,
  onSave,
  onClose,
}) => {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [type, setType] = useState<TriggerZoneType>("custom");
  const [radius, setRadius] = useState(100);
  const [safeAlternative, setSafeAlternative] = useState("");

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      type,
      center: currentLocation, // Using current location for now
      radius,
      safeAlternative: safeAlternative.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 bg-zinc-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl w-full max-w-md border border-zinc-200 dark:border-zinc-800 shadow-xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
        >
          <X strokeWidth={1.5} className="w-5 h-5" />
        </button>

        <h3 className="text-2xl font-display mb-4 text-zinc-100 leading-[1.35]">
          {t("Add Trigger Zone", "Добавить триггерную зону")}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-zinc-500 block mb-1">
              {t("Name", "Название")}
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("e.g., Cafe on Arbat", "Например, Кафе на Арбате")}
              className="w-full p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-zinc-500 block mb-2">
              {t("Zone Type", "Тип зоны")}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                Object.entries(ZONE_TYPE_LABELS) as [TriggerZoneType, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setType(key)}
                  className={`p-2 text-base rounded-xl border transition-colors flex items-center justify-center gap-2 ${
                    type === key
                      ? "border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
                      : "border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  }`}
                >
                  <span>{ZONE_TYPE_ICONS[key]}</span>
                  <span>{t(label, label)}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-zinc-500 block mb-1">
              {t("Radius (meters)", "Радиус (в метрах)")}: {radius}
            </label>
            <input
              type="range"
              min="50"
              max="500"
              step="10"
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-zinc-500 block mb-1">
              {t(
                "Safe Alternative Action",
                "Альтернативное действие (безопасное)",
              )}
            </label>
            <input
              value={safeAlternative}
              onChange={(e) => setSafeAlternative(e.target.value)}
              placeholder={t(
                "e.g., Call a friend",
                "Например, Позвонить другу",
              )}
              className="w-full p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-xl flex items-start gap-2 border border-purple-100 dark:border-purple-800/50 mt-2">
            <MapPin strokeWidth={1.5} className="w-4 h-4 text-purple-400 dark:text-purple-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-purple-700 dark:text-purple-300">
              {t(
                "Zone will be created at your current location.",
                "Зона будет создана в вашем текущем местоположении.",
              )}
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="w-full py-3 bg-purple-500 text-white rounded-2xl font-medium mt-4 disabled:opacity-50"
          >
            {t("Save Zone", "Сохранить зону")}
          </button>
        </div>
      </div>
    </div>
  );
};
