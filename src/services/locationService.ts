import { db } from "../utils/db";
import { findNearbyZones, calculateDistance } from "../utils/geoFence";
import { findUrgeClusters, suggestTriggerZone } from "../utils/geoClusterer";
import type {
  GeoCoordinate,
  TriggerZone,
  LocationRecord,
  LocationAlert,
  LocationStats,
  TriggerZoneType,
} from "../types/location";

export const locationService = {
  async recordLocation(
    coordinate: GeoCoordinate,
    urgeTriggered: boolean = false,
    urgeSurfed: boolean = false,
  ): Promise<LocationRecord> {
    const record: LocationRecord = {
      id: `loc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      coordinate,
      urgeTriggered,
      urgeSurfed,
      timestamp: coordinate.timestamp || Date.now(),
    };

    if (urgeTriggered) {
      const zones = await this.getAllActiveZones();
      for (const zone of zones) {
        const distance = calculateDistance(coordinate, zone.center);
        if (distance <= zone.radius) {
          record.zoneId = zone.id;
          await this.updateZoneTrigger(zone.id, urgeSurfed);
          break;
        }
      }
    }

    db.saveLocationRecord(record);
    return record;
  },

  async createZone(data: {
    name: string;
    type: TriggerZoneType;
    center: GeoCoordinate;
    radius: number;
    notes?: string;
    safeAlternative?: string;
  }): Promise<TriggerZone> {
    const zone: TriggerZone = {
      id: `zone_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...data,
      triggeredCount: 0,
      urgeSuccessRate: 0,
      isActive: true,
      createdAt: Date.now(),
    };

    db.saveTriggerZone(zone);
    return zone;
  },

  async updateZoneTrigger(zoneId: string, urgeSurfed: boolean): Promise<void> {
    const zones = db.getTriggerZones();
    const zone = zones.find((z) => z.id === zoneId);
    if (!zone) return;

    const records = db
      .getLocationRecords()
      .filter((r: LocationRecord) => r.zoneId === zoneId);
    // including current
    const totalTriggers = records.length + 1;
    const successfulUrges =
      records.filter((r: LocationRecord) => r.urgeSurfed).length +
      (urgeSurfed ? 1 : 0);

    db.updateTriggerZone(zoneId, {
      triggeredCount: totalTriggers,
      urgeSuccessRate:
        totalTriggers > 0 ? (successfulUrges / totalTriggers) * 100 : 0,
      lastTriggeredAt: Date.now(),
    });
  },

  async getAllActiveZones(): Promise<TriggerZone[]> {
    return db.getTriggerZones().filter((z: TriggerZone) => z.isActive);
  },

  async getAllZones(): Promise<TriggerZone[]> {
    return db.getTriggerZones();
  },

  async checkNearbyZones(
    currentLocation: GeoCoordinate,
  ): Promise<LocationAlert[]> {
    const zones = await this.getAllActiveZones();
    return findNearbyZones(currentLocation, zones);
  },

  async suggestZones(): Promise<GeoCoordinate[]> {
    const records = db
      .getLocationRecords()
      .filter((r: LocationRecord) => r.urgeTriggered);
    const clusters = findUrgeClusters(records);
    const existingZones = await this.getAllZones();

    return clusters.filter((cluster) => {
      const suggestion = suggestTriggerZone(cluster, existingZones);
      return suggestion.suggested;
    });
  },

  async getStats(): Promise<LocationStats> {
    const records: LocationRecord[] = db.getLocationRecords();
    const zones: TriggerZone[] = db.getTriggerZones();

    const totalUrges = records.filter((r) => r.urgeTriggered).length;
    const successfulUrges = records.filter((r) => r.urgeSurfed).length;

    const urgesByZone: Record<string, number> = {};
    const successRateByZone: Record<string, number> = {};

    for (const zone of zones) {
      const zoneRecords = records.filter((r) => r.zoneId === zone.id);
      const zoneUrges = zoneRecords.filter((r) => r.urgeTriggered).length;
      const zoneSuccess = zoneRecords.filter((r) => r.urgeSurfed).length;

      urgesByZone[zone.id] = zoneUrges;
      successRateByZone[zone.id] =
        zoneUrges > 0 ? (zoneSuccess / zoneUrges) * 100 : 0;
    }

    let totalDistance = 0;
    for (let i = 1; i < records.length; i++) {
      totalDistance += calculateDistance(
        records[i - 1].coordinate,
        records[i].coordinate,
      );
    }

    const trackingDays =
      records.length > 1
        ? Math.ceil(
            (records[records.length - 1].timestamp - records[0].timestamp) /
              (24 * 60 * 60 * 1000),
          )
        : 0;

    const mostDangerousZone =
      zones.length > 0
        ? [...zones].sort((a, b) => b.triggeredCount - a.triggeredCount)[0]
        : undefined;
    const safestZone =
      zones.length > 0
        ? [...zones].sort((a, b) => b.urgeSuccessRate - a.urgeSuccessRate)[0]
        : undefined;

    return {
      totalUrges,
      urgesByZone,
      successRateByZone,
      mostDangerousZone: mostDangerousZone?.triggeredCount
        ? mostDangerousZone
        : undefined,
      safestZone: safestZone?.urgeSuccessRate ? safestZone : undefined,
      totalDistanceTracked: totalDistance,
      trackingDays,
    };
  },

  async updateZone(
    zoneId: string,
    updates: Partial<TriggerZone>,
  ): Promise<void> {
    db.updateTriggerZone(zoneId, updates);
  },

  async deleteZone(zoneId: string): Promise<void> {
    db.deleteTriggerZone(zoneId);
  },

  async exportData(): Promise<{
    zones: TriggerZone[];
    records: LocationRecord[];
    stats: LocationStats;
  }> {
    return {
      zones: await this.getAllZones(),
      records: db.getLocationRecords(),
      stats: await this.getStats(),
    };
  },
};
