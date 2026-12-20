import { vi } from "vitest";

type Snapshot = { val: () => unknown };
type ValueListener = (snapshot: Snapshot) => void;

/**
 * In-memory stand-in for the Realtime Database root. A test sets `rtdb.root`
 * before rendering; every `onValue` subscriber receives it straight away.
 */
export const rtdb: { root: unknown } = { root: null };

export const firebaseApp = {
  initializeApp: vi.fn(() => ({ name: "vigilai-test" })),
};

export const firebaseDatabase = {
  getDatabase: vi.fn(() => ({})),
  ref: vi.fn((_database: unknown, path = "/") => ({ path })),
  onValue: vi.fn((_ref: unknown, listener: ValueListener) => {
    listener({ val: () => rtdb.root });
    return () => {};
  }),
  off: vi.fn(),
};

export const firebaseFirestore = {
  initializeFirestore: vi.fn(() => ({})),
  persistentLocalCache: vi.fn(() => ({})),
  persistentMultipleTabManager: vi.fn(() => ({})),
  collection: vi.fn(() => ({})),
  addDoc: vi.fn(async () => ({ id: "test-doc" })),
  Timestamp: { now: vi.fn(() => ({ seconds: 0, nanoseconds: 0 })) },
};
