import { access, copyFile, writeFile } from "node:fs/promises";

// Fail deployment rather than publish a directory containing only JavaScript.
await Promise.all(["index.html", "quiz/index.html", "checklist/index.html", "cmc/index.html", "cmc/exam/index.html", "cmc/1/index.html"].map(async (route): Promise<void> => { await access(`.output/public/${route}`); }));
await access(".output/public/sw.js");
await access(".output/public/manifest.webmanifest");
await copyFile(".output/public/index.html", ".output/public/404.html");
await writeFile(".output/public/.nojekyll", "");