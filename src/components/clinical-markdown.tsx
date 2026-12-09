import type { ReactElement } from "react";
import ReactMarkdown from "react-markdown";
import { rehypeSearchHighlight } from "@/lib/search-highlight";
import type { StudySource } from "@/lib/sources";

const pagePrefix = "source-page:";

export function sourcePageUrl(source: StudySource, url: string): string {
  if (!url.startsWith(pagePrefix)) { return url; }
  return source.pages[Number(url.slice(pagePrefix.length)) - 1] ?? "";
}

export function ClinicalMarkdown({
  source,
  body,
  query = "",
}: {
  readonly source: StudySource;
  readonly body: string;
  readonly query?: string;
}): ReactElement {
  return (
    <ReactMarkdown
      rehypePlugins={[[rehypeSearchHighlight, { query }]]}
      urlTransform={(url) => sourcePageUrl(source, url)}
      components={{
        img: ({ src, alt }) => (
          <span className="my-4 block overflow-hidden rounded-md border border-border bg-background">
            <img src={src} alt={alt ?? ""} loading="lazy" className="w-full" />
            <span className="block bg-card px-3 py-2 text-xs text-muted-foreground">{alt}</span>
          </span>
        ),
      }}
    >
      {body}
    </ReactMarkdown>
  );
}
