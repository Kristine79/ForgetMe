import { useState, useEffect, useCallback, useRef } from "react";
import type { GeoCoordinate } from "../types/location";

interface UseGeolocationOptions {
  enableHighAccuracy?: boolean;
  maximumAge?: number;
  timeout?: number;
  updateInterval?: number;
}

interface UseGeolocationReturn {
  location: GeoCoordinate | null;
  error: string | null;
  isWatching: boolean;
  permissionState: PermissionState | null;
  startWatching: () => void;
  stopWatching: () => void;
  getCurrentPosition: () => Promise<GeoCoordinate>;
  requestPermission: () => Promise<boolean>;
}

export const useGeolocation = (
  options: UseGeolocationOptions = {},
): UseGeolocationReturn => {
  const {
    enableHighAccuracy = false,
    maximumAge = 30000,
    timeout = 10000,
    updateInterval = 60000,
  } = options;

  const [location, setLocation] = useState<GeoCoordinate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isWatching, setIsWatching] = useState(false);
  const [permissionState, setPermissionState] =
    useState<PermissionState | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const intervalIdRef = useRef<number | null>(null);

  useEffect(() => {
    if ("permissions" in navigator) {
      navigator.permissions.query({ name: "geolocation" }).then((result) => {
        setPermissionState(result.state);
        result.addEventListener("change", () => {
          setPermissionState(result.state);
        });
      });
    }
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        setError("Геолокация не поддерживается");
        resolve(false);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        () => {
          setPermissionState("granted");
          resolve(true);
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            setPermissionState("denied");
            setError("Доступ к геолокации отклонён");
          }
          resolve(false);
        },
        { timeout: 5000 },
      );
    });
  }, []);

  const getCurrentPosition = useCallback(async (): Promise<GeoCoordinate> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Геолокация не поддерживается"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coord: GeoCoordinate = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp,
          };
          setLocation(coord);
          setError(null);
          resolve(coord);
        },
        (err) => {
          let message = "Ошибка геолокации";
          switch (err.code) {
            case err.PERMISSION_DENIED:
              message = "Доступ к геолокации отклонён";
              break;
            case err.POSITION_UNAVAILABLE:
              message = "Информация о местоположении недоступна";
              break;
            case err.TIMEOUT:
              message = "Время запроса истекло";
              break;
          }
          setError(message);
          reject(new Error(message));
        },
        { enableHighAccuracy, maximumAge, timeout },
      );
    });
  }, [enableHighAccuracy, maximumAge, timeout]);

  const startWatching = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Геолокация не поддерживается");
      return;
    }

    setIsWatching(true);
    setError(null);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const coord: GeoCoordinate = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        };
        setLocation(coord);
      },
      (err) => {
        setError(`Ошибка отслеживания: ${err.message}`);
      },
      { enableHighAccuracy, maximumAge, timeout },
    );

    intervalIdRef.current = window.setInterval(() => {
      getCurrentPosition().catch(console.warn);
    }, updateInterval);
  }, [
    enableHighAccuracy,
    maximumAge,
    timeout,
    updateInterval,
    getCurrentPosition,
  ]);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (intervalIdRef.current !== null) {
      clearInterval(intervalIdRef.current);
      intervalIdRef.current = null;
    }
    setIsWatching(false);
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (intervalIdRef.current !== null) {
        clearInterval(intervalIdRef.current);
      }
    };
  }, []);

  return {
    location,
    error,
    isWatching,
    permissionState,
    startWatching,
    stopWatching,
    getCurrentPosition,
    requestPermission,
  };
};
