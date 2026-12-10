import { describe, expect, it } from "vitest";
import { collectPagesAssets, pagesAssets } from "../../tools/pages-assets";

const missingPicture = "/__l5e/assets-v1/44d9ae1c-9b73-4f82-9ae7-623888d9c19f/skill-post-tibial-step-01.webp";

describe("Pages asset inventory", () => {
  it("includes the posterior tibial picture that previously failed deployment", () => {
    expect(pagesAssets().map((asset) => asset.url)).toContain(missingPicture);
  });
  it("discovers step and original-page images without pointer files", () => {
    const page = "/__l5e/assets-v1/source-id/original.jpg";
    const assets = collectPagesAssets([], [JSON.stringify([{ steps: [{ image: missingPicture }], sourcePages: [page] }])]);
    expect(assets.map((asset) => asset.url)).toEqual([missingPicture, page]);
  });
  it("deduplicates references and preserves pointer validation metadata", () => {
    const pointer = { url: missingPicture, size: 123, content_type: "image/webp" };
    expect(collectPagesAssets([JSON.stringify(pointer)], [JSON.stringify({ image: missingPicture })])).toEqual([pointer]);
  });
  it("rejects paths that could escape the asset destination", () => {
    expect(() => collectPagesAssets([], [JSON.stringify({ image: "/__l5e/assets-v1/id/../../outside.webp" })])).toThrow();
  });
});