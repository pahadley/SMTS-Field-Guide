import { describe, expect, it } from "vitest";
import { skillCards } from "@/data/skills";
import { pagesAssetPattern, pagesBasePath, pagesNavigationPattern, pagesRoutes } from "../../tools/pages-config";

describe("Renamed GitHub Pages deployment", () => {
  it("defaults Pages builds to the renamed repository without changing Lovable hosting", () => {
    expect(pagesBasePath(true)).toBe("/SMTS-Field-Guide/");
    expect(pagesBasePath(false, "/SMTS-Field-Guide/")).toBe("/");
    expect(pagesBasePath(true, "/")).toBe("/");
    expect(() => pagesBasePath(true, "//SMTS-Field-Guide/")).toThrow();
  });
  it("prerenders every individual Skill Card for direct links and refreshes", () => {
    const routes = pagesRoutes();
    expect(routes).toHaveLength(skillCards.length + 3);
    for (const card of skillCards) {
      expect(routes).toContain(`/skills/${card.skillId}`);
    }
  });
  it("matches only hashed assets under the new repository scope", () => {
    const pattern = pagesAssetPattern("/SMTS-Field-Guide/");
    expect(pattern.test("https://pahadley.github.io/SMTS-Field-Guide/assets/app-Ab123456.js")).toBe(true);
    expect(pattern.test("https://pahadley.github.io/assets/app-Ab123456.js")).toBe(false);
    expect(pattern.test("https://pahadley.github.io/SMTS-Field-Guide/assets/app.js")).toBe(false);
  });
  it("keeps offline navigations in the new scope and excludes OAuth", () => {
    const pattern = pagesNavigationPattern("/SMTS-Field-Guide/");
    expect(pattern.test("https://pahadley.github.io/SMTS-Field-Guide/quiz/")).toBe(true);
    expect(pattern.test("https://pahadley.github.io/another-app/quiz/")).toBe(false);
    expect(pattern.test("https://pahadley.github.io/SMTS-Field-Guide/~oauth/callback")).toBe(false);
    expect(pattern.test("https://pahadley.github.io/SMTS-Field-Guide/assets/app-Ab123456.js")).toBe(false);
  });
});