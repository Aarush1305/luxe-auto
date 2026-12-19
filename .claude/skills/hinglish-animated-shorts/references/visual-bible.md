# Visual bible: our own look (original, not the reference creator's)

## House characters
Flat 2D cartoon people with **warm brown skin**, big round heads (about 40%
of body height), small bodies, thick dark-brown outlines, large white oval
eyes with tiny pupils, oversized expressive eyebrows, and simple line mouths
that go huge for emotion. Clothing is detailed and true to the period
(dhoti, kurta, pagdi, British red coats, Mughal jama, 1990s shirts...).

Recurring narrator mascot (optional, use in hook and loop shots):
**"Chacha Fact"**, a small round-faced man with round glasses, a thick
moustache, a mustard sleeveless jacket, and a raised finger for "suno...".

Create each recurring character once as a reference image or Element
(character sheet: front, 3/4, side, 4 expressions). Reuse it as a
reference in every shot so faces stay consistent.

## Worlds
Stylised 3D miniature diorama: painterly textures, soft global
illumination, tilt-shift depth of field, saturated but warm palette, and
Indian settings when the topic allows (havelis, bazaars, ghats, railway
stations, village fields, colonial offices, Mumbai chawls, startup offices).

## Prompt template (image, 9:16)
```
vertical 9:16 frame, {SHOT TYPE} of {CHARACTER(S) + action + emotion},
{SETTING + era}, {TIME OF DAY / lighting},
flat 2D cartoon characters with warm brown skin, big round heads, thick
outlines, huge expressive eyebrows, placed inside a stylised 3D miniature
diorama world, painterly textures, tilt-shift depth of field, cinematic
lighting, rich warm colours, high detail, no text{, except sign reading "..."}
```
Shot types: `wide establishing shot`, `medium two-shot`, `extreme close-up
reaction`, `macro close-up of {prop} on {surface}`, `crowd shot of dozens of
{people}`, `over-the-shoulder shot`, `low-angle hero shot`.

Negative/avoid: photorealistic people, anime, 3D-rendered faces, extra
fingers, garbled text, watermark, logos of real brands, real-person
likeness (for famous people use a cartoon caricature plus a name placard).

## Image to video (hero shots only)
5 s clip, prompt = the camera move + one small action:
"slow push-in, the man's eyebrows rise and he gasps, lantern flickers".
Use it for the hook, the reveal and the loop shot. Other shots can be stills
with the camera moves in render.py.

## Colour moods
| Mood | Light |
|---|---|
| calm / setup | golden hour, orange-teal |
| problem / tension | overcast, desaturated green-grey |
| sneaky / night | deep blue night, warm lanterns |
| royal / money | candlelight, red velvet, gold |
| payoff | bright midday, saturated |
