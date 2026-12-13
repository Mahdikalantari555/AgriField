import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import type { DevicePosition } from "./types";

interface MapPanelProps {
  position: DevicePosition;
  onClose: () => void;
}

const TILE_URL = import.meta.env.VITE_SATELLITE_TILE_URL ||
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const TILE_ATTRIBUTION = import.meta.env.VITE_SATELLITE_ATTRIBUTION ||
  "Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community";

export function MapPanel({ position, onClose }: MapPanelProps) {
  const mapElement = useRef<HTMLDivElement>(null);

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
      center: [position.x, position.y],
      zoom: 16,
      attributionControl: true
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");
    const marker = new maplibregl.Marker({ color: "#287a45" })
      .setLngLat([position.x, position.y])
      .addTo(map);

    return () => {
      marker.remove();
      map.remove();
    };
  }, [position.x, position.y]);

  return (
    <div className="map-overlay" role="dialog" aria-modal="true" aria-label="نقشه ماهواره‌ای">
      <header className="map-header">
        <div>
          <strong>بررسی موقعیت روی نقشه</strong>
          <small>{position.y.toFixed(6)} ، {position.x.toFixed(6)}</small>
        </div>
        <button className="icon-button" onClick={onClose} aria-label="بستن نقشه">×</button>
      </header>
      <div className="map-container" ref={mapElement} />
      <footer className="map-footer">
        <span>دقت GPS: حدود {Math.round(position.accuracyM)} متر</span>
        <span>تصویر ماهواره‌ای</span>
      </footer>
    </div>
  );
}
