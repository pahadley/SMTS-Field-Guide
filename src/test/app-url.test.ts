import { afterEach, describe, expect, it, vi } from "vitest";
import { appUrl } from "@/lib/app-url";

afterEach(() => { vi.unstubAllEnvs(); });
describe("GitHub Pages URL scope", () => {
  it("keeps assets and offline pages inside a repository site", () => {
    vi.stubEnv("BASE_URL", "/SMTS-Field-Guide/");
    expect(appUrl("favicon.png")).toBe("/SMTS-Field-Guide/favicon.png");
    expect(appUrl("/quiz/")).toBe("/SMTS-Field-Guide/quiz/");
    expect(appUrl("sw.js")).toBe("/SMTS-Field-Guide/sw.js");
    expect(appUrl("manifest.webmanifest")).toBe("/SMTS-Field-Guide/manifest.webmanifest");
    expect(appUrl("__l5e/assets-v1/picture.webp")).toBe("/SMTS-Field-Guide/__l5e/assets-v1/picture.webp");
  });
  it("keeps root hosting URLs unchanged", () => {
    vi.stubEnv("BASE_URL", "/");
    expect(appUrl("manifest.webmanifest")).toBe("/manifest.webmanifest");
    expect(appUrl("")).toBe("/");
  });
});