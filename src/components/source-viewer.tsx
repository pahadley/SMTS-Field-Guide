import { useState } from "react";
import type { ReactElement } from "react";
import { FileText, ZoomIn, ZoomOut, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useStudy } from "@/components/study-context";

export function SourceViewer({
  pageNumbers = [1],
  compact = false,
}: {
  readonly pageNumbers?: ReadonlyArray<number>;
  readonly compact?: boolean;
}): ReactElement {
  const { source } = useStudy();
  const { pages } = source;
  const [page, setPage] = useState(pageNumbers[0] ?? 1);
  const [zoom, setZoom] = useState(false);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          <FileText className="size-4" />
          {compact ? `Source · p. ${pageNumbers.join(", ")}` : "View original guidelines"}
          <ExternalLink className="size-3" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] max-w-4xl overflow-y-auto border-border bg-card p-5">
        <DialogTitle>Original {source.name}</DialogTitle>
        <DialogDescription>{source.edition} · Page {page} of {pages.length}</DialogDescription>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Source page"
            value={page}
            onChange={(event) => {
              setPage(Number(event.target.value));
              setZoom(false);
            }}
            className="h-10 rounded-md border border-border bg-background px-3"
          >
            {pages.map((_url, index) => (
              <option key={index} value={index + 1}>
                Page {index + 1}
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            size="icon"
            aria-label={zoom ? "Zoom out" : "Zoom in"}
            onClick={() => {
              setZoom(!zoom);
            }}
          >
            {zoom ? <ZoomOut /> : <ZoomIn />}
          </Button>
          <Button asChild variant="ghost">
            <a href={source.pdfUrl} target="_blank" rel="noreferrer">
              PDF <ExternalLink />
            </a>
          </Button>
        </div>
        <div className="overflow-auto">
          <img
            src={pages[page - 1]}
            alt={`Original ${source.short} guideline page ${page}`}
            className={zoom ? "max-w-none w-[1400px]" : "source-image"}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
