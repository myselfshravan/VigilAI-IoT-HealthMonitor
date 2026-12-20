import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
import { simulateReading } from "@/lib/vitals-simulator";
import { firebaseDatabase, firebaseFirestore } from "./firebase-mock";

const bpmText = (tick: number) => `${simulateReading(tick, "1").BPM} bpm`;

describe("App in demo mode (/?demo)", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    window.history.pushState({}, "", "/?demo");
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("streams simulated vitals under a DEMO badge and never touches Firebase", () => {
    render(<App />);

    expect(screen.getByText("DEMO · simulated vitals")).toBeInTheDocument();
    // The first reading is immediate, like the live path's initial snapshot.
    expect(screen.getByText(bpmText(0))).toBeInTheDocument();

    // One reading per second after that.
    expect(bpmText(3)).not.toBe(bpmText(0));
    act(() => {
      vi.advanceTimersByTime(3_000);
    });
    expect(screen.getByText(bpmText(3))).toBeInTheDocument();
    expect(screen.queryByText("Fall Detected!")).not.toBeInTheDocument();

    // The simulated fall starts on tick 15.
    act(() => {
      vi.advanceTimersByTime(12_000);
    });
    expect(screen.getByText("Fall Detected!")).toBeInTheDocument();

    expect(firebaseDatabase.onValue).not.toHaveBeenCalled();
    expect(firebaseFirestore.addDoc).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("switches the sensor mode locally instead of writing to the database", () => {
    render(<App />);
    expect(screen.getByRole("radio", { name: "BPM" })).toHaveAttribute("data-state", "on");

    fireEvent.click(screen.getByRole("radio", { name: "Temp" }));

    expect(screen.getByRole("radio", { name: "Temp" })).toHaveAttribute("data-state", "on");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("disables the Firestore backup switch", () => {
    render(<App />);

    expect(screen.getByRole("switch", { name: "Enable Backup" })).toBeDisabled();
  });
});
