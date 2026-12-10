# Gopika ❤ Harish · Save the Date

A phone-first invite that plays like a story: Gopika and Harish ride a Royal Enfield from **Trichy**
(Harish's hometown) to **Chennai** (Gopika's), pass **The Savera** for the reception's Save the Date (with a live countdown),
and stop at the **Ashtalakshmi Temple** for the wedding. It's one continuous ride in four chapters, about 18 s in total, with
*Mental Manadhil* (0:02–0:35) looping underneath.

Tap right to skip, tap left to go back, press and hold to pause. The music never jumps. On a laptop
it shows as a phone-width column (← → and Space work too).

## Run it

```bash
python3 tools/serve.py 5190     # http://localhost:5190, also from your phone on the same Wi-Fi
```

`site/` is the whole website: plain static files, no build step. Previews: `/?t=9` freezes the
story at 9 s, and `/?play` skips the opening screen.

## Links to share

Live at **https://gopikawedsharish.justfilms.co.in/**


| Guests | Link | What they see |
|---|---|---|
| Everyone | `/` or `/?invite=all` | Trichy → Chennai → The Savera (reception, Save the Date + countdown) → Ashtalakshmi Temple (wedding) · ~18 s |
| Reception only | `/?invite=reception` | Trichy → Chennai → the ride stops at The Savera under the Save the Date board · ~13 s |
| Wedding only | `/?invite=wedding` | Trichy → Chennai → the ride passes The Savera and stops at the temple for the wedding card · ~13.5 s |

The cover's dates, the progress bars and the final **Directions** button follow the link. A link with an
unknown `?invite=` falls back to the full invite. Lists live under `invites` in `site/config.js`.

## Guest names

Guests type their name on the cover to open the invite. The first screen then greets them
("Dear Priya,"), and the name is recorded in a Google Sheet (downloadable as Excel). Setup:
**[GUEST-SHEET.md](GUEST-SHEET.md)**. The sheet's web-app URL goes in `guestLog.endpoint` in
`site/config.js`.

## Changing content

Names, the reception (date, **time for the countdown**, venue, map link), the wedding (date, time, venue,
map link), chapter lengths, the invite links and the music volume are all in **`site/config.js`**.

## Media

`tools/prepare_assets.py` turns the raw files in the project folder into `site/media/`:

| Raw file | Becomes |
|---|---|
| `bike-couple-ride.mp4` | `ride.mp4`: green screen removed, Kling's zoom jump and watermark removed, played forwards then backwards so it loops without a jump. Colour and transparency are side by side; `site/alpha-video.js` recombines them. |
| `bike-couple-parked.png` | `parked.webp`, lined up with the bike in the video (the pose at the end) |
| `bike-couple.png` | `ride-still.webp`, shown if a phone can't play the video |
| `background-panorama3.png` (newest `background-panorama*.png` wins) | `panorama.webp`: the one long Trichy → Chennai → Savera → Ashtalakshmi Temple background, with extra sky on top and the sea at the right end extended so the temple can be centred. The landmark positions are `PANO_POINTS` in the script. |
| `Mental Manadhil.mp3` | `music.mp3`, 0:02–0:35 with fades so the loop is smooth |

```bash
python3 -m venv .venv && .venv/bin/pip install pillow numpy scipy   # first time only
.venv/bin/python tools/prepare_assets.py                           # needs ffmpeg
```

## Deploy (Vercel)

Step-by-step guide: **[DEPLOY.md](DEPLOY.md)**. In short:

Import the repo with Framework Preset **Other** and no build command. `vercel.json` serves `site/`
and keeps search engines out. After the site has its address, set the full URL of `preview.jpg` in
the `og:image` tag in `site/index.html`, so WhatsApp shows the preview card.

The previous boat version is kept in `archive/v1-boat/`.
