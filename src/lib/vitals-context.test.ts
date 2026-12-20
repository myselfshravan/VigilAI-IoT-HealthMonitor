import { describe, expect, it } from "vitest";
import { describeVitals } from "./vitals-context";

describe("describeVitals", () => {
  const reading = { BPM: 72, SPO2: 98, Temp: 36.6, Pressure: 1009.5 };

  it("reports the BMP180 value as ambient air pressure in hPa", () => {
    const text = describeVitals(reading);

    expect(text).toContain("Ambient air pressure: 1009.5 hPa");
    expect(text).not.toMatch(/blood pressure|mmHg/i);
  });

  it("lists every vital on its own line with its unit", () => {
    expect(describeVitals(reading).split("\n")).toEqual([
      "- Heart rate: 72 BPM",
      "- Blood oxygen (SpO2): 98%",
      "- Body temperature: 36.6°C",
      "- Ambient air pressure: 1009.5 hPa (barometric, BMP180 sensor)",
    ]);
  });
});
