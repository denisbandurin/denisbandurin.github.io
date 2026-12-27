# denisbandurin.github.io

Personal portfolio website for **Denis Bandurin** — Platform & SRE Engineer (DevOps).

## Architecture
- Zero-build static site (`index.html`, `styles.css`, `fonts.css`, `app.js`) hosted on GitHub Pages.
- Self-hosted SIL OFL variable fonts (`Tektur`, `IBM Plex Sans`, `JetBrains Mono`) in `fonts/` with zero third-party network requests.
- Optimized transparent WebP visual assets in `assets/` (~612 KB total) and certificate previews in `images/`.
- Trilingual `EN / DE / RU` switcher, ATS-friendly single-page PDF CVs (`cv/Denis-Bandurin-CV-EN.pdf`, `cv/Denis-Bandurin-CV-DE.pdf`), live scroll-driven Canvas 2D ocean wake, SVG bezier road steering, engineering case studies (`#projects`), filterable tech matrix, and accessible certificate lightbox.

## Security & Standards
- Strict Content Security Policy (`default-src 'self'`, zero `'unsafe-inline'`, zero `'unsafe-eval'`).
- No `innerHTML` sinks; all dynamic UI elements are built with safe DOM APIs.
- All external links use `rel="noopener noreferrer"`.
- Zero trackers, cookies, or third-party CDN requests.
- `.nojekyll` enabled so `.well-known/security.txt` (RFC 9116) is served cleanly.
- WCAG 2.2 AA contrast tokens, keyboard focus trapping in modals, `inert` handling for hidden overlays, and `prefers-reduced-motion` support.

## Local Preview
```bash
python3 -m http.server 8000
```
Open `http://localhost:8000`.
