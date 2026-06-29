import React, { useEffect, useRef, useState } from "react";
import { MapPin, Navigation, AlertTriangle, Plus } from "lucide-react";
import { ZONE_TYPE_ICONS, ALERT_COLORS } from "../../types/location";
import type { TriggerZone, GeoCoordinate } from "../../types/location";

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
    className={`bg-bg-card shadow-[4px_4px_10px_rgba(0,0,0,0.5)] rounded-2xl border border-white/5 text-text-main ${className || ""}`}
    {...props}
  />
));
UICard.displayName = "Card";

interface LocationMapProps {
  zones: TriggerZone[];
  currentLocation?: GeoCoordinate | null;
  suggestions?: GeoCoordinate[];
  onAddZone?: (coordinate: GeoCoordinate) => void;
  onSelectZone?: (zone: TriggerZone) => void;
}

// Преобразование координат в позиции на холсте
const coordToPixel = (
  coord: GeoCoordinate,
  center: GeoCoordinate,
  scale: number,
  width: number,
  height: number,
): { x: number; y: number } => {
  const x = width / 2 + (coord.longitude - center.longitude) * scale * 100000;
  const y = height / 2 - (coord.latitude - center.latitude) * scale * 100000;
  return {
    x: Math.max(20, Math.min(width - 20, x)),
    y: Math.max(20, Math.min(height - 20, y)),
  };
};

export const LocationMap: React.FC<LocationMapProps> = ({
  zones,
  currentLocation,
  suggestions = [],
  onAddZone,
  onSelectZone,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: 300 });
  const [hoveredZone, setHoveredZone] = useState<TriggerZone | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Адаптивный размер
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth;
        setDimensions({ width, height: Math.round(width * 0.6) });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Отрисовка карты
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = dimensions;
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(2, 2);

    // Центр карты
    let center: GeoCoordinate;
    if (currentLocation) {
      center = currentLocation;
    } else if (zones.length > 0) {
      center = zones[0].center;
    } else {
      center = {
        latitude: 55.7558,
        longitude: 37.6173,
        accuracy: 0,
        timestamp: Date.now(),
      };
    }

    const scale = 0.0005;

    // Фон - темный градиент в стиле приложения
    const bgGradient = ctx.createLinearGradient(0, 0, width, height);
    bgGradient.addColorStop(0, "#0f0f0f");
    bgGradient.addColorStop(1, "#1a1a1a");
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Сетка
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 0.5;
    const gridSize = 40;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Зоны
    zones
      .filter((z) => z.isActive)
      .forEach((zone) => {
        const pos = coordToPixel(zone.center, center, scale, width, height);
        const radiusInPixels = Math.max(15, zone.radius * scale * 10);

        // Радиус зоны - красный/бренд градиент
        const zoneGradient = ctx.createRadialGradient(
          pos.x,
          pos.y,
          0,
          pos.x,
          pos.y,
          radiusInPixels,
        );
        zoneGradient.addColorStop(0, "rgba(239, 68, 68, 0.15)");
        zoneGradient.addColorStop(0.7, "rgba(239, 68, 68, 0.05)");
        zoneGradient.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.fillStyle = zoneGradient;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radiusInPixels, 0, Math.PI * 2);
        ctx.fill();

        // Граница зоны
        ctx.strokeStyle = "rgba(239, 68, 68, 0.3)";
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radiusInPixels, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Иконка зоны
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "white";
        ctx.font = "14px serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ZONE_TYPE_ICONS[zone.type] || "📍", pos.x, pos.y);
      });

    // Текущая позиция
    if (currentLocation) {
      const pos = coordToPixel(currentLocation, center, scale, width, height);

      // Пульсирующий круг (бренд цвет)
      const pulseGradient = ctx.createRadialGradient(
        pos.x,
        pos.y,
        0,
        pos.x,
        pos.y,
        20,
      );
      pulseGradient.addColorStop(0, "rgba(124, 58, 237, 0.4)");
      pulseGradient.addColorStop(1, "rgba(124, 58, 237, 0)");
      ctx.fillStyle = pulseGradient;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 20, 0, Math.PI * 2);
      ctx.fill();

      // Точка
      ctx.fillStyle = "#7c3aed";
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "white";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Предложенные зоны
    suggestions.forEach((coord, i) => {
      const pos = coordToPixel(coord, center, scale, width, height);
      ctx.fillStyle = "rgba(168, 85, 247, 0.4)";
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "white";
      ctx.font = "10px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("?", pos.x, pos.y);
    });
  }, [zones, currentLocation, suggestions, dimensions]);

  // Обработка клика для добавления зоны
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !onAddZone) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Грубое преобразование обратно в координаты
    const center = currentLocation || {
      latitude: 55.7558,
      longitude: 37.6173,
      accuracy: 0,
      timestamp: Date.now(),
    };
    const scale = 0.0005;
    const lon =
      center.longitude + (x - dimensions.width / 2) / (scale * 100000);
    const lat =
      center.latitude - (y - dimensions.height / 2) / (scale * 100000);

    onAddZone({
      latitude: lat,
      longitude: lon,
      accuracy: 10,
      timestamp: Date.now(),
    });
  };

  return (
    <div ref={containerRef}>
      <UICard className="overflow-hidden">
        <div className="relative">
          <canvas
            ref={canvasRef}
            className="w-full cursor-crosshair"
            onClick={handleCanvasClick}
          />

          {/* Подсказка */}
          {onAddZone && (
            <div className="absolute bottom-2 left-2 bg-bg-card/80 backdrop-blur rounded-full px-3 py-1 text-[10px] uppercase font-bold tracking-wider flex items-center gap-2 border border-white/5">
              <Plus strokeWidth={1.5} className="w-3 h-3 text-brand" />
              <span className="text-text-main/60">Нажми на карту, чтобы добавить зону</span>
            </div>
          )}

          {/* Легенда */}
          <div className="absolute top-2 right-2 space-y-1.5">
            {zones
              .filter((z) => z.isActive)
              .slice(0, 3)
              .map((zone) => (
                <Badge
                  key={zone.id}
                  className="bg-bg-card/80 backdrop-blur cursor-pointer text-[10px] uppercase font-bold tracking-wider border-white/5 py-1"
                  onClick={() => onSelectZone?.(zone)}
                >
                  {ZONE_TYPE_ICONS[zone.type]} {zone.name}
                </Badge>
              ))}
            {currentLocation && (
              <Badge className="bg-brand/10 border-brand/20 backdrop-blur text-[10px] uppercase font-bold tracking-wider text-brand py-1">
                <Navigation className="w-3 h-3 mr-1" /> Вы здесь
              </Badge>
            )}
          </div>
        </div>

        {/* Инфо */}
        <div className="p-3 border-t border-white/5">
          <div className="flex items-center justify-between text-[10px] uppercase font-bold tracking-widest text-text-main/30">
            <span className="flex items-center gap-1.5">
              <MapPin strokeWidth={1.5} className="w-3 h-3 text-brand" />
              {zones.filter((z) => z.isActive).length} активных зон
            </span>
            {currentLocation && <span className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
              Местоположение определено
            </span>}
          </div>
        </div>
      </UICard>
    </div>
  );
};
