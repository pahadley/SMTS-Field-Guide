import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { z } from "zod";

const assetSchema = z.object({ url: z.string().startsWith("/__l5e/assets-v1/"), size: z.number().positive(), content_type: z.string() });
const origin = new URL(process.env["PAGES_ASSET_ORIGIN"] ?? "https://id-preview--88cdce62-e6be-4ffb-a4b1-d5fd8e4c0617.lovable.app");
if (origin.protocol !== "https:") { throw new Error("PAGES_ASSET_ORIGIN must use HTTPS"); }
const files = await readdir("src/assets");
await Promise.all(files.filter((name) => name.endsWith(".asset.json")).map(async (file): Promise<void> => {
  const asset = assetSchema.parse(JSON.parse(await readFile(join("src/assets", file), "utf8")));
  const response = await fetch(new URL(asset.url, origin), { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) { throw new Error(`Asset download failed for ${file}: ${response.status}`); }
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length !== asset.size || response.headers.get("content-type")?.startsWith(asset.content_type) !== true) {
    throw new Error(`Unexpected asset response for ${file}`);
  }
  const destination = join("public", asset.url.slice(1));
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, bytes);
}));