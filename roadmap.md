# Roadmap
- [x] Rewrite all 48 Skill Card questions as context-rich “what next” clinical vignettes, preserve one question per card and verify every citation, explanation, saved session and mobile flow.
- [x] Add scenario topics, four-option remediation, per-topic progress, missed-question review and source-specific Skill Card links; preserve flashcards and old scores.
- [x] Complete the scenario bank with exactly one source-reviewed question for each of the 40 guideline sections and 48 Skill Cards (88 total); retain one question per existing topic, recover saved sessions after duplicate removal, and verify citations, mobile flows and tests.
- [x] Explicitly pin GitHub Pages asset and PWA paths to the exact repository spelling and remove the workflow path override; verify live CSS and JavaScript links.
- [x] Repair omitted Skill Card images in Pages downloads and offline precaching; all 653 assets download successfully, including the reported missing file, and all 40 tests pass.
- [x] Audit the renamed GitHub Pages scope, repair offline asset matching, scope emitted JSON, prerender all Skill Cards and validate tests and preview navigation.
- [ ] Verify the renamed published site and installed offline operation after GitHub deploys these changes — the current live HTML and manifest still reference the old repository path.
- [x] Build source-faithful searchable reference and source viewer.
- [x] Build active recall and session scoring.
- [x] Build checklists and haptic controls.
- [x] Configure installability and guarded offline support.
- [x] Apply current app name throughout.
- [x] Validate clinical rules, interaction flows, mobile layout and lint.
- [ ] Verify installed offline operation — requires a published app; worker generation is not available in the editor preview.

- [x] Rename branding and replace logo and app icons.
- [x] Add source-backed explanations for correct and incorrect quiz options.
- [x] Verify explanations and branding across desktop and phone views.

- [x] Finalize confirmed SMTS Study Companion name.
- [x] Remove white logo background and update matching app icons.
- [x] Save quiz scores, flashcard progress and checklist completion across sessions in this browser; verify reload and return visits.
- [x] Automatically open matching search sections and highlight matching text.
- [x] Configure static GitHub Pages output, bundled guideline assets, and automatic deployment from main.
- [x] Verify the first GitHub Pages deployment — run 2 succeeded for commit 1f6401c; live site, all three pages, refresh, assets and offline worker confirmed in a phone-sized browser.
- [x] Replace the incompatible static-prerender server preset and add a workflow timeout so failures cannot hang for an hour.
- [x] Replace GitHub Actions deprecated Node.js 20 runtimes and recheck the deployment workflow.
- [x] Add the Prolonged Casualty Care CPG (21 Dec 2021) as a second source with reference, quiz, flashcards and walkthroughs.
- [x] Add the uploaded CMC pain medication workbook as searchable text while retaining original PCC pages 33–36 for verification.
- [x] Show a Last Updated date in the app footer, baked in at build time so every deploy refreshes it.

- [x] Add the modular 24-slot CMC curriculum with four clinical blocks and Module 1 sourced from CMC_MOD1.pdf.
- [x] Build the CMC module hub, study guide, differential-feedback quizzes, comprehensive exam, bookmarks and on-device progress.
- [x] Precache CMC JSON data and verify lint, tests, static Pages routes and phone-sized study flows.

- [x] Remove CMC Modules and Walkthrough; navigation is Skill Cards, TCCC | PCC, Quizzes.
- [x] Add Skill Cards (search, MARCH-PAWS filter, scroll/swipe steps, zoom) with SC-01 from the uploaded card.
- [x] Add 30 source-faithful Skill Cards with step pictures and original pages, including airway, circulation, CCP layouts, burns and hypothermia.
- Remaining TCCC-CMC skill cards — waiting on their PDFs.
