export interface GeoCoordinate {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: number;
}

export type TriggerZoneType = 
  | 'their_place'
  | 'our_place'
  | 'dating_spot'
  | 'commute'
  | 'custom';

export interface TriggerZone {
  id: string;
  name: string;
  type: TriggerZoneType;
  center: GeoCoordinate;
  radius: number;
  triggeredCount: number;
  urgeSuccessRate: number;
  isActive: boolean;
  createdAt: number;
  lastTriggeredAt?: number;
  notes?: string;
  safeAlternative?: string;
}

export interface LocationRecord {
  id: string;
  coordinate: GeoCoordinate;
  urgeTriggered: boolean;
  urgeSurfed: boolean;
  zoneId?: string;
  timestamp: number;
}

export type AlertDistance = 'close' | 'nearby' | 'approaching';

export interface LocationAlert {
  id: string;
  zone: TriggerZone;
  distance: AlertDistance;
  currentLocation: GeoCoordinate;
  timestamp: number;
  isDismissed: boolean;
}

export interface LocationStats {
  totalUrges: number;
  urgesByZone: Record<string, number>;
  successRateByZone: Record<string, number>;
  mostDangerousZone?: TriggerZone;
  safestZone?: TriggerZone;
  totalDistanceTracked: number;
  trackingDays: number;
}

export const ZONE_TYPE_ICONS: Record<TriggerZoneType, string> = {
  their_place: '🏠',
  our_place: '💔',
  dating_spot: '🍷',
  commute: '🚗',
  custom: '📍',
};

export const ZONE_TYPE_LABELS: Record<TriggerZoneType, string> = {
  their_place: 'Место бывшего',
  our_place: 'Наше место',
  dating_spot: 'Место свиданий',
  commute: 'Маршрут',
  custom: 'Другое',
};

export const ALERT_COLORS: Record<AlertDistance, string> = {
  close: '#ef4444',
  nearby: '#f59e0b',
  approaching: '#3b82f6',
};

export const ALERT_RADIUS: Record<AlertDistance, number> = {
  close: 50,
  nearby: 200,
  approaching: 500,
};
