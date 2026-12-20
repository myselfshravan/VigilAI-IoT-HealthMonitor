import { describe, expect, it } from "vitest";
import { DEMO_LOCATION, isFallTick, simulateReading } from "./vitals-simulator";

const ticks = Array.from({ length: 600 }, (_, tick) => tick);

describe("simulateReading", () => {
  it("is deterministic: the same tick always gives the same reading", () => {
    expect(simulateReading(42, "1")).toEqual(simulateReading(42, "1"));
    expect(simulateReading(42, "1")).not.toEqual(simulateReading(43, "1"));
  });

  it("keeps vitals inside the dashboard's normal bands over 600 ticks", () => {
    for (const tick of ticks) {
      const reading = simulateReading(tick, "1");
      expect(reading.BPM).toBeGreaterThanOrEqual(64);
      expect(reading.BPM).toBeLessThanOrEqual(80);
      expect(Number.isInteger(reading.BPM)).toBe(true);
      expect(reading.SPO2).toBeGreaterThanOrEqual(96);
      expect(reading.SPO2).toBeLessThanOrEqual(99);
      expect(reading.Temp).toBeGreaterThanOrEqual(36.4);
      expect(reading.Temp).toBeLessThanOrEqual(36.9);
      expect(reading.Pressure).toBeGreaterThanOrEqual(1002);
      expect(reading.Pressure).toBeLessThanOrEqual(1006);
      expect(reading.Lat).toBe(DEMO_LOCATION.Lat);
      expect(reading.Long).toBe(DEMO_LOCATION.Long);
    }
  });

  it("raises a fall on ticks 15-19 of every minute, and only then", () => {
    const fallTicks = ticks.filter((tick) => simulateReading(tick, "1").fallalert === 1);

    expect(fallTicks).toHaveLength(50);
    expect(fallTicks.slice(0, 6)).toEqual([15, 16, 17, 18, 19, 75]);
    for (const tick of ticks) {
      const { Compass, fallalert } = simulateReading(tick, "1");
      expect(fallalert).toBe(isFallTick(tick) ? 1 : 0);
      if (fallalert) {
        expect(Compass.Y).toBeGreaterThan(3);
      } else {
        // Inside the dashboard's "no fall" band: Y between 1 and 3.
        expect(Compass.Y).toBeGreaterThan(1);
        expect(Compass.Y).toBeLessThan(3);
        expect(Math.abs(Compass.X)).toBeLessThan(0.1);
        expect(Compass.Z).toBeCloseTo(9.8, 0);
      }
    }
  });

  it("echoes the sensor mode in STATUS", () => {
    expect(simulateReading(0, "1").STATUS).toBe("1");
    expect(simulateReading(0, "3").STATUS).toBe("3");
  });
});
