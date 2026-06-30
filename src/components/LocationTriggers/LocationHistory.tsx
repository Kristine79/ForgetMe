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
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer";
  const variants: any = {
    ghost:
      "hover:bg-bg-inner text-text-main/70 hover:text-text-main",
    outline:
      "border border-white/5 hover:bg-bg-inner",
    default:
      "bg-brand text-white hover:bg-brand-dark",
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
      className={`inline-flex items-center rounded-full border border-white/5 px-2.5 py-0.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className || ""}`}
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
    className={`bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border border-white/5 text-text-main ${className || ""}`}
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
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} дней назад`;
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
        <UICard className="p-2 text-center border-none">
          <div className="text-2xl font-bold tracking-tight text-text-main">{stats.total}</div>
          <div className="text-[10px] text-text-main/40 uppercase font-bold tracking-wider">Записей</div>
        </UICard>
        <UICard className="p-2 text-center border-none">
          <div className="text-2xl font-bold tracking-tight text-red-500">
            {stats.urges}
          </div>
          <div className="text-[10px] text-text-main/40 uppercase font-bold tracking-wider">Срывов</div>
        </UICard>
        <UICard className="p-2 text-center border-none">
          <div className="text-2xl font-bold tracking-tight text-brand">
            {stats.resisted}
          </div>
          <div className="text-[10px] text-text-main/40 uppercase font-bold tracking-wider">Преодолено</div>
        </UICard>
        <UICard className="p-2 text-center border-none">
          <div className="text-2xl font-bold tracking-tight text-text-main">
            {stats.avgAccuracy}м
          </div>
          <div className="text-[10px] text-text-main/40 uppercase font-bold tracking-wider">Точность</div>
        </UICard>
      </div>

      {/* Фильтры */}
      <div className="flex gap-2">
        <Button
          variant={filterUrges === "all" ? "default" : "outline"}
          size="sm"
          className="text-xs uppercase font-bold tracking-wider"
          onClick={() => setFilterUrges("all")}
        >
          Все
        </Button>
        <Button
          variant={filterUrges === "urges" ? "default" : "outline"}
          size="sm"
          className="text-xs uppercase font-bold tracking-wider"
          onClick={() => setFilterUrges("urges")}
        >
          Срывы
        </Button>
        <Button
          variant={filterUrges === "safe" ? "default" : "outline"}
          size="sm"
          className="text-xs uppercase font-bold tracking-wider"
          onClick={() => setFilterUrges("safe")}
        >
          Безопасно
        </Button>
      </div>

      {/* Список */}
      {filteredRecords.length === 0 ? (
        <div className="text-center py-12 bg-bg-card rounded-2xl border border-dashed border-white/5">
          <div className="text-4xl mb-2">🗺️</div>
          <p className="text-text-main/60 font-medium">Нет записей о локациях</p>
          <p className="text-base text-text-main/30 mt-1">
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
                className={`p-3 transition-all border-white/5 ${
                  record.urgeTriggered
                    ? record.urgeSurfed
                      ? "border-l-4 border-l-brand"
                      : "border-l-4 border-l-red-500"
                    : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Иконка статуса */}
                  <div className="flex-shrink-0 mt-0.5">
                    {record.urgeTriggered ? (
                      record.urgeSurfed ? (
                        <div className="w-8 h-8 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center">
                          <CheckCircle2 strokeWidth={1.5} className="w-4 h-4 text-brand" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                          <XCircle strokeWidth={1.5} className="w-4 h-4 text-red-500" />
                        </div>
                      )
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-bg-inner border border-white/5 flex items-center justify-center">
                        <MapPin strokeWidth={1.5} className="w-4 h-4 text-text-main/20" />
                      </div>
                    )}
                  </div>

                  {/* Информация */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-text-main/30">
                        <Clock strokeWidth={1.5} className="w-3 h-3 inline mr-0.5" />
                        {getTimeAgo(record.timestamp)}
                      </span>
                      {zone && (
                        <Badge variant="outline" className="text-[10px] bg-bg-inner">
                          📍 {zone.name}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-1 text-sm">
                      <span className="text-text-main/30 font-mono text-xs">
                        {record.coordinate.latitude.toFixed(4)},{" "}
                        {record.coordinate.longitude.toFixed(4)}
                      </span>
                      {distance > 0 && (
                        <span className="text-text-main/30 text-xs">
                          <Navigation className="w-3 h-3 inline mr-0.5" />
                          {formatDistance(distance)}
                        </span>
                      )}
                      <span className="text-text-main/30 text-xs">
                        ±{Math.round(record.coordinate.accuracy || 0)}м
                      </span>
                    </div>

                    {record.urgeTriggered && (
                      <div className="mt-1 flex gap-2">
                        {record.urgeSurfed ? (
                          <span className="text-sm font-bold text-brand uppercase tracking-wider">
                            ✅ Срыв преодолен
                          </span>
                        ) : (
                          <span className="text-sm font-bold text-red-500 uppercase tracking-wider">
                            ❌ Срыв (проверка)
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
