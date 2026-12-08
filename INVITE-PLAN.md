# Gopika ❤ Harish: Bike-Ride Save the Date (v2 plan)

The animated invite becomes a **cartoon bike ride from Trichy to Chennai**. It plays like **Instagram stories**: 3 short chapters, about **13.5 seconds** in total, with music looping in the background.

> ## ✅ Status (21 Nov 2026): built, running at http://localhost:5190
> - Uses A `bike-couple.png`, B `bike-couple-ride.mp4` and C `bike-couple-parked`.
> - The video's zoom-out jump at 3 s, its green background and shadow, and the KlingAI watermark are all fixed in code, so the video works and doesn't need regenerating.
> - **Still needed from you:** see section 8 at the bottom.

This file has everything needed to make it:
1. The final concept and timing
2. The exact AI prompts for the couple and bike artwork (**your part**)
3. Where to put the files, and what happens after

---

## 1. Event details (used in the invite)

| | |
|---|---|
| Event | **Reception** · திருமண வரவேற்பு |
| Date | **Tuesday, 19 January 2027** |
| Time | **To confirm.** The countdown currently uses 7:00 PM IST. |
| Wedding | **Wednesday, 20 January 2027, 9:00 AM onwards** (muhurtham) at **Arulmigu Ashtalakshmi Temple**, Besant Nagar, Chennai. **The map link is a placeholder search.** |
| Venue | **The Savera**, Dr. Radhakrishnan Salai, Mylapore, Chennai |
| Map link | https://maps.app.goo.gl/kBxr4ChZmVJtroEg8 |
| Groom | Harish, from **Trichy** (திருச்சி) |
| Bride | Gopika, from **Chennai** (சென்னை) |

---

## 2. The story: 3 chapters, ~13.5 s total

**One continuous ride.** The couple stays in place on the bike near the centre of the screen while the world scrolls past behind them. Nothing cuts between chapters, so the road, roadside and landmarks carry straight on into the next one.

| # | Chapter | Duration | Background passing by | Text on screen |
|---|---|---|---|---|
| 1 | **Trichy** (intro) | 0 – 4 s | Rockfort pencil sketch (Kaveri bank) | G♥H monogram · "Two hearts, one journey" · 📍 *Trichy · திருச்சி · Harish's hometown* |
| 2 | **Chennai** (names) | 4 – 8.5 s | Temple-by-the-sea watercolour | *Gopika* and *Harish* · கோபிகா ♥ ஹரீஷ் · "are tying the knot" · 📍 *Chennai · சென்னை · Gopika's hometown* |
| 3 | **The Savera** (save the date) | 8.5 – 13.5 s, then **holds** | The Savera pen sketch. The bike slows and **stops in front of the hotel**. | **Save the Date** · Reception · Tuesday · Jan 19th · 2027 · The Savera, Mylapore · **live countdown** (days · hours · mins · secs) · Directions button |

- After chapter 3 finishes, the screen **stays on Save the Date**. The countdown keeps ticking and the music keeps looping.
- Nice coincidence: the song's beat drop (about 10 s into the clip) lands just as Save the Date appears.

### What moves (layers, back to front)
1. **Sky / paper wash:** soft, barely moving.
2. **Landmarks (far):** Trichy Rockfort sketch → Chennai temple watercolour → The Savera pen sketch. They drift by slowly.
3. **Roadside (middle):** coconut palms, lamp posts, and yellow-topped Tamil Nadu milestones counting down: *சென்னை 330 → 120 → 0 km*. These pass faster.
4. **Road (front):** asphalt with moving white lane dashes. Fastest.
5. **The couple on the bike:** fixed in place, with spinning wheels, a slight suspension bounce, and the pallu and jasmine fluttering.
6. **Top garland:** mango-leaf thoranam, jasmine strands and brass bells (from the current version).

Speed: the ride cruises through chapters 1–2, eases off during chapter 3, and comes to a **stop** at The Savera. The parked pose is optional (asset C).

---

## 3. Controls (Instagram-stories style)

| Gesture | What happens |
|---|---|
| **First tap** ("Tap to start" screen) | Opens the invite and starts the music. Phones need one tap before sound can play. |
| **Tap right side** | Next chapter |
| **Tap left side** | Previous chapter, or restart the current one if more than 1 s in |
| **Tap & hold** | Pauses the story (the ride, the text animations and the progress bar). Release to resume. |
| **Progress bars** | 3 thin bars at the top fill up as each chapter plays |
| Buttons (end screen) | 🔊 mute / unmute · ⟲ replay · 📍 Directions |
| Desktop | Same taps with the mouse, plus ← / → keys and Space to pause |

### Music rules
- **Track:** `Mental Manadhil.mp3`, using **0:02 → 0:35** of the song (33 s, instrumental, skipping the 2 s of silence at the start).
- **Plays as one continuous loop.** It starts on the first tap and loops 0:02 → 0:35 → 0:02… with a short crossfade at the loop point.
- **Navigation never touches the music.** Tapping next/previous or replaying changes only the story; the music carries on uninterrupted.
- **Hold-to-pause also leaves the music playing.** Only the 🔊 button stops it. (If you'd rather it paused on hold like Instagram, that's a one-line change.)
- This is a film song (A.R. Rahman, *OK Kanmani*), so **share the link privately only**. Don't post it publicly.

---

## 4. Assets

### Already done (in `assets/`)
| File | What it is |
|---|---|
| `trichy-sketch.webp`, `trichy-colour.webp` | Rockfort on the Kaveri. Pencil sketch plus a light wash (from the public-domain 1797 Daniell painting). |
| `chennai-temple.webp` | Your temple-by-the-sea watercolour (cropped) |
| `savera-sketch.webp`, `savera-colour.webp` | The Savera pen sketch plus a light wash |
| `og.jpg` | WhatsApp link preview (crop of your poster) |

### Your part: the cartoon couple on the bike
| | File name to save | Needed? |
|---|---|---|
| **A** | `bike-couple.png` | **Required** |
| **B** | `bike-couple-ride.mp4` | Recommended (makes the ride feel alive) |
| **C** | `bike-couple-parked.png` | Optional (the ending pose at The Savera) |

**Put all three in the project folder** (`harish-gopika/`, next to this file). Use exactly these names.

---

## 5. How to generate the artwork

### Ground rules (for every asset)
- **Background must be pure flat green `#00FF00`.** I remove it automatically, so it must be one even colour with no shadows, no floor and no gradient.
- **Nothing green on the people or the bike.** No green leaves, clothing, reflections or bangles, or those parts will turn see-through.
- **Bike facing RIGHT, exact side view**, so the wheels look like perfect circles.
- **Whole bike and both people fully in frame**, with empty space around them.
- **No motion blur, no text, no watermark.**
- **Download the highest resolution** the tool gives you.

---

### Asset A: `bike-couple.png` (still image, REQUIRED)

**Tool:** ChatGPT (image generation) **or** Google Gemini (Nano Banana). Both keep faces from a photo well.
**Upload:** `couples.jpeg`, then paste this prompt:

```
Using the two people in the attached photo as the exact likeness reference, create a cartoon illustration of them riding a Royal Enfield Classic 350 motorcycle together.

STYLE: modern Indian wedding-invite caricature, clean digital illustration, flat colours with soft cel shading, crisp dark outlines, friendly slightly exaggerated features with big happy smiles. Keep their real faces recognisable:
- Man (rider, in front): round thin wire-frame glasses, short black hair, full neatly trimmed black beard, medium-brown skin.
- Woman (pillion, behind him): long black hair in a loose braid, soft round face, medium-brown skin, small gold earrings.

OUTFITS:
- Man: cream silk kurta, white veshti with a thin gold border, brown leather sandals. Both hands on the handlebar.
- Woman: magenta-pink Kanchipuram silk saree with a wide gold zari border, gold temple-jewellery necklace, gold jhumkas, bangles, a string of white jasmine flowers in her hair. She sits SIDE-SADDLE on the pillion seat, both legs on the side facing the viewer, one arm around his waist. The saree pallu and her hair flow backwards in the wind.
- Both are looking toward the viewer, smiling.

MOTORCYCLE: Royal Enfield Classic 350, deep maroon with chrome details, round headlamp, spoked wheels. EXACT side profile, bike facing RIGHT, so both wheels appear as perfect circles (not ellipses). The whole bike and both riders fully inside the frame with generous empty margin on all sides.

BACKGROUND: solid, flat, pure chroma-key green (#00FF00), perfectly uniform. No floor, no road, no shadow, no gradient, no vignette. Nothing green on the people or the bike: no green leaves, no green clothing, no green reflections.

Sharp clean edges, no motion blur, no text, no watermark, no logo. Landscape 3:2, highest resolution available.
```

**Tips**
- Generate **4–6 versions** and pick the one where both faces look most like you.
- To fix a face, reply in the same chat: *"Keep everything exactly the same, but make his face (or her face) match the photo more closely."*
- To fix the pose or bike: *"Keep the faces and outfits exactly the same; make the bike an exact side view facing right with perfectly round wheels."*
- **Keep this chat open.** You'll reuse it for asset C so the characters stay consistent.
- Save the best one as **`bike-couple.png`**.

---

### Asset B: `bike-couple-ride.mp4` (riding loop, RECOMMENDED)

**Tool:** any one of **Kling AI** · **Runway (Gen-4)** · **Google Veo (Flow)** · **Sora**, in **image-to-video** mode.
**Start frame:** upload `bike-couple.png` (asset A).
**Settings:** **5 seconds**, **1080p**, **no audio**, aspect ratio the same as the image (3:2 or 16:9).

**Prompt:**
```
Static locked-off camera, no camera movement at all. The couple rides the motorcycle in place: the bike stays exactly centred in the frame and never moves across it. Both wheels spin forward continuously, the bike bounces gently on its suspension, her saree pallu, hair and jasmine string flutter backwards in the wind, his kurta ripples slightly. They keep smiling; she leans her head lightly toward his shoulder. Background remains pure flat chroma-key green #00FF00 for the entire clip. No zoom, no pan, no road, no scenery, no shadow, no new objects.
```

**Negative prompt** (if the tool has this field):
```
camera movement, zoom, pan, background change, road, scenery, shadow, motion blur, text, extra people, face change, deformed hands, bike moving out of frame
```

**Check before saving**
- The bike stays in the same spot for the whole clip.
- The faces don't change partway through.
- The background stays pure green, with no shadows appearing under the bike.

If it fails these checks after 2–3 tries, **skip it**. I'll animate asset A in code instead (spinning wheels, bounce, fluttering pallu).
Save the best one as **`bike-couple-ride.mp4`**.

---

### Asset C: `bike-couple-parked.png` (ending pose, OPTIONAL)

**Tool:** the **same chat** you used for asset A, so the characters match.
**Prompt:**
```
Same two characters, same outfits, same maroon Royal Enfield, same art style and same pure #00FF00 green background. Now the bike is parked on its side stand, facing right. He stands beside the bike and she stands next to him holding his arm; both wave happily at the viewer. Full bodies and the whole bike in frame with margin, no shadow, no text.
```
Save as **`bike-couple-parked.png`**. At the end, the bike pulls up at The Savera and switches to this pose. Without it, the couple simply stays on the stopped bike.

---

### Asset D: `background-panorama.png` (one continuous background) ✅ in use since 8 Dec

At the moment the background is three separate pictures (the Trichy sketch, the temple watercolour, the Savera sketch) with gaps between them. Asset D replaces them with **one long painting** that the couple rides along, so the whole trip is a single continuous scene.

**This one is NOT on green screen.** It's a full painting with sky.

#### How the invite uses it (why the prompt is so specific)
- It scrolls slowly **behind the road**. The road, roadside palms, milestones, bike and gantry sign stay in code, in front of it.
- **The bottom edge is the roadside.** The painting ends at a flat, level line of grass, and the road starts right there. Anything below that line would be hidden.
- **The top ~55% sits behind the words** (names, Save the Date board), so it must be calm, open sky.
- The three landmarks must sit at fixed spots across the width so each one is centred on screen during its chapter:

```
|<----------------------------------- full width ----------------------------------->|
 0%        15%           30%      40%        50%        60%     75%      85%       100%
 [TRICHY ★ Rockfort]  countryside  [CHENNAI ★ temple by the sea]  city  [★ THE SAVERA]
  morning light  ─────────────────────▶  bright midday  ────────────────▶  golden evening
```

#### Tool and size
| Tool | How |
|---|---|
| **Midjourney (best for this)** | Paste the prompt and add `--ar 4:1` at the end (or `--ar 3:1` if 4:1 looks squashed). Upscale the best one. |
| **ChatGPT / Gemini** | They make 16:9 at most. Make it in **3 parts** (see "Making it in parts" below). |
| **Photoshop (Generative Expand) / Ideogram (Extend) / Leonardo (Canvas)** | Make the centre part first, then extend left and right with the same prompt. |

- **Size:** as wide as possible. At least **4000 × 1000 px**; ideally **6000 × 1500 px** or more.
- **References:** attach these images so the landmarks look right:
  - `Shri Ashtalakshmi Temple by the Sea.png` (the Chennai temple)
  - `source/landmarks/savera-colour.webp` (a real photo of The Savera). Or save a photo from saverahotel.com.
  - Optionally, a photo of the Trichy Rockfort from the web.

#### The prompt
```
A very wide, seamless panoramic landscape painting for a Tamil wedding invitation, read from left to right as one continuous journey from Trichy to Chennai, Tamil Nadu, India.

STYLE: soft hand-painted watercolour and gouache illustration with delicate ink outlines, gentle paper texture, warm and slightly muted pastel colours (not saturated), calm and elegant like a premium Indian wedding invite. Consistent style, light direction and horizon across the entire width. Simple, uncluttered shapes.

COMPOSITION RULES (very important):
- The ground line is a FLAT, LEVEL strip of soft green grass running straight across the ENTIRE bottom edge at the same height everywhere (the bottom 8% of the image). Nothing below it. No road, no path, no vehicles.
- All buildings and landmarks stand on that same ground line and stay in the LOWER 45% of the image height.
- The UPPER 55% of the image is open sky only: soft gradient with a few light wispy clouds, no birds, no objects, low detail.
- The sky colour changes gradually across the width: soft peach sunrise on the far left, clear pale blue midday in the middle, warm golden-pink sunset on the far right.

LEFT TO RIGHT:
1. Far left (0-30%): TRICHY in early morning. Centred at about 15% from the left, the Rockfort of Tiruchirappalli: a huge rounded granite rock hill with the small white Ucchi Pillayar temple on its summit and old fort walls, with the calm Kaveri river and stone bathing ghats in front, coconut palms and banyan trees around. A faint Srirangam temple gopuram far in the distance.
2. Between (30-40%): Tamil Nadu countryside: green paddy fields, coconut and palmyra palms, banana trees, a small village temple, tiled-roof houses, gentle hills far away.
3. Centre (40-60%): CHENNAI by the sea at midday. Centred at exactly 50%, a South Indian coastal temple with a tall colourful carved gopuram tower standing on rocks right by the Bay of Bengal (like the Ashtalakshmi temple at Besant Nagar), sandy beach, gentle blue sea behind it, a few wooden fishing boats on the water, coconut palms.
4. Between (60-75%): Chennai city: the Kapaleeshwarar temple gopuram of Mylapore in the distance, old colonial buildings, leafy rain trees along the skyline.
5. Far right (75-100%): THE SAVERA hotel in golden evening light. Centred at about 85% from the left, a tall white modern hotel building of about 11 floors with rows of small arched balconies and the word "SAVERA" in red letters on the very top, a lower white wing on its left, leafy trees in front, warm festive glow, a few strings of soft fairy lights.

NO people, NO animals, NO vehicles, NO road, NO text or letters anywhere except "SAVERA" on the hotel, NO watermark, NO border or frame, NO vignette. Seamless continuous scene, no visible seams between sections.
```

#### Making it in parts (if your tool can't go wider than 16:9)
1. **Part 1** (left): the prompt, but replace "LEFT TO RIGHT" with just item 1 + item 2, and say *"this is the LEFT end of a panorama; the right edge must continue naturally"*.
2. **Part 2** (centre): upload Part 1 and say *"continue this exact painting to the right, same style, same ground line height and same sky"*, then describe items 3 + 4.
3. **Part 3** (right): upload Part 2 and continue in the same way with item 5.
4. Give me the 3 files as **`background-1.png`, `background-2.png`, `background-3.png`** and I'll blend the joins.

**Tips**
- Make sure the **grass line at the bottom is at the same height** all the way across. It's the one thing that will look wrong if it drifts.
- Check the landmarks are roughly at **15% / 50% / 85%** of the width. I can shift them a little, but not much.
- Hotel lettering from AI is often off. If "SAVERA" comes out wrong, that's fine: tell me and I'll patch it in.

Save it in the project folder as **`background-panorama.png`**, or as the 3 parts.

### Asset E: `couple-wedding.png` (wedding-page pose, OPTIONAL, NEW)

At the moment the wedding page reuses the parked-and-waving pose (asset C). A pose in wedding attire, swapping garlands, would make the last page feel like the wedding itself. Make it in the **same chat as asset A**, so the faces and style match.

```
Same two characters, same art style, same pure #00FF00 green background. Now they are at their Tamil wedding (muhurtham): she wears a rich red-and-gold Kanchipuram bridal silk saree, gold temple jewellery, a jasmine-and-kanakambaram braid and a thin gold forehead chain; he wears a cream silk veshti and angavastram with a gold zari border. They stand facing each other, slightly turned toward the viewer, each holding up a thick wedding garland (red roses and white jasmine) about to place it on the other, both smiling. No motorcycle. Full bodies in frame with generous margin, no shadow, no text, nothing green on them.
```
Save it as **`couple-wedding.png`** in the project folder. I'll cut it out and switch to it when the bike stops at the temple.

### Asset F: space between The Savera and the temple (panorama edit, OPTIONAL, NEW)

In `background-panorama2.png` the hotel and the Ashtalakshmi temple touch, so the wedding page can't centre the temple. Don't regenerate the whole picture. That would change every landmark. **Only fill in two empty strips** I've already cut open for you.

**Ready-made files in `panorama-edit/`:**
| File | What it is |
|---|---|
| `1-with-gaps.png` | The panorama, cut between the hotel and the temple and pulled apart (**650 px gap**), plus **400 px** of empty space after the temple. Gaps are transparent. |
| `1-with-gaps-white.png` | The same, with the gaps white (for tools that don't like transparency) |
| `2-mask.png` | White = the areas to fill (overlaps the painting by 24 px so the joins blend) |

#### Option 1: Photoshop Generative Fill (best, keeps everything else pixel-perfect)
1. Open `1-with-gaps.png`.
2. Select the **middle gap** with the Rectangular Marquee, and drag it ~30 px into the painting on both sides.
3. Click **Generative Fill** and paste **Prompt 1** below. Pick the variation whose sky, grass line and trees continue best.
4. Select the **empty strip on the far right** (again overlapping the temple by ~30 px), click **Generative Fill**, and paste **Prompt 2**.
5. **File → Export → PNG**, saved as **`background-panorama3.png`** in the project folder.

#### Option 2: ChatGPT / Gemini image editing (free)
Upload `1-with-gaps-white.png` and say:
> "Fill ONLY the two white areas so the painting continues seamlessly. Do not change anything else in the image, keep every existing building, tree and colour exactly as it is."

Then paste Prompt 1 (for the middle) and Prompt 2 (for the right end) in the same message. In ChatGPT you can also use the **select / brush** tool on each white area and give the prompt for that area. If it redraws the existing landmarks, use Option 1 or 3 instead.

#### Option 3: Krea / Leonardo Canvas / Ideogram Canvas (inpaint)
Upload `1-with-gaps-white.png`, and use `2-mask.png` as the mask (or paint over the white areas). Then use the prompts below.

**Prompt 1: the middle gap (between The Savera and the temple)**
```
Seamlessly continue the surrounding soft watercolour-and-gouache painting with delicate ink outlines, same warm golden-evening light and peach-pink sky. A calm, leafy Besant Nagar street scene in Chennai: low one- and two-storey old Madras houses with red-tiled roofs and verandas, a few big shady rain trees and neem trees, two or three coconut palms, a small white roadside shrine, low compound walls with bougainvillea. Everything stays LOW (below the height of the hotel's lower floors) so the sky above is open and soft. The flat green grass strip continues across the bottom at exactly the same height as on both sides. No tall buildings, no temple towers, no people, no vehicles, no road, no text.
```

**Prompt 2: the right end (after the temple)**
```
Seamlessly continue the painting to the right of the colourful South Indian temple: the temple's outer compound wall in white and ochre with a few small carved pillars, big trees and coconut palms around it, then a glimpse of the calm Bay of Bengal and Elliot's Beach sand at the far right edge under a warm golden-pink sunset sky. Same soft watercolour-and-gouache style with ink outlines, same light, the flat green grass strip continues across the bottom at the same height. No tall buildings, no people, no vehicles, no text, no border.
```

**Check before saving**
- The **grass line at the bottom** is level and at the same height all the way across.
- The **sky colours** flow across both joins with no visible seam or colour step.
- Nothing in the gap is taller than the hotel's lower floors, so the hotel and the temple stay the two stars.
- The temple itself and the "SAVERA" lettering are unchanged.

When `background-panorama3.png` is in the folder, tell me. I'll switch to it and update the landmark positions so the temple gets its own centred view on the wedding page.

---

## 6. Your checklist

- [ ] Generate **A** `bike-couple.png` and put it in the project folder
- [ ] (Recommended) Generate **B** `bike-couple-ride.mp4` and put it in the project folder
- [ ] (Optional) Generate **C** `bike-couple-parked.png` and put it in the project folder
- [ ] (Optional, new) Generate **D** `background-panorama.png`, one continuous background, and put it in the project folder
- [ ] (Optional) Fill the gaps in `panorama-edit/` (**F**) and save as `background-panorama3.png`
- [ ] Confirm the **reception time** for the countdown
- [ ] Tell Claude the files are ready

## 7. What Claude does after that

1. Removes the green screen from A / B / C.
2. Converts the riding loop into a transparent animation that plays on **both iPhone and Android**.
3. Trims `Mental Manadhil.mp3` to 0:02–0:35 and sets it up as a seamless loop.
4. Builds the road world: parallax layers, palms, lamp posts, milestones and lane dashes. The river and boat are removed.
5. Builds the stories engine: progress bars, tap left/right, hold to pause, and holding on the final screen.
6. Fits in the 3 chapters with the existing text, Tamil touches, garland, countdown and Directions button.
7. Tests it on phone and desktop sizes, then deploys it to a shareable link on Vercel (with your OK).

> If you'd like to see the ride and timing before your artwork is ready, Claude can build everything with a **placeholder bike** first. Your files then just drop in.

---

## 8. Still needed from you

| # | What | Why | Placeholder right now |
|---|---|---|---|
| 1 | **Reception time** | The countdown targets it | 7:00 PM IST (`start` in `site/config.js`) |
| 2 | **Where to host it** (a new Vercel project, plus a sub-domain if you'd like one, as with the last invite) | So friends get a link | Runs only on your Mac / Wi-Fi |
| 3 | **The full site address** once it's hosted | WhatsApp needs it for the preview card (`og:image` in `site/index.html`) | Relative path, so no preview card yet |
| 4 | Read through the wording: "are getting married!", "Two hearts · one journey / from Trichy to Chennai", "are tying the knot", and the Tamil lines | To make sure you're happy with it | As shown |
| 5 | *(Optional)* A cleaner riding video: pure `#00FF00` background, no camera move, no watermark, 1080p | Slightly crisper edges | The current one is fixed in code and works |

