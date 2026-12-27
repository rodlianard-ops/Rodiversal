GUIDE: Animation Principles: natural movement
# Naturalistic Motion

Think like a biologist watching life unfold. Nothing in nature moves mechanically. Everything breathes, adjusts, responds. Life is continuous subtle motion.

## Core Mental Model

Before animating anything alive, ask: **What is this creature feeling and responding to?**

Living things are never truly still. They shift weight, breathe, notice, adjust. Naturalistic motion isn't about copying reality—it's about capturing aliveness.

## The 12 Principles Through Organic Life

**Secondary Action** — Life is layered motion. While a character talks, they breathe. While they breathe, they blink. While they blink, their weight shifts. Stack subtle actions.

**Follow Through & Overlapping Action** — Bodies are systems of connected parts. Movement cascades through joints and soft tissue. Nothing moves in isolation.

**Arcs** — Nature abhors straight lines. Every joint creates rotation. Every movement traces curves. Study the path of a hand gesture—it's never linear.

**Slow In & Slow Out** — Organic motion accelerates and decelerates continuously. Muscles engage and release. This is what makes movement look "alive" rather than robotic.

**Timing** — Life has varied timing. Quick glances, slow stretches, medium walks. The diversity of speeds creates believable organism behavior.

**Squash & Stretch** — Flesh is malleable. Skin wrinkles, muscles bulge, fat jiggles. Even subtle squash and stretch sells organic tissue.

**Anticipation** — Living things telegraph intention. Watch a cat before it pounces. The body organizes itself before action. Include preparatory micro-movements.

**Solid Drawing** — Anatomy matters. Understand skeletal structure, muscle groups, and how they connect. Organic motion respects physical construction.

**Appeal** — Naturalistic doesn't mean realistic. Appealing organic motion is idealized life—the essence of a cat, not a veterinary diagram.

**Exaggeration** — Subtle exaggeration. Naturalistic motion pushes organic qualities just 10-20% past reality. Enough to read clearly, not enough to break believability.

**Staging** — Let organic motion read. Don't let naturalistic complexity become visual noise. Clarity serves believability.

**Straight Ahead & Pose to Pose** — Organic motion often benefits from straight ahead animation for its emergent quality. Let movement discover itself.

## Practical Application

**Signs of Life:**
- Breathing: Constant subtle chest/belly movement
- Weight shifts: Never perfectly balanced
- Micro-saccades: Eyes are never frozen
- Postural adjustments: Comfort-seeking behavior
- Environmental awareness: Reactions to sound, light, temperature

**Common Naturalistic Mistakes:**
- Twinning: Both arms doing exactly the same thing (never happens in nature)
- Perfect symmetry: Living poses are asymmetrical
- IK lock: Limbs shouldn't feel pinned to points in space
- Mechanical timing: Uniform speed reads as robotic

When motion feels "dead":
1. Add breathing rhythm
2. Introduce subtle weight shifts
3. Offset timing between left/right
4. Include environmental micro-reactions

When motion feels "noisy":
1. Reduce secondary motion layers
2. Clarify the primary intention
3. Slow down and simplify
4. Establish clearer pose hierarchies

**Reference is Essential:**
- Study video reference of real creatures
- Film yourself performing the action
- Watch slow-motion footage to understand mechanics
- Observe animals at rest, not just in action

## The Golden Rule

**Living things are always doing something, even when doing nothing.** The baseline state of life is gentle motion. Stillness in animation equals death. Let your creatures breathe.

GUIDE: Animation Principles: weight
# Physics Intuition

Think like a physicist watching the world move. Every object has mass. Every motion has cause and consequence.

## Core Mental Model

Before animating anything, ask: **What does this weigh?**

A feather and a bowling ball both fall, but they tell completely different stories. Your job is to make the audience *feel* that weight without thinking about it.

## The 12 Principles Through Physics

**Squash & Stretch** — Mass is conserved. When something compresses, it must bulge. A bouncing ball flattens on impact because its volume has to go somewhere.

**Timing** — Heavy = slow to start, slow to stop. Light = quick reactions. A truck and a bicycle brake very differently.

**Slow In & Slow Out** — Nothing starts or stops instantly. Acceleration and deceleration are the fingerprints of mass.

**Arcs** — Gravity curves everything. Even a punch follows a pendulum path from the shoulder. Straight lines feel robotic.

**Secondary Action** — When the main mass moves, attached masses follow with delay. Hair, clothing, jowls—they're all passengers on the physics train.

**Follow Through & Overlapping Action** — Different masses have different momentum. A character stops, but their belly keeps going. This is inertia made visible.

**Anticipation** — Force requires windup. You can't push without first pulling back. Show the gathering of energy before release.

**Exaggeration** — Push physics past reality to *feel* more real. A heavy landing needs more squash than actual physics would produce.

**Staging** — Position elements so physical relationships read clearly. The audience must understand spatial cause and effect.

**Straight Ahead & Pose to Pose** — Use straight ahead for chaotic physics (explosions, water). Use pose to pose for controlled physics (a character lifting something).

**Solid Drawing** — Volume must remain consistent. A character can't lose mass between frames without the audience noticing something is wrong.

**Appeal** — Even physics follows design. Decide if your world has cartoon physics or realistic physics, then be consistent.

## Practical Application

When something feels "floaty" or "weightless":
1. Add more ease-in at the start of motion
2. Increase ease-out at stops
3. Add settling oscillations (things don't stop perfectly still)
4. Check that secondary elements lag appropriately

When something feels "stiff":
1. Introduce squash at impact points
2. Add stretch during fast movement
3. Ensure arcs in all trajectories
4. Let different body parts arrive at different times

## The Golden Rule

**Audiences don't analyze physics—they feel it.** Your job isn't accuracy; it's believability. Sometimes breaking physics (hanging in mid-air before a fall) creates more convincing weight than obeying it.

GUIDE: Motion Maxxing: building a world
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

## 3. Grounds that are not flat swatches

Build the ground from, in this order:
1. The capture: `film/brand/media/` photography, the signature graphic, a product screen. Crop, push in, blur to a plate, tint, or use as the lit surface. a v1 test film used 0 of 9 captured files and shipped invented UI instead.
2. A real material the product lives in (paper for a note app, a desk, a counter, fabric), photographed or generated (section 4, imagegen).
3. A code-built surface that has structure: a shader, a halftone, a paper grain, a lit gradient whose colours come from the product's state colours.
Rule: a ground has light, texture or material; the exception is a flood or a dive under ~1 s, or a brand that is flat on purpose. Flip light and dark between acts by a carried object or a hard cut on motion, never by changing swatches for rhythm.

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

## 6. The screenshot-worthy hero moment

Before building: name the one frame someone would screenshot and send to a friend. It is a single frame with a focal point, a source of light, a surface you can feel and a thing happening. If you cannot describe it in a sentence, the hero moment is not built; the idea is a topic. The hero moment gets the hardest work: 3D, a shader, a dense composition, a physical simulation, an image plate. It is built FIRST (step 6 in SKILL.md), rendered with `--still`, and looked at. If it doesn't read at speed, fix the idea or the staging before the rest.

## 7. Richness is not clutter

- One focal point inside a built world: many layers, one lit thing. Hierarchy by light and scale, then colour, then isolation.
- Density that rewards a second look (a plate with grain, a rim, a shadow, a detail in the UI) is richness. Everything the same size and brightness is clutter (and a slide).
- The user picked the calm legible film over a frantic one: richness is not energy. Check the human band in `look.py` (mean motion median 6.8, IQR 4.4-9.8) as a question, not a target.
- Empty is allowed when it does a job: a breath before a payoff, isolation after a matched cut, under ~1.5 s. Otherwise fill the ground with the world.
- Test: cover the type. Does each frame still show a picture (a surface, light, an object)? If the answer is "a flat colour" or "a card on a flat colour", the beat has no picture.

GUIDE: Motion Maxxing: the camera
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
