GUIDE: Vox Explainer: text over pictures
# Vox Text Overlays

On-screen words are scarce. Each one does exactly one of three jobs or gets
cut: (1) drive the eye — ≤3-word anchor + arrow; (2) carry ONE promoted
sentence per act — the open loop, staircased; (3) name things — credits,
labels, reveals. Never caption the VO in display type; the rail does that.

## Highlights animate ON — global rule, no exceptions

The motion of marking is the meaning; a hard-appear reads as pre-printed.
- Yellow text highlight: bar sweeps L→R behind the words.
  `background-image: linear-gradient(#FFE619,#FFE619); background-repeat:
  no-repeat;` tween `backgroundSize` "0% 100%" → "100% 100%", ~0.4s,
  stepEase-quantized.
- Extend-then-type (the measured source move): the bar grows in steps
  LEADING the letters by ≤1 step; letter groups toggle in behind it.
- Hand-drawn circles/ellipses: stroke draws on via
  `stroke-dasharray/dashoffset` tween, ~0.4s.
- Underlines run L→R. Lower-third role chips with highlight fills count as
  highlights and sweep too.
- Gate: grep the comp for `.hl`, `#FFE619`, and stroked ellipses — every hit
  needs an on-animation.

## Anchors and arrows

- Anchor = bold small-caps ≤3 words ("THIS FONT", "THAT'S HER", "THIS WORD"),
  paired with a curved 2-3-step drawn arrow whose TIP touches the subject.
- An arrow without text has no point — always label it.
- Show-before-tell: when the VO is slow to arrive, the anchor may land
  ~1-1.5s BEFORE its words are spoken; reactions may lead causes slightly,
  never lag them.

## Promoted sentences (staircase text)

One per act, maximum. Staircase layout across 2-3 lines; words step in fast
on their own cadence (do NOT wait for slow VO); mixed per-line treatments
(letterspaced on a newsprint strip / plain heavy / pencil-underlined /
highlight-typed). The whole block settles 1.24→1.0 stepEase power2.out over
the beat.

## Credit slot

Left-margin, right-aligned: process-blue bold line (#66CFFF) over a small
black caps line. Used for photo credits, nicknames, sign callouts, editor
credits — same slot every time so the eye knows where names live.

## Caption rail

Quiet verbatim rail: 30px 600-weight #222, bottom-center (y≈980), white glow
for dark/blue sections, single-frame HARD cuts between cues (no fades).
Caption the PERFORMED read verbatim. Suppress cues wherever a promoted
sentence already carries those words on screen. If only part of a cue is
promoted, split the cue at a phrase boundary and suppress only the duplicated
part. Display conventional spellings such as `1868` or `ATM` while preserving
the performed wording and timing. Keep other labels and credits out of the
caption rail's bottom safe zone.

GUIDE: Motion Maxxing: numbers
## 8. Counters and numbers

**R8.1** WHEN a hero number "arrives" -> DO roll one value per frame with step sizes decaying to the end, 15-23 steps in 0.5-0.9 s, never an eased tween of the digits:
- M954: 16 values in 0.5 s, steps .75 .81 .85 1.78 1.84 .90 .88 .85 1.56 .69 .61 .95 .32 .20 .07 -> lands $100.00; edge glyphs ($ and last 0) stay ~12 px blurred while centre digits sharpen; pull back .91 -> .63 W in 0.20 s.
- M958: 2.71 -> 522.14 over 0.93 s in 23 events (3.8, 6.0, 8.8, 12.6, 18, 26, 40, 65, 94, then decaying 77, 33, 49, 23, 16, 13, 8 ... .45).
- M936: 29:08, 29:17, 29:25, 29:34, 29:42, 29:51, 30:00 in 7 f (+8.6 s per step, reads as time-lapse); size grows 0.12 -> 0.22 H over 0.4 s while colour/blur resolve (#E4E4E4 + 5 px blur -> #5C sharp -> #000 one beat after landing); hold 1.24 s; label fades up 0.2 s after it lands. 1 -> 5 counter: 1 f per digit (40 ms), size +12%/f, last digit reaches size one beat later.
-- *because* uneven decaying steps look measured; the last 3 frames barely move so the value lands instead of stopping (M936, M954, M958).
**R8.2** WHEN you need a step-based value -> DO skip values and hold 1-3 f per value (M955: 2, 3, 4, 6, 7, 8, 9, 10%, 5% skipped; ticks +1/+2 every 1-3 f for the token counter) -- *because* smooth tweens look like presets.
**R8.3** WHEN a counter or progress ring is the finale -> DO decelerate (3.1 pts/f -> 0.5 pts/f), park on 99 for 5 f (0.083 s at 60 fps), land 100 without flash, keep scaling the card through the last frame (M924) -- *because* the last 1% becomes suspense.
**R8.4** WHEN you choose how a number lands -> DO decide by role: **hero claim** ends on a round value (100.00, 10%, 30:00); **product data** ends on a specific un-round value (522.14, 119, 112/500, $194.67) -- *because* round reads as a claim, un-round reads as real (M954, M955, M958, M923, M936).
**R8.5** WHEN a number is proof texture, not the claim -> DO show it complete at onset, no count-up (view counts, metrics: M917, M919) -- *because* counting calls attention to a number nobody is asked to read.
**R8.6** WHEN a number is too large to count -> DO resolve the final value left to right through 12-15 px squares and ASCII glyphs (final value from frame 0, size 96 -> 176 px, crisp in 0.70 s), hold ~0.47 s, dissolve from both ends toward the middle in 0.33 s (M945) -- *because* it shows magnitude without a ticking counter.
**R8.7** WHEN two quantities are compared -> DO render them at the same height (hero numerals 0.22 H), keep the sentences at 6.5-8% H, reserve pure black for the figure, and leave the second figure cropped and moving (6 slides left at -11, -12, -19, -30 px/f while the unit enters at -70, -62, -54 px/f) -- *because* equal weight reads as fair; motion at the edge implies more (M936).
**R8.8** WHEN several numbers change off one control -> DO move all of them every frame on `M.ease.softInOut` (M923: four numbers over 50 f@60 off one handle, no overshoot) -- *because* viewers read cause and effect without text.
**R8.9** WHEN a number is the hero -> DO grow and sharpen while it counts; hold solid 0.5-1.24 s depending on whether it is one number or a figure with a label -- *because* growth sells impact and the hold makes it a fact (M936, M945).

## 10. Reading time

Observed holds (fully assembled to departure) and total life:

| Words / chars | Assembly s | Full hold s | Life s | IDs |
|---|---|---|---|---|
| 3 w / 18 | 0.22 | 0.92 | 1.13 | M921 |
| 4 w / 15 | 0.36 | 0.48 | 0.84 | M914 phrase 1 |
| 3 w / 16 | 0.32 | 0.60 | 0.92 | M914 phrase 2 |
| 4 w / 19 | 0.70 | 0.50 | 1.70 (incl. 0.5 s wind-up) | M929 |
| 5 w / 26 | 0.30 | 1.00 | 1.34 | M920 phrase 1 |
| 4 w / 20 | 0.29 | 0.83 | ~1.1 (+0.42 s fade) | M920 phrase 2 |
| 3 w / 14 | 0.71 | 0.42-0.71 | 1.42 | M964 |
| 2 w / 14 | 0.44 | 1.00 | 1.44 | M938 |
| 3 w / 20 | 0.83 | 1.00 | 1.9 | M941 |
| 5 w / ~28 | 0.64 | ~0.45 | ~1.1 | M936 |
| 6 w, 2 lines | 0.75 | 1.66 | 2.4 | M934 |
| 8 w, 2 lines | n/a | ~2.0 | n/a | M933 |
| single number | 0.70 | 0.47-1.24 | n/a | M945, M936 |
| list of 8 lines | n/a | 0.8 | n/a | M939 |

**R10.1** WHEN you set a hold -> DO use: floor **0.45 s** after the line is complete (only with voice carrying it), comfortable **0.2 s per word** for 2-5 words (3 words 0.6-0.9, 4 words 0.8, 5 words 1.0), **1.7-2.0 s** for 6-8 words on two lines (about 0.25 s per word), single number **0.5-1.2 s** -- *because* viewers read along as words arrive, so total life per phrase runs about 0.25-0.35 s per word (derived from the table).
**R10.2** WHEN several phrases follow -> DO shorten scenes then let the last linger (phrase A 1.7 s, phrase B 1.5 s, icon 0.8 s, wordmark 1.44 s: M929); the second phrase may hold only 0.17 s if the same sentence continues (M929 phrase B).
**R10.3** WHEN the copy is texture (UI text 9-14 px) -> DO give it no reading time -- *because* no one is asked to read it (M913, M939).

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

GUIDE: GSAP skills: drawing lines
### DrawSVG (DrawSVGPlugin)

Reveals or hides the stroke of SVG elements by animating `stroke-dashoffset` / `stroke-dasharray`. Works on `<path>`, `<line>`, `<polyline>`, `<polygon>`, `<rect>`, `<ellipse>`. Use when “drawing” or “erasing” strokes.

**drawSVG value:** Describes the **visible segment** of the stroke along the path (start and end positions), not “animate from A to B over time.” Format: `"start end"` in percent or length. Examples: `"0% 100%"` = full stroke; `"20% 80%"` = stroke only between 20% and 80% (gaps at both ends). The tween animates from the element’s **current** segment to the **target** segment — e.g. `gsap.to("#path", { drawSVG: "0% 100%" })` goes from whatever it is now to full stroke. Single value (e.g. `0`, `"100%"`) means start is 0: `"100%"` is equivalent to `"0% 100%"`. 

**Required:** The element must have a visible stroke — set `stroke` and `stroke-width` in CSS or as SVG attributes; otherwise nothing is drawn.

```javascript
gsap.registerPlugin(DrawSVGPlugin);

// draw from nothing to full stroke
gsap.from("#path", { duration: 1, drawSVG: 0 });
// or explicit segment: from 0–0 to 0–100%
gsap.fromTo("#path", { drawSVG: "0% 0%" }, { drawSVG: "0% 100%", duration: 1 });
// stroke only in the middle (gaps at ends)
gsap.to("#path", { duration: 1, drawSVG: "20% 80%" });
```

**Caveats:** Only affects stroke (not fill). Prefer single-segment `<path>` elements; multi-segment paths can render oddly in some browsers. Contents of `<use>` cannot be visually changed. **DrawSVGPlugin.getLength(element)** and **DrawSVGPlugin.getPosition(element)** return stroke length and current position.

**Learn more:** [DrawSVG](https://gsap.com/docs/v3/Plugins/DrawSVGPlugin)
