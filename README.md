# Pogodi u tri

A three-round party guessing game for 4–12 players on a single phone. A static web app: no build step, no dependencies, no server logic, and it works offline.

**Play: https://mkuresic.github.io/pogodi-u-tri/**

Teams guess the same set of terms three times: first by describing them, then with a single word, and finally by miming.

## Running

- Easiest: open `index.html` in a browser.
- On a phone: host the folder on any static HTTPS hosting. Installing to the home screen, offline play and keeping the screen awake require HTTPS.
- Locally: `python -m http.server 8000`, then `http://localhost:8000`.

## Structure

| File | Role |
|---|---|
| `js/engine.js` | Game rules: a pure core with no DOM, `apply(state, command, env)` |
| `js/packs.js` | Merging packs, duplicates, custom input and import |
| `js/cards.js` | Built-in terms (355 mixed, 165 family, 681 famous) |
| `js/strings.js` | All UI text |
| `js/storage.js` | Saving to `localStorage` |
| `js/device.js` | Clock, randomness, sound, vibration, wake lock |
| `js/app.js` | Screens and user actions |
| `sw.js` | Offline support. Add new files to `FILES` and bump `CACHE`. |

## Term packs

- **Mixed:** everyday life, places, customs, animals, food and more.
- **Family:** simple terms that younger children know too.
- **Famous:** people, characters, films, series, songs, books and works of art. Foreign titles are localized, and the original title is accepted as a synonym. Film and series titles were checked mainly against the [LUMIERE](https://lumiere.obs.coe.int/) database and Wikipedia.
- **Custom:** type your own terms or import a `.txt` or `.json` file. They stay on the device.

## Turn corrections

A turn can be paused, and pauses itself when you leave the app. Terms can be credited afterwards in the turn review, and the last confirmed turn can be corrected until the next one starts.

## Tests

`node --test` covers the rules and plays 150 random full games while checking invariants.

## Deployment

GitHub Pages serves the `main` branch from the repository root, so every push is a new version. Bump `CACHE` in `sw.js` when files change.
