# Assets and licences

## M7 Group (client-owned, taken from m7group.ca)

| File | Use |
| --- | --- |
| `src/assets/brand/m7-group-logo.png` | Header logo, sample report cover |
| `src/assets/brand/m7-group-logo-white.png` | Footer logo |
| `public/favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png` | Site icons |
| `public/media/m7-health-check-1080p.mp4` | M7's VSL, supplied through Pixel8 on 7 December 2026 as `M7_Health_Check_16x9_4K.mp4`. Re-encoded from the 4K master to 1080p H.264 for the web; nothing else changed. Captions are burned into the picture |
| `src/assets/media/vsl-poster.jpg` | Video thumbnail: a frame from that video, about half a second in, with one fading caption word painted out |

## Client videos (supplied by Pixel8, 7 December 2026)

Four 30-second videos, each based on a client review that M7 publishes. The person on screen in each is an AI-generated model, not the client; the page says so under the carousel.

| File | Supplied as | Notes |
| --- | --- | --- |
| `public/media/client-etlas-freight.mp4` | `buerhan.mp4` | Buerhan Maierdan, Etlas Freight. The Etlas Freight logo appears on the wall behind the presenter |
| `public/media/client-gotech.mp4` | `bruno.mp4` | Bruno da Silva, GoTech |
| `public/media/client-lotus-logistics.mp4` | `lotus.mp4` | Anastasiia Karasevych, Lotus Logistics Inc. |
| `public/media/client-ivan-monrreal.mp4` | `ivan.mp4` | Ivan Monrreal |
| `public/media/client-*.en.vtt` | made for this build | English captions, transcribed by machine from each video's sound, with names and "M7" and "Odoo" corrected by hand. Not yet checked by someone listening |
| `src/assets/media/client-*.jpg` | made for this build | Thumbnails: a frame from the first half-second of each video, untouched |

Each video was re-encoded from the supplied 1080p file to a smaller 1080p H.264 file for the web (76 MB down to 36 MB in total); nothing else was changed. The placeholder slate video and its captions, used until these arrived, have been removed.

## Photography

None. The three Unsplash industry photographs used in earlier versions were removed on 7 December 2026 when the case-study cards became client videos.

## Typeface

Inter, by Rasmus Andersson, under the [SIL Open Font License 1.1](https://openfontlicense.org). Self-hosted as `src/assets/brand/inter-latin-variable.woff2` (Latin subset, variable weight). Inter is the typeface m7group.ca uses.

## Icons

Drawn for this project in `src/components/Icon.astro`, except the phone outline, which is from [Feather](https://feathericons.com) (MIT License). The double-slash mark in `SlashMark.astro` is drawn after the slash in the M7 logo.
