# Reference analysis: the "cartoon characters in a 3D diorama" story Short

Source: a 93 s screen recording the user sent (2026-12-19) of two Instagram
Reels from one creator. Reel A (0:00-0:38) is an ad for their paid
course/skill. Reel B (0:39-1:33) is a real story Short on how a Prussian
king got people to eat potatoes using reverse psychology. Use B as the
format model. Do not copy the creator's characters, logo, name or wording.
Take the format, pacing and craft only, and use our own original character
design (see `visual-bible.md`).

## Timing (measured at 1 frame per second)
- Reel B story runs about 54 s and holds about 0.9-1.5 s per shot. That is
  about 45 shots in 54 s, and the picture changes nearly every caption.
- Captions show 1-2 words at a time and change on every spoken word or
  pair of words. There is never a frame without a caption while someone talks.
- The first frame already shows the payoff image (soldiers guarding a
  potato field). There is no intro, logo or "hi guys".
- **Loop ending:** the last line ("Nobody...") flows straight back into the
  first line, so replays feel continuous.

## Story structure (Reel B, beat by beat)
| Time | Beat | Example |
|---|---|---|
| 0-3 s | **Hook: strange image + mystery** | "a field of potatoes, soldiers guarding it, one strange order" |
| 3-8 s | **Stakes / weird detail** | "comes at night, look... guarding pig" |
| 8-20 s | **Problem** | nobody will eat potatoes ("the French say you get leprosy") |
| 20-30 s | **Failed attempts (escalating, funny)** | king eats one in public, a cook makes twenty dishes, Benjamin Franklin, a queen wears potato flowers |
| 30-33 s | **Low point** | "nobody will touch one" |
| 33-45 s | **The trick** | "PROPERTY OF THE KING" sign, armed guards day and night, guarded "like jewels" |
| 45-52 s | **Reaction escalates** | whispering "so valuable", first one climbs over at night, then ten, then half the village |
| 52-54 s | **Payoff + lesson** | "free... nobody wants it; guarded, it must be valuable. Psychology." |
| end | **Loop line** | "Nobody..." goes back to the start |

## Visual language
- **Characters:** simple flat 2D cartoon people (round heads, dot or oval
  eyes, heavy outlines, huge expressive brows and mouths) in period costume,
  placed inside **stylised 3D miniature worlds** (painterly, low-poly,
  tilt-shift blur, rich saturated colour). The 2D-in-3D mix is the
  signature of the format.
- **Shot types, cycled:** wide establishing shot (village, field, palace) →
  medium two-shot (dialogue) → big close-up reaction (eyes wide, sweat,
  smirk) → macro insert of a prop (potato on a velvet cushion, signboard,
  plate of dishes, crown) → crowd shot (one becomes ten becomes hundreds).
- **Lighting carries time and mood:** golden-hour orange = calm/start,
  deep blue night + warm lanterns = sneaky, candle-lit interior = royal.
- **Camera:** always moving. Slow push-ins, lateral slides, and a quick
  punch-in on a punchline. No static frames.
- **Graphics:** big diegetic signs inside the world ("PROPERTY OF THE KING",
  "FREE" crate), a name placard for famous people (gold parchment), and huge
  yellow stat numbers with a black stroke (Reel A: "53.4M").
- **Faces carry the joke:** every punchline cuts to a reaction close-up.

## Caption spec (copied into render.py)
- Heavy geometric sans (Poppins ExtraBold/Black), white, thick black stroke,
  slight shadow, about 11% of frame width per word, centred.
- Position: lower-middle (about 62-68% down), clear of the Reels/Shorts UI
  on the right and bottom.
- Pop-in: 70% → 108% → 100% scale in about 160 ms.
- Keep the punctuation (".", ":", ","): it signals rhythm.
- Key words in yellow; stats get a giant yellow number in the upper middle.

## Audio
- A single narrator, very fast: measured with Whisper at 77 words in the first 20 s (about 230 words per minute),
  with dramatic pauses before reveals.
- A light music bed under the voice, plus small foley (whoosh on cuts,
  "ding" on reveals, crowd murmur).

## Reel A (ad) learnings, use carefully
- Hook question: "How was this video filmed?" followed by a reveal. This is
  a strong curiosity hook.
- A "LAYER 01/06 · WORLD / PAINT / LIGHT / CAMERA / COLOR" progress chip
  helps for list-style content.
- Its revenue claim (53.4M views / about $9.4k in 90 days, shown on a YouTube
  Studio screenshot) is the creator's own sales pitch and is unverified.
- The "Comment ZERO" CTA is an Instagram DM-funnel tactic. On YouTube, use a
  pinned-comment or subscribe CTA instead.

## Reference 2: the creator's "3D engine" ad and the train-signal story (118 s screen recording)

What the creator says about it, from the screen text:
- Profile: "3D story Shorts, built in code with Claude".
- Sells "3D ENGINE + STUDIO + DISCORD", "CLAUDE CODE SKILL", "STUDIO / 2 EDITABLE FILMS".
- So it is a code 3D engine like ours, not AI images. The difference is in craft and density.

Why it looks rich, frame by frame:
1. **Atmosphere in every shot.**
   - Strong aerial haze: far objects fade into a warm or cool fog colour.
   - The sun is a glowing disc with bloom and soft god-rays.
   - Falling particles: snow in that film. For us: dust, ash, fireflies or rain.
   - Steam and smoke drift through the frame.
2. **Prop density.** Every frame is packed with modelled things:
   - Signal posts with ladders, finials and lamps; rails with sleepers and ballast.
   - Station buildings with lit windows, bare trees, telegraph poles, fences, snow on every top surface.
   - Nothing is an empty plane.
3. **Practical lights.** Warm lamps, windows and lanterns against a cool blue ambient (teal and orange). Lanterns glow with bloom and light the character's face.
4. **Camera.**
   - Low angles and very close to props: a lamp fills half the frame and the world sits soft behind it.
   - Over-the-shoulder and Dutch-tilt framings.
   - A slow constant push or orbit, rack focus, heavy depth of field.
   - Shots are about 2 s long.
5. **Characters.**
   - Pale cream egg heads, small dark brows and dot eyes, bold moustaches.
   - Glossy black peaked caps with a specular highlight; thick outlines on the clothes.
   - Cel shading with a soft shadow side.
   - Framed big (head and chest fill the screen) and held props in the foreground (lantern, bundle of flags).
6. **Grade.** Lifted blacks, soft bloom on every light, mild film grain, warm highlights and cool shadows.
