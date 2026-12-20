import type { HealthData } from "@/components/MockDataProvider";

/** One simulated device reading: everything but the provider's timestamp and id. */
export type SimulatedReading = Omit<HealthData, "timestamp" | "id">;

/** A simulated fall fires on ticks 15-19 of every 60 (one tick per second by default). */
export const FALL_PERIOD_TICKS = 60;
export const FALL_START_TICK = 15;
export const FALL_LENGTH_TICKS = 5;

/** Neutral fixed location (Bengaluru city centre). */
export const DEMO_LOCATION = { Lat: 12.9716, Long: 77.5946 } as const;

const SEED = 0x5eed;

/**
 * Deterministic pseudo-random number in [0, 1) for a (tick, channel) pair:
 * a seeded hash of the pair, finished with mulberry32's output mix.
 */
function random(tick: number, channel: number): number {
  let t = (Math.imul(tick, 0x9e3779b1) ^ Math.imul(channel + 1, 0x85ebca77) ^ SEED) >>> 0;
  t = (t + 0x6d2b79f5) >>> 0;
  let r = Math.imul(t ^ (t >>> 15), t | 1);
  r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
  return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
}

/** Symmetric noise in [-amplitude, amplitude). */
const jitter = (tick: number, channel: number, amplitude: number) =>
  (random(tick, channel) * 2 - 1) * amplitude;

/** A slow wave, so values drift like a real body instead of jumping. */
const wave = (tick: number, period: number, amplitude: number, phase = 0) =>
  amplitude * Math.sin((2 * Math.PI * tick) / period + phase);

const round = (value: number, decimals: number) => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

export const isFallTick = (tick: number) => {
  const inCycle = tick % FALL_PERIOD_TICKS;
  return inCycle >= FALL_START_TICK && inCycle < FALL_START_TICK + FALL_LENGTH_TICKS;
};

/**
 * Simulated vitals for a given tick. Pure and deterministic: the same tick and
 * status always give the same reading. Values stay inside the dashboard's
 * normal bands (heart rate about 65-79 bpm, SpO2 96-99 %, 36.4-36.9 °C,
 * 1002-1006 hPa). During a fall window the accelerometer's Y axis jumps above
 * 3, the dashboard's fall threshold, and the reading carries `fallalert: 1`.
 * `STATUS` echoes the sensor mode, as the device does.
 */
export function simulateReading(tick: number, status: string): SimulatedReading {
  const falling = isFallTick(tick);

  return {
    BPM: round(72 + wave(tick, 40, 5) + jitter(tick, 0, 2), 0),
    SPO2: round(97.5 + wave(tick, 90, 1, 1) + jitter(tick, 1, 0.4), 1),
    Temp: round(36.65 + wave(tick, 120, 0.15, 2) + jitter(tick, 2, 0.05), 2),
    Pressure: round(1004 + wave(tick, 300, 1.5, 3) + jitter(tick, 3, 0.3), 2),
    ...DEMO_LOCATION,
    Compass: falling
      ? {
          X: round(1.2 + jitter(tick, 4, 0.4), 2),
          Y: round(3.6 + jitter(tick, 5, 0.4), 2),
          Z: round(7.5 + jitter(tick, 6, 0.5), 2),
        }
      : {
          X: round(jitter(tick, 4, 0.08), 2),
          Y: round(2 + jitter(tick, 5, 0.1), 2),
          Z: round(9.8 + jitter(tick, 6, 0.08), 2),
        },
    fallalert: falling ? 1 : 0,
    STATUS: status,
  };
}
