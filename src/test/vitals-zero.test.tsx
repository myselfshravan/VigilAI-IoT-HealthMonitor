import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "@/App";
import { rtdb } from "./firebase-mock";

describe("zero readings from the device", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
  });

  it("shows a real 0 (finger off the sensor) instead of a healthy-looking default", async () => {
    rtdb.root = {
      BPM: 0,
      SPO2: 0,
      Temp: 36.6,
      Pressure: 1009.5,
      Lat: 12.9716,
      Long: 77.5946,
      Compass: { X: 0, Y: 0, Z: 0 },
      Alert: 0,
      STATUS: "1",
    };

    render(<App />);

    expect(await screen.findByText("0 bpm")).toBeInTheDocument();
    expect(screen.getByText("0.0%")).toBeInTheDocument();
    expect(screen.queryByText("80 bpm")).not.toBeInTheDocument();
    expect(screen.queryByText("97.0%")).not.toBeInTheDocument();
  });

  it("still falls back to defaults when a field is missing", async () => {
    rtdb.root = { STATUS: "1" };

    render(<App />);

    expect(await screen.findByText("80 bpm")).toBeInTheDocument();
    expect(screen.getByText("97.0%")).toBeInTheDocument();
  });
});
