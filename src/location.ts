import { Capacitor } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";
import type { DevicePosition } from "./types";

const DEMO_POSITION: DevicePosition = {
  x: 48.68422,
  y: 31.32541,
  accuracyM: 6.5,
  timestamp: new Date().toISOString(),
  source: "gps",
  isDemo: true
};

function nativePosition(position: { coords: { longitude: number; latitude: number; accuracy: number }; timestamp: number }): DevicePosition {
  return {
    x: position.coords.longitude,
    y: position.coords.latitude,
    accuracyM: position.coords.accuracy,
    timestamp: new Date(position.timestamp).toISOString(),
    source: "gps"
  };
}

function browserError(error: GeolocationPositionError): Error {
  const message = error.code === error.PERMISSION_DENIED
    ? "دسترسی موقعیت مکانی داده نشد. مجوز Location را برای برنامه یا مرورگر فعال کنید."
    : error.code === error.TIMEOUT
      ? "دریافت GPS بیش از حد طول کشید. فضای باز را امتحان کنید و دوباره بزنید."
      : "موقعیت مکانی در دسترس نیست. GPS دستگاه و دسترسی اینترنت/مکان را بررسی کنید.";
  return new Error(message);
}

async function ensureNativePermission(): Promise<void> {
  let permissions = await Geolocation.checkPermissions();
  if (permissions.location !== "granted" && permissions.coarseLocation !== "granted") {
    permissions = await Geolocation.requestPermissions();
  }
  if (permissions.location !== "granted" && permissions.coarseLocation !== "granted") {
    throw new Error("دسترسی موقعیت مکانی داده نشد. مجوز Location را در تنظیمات Android فعال کنید.");
  }
}

export async function acquirePosition(): Promise<DevicePosition> {
  // Demo coordinates are opt-in for local UI development only.
  if (!Capacitor.isNativePlatform() && import.meta.env.VITE_DEMO_GPS === "true") {
    return { ...DEMO_POSITION, timestamp: new Date().toISOString() };
  }

  if (Capacitor.isNativePlatform()) {
    await ensureNativePermission();
    try {
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 30000,
        maximumAge: 0
      });
      return nativePosition(position);
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : "دریافت GPS از Android ناموفق بود.");
    }
  }

  if (!("geolocation" in navigator)) {
    throw new Error("مرورگر از GPS پشتیبانی نمی‌کند.");
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords, timestamp }) => resolve({
        x: coords.longitude,
        y: coords.latitude,
        accuracyM: coords.accuracy,
        timestamp: new Date(timestamp).toISOString(),
        source: "gps"
      }),
      (error) => reject(browserError(error)),
      { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 }
    );
  });
}

/** Starts foreground, real-time location updates and returns an async stop function. */
export async function watchDevicePosition(
  onPosition: (position: DevicePosition) => void,
  onError: (error: Error) => void
): Promise<() => Promise<void>> {
  if (!Capacitor.isNativePlatform() && import.meta.env.VITE_DEMO_GPS === "true") {
    throw new Error("ردیابی زنده در حالت GPS آزمایشی غیرفعال است. VITE_DEMO_GPS را false کنید.");
  }

  if (Capacitor.isNativePlatform()) {
    await ensureNativePermission();
    const watchId = await Geolocation.watchPosition(
      { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 },
      (position, error) => {
        if (error) {
          onError(new Error(error.message || "خطا در ردیابی GPS اندروید."));
          return;
        }
        if (position) onPosition(nativePosition(position));
      }
    );
    return async () => { await Geolocation.clearWatch({ id: watchId }); };
  }

  if (!("geolocation" in navigator)) {
    throw new Error("مرورگر از GPS پشتیبانی نمی‌کند.");
  }

  const watchId = navigator.geolocation.watchPosition(
    ({ coords, timestamp }) => onPosition({
      x: coords.longitude,
      y: coords.latitude,
      accuracyM: coords.accuracy,
      timestamp: new Date(timestamp).toISOString(),
      source: "gps"
    }),
    (error) => onError(browserError(error)),
    { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 }
  );
  return async () => navigator.geolocation.clearWatch(watchId);
}
