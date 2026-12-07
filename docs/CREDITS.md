# Assets and licences

## M7 Group (client-owned, taken from m7group.ca)

| File | Use |
| --- | --- |
| `src/assets/brand/m7-group-logo.png` | Header logo, sample report cover |
| `src/assets/brand/m7-group-logo-white.png` | Footer logo |
| `public/favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png` | Site icons |
| `public/media/m7-health-check-1080p.mp4` | M7's VSL, supplied through Pixel8 on 7 December 2026 as `M7_Health_Check_16x9_4K.mp4`. Re-encoded from the 4K master to 1080p H.264 for the web; nothing else changed. Captions are burned into the picture |
| `src/assets/media/vsl-poster.jpg` | Video thumbnail: a frame from that video, about half a second in, with one fading caption word painted out |

## Placeholder media made for this build

| File | Notes |
| --- | --- |
| `public/media/placeholder-video.mp4` | 20-second navy slate. No people, no claims. Plays in the four client video slots on staging until the finished videos are added. Never part of a production build |
| `public/media/placeholder-captions.en.vtt` | Captions for the slate |

## Photography

None. The three Unsplash industry photographs used in earlier versions were removed on 7 December 2026 when the case-study cards became client videos.

## Typeface

Inter, by Rasmus Andersson, under the [SIL Open Font License 1.1](https://openfontlicense.org). Self-hosted as `src/assets/brand/inter-latin-variable.woff2` (Latin subset, variable weight). Inter is the typeface m7group.ca uses.

## Icons

Drawn for this project in `src/components/Icon.astro`, except the phone outline, which is from [Feather](https://feathericons.com) (MIT License). The double-slash mark in `SlashMark.astro` is drawn after the slash in the M7 logo.
