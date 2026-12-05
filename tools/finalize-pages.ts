import { access, copyFile, writeFile } from "node:fs/promises";

// Fail deployment rather than publish a directory containing only JavaScript.
await Promise.all(["index.html", "quiz/index.html", "checklist/index.html"].map(async (route): Promise<void> => { await access(`dist/client/${route}`); }));
await access("dist/client/sw.js");
await access("dist/client/manifest.webmanifest");
await copyFile("dist/client/index.html", "dist/client/404.html");
await writeFile("dist/client/.nojekyll", "");