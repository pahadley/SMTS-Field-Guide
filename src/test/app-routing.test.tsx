import { QueryClient } from "@tanstack/react-query";
import { createRouter, createMemoryHistory, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
  it("matches all three pages under a GitHub repository path", () => {
    for (const path of ["/", "/quiz", "/checklist"]) {
      const history = createMemoryHistory({ initialEntries: [`/smts-study${path}`] });
      const router = createRouter({ routeTree, history, basepath: "/smts-study/", context: { queryClient: new QueryClient() } });
      expect(router.matchRoutes(router.latestLocation.pathname).at(-1)?.routeId).toBe(path);
      expect(router.buildLocation({ to: path }).publicHref).toBe(`/smts-study${path}`);
    }
  });
});
