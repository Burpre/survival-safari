# Survival Safari

A savanna card game for 2 to 6 players, playable in a phone browser. Rules version 4.0, 54-card deck.

- **Me vs computer:** play against 1 to 5 computer players. Computer turns can be explained one move at a time, with **Next** and **Skip to my turn**.
- **Pass and play:** 2 to 6 people share one phone. Between turns a screen asks for the phone to be passed, so nobody sees another hand.
- **Learning cues:** the 💡 button shows which card powers matter right now.
- **Add to Home Screen** from the browser's share menu and it opens like an app. After the first visit it also works offline.
- Games are saved on the phone, so closing the browser doesn't lose a game in progress.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole game. No build step, no server code, no database. |
| `sw.js` | Offline cache, so the game keeps working without a connection. |
| `manifest.webmanifest` | Name, colours and icons for "Add to Home Screen". |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | App icons. |
| `.htaccess` | Settings for Apache servers (ignored by other servers). |
| `.nojekyll` | Only needed if hosted on GitHub Pages. |

See `HOSTING.md` for what the web host needs to do.
