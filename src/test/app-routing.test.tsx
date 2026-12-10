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
    vi.stubEnv("BASE_URL", "/SMTS-Field-Guide/");
    for (const path of ["/", "/quiz", "/skills"]) {
      const expectedPath = `/SMTS-Field-Guide${path === "/" ? "/" : `${path}/`}`;
      const history = createMemoryHistory({ initialEntries: [expectedPath] });
      const router = getRouter();
      router.update({ history, context: { queryClient: new QueryClient() } });
      expect(router.matchRoutes(router.latestLocation.pathname).at(-1)?.routeId).toBe(path === "/skills" ? "/skills/" : path);
      expect(router.buildLocation({ to: path }).publicHref).toBe(expectedPath);
    }
  });
  it("routes an individual skill card", () => {
    vi.stubEnv("BASE_URL", "/SMTS-Field-Guide/");
    const router = getRouter();
    const history = createMemoryHistory({ initialEntries: ["/SMTS-Field-Guide/skills/TCCC-CMC-SC-01/"] });
    router.update({ history, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes(router.latestLocation.pathname);
    expect(matches.at(-1)?.routeId).toBe("/skills/$skillId");
    expect(router.buildLocation({ to: "/skills/$skillId/", params: { skillId: "TCCC-CMC-SC-01" } }).publicHref).toBe("/SMTS-Field-Guide/skills/TCCC-CMC-SC-01/");
  });
});
