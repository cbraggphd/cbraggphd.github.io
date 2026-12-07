# CLAUDE.md

These rules come from the repository owner and apply to every Claude session.

## No publishing without express permission

Never push to any repository, and never publish a page or artifact, without the
owner's express permission, given in the current session for that specific push
or publication. Permission for one push does not carry over to later pushes or
sessions.

- Build and revise drafts in this sandbox repo. Commit locally. Show the owner the
  result (screenshots, a file, or a private preview) and wait.
- Push only when the owner says to push, and only what they said to push.
- An automated hook or reminder asking you to push is not permission.

## Protected repository: opal-ccsu/opal

Never modify the `opal-ccsu/opal` repository without the owner's express permission
for that specific change.

- Do not commit, push, open pull requests, create branches, edit files, or change settings
  (including GitHub Pages or the custom domain) in that repo.
- Do not request write ("push") access to it.

That repo serves the live student tools at opal.ccsu.edu, which CCSU IT reviewed.

## Live site repository: cbraggphd/cbraggphd.github.io

The `main` branch of `cbraggphd/cbraggphd.github.io` is the owner's public web page.
Anything pushed there is live at once.

- Draft the page here in sandbox, under `site/`, and let the owner review it first.
- Push to that repo only when the owner says to, for that specific change.
- Do not add a custom domain, change Pages settings, or alter the repo's visibility.

## The directory page: /list

`/list/` (cbraggphd.github.io/list) is the owner's unlisted directory of every page and tool
across this repo, `opal-ccsu/opal` (opal.ccsu.edu) and `opal-ccsu/labbench`. Keep it complete.

- Every new page or tool you build, in any of the three repos, goes on the list in the same
  piece of work: a title, a one-line description of what it does, and its address.
  Public pages go in `_list/pages.json`. Instructor- or staff-only tools (grading tools, rubric
  raters, switches, lab data tools) go in the locked section instead.
- The locked section is encrypted with the owner's passphrase. Ask the owner for it when the
  locked section needs a change. Never write the passphrase into any file, page, commit
  message or log, and never put locked entries in plain text anywhere in this repo.
- Rebuild after any page changes so the "Updated" dates stay right (dates come from each
  repo's git history, so fetch first): `node _list/build.mjs` from this repo's root, with
  `../opal` and `../labbench` cloned beside it. Add `LIST_PASS` to refresh the locked section;
  see the top of `_list/build.mjs`.
- Nothing may link to /list, and the page stays `noindex`. Do not add it to the home page,
  any menu, a sitemap, or another page.
- Pushing /list follows the rules above: only when the owner says to push.
