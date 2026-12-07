# Assets and licences

## M7 Group (client-owned, taken from m7group.ca)

| File | Use |
| --- | --- |
| `src/assets/brand/m7-group-logo.png` | Header logo, sample report cover |
| `src/assets/brand/m7-group-logo-white.png` | Footer logo |
| `public/favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png` | Site icons |
| `src/assets/media/vsl-poster-placeholder.jpg` | **Placeholder** video thumbnail, composed from the team photograph on the m7group.ca homepage. Replace with the official VSL thumbnail. Confirm M7 is happy for this photograph to stand in on staging |

## Placeholder media made for this build

| File | Notes |
| --- | --- |
| `public/media/placeholder-video.mp4` | 20-second navy slate. No people, no claims. Replace with the official VSL |
| `public/media/placeholder-captions.en.vtt` | Captions for the slate, so the captions path is exercised |

## Photography

The three industry photographs are from Unsplash, used under the [Unsplash License](https://unsplash.com/license) (free for commercial use, no attribution required, modification allowed). They show places and equipment, not M7's clients or their premises, and are not presented as client work.

| File | Photographer | Source |
| --- | --- | --- |
| `src/assets/industries/trucking.jpg` | Vitalii Onyshchuk | https://unsplash.com/photos/qms-kprAgJM |
| `src/assets/industries/construction.jpg` | Hansjörg Keller | https://unsplash.com/photos/U1bHWKGPXQU |
| `src/assets/industries/retail.jpg` | Graddes | https://unsplash.com/photos/ViaenFxnsJI |

The retail photograph is cropped to 4:5 and lightly retouched: the few small shop names, a letting board with a phone number and a logo on a flag are softened so that no real business can be read from it. The licence and photographer of this one were read from the photograph's own Unsplash page on 7 December 2026.

If M7 has its own photography of client sites (with permission), it should replace these.

## Typeface

Inter, by Rasmus Andersson, under the [SIL Open Font License 1.1](https://openfontlicense.org). Self-hosted as `src/assets/brand/inter-latin-variable.woff2` (Latin subset, variable weight). Inter is the typeface m7group.ca uses.

## Icons

Drawn for this project in `src/components/Icon.astro`, except the phone outline, which is from [Feather](https://feathericons.com) (MIT License). The double-slash mark in `SlashMark.astro` is drawn after the slash in the M7 logo.
