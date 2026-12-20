---
name: hinglish-animated-shorts
description: Make a vertical 9:16 Hinglish animated story Short (45-60 s) in the "flat cartoon characters inside a 3D miniature diorama" style. Covers topic → hook-first Hinglish script → shot list → image/clip generation → syncing the user's own voiceover (word-level cuts and captions) → final render. Use when the user gives a topic for a video/Short/Reel, sends a voiceover to sync, or asks for the animated Hinglish channel workflow.
---

# Hinglish Animated Shorts

The format: one narrator tells a strange true story in Hinglish. The
picture cuts every 1-1.5 s, captions pop 1-2 words at a time, and the last
line loops into the first. Full breakdown of the reference: `references/style-analysis.md`.
Our own characters and prompts: `references/visual-bible.md`. Niche and
channel strategy: `references/niche-research.md`.

Skill dir below = this folder. Projects live in `videos/<slug>/` at the repo
root (create it). The user follows the session in the Claude app, so put
deliverables there, not in /tmp.


## Always direct with the `director` skill

Every video made with this skill also follows `.claude/skills/director/SKILL.md`. Before building scenes:
- Write a `DIRECTION.md` in the video folder. Cover the four tracks per shot (movement, light, camera, sound): hero, change and payoff.
- Every move eases. Big moves get a wind-up (pull back 10-15%) and follow-through on loose parts.
- One brightest spot per shot, on the hero; the world around it at least twice as dark.
- Every camera move has a reason and arrives just after the action. Do not add shake for its own sake.
- Every visible move gets a material-matched sound on the contact frame. Drop the music bed just before the payoff.
- Run at least two look-and-fix rounds on contact sheets, using the director's checklist.
- For standalone 6-15 s films, or a hero moment, use `node ../director/scripts/direct.mjs check|stills|all film.js`.

## Step 1: Topic → script (send it to the user before making any images)
Write `videos/<slug>/script.md` in **Roman-script Hinglish**. Write it the
way people talk ("Toh basically...", "Socho zara", "Aur yahin pe twist
aata hai"), with English for nouns and numbers where people say them in
English. No pure shuddh Hindi, no pure English sentences.

Structure (45-60 s ≈ 150-190 words; the reference runs at about 230 wpm, Hinglish reads a bit slower):
1. **Hook 0-3 s.** Start on the weirdest image or result, as a mystery.
   ("Ek sarkaar ne saanp khatam karne ke liye paise diye... aur saanp badh gaye.")
2. **Setup.** Who, where, when, in 2-3 lines.
3. **Problem**, then **2-3 escalating attempts** (each a little funny).
4. **Twist / trick**, the clever or ironic turn.
5. **Reaction escalates** (one → ten → everyone).
6. **Payoff + one-line lesson.**
7. **Loop line** that leads naturally back into the hook's first words.

Rules: every line must be fact-checked. Use "kehte hain" for legends and
anecdotes, never invent numbers, and say only documented facts about living
people or companies. One line = one shot.

**Hard rule: a new visual at least every 2-2.5 s.** Keep each line to 6-7 spoken
words at most (about 2-2.3 s of VO). Split anything longer into two shots
with two different pictures (e.g. wide → reaction close-up).

Keep the viewer from getting bored: open a new question every 8-10 s ("Lekin
ek problem thi...", "Aur yahin pe twist aata hai..."), and plant one
tease early that pays off near the end ("Aur ye sirf ek baar nahi hua").
Mark punch words with `*word*` (yellow captions).

Line format (see `templates/script.md`):
```
[S07 motion=punch big="₹ INAAM" prompt="poster on wall: reward for every dead cobra"] Toh unhone ek order nikala: har cobra pe *inaam*.
```
- `motion`: push_in, pull_out, pan_left, pan_right, pan_up, pan_down, punch (hit on punchlines), shake (chaos), static
- `big`: giant yellow overlay text for stats or reveals (use sparingly)
- `prompt`: what the picture shows (feeds step 2)

Also give the user: 3 title options, a thumbnail idea, and a 2-line
description with hashtags. They record the VO from this script.

## Step 2: Visuals

### A. Code engine (default: free, no credits)
`engine/` is a small Three.js diorama engine: stylised 3D worlds (sky/light
presets, a stylised Taj, gardens, towns, rooms, bombers, fire, clouds,
bamboo scaffold, cloth) plus flat 2D cartoon sprites (`engine/chars.js`:
worker, officer, general, guard, pilot, soldier, villager, mascot; 12
expressions, poses and props), a 2D overlay layer (crosshair, window frame,
flash, grade, vignette) and close-up depth of field.

The look that makes it read like the reference (keep all of it on):
post chain RenderPass → Bokeh DoF → Unreal bloom → grade (warmth,
contrast, vignette, grain); a Reflector pool for real reflections; a PMREM
environment from the sky dome; soft 2048 shadows that the sprite characters
cast too; procedural canvas textures (`engine/textures.js`: marble,
sandstone, grass, soil, wood, plaster, cloth), so no surface is a flat colour;
instanced grass and flowers. Characters are lit sprites (painted head volume
and rim light), not flat stickers. Shape and extrude geometry has world-unit
UVs, so give those meshes a texture repeat of about 0.05.

Characters are rigged (`engine/chars.js` → `drawPart`): head, torso, two
arms, two legs and a prop are separate lit planes, so give them life in every
shot, never a frozen sticker:
- `walk: true` / `run: true`, or `move: [from, to]`, which walks automatically. Crowds take `run`, `scatter` and arrays for `pose`, `expr` and `prop`.
- `wave: true` (panic or cheering arms), `talk: true | [t0, t1]` (mouth flaps, head nods).
- `swap: [{t, expr, pose, prop}]`: the arms tween to the new pose.
- They also blink, breathe and sway on their own.

Types: worker, officer, general, guard, pilot, soldier, villager, woman, mascot.
Poses: down, hold, point_up, hands_head, thumbs, raise, carry, salute, push, shrug, wave, present.
Props: lantern (lit), bamboo, rifle, coin, rope, bundle.
Expressions add `scream`.

War and action kit:
- `bomber({col, trail})`: detailed twin-engine plane with spinning props, glass nose and canopy, markings and engine trails; it banks and bobs.
- `bombs(plane, [t...])`.
- `explosion(x, y, z, t0, size)`: flash, fireball, smoke and debris.
- `flak(center, n)` and `smoke(x, z)`.

`house()` adds plaster, shutters, awnings, balconies, rooftop tanks and chattris. `room()` adds a bookshelf, rug, frames, curtains, a light shaft and a hanging lamp. `desk()` adds a lamp, phone and ink pot.

1. Write `videos/<slug>/scenes.js` that exports `shots = { S01: (E) => spec, ... }`
   with one entry per script shot ID (see `videos/taj-mahal-chhupa/scenes.js`).
   A spec is `{ cam: {from, to, look, lookTo, fov, shake, punch}, dof, overlay(ctx,t,E), grade }`.
   Use `closeup(E, charOpts)` for reaction shots. Each shot gets one clear
   subject, a moving camera, and a light preset that matches the mood.
2. Check the look first with one still per shot, and look at every still:
   ```bash
   cd <skill>/engine && npm install   # once (three)
   node render_shots.mjs --project ../../../../videos/<slug> --stills
   ```
   Fix anything off-frame, blocked or too dark, then render the clips
   (about 3.5 s each, about 0.2-0.5 s per frame in software WebGL):
   ```bash
   node render_shots.mjs --project <abs path>/videos/<slug> --fit --scale 0.75 [--only S03,S07]
   ```
   Once the VO is aligned (words.json exists), use `--fit`: each clip then
   matches its shot length plus 0.4 s, so camera moves and actions finish
   on screen instead of being trimmed. Without a VO, use `--seconds 3`.
   `--scale 0.75` renders at 0.75× and upscales (about 1.2 s per frame with
   full post, so 30 shots take about 1 h). Split the list across 2 background
   workers.
   This writes `shots/<ID>.mp4`, which render.py picks up. A shot shorter
   than its clip is trimmed. A longer one gets re-framed cuts.
3. Missing a building block? Add it to `engine/engine.js` (keep it generic)
   rather than inside one video's scenes.

#### Heist / museum kit (`engine/heist.js`, import in scenes.js as `import * as K from '/heist.js'`)
Metres scale (characters `h: 1.8`). Builders: `louvreCourt` (glass pyramid + wet reflective paving + palace
wings), `facade` (classical bays, pilasters, mansard roof, dormers, pavilions, optional balcony), `seineQuay`,
`parisSkyline`, `liftTruck` (`userData.setLift(u)`, `.platform`, `.tilt`), `cone`, `scooter`, `policeCar`,
`apolloGallery` (gilded vault, damask walls, portraits, reflective parquet), `vitrine`, jewels
(`necklace`, `tiara`, `crown` with twinkling sparkles), `jewelStage` (black studio + bokeh for macro shots),
`stopwatch`, `sparks`, `shatter`, `flames`, `airport`, `lab` + `dnaHelix` + `evidence`, `jail`,
`questionMark`. Overlay helpers: `title` (glossy gold/red/blue text with moving shine), `stamp`, `noCam`,
`scanUI`, `fingerprint`.
New outfits: `thief` (hi-vis vest, white hard hat, face mask, gloves), `police`, `museum`, `tourist`,
`tourist2`; props `grinder`, `torch`, `sack`; poses `work`, `run`.

#### Rules learned on the Louvre video
- **<= 2 s per visual**: a shot can hold hard cuts with `cams: [{until: 0.5, from, to, look, ...}, {...}]`.
- Draw title cards in the shot `overlay` (glossy) and leave `big=` out of script.md, or they double up.
- A point light that ends up exactly on a surface makes NaN pixels and bloom turns the frame black. The
  composer now has a NaN/Inf guard pass, but still keep lights a little off characters and props.
- Exterior scenes in metres need a front fill light; the sun preset alone leaves facades dark.
- QA before the long render: `render_shots.mjs --stills --scale 0.4 --at 0.25,0.8` gives one still per cut.
- No VO yet? Write an estimated `words.json` (about 3.1 words/s) so `--fit` can size clips; re-run
  align + `--fit` once the real VO arrives.

### B. AI images (Higgsfield, costs credits)
Build each shot's prompt from the template in `references/visual-bible.md`
(our own warm-brown-skinned cartoon characters in a 3D diorama world). Cycle
shot types: wide → two-shot → reaction close-up → prop macro → crowd.

1. `get_memory` once; check `balance`, then `estimate_image_cost` /
   `estimate_video_cost` for the whole batch, and **tell the user the
   credit cost and get a yes before generating**.
2. Recurring characters: make a character sheet once (preset
   `/character-sheet`), then pass it as the reference on every shot so faces match.
3. `generate_image_batch`, aspect ratio 9:16, one image per shot →
   save as `videos/<slug>/shots/S01.png`, ...
4. Hero shots only (hook, twist, loop): `generate_video` image-to-video,
   5 s, prompt = camera move + one small action → `shots/S01.mp4`.
   An `.mp4` beats a `.png` with the same ID.
5. Look at every image before using it: wrong era, garbled text, or extra
   limbs means regenerate.

No visuals yet? Render anyway. Missing shots become labelled placeholder
cards, so timing can be reviewed first.

**Without the VO yet** (the user wants to see the video first): make a
silent `vo.wav` with ffmpeg `anullsrc` of the estimated length (words ÷ 3
per second), run align with `--engine proportional`, and render. Replace it
with the real VO later and re-run steps 3-4.

## Step 3: Sync the user's voiceover
Save the VO as `videos/<slug>/vo.mp3` (or .wav/.m4a). Then:
```bash
python3 <skill>/scripts/align_vo.py --audio videos/<slug>/vo.mp3 \
  --script videos/<slug>/script.md --out videos/<slug>/words.json
```
- `--engine auto` tries Whisper word timestamps (faster-whisper or
  openai-whisper, `--lang hi`) and matches them to the script words
  (Devanagari is transliterated when `indic_transliteration` is installed).
  If no model can load, it falls back to `proportional`: silence detection
  plus letter-count spreading, fine when the VO follows the script.
- Whisper needs its model download hosts allowed (huggingface.co for
  faster-whisper, openaipublic.azureedge.net for openai-whisper) and
  `pip install faster-whisper indic_transliteration`.
- If the user went off-script, edit `script.md` to match what they actually
  said, then re-run (captions come from the script text).
- Check `match_rate` in the output. Below 70%, listen to a few spots and
  fix the script text.

## Step 4: Render
Sound design is built in. Generate the library once:
`python3 <skill>/scripts/sfx_gen.py --out <skill>/assets/sfx` (procedural, so
there are no licence issues). Each shot can take `sfx=crickets+wind`; loops
(crickets, wind, fire, plane, crowd, fan, war) fill the shot, while one-shots
(boom, ding, riser, tick, whoosh) hit at the cut. `motion=punch` adds a boom
automatically, `big=` adds a ding, and every cut gets a soft whoosh. The music
bed (`assets/sfx/music_tanpura.wav`, `--music-volume`, `--no-music`) is
sidechain-ducked under the VO. Transitions are xfades (`--trans 0.22`) that
cycle fade, smooth slide, zoom, blur and circle; force one with `trans=` on
a shot.

```bash
python3 <skill>/scripts/render.py --project videos/<slug> --preview   # fast check
python3 <skill>/scripts/render.py --project videos/<slug> \
  [--music bed.mp3] [--whoosh whoosh.wav]                             # final
```
Each cut lands 2 frames before the first word of its line. If a shot still runs
longer than `--max-shot` (default 2.5 s, e.g. the VO was slower), render.py
splits it with re-framed cuts (tighter crop on another part of the picture)
and lists those shots. Better fix: split the line and add a new image. Captions are
Poppins ExtraBold, white with a black stroke, pop-in, at 66% height.
Output: `videos/<slug>/out/final.mp4` (1080×1920, 30 fps, H.264/AAC). Music
ducks under the voice automatically. Only use music and SFX the user owns or
that are licensed for YouTube (YouTube Audio Library).

QA before handing over: pull frames at 2-3 timestamps and look at them
(captions readable and not under the UI, no placeholder left, last line
flows into the first), and confirm the length matches the VO. Then send the
file to the user.

## Do not
- Copy the reference creator's characters, logo, name or script.
- Use real people's photoreal likeness. Use a cartoon caricature plus a name placard.
- Invent facts or figures to make a story better.
- Spend generation credits without the user's go-ahead on the cost.
