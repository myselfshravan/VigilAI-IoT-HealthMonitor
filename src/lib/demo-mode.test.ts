import { describe, expect, it } from "vitest";
import { isDemoMode } from "./demo-mode";

describe("isDemoMode", () => {
  it.each([
    ["?demo", {}, true],
    ["?demo=1", {}, true],
    ["?demo=true", {}, true],
    ["?view=chart&demo=yes", {}, true],
    ["?demo=0", {}, false],
    ["?demo=false", {}, false],
    ["?demo=FALSE", {}, false],
    ["", {}, false],
    ["?other=1", {}, false],
    ["", { VITE_DEMO_MODE: "true" }, true],
    ["", { VITE_DEMO_MODE: "false" }, false],
    ["", { VITE_DEMO_MODE: "1" }, false],
    ["?demo=0", { VITE_DEMO_MODE: "true" }, true],
  ])("search %j with env %j -> %s", (search, env, expected) => {
    expect(isDemoMode(search, env)).toBe(expected);
  });
});
