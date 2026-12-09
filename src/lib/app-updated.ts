// Baked in at build time by vite.config.ts so the prerendered static site and
// the dev server show the same value on the server and in the browser.
declare const APP_UPDATED_ON: string;

export const appUpdatedOn: string = APP_UPDATED_ON;
