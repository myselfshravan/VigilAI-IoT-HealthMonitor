import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
import { firebaseDatabase, rtdb } from "./firebase-mock";

const reading = {
  BPM: 72,
  SPO2: 98,
  Temp: 36.6,
  Pressure: 1009.5,
  Lat: 12.9716,
  Long: 77.5946,
  Compass: { X: 0.1, Y: 2.1, Z: 9.7 },
  Alert: 0,
  STATUS: "1",
};

describe("App on the live Firebase path", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    rtdb.root = reading;
    window.history.pushState({}, "", "/");
  });

  it("boots the dashboard and shows the latest reading from the database", async () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "VigilAI - Health Monitoring System" })
    ).toBeInTheDocument();
    expect(await screen.findByText("72 bpm")).toBeInTheDocument();
    expect(screen.getByText("98.0%")).toBeInTheDocument();
    expect(firebaseDatabase.onValue).toHaveBeenCalled();
    expect(screen.queryByText("DEMO · simulated vitals")).not.toBeInTheDocument();
  });

  it("sends the sensor-mode switch to the database with a PATCH", () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    render(<App />);

    fireEvent.click(screen.getByRole("radio", { name: "Temp" }));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/^https:\/\/[\w-]+\.firebaseio\.com\/\.json$/);
    expect(init).toMatchObject({ method: "PATCH", body: JSON.stringify({ STATUS: "2" }) });
    vi.unstubAllGlobals();
  });
});
