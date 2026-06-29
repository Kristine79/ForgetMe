import { useState, useEffect } from "react";
import {
  TrendingUp,
  Clock,
  AlertTriangle,
  Lightbulb,
  BarChart2,
  Calendar,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { useTranslation } from "react-i18next";
import { db, subscribe } from "../utils/db";
import { UrgeEvent } from "../types";

export default function InsightsTab() {
  const { t, i18n } = useTranslation();
  const [urges, setUrges] = useState<UrgeEvent[]>([]);

  useEffect(() => {
    setUrges(db.getUrges());
    return subscribe("urges", () => {
      setUrges(db.getUrges());
    });
  }, []);

  // 1. Process Week-over-Week Urges
  const getWeeklyTrendData = () => {
    const dataMap: Record<string, number> = {};
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    // Initialize past 3 weeks
    for (let i = 21; i >= 0; i--) {
      const dateStr = new Date(now - i * oneDay).toLocaleDateString(
        i18n.language,
        {
          month: "short",
          day: "numeric",
        },
      );
      dataMap[dateStr] = 0;
    }

    // Populate actual logs
    urges.forEach((u) => {
      const dateStr = new Date(u.timestamp).toLocaleDateString(i18n.language, {
        month: "short",
        day: "numeric",
      });
      if (dataMap[dateStr] !== undefined) {
        dataMap[dateStr] += 1;
      }
    });

    return Object.entries(dataMap).map(([date, count]) => ({
      date,
      [t("Urge Frequency", "Urge Frequency")]: count,
    }));
  };

  // 2. Process Time-of-day Vulnerability Hour
  const getTimeOfDayData = () => {
    const hours = Array(24).fill(0);
    urges.forEach((u) => {
      const hr = new Date(u.timestamp).getHours();
      hours[hr] += 1;
    });

    return hours.map((count, hr) => ({
      hour: `${hr.toString().padStart(2, "0")}:00`,
      [t("Urges Logged", "Urges Logged")]: count,
      isVulnerable: hr >= 21 || hr <= 2, // Highlight dangerous hours (9 PM to 2 AM)
    }));
  };

  // 3. Top Triggers
  const getTopTriggers = () => {
    const counts: Record<string, number> = {};
    urges.forEach((u) => {
      const trig = u.trigger || t("Unknown Trigger", "Unknown Trigger");
      counts[trig] = (counts[trig] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, value: count }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  };

  // 4. What Helped Most
  const getWhatHelpedMost = () => {
    const counts: Record<string, number> = {};
    urges.forEach((u) => {
      const rem = u.whatHelped || t("Breathing", "Breathing");
      counts[rem] = (counts[rem] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, value: count }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  };

  const trendData = getWeeklyTrendData();
  const timeData = getTimeOfDayData();
  const topTriggers = getTopTriggers();
  const topHelped = getWhatHelpedMost();

  const COLORS = [
    "#3b82f6",
    "#6366f1",
    "#10b981",
    "#ec4899",
    "#f59e0b",
    "#ef4444",
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto" id="insights-tab-container">
      {/* Overview Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none rounded-2xl p-4 text-text-main">
          <p className="text-[10px] uppercase font-bold text-text-main/50 tracking-wider font-sans">
            {t("Total Urges Resisted", "Total Urges Resisted")}
          </p>
          <p className="text-4xl font-black text-brand mt-1 font-sans">
            {urges.length}
          </p>
          <span className="text-[10px] text-text-main/20 font-mono">
            {t("100% saved on-device", "100% saved on-device")}
          </span>
        </div>
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none rounded-2xl p-4 text-text-main">
          <p className="text-[10px] uppercase font-bold text-text-main/50 tracking-wider font-sans">
            {t("Avg Urge Intensity", "Avg Urge Intensity")}
          </p>
          <p className="text-4xl font-black text-brand mt-1 font-sans">
            {urges.length > 0
              ? (
                  urges.reduce((sum, u) => sum + u.intensity, 0) / urges.length
                ).toFixed(1)
              : "0.0"}
            <span className="text-sm font-bold uppercase tracking-wider text-text-main/40">
              /10
            </span>
          </p>
          <span className="text-[10px] text-text-main/20 font-mono">
            {t("Real-time distress metric", "Real-time distress metric")}
          </span>
        </div>
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none rounded-2xl p-4 text-text-main">
          <p className="text-[10px] uppercase font-bold text-text-main/50 tracking-wider font-sans">
            {t("Highest Trigger Window", "Highest Trigger Window")}
          </p>
          <p className="text-2xl font-display text-red-400 mt-2.5">
            {t("Late Night", "Late Night")}
          </p>
          <span className="text-[10px] text-text-main/20 font-mono">
            {t("Typically 9 PM - 2 AM", "Typically 9 PM - 2 AM")}
          </span>
        </div>
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] border-none rounded-2xl p-4 text-text-main">
          <p className="text-[10px] uppercase font-bold text-text-main/50 tracking-wider font-sans">
            {t("Top Healing Action", "Top Healing Action")}
          </p>
          <p className="text-xl font-display text-brand truncate mt-3">
            {t(
              topHelped[0]?.name || "Guided Breath",
              topHelped[0]?.name || "Guided Breath",
            )}
          </p>
          <span className="text-[10px] text-text-main/20 font-mono">
            {t("Most effective redirection", "Most effective redirection")}
          </span>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend line chart */}
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 text-text-main flex flex-col justify-between h-[320px]">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-brand" />
            <h3 className="text-lg font-display text-text-main leading-[1.35]">
              {t(
                "Urge Frequency Trend (Last 3 Weeks)",
                "Urge Frequency Trend (Last 3 Weeks)",
              )}
            </h3>
          </div>
          <div className="flex-1 min-h-0">
            {urges.length === 0 ? (
              <div className="h-full flex items-center justify-center text-text-main/20 text-sm">
                {t(
                  "No data logged to draw timeline.",
                  "No data logged to draw timeline.",
                )}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--brand)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--brand)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    stroke="var(--text-main)"
                    opacity={0.2}
                    fontSize={10}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="var(--text-main)"
                    opacity={0.2}
                    fontSize={10}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-card)",
                      borderColor: "rgba(255,255,255,0.05)",
                      borderRadius: "12px",
                      color: "var(--text-main)"
                    }}
                    itemStyle={{ color: "var(--brand)", fontSize: "11px" }}
                  />
                  <Area
                    type="monotone"
                    dataKey={t("Urge Frequency", "Urge Frequency")}
                    stroke="var(--brand)"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#trendGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Time of day bar chart */}
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 text-text-main flex flex-col justify-between h-[320px]">
          <div className="flex items-center gap-2 mb-3">
            <Clock strokeWidth={1.5} className="w-4 h-4 text-brand" />
            <h3 className="text-lg font-display text-text-main leading-[1.35]">
              {t(
                "Hourly Vulnerability Distribution",
                "Hourly Vulnerability Distribution",
              )}
            </h3>
          </div>
          <div className="flex-1 min-h-0">
            {urges.length === 0 ? (
              <div className="h-full flex items-center justify-center text-text-main/20 text-sm">
                {t(
                  "No data logged to draw heatmap.",
                  "No data logged to draw heatmap.",
                )}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timeData}>
                  <XAxis
                    dataKey="hour"
                    stroke="var(--text-main)"
                    opacity={0.2}
                    fontSize={8}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="var(--text-main)"
                    opacity={0.2}
                    fontSize={10}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-card)",
                      borderColor: "rgba(255,255,255,0.05)",
                      borderRadius: "12px",
                      color: "var(--text-main)"
                    }}
                    itemStyle={{ color: "var(--brand)", fontSize: "11px" }}
                  />
                  <Bar dataKey={t("Urges Logged", "Urges Logged")}>
                    {timeData.map((entry, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={
                          entry.isVulnerable
                            ? "url(#vulnGrad)"
                            : "var(--brand)"
                        }
                        fillOpacity={entry.isVulnerable ? 1 : 0.4}
                      />
                    ))}
                  </Bar>
                  <defs>
                    <linearGradient id="vulnGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8} />
                      <stop
                        offset="95%"
                        stopColor="#ef4444"
                        stopOpacity={0.8}
                      />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Breakdowns Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Trigger distribution */}
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 text-text-main">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle strokeWidth={1.5} className="w-4 h-4 text-brand" />
            <h3 className="text-lg font-display text-text-main leading-[1.35]">
              {t("Top Breakup Triggers", "Top Breakup Triggers")}
            </h3>
          </div>
          {urges.length === 0 ? (
            <p className="text-sm text-text-main/20 text-center py-10">
              {t(
                "No trigger distribution data yet.",
                "No trigger distribution data yet.",
              )}
            </p>
          ) : (
            <div className="space-y-3">
              {topTriggers.map((triggerItem, index) => {
                const total = urges.length;
                const percentage =
                  total > 0
                    ? ((triggerItem.value / total) * 100).toFixed(0)
                    : "0";
                return (
                  <div key={triggerItem.name} className="space-y-1">
                    <div className="flex justify-between text-sm text-text-main/40">
                      <span className="font-semibold text-text-main">
                        {t(triggerItem.name, triggerItem.name)}
                      </span>
                      <span className="text-text-main/20">
                        {triggerItem.value}{" "}
                        {triggerItem.value === 1
                          ? t("time", "time")
                          : t("times", "times")}{" "}
                        ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-bg-inner h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Remedy success breakdown */}
        <div className="bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-3xl border-none p-5 text-text-main">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="w-4 h-4 text-brand" />
            <h3 className="text-lg font-display text-text-main leading-[1.35]">
              {t(
                "What Broke Your Spirals Best?",
                "What Broke Your Spirals Best?",
              )}
            </h3>
          </div>
          {urges.length === 0 ? (
            <p className="text-sm text-text-main/20 text-center py-10">
              {t(
                "No healing action records yet.",
                "No healing action records yet.",
              )}
            </p>
          ) : (
            <div className="space-y-3">
              {topHelped.map((helpedItem, index) => {
                const total = urges.length;
                const percentage =
                  total > 0
                    ? ((helpedItem.value / total) * 100).toFixed(0)
                    : "0";
                return (
                  <div key={helpedItem.name} className="space-y-1">
                    <div className="flex justify-between text-sm text-text-main/40">
                      <span className="font-semibold text-brand/80">
                        {t(helpedItem.name, helpedItem.name)}
                      </span>
                      <span className="text-text-main/20">
                        {helpedItem.value}{" "}
                        {helpedItem.value === 1
                          ? t("success", "success")
                          : t("successes", "successes")}{" "}
                        ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-bg-inner h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: "var(--brand)",
                          opacity: 1 - index * 0.15,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
