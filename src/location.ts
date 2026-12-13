import { Capacitor } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";
import type { DevicePosition } from "./types";

const DEMO_POSITION: DevicePosition = {
  x: 48.68422,
  y: 31.32541,
  accuracyM: 6.5,
  timestamp: new Date().toISOString(),
  isDemo: true
};

export async function acquirePosition(): Promise<DevicePosition> {
  if (
    !Capacitor.isNativePlatform() &&
    import.meta.env.VITE_DEMO_GPS === "true"
  ) {
    return { ...DEMO_POSITION, timestamp: new Date().toISOString() };
  }

  if (Capacitor.isNativePlatform()) {
    let permissions = await Geolocation.checkPermissions();
    if (permissions.location !== "granted" && permissions.coarseLocation !== "granted") {
      permissions = await Geolocation.requestPermissions();
    }
    if (permissions.location !== "granted" && permissions.coarseLocation !== "granted") {
      throw new Error("دسترسی موقعیت مکانی داده نشد.");
    }

    const position = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 20000,
      maximumAge: 0
    });

    return {
      x: position.coords.longitude,
      y: position.coords.latitude,
      accuracyM: position.coords.accuracy,
      timestamp: new Date(position.timestamp).toISOString()
    };
  }

  if (!("geolocation" in navigator)) {
    throw new Error("مرورگر از موقعیت‌یابی پشتیبانی نمی‌کند.");
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords, timestamp }) => resolve({
        x: coords.longitude,
        y: coords.latitude,
        accuracyM: coords.accuracy,
        timestamp: new Date(timestamp).toISOString()
      }),
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? "دسترسی موقعیت مکانی داده نشد."
          : error.code === error.TIMEOUT
            ? "دریافت موقعیت بیش از حد طول کشید. دوباره تلاش کنید."
            : "موقعیت مکانی در دسترس نیست.";
        reject(new Error(message));
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  });
}
