import { afterEach, describe, expect, it, vi } from "vitest";
import { appUrl } from "@/lib/app-url";

afterEach(() => { vi.unstubAllEnvs(); });
describe("GitHub Pages URL scope", () => {
  it("keeps assets and offline pages inside a repository site", () => {
    vi.stubEnv("BASE_URL", "/smts-study/");
    expect(appUrl("favicon.png")).toBe("/smts-study/favicon.png");
    expect(appUrl("/quiz/")).toBe("/smts-study/quiz/");
    expect(appUrl("sw.js")).toBe("/smts-study/sw.js");
  });
  it("keeps root hosting URLs unchanged", () => {
    vi.stubEnv("BASE_URL", "/");
    expect(appUrl("manifest.webmanifest")).toBe("/manifest.webmanifest");
    expect(appUrl("")).toBe("/");
  });
});