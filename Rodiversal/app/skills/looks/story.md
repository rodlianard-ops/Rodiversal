# The cartoon cast

`assets/cast.js` draws the people and gives you ready-made places. Use it for every person and build the scene around it. Never draw people yourself, and never load GSAP plugins for them. The people are flat drawings with a dark outline, the places are real 3D with light and shadow. That mix is the look.

## The page

```html
<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="assets/fonts.css">
<style>html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#222}#root{position:relative;width:1080px;height:1920px;overflow:hidden}canvas{position:absolute;inset:0;width:100%;height:100%}</style>
<script src="assets/gsap.min.js"></script><script type="importmap">{"imports":{"three":"./assets/three.module.js"}}</script></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="6" data-width="1080" data-height="1920"><canvas id="c" width="1080" height="1920"></canvas></div>
<script>const tl=gsap.timeline({paused:true});tl.to({},{duration:6},0);window.__timelines=window.__timelines||{};window.__timelines["main"]=tl;</script>
<script type="module">
import { stage } from './assets/cast.js';
const S = stage({ w: 1080, h: 1920, secs: 6, time: 'day', canvas: document.getElementById('c') });
// 1. the place
S.outside({ ground: 'grass', path: true }); S.put.store(0, -1.6, 'TINDAHAN NI NENA'); S.put.table(0, .35); S.put.tree(3.4, -3.4, 1.3);
// 2. the cast, exactly as written in the art direction
const tonyo = S.person({ name: 'Tonyo', skin: 'brown', hair: 'spiky', wear: 'tee', top: '#f2b632', bottom: '#34568b' }).at(-.8, .35);
const mia = S.person({ name: 'Mia', skin: 'tan', hair: 'bob', wear: 'polo', top: '#e4572e', extras: ['glasses'], lashes: true }).at(.8, .35);
// 3. what they do, at the second it happens
tonyo.do(0, { look: .6 }); mia.do(0, { look: -.6, face: 'worried', pose: 'pray' });
mia.says([[.2, 'Pahiram'], [.7, 'naman']], 1.3);
tonyo.do(1.9, { face: 'shocked', pose: 'cheeks', mark: '!' });
// 4. the shots
S.shot(0, { on: [tonyo, mia], size: 'wide' }); S.shot(1.8, { on: tonyo, size: 'close', side: 12 }); S.shot(3.8, { on: mia, size: 'face', side: -10 });
S.play();   // always last, once
</script></body></html>
```

Size and length come from the brief. Everything you give a time to must be there before `S.play()`.

## People: `S.person({...}).at(x, z)`

- `skin`: light, fair, tan, brown, deep. `hair`: short, spiky, neat, buzz, bald, bob, long, longbangs, bun, tail, curly. `hairColor`: a hex color.
- `wear`: tee, polo, shirt (long sleeves), hoodie, jacket, barong, tank, dress, duster (a house dress with flowers). `top`, `bottom`, `second` (belt, pattern, cap, apron, tie), `shoes`: hex colors. `pattern`: stripes, pinstripes, checks, dots, flowers. `shorts: true`.
- `extras`: glasses, mustache, beard, old, earrings, necklace, cap, straw, helmet, apron, tie, id. `lashes: true`. `wide`: .85 to 1.3. `size`: 1 for a grown-up, .92 for a grandmother, .7 for a child with `head: 1.12`.
- `x` goes from left to right, `z` toward the camera, both in meters. Two people who talk stand about 1.4 apart. Nobody stands inside a table or a wall.

`person.do(seconds, { ... })` changes only what you name, and it stays like that until you change it:

- `pose`: stand, hips, point (to the right of the picture), wave, phone, cross, hold (both hands in front), give (to the right), cheer, shrug, cheeks (hands on the face), think, pray, type, chest (hand on the heart), reach, hide, wallet, drive, umbrella. pointleft, giveleft, waveleft and chestleft do it to the other side.
- `face`: calm, happy, laugh, sad, cry (tears run), shocked, angry, worried (a drop of sweat), sly, tired, proud, love, think, shout.
- `look`: -1 looks to the left of the picture, 1 to the right, 0 at us. `up`: -1 to 1.
- `to: [x, z], over: seconds` walks there. `sit: true` sits down, on a chair at the same place. `y`: height above the floor, to stand on something.
- `hold` puts a thing in the right hand, `left` in the left hand: phone, box, bag, wallet, money, paper, letter, cup, key, flower, umbrella, mic, hammer, plate, and a color after it when you like: `'bag #7b5136'`. `''` takes it away. Use phone with the pose phone, umbrella with the pose umbrella, and box, bag, wallet, plate or paper with the pose hold.
- `mark`: '!', '?', '...' beside the head. `''` takes it away. At most one in a scene.
- `show: false` hides them.

`person.says([[second, 'word'], ...], end)` moves the mouth on those words. Take the seconds from "WHEN EACH WORD IS HEARD". Only the person who is speaking gets the words: the one whose words are quoted, or the one who tells the story in the first person when we see their face. Nobody else moves their mouth.

## Places

- `time` of the stage: day, morning, sunset, night, rain (it rains by itself), inside, lamp (a room at night).
- Outside: `S.outside({ ground: grass|sand|road|dirt|tiles|concrete, path: true, sea: true, hills, clouds })`. With `sea` the water starts about 4 meters behind the people.
- Inside: `S.room({ wall: '#f0d9a8', floor: tiles|wood|carpet|white|concrete, floorColor, w: 7, d: 6, h: 4.6, pattern: bamboo|dots|flowers|stripes })`. The back wall stands at `S.back`. Hang things a little in front of it: `S.put.window(1, 1, S.back + .05)`.
- `S.put.` things: `table(x, z, color)`, `chair(x, z, color, turn)`, `sofa(x, z, color, turn)`, `bed(x, z, color, turn)`, `desk(x, z)`, `counter(x, z, width, color, 'NAME')`, `shelf(x, z, width, height)`, `laptop(x, y, z)`, `phone(x, y, z, 'words')` (big, 1.6 high), `cash(x, y, z, how many)`, `chest(x, y, z, color)`, `window(x, y, z, w, h)`, `curtain(x, y, z)`, `door(x, z, color)`, `frame(x, y, z)`, or `S.photo(person, x, y, z)` for a framed photo of one of the people (make a person just for the photo with `person.do(0, { show: false })` when they are not in the scene), `lamp(x, y, z)`, `pot(x, z)`, `tree(x, z, size)`, `palm(x, z, size)`, `bush(x, z, size)`, `fence(x, z, width)`, `house(x, z, { wall, roof, bamboo: true, stilts: 1.2, turn })`, `store(x, z, 'NAME')`, `car(x, z, color, turn)`, `jeep(x, z, color, turn)`, `boat(x, z, size)`, `flags(x0, y, z, x1)`.
- A table is .72 high, so put cash, a laptop or a chest on it with y = .72.
- Build anything else from `S.box(x, y, z, w, h, d, color, group)`, `S.tube(x, y, z, radius, height, color, group)`, `S.ball(x, y, z, radius, color, group)`, `S.sign('WORDS', x, y, z, w, h, { bg, color }, group)` and `S.group(x, z, turn, y)`. y is always the bottom of the thing. `S.paint('wood'|'tiles'|'bricks'|'roof'|'grass'|'dots'|'flowers'|'stripes'|'bamboo'|'plain', color, second)` gives a painted surface you can use as a color. Give important things three or four parts, not one box.
- `S.move(thing, [[0, { y: 3 }], [1.2, { y: .72, pop: true }]])` moves a thing: x, y, z, scale, rx, ry, rz in degrees, show, `pop` for a bounce. The time is when the move starts, and it takes half a second, or `d` seconds. `S.confetti(second)`, `S.rain(from, to)`.
- Houses, trees and shelves belong behind the people, at z between -1.5 and -5. Fill the back of the picture, and keep the space between the camera and the people free.

## Shots: `S.shot(second, {...})`

- `on`: a person, or a list of people. `size`: wide (the place and everybody), full (head to shoes), medium (to the waist), close (head and chest), face. `side`: the camera stands that many degrees to the side, -25 to 25. `up`: higher, in degrees. `push`: how far it moves in, .06 is calm, .14 is strong, negative moves out. `turn` and `pan` for a slow drift. `shake: 1` for a shock.
- For a thing: `S.shot(2, { at: [0, .85, .35], span: .9, side: 14, up: 14 })`. `at` is its middle, `span` is how many meters fit in the height.
- A new shot every 1.5 to 2.5 seconds, on the word where the thought changes. That is 2 to 4 shots for a scene of 6 seconds. Always a hard cut inside the scene.
- Change the size a lot: wide, then close, then the thing, then the face. Never two shots of the same size and person in a row.
- Show the place first. Then show who feels what. When something big is said, show the face of the person who hears it.
- In a wide shot the people stand in the lower part, so there is room for the place above them.

## Acting

- Decide for every shot: who wants what, and what they feel. The face changes on the word that causes it, not before. The pose follows about .15 seconds later.
- People who talk look at each other: the left one with `look: .6`, the right one with `look: -.6`. In a close shot they may look almost at us.
- Something happens in every shot: a step, a look, a hand, a face. When a person listens, let them react.
- Strong feelings get a close shot and a strong face. Quiet moments get stillness and a slow push.
- Objects tell the story: the money, the letter, the closed door, the empty chair. Show them alone for one shot.
- Words on screen are rare, because the subtitles show what is said. Signs in the place, a paper or a phone may carry two or three words.
- Clothes, hair and colors of a person never change between scenes, unless the story says so.

## Check before you answer

Every person in a shot is really inside the picture. No furniture covers a face. Nobody floats or stands in a wall. The mouth moves only for the one who speaks. Two people never wear the same color.
