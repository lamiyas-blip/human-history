# Human History: handoff

Written on 29 December 2026, when the project moved from Claude to another AI tool. It covers everything decided and learned so far, so work can continue without the original chat.

## Where things stand

| Item | Status |
|---|---|
| Live app | https://lamiyas-blip.github.io/human-history/ is up (checked 29 December 2026) |
| Code | This repo, branch `main`, served by GitHub Pages from the root folder |
| Automated checks | All pass |
| Real iPhone | **Not confirmed.** Only simulated screens were tested. Nobody has reported yet whether adding it to the Home Screen worked. |
| Older copy | A private Claude artifact called "Timeline of human history". This repo replaces it. |

Nothing is half-finished in the code.

## What the owner asked for

In order:

1. A good-looking timeline of all major human events since the beginning of known time, as an image or HTML.
2. It must include Napoleon, the world wars, major technology and pharma.
3. Check the facts, add a small quiz to each part, and look for what else to add.
4. A world map.
5. Make it work well on a phone. The page was hard to navigate, changed too dramatically while scrolling, and should be visible as a whole and scroll nicely.
6. There was too much text. Make it more interactive.
7. Build all six suggested ideas: text hidden until tapped, a play button on the map, a "Which came first?" game, stories, a "Meanwhile" view with a lifetime view, and more pictures.
8. Turn it into a mobile app. In the browser artifact, the menu bar looked wrong.
9. Give it its own new repo, not a folder inside `ai-watch`.
10. Setup instructions for iPhone only, with every step written out.

What follows from that:

- iPhone comes first. Test at 360 and 390 pixels wide.
- Little text on screen, with details on tap.
- Calm scrolling, with no jumps and no sideways movement.
- Write instructions as short, complete, numbered steps.

## What the app does

- **Timeline:** eight eras that fold open. Each event shows a picture, date and title, and opens on tap. A Show menu filters by theme, turning points or quizzes. Each era ends with three quiz questions.
- **Map:** pins events, filters by era and theme, and plays them in date order at 1×, 2× or 4×.
- **Stories:** eight sets of cards to swipe through.
- **Game:** "Which came first?", with a streak and a best score. The pairs get closer in time as the streak grows. The total quiz score is here too.
- **Years:** the closest event on each continent for any year, events in a lifetime from a birth year, and human history squeezed into one day.

Current content: 234 events, 75 turning points, 221 map pins, 8 stories and 24 quiz questions. Run `node tools/check.mjs` for up-to-date counts.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page structure and all styles, plus the install tip |
| `app.js` | All behaviour, in sections: events, tabs, timeline, map, stories, game, quizzes, meanwhile, lifetime |
| `data.js` | `places`, `cats`, `eras`, `quiz`, `tours` |
| `icons.js` | Icon drawings (`icons`) and which event uses which (`iconOf`) |
| `land.js` | Map outline |
| `sw.js` | Offline copy of the app |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | App name and Home Screen icon |
| `font.woff2`, `font-ext.woff2` | Familjen Grotesk, bundled so it works offline |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |
| `tools/` | Checks and generators. The app itself doesn't use them. |

## How to change things

**Add an event**

1. In `data.js`, add a line to the right era, in date order: `date|title|text|category|k`. Categories are `w` war and power, `t` technology and science, `m` medicine and pharma, `i` ideas and culture, `p` people and society. Add `|k` only for a turning point.
2. If it has one clear location, add `title|latitude|longitude|place` to `places`.
3. In `icons.js`, add the title to `iconOf` with an icon name from https://game-icons.net.
4. If that icon isn't in `icons` yet, run `npm install --no-save @iconify-json/game-icons && node tools/icons.mjs`.

The date text is also read by the code (`span` in `app.js`) to sort events and run the game, map and Years tab. It understands these forms: `c. 3.3 million years ago`, `c. 70,000–50,000 years ago`, `c. 9500 BCE`, `336–323 BCE`, `c. 30 CE`, `762`, `1804–05`, `1914–1918`, `1670s`, `1500s–1860s`, `Feb 2026`. Test any other form.

**Add a story:** add it to `tours` in `data.js`, and add a number at the same position in `art` in `app.js`. That number says which card's picture goes on the cover, counting from 0.

**New calendar year:** update `NOW` at the top of `app.js`, the `max` of the `birth` field in `index.html`, and the places in `index.html` and `data.js` that say 2026.

**Then** follow the three steps in `AGENTS.md` and push.

## Decisions and why

- **It starts with the first stone tools, not the Big Bang.** The request was read as human history.
- **Web app, not App Store.** It installs from Safari, is free and works offline. An App Store version would need a paid Apple developer account and Apple's review.
- **Five tabs with a fixed menu bar.** One long page was hard to use on a phone. A fixed frame where only the content scrolls stops the bar from moving.
- **Era colours only on headers and pictures.** Full-screen colour changes made scrolling feel dramatic.
- **Candle icon for tragedies.** It avoids cartoon pictures of mass death and keeps those events out of the game.
- **One representative pin per event.** The First World War is at Sarajevo, for example. 13 events with no single place have no pin.
- **No borders on the map.** Only land is drawn, which avoids disputed borders.
- **Nothing is sent anywhere.** Scores stay in the browser's `localStorage` under `history-quiz`, `history-best` and `history-tip`. Quiz answers are saved by position, so reordering questions mixes up saved answers. The birth year isn't saved.

## Fact-check status

About a dozen of the riskiest entries were checked on 27 December 2026. **Everything else, including most dates, all pin positions and the quiz explanations, comes from general knowledge and was only reread.** Check an entry before quoting it.

Sources recorded for the checked entries:

- Oldest cave art, at least 67,800 years: https://connectsci.au/news/news-parent/7702/World-s-oldest-rock-art-found-in-Indonesia
- Fire-making at Barnham, about 400,000 years ago: https://www.ucl.ac.uk/news/2025/dec/british-discovery-shows-humans-made-fire-350000-earlier-thought
- White Sands footprints: https://news.arizona.edu/news/earliest-evidence-humans-americas-confirmed-new-u-study
- Early peace treaties, which is why the Egyptian–Hittite entry doesn't claim to be the oldest: https://www.csmc.uni-hamburg.de/publications/mesopotamia/2024-01-13.html
- COVID-19 deaths, reported and excess: https://www.downtoearth.org.in/health/covid-19-for-every-reported-death-there-were-around-two-additional-excess-deaths-related-to-the-pandemic
- Gaza death toll in September 2026: https://www.bostonglobe.com/2026/09/27/world/palestinian-death-toll-in-gaza-war-rises-above-74000-since-the-war-began/

Entries that will go out of date: Israel–Hamas war, US–Israeli war with Iran, Russia's invasion of Ukraine, Artemis II, and Eight billion people.

Sensitive wording to keep careful: the Armenian genocide entry says most historians call it genocide and that Türkiye rejects the term. The Gaza entry names who counted the deaths.

## Known limits

- Oceania has only three events, so its closest match in the Years tab can be thousands of years away.
- Continents are worked out from coordinates by the `region` function in `app.js`. Check the result when you add a pin near a continent's edge.
- `ai-watch` shares the address `lamiyas-blip.github.io`. When its `sw.js` installs a new version, it deletes every other saved copy on that address, including this app's. This app then downloads its files again the next time it's online. To fix it, make `ai-watch` delete only caches whose names start with `ai-watch-`.
- On iPhone, the Home Screen app may keep its scores separately from Safari.

## Next steps

1. Confirm on a real iPhone that the app installs, opens full screen, works offline, and that swiping and two-finger map zoom feel right.
2. Ideas offered but not built: a search box, and a Czech or Azerbaijani history filter.
3. More events for Oceania, Africa and South America would balance the map.

Install steps for iPhone: open the live address in Safari, tap Share (under ••• on some versions), tap Add to Home Screen, keep Open as Web App on if it appears, and tap Add. Open it once while online.

## Tools

| Command | Needs |
|---|---|
| `node tools/check.mjs` | Node |
| `node tools/release.mjs` | Node |
| `python tools/browser_test.py` | `pip install playwright && playwright install chromium` |
| `node tools/icons.mjs` | `npm install --no-save @iconify-json/game-icons` |
| `node tools/land.mjs` | `npm install --no-save world-atlas@2 topojson-client@3 topojson-simplify@3 d3-geo@3` |

## Credits

Icons by the artists of https://game-icons.net, CC BY 3.0. Map outline from Natural Earth, public domain. Familjen Grotesk, SIL Open Font License.
