import type {
  GeoCoordinate,
  TriggerZone,
  AlertDistance,
  LocationAlert,
} from "../types/location";
import { ALERT_RADIUS } from "../types/location";

export const calculateDistance = (
  point1: GeoCoordinate,
  point2: GeoCoordinate,
): number => {
  const R = 6371000;

  const lat1 = toRad(point1.latitude);
  const lat2 = toRad(point2.latitude);
  const deltaLat = toRad(point2.latitude - point1.latitude);
  const deltaLon = toRad(point2.longitude - point1.longitude);

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(deltaLon / 2) *
      Math.sin(deltaLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

const toRad = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

export const getAlertDistance = (
  currentLocation: GeoCoordinate,
  zone: TriggerZone,
): AlertDistance | null => {
  const distance = calculateDistance(currentLocation, zone.center);

  if (distance <= ALERT_RADIUS.close) return "close";
  if (distance <= ALERT_RADIUS.nearby) return "nearby";
  if (distance <= ALERT_RADIUS.approaching) return "approaching";

  return null;
};

export const isInsideZone = (
  point: GeoCoordinate,
  zone: TriggerZone,
): boolean => {
  return calculateDistance(point, zone.center) <= zone.radius;
};

export const findNearbyZones = (
  currentLocation: GeoCoordinate,
  zones: TriggerZone[],
): LocationAlert[] => {
  const alerts: LocationAlert[] = [];

  for (const zone of zones) {
    if (!zone.isActive) continue;

    const distance = getAlertDistance(currentLocation, zone);
    if (distance) {
      alerts.push({
        id: `alert_${zone.id}_${Date.now()}`,
        zone,
        distance,
        currentLocation,
        timestamp: Date.now(),
        isDismissed: false,
      });
    }
  }

  return alerts.sort((a, b) => {
    const distA = calculateDistance(a.currentLocation, a.zone.center);
    const distB = calculateDistance(b.currentLocation, b.zone.center);
    return distA - distB;
  });
};

export const createZoneFromPoint = (
  point: GeoCoordinate,
  radiusMeters: number = 100,
): TriggerZone["center"] & { radius: number } => {
  return {
    ...point,
    radius: radiusMeters,
  };
};

export const shouldShowAlert = (
  zone: TriggerZone,
  lastAlertTimestamp?: number,
): boolean => {
  if (!lastAlertTimestamp) return true;
  const thirtyMinutes = 30 * 60 * 1000;
  return Date.now() - lastAlertTimestamp > thirtyMinutes;
};

export const formatDistance = (meters: number): string => {
  if (meters < 100) {
    return `${Math.round(meters)} м`;
  }
  if (meters < 1000) {
    return `${Math.round(meters / 100) * 100} м`;
  }
  return `${(meters / 1000).toFixed(1)} км`;
};

export const getAlertEmoji = (distance: AlertDistance): string => {
  switch (distance) {
    case "close":
      return "🔴";
    case "nearby":
      return "🟡";
    case "approaching":
      return "🔵";
  }
};
