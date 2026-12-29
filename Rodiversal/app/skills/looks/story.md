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

- `pose`: stand, hips, point (to the right of the picture), wave, phone, cross, hold (both hands in front), give (to the right), cheer, shrug, cheeks (hands on the face), think, pray, type, chest (hand on the heart), reach, hide, wallet, drive, umbrella, hug (both arms around what they hold, tight against the chest, also around themselves with nothing in the hands), hugchest (one arm around it, the other hand on the heart), hugwipe (one arm around it, the other hand dries the eyes), wipe (the back of the hand dries the eyes). pointleft, giveleft, waveleft and chestleft do it to the other side.
- `face`: calm, happy, laugh, sad, cry (tears run), shocked, angry, worried (a drop of sweat), sly, tired, proud, love, think, shout, sleep (eyes closed).
- `look`: -1 looks to the left of the picture, 1 to the right, 0 at us. `up`: -1 to 1.
- `to: [x, z], over: seconds` walks there. `sit: true` sits down behind a table or on the floor. At a table always add `y: .3`, so that head, shoulders and hands are above the top. Without it only the head looks out, like a small child. `y`: height above the floor, to stand on something.
- `seat: .46` sits down on something that is seen: a chair, a bench, a sofa, the edge of a bed. The number is how high its cushion is, in meters, and `.at()` is the middle of the cushion. The hips are on it, the knees come over its front edge, and the shoes stand on the floor, so nobody sinks into a seat or stands in front of it. `legs: 'right'` or `'left'` turns the legs to that side, for a bench that comes toward us, as in a jeepney or a boat, and `reach: .5` is how far the knees are from the person, so that they come just over the edge. `seat: 0` stands up again. Never draw legs of your own. `sit: true` is only for somebody behind a table, on the floor or on something very low.
- `hold` puts a thing in the right hand, `left` in the left hand: phone, box, bag, wallet, money, paper, letter, cup, key, flower, umbrella, mic, hammer, plate, spoon, cap, basket, pot, and a color after it when you like: `'bag #7b5136'`, `'phone #f6c12e'` (the color of its case). A basket hangs from the hand in every pose, or sits in front with the pose hold. `''` takes it away. Use phone with the pose phone, umbrella with the pose umbrella, and box, bag, wallet, plate, paper or pot with the pose hold, or with hug, hugchest or hugwipe when they press it against the chest.
- `S.thing('bag #2b3044', x, y, z, height, group)` is a thing from somebody's hand on its own, drawn exactly as in the hand: on a seat, on the floor, or big in a close shot. y is its bottom, the height is in meters and can be left out. Take it whenever something that somebody holds is seen alone, so it never changes its look, and never draw a second bag, phone or box of your own.
- `mark`: '!', '?', '...' beside the head. `''` takes it away. At most one in a scene.
- `show: false` hides them.
- `off: 'cap'` takes something off that they wear (cap, straw, helmet, glasses, apron, tie, id, necklace, or two: `'cap glasses'`), and `hold: 'cap #23252b'` puts it in the hand. `on: 'glasses'` puts something on for this scene, also `on: 'garlic'`, a necklace of garlic. `''` undoes it. Only when the text says so. `off: 'shirt'` is a man who changes or swims, and `scar: true` shows the old scar down his chest.
- `lie: -1` lies down with the head to the left, `lie: 1` with the head to the right, and `y` is then how high the floor or mattress under them is. Somebody asleep or sick in a bed that runs from left to right: `S.tuck(S.person('Nico'), x, z, y, { side: -1, cover: '#f2d264' })`, where x, z is the middle of the person and y the top of the mattress. It adds a pillow and a blanket that fit, the head is on the left with side -1, and `face` can be something else than asleep. Look from the front, never from the foot end. Somebody who sits up in a bed that comes toward us stands at its head end behind the blanket: `y: -.1`, so the legs are inside the bed.
- `dark: 1` shows only the dark shape of somebody: a stranger at night, a shadow behind a curtain, the one we don't know yet. `dark: 0` later brings them into the light. A person without a name in the story, such as a boss, a nurse or a driver, may only be seen like this: `S.person({ name: 'boss', wear: 'shirt', extras: ['tie'] }).at(1, -1).do(0, { dark: 1 })`.
- To hide behind something low that stands in front of them (a wall, a crate, a bush, the edge of a bed): `sit: true, y: -.4`, the floor hides the legs, and `y: -.75` leaves only the head. That thing has to cover the cut: on an open floor somebody who is cut off looks stuck in it. Under a table: keep them whole with `sit: true, y: 0`, and draw the table of that shot big enough to go over their hair, about 1.5 high.

`person.says([[second, 'word'], ...], end)` moves the mouth on those words. Take the seconds from "WHEN EACH WORD IS HEARD". Only the person who is speaking gets the words: the one whose words are quoted, or the one who tells the story in the first person when we see their face. Nobody else moves their mouth.

## Places

- `time` of the stage: day, morning, sunset, night, rain (it rains by itself), inside, lamp (a room at night).
- Outside: `S.outside({ ground: grass|sand|road|dirt|tiles|concrete, path: true, sea: true, hills, clouds })`. With `sea` the water starts about 4 meters behind the people.
- Inside: `S.room({ wall: '#f0d9a8', floor: tiles|wood|carpet|white|concrete, floorColor, w: 7, d: 6, h: 4.6, pattern: bamboo|dots|flowers|stripes })`. The back wall stands at `S.back`. Hang things a little in front of it: `S.put.window(1, 1, S.back + .05)`.
- `S.put.` things: `table(x, z, color)`, `chair(x, z, color, turn)`, `sofa(x, z, color, turn)`, `bed(x, z, color, turn)`, `desk(x, z)`, `counter(x, z, width, color, 'NAME')`, `shelf(x, z, width, height)`, `laptop(x, y, z)`, `phone(x, y, z, 'words')` (big, 1.6 high), `cash(x, y, z, how many)`, `chest(x, y, z, color)`, `window(x, y, z, w, h)`, `curtain(x, y, z)`, `door(x, z, color)`, `frame(x, y, z)`, or `S.photo(person, x, y, z)` for a framed photo of one of the people (make a person just for the photo with `person.do(0, { show: false })` when they are not in the scene), `lamp(x, y, z)`, `pot(x, z)`, `tree(x, z, size)`, `palm(x, z, size)`, `bush(x, z, size)`, `fence(x, z, width)`, `house(x, z, { wall, roof, bamboo: true, stilts: 1.2, turn })`, `store(x, z, 'NAME')`, `car(x, z, color, turn)`, `jeep(x, z, color, turn)`, `boat(x, z, size)`, `flags(x0, y, z, x1)`.
- A table is .72 high, so put cash, a laptop or a chest on it with y = .72.
- Small things for a table or the floor: `basket(x, y, z, color)`, `claypot(x, y, z, color, size, lid)`, `pieces(x, z, color)` (a broken pot on the floor), `candle(x, y, z, size, second when it goes out)`, `cellphone(x, y, z, color of the case, { flat: true, turn, screen: '#8fd3f2' or '' for dark })`. `S.steam(x, y, z, size, from, to)` rises from something hot.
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

## A cellphone that fills the picture

- A chat, always the best way to show a message: `const c = S.chat('Rosa', [[-1, 'Good night'], [1.2, 'Nasaan ka na?', '', .4], [5, 'Malapit na ako', 'me', 3.1]], { owner: 'Nico', photo: 'Aling Rosa', clock: '9:00' }); S.shot(.9, c);` Every message has the second it appears, before 0 means it is already there. `'me'` is what the owner of the phone sends. The fourth value is the second at which it is being typed: the other one shows three dots, the owner types letter by letter on the keyboard. More options: `case: '#f6c12e'`, `back: '#2a3462'` (the color behind it), `scroll: [from, to]` runs up through the older messages. Write exactly what is said, and let a message appear on its first spoken word. The top line is the name, and it is big enough to read at once.
- Somebody in a video on a cellphone: `const p = S.person('Mang Ben').do(2, { off: 'cap', hold: 'cap' }), v = S.video(p, { owner: 'Nico', camera: true, clock: '21:00' }); S.shot(1, v);` p is then only in there and can do and say everything. `full: true` shows them from head to shoes, `sky: ['#1c2752', '#5c6796']` is what is behind them. Leave camera out for a video that somebody made with a cellphone. `title: 'Para kay Nico', play: 2.4` shows its title and a play button first, and the person from second 2.4 on. `S.video(null, { ... })` is a video with nobody in it, such as an empty street at night or only a title.
- Both stand in their own corner, so they are only seen in the shots made with what they give back, and you can use that shot more than once: `S.shot(3, { ...c, push: .12 })`.
- In a shot of the place itself people just hold a small phone: `hold: 'phone', pose: 'phone'`.

## Looks of the whole picture

- `S.look(second, 'memory')`: from here on it is a memory, warm and faded with soft light edges. `'camera'`: seen by a security camera, with REC and the time (`{ clock: '21:00' }`). `'video'`: filmed with a cellphone. `S.look(second)` ends it. Use it when the text says that we see a memory or a video, from the first picture of it on.
- A short picture of somewhere else, for a memory or a thought: `const far = S.elsewhere({ sky: ['#9fb3c3', '#dde5e4'], ground: '#7f9a63' })` is a floor and a sky of its own, far away from the place. Build around `far.x` what one look needs, two or three things: `S.put.tree(far.x, -.9, 1.5); const father = S.person('Tatay').at(far.x + .5, -1.3); S.shot(3, far.shot({ span: 3.2 }))`. The same person may be made twice for this, once here and once there, as long as both are never in one shot.

## Acting

- Decide for every shot: who wants what, and what they feel. The face changes on the word that causes it, not before. The pose follows about .15 seconds later.
- People who talk look at each other: the left one with `look: .6`, the right one with `look: -.6`. In a close shot they may look almost at us.
- Something happens in every shot: a step, a look, a hand, a face. When a person listens, let them react.
- Strong feelings get a close shot and a strong face. Quiet moments get stillness and a slow push.
- Objects tell the story: the money, the letter, the closed door, the empty chair. Show them alone for one shot.
- Words on screen are rare, because the subtitles show what is said. Signs in the place, a paper or a phone may carry two or three words.
- Clothes, hair and colors of a person never change between scenes, unless the story says so.

## Check before you answer

Every person in a shot is really inside the picture. No furniture covers a face. Nobody floats or stands in a wall. Everybody has two arms, and they belong to the person: never draw an arm, a hand or a bag of your own onto somebody who is in the picture, take a pose. A big hand of its own is only for a close shot in which that person isn't seen. The mouth moves only for the one who speaks. Two people never wear the same color.
