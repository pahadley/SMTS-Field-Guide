import { SKIP, visit } from "unist-util-visit";
import type { VisitorResult } from "unist-util-visit";
import type { Root, ElementContent } from "hast";

interface SearchPart {
  readonly text: string;
  readonly matched: boolean;
}

export function searchParts(text: string, query: string): Array<SearchPart> {
  const term = query.trim().toLowerCase();
  if (term.length === 0) { return [{ text, matched: false }]; }
  const normalized = text.toLowerCase();
  const parts: Array<SearchPart> = [];
  let start = 0;
  let match = normalized.indexOf(term, start);
  while (match !== -1) {
    if (match > start) { parts.push({ text: text.slice(start, match), matched: false }); }
    parts.push({ text: text.slice(match, match + term.length), matched: true });
    start = match + term.length;
    match = normalized.indexOf(term, start);
  }
  if (start < text.length) { parts.push({ text: text.slice(start), matched: false }); }
  return parts;
}

export function sectionExpanded(query: string, id: string, open: string | null, closedSearchSections: ReadonlyArray<string>): boolean {
  return query.trim().length > 0 ? !closedSearchSections.includes(id) : open === id;
}

export function rehypeSearchHighlight({ query }: { readonly query: string }): (tree: Root) => void {
  return (tree: Root): void => {
    if (query.trim().length === 0) { return; }
    visit(tree, "text", (node, index, parent): VisitorResult => {
      if (parent === undefined || index === undefined || (parent.type === "element" && parent.tagName === "mark")) { return; }
      const parts = searchParts(node.value, query);
      if (!parts.some((part) => part.matched)) { return; }
      const replacements: Array<ElementContent> = parts.map((part) => part.matched
        ? { type: "element", tagName: "mark", properties: { className: ["search-match"] }, children: [{ type: "text", value: part.text }] }
        : { type: "text", value: part.text });
      parent.children.splice(index, 1, ...replacements);
      return [SKIP, index + replacements.length];
    });
  };
}