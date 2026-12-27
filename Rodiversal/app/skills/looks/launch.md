GUIDE: Motion Maxxing: where things go
## 2. Off-centre layouts and when to use them

| Layout | Coordinates | Use when | IDs |
|---|---|---|---|
| Statement + hero object, split | hero centre (0.27, 0.50), r 0.16 W; menu left-aligned at x 0.70, bullet x 0.69 fixed, 6 words at 2.4% H, pitch 2.8% H; right 30% beyond the menu empty | One object with parameters/modes to name | M963 |
| Headline behind a device | headline centred behind the device, one sparkle in front (R8.1); device cropped (R9.4) | Product/hardware hero | M955 |
| Icon left of wordmark | icon x .33-.47 (0.14 W), wordmark ink x .49-.67; or flame .32-.38 + word .40-.68 | Any lockup (section 7) | M974, M946 |
| Mark right of wordmark | wordmark x .32-.60, 5-dot ring tail at x ~.65 | Brand where the mark is a loader/pointer | M926, M927 |
| Split phrase | halves at x .10 and x .72 with a gap that equals the inserted object's width | Sentence continues into an icon or waveform | M958, M965, M966 |
| Prompt box, end off-frame | box left x .42, top y .38, right end off-frame, never centred | Wide view of a long field | M931 |
| Centred card | portrait card .24-.29 W x .37-.41 H, centre (.51, .55) | A single output/product shot | M930, M932 |

**R2.1** WHEN you place one hero object and need labels/modes inside a diagram -> DO put the object on the left third (x 0.27) and the labels at x 0.70 -- *because* the eye reads object then list; the dead right edge keeps the list from crowding (M963). This is a lit object with a parameter list, not a text headline beside media: if the left element is a headline block, it is a deck layout (section 0).
**R2.2** WHEN a lockup has an icon and a wordmark -> DO put the icon left, same vertical centre, and let the combined bounding box (not the wordmark) centre on x 0.50 -- *because* optical balance beats arithmetic centring (M946, M974, M920).

## 3. How many things, how much empty

**R3.1** WHEN you compose any beat -> DO put 1 hero + at most 2 supporting elements on screen (statement frames: 1-2; UI frames: card + 3 rows; hook peaks: up to 4 groups for under 0.5 s) -- *because* the viewer reads one thing at a time; a 4th element must replace one (M913, M914, M930, M939, M947, M962).
**R3.2** WHEN you judge density -> DO budget ink + objects at 5-44% of frame area; the corpus's statement frames leave 85-95% of the frame free of ink (CTA lockup ~95%: M920; top and bottom ~40% empty every beat: M947; top 28% and bottom 28% empty around a magnified card: M913; top 0.27 H empty and nothing below y .56: M930; right 30% empty: M963) -- *because* free space is what makes a single 7% H line feel loud. "Free of ink" is not "flat": the free part is a ground made of something (a plate, a lit surface, texture, depth: world.md), with one focal point inside it. A frame that is only a flat swatch with a small element is the "minimalism as a hiding place" default; empty is allowed only when it does a job (a breath before a payoff, isolation after a matched cut) and for under about 1.5 s.
**R3.3** WHEN a long log/page scrolls past -> DO let the viewport run empty (M939 at 2.40 s: mostly empty below the last card) instead of inventing filler -- *because* a legible landing after volume reads as competence.
**R3.4** WHEN the claim IS a comparison (before/after, us/them) -> DO give the two things equal height and a shared baseline (Diagrams, comparison frame) -- *because* equal weight reads as a fair comparison (M936). This is the only case for equal side-by-side panels; in a proof see R3.5.
**R3.5 (HARD GATE, G4)** WHEN a proof or demo shows two panels (code + result, form + email, before + after) -> DO put them side by side in one frame ONLY if one is clearly the hero (>= 2x the other's area, the other a supporting texture) or the camera moves between them (a pan / push from A to B). Otherwise show ONE object per frame and cut or move the camera between them, carrying one edge or position across the cut. -- *because* two equal panels side by side read as a slide and each ends up at half the size it needs to be read; a test film with two 0.43 W panels failed this. Check: count the panels in every proof frame and compare areas.

## 8. Depth and layer order

Back to front:

1. Ground (a surface: a plate or screen from the capture, a material, a lit gradient with a source; flat only when the brand is flat or for a flood under 1 s. world.md).
2. Texture: dot grid, lattice, grain, small sparkles, or a real material from the capture. Screen-fixed, never inside the camera group, never above text (M913 dot grid screen-fixed; M964 tiles never scale with blocks; M967 lattice delayed 0.2 s). No ghost decoratives: faint giant words at 3-9% opacity, hairline rules, grid patterns used as "depth" are house-style slop (slop.md N20).
3. Background UI/panels, defocused 4-11 px or dimmed (M918 peak 11 px; M942 4 px; M956 7-15 px).
4. Hero object / camera group.
5. Claim text (headline). Screen-fixed, not parented to the camera, never blurred while the UI behind it is (M918, M958).
6. In-front accents only when the story needs depth: a sparkle over a phone corner, stickers over a card edge (M955, M930).
7. Caption/status pill: always frontmost text (M954).
8. Cursor: single instance on its own top layer outside the camera group, size follows camera scale (M914, M918, M919, M953, M969).

Allowed inversions (condition in brackets):
- Photo cards paint above a huge centred headline [cards irregular, overlap only the last letters, 3.27-4.20 s, M941].
- A stroke runs above phrases and below the product cluster [M947]; a hand-drawn loop runs behind both text and card [M933].
- A card rising from below occludes the headline bottom-up instead of fading it [M916].
- The cursor may drop behind a card between beats, blurred, and an orb may pass behind the cursor [M943].

**R8.1** WHEN a headline and a device share the frame -> DO put the headline behind the device and one sparkle/sticker in front of its corner -- *because* the device then sits in the same space as the type (M955).
**R8.2** WHEN you defocus the backdrop -> DO blur the UI (cap 11 px) and keep the type sharp -- *because* legibility holds and the UI still reads as proof (M918, M958).
**R8.3** WHEN something must disappear under another object -> DO occlude it (card rising 62% of travel in 0.13 s, hiding headline and bottle bottom-up) -- *because* occlusion implies physical space; fades imply a slide deck (M916).

## 9. Edge cropping as a device

**R9.1** WHEN a figure/avatar set shows reach -> DO crop it at the frame edge: right column touching the edge, top and bottom rows cut, 10 discs at .17 H (M933); 4 photo cards still on screen at the last frame at (.04, .17), (.98, .21), (.95, .82), (.03, 1.0) while the others have left (M941) -- *because* cropping says "there is more than you see".
**R9.2** WHEN a panel anchors a settle -> DO leave 0.20 W of its edge on screen at rest (card right edge x .20, only the last letters of its title showing) -- *because* an edge anchor keeps the composition tied without a visible box (M933, M934).
**R9.3** WHEN a second figure arrives to compare -> DO leave it cropped and moving at the cut (the second figure and its unit cropped at the right edge, never centred) -- *because* motion at the edge implies more (M936).
**R9.4** WHEN a device is the hero -> DO crop its top corners off-frame, bottom at y .97, screen ~.39 W (M955) -- *because* a fully visible phone is a mock-up; a cropped one is a hand-held object.
**R9.5** WHEN a late element enters from an edge -> DO have it arrive already filled as the pull-back reveals its cell (M937) -- *because* it reads as "the grid was always bigger".
**R9.6** WHEN you place type near an edge -> DO let a first word start oversized and clipped at the left edge as it shrinks (M918 first word at 1.39x, M947 first word at 0.39 H, M937 ink .91 W) -- *because* the crop reads as impact. Use it as an *arrival* (decelerating from oversize), once per film, and only when the idea wants that word to be huge: a giant cropped word in every film is the house style of one over-used generation (slop.md N15), and a giant word on a flat ground with no object is a slide.

GUIDE: Motion Maxxing: moving type
### 0.1 Act out the meaning on the word

**WHEN** a key word has a physical meaning **DO** act it out on the type itself, so the viewer understands before they finish reading **because** a word that does what it says needs no explanation and cannot be mistaken for a slide. Examples to borrow the reasoning from, not the look:
- a bar slices the word "splitting" in two; the word "with leverage" widens its own letter-spacing; "more expensive" tightens; "heavier" sags under a weight;
- in a sentence like "we draw attention to something important", every word leaves except "important", which stays and scales;
- a word too big for the frame, so the camera has to pan across it to read it;
- the product performs *inside* the sentence: a toggle replaces the verb "complete" and flips to DONE; a prompt box opens in the gap between two words of the headline; a cursor drags a misplaced word into its place.
Use the film's one motion grammar and clock (director.md section 4) so the performance looks like the same hand, and do it for the one or two words that matter, not every line (the importance budget, director.md section 0).

**WHEN** the line names an abstract thing (a number of users, privacy, speed, "the top 1%") **DO** turn it into an object or quantity the viewer can count or watch (a hundred identical dots with everything dimming except one; a coin scanned into a ghost of dots; a grid of hundreds that keeps flowing past) **because** a counted or watched quantity is believed; a bigger number is not. Metaphor bank and the use-each-once rule: idea.md.

**WHEN** the claim is a consequence **DO** show the consequence on the type or beside it (a line crosses a threshold and a notification fires) rather than writing the claim large (ui-demo.md, the case).

## 3. Entry mechanics seen

### 3.1 Rise with smear
- M929 @30: onset gaps 5/8/8 f; vertical smear kernel 20/14/15/10 px -> 4 -> 2 -> 0 in 3 f, plus gaussian 2 -> 0.7 -> 0.25 -> 0 over 6 f, down-trail copies at .22/.12/.06 opacity; RGB split (cyan/yellow/blue, +-10 px) on the first word only, f0-f9; flat rectangles step every 2 f for glitch (0-0.37 s).
- M938 @25: rise .16/.13/.13/.07 H, grey #BFBFBF -> #808180 -> #353635 in 2 f, settle ~15 f (0.6 s). M941: rise 0.67 s, grey #B8B8B8 + 1.5 px blur -> black in 0.33 s, 5 f stagger.
- **Choose when** the line has 3-5 distinct words, a building/adding sense (rising = adding), light or neutral ground, and the film runs smear grammar or a calm stepped one (M929, M938, M941, M958, M967).

### 3.2 Pop whole with x-decay
- M964 @24: whole word on one frame, offset 16 px to the entry side, x decays x0.6/frame, line slides left so the group stays centred.
- M936 @25: 1-frame pop right of slot, decelerates left on its own track (first step ~33 px/f for the biggest), colour ramp dark -> light across the line (#3A3A38 ... #969795) so later words fade "into the future".
- M920 @24: start +0.03 W right, 24-30 px horizontal smear on f1 (strongest on the longest word), row drifts left 1.1-1.5 px/f while held. M917: 10-20 px horizontal smear, slides 14-30 px left, sharp in ~5 f, earlier words shoved left.
- M921 @60: 1-frame hard cut with zero smear, +18/+32 px extra gap, the whole phrase leaning left (-88 px = 6.9% W over 1.1 s).
- **Choose when** the line is a spoken sentence (voice-led hook, claim lines) -- the pop is the speech beat. Use smear only if the film is in smear grammar.

### 3.3 Start oversized, shrink
*Runtime:* `M.words(..., { words: (i, w) => (i === last ? { dist: 160, scale: 1.4 } : null) })` makes the thesis word enter bigger and further than the others (runtime/README.md, Words).
- M947: first word 0.39 H (ink .58 W), 6 px blur -> 0.09 H in 0.30 s (about 86% of the shrink in the first 8 f, tail 0.27 s); the second phrase lands at about 2x frame width (0.33 H ink), .90 W -> .66 -> .49 -> .45 W -> settled 0.09 H over ~0.4 s. M953: red words 1.44x converge to one line in 0.5 s, then keep shrinking -9% in 0.63 s. M917: first word 1.94x, pink -> white, 1.94 -> 1.31 (0.27 s) -> 1.025 (0.56 s) -> 1.0 (0.73 s). M968: typed word cap 0.49 H -> 0.33 H step by step. M937: thesis word .91 W then collapses (section 11).
- Reverse variant: M967 act-two words enter small (0.73 scale, accent colour) and grow to 1.0 white in 0.2-0.33 s (about each word's own slot centre), after an act-one squeeze and hard cut.
- **Choose when** the word is the film's first word, the thesis, or the payoff; it lands like a hit and never bounces. This is an *arrival* (decelerating from oversize) used once, not a giant cropped first word in every film: that is the house style of one over-used generation (slop.md N15). Give the word a cause or a surface, and spend scale once.

### 3.4 Blur-resolve in place
- M920 @24 (CTA): opacity .12 -> .3 -> .65 -> .9 -> 1, blur 8 -> 6 -> 4 -> 1.5 -> 0 px, 4 f each = 0.17 s per word, words back-to-back, no motion.
- M919 @24 (status): per word 12 px blur, 0.1 opacity -> sharp in 4 f, back-to-back. M916: subtitle words from dark blur, 0.09-0.13 s each. M936: second phrase 0.9 opacity, ~5 px blur, sharp within 4 f while sliding left; the unit label fades up from 0.12/5 px over 0.28 s with no slide. M956: header 0.08 -> 1 opacity, blur 5 -> 0 over 0.33 s while sliding down. M955/M958: pale coral + 2.5-4 px blur -> black in 0.10-0.20 s.
- **Choose when** the text must not move (fixed layout, camera already moving), for status/log lines, CTA words, and secondary text.

### 3.5 Per-glyph variety inside one line
- M930: first word glyph by glyph (about 1 glyph/f, blur 10 -> 1.2 px in 0.27 s, cold blue -> white in 0.30 s), each glyph on its own slide, lift or jump path; second word whole with 45 px blur; third as scattered fragments (not sequential) whole by 0.17 s later.
- M927: one word as a scrambled glyph flash (1 glyph per f in the accent, white in ~0.2 s). M916: letter roll (each glyph blurs-and-drops 0.03 H for 2 f, 0.08 s apart). M947: a 11-letter word assembles out of order in 0.23 s, letters contracting inward. M937: a 10-letter final word appears 4 letters at once, then +1 letter per 3 f, left-anchored in its final centred slot.
- **Choose when** one word in the line must differ (the claim word, a proper noun) or when a long film would otherwise repeat the same word-pop; "variety inside one line avoids the typewriter-title look" (M930). Signature move: use rarely.

### 3.6 Hard step, zero ramp
- M921: 1-frame cuts, no opacity ramp, no smear, drift continues through the hold; energy comes from plates behind the type. Choose for crisp-step films, fintech/technical, very short holds.

### 3.7 Wave typing per glyph
- M974 @60: each glyph lives 14 f (0.23 s): opacity 0 -> 1 in 0.05 s; vertical offset +25, +24, +21, +14, +7, -2, -12, -24 (peak at age 7 f = 0.117 s), then -18, -12, -6, 0 (age 11), +2, 0 (age 14); x slides in from +15 px over 12 f; colour #7655CE -> ink in 17 f; amplitude 0.035 H; no blur, no cursor; onsets ~45 chars/s for the first 27 glyphs, then slowing to 2-4 f per glyph. Choose for a long prompt in a container wider than the frame, with the whole UI panning as one group.

### 3.8 Colour sweep through glyphs
- M967: recolour band of 4-5 glyphs, 2 glyphs per 2 f, repeating 1.27 s later while the line shrinks. M920: a 130 px band at 55 px/f, period 0.708 s. M919: two shimmer sweeps of a masked brighter copy, band .23 W, 0.42 s each, 0.21 s gap. Choose for "alive while held" or an agent "thinking" state (no spinner).

### 3.9 Fixed slots vs re-centring

| Choose | When | IDs |
|---|---|---|
| Re-centre the line on every new word | 2-5 words, centred, the line is "being said"; baseline wave allowed (M947 first word walks .42 -> .24) | M921, M947, M962, M964 |
| Fixed slots, no re-centring | Later elements depend on geometry: selection boxes, loops, reticles, a gap that opens for a badge, survivor words after a drop-out, lines longer than 6 words | M914 (survivors stay put), M934 (6 words, 3 f apart), M956 line 2 starts at final x, M967 (each word scales about its slot centre), M937 |
| Left-anchored, grows rightward | Typed UI text | M937, M969 UI field |
| Right-aligned around a still caret | A numeric field | M923 |

## 6. Key-word emphasis

| Device | Numbers | Metaphor/film | IDs |
|---|---|---|---|
| Selection boxes | solid rect behind a word 4-5 f each (0.13-0.17 s), one empty frame between boxes, word dims (not inverts), hard cut in and out, fired the instant the line is complete | prompt/text-selection (product mechanic) | M930 |
| Hand-drawn loop | 5 px stroke, round caps, ~9 held poses at 2-f holds on a 12 fps clock over 0.75 s, drawn from under an object, held ~0.7 s, exits as a new curl, behind text and card | editorial/hand-made | M933 |
| Reticle box | 4 thin lines drawn by travelling dashes in sequence over ~0.37 s, locked to the line's drift | technical/lock-on | M927 |
| Accent word | accent colour on the argument noun; rest in ink; or a larger size (10-40%); a different face only as the film's one deliberate second voice (section 1) | any | M914, M932, M936-M938, M953 |
| Size jump | the key words enter 1.44-2x larger and converge to the line (or numerals 2x the words) | any | M947, M953, M955 |
| Gradient clipped to the glyphs | one word only | "AI" moment | M947 |

**R6.1** WHEN a line has one claim word -> DO choose one device by metaphor: selection boxes for a product-mechanic film, loop for editorial, reticle for technical, accent colour/size for the rest; never combine two on one line, never an underline or glow -- *because* the highlight must say which word is the claim without becoming a second object (M930, M933, M927).
**R6.2** WHEN you time the highlight -> DO start it when the line is readable (selection boxes at completion; loop 0.6 s after the words are readable; M930, M933) -- *because* the sentence is read first, then marked.

GUIDE: Motion Maxxing: light and 3D
## 1. What a frame is made of

Decide these per act, write them in the storyboard (`director.md` worksheet), and keep them consistent inside the act:

| Layer | Question | Sources, best first |
|---|---|---|
| Ground | What is behind everything? | a surface from the capture (product screen, media plate, signature graphic); a real material (paper, cloth, glass, wood); an imagegen surface plate; a flat colour ONLY if the brand is genuinely flat or it is a flood/dive under ~1 s |
| Light | Where does it come from, what does it do? | one key with a direction, a rim to separate the silhouette, falloff into shade; the brand colour as light more often than paint |
| Depth | What is near, what is far? | 2-3 planes: a blurred or cropped foreground, the lit subject, a quieter background; parallax in camera moves; depth of field spent once |
| Texture | What does the surface feel like? | grain, paper tooth, brushed metal, fabric; a little temporal grain in render (section 5) |
| Material | What are the objects made of? | brand plastic (colour + low roughness + clearcoat), satin or anodised, glass, paper, ink; UI with real chrome |
| Sound | What do you hear? | room tone or a bed that changes where the picture changes; close dry UI sounds; silence before the hit (`sound-sync.md`) |

A frame that is "a card on a flat colour" has only one of six. A frame with all six and one lit subject is a world. Flat swatch grounds per scene (cream, ink, lavender, green) are a slop pattern: five swatches in 19 s was a v1 test film; it reads as a deck. One light logic and one lens per film: assets in four rendering styles read as stock however good each is.

## 2. Light logic

- **Key + rim + falloff + contact shadow.** One source with a direction, a rim light that separates the silhouette, falloff into darkness (or into a lower-luminance tint on a light ground), and a contact shadow that grounds the object. Flat fills with a drop shadow and a glow on every element feel cheap.
- **A sweep of light travelling across a surface reads as premium**; a wide flash over the whole object at once reads as a glitch. Use the sweep on the one thing the idea is about, once.
- **Light only where it means something.** The same soft floor glow under every scene reads as a template (`taste/edits.md`). A glow belongs to an event, a source or an object with a job. A radial glow, vignette and orb around a logo on near-black is the premium pastiche (reach 4).
- **Brand colour as light.** A rim light, a horizon glow, the colour of the one light source, a micro-detail amplified into weather (an icon's iridescence becoming the halo of the phone). A gradient works when it is the brand's own material, carries data, or behaves like one real light; it fails as a constant two-colour backdrop.
- **On a light ground** the same logic: a soft directional key, real shadows with a falloff, a paper or print texture, a warm or cool cast that matches the key. A light ground is as premium as a dark one; choose by the brand, not by habit (six of ten no-skill AI films sat on near-black, under a third of human films did).
- **Flat brands:** if the brand is genuinely flat (a printed, poster-like system), stay flat on purpose: hard colour, hard shadow, grain, and still a ground with an edge and an object with a cause. Say so in NOTE.md.

## 5. Tools and when to reach for them

**hero3d (real 3D).** WHEN the idea is physical: an object that transforms, catches light, has mass, or that the brand makes (a bottle, a key, a phone, an extruded mark). Not as premium garnish. Use `runtime/hero3d` (usage in `runtime/README.md`, section "3D", driven from the film as `M.hero3d('#gl', { envMap, objects: [...] | build: (THREE, scene, camera, ctx) => ..., state: (t, objs, ctx) => ({ camera, objects }) })`, `t` in seconds; reference `examples/3d-hero/index.html`); every frame is a pure function of `t`.
- The environment is the lighting: metals and glass show their surroundings, so give them a studio environment (bright cards on a dark field, structure behind the camera). Without an environment map everything is grey CG plastic.
- One key, a rim, falloff, contact shadows. Materials: brand plastic = brand colour, low roughness, clearcoat; satin = some metalness, mid roughness; glass needs something in the 3D scene behind it to refract; iridescence needs a non-white base.
- Extruded chrome type with flat faces flashes whole letters white/black; bend the shading normals slightly so each face carries a band of environment.
- Filmic tone mapping for dark chrome; neutral when a brand colour must be exact. Bloom only on true light sources, low strength, high threshold.
- Camera like a lens: narrow FOV (about 25-35 degrees), moves with weight, depth of field spent on one rack focus.
- Slop 3D: default grey material, a spinning logo for no reason, orbiting an object when the film isn't about its form, 3D on every beat, bloom haze, lens flares, glossy clip-art icons (shield, trophy, rocket, lightbulb).

**imagegen surface plates** (`scripts/imagegen.py`, Codex image tool; flags in `references/tools.md`). WHEN a surface the brand doesn't have a photo of is missing: a photographic plate, a texture, a material, an environment, a physical prop. Never text, logos, UI or people presented as real; code owns every letter and every interface. Inspect each image at full size (text leaks, anatomy, style drift) and check the md5 against the previous take (a stale re-use is the usual failure). A plate must PERFORM: be revealed, travelled through, lit, cut out; not sit behind a centred headline. Illustrative imagery is declared in NOTE.md, never captioned on screen. One judged music-app round picked the build with real-looking generated material ("C is very good") because it carried prompt to feed to logo.

**shutter blur** (`node scripts/render.mjs ... --shutter 180 --subframes 8`). Code is perfectly sharp and frozen between frames, and the eye reads that as "computer". Shutter blur integrates sub-frames in one pass (4 sub-frames leave double outlines on fast moves; 8 is the floor). Use it for SMOOTH-clock films. One blur grammar per film: shutter blur, OR per-element directional smear, OR crisp steps (twos clock, hard steps). Never stack real blur on fake smear copies, and never use `--shutter` on a stepped film.

**grain** (`--grain 0.03`). A little temporal grain kills banding in gradients and glows and makes flat colour feel photographed. Skip it when the brand is crisp and flat on purpose; skip it on tiny details that must stay clean.

GUIDE: Motion Maxxing: the camera
### 2.1 Pick the ease

| What is moving | Ease | Frames @30 | Notes (IDs) |
|---|---|---|---|
| UI card / panel / modal landing | `softLand` | 12 (6-21) | hero card in a close-up: `snapSettle` 11 f then a 0.4-0.6 s tail (M913 card 70% in 4 f; M916 card 62% in 4 f) |
| Card/panel inside a CTA | `snapSettle` | 6 | (CTA entries median 6 f) |
| Whole-word arrival | `softLand` | 12-15 | offset 0.03-0.07 H; hero first word `snapSettle` 10-18 f (M938 words ~15 f; M964 decays 0.6/f; M929 59% in 5 f, 91% by 16 f, tail to 36 f = `snapSettle` stretched) |
| Logo crash-in from 3.5-3.75x | `snapSettle` | 18-30 | 39% of the drop in frame 1, 86% by 6 f, 1.0 at 0.67 s (M929, M932); then `cruise` creep 1.0 -> 0.93 over 1+ s; use `crashIn` only if it should punch past the mark |
| Camera push (zoom in, pan toward) | `glide` / `cruise` | 10-22 | pushes are 48% ease-out, 31% in; slow creeps are linear |
| Camera punch / reveal snap | one-frame step, then `softLand` tail | 9-18 | ratio 0.56-0.77 in 1 f (M913, M914) |
| Camera pull / exit / pull-off | `accelExit` or `crashOut` | 13-17 | camera pulls are 62% ease-in (median 1.8x, 17 f) |
| Whip (entry half) | `whip` | 7-8 | peak speed t~0.25; blur-matched across a cut (see 6.4) |
| Whip (departing half) | `accelExit` | 6-10 | ends at peak speed on the cut (M916, M919, M931) |
| Drift / creep / ambient | `cruise` | 26+ | 1-3 px/f; 1.16x scale |
| Press down | `glide` | 2-6 | cursor 2 f; button 0.63-0.80 min (M914, M919, M956) |
| Release | `popOver` (or `softLand` for none) | 6-10 | +5% rebound (M914); none in M922, M931 |
| Fade in / out | `cruise` | 4-7 | `softInOut` for ground/colour ramps; `gentleIn` for fade-out starts |
| Blur-in (focus reveal) | `glide` / `softInOut` | 4-8 | 12 -> 0 px in 4 f (M919, M920) |
| Blur-out / defocus-out | `gentleIn` | 7 | 63% of leaving blurs accelerate |
| Counter / number roll | values stepped per frame, steps decaying; or `softInOut` for a number tied to a handle | 7-23 f | M936 (+8-9/step, 7 f), M954 (16 values, steps 0.75 -> 0.07), M923 (50 f ease-in-out) |
| Exit off-frame / shrink to cut | `accelExit` | 13 | scale exits 10 f |
| One-off physical reward | `popOver`, rarely `bounceHard` | 15 / 22 | once per film (R1.11) |

---

## 6. Camera

### 6.1 One group, not many tweens

**R6.1** WHEN you simulate screen use -> DO put the entire UI (card, panels, chips, scrubber, video) in ONE camera group and move that single transform; dot grids/backgrounds stay screen-fixed; cursor, mascot and drag stack live on their own top layer outside the camera and scale with camera scale; screen-fixed headlines are not parented to it; text is never zoomed separately -- *because* one transform reads as a lens, many tweens read as animation (M913, M914, M917, M918, M919, M953, M958).
**R6.2** WHEN you reframe -> DO prove the scale with a fixed texture: a dot grid pitch doubling, the cursor growing, a hairline thickening -- *because* a 2x zoom must read as 2x and not 3x (M931, M914).

### 6.2 The one-frame snap and its tail

| Move | Numbers | IDs |
|---|---|---|
| Reveal snap | scale 2.50 -> 1.41 in 1 f (ratio 0.56), y -832 -> -226; then 0.56 s decelerating settle to 1.0; strongest frame of the moment | M913 |
| Reframe snap | 1.469 -> 1.137 in 1 f (ratio 0.77), fast ease-out to canonical by 0.32 s, regrow to ~1.13x over 0.36 s | M914 |
| Stepped zoom mid-typing | 1.0 -> 2.46x in ONE frame; peripherals step to 0.65-1 px blur and 0.4-0.5 opacity in the same frame | M923 |
| Push burst | 1.064 -> 1.299 over 2 f (-82 -> -389 px), decays to 1.368 by 0.4 s, 0.6 s hold with under 1 px creep | M913 |
| Hard scale cut | 0.037 W -> 0.136 W (3.7x) in one frame, background keeps its own scale | M964 |
| Hard scale cut + content jump | scale x0.42 and a multi-word tail appears in the SAME frame, then x3.86 | M949 |
| Discontinuous camera jump | button 0.04 W -> 0.27 W after an ease-in push, then pushes on to 0.31 W | M956 |
| 50% double-exposed frame, then 2.33x close-up | no zoom tween | M943 |

**R6.3** WHEN the camera should reveal or reframe -> DO one-frame snap (ratio 0.56-0.77) followed by a 0.3-0.6 s decelerating tail (`softLand`, 9-18 f); never one global ease-out zoom; sometimes fire the snap on a trigger (the last checklist tick releases the pull-back 0.40 s later, M913) -- *because* the jump has the punch of a cut, the tail lets the frame be read (M913, M914, M923).

### 6.3 Pans and parallax

**R6.4 Two pushes.** WHEN a pan crosses the scene -> DO build it as two pushes with different accelerations, never one ease: push 1 fast at frame 0 (x 1.09 -> 0.87 in 0.25 s, -> 0.78 at 0.79 s), slow drift 0.78 -> 0.74 to 1.08 s, push 2 accelerating to a peak 0.025 W/f at 1.54-1.63 s, settling by 2.08 s; or fast/slow/fast/slow zoom speeds that never hold (M918) -- *because* a single ease reads as a keyframe, two pushes read as an operator (M966, M918, M917 exponential decay tau 0.36 s).
**R6.5 Parallax.** WHEN layers pan -> DO run them on separate tracks at **2-2.4x** speed ratios (tiles > diagram > orb: diagram peaks 0.05-0.06 W/f vs orb 0.025), stagger the exits (text clipped at 1.54 s, grid at 1.92 s), and let some layers not scale at all (tile field keeps its own scale during a 3.7x cut; the unit label travels 4x less than the timer) -- *because* depth comes from speed difference (M966, M964, M957 stars ~0.07 H/f, M936).
**R6.6 One shared track.** WHEN you pan a wide timeline or list -> DO run every part (sidebar, ruler, blocks) on one track, peak ~126 px/f, ~2.9 frame widths, long tail, no zoom, clipped by a fixed left gutter of 0.03 W -- *because* a rigid track reads as camera, growing bars read as charts (M940).
**R6.7 Accelerating scroll.** WHEN a long log scrolls past as proof of volume -> DO accelerate from ~6 px/f to ~250 px/f (0.35 H per frame) over ~1.8 s, no blur, let the viewport run empty at the end, decelerate over 9 f onto one readable block and hold it 0.8 s (M939).
**R6.8 Slow-in, fast-middle, long-tail.** WHEN a card/panel carries the camera settle -> DO 27% of travel in the first 0.46 s, 42% in 3 f, the last 25% over a 0.7 s tail with scale 1 -> 0.6, no overshoot, leaving 0.20 W of the edge on screen (M933); for a lateral card swap 0.5 -> 0.19 -> 0.12 W with 84% by 4 f (M913).

### 6.4 Whips

MEAS (207 whip-sized moves, <= 14 f and >= 300 px or >= 0.25 scale, in 37 moments): median **8 f**, 68% decelerate (entry whips 79% ease-out), 24% accelerate (mostly exits), peak speed at t = 0.25; 159 are entries, 32 exits. Peak per-frame displacement ~13% W (M934: 12.9% W/f at its peak; 27% of travel over 10 f of ease-in, then 31% in 2 f and 49% in 4 f, then a 15-f tail).

**R6.9** WHEN the camera whips between regions -> DO give it 3-5 f of travel around the peak (entry: `whip`, 7-8 f; departing half: `accelExit`), with the cut landing at peak speed and the new content starting along the same vector -- *because* motion continues in the viewer's head across the cut (M934, M931, M916, M919).
**R6.10 Blur-matched.** WHEN the film uses smear -> DO ramp blur and smear on the last 3 f of the old view (text 8-20 px, ~100 px smear, up to 140 px), cut with a one-frame discontinuity into a view that is already blurred (button as a smeared pill, 2x scale swap) and resolve over ~8 f; in a crisp film do not blur, change the content during the whip (panel, logo and link lines exit with the pan) (M931, M937, M934).
**R6.11 Content in the whip.** WHEN a whip exits one thing and enters another -> DO have an anchor ride the pan (cursor, bead, card), size constant (a pan is not a zoom: badge size constant, M934) -- *because* the eye needs a carrier through a fast move (M922, M934).

### 6.5 Push and pull multipliers (MEAS)

| Group | n | Multiplier p25 / **median** / p75 / p90 | Duration median | Ease |
|---|---|---|---|---|
| all pushes | 256 | 1.19 / **1.46** / 2.0 / 4.0 | 10 f (p25-75 6-22) | 48% out, 31% in |
| all pulls | 280 | 1.15 / **1.32** / 1.72 / 3.7 | 13 f | 50% out, 31% in |
| camera-wrapper pushes | 21 | 1.17 / **1.63** / 2.0 / 4.3 | 18 f | 52% out, 24% in |
| camera-wrapper pulls | 21 | 1.15 / **1.82** / 3.3 / 4.4 | 17 f | **62% in**, 29% out |

By length: punch <= 6 f -> 1.26x median; short 7-18 f -> 1.39x; medium 19-45 f -> 1.52x; long drift 46+ f -> 2.4x (p75 5.6x). 84% of moments contain a >= 1.5x scale move; the largest per moment has median 4x (includes scale-ins from small).

**R6.12** WHEN you size a camera move -> DO read the multiplier off the duration: 1.25x for a 6-f punch, 1.4x for 12-18 f, 1.5x for 20-45 f, 2.4x only for slow drifts; for a reveal pull go 1.8x with an ease-in; the per-moment hero scale move is ~4x -- *because* these are the measured pairings (MEAS).

### 6.6 Dive zoom, constant octave rate

**R6.13** WHEN the camera dives from a brand into the product -> DO scale from frame 0 with no hold at a constant octave rate: 1, 1.02, 1.15, 1.46, 2.28, 4.52, 8.98, 14.67, 21.9 at 0/.067/.133/.2/.267/.333/.4/.467/.533 s, i.e. x1.5-2 per 2 f@30 (per 4 f@60), accelerating 0.4 s then decelerating to ~1.1 s; implement by interpolating log(scale) (`scale = exp(lerp(0, ln 21.9, e))`); translate toward a feature of the logo (the underscore) not the centre so it exits the frame edge; let that feature become a near-full-frame mass, fade it in place in 3 f, show 3 blank frames, then zoom a container OUT to rest (0.05/0.98 -> 0.25/0.78 over 0.62 s, stroke 10 -> 4 px) -- *because* the logo is felt to contain the product (M974). Use vector or oversampled sources; a 22x raster zoom softens.

### 6.7 Camera micro-drift

**R6.14** WHEN the camera appears to hold -> DO keep it moving at >= 0.003 H/f or ~1 px/f: grid drift 0.02 W per 2.9 s, scrubber 0.9 px/f, slow right drift 0.027 W/s, slow shrink 1.0 -> 0.82 per 0.6 s, badge growth 120 -> 208 px over 3 s (M934), title row -0.01 W per 0.44 s; where the camera must be still, move something else (M913, M914, M923, M934, M936, M964).
**R6.15** WHEN the camera ends a moment -> DO end it still accelerating with no settle (pan ends hard at 0.39 -> 0.31 W, M913; accelerating roll to -76 deg with 22 px smear, M944; accelerating card up to the last frame, M924).

---
