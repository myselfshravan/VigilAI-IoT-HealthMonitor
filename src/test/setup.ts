import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// The data provider initialises Firebase as soon as it is imported. Tests never
// touch the network: every Firebase module the app uses is an in-memory fake.
vi.mock("firebase/app", async () => (await import("./firebase-mock")).firebaseApp);
vi.mock("firebase/database", async () => (await import("./firebase-mock")).firebaseDatabase);
vi.mock("firebase/firestore", async () => (await import("./firebase-mock")).firebaseFirestore);

// Browser APIs the app uses that jsdom does not implement:
// matchMedia (hooks/use-mobile), ResizeObserver (Recharts, Radix), scrollIntoView (Chat, Voice).
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
});

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;

Element.prototype.scrollIntoView ??= function scrollIntoView() {};

afterEach(() => {
  cleanup();
});
