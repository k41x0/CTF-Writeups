# Website
Custom static generator. Node version in .node-version; npm ci, npm run build, npm test. Browser checks: npx playwright install chromium; npm run browser.
Write-ups use Markdown with JSON (YAML-compatible subset) frontmatter delimited by --- lines. Required fields: id (ctf-000001 format), type (writeup), title, description, slug, platform, category, activity_type, author, language (en), verification_status (verified), publication_status (published), published_at, verified_at, techniques, concepts, cwe, related_cves, tools (arrays). Optional modified_at. Dates YYYY-MM-DD. Body starts at H2. No restricted content in public Git. Current ingestion supports Markdown text only; local media, search and richer metadata validation remain follow-up work.
Pages: Settings > Pages > GitHub Actions, then manually run Website deployment on main. SITE_ORIGIN and SITE_BASE are build configuration; defaults are project Pages. Dependency lock adapted from SEO-Playbook; no generator source copied. No subpath robots.txt.

## Taxonomy
Register editorially reviewed entries in website/taxonomy.json under categories, platforms or techniques. Each entry has slug, label, description and original scope. Match exact frontmatter values (techniques use canonical slug values for hub membership). No entry without published matching cases generates a page. Registry starts empty; no speculative taxonomy. Hubs link to cases, cases link back, and homepage/index expose eligible hubs. Review scope and distinct reader value before registration.
## Fonts
Self-hosted Geist variable TTF and JetBrains Mono regular WOFF2, SIL OFL licenses alongside assets. No external runtime font requests. Geist WOFF2 optimization and compressed font budget verification remain pending.
Geist-Variable.ttf: google/fonts/ofl/geist/Geist[wght].ttf, upstream blob f63f0afc6390323715972b6645115485f37cc9f4
JetBrainsMono-Regular.woff2: JetBrains/JetBrainsMono/fonts/webfonts/JetBrainsMono-Regular.woff2, upstream blob 66c54672c787c0756adf28d5823b4944009a8701
Geist-OFL.txt: google/fonts/ofl/geist/OFL.txt, upstream blob 61f6f4b7853081236aec6407f2dd3c7170997f84
JetBrainsMono-OFL.txt: JetBrains/JetBrainsMono/OFL.txt, upstream blob 5ceee0025da23d2cd5fd14b28569708a8db4db2b
