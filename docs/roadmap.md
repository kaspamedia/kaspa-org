# Kaspa roadmap

Edit [the roadmap data](../src/data/roadmap.json) to update /roadmap. The
page renders the data checked into the repository when the site builds.

- Keep each entry `id` stable. It provides the public link, for example
  `/roadmap#pqai`. The order in the file determines the default order on the page.
- Use one `stage`: `research` for an open question, `planning` for a published
  direction, `development` for implementation or testing, and `live` for
  verified mainnet activation.
- Keep `summary` and the latest update visible as the brief. Use `plainLanguage` for the media takeaway and `technicalContext` for the supporting mechanism, limits and source links in the expandable section.
- Keep `updates` newest first. Each update has an `id` unique to that entry, a
  short summary, and a primary source. Set `date` to the source's ISO event date
  when known. Dates sort the recent filter and stay out of the public copy.
- An optional `target` needs a source where a developer explicitly states the
  target. The public page links the target text to that statement.

A future scheduled workflow can read `source.kind` and `source.url` to check
tracked GitHub pull requests or release notes, then propose a data-only PR.
Stable entry and update IDs let it recognize an existing milestone. Have a
maintainer review the public summary, verify activation evidence before using
the `live` stage, and merge the update.
