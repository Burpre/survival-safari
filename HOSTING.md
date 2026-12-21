# Hosting Survival Safari: notes for the web host

**What it is:** a static website. Eleven small files, about 350 KB in total. There is no server code, no database, no logins, and nothing is sent back to the server: each phone saves its own games in the browser.

## What's needed

1. **Upload the files** in this folder, as they are, to a folder on the web server. For example:
   - a subfolder, like `https://example.com/safari/`, or
   - a subdomain, like `https://safari.example.com/`.
   Upload every file, including the hidden ones that start with a dot (`.htaccess`, `.nojekyll`).
2. **HTTPS is required.** Phones only allow "Add to Home Screen" as an app and offline play on https addresses. Any free Let's Encrypt certificate is fine.
3. **File types:** the server should send `manifest.webmanifest` as `application/manifest+json` and `sw.js` as `text/javascript`. On Apache, the included `.htaccess` does this. On nginx, add `application/manifest+json webmanifest;` to the mime types if it isn't there.
4. **Caching:** please don't cache `index.html`, `sw.js`, `manifest.webmanifest` or `version.json` for long (`Cache-Control: no-cache` is ideal), so players get updates. Phones read `version.json` to notice a new version. The PNG icons can be cached for a week. The `.htaccess` sets this on Apache.
5. **Content-Security-Policy:** only matters if the site sends one. The game's code and styles sit inside `index.html`, so it needs `'unsafe-inline'` for scripts and styles, plus `fonts.googleapis.com` (styles) and `fonts.gstatic.com` (fonts). For example: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com; img-src 'self' data:` (tested). The `connect-src` part lets the offline cache keep the fonts. Without the two font addresses the game still works, with plain fonts.

## Updating later

Replace the files with the new ones. Players get the new version the next time they open the game with a connection.

## Checking it works

Open the address on a phone, start a game, then close the browser and open it again: the game should still be there. Turn on aeroplane mode and reload: the game should still open.
