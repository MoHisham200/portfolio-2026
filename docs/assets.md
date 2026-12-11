# Image assets

Originals live in `raw/` (git-ignored, never modified). Optimized copies live in `public/images/me/`.
Short names below: `WA <time>` = `WhatsApp Image 2026-12-09 at <time>.jpeg`.

| Raw file | Size | Class | Used as / reason skipped |
|---|---|---|---|
| WA 9.05.22 PM (1) | 1706x2560 | Professional portrait (studio, red curtain, hands in pockets) | **Home hero** -> `hero.webp`; also source of the OG crop -> `og.jpg` |
| WA 9.05.22 PM (2) | 1706x2560 | Professional portrait (studio, hands behind back) | **About main** -> `about-main.webp` |
| WA 9.05.20 PM | 3024x4032 | Workspace/event (presenting "Vibe Coding" talk on screen) | **About secondary** -> `about-talk.webp` (resized to 2000px) |
| WA 9.02.47 PM (1) | 960x1280 | Casual (black suit, event) | **Contact page** -> `contact.webp` (low-res source, not upscaled) |
| WA 9.05.21 PM | 1080x1350 | Other (company "Top Achiever" graphic with Moharb Corporation logo and text) | **About award line** -> `top-achiever.webp` (a graphic, not used as a portrait) |
| WA 9.02.47 PM (2) | 959x1280 | Casual (same suit and event as above) | Skipped: near-duplicate of the suit photo, smaller and darker |
| WA 9.08.51 PM | 960x1280 | Casual (beach at night) | Skipped: dark, noisy, low resolution |
| WA 9.02.47 PM | 720x1280 | Casual (holding a certificate with another person) | Skipped: low resolution, features another person |
| WA 9.05.22 PM | 720x1280 | Casual (certificate with another person, pointing up) | Skipped: low resolution, features another person |

## Output files (`public/images/me/`)

Built by `npm run photos` (`scripts/cutout.mts`, then `scripts/photos.mts`; crops in `scripts/lib/photo-shots.mts`). Full colour, WebP q92, served by Next at quality 90.

| File | Dimensions | Notes |
|---|---|---|
| hero.webp | 1262x1690 | Cropped to thigh; red curtain graded to deep wine |
| about-main.webp | 1297x1638 | Same treatment |
| about-talk.webp | 1400x1867 | Uncropped; only the saturated reds are pulled back |
| contact.webp | 576x717 | Low-resolution source: shown small, never upscaled |
| top-achiever.webp | 1080x1350 | The Moharb award graphic, resized only. About: thumbnail beside the award line, opens full size. Needs Moharb's OK |
| og.jpg | 1200x630 | Crop of the hero portrait. JPG because some social crawlers do not read WebP |

## Notes

- The sources are WhatsApp copies, already compressed. The original camera files would be a visible improvement.
- Logos: none in `raw/` (the Moharb Corporation logo appears only inside other images).

`public/showcase/this-site/` (`desktop-800.webp`, `mobile-400.webp`): screenshots of this portfolio's own home page at 1440 and 390, used in the custom-code section on Work. Retake them when Home changes.
