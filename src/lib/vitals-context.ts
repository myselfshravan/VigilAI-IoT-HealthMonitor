import type { HealthData } from "@/components/MockDataProvider";

export type VitalsReading = Pick<HealthData, "BPM" | "SPO2" | "Temp" | "Pressure">;

/**
 * Describes the latest reading for the AI assistants (Chat and Voice), one
 * vital per line. `Pressure` comes from the BMP180, a barometric sensor, so it
 * is ambient air pressure in hPa, the same unit the dashboard and chart use.
 */
export function describeVitals(reading: VitalsReading): string {
  return [
    `- Heart rate: ${reading.BPM} BPM`,
    `- Blood oxygen (SpO2): ${reading.SPO2}%`,
    `- Body temperature: ${reading.Temp}°C`,
    `- Ambient air pressure: ${reading.Pressure} hPa (barometric, BMP180 sensor)`,
  ].join("\n");
}
