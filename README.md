# Inner Hell Records (IHR)

Static GitHub Pages site for Inner Hell Records.

## Project Structure

```
ihr/
├── _config.yml
├── CNAME
├── index.html
├── artist.html
├── LOCAL_DEV.md
├── README.md
└── assets/
	├── css/
	│   └── styles.css
	└── js/
		└── main.js
```

## Included Sections

The home and artist pages are long scroll pages (structure modelled on
janohitekno.com):

- Pinned hero: the logo zooms and fades, then the headline comes in
- Roster section with a line-by-line heading reveal
- Pinned sideways panel track with release facts and a progress bar
- Scroll-scrubbed LP sliding out of its sleeve, with captions
- Decoherence lyric video and a Bandcamp tracklist player, both loaded only on click
- Parallax artwork grid and a drifting merch strip
- Vinyl details, Instagram feed with static fallback, full-screen CTA to the link hub
- Dedicated artist page and a separate Linktree-style links page

## Local Development

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080/`.

## Deployment

Deploy on GitHub Pages from the repository root on the default branch.

Custom domain is configured via `CNAME`.