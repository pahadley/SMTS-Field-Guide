import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import {
  Search,
  ChevronDown,
  ArrowUpRight,
  Brain,
  ListChecks,
  BookOpen,
  ShieldCheck,
  Crosshair,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PhaseTabs } from "@/components/phase-tabs";
import { SourceViewer } from "@/components/source-viewer";
import { useStudy } from "@/components/study-context";
import { filterProtocols } from "@/lib/guide";
import type { Phase } from "@/lib/guide";
import { SearchText } from "@/components/search-text";
import { rehypeSearchHighlight, sectionExpanded } from "@/lib/search-highlight";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Quick Reference | SMTS Study Companion" },
      {
        name: "description",
        content:
          "Search the 01 May 2026 TCCC guidelines by phase of care, with original-source reference pages.",
      },
      { property: "og:title", content: "Quick Reference | SMTS Study Companion" },
      {
        property: "og:description",
        content: "Tactical Combat Casualty Care guidelines, organized by phase of care.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [phase, setPhase] = useState<Phase>("field");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [closedSearchSections, setClosedSearchSections] = useState<ReadonlyArray<string>>([]);
  const { pulse } = useStudy();
  const protocols = filterProtocols(phase, search);
  return (
    <>
      <div className="page-heading flex items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="title-rule" />
          <div>
            <div className="eyebrow mb-2">The essentials. Within reach.</div>
            <h1 className="display-title">
              Quick Reference<span className="text-primary">.</span>
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">Tactical Combat Casualty Care</p>
          </div>
        </div>
        <div className="hidden text-right sm:block">
          <div className="mb-1 flex items-center justify-end gap-2 text-xs text-olive">
            <span className="size-1.5 rounded-full bg-olive" />
            2026 GUIDELINES
          </div>
          <p className="text-xs text-muted-foreground">01 May 2026 edition</p>
        </div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section>
          <div className="search-field">
            <Search className="size-5 shrink-0 text-muted-foreground" />
            <input
              aria-label="Search guidelines"
              placeholder="Search protocols, medications, criteria…"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setClosedSearchSections([]);
              }}
            />
            {search.length > 0 ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Clear search"
                onClick={() => {
                  setSearch("");
                }}
              >
                <X />
              </Button>
            ) : (
              <span className="hidden text-xs text-muted-foreground sm:block">SEARCH</span>
            )}
          </div>
          <div className="mt-4">
            <PhaseTabs
              value={phase}
              onChange={(next) => {
                setPhase(next);
                setOpen(null);
                setClosedSearchSections([]);
                pulse();
              }}
            />
          </div>
          <div className="mb-4 mt-7 flex items-center justify-between">
            <h2 className="eyebrow flex items-center gap-2">
              <Crosshair className="size-3.5" />
              {phase === "field"
                ? "Tactical Field Care"
                : phase === "fire"
                  ? "Care Under Fire / Threat"
                  : "Tactical Evacuation Care"}
            </h2>
            <span className="text-xs text-muted-foreground">
              {protocols.length} {protocols.length === 1 ? "section" : "sections"}
            </span>
          </div>
          <div className="protocol-grid">
            {protocols.map((protocol) => {
              const expanded = sectionExpanded(search, protocol.id, open, closedSearchSections);
              return (
              <article
                key={protocol.id}
                className="protocol-card"
                data-tone={protocol.tone}
                data-open={expanded}
              >
                <Button
                  variant="ghost"
                  className="protocol-toggle"
                  aria-expanded={expanded}
                  onClick={() => {
                    if (search.trim().length > 0) {
                      setClosedSearchSections(expanded ? [...closedSearchSections, protocol.id] : closedSearchSections.filter((id) => id !== protocol.id));
                    } else {
                      setOpen(expanded ? null : protocol.id);
                    }
                    pulse();
                  }}
                >
                  <span className="step-badge">{protocol.badge}</span>
                  <span className="ml-3 min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold leading-snug">
                      <SearchText text={protocol.title} query={search} />
                    </span>
                    <span className="mt-2 block text-xs font-normal text-muted-foreground">
                      TCCC ·{" "}
                      {protocol.pages.length === 1
                        ? `Page ${protocol.pages[0]}`
                        : `Pages ${protocol.pages[0]}–${protocol.pages.at(-1)}`}
                    </span>
                  </span>
                  <ChevronDown
                    className={
                      expanded
                        ? "ml-2 rotate-180 text-muted-foreground"
                        : "ml-2 text-muted-foreground"
                    }
                  />
                </Button>
                {expanded ? (
                  <div className="protocol-body">
                    <div className="clinical-copy">
                      <ReactMarkdown rehypePlugins={[[rehypeSearchHighlight, { query: search }]]}>{protocol.body}</ReactMarkdown>
                    </div>
                    <div className="mt-4 border-t border-border pt-3">
                      <SourceViewer pageNumbers={protocol.pages} compact />
                    </div>
                  </div>
                ) : null}
              </article>
            ); })}
          </div>
          {protocols.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <Search className="mx-auto mb-3 size-6" />
              <p>No matching sections in this phase.</p>
              <Button
                variant="link"
                onClick={() => {
                  setSearch("");
                }}
              >
                Clear search
              </Button>
            </div>
          ) : null}
        </section>
        <aside className="hidden lg:block">
          <div className="study-panel">
            <div className="mb-5 flex items-center gap-2 text-primary">
              <Brain className="size-5" />
              <h2 className="font-semibold text-foreground">Stay sharp.</h2>
            </div>
            <p className="font-display text-3xl leading-tight">
              KNOW IT.
              <br />
              RECALL IT.
              <br />
              <span className="text-primary">BE READY.</span>
            </p>
            <div className="my-6 border-t border-border" />
            <Button asChild className="w-full justify-between">
              <Link to="/quiz/">
                Start a study session <ArrowUpRight />
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="mt-2 w-full justify-between text-muted-foreground"
            >
              <Link to="/checklist/">
                Practice a walkthrough <ListChecks />
              </Link>
            </Button>
          </div>
          <div className="sidebar-block">
            <div className="mb-3 flex items-center gap-2">
              <BookOpen className="size-4 text-cyan" />
              <h3 className="text-sm font-semibold">The source of truth</h3>
            </div>
            <p className="mb-3 text-xs leading-relaxed text-muted-foreground">
              Committee on Tactical Combat Casualty Care
              <br />
              Guidelines · 01 May 2026
            </p>
            <SourceViewer />
          </div>
          <div className="sidebar-block border-b-0">
            <ShieldCheck className="mb-3 size-5 text-olive" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              For learning. For preparation.
              <br />
              Always guided by clinical judgment.
            </p>
          </div>
        </aside>
      </div>
      <div className="mt-6 lg:hidden">
        <SourceViewer />
      </div>
    </>
  );
}
