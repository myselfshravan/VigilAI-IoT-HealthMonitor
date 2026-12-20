export interface DemoModeEnv {
  VITE_DEMO_MODE?: string;
}

/**
 * Demo mode streams simulated vitals instead of the Realtime Database, so the
 * dashboard runs without the ESP32 rig. It is opt-in, and on when either:
 * - the URL has `?demo` (any value except `0` or `false`), or
 * - the build sets `VITE_DEMO_MODE=true`. A demo build stays a demo: a URL
 *   parameter cannot switch it to live data.
 */
export function isDemoMode(search: string, env: DemoModeEnv): boolean {
  const demo = new URLSearchParams(search).get("demo");
  if (demo !== null && !["0", "false"].includes(demo.trim().toLowerCase())) {
    return true;
  }
  return env.VITE_DEMO_MODE === "true";
}
