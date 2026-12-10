import { registerSW } from "virtual:pwa-register";
import { appUrl } from "./app-url";
import { skillCards } from "@/data/skills";

export function prepareOffline(): void {
  const host = window.location.hostname.toLowerCase();
  const firstLabel = host.split(".")[0] ?? "";
  const platformHost = ["lovable.app", "gpt-eng.com", "gptengineer.run"].some((domain) =>
    host.endsWith(`.${domain}`),
  );
  const previewLabel = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/u.test(firstLabel);
  const devLabel = /^project--.+-dev$/u.test(firstLabel);
  const sandboxHost = ["lovableproject.com", "lovableproject-dev.com", "beta.lovable.dev"].some(
    (domain) => host === domain || host.endsWith(`.${domain}`),
  );
  const disabled =
    !import.meta.env.PROD ||
    window.self !== window.top ||
    (platformHost && (previewLabel || devLabel)) ||
    sandboxHost ||
    new URLSearchParams(window.location.search).get("sw") === "off";
  if (disabled) {
    void navigator.serviceWorker?.getRegistrations().then((registrations) => {
      return Promise.all(
        registrations
          .filter((registration) =>
            [registration.active, registration.waiting, registration.installing].some(
              (worker) => worker !== null && new URL(worker.scriptURL).pathname === appUrl("sw.js"),
            ),
          )
          .map((registration) => registration.unregister()),
      );
    });
    return;
  }
  registerSW({
    immediate: true,
    onRegisteredSW: (_url, registration) => {
      if (registration === undefined) {
        return;
      }
      const seedPage = async (): Promise<void> => {
        try {
          const cache = await caches.open(`workbox-runtime-${registration.scope}`);
          const pages = [window.location.pathname, appUrl(""), appUrl("quiz/"), appUrl("skills/"), ...skillCards.map((card) => appUrl(`skills/${card.skillId}/`))];
          await cache.addAll([...new Set(pages)]);
        } catch {
          /* The app remains usable if an offline cache is unavailable. */
        }
      };
      void seedPage();
    },
  });
}
