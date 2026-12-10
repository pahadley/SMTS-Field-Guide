import { QueryClient } from "@tanstack/react-query";
import { createRouter, createMemoryHistory, rootRouteId } from "@tanstack/react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { getRouter } from "@/router";
import { routeTree } from "@/routeTree.gen";

afterEach(() => {
  vi.unstubAllEnvs();
});

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
  it("uses repository-prefixed directory URLs for every static page", () => {
    vi.stubEnv("BASE_URL", "/smts-study/");
    for (const path of ["/", "/quiz", "/checklist", "/cmc", "/cmc/exam"]) {
      const expectedPath = `/smts-study${path === "/" ? "/" : `${path}/`}`;
      const history = createMemoryHistory({ initialEntries: [expectedPath] });
      const router = getRouter();
      router.update({ history, context: { queryClient: new QueryClient() } });
      expect(router.matchRoutes(router.latestLocation.pathname).at(-1)?.routeId).toBe(path === "/cmc" ? "/cmc/" : path);
      expect(router.buildLocation({ to: path }).publicHref).toBe(expectedPath);
    }
  });
  it("routes an individual CMC module number", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes("/cmc/1/");
    expect(matches.at(-1)?.routeId).toBe("/cmc/$moduleNumber");
  });
});
