import type { ReactElement } from "react";
import { searchParts } from "@/lib/search-highlight";

export function SearchText({ text, query }: { readonly text: string; readonly query: string }): ReactElement {
  return <>{searchParts(text, query).map((part, index) => part.matched
    ? <mark key={index} className="search-match">{part.text}</mark>
    : <span key={index}>{part.text}</span>)}</>;
}