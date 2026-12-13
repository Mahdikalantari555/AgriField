export const OBSERVATION_CATEGORIES = [
  { value: "mite", label: "کنه" },
  { value: "pest", label: "آفت" },
  { value: "disease", label: "بیماری" },
  { value: "water_stress", label: "تنش آبی" },
  { value: "drought", label: "خشکی" },
  { value: "moisture", label: "رطوبت" },
  { value: "harvested", label: "برداشت شده" },
  { value: "other", label: "سایر" }
] as const;

export const SEVERITIES = [
  { value: "low", label: "کم" },
  { value: "medium", label: "متوسط" },
  { value: "high", label: "زیاد" }
] as const;

export type ObservationCategory = (typeof OBSERVATION_CATEGORIES)[number]["value"];
export type Severity = (typeof SEVERITIES)[number]["value"];
export type PositionSource = "gps" | "manual";

export interface DevicePosition {
  x: number;
  y: number;
  accuracyM: number;
  timestamp: string;
  source?: PositionSource;
  isDemo?: boolean;
}

export interface Observation {
  id: string;
  /** Exact save time in UTC (ISO 8601). */
  timestamp: string;
  x: number;
  y: number;
  /** Accuracy of the original GPS fix; not the accuracy of a manually moved map point. */
  gps_accuracy_m: number;
  position_timestamp: string;
  position_source?: PositionSource;
  observation_type: ObservationCategory;
  severity: Severity;
  /** Optional field notes supplied by the observer. */
  description?: string;
}
