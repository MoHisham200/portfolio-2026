# Image assets

Originals live in `raw/` (git-ignored, never modified). Optimized copies live in `public/images/me/`.
Short names below: `WA <time>` = `WhatsApp Image 2026-12-09 at <time>.jpeg`.

| Raw file | Size | Class | Used as / reason skipped |
|---|---|---|---|
| WA 9.05.22 PM (1) | 1706x2560 | Professional portrait (studio, red curtain, hands in pockets) | **Home hero** -> `hero.webp`; also source of the OG crop -> `og.jpg` |
| WA 9.05.22 PM (2) | 1706x2560 | Professional portrait (studio, hands behind back) | **About main** -> `about-main.webp` |
| WA 9.05.20 PM | 3024x4032 | Workspace/event (presenting "Vibe Coding" talk on screen) | **About secondary** -> `about-talk.webp` (resized to 2000px) |
| WA 9.02.47 PM (1) | 960x1280 | Casual (black suit, event) | **Contact page** -> `contact.webp` (low-res source, not upscaled) |
| WA 9.05.21 PM | 1080x1350 | Other (company "Top Achiever" graphic with Moharb Corporation logo and text) | Skipped: designed graphic with third-party branding and baked-in text. Candidate for an awards/credibility mention later, if approved |
| WA 9.02.47 PM (2) | 959x1280 | Casual (same suit and event as above) | Skipped: near-duplicate of the suit photo, smaller and darker |
| WA 9.08.51 PM | 960x1280 | Casual (beach at night) | Skipped: dark, noisy, low resolution |
| WA 9.02.47 PM | 720x1280 | Casual (holding a certificate with another person) | Skipped: low resolution, features another person |
| WA 9.05.22 PM | 720x1280 | Casual (certificate with another person, pointing up) | Skipped: low resolution, features another person |

## Output files (`public/images/me/`)

| File | Dimensions | Notes |
|---|---|---|
| hero.webp | 1706x2560 | WebP q82 |
| about-main.webp | 1706x2560 | WebP q82 |
| about-talk.webp | 2000x2667 | WebP q82 |
| contact.webp | 960x1280 | WebP q82 |
| og.jpg | 1200x630 | Crop of the hero portrait. JPG instead of WebP because some social crawlers do not read WebP |

## Notes

- The studio portraits have a strong red curtain background that clashes with the black + white + lime identity. Plan to treat them in the design phase (dark overlay, grading, or masking) rather than altering the files now.
- Logos: none in `raw/` (the Moharb Corporation logo appears only inside other images).
