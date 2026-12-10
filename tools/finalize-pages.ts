import { access, copyFile, writeFile } from "node:fs/promises";

// Fail deployment rather than publish a directory containing only JavaScript.
await Promise.all(["index.html", "quiz/index.html", "skills/index.html", "skills/TCCC-CMC-SC-01/index.html", "skill-data/sc-01-one-handed-tourniquet.json"].map(async (route): Promise<void> => { await access(`.output/public/${route}`); }));
await access(".output/public/sw.js");
await access(".output/public/manifest.webmanifest");
await copyFile(".output/public/index.html", ".output/public/404.html");
await writeFile(".output/public/.nojekyll", "");