import { Capacitor } from "@capacitor/core";
import { Directory, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import * as XLSX from "xlsx";
import type { Observation } from "./types";
import { OBSERVATION_CATEGORIES, SEVERITIES } from "./types";

export async function exportObservations(records: Observation[]): Promise<void> {
  if (records.length === 0) {
    throw new Error("هنوز مشاهده‌ای برای خروجی گرفتن ثبت نشده است.");
  }

  const categoryLabels = new Map(OBSERVATION_CATEGORIES.map((item) => [item.value, item.label]));
  const severityLabels = new Map(SEVERITIES.map((item) => [item.value, item.label]));

  const rows = records.map((record) => ({
    ID: record.id,
    DateTime: record.timestamp,
    X: record.x,
    Y: record.y,
    GPS_Accuracy_m: record.gps_accuracy_m,
    Position_DateTime: record.position_timestamp,
    Observation: categoryLabels.get(record.observation_type) ?? record.observation_type,
    Severity: severityLabels.get(record.severity) ?? record.severity
  }));

  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(workbook, worksheet, "Observations");

  const date = new Date().toISOString().slice(0, 10);
  const filename = "AgriField-observations-" + date + ".xlsx";

  if (Capacitor.isNativePlatform()) {
    const base64 = XLSX.write(workbook, { bookType: "xlsx", type: "base64" });
    const saved = await Filesystem.writeFile({
      path: filename,
      data: base64,
      directory: Directory.Documents,
      recursive: true
    });
    await Share.share({
      title: "خروجی مشاهدات AgriField",
      text: "فایل مشاهدات ثبت‌شده",
      url: saved.uri,
      dialogTitle: "اشتراک‌گذاری فایل Excel"
    });
    return;
  }

  XLSX.writeFile(workbook, filename);
}
