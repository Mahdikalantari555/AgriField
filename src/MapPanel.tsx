import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import type { DevicePosition } from "./types";

interface MapPanelProps {
  position: DevicePosition;
  onPositionChange: (position: DevicePosition) => void;
  onClose: () => void;
}

const TILE_URL = import.meta.env.VITE_SATELLITE_TILE_URL ||
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const TILE_ATTRIBUTION = import.meta.env.VITE_SATELLITE_ATTRIBUTION ||
  "Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community";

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
        sources: {
          satellite: {
            type: "raster",
            tiles: [TILE_URL],
            tileSize: 256,
            attribution: TILE_ATTRIBUTION
          }
        },
        layers: [{ id: "satellite", type: "raster", source: "satellite" }]
      },
      center: [latestPosition.current.x, latestPosition.current.y],
      zoom: 17,
      attributionControl: {}
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");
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
    <div className="map-overlay" role="dialog" aria-modal="true" aria-label="نقشه ماهواره‌ای">
      <header className="map-header">
        <div>
          <strong>انتخاب یا جابه‌جایی نقطه</strong>
          <small dir="ltr">{position.y.toFixed(6)} , {position.x.toFixed(6)}</small>
        </div>
        <button className="icon-button" onClick={onClose} aria-label="بستن نقشه">×</button>
      </header>
      <div className="map-container" ref={mapElement} />
      <footer className="map-footer">
        <span>{position.source === "manual" ? "نقطه با انتخاب نقشه ویرایش شده" : `دقت GPS: حدود ${Math.round(position.accuracyM)} متر`}</span>
        <span>برای تغییر، روی نقشه بزن یا نشانگر را بکش</span>
      </footer>
    </div>
  );
}
