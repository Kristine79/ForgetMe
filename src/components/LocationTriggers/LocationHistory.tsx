import React, { useMemo, useEffect, useState } from "react";
import { db, subscribe } from "../../utils/db";
import {
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  Navigation,
  TrendingUp,
  Calendar,
  Filter,
  ChevronDown,
} from "lucide-react";
import { locationService } from "../../services/locationService";
import { formatDistance, calculateDistance } from "../../utils/geoFence";
import type { LocationRecord, TriggerZone } from "../../types/location";

const Button = ({ children, variant, size, className, ...props }: any) => {
  const base =
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";
  const variants: any = {
    ghost:
      "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200",
    outline:
      "border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800",
    default:
      "bg-zinc-900 text-white hover:bg-zinc-900/90 dark:bg-zinc-50 dark:text-zinc-900",
  };
  const sizes: any = {
    sm: "h-9 px-3 text-sm",
    default: "h-10 px-4 py-2",
  };
  return (
    <button
      className={`${base} ${variants[variant || "default"]} ${sizes[size || "default"]} ${className || ""}`}
      {...props}
    >
      {children}
    </button>
  );
};

const Badge = ({ children, variant, className, ...props }: any) => {
  return (
    <div
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className || ""}`}
      {...props}
    >
      {children}
    </div>
  );
};

const UICard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={`rounded-2xl border border-zinc-200 bg-[#1a1a1a] shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border-none text-zinc-200 ${className || ""}`}
    {...props}
  />
));
UICard.displayName = "Card";

interface LocationHistoryProps {
  limit?: number;
}

export const LocationHistory: React.FC<LocationHistoryProps> = ({
  limit = 20,
}) => {
  const [showAll, setShowAll] = React.useState(false);
  const [filterUrges, setFilterUrges] = React.useState<
    "all" | "urges" | "safe"
  >("all");

  const [records, setRecords] = useState<LocationRecord[]>([]);
  const [zones, setZones] = useState<TriggerZone[]>([]);

  useEffect(() => {
    const updateRecords = () => {
      const allRecords = db.getLocationRecords() as LocationRecord[];
      setRecords(allRecords.sort((a, b) => b.timestamp - a.timestamp));
    };
    const updateZones = () => setZones(db.getTriggerZones() as TriggerZone[]);

    updateRecords();
    updateZones();

    const unsubRecords = subscribe("locationRecords", updateRecords);
    const unsubZones = subscribe("triggerZones", updateZones);

    return () => {
      unsubRecords();
      unsubZones();
    };
  }, []);

  const filteredRecords = useMemo(() => {
    if (!records) return [];
    let filtered = [...records];

    if (filterUrges === "urges") {
      filtered = filtered.filter((r) => r.urgeTriggered);
    } else if (filterUrges === "safe") {
      filtered = filtered.filter((r) => !r.urgeTriggered);
    }

    return showAll ? filtered : filtered.slice(0, limit);
  }, [records, filterUrges, showAll, limit]);

  const getZoneInfo = (record: LocationRecord) => {
    if (!record.zoneId || !zones) return null;
    return zones.find((z) => z.id === record.zoneId);
  };

  const getTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return "Только что";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} мин. назад`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} ч. назад`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} дн. назад`;
    return new Date(timestamp).toLocaleDateString("ru-RU");
  };

  // Статистика
  const stats = useMemo(() => {
    if (!records) return { total: 0, urges: 0, resisted: 0, avgAccuracy: 0 };
    return {
      total: records.length,
      urges: records.filter((r) => r.urgeTriggered).length,
      resisted: records.filter((r) => r.urgeSurfed).length,
      avgAccuracy: Math.round(
        records.reduce((sum, r) => sum + (r.coordinate.accuracy || 0), 0) /
          (records.length || 1),
      ),
    };
  }, [records]);

  return (
    <div className="space-y-3">
      {/* Статистика */}
      <div className="grid grid-cols-4 gap-2">
        <UICard className="p-2 text-center">
          <div className="text-2xl font-bold tracking-tight">{stats.total}</div>
          <div className="text-[10px] text-zinc-500">Записей</div>
        </UICard>
        <UICard className="p-2 text-center">
          <div className="text-2xl font-bold tracking-tight text-red-500">
            {stats.urges}
          </div>
          <div className="text-[10px] text-zinc-500">Тяг</div>
        </UICard>
        <UICard className="p-2 text-center">
          <div className="text-2xl font-bold tracking-tight text-purple-500">
            {stats.resisted}
          </div>
          <div className="text-[10px] text-zinc-500">Преодолено</div>
        </UICard>
        <UICard className="p-2 text-center">
          <div className="text-2xl font-bold tracking-tight">
            {stats.avgAccuracy}м
          </div>
          <div className="text-[10px] text-zinc-500">Точность</div>
        </UICard>
      </div>

      {/* Фильтры */}
      <div className="flex gap-2">
        <Button
          variant={filterUrges === "all" ? "default" : "outline"}
          size="sm"
          className="text-sm"
          onClick={() => setFilterUrges("all")}
        >
          Все
        </Button>
        <Button
          variant={filterUrges === "urges" ? "default" : "outline"}
          size="sm"
          className="text-sm"
          onClick={() => setFilterUrges("urges")}
        >
          Только тяги
        </Button>
        <Button
          variant={filterUrges === "safe" ? "default" : "outline"}
          size="sm"
          className="text-sm"
          onClick={() => setFilterUrges("safe")}
        >
          Безопасные
        </Button>
      </div>

      {/* Список */}
      {filteredRecords.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">🗺️</div>
          <p className="text-zinc-500 text-base">Нет записей о локациях</p>
          <p className="text-sm text-zinc-400 mt-1">
            Начни отслеживание, чтобы видеть историю
          </p>
        </div>
      ) : (
        <div className="space-y-1.5">
          {filteredRecords.map((record, i) => {
            const zone = getZoneInfo(record);
            const prevRecord = filteredRecords[i + 1];
            const distance = prevRecord
              ? calculateDistance(prevRecord.coordinate, record.coordinate)
              : 0;

            return (
              <UICard
                key={record.id}
                className={`p-3 transition-all ${
                  record.urgeTriggered
                    ? record.urgeSurfed
                      ? "border-l-4 border-l-purple-400"
                      : "border-l-4 border-l-red-400"
                    : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Иконка статуса */}
                  <div className="flex-shrink-0 mt-0.5">
                    {record.urgeTriggered ? (
                      record.urgeSurfed ? (
                        <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4 text-purple-500" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                          <XCircle className="w-4 h-4 text-red-500" />
                        </div>
                      )
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                        <MapPin strokeWidth={1.5} className="w-4 h-4 text-zinc-400" />
                      </div>
                    )}
                  </div>

                  {/* Информация */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-zinc-400">
                        <Clock strokeWidth={1.5} className="w-3 h-3 inline mr-0.5" />
                        {getTimeAgo(record.timestamp)}
                      </span>
                      {zone && (
                        <Badge variant="outline" className="text-[10px]">
                          📍 {zone.name}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-1 text-sm">
                      <span className="text-zinc-500">
                        {record.coordinate.latitude.toFixed(4)},{" "}
                        {record.coordinate.longitude.toFixed(4)}
                      </span>
                      {distance > 0 && (
                        <span className="text-zinc-400">
                          <Navigation className="w-3 h-3 inline mr-0.5" />
                          {formatDistance(distance)}
                        </span>
                      )}
                      <span className="text-zinc-400">
                        ±{Math.round(record.coordinate.accuracy || 0)}м
                      </span>
                    </div>

                    {record.urgeTriggered && (
                      <div className="mt-1 flex gap-2">
                        {record.urgeSurfed ? (
                          <span className="text-sm text-purple-600 dark:text-purple-400">
                            ✅ Тяга преодолена
                          </span>
                        ) : (
                          <span className="text-sm text-red-600 dark:text-red-400">
                            ❌ Проверен профиль
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </UICard>
            );
          })}

          {/* Кнопка "Показать больше" */}
          {!showAll && records && records.length > limit && (
            <Button
              variant="ghost"
              className="w-full text-sm"
              onClick={() => setShowAll(true)}
            >
              Показать все ({records.length})
              <ChevronDown strokeWidth={1.5} className="w-3 h-3 ml-1" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
