# Portfolio governance

The GitHub profile features one film in the introduction and keeps four
navigation links for the website, writing, projects and email. Link the film
title to its Playground heading from both the profile and About. When changing
the featured film, update the expected link in `scripts/validate_profile.py`
and its test along with the poster, archived player and Q&A sources.
The website shows three projects and three recent essays on the home page.
The [December snapshot](profile-2026-12-19.md) preserves the earlier catalog
and its evidence alongside the [original plan](plans/profile-refresh-2026-09-30.md).

## Publishing

Use Node 24. Run `npm ci --ignore-scripts`, `npm run build`, then
`python3 scripts/check_site.py`. Run `npm run preview` and open the
`/wufei-png/` path. Astro builds `src/pages` and copies `site/` into
`dist/`, including the interactive portfolio and Contribution Atlas.
Keep private notes, unpublished images and source material outside both trees.

The public [articles repository](https://github.com/wufei-png/articles)
is the editorial source. Register finished articles in its `publish.json` and
follow its `AGENTS.md`. The build reads one revision of main and regenerates
`src/generated-posts/` from the manifest and referenced images. Do not edit
or commit this temporary collection. To preview local changes from a sibling
checkout, run `ARTICLES_DIR=../articles npm run build`. The published site
records the exact source commit in `articles-revision.txt`.

Every half hour a scheduled check compares the public source branch with the
deployed revision. A change triggers the full build. The regular six-hour
refresh also picks up articles. GitHub can delay scheduled runs. Dispatch
Publish portfolio manually for an immediate refresh. No cross-repository
write token is required.

Dates for the first six essays use the first recorded source commit.
The two December notes use their Xiaohongshu publication date.

## Selection and status

- Selected work should solve a clear user problem, have a public entry point and
  supporting implementation or contract evidence, and add a distinct capability.
  The first three projects in `src/library.ts` appear on the homepage.
- More work may include early foundations, experiments, benchmarks, or systems
  with incomplete operational gates. State the relevant boundary beside the entry.
- Reassess or remove an entry when it is superseded, archived, no longer matches
  its documented runtime, or cannot support its profile claims publicly.
- Stars, activity counts, and repository counts do not establish usability or
  maturity. A project can be worth using without being production-complete.

`Early open-source foundation` means an implemented initial slice with important
follow-up work. `Implementation / contract hardening` means contracts and provider
coverage are still being established. `Experimental` does not promise supported
production behavior. `Pilot not approved (no-go)` must remain visible until the
project's operational acceptance evidence changes. `Benchmark and reference tasks`
describes an evaluation asset; it makes no claim about generators' results or
ownership of a baseline compiler. `Current runtime has documented limits` directs
readers to an application's supported runtime and known gaps.

## Evidence and disclosure

[evidence-register.json](evidence-register.json) documents the December snapshot.
It contains only public project, contribution, and research claims, with source
URLs, status notes, and dates of manual source inspection. Historical decisions in
the refresh plan describe that version of the profile.

- Documentation and test/eval contracts demonstrate what can be inspected or
  checked. Their existence does not establish that the checks passed.
- Provider-free tests do not prove live provider, database, deployment, or
  production behavior. A live claim needs a dated, public receipt or result for
  the same architecture and scope.
- Upstream contributions require a specific PR with a verified merge date and
  contributor identity; a closed PR alone is insufficient.
- Research background is the profile author's self-description. Paper metadata
  can confirm a title, year and author name without independently binding that
  name to a GitHub account. Do not infer first/lead author roles.
- Do not add private repositories, local workspace paths, credentials, internal
  metrics, organization/customer facts, or private receipts to public documents
  or CI output. A `public` field records the human check; it is not proof of
  current anonymous accessibility or a comprehensive privacy scanner.
- The allowed public contact list is `public_contacts` in the register. Changes
  to that list require an intentional review of which addresses should be public.

## Review and automation

At publication and at least quarterly, open the project, PR and paper links;
compare claims and status with current sources; check entry selection, contact,
disclosure and desktop/mobile presentation. Advance verification dates only after
actually inspecting the relevant sources, and record unavailable sources in the
entry's `limits`. CI success alone does not refresh evidence dates.

The offline validator checks the supported README link syntax, entry membership,
nearby status notes, contact allowlist, local paths/anchors and retired references.
It does not judge semantic truth or query external link availability. Keep the
archived profile's entry links as inline Markdown links and each entry as one list item;
status notes belong in that item. Do not hide entry links in code or comments.

The Validate profile workflow runs deterministic checks with repository read
permission. It must not publish, select projects, promote maturity, rewrite
content, or refresh data. External links remain part of manual review.

The separate Publish portfolio workflow publishes the site on pushes to main, manual
dispatch and every six hours at 00:17, 06:17, 12:17 and 18:17 UTC. Before
packaging it refreshes the public Contribution Atlas snapshot and checks it.
Only the Pages artifact receives the new data. The checked-in sample, README,
curated merge highlights and evidence register stay unchanged. If collection
or validation fails, Pages keeps the previous deployment.

Run the deterministic checks from the repository root with Python 3.11 or newer:

```bash
python3 -m unittest discover -s tests -v
python3 scripts/validate_profile.py
git diff --check
```

Inline Markdown links (including angle-wrapped paths), URL autolinks, HTML
`href`/`src`/`srcset`, and local Markdown heading or HTML ID fragments are supported.
Reference-style link definitions are rejected explicitly. Examples in fenced code
blocks, inline code, and HTML comments are excluded from displayed-entry checks.
