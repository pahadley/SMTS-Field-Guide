import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

const assetUrlSchema = z.string().regex(/^\/__l5e\/assets-v1\/[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/u);
const pointerSchema = z.object({ url: assetUrlSchema, size: z.number().positive(), content_type: z.string() });

export interface PagesAsset {
  readonly url: string;
  readonly size?: number;
  readonly content_type?: string;
}

export function collectPagesAssets(pointerContents: ReadonlyArray<string>, skillContents: ReadonlyArray<string>): Array<PagesAsset> {
  const assets = new Map<string, PagesAsset>();
  for (const content of pointerContents) {
    const asset = pointerSchema.parse(JSON.parse(content));
    assets.set(asset.url, asset);
  }
  for (const content of skillContents) {
    for (const match of content.matchAll(/\/__l5e\/assets-v1\/[^"\s]+/gu)) {
      const url = assetUrlSchema.parse(match[0]);
      if (!assets.has(url)) {
        assets.set(url, { url });
      }
    }
  }
  return Array.from(assets.values());
}

export function pagesAssets(): Array<PagesAsset> {
  const pointers = readdirSync("src/assets").filter((file) => file.endsWith(".asset.json"))
    .map((file) => readFileSync(join("src/assets", file), "utf8"));
  const skills = readdirSync("src/data/skills").filter((file) => file.endsWith(".json"))
    .map((file) => readFileSync(join("src/data/skills", file), "utf8"));
  return collectPagesAssets(pointers, skills);
}