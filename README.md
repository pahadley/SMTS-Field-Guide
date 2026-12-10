# SMTS Field Guide

Accountless TCCC study reference with on-device progress and offline support.

## GitHub Pages deployment

In the GitHub repository, open **Settings → Pages** and select **GitHub Actions** as the source. Push to `main` (or run **Deploy to GitHub Pages** manually under Actions). The workflow checks lint and tests, downloads the original guideline assets, prerenders the reference, quiz, Skill Cards list and all 48 individual cards, and deploys only `.output/public`.

The repository is **SMTS-Field-Guide**, served at **https://pahadley.github.io/SMTS-Field-Guide/**. The workflow obtains the base path from GitHub Pages, supporting repository sites, user/organization sites and configured custom domains; standalone Pages builds default to `/SMTS-Field-Guide/`. Normal Lovable builds remain unchanged. No deployment token or private key is required: the workflow uses GitHub's scoped Pages permissions.

Every Skill Card is prerendered so its direct link and refresh return a real page, not a GitHub 404. Deployment checks every page and the manifest's start URL, scope, ID and icon files. The router, favicon, manifest, original images, JSON, service worker and cache rules all use the same base path.

After the repository rename, replace old bookmarks with the new URL. **Remove and reinstall any existing home-screen shortcut**: phones may retain the old start URL and scope from installation. Offline support works on the published site, not the Lovable preview.

Original assets are downloaded from the current Lovable preview during CI and included in the deployed site; visitors do not depend on Lovable for fonts, logos or guideline pages. If that preview origin changes, update the default in `tools/prepare-pages.ts` or provide `PAGES_ASSET_ORIGIN`. A missing asset fails the deployment rather than publishing a broken source viewer.

GitHub Pages is static hosting: future server functions or protected server-rendered pages would require a different host. Progress is saved per browser origin, so existing Lovable progress does not automatically transfer to the GitHub Pages address.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/88cdce62-e6be-4ffb-a4b1-d5fd8e4c0617).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
