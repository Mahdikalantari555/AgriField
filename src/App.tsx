import { useEffect, useMemo, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "./db";
import { acquirePosition, watchDevicePosition } from "./location";
import { exportObservations } from "./export";
import { MapPanel } from "./MapPanel";
import {
  OBSERVATION_CATEGORIES,
  SEVERITIES,
  type DevicePosition,
  type Observation,
  type ObservationCategory,
  type Severity
} from "./types";

type Screen = "home" | "new";

const categoryLabel = (value: ObservationCategory) =>
  OBSERVATION_CATEGORIES.find((item) => item.value === value)?.label ?? value;
const severityLabel = (value: Severity) =>
  SEVERITIES.find((item) => item.value === value)?.label ?? value;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export default function App() {
  const records = useLiveQuery(
    () => db.observations.orderBy("timestamp").reverse().toArray(),
    [],
    []
  );
  const [screen, setScreen] = useState<Screen>("home");
  const [category, setCategory] = useState<ObservationCategory>("mite");
  const [severity, setSeverity] = useState<Severity>("medium");
  const [position, setPosition] = useState<DevicePosition | null>(null);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [watching, setWatching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mapOpen, setMapOpen] = useState(false);
  const stopWatchRef = useRef<null | (() => Promise<void>)>(null);

  const canSave = useMemo(() => Boolean(position) && !saving, [position, saving]);

  async function stopTracking() {
    const stop = stopWatchRef.current;
    stopWatchRef.current = null;
    if (stop) await stop();
    setWatching(false);
  }

  useEffect(() => () => {
    const stop = stopWatchRef.current;
    if (stop) void stop();
  }, []);

  async function handleGetPosition() {
    setGpsBusy(true);
    setError("");
    setNotice("");
    try {
      setPosition(await acquirePosition());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "دریافت موقعیت ناموفق بود.");
    } finally {
      setGpsBusy(false);
    }
  }

  async function handleStartTracking() {
    setError("");
    setNotice("");
    try {
      if (stopWatchRef.current) await stopTracking();
      const stop = await watchDevicePosition(
        (nextPosition) => {
          setPosition(nextPosition);
          setError("");
        },
        (reason) => setError(reason.message)
      );
      stopWatchRef.current = stop;
      setWatching(true);
      setNotice("ردیابی زنده GPS فعال شد.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "شروع ردیابی GPS ناموفق بود.");
      setWatching(false);
    }
  }

  async function handleStopTracking() {
    try {
      await stopTracking();
      setNotice("ردیابی زنده متوقف شد.");
    } catch {
      setError("توقف ردیابی GPS ناموفق بود.");
    }
  }

  async function openNewObservation() {
    await stopTracking();
    setCategory("mite");
    setSeverity("medium");
    setPosition(null);
    setError("");
    setNotice("");
    setScreen("new");
  }

  async function handleMapPositionChange(nextPosition: DevicePosition) {
    if (nextPosition.source === "manual" && stopWatchRef.current) await stopTracking();
    setPosition(nextPosition);
  }

  async function handleSave() {
    if (!position) return;
    await stopTracking();
    setSaving(true);
    setError("");
    try {
      const record: Observation = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        x: position.x,
        y: position.y,
        gps_accuracy_m: position.accuracyM,
        position_timestamp: position.timestamp,
        position_source: position.source ?? "gps",
        observation_type: category,
        severity
      };
      await db.observations.add(record);
      setNotice("مشاهده با تاریخ، ساعت و مختصات ثبت شد.");
      setScreen("home");
    } catch {
      setError("ذخیره اطلاعات انجام نشد. دوباره تلاش کنید.");
    } finally {
      setSaving(false);
    }
  }

  async function handleExport() {
    setExportBusy(true);
    setError("");
    setNotice("");
    try {
      await exportObservations(records);
      setNotice("فایل Excel آماده شد.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "خروجی گرفتن ناموفق بود.");
    } finally {
      setExportBusy(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark">A</div>
        <div className="brand-copy">
          <strong>AgriField</strong>
          <span>ثبت مشاهدات میدانی</span>
        </div>
        <span className="offline-label"><i /> ذخیره محلی</span>
      </header>

      {screen === "home" ? (
        <section className="home-screen">
          <div className="welcome">
            <p className="eyebrow">FIELD OBSERVATIONS</p>
            <h1>مشاهدات مزرعه</h1>
            <p>ثبت سریع وضعیت گیاه و شرایط مزرعه</p>
          </div>

          <button className="primary-button new-button" onClick={openNewObservation}>
            <span className="plus">+</span>
            ثبت مشاهده جدید
          </button>

          <div className="section-heading">
            <div>
              <h2>سوابق ثبت‌شده</h2>
              <span>{records.length} مشاهده</span>
            </div>
            <button
              className="secondary-button export-button"
              onClick={handleExport}
              disabled={records.length === 0 || exportBusy}
            >
              {exportBusy ? "در حال آماده‌سازی..." : "خروجی Excel"}
            </button>
          </div>

          {records.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">⌖</div>
              <strong>هنوز مشاهده‌ای ثبت نشده</strong>
              <span>اولین مشاهده میدانی را ثبت کنید.</span>
            </div>
          ) : (
            <div className="record-list">
              {records.map((record) => (
                <article className="record-card" key={record.id}>
                  <div className="record-top">
                    <strong>{categoryLabel(record.observation_type)}</strong>
                    <span className={"severity severity-" + record.severity}>
                      {severityLabel(record.severity)}
                    </span>
                  </div>
                  <div className="record-meta">
                    <span>زمان ثبت: {formatDate(record.timestamp)}</span>
                    <span>{record.position_source === "manual" ? "نقطه دستی" : `دقت GPS: ${Math.round(record.gps_accuracy_m)} متر`}</span>
                  </div>
                  <div className="coordinates" dir="ltr">
                    {record.y.toFixed(6)}, {record.x.toFixed(6)}
                  </div>
                </article>
              ))}
            </div>
          )}
          {notice && <p className="notice" role="status">{notice}</p>}
          {error && <p className="error-message" role="alert">{error}</p>}
        </section>
      ) : (
        <section className="form-screen">
          <button className="back-button" onClick={async () => { await stopTracking(); setScreen("home"); }}>→ بازگشت</button>
          <div className="form-title">
            <p className="eyebrow">NEW RECORD</p>
            <h1>ثبت مشاهده</h1>
          </div>

          <div className="form-section location-section">
            <div className="field-heading">
              <div>
                <span className="field-icon">⌖</span>
                <strong>موقعیت جغرافیایی</strong>
              </div>
              {position && (
                <span className="location-status">
                  {position.source === "manual" ? "نقطه ویرایش‌شده" : position.isDemo ? "موقعیت آزمایشی" : "GPS واقعی"}
                </span>
              )}
            </div>
            {position ? (
              <div className="position-data">
                <strong dir="ltr">{position.y.toFixed(6)} , {position.x.toFixed(6)}</strong>
                <span>{position.source === "manual" ? "مختصات با انتخاب روی نقشه تعیین شده" : `دقت GPS: حدود ${position.accuracyM.toFixed(1)} متر`}</span>
                <span>زمان دریافت موقعیت: {formatDate(position.timestamp)}</span>
              </div>
            ) : (
              <p className="field-hint">برای ثبت مشاهده، موقعیت واقعی دستگاه را دریافت کنید.</p>
            )}
            <div className="location-actions">
              <button className="secondary-button" onClick={handleGetPosition} disabled={gpsBusy}>
                {gpsBusy ? "در حال دریافت..." : position ? "دریافت مجدد GPS" : "دریافت موقعیت"}
              </button>
              <button
                className="secondary-button map-button"
                onClick={() => setMapOpen(true)}
                disabled={!position}
              >
                انتخاب روی نقشه
              </button>
            </div>
            <div className="tracking-actions">
              {!watching ? (
                <button className="secondary-button tracking-button" onClick={handleStartTracking}>
                  شروع ردیابی زنده GPS
                </button>
              ) : (
                <button className="secondary-button tracking-button tracking-active" onClick={handleStopTracking}>
                  توقف ردیابی زنده
                </button>
              )}
              {watching && <span className="tracking-status"><i /> موقعیت در حال به‌روزرسانی است</span>}
            </div>
          </div>

          <div className="form-section">
            <div className="field-heading"><strong>نوع مشاهده</strong></div>
            <div className="choice-grid">
              {OBSERVATION_CATEGORIES.map((item) => (
                <button
                  key={item.value}
                  className={"choice-button " + (category === item.value ? "selected" : "")}
                  onClick={() => setCategory(item.value)}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-section severity-section">
            <div className="field-heading"><strong>شدت / وضعیت</strong></div>
            <div className="severity-options">
              {SEVERITIES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={"severity-option " + (severity === item.value ? "selected" : "")}
                  onClick={() => setSeverity(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="primary-button save-button" onClick={handleSave} disabled={!canSave}>
            {saving ? "در حال ثبت..." : "ثبت مشاهده"}
          </button>
        </section>
      )}

      <footer className="app-footer">AgriField · نسخه اولیه</footer>
      {mapOpen && position && (
        <MapPanel
          position={position}
          onPositionChange={(nextPosition) => { void handleMapPositionChange(nextPosition); }}
          onClose={() => setMapOpen(false)}
        />
      )}
    </main>
  );
}
