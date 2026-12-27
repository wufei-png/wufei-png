# Open-source portfolio

The Astro route at `/wufei-png/contributions/` provides the signature, navigation and font. The pinned ContribTour visitor build owns the portfolio, case reader, record search, charts and player. Edit the short introductions and stable case aliases in `src/tour-profile.json`. A featured PR must still be present in the current public snapshot.

## Publish and verify

The existing Pages workflow refreshes GitHub data every six hours, on main pushes and on manual runs. An article poll may also trigger a build. Only the collector receives the workflow token. The build checks the compatibility export and the entire static site before deployment. A failed build leaves the previous Pages deployment in place.

- `tour.json` contains the public ContribTour snapshot, including review events and coverage limits.
- `data.json` preserves the authored PR and issue contract used by Work and existing links. Merge timestamps come from merge events. Closing references point only to issues in this export.
- `revision.txt` identifies the pinned renderer. Update `REVISION` in `scripts/prepare_tour.py` after checking the upstream commit. Revert that change to roll back a renderer upgrade.
- Check `?case=slidev`, `?view=list`, `?view=map&case=slidev`, `?view=space`, `?view=sun` and `?lang=zh`. The reader converts these to shareable hash links.

## Local build

Use Node 24.15 or newer, Python 3, Git and npm. Run `npm ci --ignore-scripts`, then `npm run build`. A clean build uses the last published snapshot. To refresh from GitHub, authenticate the GitHub CLI and run `python3 scripts/prepare_tour.py` first. For a local checkout with its dependencies installed and an existing public snapshot, run the following from this repository.

```sh
TOUR_SOURCE=../contribtour TOUR_SNAPSHOT=/absolute/path/to/tour.json python3 scripts/prepare_tour.py
npm run build
python3 -m unittest discover -s tests
python3 scripts/check_site.py
```

Generated assets stay under ignored paths. The historical snapshot under tests/fixtures is for offline contract tests only. The published artifact excludes it.
