import { useEffect } from "react";
import type { ReactElement, ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { BookOpen, Brain, GraduationCap, ListChecks, Vibrate, ShieldCheck } from "lucide-react";
import logo from "@/assets/smts-logo-transparent.png.asset.json";
import { useStudy } from "./study-context";
import { sources, sourceIds } from "@/lib/sources";
import { appUpdatedOn } from "@/lib/app-updated";

export function AppShell({ children }: { readonly children: ReactNode }): ReactElement {
  const { pathname } = useLocation();
  const { haptics, toggleHaptics, source, setSource, progressReady, pulse } = useStudy();
  const cmcArea = pathname.replace(/\/$/u, "").startsWith("/cmc");
  useEffect(() => {
    async function initializeOffline(): Promise<void> {
      if ("serviceWorker" in navigator) {
        const { prepareOffline } = await import("@/lib/offline");
        prepareOffline();
      }
    }
    void initializeOffline();
  }, []);
  return (
    <>
      <header className="app-header">
        <div className="shell-width flex h-20 items-center justify-between gap-4">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <img src={logo.url} alt="Soldier Medic Training Site logo" className="brand-logo" />
            <div>
              <div className="brand-title font-display text-xl font-semibold leading-none">
                SMTS <span className="text-primary">STUDY COMPANION</span>
              </div>
              <div className="eyebrow mt-1.5 hidden sm:block">
                From the Line. For the Line.
              </div>
            </div>
          </Link>
          <label
            className="flex shrink-0 cursor-pointer items-center gap-2 text-xs text-muted-foreground"
            title="Haptic feedback"
          >
            <Vibrate className="size-4" />
            <span className="hidden sm:inline">Haptics</span>
            <input
              type="checkbox"
              {...{ switch: "" }}
              aria-label="Haptics"
              checked={haptics}
              onChange={toggleHaptics}
              className="h-4 w-4 accent-primary"
            />
            <span className="text-foreground">{haptics ? "On" : "Off"}</span>
          </label>
        </div>
      </header>
      <main className="shell-width">
        {cmcArea ? null : (
          <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 sm:flex">
            <span className="eyebrow">Guideline</span>
            <div className="phase-bar" role="group" aria-label="Guideline source">
              {sourceIds.map((id) => (
                <button
                  key={id}
                  type="button"
                  className="phase-button"
                  disabled={!progressReady}
                  data-active={source.id === id}
                  aria-pressed={source.id === id}
                  onClick={() => {
                    setSource(id);
                    pulse();
                  }}
                >
                  <span className="font-semibold">{sources[id].short}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {children}
        <footer className="page-footer">
          <ShieldCheck className="mx-auto mb-2 size-4" />
          Educational reference tool only. Always verify against institutional protocols and
          clinical judgment.<div className="mt-2">{cmcArea ? "TCCC-CMC Curriculum (JTS/DHA)" : `${source.name} · ${source.edition}`}</div>
          {appUpdatedOn.length > 0 ? (
            <div className="footer-updated">Last updated {appUpdatedOn}</div>
          ) : null}
        </footer>
      </main>
      <nav className="mode-nav" aria-label="Study modes">
        <div className="mode-nav-inner">
          <Link to="/" className="mode-link" data-active={pathname === "/"}>
            <BookOpen className="size-5" />
            Quick Reference
          </Link>
          <Link to="/cmc/" className="mode-link" data-active={cmcArea}>
            <GraduationCap className="size-5" />
            CMC Modules
          </Link>
          <Link to="/quiz/" className="mode-link" data-active={pathname.replace(/\/$/u, "").endsWith("/quiz")}>
            <Brain className="size-5" />
            Active Recall
          </Link>
          <Link to="/checklist/" className="mode-link" data-active={pathname.replace(/\/$/u, "").endsWith("/checklist")}>
            <ListChecks className="size-5" />
            Walkthrough
          </Link>
        </div>
      </nav>
    </>
  );
}
