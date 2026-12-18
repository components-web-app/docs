# Documentation versions

One Vercel project and one build of `main` make the whole of cwa.rocks. The site's code, the marketing
pages and the quiz live on `main`, once. Only the docs pages have versions:

| Address | Version | Markdown read from |
|---|---|---|
| `cwa.rocks/api/...` | the current release line | its branch, such as `2.0` |
| `cwa.rocks/edge/api/...` | edge: unreleased work | `main` |
| `cwa.rocks/2.0/api/...` | an older line, once 2.1 is out | `2.0` |

While no release line is live, edge is the current version: it's at the root, and there's no switcher.

## How it works

- `shared/docs-versions.ts` lists the versions: id, label, branch, whether it's live and what it documents.
  The newest live release line is the current one.
- `content.config.ts` makes one collection per live version. `docs` is the current one.
- `shared/docs-sources.ts` reads a release line's branch: it clones `content/` and `public/images/docs/`
  into `.data/`, and copies the images to `public/_docs/<id>/` (not committed). Edge is the checkout itself.
- Content always uses plain paths (`/api/routes`, `/images/docs/...`). The app adds the version's prefix to
  links, the menu and search, so a branch needs no edits when its line stops being current.
- **Edit this page** opens the file on the version's own branch.
- Only the current version is in the sitemap, `llms.txt` and the chat's index. The others say `noindex`.
- `/2.0/...` redirects to the root while 2.0 is current, and `/edge` goes to edge's Getting Started.

Site code is shared, so a change to a component that docs pages use (a callout, a diagram) must still work
with every live version's markdown.

## Fixing docs

- **Only unreleased work:** commit to `main`.
- **True for a released version too:** commit to `main`, then `git cherry-pick -x` it to each version's branch
  it's true for. Pushing a version's branch rebuilds the site (`.github/workflows/rebuild-site.yml`).
- A site change is only ever on `main`. A change to `app/` on a version's branch does nothing.

## Releasing within a line (2.0.0-beta.2, 2.0.1)

1. Bring `2.0` up to the release: before 2.0.0, fast-forward it to the commit of `main` that matches.
2. Update its `label` and `sources` in `shared/docs-versions.ts` on `main`.

## Starting a line (2.0, then 2.1, 3.0)

1. Create the branch from the commit of `main` that matches the release, and push it.
2. On `main`, add the line to `shared/docs-versions.ts` (or set `live: true`), with its `label` and `sources`.
3. Build it, check every link, then push `main`. The older line moves to its own path by itself.

To go back, set `live: false` and push.

## Vercel and GitHub

- The `cwa-docs` project builds `main`. Nothing else is needed for a new version.
- A Deploy Hook for `main` (Vercel › `cwa-docs` › Settings › Git › Deploy Hooks) is saved in this repo's
  Actions secrets as `VERCEL_DEPLOY_HOOK`. The rebuild workflow calls it.
- `vercel.json` stops Vercel building the version branches on their own.

## Trying it locally

`DOCS_REPO=file:///path/to/a/clone` reads the version branches from a local clone, so a branch can be tried
before it's pushed.
