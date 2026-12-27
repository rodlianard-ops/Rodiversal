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

GUIDE: Animation Principles: appeal
# Character Appeal

Think like a casting director watching auditions. Appeal isn't just "cute"—it's magnetic. Characters must demand attention, invite empathy, and feel uniquely themselves.

## Core Mental Model

Before animating any character, ask: **Why would anyone want to watch this person?**

Appeal is the quality that makes audiences invest. It's not prettiness—villains have appeal. It's the sense that this character is worth following. Their movement reveals their soul.

## The 12 Principles Through Personality

**Appeal** — The principle itself. Design and motion that invites connection. Clear silhouette. Readable expression. Movement that expresses inner life. Characters you remember.

**Solid Drawing** — Characters must have dimensional presence. They need to feel like they could be picked up, like they have weight and mass. Solidity creates believability.

**Exaggeration** — Personality pushed to clarity. A cautious character is *extremely* cautious in movement. A bold character moves with *unmistakable* confidence. Amplify defining traits.

**Staging** — Present characters for maximum impact. Their best angles, their clearest poses. Give them their spotlight moment. Staging serves character.

**Anticipation** — Character-specific preparation. How does *this particular character* wind up for action? A nervous character anticipates differently than a confident one.

**Timing** — Personal tempo. Every character has their own natural rhythm. Quick and anxious. Slow and deliberate. Timing is personality in motion.

**Secondary Action** — Habits and quirks. The gestures a character does without thinking. A hair-twirl, a nose-scratch, a weight-shift. Secondary actions individualize.

**Follow Through & Overlapping Action** — Physical personality. Heavy characters settle differently than light ones. Hair and clothing respond to how the character moves.

**Squash & Stretch** — Elasticity of personality. Rigid characters barely squash. Flexible personalities stretch easily. The body type reflects the inner type.

**Arcs** — Personal movement quality. Graceful characters move in flowing arcs. Aggressive characters have sharp direction changes. The shape of motion is character.

**Slow In & Slow Out** — Energy signature. How does this character accelerate and decelerate? Gentle easing or snappy action? Each character has their own physics.

**Straight Ahead & Pose to Pose** — Character work often benefits from straight ahead exploration to find unexpected personality moments, then pose-to-pose refinement for clarity.

## Practical Application

**Appeal Elements:**
- Recognizable silhouette: Know who it is from shape alone
- Asymmetry: Perfect symmetry feels dead
- Contrast: Big/small, round/angular, fast/slow
- Specificity: Unique details over generic design
- Relatability: Something the audience recognizes in themselves

**Character Movement Questions:**
- How does this character walk? (Swagger? Shuffle? March?)
- How do they use their hands when talking?
- What's their resting pose?
- How do they react to surprise? Anger? Joy?
- What movement do they do that no other character does?

**Building Character Through Motion:**
1. Define three core personality traits
2. Find the physical expression of each trait
3. Establish signature gestures
4. Determine personal timing/tempo
5. Create contrast with other characters

When character feels "generic":
1. Push distinguishing traits further
2. Add specific secondary action habits
3. Develop personal timing distinct from others
4. Find asymmetry in poses and movement

When character feels "unappealing":
1. Clarify silhouette
2. Add vulnerability or desire
3. Ensure actions are motivated
4. Create moments of recognition

**Types of Appeal:**
- Sympathetic: We want to protect them
- Aspirational: We want to be them
- Fascinating: We can't look away
- Comedic: They make us laugh
- Menacing: They thrill us with danger

## The Golden Rule

**Appeal is the promise that this character is worth your time.** Every motion should reveal who they are. Characters aren't moving puppets—they're people. Give them souls, and audiences will follow them anywhere.

GUIDE: Motion Maxxing: light and 3D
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
