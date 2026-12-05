import { describe, expect, it } from "vitest";
import { searchParts, sectionExpanded } from "@/lib/search-highlight";

describe("Guideline search", () => {
  it("automatically expands matching sections while a search is active", () => {
    expect(sectionExpanded("tourniquet", "hemorrhage", null, [])).toBe(true);
    expect(sectionExpanded("", "hemorrhage", null, [])).toBe(false);
    expect(sectionExpanded("tourniquet", "hemorrhage", null, ["hemorrhage"])).toBe(false);
  });
  it("finds all matching characters without changing original case or wording", () => {
    const parts = searchParts("Tourniquet and tourniquet", "TOURN");
    expect(parts.filter((part) => part.matched).map((part) => part.text)).toEqual(["Tourn", "tourn"]);
    expect(parts.map((part) => part.text).join("")).toBe("Tourniquet and tourniquet");
  });
  it("treats punctuation literally and ignores empty searches", () => {
    expect(searchParts("a [b] and a.b", "[b]").filter((part) => part.matched).map((part) => part.text)).toEqual(["[b]"]);
    expect(searchParts("a [b] and a.b", "a.b").filter((part) => part.matched).map((part) => part.text)).toEqual(["a.b"]);
    expect(searchParts("Original text", "   ")).toEqual([{ text: "Original text", matched: false }]);
  });
});