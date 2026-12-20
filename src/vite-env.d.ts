/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "true" builds a demo: simulated vitals, no Firebase reads or writes. */
  readonly VITE_DEMO_MODE?: string;
}
