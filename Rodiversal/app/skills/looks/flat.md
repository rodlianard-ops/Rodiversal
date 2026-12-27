GUIDE: GSAP skills: drawing, changing shapes, paths and springs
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

### MorphSVG (MorphSVGPlugin)

Morphs one SVG shape into another by animating the `d` attribute (path data). Start and end shapes do not need the same number of points — MorphSVG converts to cubic beziers and adds points as needed. Use for icon-to-icon morphs, shape transitions, or path-based animations. Works on `<path>`, `<polyline>`, and `<polygon>`; `<circle>`, `<rect>`, `<ellipse>`, and `<line>` are converted internally or via **MorphSVGPlugin.convertToPath(selector | element)** (replaces the element in the DOM with a `<path>`).

**morphSVG value:** Can be a **selector** (e.g. `"#lightning"`), an **element**, **raw path data** (e.g. `"M47.1,0.8 73.3,0.8..."`), or for polygon/polyline a **points string** (e.g. `"240,220 240,70 70,70 70,220"`). For full config use the **object form** with **shape** as the only required property.

```javascript
gsap.registerPlugin(MorphSVGPlugin);

// convert primitives to path first if needed:
MorphSVGPlugin.convertToPath("circle, rect, ellipse, line");

gsap.to("#diamond", { duration: 1, morphSVG: "#lightning", ease: "power2.inOut" });
// object form:
gsap.to("#diamond", {
  duration: 1,
  morphSVG: { shape: "#lightning", type: "rotational", shapeIndex: 2 }
});

```

**MorphSVG — key config (morphSVG object):**

| Option | Description |
|--------|-------------|
| **shape** | _(Required.)_ Target shape: selector, element, or raw path string. |
| **type** | `"linear"` (default) or `"rotational"`. Rotational uses angle/length interpolation and can avoid kinks mid-morph; try it when linear looks wrong. |
| **map** | How segments are matched: `"size"` (default), `"position"`, or `"complexity"`. Use when start/end segments don’t line up; if none work, split into multiple paths and morph each. |
| **shapeIndex** | Offsets which point in the start path maps to the first point in the end path (avoids shape “crossing over” or inverting). Number for single-segment paths; **array** for multi-segment (e.g. `[5, 1, -8]`). Negative reverses that segment. Use **shapeIndex: "log"** once to log the auto-calculated value, then paste the number/array into the tween. **findShapeIndex(start, end)** (separate utility) provides an interactive UI to find a good value. Only applies to closed paths. |
| **smooth** | (v3.14+). Adds smoothing points. Number (e.g. `80`), `"auto"`, or object: `{ points: 40 \| "auto", redraw: true \| false, persist: true \| false }`. `redraw: false` keeps original anchors (perfect fidelity, less even spacing). `persist: false` removes added points when the tween ends. Use when the default morph looks jagged or unnatural. |
| **curveMode** | Boolean (v3.14+). Interpolates control-handle angle/length instead of raw x/y to avoid kinks on curves. Try if a morph has a mid-morph kink. |
| **origin** | Rotation origin for **type: "rotational"**. String: `"50% 50%"` (default) or `"20% 60%, 35% 90%"` for different start/end origins. |
| **precision** | Decimal places for output path data; default `2`. |
| **precompile** | Array of precomputed path strings (or use **precompile: "log"** once, copy from console). Skips expensive startup calculations; use for very complex morphs. Only for `<path>` (convert polygon/polyline first). |
| **render** | Function(rawPath, target) called each update — e.g. draw to canvas. RawPath is an array of segments (each segment = array of alternating x,y cubic bezier coords). |
| **updateTarget** | When using **render** (e.g. canvas-only), set **updateTarget: false** so the original `<path>` is not updated. **MorphSVGPlugin.defaultUpdateTarget** sets default. |

**Utilities:** **MorphSVGPlugin.convertToPath(selector | element)** converts circle/rect/ellipse/line/polygon/polyline to `<path>` in the DOM. **MorphSVGPlugin.rawPathToString(rawPath)** and **stringToRawPath(d)** convert between path strings and raw arrays. The plugin stores the original `d` on the target (e.g. for tweening back: `morphSVG: "#originalId"` or the same element).

**Tips:** For twisted or inverted morphs, set **shapeIndex** (use `"log"` or findShapeIndex()). For multi-segment paths, **shapeIndex** is an array (one value per segment). Precompile only when the first frame is slow; it does not fix jank during the tween (simplify the SVG or reduce size if needed).

**Learn more:** [MorphSVG](https://gsap.com/docs/v3/Plugins/MorphSVGPlugin)

### MotionPath (MotionPathPlugin)

Animates an element along an SVG path. Use when moving an object along a path (e.g. a curve or custom route).

```javascript
gsap.registerPlugin(MotionPathPlugin);

gsap.to(".dot", {
  duration: 2,
  motionPath: { path: "#path", align: "#path", alignOrigin: [0.5, 0.5] }
});
```

**MotionPath — key config (motionPath object):**

| Option | Description |
|--------|-------------|
| `path` | SVG path element, selector, or path data string |
| `align` | Path element or selector to align the target to |
| `alignOrigin` | `[x, y]` origin (0–1); default `[0.5, 0.5]` |
| `autoRotate` | Rotate element to follow path tangent |
| `curviness` | 0–2; path smoothing |

### CustomEase

Custom easing curves (cubic-bezier or SVG path). Use when a built-in ease is not enough. Basic usage is covered in gsap-core; register when using:

```javascript
gsap.registerPlugin(CustomEase);
const ease = CustomEase.create("name", ".17,.67,.83,.67");
gsap.to(".el", { x: 100, ease: ease, duration: 1 });
```

### CustomWiggle

Wiggle/shake easing. Use when a value should “wiggle” (multiple oscillations).

### CustomBounce

Bounce-style easing with configurable strength.

### Physics2D (Physics2DPlugin)

2D physics (velocity, angle, gravity). Use when animating with simple physics (e.g. projectiles, bouncing).

```javascript
gsap.registerPlugin(Physics2DPlugin);

gsap.to(".ball", {
  duration: 2,
  physics2D: {
    velocity: 250,
    angle: 80,
    gravity: 500
  }
});
```

GUIDE: Animation Principles: clear and exaggerated
# Exaggerated Clarity

Think like a stage actor projecting to the back row. Subtlety is lost at speed. Your job is to make every intention unmistakable—amplify truth until it can't be missed.

## Core Mental Model

Before animating any key moment, ask: **Would this read from 50 feet away?**

Animation isn't reality—it's reality turned up to 11. Exaggeration isn't lying; it's telling the truth louder. Real life is too subtle for the screen.

## The 12 Principles Through Amplification

**Exaggeration** — The principle itself. Push every quality further than reality. Happy becomes ecstatic. Sad becomes devastated. Fast becomes blurred with speed.

**Staging** — Exaggeration needs clear framing. Silhouette tests: does the pose read as a black shape? If the attitude is unclear in silhouette, push the pose further.

**Squash & Stretch** — The most visible tool of exaggeration. Compress more than physics allows. Stretch beyond anatomy. The impossibility creates impact.

**Anticipation** — Exaggerated windup demands exaggerated payoff. Big anticipation sets up audience expectations—then exceed them.

**Timing** — Contrast creates clarity. Super-fast action against held poses. The extremes are what register. Middle speeds blur together.

**Solid Drawing** — Exaggerated proportions must still feel solid. A character stretched to absurdity should still have convincing mass. Volume creates believability within impossibility.

**Appeal** — Bold choices are appealing. Audiences respond to confidence. Timid exaggeration reads as mistake; committed exaggeration reads as style.

**Follow Through & Overlapping Action** — Exaggerate the delay. Let secondary elements trail dramatically. Hair that whips, clothes that swirl—push the physics of follow-through.

**Secondary Action** — Amplify supporting details. If a character is nervous, make their foot tap comically fast. Secondary action underscore primary emotion.

**Arcs** — Exaggerated motion follows exaggerated arcs. Wide sweeping curves for broad gestures. The bigger the arc, the more readable the motion.

**Slow In & Slow Out** — Extreme easing creates snap. Very slow buildup, instant action, extended settle. Contrast in timing is exaggeration in the time domain.

**Straight Ahead & Pose to Pose** — Exaggeration usually works better pose-to-pose. Plan your extreme poses, then push them 30% further before connecting them.

## Practical Application

**Exaggeration Scales:**
- Realistic: 100% (reference)
- Feature animation: 120-150%
- Broad comedy: 150-200%
- Squash-stretch animation: 200-300%
- Rubber hose: 300%+

**What to Exaggerate:**
- Poses: Push silhouettes further
- Timing: More contrast between fast and slow
- Expressions: Bigger facial range
- Physics: More squash, more stretch
- Reactions: Delay and amplify

**What NOT to Exaggerate:**
- Internal logic (rules you've established)
- Character consistency
- Emotional truth (exaggerate expression, not falseness)

When motion feels "mushy" or "unclear":
1. Strengthen silhouettes
2. Hold extreme poses longer
3. Reduce busy secondary action
4. Increase contrast in timing
5. Push poses 20% further

When motion feels "cartoony" (unintentionally):
1. Reduce squash/stretch percentage
2. Ground physics with more settle time
3. Add subtle secondary naturalistic motion
4. Pull back exaggeration to 120% instead of 200%

## The Golden Rule

**Exaggeration is clarity, not parody.** You're not making fun of movement—you're making it visible. The goal is for the audience to feel more, not to notice technique. When exaggeration serves story, it's invisible. When it serves itself, it's showboating.

GUIDE: Animation Principles: playful
# Playfulness & Fun Animation

Create animations that entertain, surprise, and make interactions genuinely enjoyable.

## Emotional Goal

Playfulness invites interaction through unexpected, whimsical motion. Fun comes from animations that have personality, respond expressively, and make users smile.

## Disney Principles for Playfulness

### Squash & Stretch
Generous, exaggerated (25-40%). Rubbery, cartoon physics. Objects should feel alive and reactive. Bounce like a beach ball.

### Anticipation
Exaggerated wind-ups (150-250ms). Comic timing—big preparation for big payoff. Elements "think" before acting.

### Staging
Theatrical presentation. Clear setup and punchline. Give playful moments room to breathe and be noticed.

### Straight Ahead Action
Embrace spontaneity. Wobbly paths, unpredictable bounces. Characters and elements with minds of their own.

### Follow Through & Overlapping Action
Extensive, bouncy follow-through. Overshoots, wobbles, and settling. Like a cartoon character skidding to a stop.

### Slow In & Slow Out
Asymmetric with overshoot. Quick starts, bouncy landings. `cubic-bezier(0.68, -0.55, 0.265, 1.55)` for elastic effect.

### Arc
Exaggerated, bouncy curves. High arcs for jumps. Squiggly paths for personality. Nothing moves in straight lines.

### Secondary Action
Abundant! Wiggles, sparkles, expressions. Elements react to each other. The whole interface feels alive.

### Timing
Varied and expressive (100-500ms). Quick snaps, slow anticipation. Comic timing with beats and pauses.

### Exaggeration
High (30-50%). Push movements to cartoon levels. Impossible physics that feel emotionally true.

### Solid Drawing
Maintain appeal through deformation. Stretched elements stay charming. Volume shifts for effect.

### Appeal
Round, friendly shapes. Bright, saturated colors. Big eyes, expressive forms. Character in everything.

## Timing Recommendations

| Element | Duration | Easing |
|---------|----------|--------|
| Bounce | 400-600ms | `spring(1, 60, 8)` |
| Wiggle | 300-400ms | `ease-in-out` |
| Pop | 150-250ms | `ease-out-back` |
| Squash | 100-150ms | `ease-out` |

## CSS Easing

```css
--play-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);
--play-elastic: cubic-bezier(0.34, 1.56, 0.64, 1);
--play-wobble: cubic-bezier(0.45, 0.05, 0.55, 0.95);
```

## Fun Animations

```css
@keyframes wiggle {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-5deg); }
  75% { transform: rotate(5deg); }
}

@keyframes boing {
  0% { transform: scale(1); }
  30% { transform: scale(1.25, 0.75); }
  50% { transform: scale(0.85, 1.15); }
  70% { transform: scale(1.05, 0.95); }
  100% { transform: scale(1); }
}
```

## When to Use

- Games and gamification
- Children's interfaces
- Social media reactions
- Onboarding tutorials
- Empty states
- Easter eggs
- Casual apps
- Entertainment platforms

GUIDE: Motion Maxxing: bodies and springs
## 7. Physical bodies, pulses and springs

**R7.1 Bodies.** WHEN several shapes leave or arrive as "physical" -> DO simulate each as its own body (own path, rotation, one small bounce 0.03 H, slight rotation overshoot -95 -> -90 deg), bring at least one in late (0.60 s) so the choreography is not uniform, settle the pile by 1.8-2.2 s and HOLD 0.8-1.0 s motionless as the weight beat, then bring the next idea; shapes pass behind words without covering ink -- *because* a group translation reads as a slide, individual bodies read as consequence (M938).
**R7.2 Pulses.** WHEN something is pressed -> DO an asymmetric press/release: fast squeeze (cursor 2 f to 0.71-0.9; button to 0.76-0.80 over 11-13 f@60 = 0.2 s), slower release (19 f@60 = 0.32 s, or a +5% rebound, 1.055), the target reacts 0-1 f after the cursor (button 0.63-0.80, arrow 0.75, avatar 0.77, card 0.97), the 391 raw pop-and-return pulses in MEAS run median 23 f total (0.77 s). Compression reference: arrow/avatar 71-77%, button 97% (close-up) to 63-80%, cursor close-up 88%, cursor body 0.81-0.92. Brightening of the target (#4C4DF5 -> #7FA7F5) beats a ripple ring. NEVER a ripple ring or white flash as the default (M914, M919, M922, M931, M953, M956, M959, M939-M946).
**R7.3 Springs.** WHEN you add overshoot -> DO keep leans to R1.10 and spend the visible spring once per film (R1.11). popOver for the lean, bounceHard (peak 1.48 at 0.62, 22 f) only for a ty drop or scale pop in a film that is otherwise ease-out (MEAS 1.5% of moves; M948, M957, M973).
**R7.4 Anticipation.** WHEN a move needs wind-up -> DO use a 3-f drift opposite to travel (+196 -> +234 px before sliding left), or a 0.1 s still before a press (hand stops 0.10 s, violet shadow grows 0.1 s before the burst) -- *because* wind-up makes the next move read as intended; only 5% of moves carry it, so use it on the key one (M929, M930, M943).
**R7.5 Stepped-then-smooth objects.** WHEN a hand-posed thing meets smooth motion -> DO keep it on its own clock (R5.1) and let a physical bit (tail, loop, ring) exit as new motion (M933, M934).

---
