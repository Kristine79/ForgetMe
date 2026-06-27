import type {
  GeoCoordinate,
  LocationRecord,
  TriggerZone,
} from "../types/location";
import { calculateDistance } from "./geoFence";

interface ClusterOptions {
  maxClusters: number;
  minPointsPerCluster: number;
  clusterRadius: number;
}

const DEFAULT_OPTIONS: ClusterOptions = {
  maxClusters: 5,
  minPointsPerCluster: 3,
  clusterRadius: 100,
};

export const findUrgeClusters = (
  records: LocationRecord[],
  options: Partial<ClusterOptions> = {},
): GeoCoordinate[] => {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const urgePoints = records.filter((r) => r.urgeTriggered);

  if (urgePoints.length < opts.minPointsPerCluster) return [];

  const visited = new Set<string>();
  const clusters: GeoCoordinate[][] = [];

  for (const point of urgePoints) {
    const key = `${point.coordinate.latitude},${point.coordinate.longitude}`;
    if (visited.has(key)) continue;
    visited.add(key);

    const neighbors = urgePoints.filter((neighbor) => {
      const neighborKey = `${neighbor.coordinate.latitude},${neighbor.coordinate.longitude}`;
      return (
        !visited.has(neighborKey) &&
        calculateDistance(point.coordinate, neighbor.coordinate) <=
          opts.clusterRadius
      );
    });

    if (neighbors.length >= opts.minPointsPerCluster - 1) {
      const cluster: GeoCoordinate[] = [
        point.coordinate,
        ...neighbors.map((n) => n.coordinate),
      ];
      clusters.push(cluster);

      neighbors.forEach((n) => {
        const nKey = `${n.coordinate.latitude},${n.coordinate.longitude}`;
        visited.add(nKey);
      });
    }

    if (clusters.length >= opts.maxClusters) break;
  }

  return clusters.map((cluster) => {
    const avgLat =
      cluster.reduce((sum, c) => sum + c.latitude, 0) / cluster.length;
    const avgLon =
      cluster.reduce((sum, c) => sum + c.longitude, 0) / cluster.length;

    return {
      latitude: avgLat,
      longitude: avgLon,
      accuracy:
        cluster.reduce((sum, c) => sum + (c.accuracy || 0), 0) / cluster.length,
      timestamp: Date.now(),
    };
  });
};

export const suggestTriggerZone = (
  cluster: GeoCoordinate,
  existingZones: TriggerZone[],
): { suggested: boolean; reason: string } => {
  const tooClose = existingZones.some(
    (zone) => calculateDistance(cluster, zone.center) < 200,
  );

  if (tooClose) {
    return { suggested: false, reason: "Рядом уже есть зона" };
  }

  return {
    suggested: true,
    reason: "Здесь часто возникало желание проверить профиль",
  };
};
