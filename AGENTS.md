<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture

- Enable prerendered static output only for GITHUB_PAGES builds, explicitly fix the repository scope in Vite and Pages validation without environment overrides, and materialize immutable assets during CI; this prevents mismatched asset paths while preserving Lovable hosting at root.
- Use one asset inventory combining pointer files and Skill Card JSON image references for Pages downloads, precaching and final validation; some source cards reference immutable images without separate pointer files.
- Discover all Skill Card static routes from their JSON and validate every output page and manifest scope before Pages deployment; direct links and refreshes must not depend on a 404 fallback.

- Register each guideline document as a StudySource in src/lib/sources.ts with its own catalog, questions, page images and PDF; per-source study state lives in versioned progress workspaces so sources never share sessions.
- Skill Cards load every Zod-validated JSON array in src/data/skills via import.meta.glob and are emitted as skill-data/ for precaching; adding a card needs no UI change. Step images are crops of the original card, hidden when missing.
- Retain original source dosing-table and figure page images (source-page:N markers) alongside verified structured transcriptions; never rebuild doses from raw PDF text extraction.
- Keep clinical content in a static source-derived catalog and reuse it across educational modes; a single clinical source prevents inconsistent rules.
- Store clinical scenarios in validated modular JSON with four options and citations plus definitions and use contexts for every option; ship only source-checked topic sets and never fabricate missing clinical coverage.
- Persist scenario answers and frozen review sessions in the shared progress record, keyed by source and topic, while retaining legacy quiz scores and independent flashcards; this prevents filter changes and reloads from losing learner progress.
- Persist study progress through the shared provider in versioned, validated browser storage; separate quiz and flashcard sessions and key checklist completion by protocol so navigation never loses progress.
- Highlight search matches in rendered Markdown text nodes, never source strings or HTML; this preserves clinical wording and formatting without treating queries as markup.
- Generate the offline worker with VitePWA and register only through the guarded offline module; development and editor previews must never cache the app shell.
- Precache original guideline assets and fonts with the offline worker; source viewing and reading must not depend on external network requests after installation.

## Linting

The `lint` script runs ESLint, then Oxlint with the strict rule set in
`tools/oxlint/strict.ts`, which `oxlint.config.ts` loads. Run it after
changing code and fix each finding in the code: do not disable a rule, add an
ignore, or add a cast to make it pass. The set is stricter than a usual React
setup: no `as` casts, `any` or `console`; named imports, not `import * as`;
return types on exports; braces on every `if`; explicit conditions
(`value !== null`, not `value`). Some rules read types, so fix type errors
first. `oxlint.config.ts` turns off the rules the starter files and
`src/components/ui/` break as shipped: add nothing to those lists. Oxlint
skips the files Lovable Cloud and Lovable Auth generate under
`src/integrations/`. Both tools skip the Lovable Emails files
(`src/routes/lovable/email/`, `src/routes/email/unsubscribe.ts`,
`src/lib/email-templates/`), companion apps (`expo/`, `mobile/`, `desktop/`),
`.lovable/` and agent tooling folders. The script reports ESLint errors only;
formatting is a warning, which `bunx eslint .` shows and `bunx eslint --fix .`
applies. Oxlint runs only after ESLint passes. When Lovable reports a `lint`
build error, that is this script failing after your last edit. The rules
belong to this project, so change one only when the user asks for a different
standard. Only Oxlint loads `tools/oxlint/`, `@cloudflare/oxlint-config`,
`@oxlint/plugins` and `oxlint-tsgolint`, so keep them even when a tool reports
them unused.
