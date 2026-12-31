# Kids' games

Static website versions of games made as Claude artifacts. Live at `https://burpre.github.io/survival-safari/kids/`.

To update a game: put its newest artifact files in `SOURCE/<game folder>/`, run `python3 build.py SOURCE`, and commit. The script adds the home screen files and offline cache, and uses the 3D library in `lib/`. A file `SOURCE/<game folder>.swaps.json` lists words to replace, as `[["find", "replace"]]`: use it to keep the family's real names off this public site, and don't commit it.

"Play with friends" in Battleforge Opus, "Multiplayer" in Games in the City and "Play together" in Shark Pick are hidden here, because they need Claude's servers.
