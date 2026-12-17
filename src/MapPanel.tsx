import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import type { DevicePosition } from "./types";

interface MapPanelProps {
  position: DevicePosition;
  onPositionChange: (position: DevicePosition) => void;
  onClose: () => void;
}

function createOfflineGrid(centerLng: number, centerLat: number): GeoJSON.FeatureCollection<GeoJSON.LineString> {
  const features: GeoJSON.Feature<GeoJSON.LineString>[] = [];
  const step = 0.002;
  const longitudeStart = Math.floor((centerLng - 0.02) / step) * step;
  const latitudeStart = Math.floor((centerLat - 0.02) / step) * step;

  for (let lng = longitudeStart; lng <= centerLng + 0.02; lng += step) {
    features.push({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: [[lng, Math.max(-85, centerLat - 0.025)], [lng, Math.min(85, centerLat + 0.025)]] }
    });
  }
  for (let lat = latitudeStart; lat <= centerLat + 0.02; lat += step) {
    const safeLat = Math.max(-85, Math.min(85, lat));
    features.push({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: [[centerLng - 0.025, safeLat], [centerLng + 0.025, safeLat]] }
    });
  }
  return { type: "FeatureCollection", features };
}

export function MapPanel({ position, onPositionChange, onClose }: MapPanelProps) {
  const mapElement = useRef<HTMLDivElement>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const latestPosition = useRef(position);
  const onPositionChangeRef = useRef(onPositionChange);
  latestPosition.current = position;
  onPositionChangeRef.current = onPositionChange;

  useEffect(() => {
    if (!mapElement.current) return;

    const map = new maplibregl.Map({
      container: mapElement.current,
      style: {
        version: 8,
        sources: {},
        layers: [{ id: "offline-background", type: "background", paint: { "background-color": "#e8efe7" } }]
      },
      center: [latestPosition.current.x, latestPosition.current.y],
      zoom: 14,
      attributionControl: false,
      maxZoom: 19,
      minZoom: 2
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");
    map.on("load", () => {
      map.addSource("offline-grid", {
        type: "geojson",
        data: createOfflineGrid(latestPosition.current.x, latestPosition.current.y)
      });
      map.addLayer({
        id: "offline-grid-lines",
        type: "line",
        source: "offline-grid",
        paint: { "line-color": "#b9cbb8", "line-width": 1, "line-opacity": 0.8 }
      });
    });

    const marker = new maplibregl.Marker({ color: "#287a45", draggable: true })
      .setLngLat([latestPosition.current.x, latestPosition.current.y])
      .addTo(map);
    markerRef.current = marker;

    const publishManualPoint = (lng: number, lat: number) => {
      marker.setLngLat([lng, lat]);
      onPositionChangeRef.current({
        ...latestPosition.current,
        x: lng,
        y: lat,
        source: "manual"
      });
    };

    marker.on("dragend", () => {
      const point = marker.getLngLat();
      publishManualPoint(point.lng, point.lat);
    });
    map.on("click", (event) => publishManualPoint(event.lngLat.lng, event.lngLat.lat));

    return () => {
      markerRef.current = null;
      marker.remove();
      map.remove();
    };
  }, []);

  useEffect(() => {
    markerRef.current?.setLngLat([position.x, position.y]);
  }, [position.x, position.y]);

  return (
    <div className="map-overlay" role="dialog" aria-modal="true" aria-label="نقشه آفلاین مختصات">
      <header className="map-header">
        <div>
          <strong>انتخاب یا جابه‌جایی نقطه</strong>
          <small dir="ltr">{position.y.toFixed(6)} , {position.x.toFixed(6)}</small>
        </div>
        <button className="icon-button" onClick={onClose} aria-label="بستن نقشه">×</button>
      </header>
      <div className="map-container" ref={mapElement} />
      <footer className="map-footer">
        <span>نقشه شبکه مختصات آفلاین</span>
        <span>برای تغییر، روی نقشه بزن یا نشانگر را بکش</span>
      </footer>
    </div>
  );
}
