import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import type { DevicePosition } from "./types";

interface MapPanelProps {
  position: DevicePosition;
  onPositionChange: (position: DevicePosition) => void;
  onClose: () => void;
}

const BASEMAPS = [
  { id: "osm", label: "OpenStreetMap", kind: "raster", tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"], attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' },
  { id: "satellite", label: "تصاویر ماهواره‌ای Esri", kind: "raster", tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"], attribution: "Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community" },
  { id: "streets", label: "خیابان‌های Esri", kind: "raster", tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"], attribution: "Tiles © Esri" },
  { id: "topo", label: "نقشه توپوگرافی", kind: "raster", tiles: ["https://a.tile.opentopomap.org/{z}/{x}/{y}.png"], attribution: 'Map data: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, SRTM | Map style: © <a href="https://opentopomap.org">OpenTopoMap</a>' },
  { id: "light", label: "نقشه روشن Carto", kind: "raster", tiles: ["https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png"], attribution: '© <a href="https://carto.com/attributions">CARTO</a> © OpenStreetMap contributors' },
  { id: "offline", label: "شبکه مختصات آفلاین", kind: "offline", tiles: [], attribution: "بدون نیاز به اینترنت" }
] as const;

type BasemapId = (typeof BASEMAPS)[number]["id"];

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

function createStyle(basemapId: BasemapId, centerLng: number, centerLat: number): maplibregl.StyleSpecification {
  const basemap = BASEMAPS.find((item) => item.id === basemapId) ?? BASEMAPS[0];
  if (basemap.kind === "offline") {
    return {
      version: 8,
      sources: {
        "offline-grid": { type: "geojson", data: createOfflineGrid(centerLng, centerLat) }
      },
      layers: [
        { id: "offline-background", type: "background", paint: { "background-color": "#e8efe7" } },
        { id: "offline-grid-lines", type: "line", source: "offline-grid", paint: { "line-color": "#b9cbb8", "line-width": 1, "line-opacity": 0.8 } }
      ]
    };
  }
  return {
    version: 8,
    sources: {
      basemap: {
        type: "raster",
        tiles: [...basemap.tiles],
        tileSize: 256,
        attribution: basemap.attribution,
        maxzoom: 19
      }
    },
    layers: [{ id: "basemap-raster", type: "raster", source: "basemap", minzoom: 0, maxzoom: 22 }]
  };
}

function getInitialBasemap(): BasemapId {
  try {
    const saved = localStorage.getItem("agrifield-basemap");
    if (BASEMAPS.some((item) => item.id === saved)) return saved as BasemapId;
  } catch {
    // Storage can be unavailable in restricted browser contexts.
  }
  return "osm";
}

export function MapPanel({ position, onPositionChange, onClose }: MapPanelProps) {
  const mapElement = useRef<HTMLDivElement>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const latestPosition = useRef(position);
  const onPositionChangeRef = useRef(onPositionChange);
  const [basemapId, setBasemapId] = useState<BasemapId>(getInitialBasemap);
  latestPosition.current = position;
  onPositionChangeRef.current = onPositionChange;

  useEffect(() => {
    if (!mapElement.current) return;

    const map = new maplibregl.Map({
      container: mapElement.current,
      style: createStyle(basemapId, latestPosition.current.x, latestPosition.current.y),
      center: [latestPosition.current.x, latestPosition.current.y],
      zoom: 14,
      attributionControl: true,
      maxZoom: 19,
      minZoom: 2
    });
    mapRef.current = map;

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
      mapRef.current = null;
      marker.remove();
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setStyle(createStyle(basemapId, latestPosition.current.x, latestPosition.current.y));
    try {
      localStorage.setItem("agrifield-basemap", basemapId);
    } catch {
      // The selected basemap still works for this session.
    }
  }, [basemapId]);

  useEffect(() => {
    markerRef.current?.setLngLat([position.x, position.y]);
  }, [position.x, position.y]);

  const selectedBasemap = BASEMAPS.find((item) => item.id === basemapId) ?? BASEMAPS[0];

  return (
    <div className="map-overlay" role="dialog" aria-modal="true" aria-label="انتخاب موقعیت روی نقشه">
      <header className="map-header">
        <div className="map-heading-copy">
          <strong>انتخاب یا جابه‌جایی نقطه</strong>
          <small dir="ltr">{position.y.toFixed(6)} , {position.x.toFixed(6)}</small>
        </div>
        <label className="basemap-picker">
          <span>نقشه پایه</span>
          <select aria-label="انتخاب نقشه پایه" value={basemapId} onChange={(event) => setBasemapId(event.target.value as BasemapId)}>
            {BASEMAPS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <button className="icon-button" onClick={onClose} aria-label="بستن نقشه">×</button>
      </header>
      <div className="map-container" ref={mapElement} />
      <footer className="map-footer">
        <span>{selectedBasemap.label}</span>
        <span>برای تغییر نقطه، روی نقشه بزن یا نشانگر را بکش</span>
      </footer>
    </div>
  );
}
