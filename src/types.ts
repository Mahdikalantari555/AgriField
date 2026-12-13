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

export interface DevicePosition {
  x: number;
  y: number;
  accuracyM: number;
  timestamp: string;
  isDemo?: boolean;
}

export interface Observation {
  id: string;
  timestamp: string;
  x: number;
  y: number;
  gps_accuracy_m: number;
  position_timestamp: string;
  observation_type: ObservationCategory;
  severity: Severity;
}
