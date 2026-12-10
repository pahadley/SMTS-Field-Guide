import { access, copyFile, readFile, writeFile } from "node:fs/promises";
import { z } from "zod";
import { pagesBasePath, pagesRoutes } from "./pages-config";
import { pagesAssets } from "./pages-assets";

// Fail deployment rather than publish a directory containing only JavaScript.
await Promise.all(pagesRoutes().map(async (route): Promise<void> => {
  const html = await readFile(`.output/public${route === "/" ? "" : route}/index.html`, "utf8");
  const base = pagesBasePath(true, process.env["PAGES_BASE_PATH"]);
  await Promise.all(Array.from(html.matchAll(/(?:src|href)="(\/[^"]*)"/gu), async (match): Promise<void> => {
    const url = match[1];
    if (url === undefined || !url.startsWith(base)) {
      throw new Error(`Page ${route} contains a URL outside its Pages scope: ${url}`);
    }
    const path = decodeURIComponent(url.slice(base.length).split(/[?#]/u)[0] ?? "");
    await access(`.output/public/${path}${path.endsWith("/") || path === "" ? "index.html" : ""}`);
  }));
}));
await access(".output/public/skill-data/sc-01-one-handed-tourniquet.json");
await access(".output/public/sw.js");
await Promise.all(pagesAssets().map(async (asset): Promise<void> => {
  await access(`.output/public${asset.url}`);
}));
const base = pagesBasePath(true, process.env["PAGES_BASE_PATH"]);
const manifest = z.object({
  start_url: z.literal(base), scope: z.literal(base), id: z.literal(base),
  icons: z.array(z.object({ src: z.string().startsWith(base) })).min(2),
}).parse(JSON.parse(await readFile(".output/public/manifest.webmanifest", "utf8")));
await Promise.all(manifest.icons.map(async (icon): Promise<void> => {
  await access(`.output/public/${icon.src.slice(base.length)}`);
}));
await copyFile(".output/public/index.html", ".output/public/404.html");
await writeFile(".output/public/.nojekyll", "");