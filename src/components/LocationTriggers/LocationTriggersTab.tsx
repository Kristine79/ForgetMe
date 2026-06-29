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
          <h2 className="text-3xl md:text-4xl font-display text-text-main leading-[1.35]">
            📍 {t("Location Triggers", "Локации-триггеры")}
          </h2>
          <p className="text-base text-text-main/50">
            {t(
              "Places associated with the risk of lapse",
              "Места, связанные с риском срыва",
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleToggleTracking}
            className={`flex items-center px-3 py-1.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              isWatching
                ? "bg-brand hover:bg-brand-dark text-white"
                : "border border-white/5 bg-bg-card text-text-main/40 hover:bg-bg-inner"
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
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-2">
          <AlertTriangle strokeWidth={1.5} className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-base text-red-400">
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

      <div className="flex border-b border-white/5 mt-6">
        {[
          { id: "zones", icon: MapPin, label: t("Zones", "Зоны") },
          { id: "stats", icon: BarChart3, label: t("Stats", "Статистика") },
          { id: "history", icon: Navigation, label: t("History", "История") },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? "border-brand text-brand"
                : "border-transparent text-text-main/40 hover:text-text-main"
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
              className="w-full py-3 flex items-center justify-center border-dashed border-2 rounded-2xl text-text-main/40 border-white/5 hover:border-brand hover:text-text-main transition-colors cursor-pointer"
            >
              <Plus strokeWidth={1.5} className="w-4 h-4 mr-2" />
              {t("Add Trigger Zone", "Добавить триггерную зону")}
            </button>

            {zones?.map((zone) => (
              <div
                key={zone.id}
                className="p-4 bg-bg-card border border-white/5 rounded-2xl"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="text-3xl mt-1">
                      {ZONE_TYPE_ICONS[zone.type]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-display text-text-main leading-[1.35]">
                          {zone.name}
                        </h3>
                        <span className="text-sm px-2 py-0.5 rounded-full bg-bg-inner text-text-main/40 border border-white/5">
                          {t(
                            ZONE_TYPE_LABELS[zone.type],
                            ZONE_TYPE_LABELS[zone.type],
                          )}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-text-main/30 font-bold uppercase tracking-wider">
                        <span>
                          {t("Radius:", "Радиус:")} {zone.radius}м
                        </span>
                        <span>
                          {t("Lapses:", "Срывов:")}{" "}
                          {zone.triggeredCount}
                        </span>
                      </div>
                      {zone.safeAlternative && (
                        <p className="text-sm text-brand mt-2 bg-brand/10 border border-brand/20 p-2 rounded-md inline-flex items-center gap-1">
                          💡 {t("Alternative:", "Альтернатива:")}{" "}
                          {zone.safeAlternative}
                        </p>
                      )}
                      {zone.triggeredCount > 0 && (
                        <div className="mt-3 flex items-center gap-1 bg-bg-inner w-fit px-2 py-1 rounded-md border border-white/5">
                          {zone.urgeSuccessRate >= 50 ? (
                            <TrendingUp className="w-3 h-3 text-brand" />
                          ) : (
                            <TrendingDown className="w-3 h-3 text-red-500" />
                          )}
                          <span className="text-sm font-medium text-text-main/40">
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
                      className="p-2 rounded-xl hover:bg-bg-inner transition-colors cursor-pointer"
                      title={
                        zone.isActive
                          ? t("Deactivate", "Деактивировать")
                          : t("Activate", "Активировать")
                      }
                    >
                      {zone.isActive ? (
                        <Eye strokeWidth={1.5} className="w-4 h-4 text-brand" />
                      ) : (
                        <EyeOff strokeWidth={1.5} className="w-4 h-4 text-text-main/40" />
                      )}
                    </button>
                    <button
                      onClick={() => setEditingZone(zone)}
                      className="p-2 rounded-xl hover:bg-bg-inner transition-colors cursor-pointer"
                    >
                      <Settings strokeWidth={1.5} className="w-4 h-4 text-text-main/40" />
                    </button>
                    <button
                      onClick={() => handleDeleteZone(zone.id)}
                      className="p-2 rounded-xl hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 strokeWidth={1.5} className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {zones?.length === 0 && (
              <div className="text-center py-10 bg-bg-card border border-dashed border-white/5 shadow-inner rounded-2xl">
                <div className="text-4xl mb-3">🗺️</div>
                <p className="text-text-main/60 font-medium">
                  {t(
                    "You don't have any trigger zones yet",
                    "У тебя пока нет триггерных зон",
                  )}
                </p>
                <p className="text-base text-text-main/30 mt-1">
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
            <div className="bg-bg-card border border-white/5 rounded-2xl p-5 shadow-sm">
              <h3 className="font-semibold text-text-main mb-4">
                {t("Overall Statistics", "Общая статистика")}
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-brand/10 border border-brand/20 rounded-2xl">
                  <div className="text-4xl font-bold text-brand mb-1">
                    {stats.totalUrges}
                  </div>
                  <div className="text-sm font-medium text-brand uppercase tracking-wide">
                    {t("Total Lapses", "Всего срывов")}
                  </div>
                </div>
                <div className="p-4 bg-brand/10 border border-brand/20 rounded-2xl">
                  <div className="text-4xl font-bold text-brand mb-1">
                    {stats.trackingDays}
                  </div>
                  <div className="text-sm font-medium text-brand uppercase tracking-wide">
                    {t("Days Tracked", "Дней отслеживания")}
                  </div>
                </div>
              </div>
            </div>

            {stats.mostDangerousZone && (
              <div className="p-5 bg-bg-card border border-red-500/20 rounded-2xl shadow-sm">
                <h3 className="font-medium text-red-500 mb-3 flex items-center gap-2 uppercase text-xs font-bold tracking-widest">
                  <AlertTriangle strokeWidth={1.5} className="w-5 h-5" />
                  {t("Most Dangerous Zone (Lapses)", "Самая опасная зона (срывы)")}
                </h3>
                <p className="font-semibold text-xl text-text-main">
                  {stats.mostDangerousZone.name}
                </p>
                <p className="text-base text-text-main/30 mt-1 uppercase font-bold text-xs tracking-wider">
                  {stats.mostDangerousZone.triggeredCount}{" "}
                  {t("lapses", "срывов")}
                </p>
              </div>
            )}

            {stats.safestZone && stats.safestZone.urgeSuccessRate > 0 && (
              <div className="p-5 bg-bg-card border border-brand/20 rounded-2xl shadow-sm">
                <h3 className="font-medium text-brand mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  {t("Safest Zone", "Самая безопасная зона")}
                </h3>
                <p className="font-semibold text-xl text-text-main">
                  {stats.safestZone.name}
                </p>
                <p className="text-base text-text-main/30 mt-1">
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

      {/* Privacy Disclaimer */}
      <div className="mt-8 p-4 bg-bg-inner/50 rounded-2xl border border-white/5 text-center">
        <p className="text-xs text-text-main/30 leading-relaxed max-w-md mx-auto">
          {t(
            "Your geolocation data is processed only locally on your device and is not sent to any servers. We do not track your real-time location outside of trigger zones.",
            "Данные о вашей геопозиции обрабатываются только локально на вашем устройстве и не отправляются на сервер. Мы не отслеживаем ваше местоположение в реальном времени за пределами триггерных зон.",
          )}
        </p>
      </div>
    </div>
  );
};
