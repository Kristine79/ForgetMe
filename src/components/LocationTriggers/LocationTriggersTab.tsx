import React, { useState, useEffect } from "react";
import {
  MapPin,
  Plus,
  Navigation,
  BarChart3,
  Settings,
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Trash2,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { useGeolocation } from "../../hooks/useGeolocation";
import { locationService } from "../../services/locationService";
import { LocationMap } from "./LocationMap";
import { NearbyAlert } from "./NearbyAlert";
import { AddTriggerZone } from "./AddTriggerZone";
import { LocationHistory } from "./LocationHistory";
import { ZoneSettings } from "./ZoneSettings";
import { ZONE_TYPE_ICONS, ZONE_TYPE_LABELS } from "../../types/location";
import type {
  TriggerZone,
  LocationAlert,
  LocationStats,
  GeoCoordinate,
} from "../../types/location";
import { subscribe } from "../../utils/db";
import { useTranslation } from "react-i18next";

export const LocationTriggersTab: React.FC = () => {
  const { t } = useTranslation();
  const [showAddZone, setShowAddZone] = useState(false);
  const [editingZone, setEditingZone] = useState<TriggerZone | null>(null);
  const [activeTab, setActiveTab] = useState("zones");
  const [nearbyAlerts, setNearbyAlerts] = useState<LocationAlert[]>([]);

  const {
    location,
    isWatching,
    permissionState,
    startWatching,
    stopWatching,
    requestPermission,
  } = useGeolocation({
    enableHighAccuracy: true,
    updateInterval: 30000,
  });

  const [zones, setZones] = useState<TriggerZone[]>([]);
  const [stats, setStats] = useState<LocationStats | null>(null);
  const [suggestions, setSuggestions] = useState<GeoCoordinate[]>([]);

  const loadData = async () => {
    setZones(await locationService.getAllZones());
    setStats(await locationService.getStats());
    setSuggestions(await locationService.suggestZones());
  };

  useEffect(() => {
    loadData();
    const unsubZones = subscribe("triggerZones", loadData);
    const unsubRecords = subscribe("locationRecords", loadData);
    return () => {
      unsubZones();
      unsubRecords();
    };
  }, []);

  useEffect(() => {
    if (location && zones) {
      locationService.checkNearbyZones(location).then((alerts) => {
        if (alerts.length > 0) {
          setNearbyAlerts((prev) => [...prev, ...alerts]);
        }
      });
    }
  }, [location, zones]);

  useEffect(() => {
    if (location) {
      locationService.recordLocation(location);
    }
  }, [location]);

  const handleToggleTracking = async () => {
    if (isWatching) {
      stopWatching();
    } else {
      const permitted =
        permissionState === "granted" || (await requestPermission());
      if (permitted) startWatching();
    }
  };

  const handleDismissAlert = (alertId: string) => {
    setNearbyAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, isDismissed: true } : a)),
    );
  };

  const handleDeleteZone = async (zoneId: string) => {
    await locationService.deleteZone(zoneId);
  };

  const handleToggleZone = async (zoneId: string, isActive: boolean) => {
    await locationService.updateZone(zoneId, { isActive });
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl md:text-4xl font-display text-zinc-200 leading-[1.35]">
            📍 {t("Location Triggers", "Локации-триггеры")}
          </h2>
          <p className="text-base text-zinc-500 dark:text-zinc-400">
            {t(
              "Places associated with the urge to check their profile",
              "Места, связанные с желанием проверить профиль",
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleToggleTracking}
            className={`flex items-center px-3 py-1.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-colors ${
              isWatching
                ? "bg-purple-500 hover:bg-purple-600 text-white"
                : "border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800"
            }`}
          >
            <Navigation
              className={`w-4 h-4 mr-1 ${isWatching ? "animate-pulse" : ""}`}
            />
            {isWatching
              ? t("Tracking", "Отслеживается")
              : t("Track", "Отслеживать")}
          </button>
        </div>
      </div>

      {permissionState === "denied" && (
        <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-2xl flex items-center gap-2">
          <AlertTriangle strokeWidth={1.5} className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-base text-red-700 dark:text-red-300">
            {t(
              "Geolocation access is disabled. Please enable it in browser settings.",
              "Доступ к геолокации отключён. Включите в настройках браузера.",
            )}
          </p>
        </div>
      )}

      {nearbyAlerts
        .filter((a) => !a.isDismissed)
        .map((alert) => (
          <NearbyAlert
            key={alert.id}
            alert={alert}
            onDismiss={() => handleDismissAlert(alert.id)}
          />
        ))}

      <LocationMap
        zones={zones || []}
        currentLocation={location}
        suggestions={suggestions || []}
      />

      <div className="flex border-b border-zinc-200 dark:border-zinc-800 mt-6">
        {[
          { id: "zones", icon: MapPin, label: t("Zones", "Зоны") },
          { id: "stats", icon: BarChart3, label: t("Stats", "Статистика") },
          { id: "history", icon: Navigation, label: t("History", "История") },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-bold uppercase tracking-wider border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-purple-500 text-purple-600 dark:text-purple-400"
                : "border-transparent text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {activeTab === "zones" && (
          <div className="space-y-3">
            <button
              onClick={() => setShowAddZone(true)}
              className="w-full py-3 flex items-center justify-center border-dashed border-2 rounded-2xl text-zinc-600 dark:text-zinc-400 border-zinc-300 dark:border-zinc-700 hover:border-purple-400 dark:hover:border-purple-500 transition-colors"
            >
              <Plus strokeWidth={1.5} className="w-4 h-4 mr-2" />
              {t("Add Trigger Zone", "Добавить триггерную зону")}
            </button>

            {zones?.map((zone) => (
              <div
                key={zone.id}
                className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="text-3xl mt-1">
                      {ZONE_TYPE_ICONS[zone.type]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-display text-zinc-100 leading-[1.35]">
                          {zone.name}
                        </h3>
                        <span className="text-sm px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                          {t(
                            ZONE_TYPE_LABELS[zone.type],
                            ZONE_TYPE_LABELS[zone.type],
                          )}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-zinc-500">
                        <span>
                          {t("Radius:", "Радиус:")} {zone.radius}м
                        </span>
                        <span>
                          {t("Triggers:", "Срабатываний:")}{" "}
                          {zone.triggeredCount}
                        </span>
                      </div>
                      {zone.safeAlternative && (
                        <p className="text-sm text-purple-600 dark:text-purple-400 mt-2 bg-purple-50 dark:bg-purple-950/30 p-2 rounded-md inline-flex items-center gap-1">
                          💡 {t("Alternative:", "Альтернатива:")}{" "}
                          {zone.safeAlternative}
                        </p>
                      )}
                      {zone.triggeredCount > 0 && (
                        <div className="mt-3 flex items-center gap-1 bg-zinc-50 dark:bg-zinc-800/50 w-fit px-2 py-1 rounded-md border border-zinc-100 dark:border-zinc-800">
                          {zone.urgeSuccessRate >= 50 ? (
                            <TrendingUp className="w-3 h-3 text-purple-500" />
                          ) : (
                            <TrendingDown className="w-3 h-3 text-red-500" />
                          )}
                          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-400">
                            {t("Success:", "Успех:")}{" "}
                            {Math.round(zone.urgeSuccessRate)}%
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 ml-2">
                    <button
                      onClick={() => handleToggleZone(zone.id, !zone.isActive)}
                      className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                      title={
                        zone.isActive
                          ? t("Deactivate", "Деактивировать")
                          : t("Activate", "Активировать")
                      }
                    >
                      {zone.isActive ? (
                        <Eye strokeWidth={1.5} className="w-4 h-4 text-purple-500" />
                      ) : (
                        <EyeOff strokeWidth={1.5} className="w-4 h-4 text-zinc-400" />
                      )}
                    </button>
                    <button
                      onClick={() => setEditingZone(zone)}
                      className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                      <Settings strokeWidth={1.5} className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
                    </button>
                    <button
                      onClick={() => handleDeleteZone(zone.id)}
                      className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                    >
                      <Trash2 strokeWidth={1.5} className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {zones?.length === 0 && (
              <div className="text-center py-10 bg-[#1a1a1a] border border-dashed border-zinc-800 shadow-inner rounded-2xl">
                <div className="text-4xl mb-3">🗺️</div>
                <p className="text-zinc-700 dark:text-zinc-400 font-medium">
                  {t(
                    "You don't have any trigger zones yet",
                    "У тебя пока нет триггерных зон",
                  )}
                </p>
                <p className="text-base text-zinc-500 mt-1">
                  {t(
                    "Add places that make you want to check their profile",
                    "Добавь места, которые вызывают желание проверить профиль",
                  )}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "stats" && stats && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
              <h3 className="font-semibold text-zinc-100 mb-4">
                {t("Overall Statistics", "Общая статистика")}
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800/50 rounded-2xl">
                  <div className="text-4xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                    {stats.totalUrges}
                  </div>
                  <div className="text-sm font-medium text-purple-800 dark:text-purple-300 uppercase tracking-wide">
                    {t("Total Urges", "Всего тяг")}
                  </div>
                </div>
                <div className="p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800/50 rounded-2xl">
                  <div className="text-4xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                    {stats.trackingDays}
                  </div>
                  <div className="text-sm font-medium text-purple-800 dark:text-purple-300 uppercase tracking-wide">
                    {t("Days Tracked", "Дней отслеживания")}
                  </div>
                </div>
              </div>
            </div>

            {stats.mostDangerousZone && (
              <div className="p-5 bg-white dark:bg-zinc-900 border border-red-200 dark:border-red-800 rounded-2xl shadow-sm">
                <h3 className="font-medium text-red-600 dark:text-red-400 mb-3 flex items-center gap-2">
                  <AlertTriangle strokeWidth={1.5} className="w-5 h-5" />
                  {t("Most Dangerous Zone", "Самая опасная зона")}
                </h3>
                <p className="font-semibold text-xl text-zinc-200">
                  {stats.mostDangerousZone.name}
                </p>
                <p className="text-base text-zinc-500 mt-1">
                  {stats.mostDangerousZone.triggeredCount}{" "}
                  {t("triggers", "срабатываний")}
                </p>
              </div>
            )}

            {stats.safestZone && stats.safestZone.urgeSuccessRate > 0 && (
              <div className="p-5 bg-white dark:bg-zinc-900 border border-purple-200 dark:border-purple-800 rounded-2xl shadow-sm">
                <h3 className="font-medium text-purple-600 dark:text-purple-400 mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  {t("Safest Zone", "Самая безопасная зона")}
                </h3>
                <p className="font-semibold text-xl text-zinc-200">
                  {stats.safestZone.name}
                </p>
                <p className="text-base text-zinc-500 mt-1">
                  {Math.round(stats.safestZone.urgeSuccessRate)}%{" "}
                  {t("success rate", "успеха")}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "history" && <LocationHistory />}
      </div>

      {showAddZone && location && (
        <AddTriggerZone
          currentLocation={location}
          onSave={async (data) => {
            await locationService.createZone(data);
            setShowAddZone(false);
          }}
          onClose={() => setShowAddZone(false)}
        />
      )}

      {editingZone && (
        <ZoneSettings
          zone={editingZone}
          onSave={async (updates) => {
            await locationService.updateZone(editingZone.id, updates);
            setEditingZone(null);
          }}
          onClose={() => setEditingZone(null)}
        />
      )}
    </div>
  );
};
