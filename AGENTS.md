# Instructions for coding agents

Read `HANDOFF.md` first. It holds the project's history, decisions, fact-check status and open items.

- Plain HTML, CSS and JavaScript. There is no build step and no framework: the files in this folder are the website. Edit them directly.
- `main` is live. GitHub Pages serves it from the root folder, so a push updates https://lamiyas-blip.github.io/human-history/ within a few minutes.
- This repo is public. Put nothing personal or secret in it.

Before every commit that changes the app:

1. `node tools/check.mjs` finds broken links between events, pins, icons, stories and quizzes.
2. `python tools/browser_test.py` tries every tab at two phone sizes and one desktop size.
3. `node tools/release.mjs` renames the offline copy. **If you skip this, phones that installed the app keep the old version.**

Rules that are easy to break:

- An event's title is its key. If you rename one, change it in `eras`, `places` and `tours` in `data.js`, and in `iconOf` in `icons.js`.
- Only `#pane` scrolls. The page itself is fixed, so use `pane.scrollTop`, not `window.scrollTo`.
- On the map, one finger must always scroll the page. Two fingers move and zoom the map.
- An event with the `candle-flame` icon is a tragedy. The game leaves these out automatically.
- Keep the credits in the footer. The icon licence (CC BY 3.0) requires them.
