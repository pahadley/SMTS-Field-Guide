import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

export function pagesBasePath(enabled: boolean, configuredPath?: string): string {
  const base = enabled ? configuredPath ?? "/SMTS-Field-Guide/" : "/";
  if (!base.startsWith("/") || !base.endsWith("/") || base.startsWith("//") || base.includes("..")) {
    throw new Error("PAGES_BASE_PATH must be an absolute path ending in /");
  }
  return base;
}

export function pagesRoutes(): Array<string> {
  const schema = z.array(z.object({ skillId: z.string().regex(/^[A-Za-z0-9-]+$/u) }));
  const cards = readdirSync("src/data/skills")
    .filter((file) => file.endsWith(".json"))
    .flatMap((file) => schema.parse(JSON.parse(readFileSync(join("src/data/skills", file), "utf8"))));
  return ["/", "/quiz", "/skills", ...cards.map((card) => `/skills/${card.skillId}`)];
}

export function pagesAssetPattern(base: string): RegExp {
  const escaped = base.replaceAll(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`);
  return new RegExp(`^https?://[^/]+${escaped}assets/[^/?]+-[A-Za-z0-9_-]{8,}\\.(?:js|css|woff2?)(?:\\?.*)?$`, "u");
}

export function pagesNavigationPattern(base: string): RegExp {
  const escaped = base.replaceAll(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`);
  return new RegExp(`^https?://[^/]+${escaped}(?!~oauth(?:/|\\?|$))(?:[^/.?#]+/)*[^/.?#]*(?:\\?.*)?$`, "u");
}