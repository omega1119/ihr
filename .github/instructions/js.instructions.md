---
applyTo: "assets/js/*.js"
---

- `main.js` is the only script. It handles the mobile menu, the cookie consent
  banner, scroll reveals, the scroll engine, the click-to-load players and the
  Instagram feed. There are no locale string maps and no `redirect.js` on this site.
- The scroll engine is driven by markup contracts: `[data-pin]` sections get their
  scroll progress (0 to 1) as the CSS variable `--p`, `.hscroll__track` gets `--x`,
  `[data-speed]` elements get a parallax offset `--py`, `[data-drift]` rows get
  `--cx`, and `.scrub .cap` captions get `.on` in turn. The CSS reads these
  variables, so renaming one side breaks the effect silently. Under
  `prefers-reduced-motion` nothing is driven and the CSS unpins everything.
- YouTube (`[data-yt]`) and Bandcamp (`[data-bc-album]` with `[data-bc-track]`
  buttons) iframes are injected only after a click. Keep it that way: the privacy
  policy promises nothing loads from either service until the visitor presses play.
- Analytics must stay consent-gated: `gtag()` calls only run after the visitor
  accepts, through the existing `enableAnalytics()` / `disableAnalytics()` helpers.
  No GA measurement ID is wired into any HTML head today. Do not add one without
  approval.
- Do not add third-party `<script src>` tags. The Instagram feed is fetched at
  runtime from the existing Behold feed URL and must keep its static fallback when
  the fetch fails or times out.
