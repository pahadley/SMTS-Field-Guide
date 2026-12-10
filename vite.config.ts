// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import type { Plugin } from "vite";

const assets = readdirSync("src/assets")
  .filter((file) => file.endsWith(".asset.json"))
  .map((file) => {
    const asset = z.object({ url: z.string() }).parse(JSON.parse(readFileSync(join("src/assets", file), "utf8")));
    return { url: asset.url, revision: null };
  });

const cmcDataFiles = readdirSync("src/data/cmc").filter((file) => /^module-\d{2}\.json$/u.test(file));

const githubPages = process.env["GITHUB_PAGES"] === "true";
const base = githubPages ? process.env["PAGES_BASE_PATH"] ?? "/" : "/";

// Baked into the bundle at build time so the footer date is identical on the
// server and in the browser, and refreshes on every deploy.
const updatedOn = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date());
if (!base.startsWith("/") || !base.endsWith("/") || base.startsWith("//")) {
  throw new Error("PAGES_BASE_PATH must be an absolute path ending in /");
}
const pagesAssetPaths: Plugin = {
  name: "pages-asset-paths",
  enforce: "pre",
  transform(code: string, id: string): string | undefined {
    if (id.endsWith(".json") && code.includes("/__l5e/assets-v1/")) {
      return code.replaceAll("/__l5e/assets-v1/", `${base}__l5e/assets-v1/`);
    }
    return undefined;
  },
};

const cmcDataAssets: Plugin = {
  name: "cmc-data-assets",
  generateBundle(): void {
    for (const file of cmcDataFiles) {
      this.emitFile({
        type: "asset",
        fileName: `cmc-data/${file}`,
        source: readFileSync(join("src/data/cmc", file), "utf8"),
      });
    }
  },
};

export default defineConfig({
  // Prerender imports a fetch-compatible server entry. The node-server preset
  // starts a listener and exports {}, leaving failed prerender requests hanging.
  // Only .output/public is deployed; the Cloudflare worker itself is not.
  nitro: githubPages
    ? {
        preset: "cloudflare-module",
        cloudflare: { nodeCompat: true, deployConfig: true },
      }
    : true,
  vite: {
    base,
    define: { APP_UPDATED_ON: JSON.stringify(updatedOn) },
    plugins: [
      cmcDataAssets,
      ...(githubPages ? [pagesAssetPaths] : []),
      VitePWA({
        outDir: githubPages ? ".output/public" : "dist/client",
        filename: "sw.js",
        registerType: "autoUpdate",
        injectRegister: null,
        devOptions: { enabled: false },
        includeAssets: ["favicon.png", "apple-touch-icon.png", "icon-192.png", "icon-512.png"],
        manifest: {
          name: "SMTS Study Companion",
          short_name: "SMTS Study",
          description: "Offline TCCC, Prolonged Casualty Care, and Combat Medic/Corpsman curriculum study",
          start_url: base,
          scope: base,
          id: base,
          display: "standalone",
          background_color: "#0F1115",
          theme_color: "#0F1115",
          icons: [
            { src: `${base}icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
            { src: `${base}icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
          ],
        },
        workbox: {
          navigateFallback: null,
          additionalManifestEntries: assets.map((asset) => ({ revision: asset.revision, url: `${base}${asset.url.slice(1)}` })),
          globPatterns: ["**/*.{js,css,json,png,ico,webmanifest}"],
          runtimeCaching: [
            {
              urlPattern: ({ request, url }) =>
                request.mode === "navigate" && !url.pathname.startsWith("/~oauth"),
              handler: "NetworkFirst",
            },
            {
              urlPattern: ({ url }) =>
                url.origin === self.location.origin && url.pathname.startsWith("/assets/"),
              handler: "CacheFirst",
            },
          ],
        },
      }),
    ],
  },
  tanstackStart: {
    router: { basepath: base },
    pages: githubPages ? [{ path: "/" }, { path: "/quiz" }, { path: "/checklist" }, { path: "/cmc" }, { path: "/cmc/exam" }, { path: "/cmc/1" }] : [],
    prerender: { enabled: githubPages, autoStaticPathsDiscovery: false },
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
