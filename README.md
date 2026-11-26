# IPTV Max share links

Published as the `texassoftwarehub-dev.github.io` GitHub Pages repository (public — required for
Pages on a free plan). The source lives here, in IPTVMaxNative's `LinkSite/`; see PLAN.md
"Share links".

- `.well-known/apple-app-site-association` — Universal Links for the iOS/macOS app.
- `.well-known/assetlinks.json` — App Links for the Android TV app. **Add the Play App Signing
  SHA-256 before release** (Play Console → App integrity); only the debug key is listed now.
- `.nojekyll` — without it Pages hides `.well-known`.
- `m/`, `s/`, `c/` — the same page (`page.template.html`, copied); `link.js` fills it from the
  link. After editing the template: `for k in m s c; do cp page.template.html $k/index.html; done`.
- Store buttons: set `APP_STORE_URL` / `PLAY_STORE_URL` at the top of `link.js`.
- `iptvmax/support/` — the support page, linked as the App Store's Support URL
  (https://texassoftwarehub-dev.github.io/iptvmax/support/). Uses `/link.css` plus its own styles.
  The site is shared with other projects, so each keeps its pages under its own folder.
- `support/` — a redirect to `iptvmax/support/`, for the address used before 2026-10-17.
- `iptvmax/p/` — a shared playlist (the Android TV app's Library → Share). The playlist is in the
  `#fragment`, never the query, so the server never receives it; `playlist.js` reads it in the
  browser and offers WhatsApp, the share sheet and copy buttons. Nothing on the page sends it.
- `iptvmax/tv/` — a TV's Add Playlist QR (`TvSetupLink.kt` in IPTVMaxAndroid), opened on a phone
  without IPTV Max (with it, the App Link opens the app). `tv.js` reads the TV's address and code
  from the `#fragment` and forwards to the TV's own page on the home network. **Publish this
  before a TV build whose QR points here.** Add `/iptvmax/tv/*` to `apple-app-site-association`
  only once an iPhone build that handles the link is on the App Store.
