import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pagesAssets } from "./pages-assets";

const origin = new URL(process.env["PAGES_ASSET_ORIGIN"] ?? "https://id-preview--88cdce62-e6be-4ffb-a4b1-d5fd8e4c0617.lovable.app");
if (origin.protocol !== "https:") { throw new Error("PAGES_ASSET_ORIGIN must use HTTPS"); }
await Promise.all(pagesAssets().map(async (asset): Promise<void> => {
  const response = await fetch(new URL(asset.url, origin), { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) { throw new Error(`Asset download failed for ${asset.url}: ${response.status}`); }
  const bytes = new Uint8Array(await response.arrayBuffer());
  const contentType = response.headers.get("content-type") ?? "";
  if (bytes.length === 0 || (asset.size !== undefined && bytes.length !== asset.size)
    || (asset.content_type !== undefined && !contentType.startsWith(asset.content_type))
    || (asset.content_type === undefined && !contentType.startsWith("image/"))) {
    throw new Error(`Unexpected asset response for ${asset.url}`);
  }
  const destination = join("public", asset.url.slice(1));
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, bytes);
}));