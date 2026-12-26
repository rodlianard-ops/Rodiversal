/* Small drawings for Rodiversal's templates, made for this app. Each is a list of parts on a 100 x 100 square:
   color, then c (circle x y r), e (ellipse x y rx ry), r (box x y w h round), p (path) or s (line, width then path). */
window.PICS = {
  house: '#8a4a36 r 68 16 9 20|#c9644a p M50 10L95 49H5Z|#fff3e2 r 17 47 66 43|#6a86b8 r 42 62 17 28 2|#8fc4e8 r 24 56 12 12 1|#8fc4e8 r 65 56 12 12 1',
  roof: '#7a8597 p M50 14L98 56H2Z|#5d6779 s 2.5 M36 27H64M25 37H75M14 47H86M50 15V26M42 28V36M58 28V36M34 38V46M50 38V46M66 38V46|#fff3e2 r 14 56 72 32|#8fc4e8 r 24 64 15 14 1|#8fc4e8 r 61 64 15 14 1|#c9644a r 44 64 12 24 1',
  ladder: '#d99a3c s 6 M34 92L42 8M66 92L58 8|#f0b95a s 5 M40 26H60M39 42H61M37 58H63M36 74H64',
  hammer: '#c98a4b p M44 36H56L58 92Q50 98 42 92Z|#5d6779 p M22 14H66Q82 14 88 30Q76 26 66 34H22Q16 34 16 24Q16 14 22 14Z|#7a8597 r 40 14 20 24 2',
  roller: '#e8674a r 12 12 66 26 8|#f5a48e r 18 16 50 6 3|#7a8597 s 5 M78 25H90V48H50V60|#3f7f9c r 43 58 14 34 6',
  drop: '#4aa3df p M50 6C50 6 84 46 84 64A34 30 0 0 1 16 64C16 46 50 6 50 6Z|#a9dcf8 p M32 58Q30 78 48 82Q36 74 38 56Z',
  wrench: '#7a8597 p M70 8A24 24 0 0 0 48 40L10 78A9 9 0 0 0 22 90L60 52A24 24 0 0 0 92 30L78 40L62 36L58 22Z|#e9edf3 c 17 83 4',
  key: '#e8b13c c 30 34 24|#fff8e6 c 30 34 10|#e8b13c p M44 44L52 36L92 76V90H78V80H68V70H58Z',
  sofa: '#d9775c r 16 30 68 40 14|#e99279 r 26 48 48 22 6|#c25f45 r 6 46 20 34 9|#c25f45 r 74 46 20 34 9|#c25f45 r 16 68 68 12 3|#7a4a36 r 18 80 6 10|#7a4a36 r 76 80 6 10',
  tag: '#e8543f p M12 12H50L92 54Q96 58 92 62L62 92Q58 96 54 92L12 50Z|#fff c 29 29 7|#fff s 5 M46 72L72 46|#fff c 47 55 5|#fff c 71 63 5',
  pizza: '#d98b3a p M50 94L10 24Q50 2 90 24Z|#f9d673 p M50 86L18 30Q50 14 82 30Z|#d8432f c 42 38 8|#d8432f c 62 42 8|#d8432f c 50 62 7|#4f9a5b e 54 28 5 3|#4f9a5b e 34 50 4 3',
  burger: '#e2994a p M12 42Q14 12 50 12Q86 12 88 42Z|#fff0cf e 36 24 3 2|#fff0cf e 52 20 3 2|#fff0cf e 66 27 3 2|#6bb35c p M8 44H92Q92 54 82 52Q76 60 66 52Q58 60 50 52Q40 60 32 52Q24 60 18 52Q8 54 8 44Z|#8a4a2c r 10 56 80 14 7|#ffd166 p M14 56H86L70 66L58 56Z|#e2994a p M12 72H88Q88 90 74 90H26Q12 90 12 72Z',
  coffee: '#e9d5bd e 46 88 40 6|#fff p M16 40H76V66Q76 86 56 86H36Q16 86 16 66Z|#dcc6ab s 2 M16 40H76V66Q76 86 56 86H36Q16 86 16 66Z|#7a4a2c e 46 41 27 5|#fff s 6 M76 48Q94 48 90 62Q87 72 75 70|#c9a487 s 4 M34 30Q28 22 34 14M48 28Q42 20 48 10M62 30Q56 22 62 14',
  cupcake: '#f29bb0 p M18 52Q8 40 22 34Q22 18 40 20Q50 6 62 20Q80 18 79 34Q92 42 82 52Z|#fff e 36 34 3 2|#ffd166 e 54 28 3 2|#7fc6b2 e 64 42 3 2|#d8432f c 50 12 7|#b9764a p M20 52H80L72 92H28Z|#9c5f38 s 3 M36 54L40 90M50 54V90M64 54L60 90',
  plate: '#d7dfe8 c 50 50 34|#fff c 50 50 29|#e9eef4 c 50 50 19|#7a8597 r 5 14 3 24 1|#7a8597 r 10 14 3 24 1|#7a8597 r 7 34 4 52 2|#7a8597 p M90 14Q98 30 94 50H91V86H87V14Z',
  icecream: '#e2a052 p M30 48H70L50 96Z|#c98438 s 2 M38 50L56 80M62 50L44 80|#f7b7c8 c 36 38 17|#fff1d0 c 64 38 17|#a9ddc9 c 50 22 17|#d8432f c 52 6 5',
  taco: '#6bb35c p M14 56Q20 30 34 36Q42 20 54 30Q66 20 72 34Q86 34 88 56Z|#d8432f c 40 38 5|#d8432f c 62 38 5|#f0c05a p M6 78Q8 38 50 38Q92 38 94 78Q94 82 90 82H10Q6 82 6 78Z|#d9a23c c 34 62 2.5|#d9a23c c 52 54 2.5|#d9a23c c 68 66 2.5|#d9a23c c 46 72 2.5',
  bowl: '#c98a4b s 4 M58 44L84 8M66 46L94 14|#f5d78c p M16 48Q22 26 36 38Q44 22 56 36Q70 24 84 48Z|#fff e 38 44 11 7|#ffb52e c 38 44 4|#6bb35c e 62 44 9 4|#d8432f p M8 48H92Q92 84 62 88H38Q8 84 8 48Z|#fff r 12 58 76 4 2',
  wine: '#e6eef5 p M28 8H72Q76 48 54 54V84H70V92H30V84H46V54Q24 48 28 8Z|#a3264a p M27 26H73Q72 48 50 48Q28 48 27 26Z',
  cake: '#ffd166 e 50 9 3 6|#7fb3e6 r 47 15 6 18|#fff1e0 r 24 34 52 22 5|#f29bb0 p M24 34H76V44Q70 52 63 44Q57 52 50 44Q43 52 37 44Q30 52 24 44Z|#fff1e0 r 12 56 76 32 5|#f29bb0 p M12 56H88V66Q80 76 72 66Q65 76 57 66Q50 76 43 66Q35 76 28 66Q20 76 12 66Z|#d7dfe8 r 4 88 92 5 2',
  balloons: '#8d96a8 s 1.6 M28 52Q40 76 50 96M52 46V96M76 54Q62 78 50 96|#f58a76 e 28 32 17 21|#7fc6b2 e 76 34 17 21|#ffd166 e 52 24 18 22|#fff e 46 16 4 6|#fff e 22 25 4 6|#fff e 70 27 4 6',
  gift: '#d8432f r 14 42 72 48 4|#ee6a52 r 8 30 84 16 4|#ffd166 r 43 30 14 60|#ffd166 p M50 30Q22 28 26 14Q34 4 50 30Q66 4 74 14Q78 28 50 30Z|#e0a93a c 50 28 5',
  hat: '#7b5bd0 p M50 12L82 88H18Z|#ffd166 c 50 12 8|#ffd166 c 44 48 5|#ff9fb6 c 58 64 6|#7fc6b2 c 38 74 5|#ffd166 e 50 89 34 5',
  tree: '#8a5a3a r 43 78 14 16|#2f7d5b p M50 10L72 38H28Z|#2f7d5b p M50 26L80 60H20Z|#2f7d5b p M50 46L88 82H12Z|#ffd166 p M50 2L53 9L60 10L55 15L56 22L50 18L44 22L45 15L40 10L47 9Z|#e8543f c 40 50 4|#ffd166 c 60 54 4|#8fc4e8 c 50 36 4|#ffd166 c 32 73 4|#e8543f c 52 70 4|#8fc4e8 c 70 74 4',
  snowman: '#fff c 50 70 26|#fff c 50 32 18|#2b3040 r 32 12 36 5 2|#2b3040 r 38 0 24 14 2|#d8432f p M33 44Q50 54 67 44L66 52Q50 60 34 52Z|#2b3040 c 44 29 2.4|#2b3040 c 56 29 2.4|#f0903c p M50 33L64 37L50 38Z|#2b3040 c 50 64 2.6|#2b3040 c 50 76 2.6',
  snow: '#8fc4e8 s 5 M50 6V94M12 28L88 72M12 72L88 28M40 12L50 22L60 12M40 88L50 78L60 88M12 42L25 36L22 22M88 58L75 64L78 78M12 58L25 64L22 78M88 42L75 36L78 22',
  pumpkin: '#4f7a45 p M46 28Q44 12 58 8L62 14Q54 18 55 28Z|#e87a24 e 24 58 18 28|#e87a24 e 76 58 18 28|#f28f38 e 38 58 19 32|#f28f38 e 62 58 19 32|#ffa24d e 50 58 15 33|#40231a p M32 46L42 54H28Z|#40231a p M68 46L72 54H58Z|#40231a p M28 66Q50 78 72 66Q66 84 50 84Q34 84 28 66Z',
  ghost: '#fff p M16 90V46Q16 8 50 8Q84 8 84 46V90L72 80L61 92L50 80L39 92L28 80Z|#2b3040 e 38 42 5 8|#2b3040 e 62 42 5 8|#2b3040 e 50 62 6 7|#f7b7c8 e 27 55 5 3|#f7b7c8 e 73 55 5 3',
  heart: '#e0486b p M50 92C10 62 2 42 2 28C2 12 14 6 26 6C37 6 45 12 50 22C55 12 63 6 74 6C86 6 98 12 98 28C98 42 90 62 50 92Z|#f59ab0 p M16 30Q16 18 28 17Q20 24 20 36Z',
  flag: '#8a5a3a r 12 6 5 90 2|#d8432f p M17 10Q34 2 50 10T86 10V62Q68 70 52 62T17 62Z|#fff p M17 18Q34 10 50 18T86 18V26Q68 34 52 26T17 26ZM17 34Q34 26 50 34T86 34V42Q68 50 52 42T17 42ZM17 50Q34 42 50 50T86 50V56Q68 64 52 56T17 56Z|#2b4c91 p M17 10Q32 3 46 9V38Q32 32 17 38Z|#fff c 25 18 2.4|#fff c 37 16 2.4|#fff c 31 25 2.4|#fff c 25 32 2.4|#fff c 39 29 2.4',
  firework: '#ffd166 s 4 M50 38V14M50 62V86M38 50H14M62 50H86M41 41L25 25M59 59L75 75M59 41L75 25M41 59L25 75|#f58a76 c 50 8 4|#f58a76 c 50 92 4|#8fc4e8 c 8 50 4|#8fc4e8 c 92 50 4|#f58a76 c 20 20 4|#8fc4e8 c 80 80 4|#8fc4e8 c 80 20 4|#f58a76 c 20 80 4|#ffd166 c 50 50 7',
  egg: '#f7b7c8 p M50 6Q82 32 82 62Q82 94 50 94Q18 94 18 62Q18 32 50 6Z|#fff p M22 46L32 38L41 48L50 38L59 48L68 38L78 46L80 54L68 47L59 57L50 47L41 57L32 47L20 54Z|#ffd166 c 34 72 5|#7fc6b2 c 50 78 5|#ffd166 c 66 72 5|#7fc6b2 c 50 24 5',
  bunny: '#fff e 36 24 9 22|#fff e 64 24 9 22|#f7b7c8 e 36 26 4 15|#f7b7c8 e 64 26 4 15|#fff c 50 64 30|#2b3040 c 39 58 3.4|#2b3040 c 61 58 3.4|#f59ab0 e 50 68 5 3.6|#c9a4ae s 2 M50 71V77M50 77Q44 82 40 78M50 77Q56 82 60 78',
  leaf: '#e08a3c p M50 6Q56 22 68 20L66 34Q80 30 94 40Q84 46 84 54Q72 60 58 62L54 94H48L44 62Q28 60 16 54Q16 46 6 40Q20 30 34 34L32 20Q44 22 50 6Z|#b9641f s 2.4 M50 20V62M50 50L72 38M50 50L28 38',
  sprig: '#4f8f6b s 3 M50 96Q48 50 56 6|#6fb08a e 34 26 16 8|#6fb08a e 72 34 16 8|#4f8f6b e 32 48 17 8|#4f8f6b e 70 56 17 8|#6fb08a e 32 70 16 8|#6fb08a e 66 78 15 7|#4f8f6b e 56 10 7 11',
  clover: '#3f9560 c 36 32 17|#3f9560 c 64 32 17|#3f9560 c 28 56 17|#3f9560 c 72 56 17|#3f9560 c 50 46 16|#3f9560 p M46 50H54Q54 76 66 92L58 96Q46 78 46 50Z|#6fbf8a c 32 28 5|#6fbf8a c 60 28 5',
  moon: '#ffd98a p M66 8A44 44 0 1 0 92 66A36 36 0 0 1 66 8Z|#fff c 80 24 3|#fff c 90 42 2.4|#fff c 70 42 2',
  gradcap: '#2b3a67 p M50 18L98 40L50 62L2 40Z|#3d5190 p M24 54V74Q50 90 76 74V54L50 66Z|#ffd166 s 3.4 M50 40L86 48V72|#ffd166 p M82 70H90L93 88H79Z',
  book: '#3f7f9c p M4 20Q28 12 50 24Q72 12 96 20V84Q72 76 50 88Q28 76 4 84Z|#fff p M10 20Q30 14 48 26V80Q30 70 10 76ZM90 20Q70 14 52 26V80Q70 70 90 76Z|#b9cbd6 s 2.6 M18 34Q30 31 41 38M18 46Q30 43 41 50M18 58Q30 55 41 62M82 34Q70 31 59 38M82 46Q70 43 59 50M82 58Q70 55 59 62',
  pencil: '#f0b13c p M18 66L66 18L82 34L34 82Z|#d9922a p M26 74L74 26L82 34L34 82Z|#f3d3ac p M18 66L34 82L10 90Z|#2b3040 p M13 80L20 87L10 90Z|#f28fa0 p M72 12Q78 6 84 12L88 16Q94 22 88 28L82 34L66 18Z|#c7d0da p M64 20L80 36L76 40L60 24Z',
  apple: '#d8432f p M50 30Q30 18 18 34Q6 56 26 82Q38 96 50 88Q62 96 74 82Q94 56 82 34Q70 18 50 30Z|#f58a76 p M24 42Q30 32 38 36Q28 42 28 56Z|#7a4a2c s 4 M50 30Q48 18 54 10|#4f9a5b p M54 20Q60 6 78 8Q74 24 54 20Z',
  globe: '#5aaee0 c 50 48 38|#76be7e p M30 18Q44 16 46 28Q36 34 38 44Q26 50 18 40Q20 26 30 18ZM58 38Q74 32 84 40Q88 56 76 72Q64 74 64 60Q54 54 58 38ZM34 62Q46 60 48 72Q44 82 36 82Q28 74 34 62Z|#8d96a8 r 34 90 32 5 2|#8d96a8 r 47 84 6 8',
  plane: '#fff p M88 12Q96 10 92 18L70 42L80 86L72 90L54 56L36 72L38 86L31 90L24 74L10 68L14 61L28 63L44 46L10 28L14 20L58 30L82 8Q86 8 88 12Z|#8fc4e8 c 78 22 4',
  suitcase: '#7a4a2c s 5 M36 28V16H64V28|#d9775c r 10 28 80 58 9|#c25f45 r 24 28 8 58|#c25f45 r 68 28 8 58|#ffd166 c 50 56 9|#2b3040 r 18 86 10 6 2|#2b3040 r 72 86 10 6 2',
  palm: '#f3d79a e 50 90 42 8|#a56b3c p M46 40H56Q52 66 60 90H44Q50 64 46 40Z|#3f9560 p M50 40Q30 14 8 30Q28 26 50 40Q24 38 14 60Q30 42 50 40Q70 14 92 30Q72 26 50 40Q76 38 86 60Q70 42 50 40Q48 16 58 6Q62 22 50 40Z|#7a4a2c c 46 43 5|#7a4a2c c 57 44 5',
  mountain: '#ffd98a c 76 24 12|#6f8fb5 p M2 88L38 24L74 88Z|#fff p M38 24L50 46L43 42L37 49L31 42L26 45Z|#4a6a92 p M40 88L68 44L98 88Z|#fff p M68 44L77 57L70 55L65 60L60 56Z|#4f8f6b r 0 86 100 8 3',
  tent: '#ffd98a c 82 20 9|#e8674a p M50 18L94 86H6Z|#b9472e p M50 18L64 86H36Z|#ffd98a p M50 46L58 86H42Z|#4f8f6b r 0 85 100 7 3',
  paw: '#9a6a48 e 50 68 26 22|#9a6a48 e 18 46 10 14|#9a6a48 e 38 26 10 15|#9a6a48 e 62 26 10 15|#9a6a48 e 82 46 10 14',
  dog: '#d9a066 e 50 52 32 34|#8a5a3a e 18 44 11 25|#8a5a3a e 82 44 11 25|#fff1e0 e 50 66 18 16|#2b3040 c 38 46 4|#2b3040 c 62 46 4|#2b3040 e 50 58 7 5|#8a5a3a s 2.6 M50 62V69M50 69Q42 76 37 70M50 69Q58 76 63 70|#f28fa0 e 50 78 5 6',
  cat: '#7a8597 p M18 12L42 26H58L82 12L86 56Q84 90 50 90Q16 90 14 56Z|#f7b7c8 p M24 22L36 30L25 38ZM76 22L64 30L75 38Z|#ffd98a e 35 50 7 8|#ffd98a e 65 50 7 8|#2b3040 e 35 50 2.4 7|#2b3040 e 65 50 2.4 7|#f28fa0 p M45 62H55L50 68Z|#e9edf3 s 2 M30 66L10 62M30 72L12 76M70 66L90 62M70 72L88 76M50 68V73M50 73Q44 79 39 74M50 73Q56 79 61 74',
  bone: '#fff3e2 p M22 34A12 12 0 1 1 36 22L78 64A12 12 0 1 1 66 78A12 12 0 1 1 64 78L22 36Z',
  fish: '#f0903c e 44 50 34 22|#f0903c p M72 50L96 28V72Z|#fff p M44 28Q52 50 44 72H50Q60 50 50 28Z|#2b3040 c 24 44 4|#ffb870 p M40 28Q52 10 60 30Z',
  scissors: '#c7d0da p M30 6L58 62L50 68L24 14ZM70 6L42 62L50 68L76 14Z|#e0486b s 7 M34 66A13 13 0 1 1 33.9 66M66 66A13 13 0 1 1 65.9 66|#7a8597 c 50 54 3.5',
  lipstick: '#2b3040 r 30 60 40 34 4|#e8b13c r 34 42 32 20 2|#e0486b p M38 42V20Q40 8 62 6V42Z|#f59ab0 p M43 38V22Q44 15 50 13V38Z',
  polish: '#2b3040 r 38 6 24 40 5|#e0486b r 22 44 56 48 14|#f59ab0 r 30 54 7 26 3|#c7d0da r 36 40 28 7 2',
  flower: '#4f8f6b s 4 M50 54V96|#6fb08a e 34 82 15 6|#f29bb0 c 50 18 14|#f29bb0 c 70 32 14|#f29bb0 c 63 55 14|#f29bb0 c 37 55 14|#f29bb0 c 30 32 14|#ffd166 c 50 38 12',
  lotus: '#f7b7c8 p M50 20Q72 44 50 80Q28 44 50 20Z|#f29bb0 p M22 32Q50 44 50 80Q18 72 22 32ZM78 32Q50 44 50 80Q82 72 78 32Z|#e0768f p M4 52Q34 50 50 80Q14 90 4 52ZM96 52Q66 50 50 80Q86 90 96 52Z',
  dumbbell: '#7a8597 r 26 44 48 12 3|#2b3a67 r 14 24 14 52 5|#2b3a67 r 72 24 14 52 5|#4f66a8 r 4 34 11 32 4|#4f66a8 r 85 34 11 32 4',
  yoga: '#f0c3a0 c 50 18 11|#5a3a2c p M39 17Q40 4 50 5Q60 4 61 17Q50 10 39 17Z|#7b5bd0 p M38 34Q50 28 62 34L60 64H40Z|#f0c3a0 s 7 M40 38Q18 52 14 70M60 38Q82 52 86 70|#4f3a8c p M40 60H60Q96 76 90 86Q50 78 10 86Q4 76 40 60Z',
  ball: '#c7d0da c 50 50 44.5|#fff c 50 50 42|#2b3040 p M50 32L67 45L60 65H40L33 45ZM50 8L62 13L50 21L38 13ZM90 38L92 54L80 50L78 38ZM10 38L22 38L20 50L8 54ZM72 84L60 91L60 78L70 74ZM28 84L30 74L40 78L40 91Z|#2b3040 s 2.6 M50 32V21M67 45L78 40M60 65L68 75M40 65L32 75M33 45L22 40',
  trophy: '#d9992a s 6 M24 18H10Q8 42 30 46M76 18H90Q92 42 70 46|#f0b93c p M24 8H76V34Q74 60 50 62Q26 60 24 34Z|#d9992a r 45 60 10 18|#8a5a3a r 28 78 44 14 3|#fff p M50 20L54 30L64 30L56 37L59 47L50 41L41 47L44 37L36 30L46 30Z',
  tooth: '#fff p M28 10Q42 8 50 14Q58 8 72 10Q92 16 86 44Q82 58 78 76Q74 94 66 92Q60 90 58 72Q54 60 50 60Q46 60 42 72Q40 90 34 92Q26 94 22 76Q18 58 14 44Q8 16 28 10Z|#d5e8f5 p M24 20Q34 14 40 18Q26 24 26 44Q18 32 24 20Z',
  steth: '#3f5f8c s 6 M22 10V34Q22 56 40 56Q58 56 58 34V10M40 56V70Q42 90 62 88Q80 86 80 66V54|#7fc6b2 c 80 44 12|#fff c 80 44 5|#c7d0da c 22 9 5|#c7d0da c 58 9 5',
  plus: '#fff r 6 6 88 88 20|#e0486b r 40 22 20 56 4|#e0486b r 22 40 56 20 4',
  briefcase: '#5f3c25 s 6 M36 28V16H64V28|#a56b3c r 8 28 84 58 8|#8a5530 p M8 50H92V58Q50 70 8 58Z|#ffd166 r 43 52 14 16 3',
  horn: '#e8674a p M14 38H40L80 14V82L40 60H14Q6 60 6 49Q6 38 14 38Z|#c25f45 p M22 60H40L46 88H30Z|#ffd166 e 80 48 7 34|#7a8597 s 4 M92 32L98 28M94 48H100M92 64L98 68',
  laptop: '#2b3a67 r 14 16 72 50 5|#bfe0f5 r 19 21 62 40 2|#7a8597 p M4 70H96L90 82H10Z|#fff s 4 M34 42L44 50L62 32',
  phone: '#2b3040 r 26 4 48 92 9|#bfe0f5 r 30 14 40 68 2|#fff c 50 89 3|#e0486b p M50 60C36 50 34 44 34 40C34 34 38 32 42 32C46 32 48 34 50 38C52 34 54 32 58 32C62 32 66 34 66 40C66 44 64 50 50 60Z',
  chart: '#d7dfe8 r 8 88 84 5 2|#8fc4e8 r 14 60 16 28 3|#5a9bd8 r 36 44 16 44 3|#2f6db5 r 58 26 16 62 3|#e8674a s 5 M12 46L38 28L56 34L88 8|#e8674a p M92 4L90 20L76 8Z',
  church: '#ffd166 r 47 2 6 18 1|#ffd166 r 41 7 18 5 1|#6a86b8 p M50 16L68 40H32Z|#fff3e2 r 34 38 32 54|#6a86b8 p M34 58L8 72H34ZM66 58L92 72H66Z|#fff3e2 r 12 70 22 22|#fff3e2 r 66 70 22 22|#8a4a36 p M42 92V74A8 8 0 0 1 58 74V92Z|#8fc4e8 c 50 52 6',
  candle: '#ffd98a c 50 22 18|#f0903c p M50 6Q62 20 58 28Q54 35 50 35Q46 35 42 28Q38 20 50 6Z|#ffe9a8 p M50 18Q55 26 50 32Q45 26 50 18Z|#2b3040 r 49 34 2 8|#fff3e2 r 36 41 28 44 4|#e6d2b0 p M36 48Q40 60 44 50V41H36Z|#c98a4b r 26 84 48 8 4',
  note: '#7b5bd0 p M34 20L84 8V70A15 12 0 1 1 74 59V30L44 37V80A15 12 0 1 1 34 69Z',
  mic: '#7a8597 r 34 6 32 52 16|#c7d0da s 3 M38 22H62M38 32H62M38 42H62|#2b3a67 s 6 M22 40V46Q22 72 50 72Q78 72 78 46V40M50 72V88M32 91H68',
  camera: '#2b3a67 r 6 26 88 58 10|#2b3a67 p M34 28L40 14H60L66 28Z|#e9edf3 c 50 54 22|#5aaee0 c 50 54 15|#bfe0f5 c 45 48 5|#ffd166 r 74 34 12 7 2',
  car: '#e8674a p M12 50L24 26Q26 20 34 20H64Q71 20 75 26L88 50Q96 52 96 60V74H4V60Q4 52 12 50Z|#bfe0f5 p M22 48L31 30H47V48ZM53 48V30H65L76 48Z|#2b3040 c 25 74 12|#2b3040 c 75 74 12|#c7d0da c 25 74 5|#c7d0da c 75 74 5|#ffd98a r 88 56 8 7 2',
  truck: '#fff3e2 r 4 22 58 48 4|#e8674a p M62 36H80L96 54V70H62Z|#bfe0f5 p M68 42H78L88 54H68Z|#2b3a67 r 4 66 92 7 2|#2b3040 c 24 76 11|#2b3040 c 76 76 11|#c7d0da c 24 76 4.5|#c7d0da c 76 76 4.5',
  bottle: '#f7c9a0 p M42 6Q50 0 58 6V18H42Z|#7fb3e6 r 32 17 36 12 4|#fff p M34 30H66Q76 42 76 54V84Q76 94 66 94H34Q24 94 24 84V54Q24 42 34 30Z|#c9d6e6 s 2 M34 30H66Q76 42 76 54V84Q76 94 66 94H34Q24 94 24 84V54Q24 42 34 30Z|#ffe3a3 p M24 58H76V84Q76 94 66 94H34Q24 94 24 84Z|#c9a45c s 2.6 M62 48H72M62 60H72M62 72H72',
  rings: '#e8b13c s 6 M36 40A22 22 0 1 1 35.9 40M64 40A22 22 0 1 1 63.9 40|#8fd4ee p M54 14H74L82 24L64 42L46 24Z|#d6f1fb p M58 14L64 24L70 14ZM46 24H82L64 42Z',
  toast: '#e6eef5 p M20 12L46 6L46 40Q42 54 34 56L40 84L48 86L49 91L27 95L26 90L34 86L28 58Q18 54 16 40Z|#e6eef5 p M80 12L54 6L54 40Q58 54 66 56L60 84L52 86L51 91L73 95L74 90L66 86L72 58Q82 54 84 40Z|#ffd98a p M18 26L46 20V40Q42 54 34 55Q22 54 17 40ZM82 26L54 20V40Q58 54 66 55Q78 54 83 40Z',
  sun: '#ffb52e s 6 M50 4V15M50 85V96M4 50H15M85 50H96M17 17L25 25M75 75L83 83M83 17L75 25M25 75L17 83|#ffc93c c 50 50 26|#ffe08a c 42 42 8',
  cloud: '#fff c 30 58 19|#fff c 52 44 25|#fff c 74 58 18|#fff r 26 54 52 23 11',
  storm: '#8d9bb5 c 30 42 19|#8d9bb5 c 52 30 24|#8d9bb5 c 74 42 18|#8d9bb5 r 26 38 52 23 11|#ffc93c p M54 52L36 78H48L42 98L66 68H54L62 52Z|#5aaee0 s 4 M26 68L21 80M76 68L71 80',
  umbrella: '#e8674a p M6 50Q8 12 50 10Q92 12 94 50Q84 40 72 50Q61 40 50 50Q39 40 28 50Q16 40 6 50Z|#f5a48e p M50 10Q30 26 28 50Q39 40 50 50Q61 40 72 50Q70 26 50 10Z|#7a4a2c s 5 M50 50V84Q50 94 60 93Q68 92 67 82|#7a4a2c r 48 3 4 8 1',
  calendar: '#c7d0da r 8 14 84 80 10|#fff r 10 16 80 76 8|#e8674a p M18 16H82Q90 16 90 24V38H10V24Q10 16 18 16Z|#2b3a67 r 27 7 7 18 3|#2b3a67 r 66 7 7 18 3|#c7d0da r 21 48 13 11 2|#c7d0da r 43 48 13 11 2|#c7d0da r 65 48 13 11 2|#c7d0da r 21 68 13 11 2|#ffc93c r 43 66 14 14 3|#c7d0da r 65 68 13 11 2',
  clock: '#2b3a67 c 50 50 43|#fff c 50 50 35|#2b3a67 s 5 M50 28V51L65 60|#e8674a c 50 50 4|#c7d0da r 48 18 4 6 1|#c7d0da r 48 76 4 6 1|#c7d0da r 18 48 6 4 1|#c7d0da r 76 48 6 4 1',
  bag: '#7a4a2c s 5 M34 34V24Q34 8 50 8Q66 8 66 24V34|#e0768f p M16 32H84L90 86Q90 94 82 94H18Q10 94 10 86Z|#fff p M50 78C34 66 32 60 32 55C32 49 37 47 41 47C45 47 48 49 50 53C52 49 55 47 59 47C63 47 68 49 68 55C68 60 66 66 50 78Z',
  shirt: '#5a9bd8 p M32 10Q50 24 68 10L94 26L84 48L74 42V92H26V42L16 48L6 26Z|#3d79b5 p M32 10Q50 24 68 10L62 8Q50 16 38 8Z',
  dress: '#e0768f p M36 6L40 24Q50 32 60 24L64 6H70L68 40L88 92H12L32 40L30 6Z|#c2496f r 32 38 36 7 2',
  plant: '#4f8f6b p M50 60Q14 58 12 24Q44 24 50 60Z|#6fb08a p M50 60Q86 56 88 18Q54 22 50 60Z|#3f7f58 p M50 60Q34 34 50 4Q66 34 50 60Z|#d9775c p M26 58H74L68 94H32Z|#c25f45 r 22 56 56 11 3',
  bucket: '#8d96a8 s 4 M20 42Q50 -8 80 42|#5aaee0 p M14 42H86L76 92H24Z|#3d8fc4 r 10 38 80 10 5|#fff c 34 34 9|#fff c 50 28 11|#fff c 66 34 9|#d6effb c 47 25 3',
  spray: '#5aaee0 p M34 40H62Q76 52 76 66V88Q76 94 70 94H28Q22 94 22 88V66Q22 52 34 40Z|#e8674a p M32 14H68V26H78L74 34H60V40H36V28Q30 26 32 14Z|#fff r 30 62 38 20 4|#a9dcf8 c 88 18 3|#a9dcf8 c 94 28 3|#a9dcf8 c 86 30 2.4',
  bulb: '#ffd166 p M50 6Q82 8 82 38Q82 54 68 64V74H32V64Q18 54 18 38Q18 8 50 6Z|#fff1c4 p M34 26Q38 16 48 16Q38 24 36 38Z|#7a8597 r 34 76 32 6 2|#7a8597 r 36 84 28 5 2|#5d6779 r 42 90 16 5 2|#e0a93a s 3 M42 44L50 52L58 44M50 52V72',
  coin: '#d9992a c 50 50 42|#f7c84a c 50 50 35|#d9992a s 6 M62 34Q56 28 48 29Q38 31 38 39Q38 47 50 50Q62 53 62 61Q62 69 52 71Q42 72 37 65M50 21V79',
  piggy: '#f29bb0 e 50 54 34 26|#f29bb0 p M24 28L42 32L28 44Z|#e0768f r 28 74 11 16 3|#e0768f r 62 74 11 16 3|#e0768f e 16 56 8 11|#2b3040 c 30 48 3.4|#e0768f s 4 M84 48Q94 46 91 36|#d9992a c 56 16 10|#f7c84a c 56 16 7|#c25f78 r 46 29 20 4 2',
  rocket: '#f0903c p M40 72L50 98L60 72Z|#ffd166 p M44 72L50 88L56 72Z|#e8674a p M32 50L14 74L34 72ZM68 50L86 74L66 72Z|#fff p M50 4Q74 26 68 74H32Q26 26 50 4Z|#e8674a p M50 4Q62 14 66 28H34Q38 14 50 4Z|#2b3a67 c 50 44 10|#8fd4ee c 50 44 6',
  star: '#ffc93c p M50 4L63 36L98 38L71 60L80 94L50 75L20 94L29 60L2 38L37 36Z|#ffe08a p M50 16L58 40L50 62L30 76L36 57L18 43L42 41Z',
  bell: '#d9992a c 50 86 9|#f0b93c p M50 8Q78 12 78 46Q78 66 90 78H10Q22 66 22 46Q22 12 50 8Z|#ffe08a p M34 26Q30 36 30 52Q24 36 34 26Z|#d8432f p M50 14Q30 0 24 12Q28 24 50 14Q70 0 76 12Q72 24 50 14Z',
  hands: '#e0486b p M50 44C28 30 24 20 24 14C24 6 30 2 37 2C43 2 47 5 50 11C53 5 57 2 63 2C70 2 76 6 76 14C76 20 72 30 50 44Z|#d9a066 p M4 56Q12 46 20 56L34 70Q42 62 50 72V96H30Q8 84 4 56Z|#f0c3a0 p M96 56Q88 46 80 56L66 70Q58 62 50 72V96H70Q92 84 96 56Z',
  recycle: '#6fb08a c 50 50 44|#fff p M50 20Q74 22 76 46Q78 72 50 80Q54 62 46 50Q38 62 40 78Q22 68 24 48Q28 26 50 20Z',
  shield: '#2f6db5 p M50 6L88 18V48Q86 78 50 95Q14 78 12 48V18Z|#5a9bd8 p M50 6V95Q14 78 12 48V18Z|#fff p M28 50L38 40L47 50L68 28L78 38L47 70Z',
  popcorn: '#fff1c4 c 28 28 13|#fff1c4 c 46 18 14|#fff1c4 c 66 22 13|#ffe08a c 38 34 12|#ffe08a c 58 34 12|#fff1c4 c 76 34 10|#fff p M16 38H84L74 94H26Z|#d8432f p M16 38H30L36 94H26ZM43 38H57L55 94H45ZM70 38H84L74 94H64Z',
  bbq: '#8d96a8 s 3.5 M36 6Q30 14 36 22M50 4Q44 12 50 20M64 6Q58 14 64 22|#2b3040 p M10 40H90Q88 72 50 72Q12 72 10 40Z|#d8432f r 6 34 88 8 3|#7a8597 s 5 M32 70L22 96M68 70L78 96|#7a8597 s 3 M27 86H73',
  bread: '#c98438 p M8 48Q4 26 30 26H72Q96 26 92 48Q90 56 86 56V82H14V56Q10 56 8 48Z|#f3cf8e p M16 47Q14 34 32 34H70Q86 34 84 47Q82 52 78 52V74H22V52Q18 52 16 47Z|#d9a052 s 4 M36 44L42 62M50 42L56 60M64 44L68 58',
  tools: '#c98a4b p M20 92Q12 84 20 76L52 44L62 54L30 90Q24 96 20 92Z|#7a8597 p M50 32L66 16Q74 10 82 14L70 26L80 36L92 24Q96 34 88 42L72 56Z|#e8674a p M78 92Q88 90 86 80L58 54L50 62Z|#c7d0da p M50 62L58 54L24 16L12 10L18 24Z',
  mower: '#7a8597 s 5 M62 50L88 10M80 10H96|#d8432f p M10 52Q12 38 28 38H62Q74 40 76 60V72H8Z|#b9331f r 24 28 26 12 4|#2b3040 c 20 76 11|#2b3040 c 66 76 11|#c7d0da c 20 76 4|#c7d0da c 66 76 4|#4f9a5b p M0 94L4 84L8 94L12 84L16 94ZM80 94L84 82L88 94L92 82L96 94Z',
  boot: '#a56b3c p M30 8H66V54Q90 58 92 76V84H26Q30 50 30 8Z|#7a4a2c r 24 82 70 10 3|#ffd98a s 3 M44 24H64M44 34H64M44 44H64'
};

/* The page layouts behind Rodiversal's topic templates. Written in shares of the page, so every one can be made at any size. */
window.LAYS = ({ mkT, mkS, mkR, mkP, F }) => {
  const tx = (s, x, y, w, z, o) => mkT(s, { left: x, top: y, width: w, fontSize: z, ...o }), L = { originX: 'left', textAlign: 'left' }, R = { originX: 'right', textAlign: 'right' }, c = fill => ({ fill });
  const f = (fontFamily, fontWeight, lineHeight, wide) => ({ fontFamily, fontWeight, lineHeight, wide });
  // letter shapes, with how wide a letter is, so long words never leave the page
  const FN = { AN: f('Anton', 400, 1.03, .47), AB: f('Archivo Black', 400, 1.05, .7), PF: f('Playfair Display', 700, 1.08, .57), PO: f('Poppins', 800, 1.05, .68), BA: f('Baloo 2', 800, .98, .58), GV: f('Great Vibes', 400, 1.05, .46), PA: f('Pacifico', 400, 1.22, .55), AF: f('Abril Fatface', 400, 1.06, .57), LG: f('Luckiest Guy', 400, 1.04, .62), RI: f('Righteous', 400, 1.06, .6), BB: f('Bebas Neue', 400, 1, .43), PM: f('Permanent Marker', 400, 1.1, .64), MO: f('Montserrat', 900, 1.04, .76), OS: f('Oswald', 700, 1.1, .52), PS: f('Poppins', 600, 1.2, .62), IN: f('Inter', 500, 1.28, .57), IB: f('Inter', 700, 1.2, .6), JB: f('JetBrains Mono', 700, 1.2, .62) };
  const face = k => { const { wide, ...o } = FN[k]; return o; }, fitw = (s, w, z, k) => Math.min(z, w * .97 / (Math.max(...s.split(/\s+/).map(q => q.length)) * FN[k].wide));
  const T_ = (k, s, x, y, w, z, col, o = {}) => tx(s, x, y, w, fitw(s, w, z, k), { ...face(k), ...c(col), ...o });
  // colors: pick the first one that can be read on what is behind it
  const lum = h => { const n = parseInt(h.slice(1), 16), g = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * g(n >> 16) + .7152 * g(n >> 8 & 255) + .0722 * g(n & 255); }, con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const read = (bg, min, ...l) => l.find(k => con(bg, k) >= min) || (con(bg, '#ffffff') > con(bg, '#1c1a22') ? '#ffffff' : '#1c1a22'), on = (bg, ...l) => read(bg, 4.5, ...l), big = (bg, ...l) => read(bg, 3, ...l);
  const mid = p => { const q = p.getCenterPoint(); p.set({ originX: 'center', originY: 'center', left: q.x, top: q.y }); return p; }, pth = (d, fill, o) => mid(new F.Path(d, { fill, strokeWidth: 0, nm: 'Shape', ...o })), dot = (x, y, d, k, o) => mkS('circle', x, y, d, d, k, o), line = (x, y, w, h, k) => mkR(x, y, w, h, k, 0, { nm: 'Line' });
  // a drawing from pictures.js, as one piece that can be moved, resized or ungrouped
  const pic = (n, x, y, s, angle = 0) => {
    const l = window.PICS[n].split('|').map(q => { const [fill, t, ...a] = q.split(' '), n = a.map(Number), o = { fill, strokeWidth: 0, objectCaching: false }; return t === 'c' ? new F.Circle({ ...o, left: n[0] - n[2], top: n[1] - n[2], radius: n[2] }) : t === 'e' ? new F.Ellipse({ ...o, left: n[0] - n[2], top: n[1] - n[3], rx: n[2], ry: n[3] }) : t === 'r' ? new F.Rect({ ...o, left: n[0], top: n[1], width: n[2], height: n[3], rx: n[4] || 0, ry: n[4] || 0 }) : t === 's' ? new F.Path(a.slice(1).join(' '), { ...o, fill: '', stroke: fill, strokeWidth: n[0], strokeLineCap: 'round', strokeLineJoin: 'round' }) : new F.Path(a.join(' '), o); });
    const g = new F.Group(l, { objectCaching: false, nm: 'Drawing' }), q = g.getCenterPoint(), k = s / 100; g.set({ originX: 'center', originY: 'center', scaleX: k, scaleY: k, angle, left: x + (q.x - 50) * k, top: y + (q.y - 50) * k }); return g;
  };
  const env = (W, H, u, p) => { const s = H / W > 1.7, y0 = s ? H * .15 : 0, h = s ? H * .645 : H; return { W, H, u, h, Y: v => y0 + v * h, tall: s, bg: p[0], ink: p[1], ac: p[2], ac2: p[3], soft: p[4] }; };
  const btn = (e, g) => [e.ac, e.ac2, e.ink, '#ffffff'].find(k => con(g, k) >= 1.9) || '#1c1a22', pill = (bg, r = .9) => ({ box: { c: bg, p: .5, r } });
  // the words of a template: small line, headline, sentence, button
  const words = (e, t, q = {}) => {
    const { W, u } = e, g = q.on || e.bg, x = q.x ?? W / 2, w = q.w ?? W * .84, al = q.l ? L : {}, ft = q.f || t.f, l = [];
    for (const k of q.p || 'khsb') {
      if (k === 'k' && t.k) l.push(T_('IB', t.k.toUpperCase(), x, 0, w, (q.kz || 40) * u, on(g, e.ac, e.ac2, e.ink), { ...al, charSpacing: 60 }));
      if (k === 'h') l.push(T_(ft, q.up ? t.h.toUpperCase() : t.h, x, 0, w, (q.z || 112) * u, big(g, q.hc || e.ink, e.ink), al));
      if (k === 's' && t.s) l.push(T_('IN', t.s, x, 0, w * (q.l ? 1 : .94), (q.sz || 50) * u, on(g, e.ink), al));
      if (k === 'b' && t.b) { const b = btn(e, g), z = (q.bz || 48) * u; l.push(T_('PS', t.b, x + (q.l ? z * .5 : 0), 0, w * .86, z, on(b, e.bg, e.ink), { ...al, ...pill(b) })); }
    } return l;
  };
  const wave = (W, H, y, a, k) => pth(`M0 ${y}C${W * .22} ${y - a} ${W * .34} ${y - a} ${W * .52} ${y}S${W * .84} ${y + a} ${W} ${y - a * .2}V${H}H0Z`, k), rays = (x, y, r, k, n = 14) => pth(Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n, b = a + Math.PI / n; return `M${x} ${y}L${(x + r * Math.cos(a)).toFixed(0)} ${(y + r * Math.sin(a)).toFixed(0)}L${(x + r * Math.cos(b)).toFixed(0)} ${(y + r * Math.sin(b)).toFixed(0)}Z`; }).join(''), k, { nm: 'Rays' });
  const photoOr = (e, t, x, y, w, h, r) => mkP(x, y, w, h, r), stickerPic = (e, n, x, y, d, k = '#ffffff') => [dot(x, y, d, k), pic(n, x, y, d * .66)];
  const awning = (W, y, h, a, b, n = 8) => { const w = W / n; return Array.from({ length: n }, (_, i) => pth(`M${i * w} ${y}H${(i + 1) * w}V${y + h - w / 2}A${w / 2} ${w / 2} 0 0 1 ${i * w} ${y + h - w / 2}Z`, i % 2 ? b : a, { nm: 'Awning' })); };
  const checks = (W, y, s, n, rows, k) => pth(Array.from({ length: n * rows }, (_, i) => { const x = i % n, r = Math.floor(i / n); return (x + r) % 2 ? '' : `M${x * s} ${y + r * s}h${s}v${s}h${-s}Z`; }).join(''), k, { nm: 'Checks' });

  // ---------- social posts, stories, pins and posters ----------
  const LAY = {
    disc: (e, t) => { const { W, u, h, Y } = e, d = Math.min(W * .62, h * .46), l = words(e, t); return { o: [dot(W / 2, Y(.29), d, e.soft), pic(t.a[0], W / 2, Y(.29), d * .7), ...l], st: [[l, Y(.77), 22 * u, h * .4]] }; },
    wave: (e, t) => { const { W, H, u, h, Y } = e, y = Y(.7), s = Math.min(W * .46, h * .4), l = words(e, t); return { o: [wave(W, H, y, 70 * u, e.soft), wave(W, H, y + 130 * u, 60 * u, e.ac), pic(t.a[0], W * .5, y - s * .16, s), ...(t.a[1] ? [pic(t.a[1], W * .17, y + 40 * u, s * .42), pic(t.a[1], W * .84, y + 20 * u, s * .36)] : []), ...l], st: [[l, Y(.24), 20 * u, h * .4]] }; },
    corner: (e, t) => { const { W, H, u, h, Y } = e, s = Math.min(W * .74, h * .56), l = words(e, t, { l: 1, x: W * .08, w: W * .84, z: 128 }); return { o: [dot(W * .8, H * .86, s * 1.9, e.soft), pic(t.a[0], W * .7, Y(.77), s, -6), ...l], st: [[l, Y(.255), 24 * u, h * .4]] }; },
    frame: (e, t) => { const { W, H, u, h, Y } = e, k = big(e.bg, e.ac, e.ac2), l = words(e, t, { p: 'ksb', w: W * .72 }), a = [T_(t.f, t.h, W / 2, 0, W * .76, 136 * u, big(e.bg, e.ink))], v = [...l]; v.splice(t.k ? 1 : 0, 0, ...a); return { o: [mkR(W / 2, H / 2, W - 84 * u, H - 84 * u, 'transparent', 0, { stroke: k, strokeWidth: 5 * u, nm: 'Border' }), mkR(W / 2, H / 2, W - 118 * u, H - 118 * u, 'transparent', 0, { stroke: k, strokeWidth: 2 * u, nm: 'Border' }), pic(t.a[0], W / 2, Y(.2), 220 * u), ...v], st: [[v, Y(.62), 30 * u, h * .54]] }; },
    pattern: (e, t) => { const { W, H, u, h, Y } = e, n = 5, m = Math.max(5, Math.round(n * H / W)), o = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) if (i === 0 || i === n - 1 || j === 0 || j === m - 1) o.push(pic(t.a[(i + j) % t.a.length], W * (i + .5) / n, H * (j + .5) / m, 118 * u, (i * 37 + j * 23) % 40 - 20)); const l = words(e, t, { on: '#ffffff', w: W * .5, z: 104, sz: 45 }); return { o: [...o, mkR(W / 2, Y(.5), W * .61, Math.min(h * .62, H * .6), '#ffffff', 50 * u), ...l], st: [[l, Y(.5), 22 * u, h * .54]] }; },
    photo: (e, t) => { const { W, u, h, Y } = e, y = Y(.52), l = words(e, t); return { o: [mkP(W / 2, y / 2, W, y), pth(`M0 ${y - 60 * u}Q${W / 2} ${y + 70 * u} ${W} ${y - 60 * u}V${y + 40 * u}H0Z`, e.bg), ...stickerPic(e, t.a[0], W * .5, y - 6 * u, 200 * u, e.soft), ...l], st: [[l, Y(.805), 18 * u, h * .33]] }; },
    full: (e, t) => { const { W, H, u, h, Y } = e, dk = '#14121c', g = new F.Gradient({ type: 'linear', coords: { x1: 0, y1: 0, x2: 0, y2: H }, colorStops: [{ offset: 0, color: 'rgba(20,18,28,.05)' }, { offset: .22, color: 'rgba(20,18,28,.1)' }, { offset: .46, color: 'rgba(20,18,28,.62)' }, { offset: 1, color: 'rgba(20,18,28,.94)' }] }), l = words({ ...e, bg: dk, ink: '#ffffff' }, t, { on: dk, l: 1, x: W * .08, w: W * .84, z: 124 }); return { bg: dk, o: [mkP(W / 2, H / 2, W, H), mkR(W / 2, H / 2, W, H, g, 0, { nm: 'Dark fade' }), ...l], st: [[l, Y(.72), 24 * u, h * .46]] }; },
    arch: (e, t) => { const { W, u, h, Y } = e, w = W * .54, g = h * .54, l = words(e, t); return { o: [mkR(W / 2 + 30 * u, Y(.31) + 20 * u, w, g, e.soft, w / 2), mkP(W / 2, Y(.31), w, g, 1), pic(t.a[0], W * .17, Y(.47), 200 * u, -8), ...(t.a[1] ? [pic(t.a[1], W * .85, Y(.16), 160 * u, 8)] : []), ...l], st: [[l, Y(.8), 18 * u, h * .34]] }; },
    polar: (e, t) => { const { W, u, h, Y } = e, s = Math.min(W * .44, h * .38), k = (x, y, a) => [mkR(x, y, s * 1.12, s * 1.26, '#ffffff', 8 * u, { angle: a, nm: 'Photo paper' }), Object.assign(mkP(x + Math.sin(a * Math.PI / 180) * s * .05, y - s * .05, s, s), { angle: a })], l = words(e, t); return { o: [...k(W * .31, Y(.3), -6), ...k(W * .69, Y(.33), 5), pic(t.a[0], W * .5, Y(.52), 170 * u), ...l], st: [[l, Y(.81), 18 * u, h * .32]] }; },
    list: (e, t) => { const { W, u, h, Y } = e, hd = [T_(t.f, t.h, W * .08, 0, W * .62, 100 * u, big(e.bg, e.ink), L)], n = t.l.length, g = Math.min(.15, .56 / n); return { o: [pic(t.a[0], W * .82, Y(.15), Math.min(250 * u, h * .24)), ...hd, ...t.l.flatMap((s, i) => { const y = Y(.36 + i * g + g / 2 - .02); return [mkR(W / 2, y, W * .86, h * g * .82, e.soft, 34 * u), dot(W * .155, y, 74 * u, btn(e, e.soft)), mkS('check', W * .155, y, 42 * u, 36 * u, big(btn(e, e.soft), e.bg)), T_('PS', s, W * .225, y, W * .66, 42 * u, on(e.soft, e.ink), L)]; }), ...(t.b ? [T_('PS', t.b, W / 2, Y(.945), W * .8, 40 * u, on(btn(e, e.bg), e.bg, e.ink), pill(btn(e, e.bg)))] : [])], st: [[hd, Y(.165), 0, h * .28]] }; },
    offer: (e, t) => { const { W, u, h, Y } = e, d = Math.min(W * .74, h * .56), k = btn(e, e.bg), a = [T_('AN', t.n, W / 2, 0, d * .66, d * .34, big(k, e.bg, e.ink))], l = words(e, t); return { o: [mkS('burst', W / 2, Y(.31), d, d, k, { angle: 5 }), ...a, pic(t.a[0], W * .84, Y(.5), 210 * u, 8), ...l], st: [[a, Y(.31), 0, d * .52], [l, Y(.8), 18 * u, h * .34]] }; },
    ticket: (e, t) => { const { W, u, h, Y } = e, w = W * .84, g = h * .82, y = Y(.5), cut = Y(.66), p = '#ffffff', a = words(e, t, { on: p, p: 'kh', w: W * .68, z: 112 }), b = words(e, t, { on: p, p: 'sb', w: W * .68 }); return { o: [mkR(W / 2, y, w, g, p, 46 * u), pic(t.a[0], W / 2, Y(.235), Math.min(220 * u, h * .2)), ...a, ...Array.from({ length: 13 }, (_, i) => mkR(W * .15 + i * W * .0583, cut, W * .03, 6 * u, e.soft === '#ffffff' ? e.ac : e.soft, 3 * u, { nm: 'Dash' })), dot(W * .08, cut, 84 * u, e.bg), dot(W * .92, cut, 84 * u, e.bg), ...b], st: [[a, Y(.48), 14 * u, h * .28], [b, Y(.78), 24 * u, h * .19]] }; },
    date: (e, t) => { const { W, u, h, Y } = e, [m, d] = t.n.split(' '), s = Math.min(W * .4, h * .36), k = btn(e, e.bg), l = words(e, t); return { o: [mkR(W / 2, Y(.25), s, s, '#ffffff', 40 * u), mkR(W / 2, Y(.25) - s * .37, s, s * .26, k, 40 * u), T_('PO', m, W / 2, Y(.25) - s * .37, s * .8, s * .15, big(k, e.bg, e.ink)), T_('AB', d, W / 2, Y(.25) + s * .13, s * .9, s * .5, '#1c1a22'), pic(t.a[0], W * .16, Y(.31), 190 * u, -10), pic(t.a[1] || t.a[0], W * .85, Y(.2), 190 * u, 10), ...l], st: [[l, Y(.72), 24 * u, h * .46]] }; },
    note: (e, t) => { const { W, u, h, Y } = e, p = '#fffdf6', l = words(e, t, { on: p, w: W * .66 }); return { o: [mkR(W / 2 + 16 * u, Y(.5) + 20 * u, W * .8, h * .8, 'rgba(0,0,0,.16)', 14 * u, { nm: 'Shade' }), mkR(W / 2, Y(.5), W * .8, h * .8, p, 14 * u, { nm: 'Paper' }), mkR(W / 2, Y(.1), 260 * u, 66 * u, e.ac2, 0, { angle: -3, opacity: .85, nm: 'Tape' }), pic(t.a[0], W / 2, Y(.265), Math.min(230 * u, h * .2)), ...l], st: [[l, Y(.62), 24 * u, h * .48]] }; },
    type: (e, t) => { const { W, u, h, Y } = e, a = [T_('AN', t.h.toUpperCase(), W * .07, 0, W * .86, 250 * u, big(e.bg, e.ink), L)], b = words(e, t, { p: 'sb', l: 1, x: W * .07, w: W * .56 }); return { o: [...a, pic(t.a[0], W * .82, Y(.86), Math.min(290 * u, h * .25), 6), ...b], st: [[a, Y(.36), 0, h * .62], [b, Y(.86), 22 * u, h * .23]] }; },
    trio: (e, t) => { const { W, u, h, Y } = e, hd = words(e, t, { p: 'kh', z: 92 }), row = e.h / W > 1.1, o = t.a.slice(0, 3).flatMap((n, i) => { const x = row ? W * .2 : W * (.19 + i * .31), y = row ? Y(.4 + i * .19) : Y(.53), d = row ? h * .16 : W * .27; return [dot(x, y, d, e.soft), pic(n, x, y, d * .68), row ? T_('PS', t.l[i], W * .36, y, W * .56, 48 * u, on(e.bg, e.ink), L) : T_('PS', t.l[i], x, Y(.76), W * .29, 36 * u, on(e.bg, e.ink))]; }); return { o: [...hd, ...o, ...(t.b ? [T_('PS', t.b, W / 2, Y(.94), W * .8, 40 * u, on(btn(e, e.bg), e.bg, e.ink), pill(btn(e, e.bg)))] : [])], st: [[hd, Y(.17), 12 * u, h * .27]] }; },
    rays: (e, t) => { const { W, H, u, h, Y } = e, s = Math.min(W * .5, h * .42), l = words(e, t); return { o: [rays(W / 2, Y(.3), Math.hypot(W, H), e.soft, 12), pic(t.a[0], W / 2, Y(.3), s), mkR(W / 2, Y(.8), W * .88, h * .36, e.bg, 46 * u), ...l], st: [[l, Y(.8), 16 * u, h * .3]] }; },
    split: (e, t) => { const { W, H, u, h, Y } = e, y = Y(.47), k = btn(e, e.bg), l = words(e, t), s = Math.min(W * .5, h * .38); return { o: [mkR(W / 2, y / 2, W, y, k, 0), dot(W / 2, y, W * 1.05, k), dot(W * .5, Y(.27), s * 1.35, con(k, e.soft) > 1.25 ? e.soft : '#ffffff'), pic(t.a[0], W / 2, Y(.27), s), mkR(W / 2, (Y(.6) + H) / 2, W, H - Y(.6), e.bg, 0), ...l], st: [[l, Y(.8), 20 * u, h * .34]] }; },
    chat: (e, t) => { const { W, u, h, Y } = e, k = btn(e, e.bg), hd = words(e, t, { p: 'h', z: 92 }), q = (s, x, y, bg, w) => { const z = 46 * u, o = T_('PS', s, x, y, w, z, on(bg, e.bg, e.ink)); return o; }; return { o: [pic(t.a[0], W / 2, Y(.14), Math.min(200 * u, h * .17)), ...hd, mkR(W * .43, Y(.555), W * .72, h * .17, e.soft, 60 * u), mkS('tri', W * .13, Y(.645), 70 * u, 60 * u, e.soft, { angle: 180 }), q(t.l[0], W * .43, Y(.555), e.soft, W * .62), mkR(W * .57, Y(.785), W * .72, h * .2, k, 60 * u), mkS('tri', W * .87, Y(.89), 70 * u, 60 * u, k, { angle: 180 }), q(t.l[1], W * .57, Y(.785), k, W * .62)], st: [[hd, Y(.34), 0, h * .2]] }; },
    retro: (e, t) => { const { W, H, u, h, Y } = e, x = W * .92, y = H * (e.tall ? .93 : .97), s = Math.min(W * 1.2, H * .92), l = words(e, t, { l: 1, x: W * .08, w: W * .8, z: 130 }); return { o: [dot(x, y, s, e.soft), dot(x, y, s * .8, e.ac2), dot(x, y, s * .6, e.ac), dot(x, y, s * .4, e.bg), pic(t.a[0], x - s * .1, y - s * .1, s * .27), ...l], st: [[l, Y(.27), 24 * u, h * .44]] }; },
    checker: (e, t) => { const { W, H, u, h, Y } = e, n = 12, s = W / n, k = btn(e, e.bg), l = words(e, t); return { o: [checks(W, 0, s, n, 2, k), checks(W, H - s * 2, s, n, 2, k), pic(t.a[0], W / 2, Y(e.tall ? .22 : .35), Math.min(W * .34, h * .27)), ...l], st: [[l, Y(e.tall ? .66 : .67), 18 * u, h * .3]] }; },
    mag: (e, t) => { const { W, u, h, Y } = e, l = words(e, t, { p: 'khs', l: 1, x: W * .07, w: W * .86, z: 142 }); return { o: [...l, mkP(W * .61, Y(.72), W * .64, h * .46, .03), mkR(W * .17, Y(.72), W * .2, h * .46, btn(e, e.bg), 14 * u), pic(t.a[0], W * .17, Y(.72), W * .15), ], st: [[l, Y(.235), 20 * u, h * .4]] }; },
    card: (e, t) => { const { W, u, h, Y } = e, p = '#ffffff', b = con(e.bg, '#ffffff') < 1.35 ? e.ac : e.bg, l = words(e, t, { on: p, w: W * .7 }); return { bg: b, o: [dot(W * .04, Y(.05), 460 * u, e.ac2), dot(W * .98, Y(.95), 520 * u, e.ac2), mkR(W / 2, Y(.56), W * .84, h * .72, p, 60 * u), dot(W / 2, Y(.2), 300 * u, p), pic(t.a[0], W / 2, Y(.215), 230 * u), ...l], st: [[l, Y(.62), 24 * u, h * .5]] }; },
    seal: (e, t) => { const { W, u, h, Y } = e, d = Math.min(W * .88, h * .84), k = btn(e, e.bg), l = words({ ...e, bg: k }, t, { on: k, p: 'khs', w: d * .68, z: 116, sz: 44 }); return { o: [mkS('burst', W / 2, Y(.48), d, d, k), mkR(W / 2, Y(.48), d * .77, d * .77, 'transparent', d * .385, { stroke: big(k, e.bg, e.ink), strokeWidth: 5 * u, nm: 'Ring' }), pic(t.a[0], W / 2, Y(.48) - d * .23, d * .19), ...l, ...(t.b ? [T_('PS', t.b, W / 2, Y(.95), W * .8, 42 * u, on(e.bg, e.ink))] : [])], st: [[l, Y(.48) + d * .1, 12 * u, d * .4]] }; },
    board: (e, t) => { const { W, u, h, Y } = e, hd = words(e, t, { p: 'kh', z: 110 }), n = t.l.length, g = .5 / n; return { o: [pic(t.a[0], W * .15, Y(.14), 170 * u, -8), pic(t.a[1] || t.a[0], W * .85, Y(.14), 170 * u, 8), ...hd.map(o => o.set('width', W * .56)), ...t.l.flatMap((q, i) => { const [a, b] = q.split('='), y = Y(.36 + (i + .5) * g); return [T_('PS', a, W * .09, y, W * .56, 48 * u, on(e.bg, e.ink), L), T_('PO', b, W * .91, y, W * .24, 54 * u, on(e.bg, e.ac, e.ac2, e.ink), R), line(W / 2, y + h * g / 2, W * .82, 3 * u, e.soft)]; }), ...(t.b ? [T_('PS', t.b, W / 2, Y(.935), W * .8, 42 * u, on(btn(e, e.bg), e.bg, e.ink), pill(btn(e, e.bg)))] : [])], st: [[hd, Y(.17), 8 * u, h * .28]] }; },
    awn: (e, t) => { const { W, u, h, Y } = e, y = e.tall ? Y(-.08) : 0, k = btn(e, e.bg), l = words(e, t), d = Math.min(W * .42, h * .34); return { o: [...(y ? [mkR(W / 2, y / 2, W, y + 2, k)] : []), ...awning(W, y, h * .17, k, '#ffffff'), pic(t.a[0], W / 2, Y(.375), d), ...(t.a[1] ? [pic(t.a[1], W * .16, Y(.43), d * .55), pic(t.a[2] || t.a[1], W * .84, Y(.43), d * .55)] : []), ...l], st: [[l, Y(.77), 18 * u, h * .4]] }; },
    flags: (e, t) => { const { W, u, h, Y } = e, K = [e.ac, e.ac2, '#7fc6b2', '#8fb4f5'], n = 9, y0 = e.tall ? Y(-.04) : h * .03, l = words(e, t), at = i => y0 + Math.sin(i / n * Math.PI) * h * .09; return { o: [pth(`M0 ${y0}Q${W / 2} ${y0 + h * .18} ${W} ${y0}V${y0 + 5 * u}Q${W / 2} ${y0 + h * .18 + 5 * u} 0 ${y0 + 5 * u}Z`, e.ink, { nm: 'String' }), ...Array.from({ length: n }, (_, i) => mkS('tri', W * (i + .5) / n, at(i + .5) + 52 * u, W / n * .8, 100 * u, K[i % 4], { angle: 180, nm: 'Flag' })), pic(t.a[0], W * (t.a[1] ? .34 : .5), Y(.375), Math.min(W * .32, h * .27)), ...(t.a[1] ? [pic(t.a[1], W * .67, Y(.375), Math.min(W * .32, h * .27))] : []), ...l], st: [[l, Y(.76), 20 * u, h * .42]] }; },
    tiles: (e, t) => { const { W, u, h, Y } = e, g = 18 * u, y0 = e.tall ? Y(-.05) : g, w = (W - g * 3) / 2, q = (Y(.62) - y0 - g) / 2, k = btn(e, e.bg), l = words(e, t), P = (i, j) => [g + w / 2 + i * (w + g), y0 + q / 2 + j * (q + g)]; return { o: [mkP(...P(0, 0), w, q, .12), mkR(...P(1, 0), w, q, k, .06 * w), pic(t.a[0], ...P(1, 0), Math.min(w, q) * .66), mkR(...P(0, 1), w, q, e.soft, .06 * w), pic(t.a[1] || t.a[0], ...P(0, 1), Math.min(w, q) * .66), mkP(...P(1, 1), w, q, .12), ...l], st: [[l, Y(.83), 14 * u, h * .28]] }; },
    side: (e, t) => { const { W, H, u, h, Y } = e, k = btn(e, e.bg), l = words(e, t, { l: 1, x: W * .36, w: W * .58, z: 116 }), a = [0, 1, 2].map(i => t.a[i % t.a.length]); return { o: [mkR(W * .15, H / 2, W * .3, H, k), ...a.flatMap((n, i) => [dot(W * .15, Y(.2 + i * .3), W * .22, con(k, '#ffffff') < 1.2 ? e.soft : '#ffffff'), pic(n, W * .15, Y(.2 + i * .3), W * .145)]), ...l], st: [[l, Y(.5), 34 * u, h * .84]] }; },
    speech: (e, t) => { const { W, u, h, Y } = e, k = '#ffffff', b = con(e.bg, k) < 1.3 ? e.ac : e.bg, l = words(e, t, { on: k, p: 'hs', w: W * .7, z: 92, sz: 46 }); return { bg: b, o: [mkS('bubble', W / 2, Y(.4), W * .88, h * .72, k), ...[-2, -1, 0, 1, 2].map(i => mkS('star', W / 2 + i * 88 * u, Y(.15), 70 * u, 70 * u, '#e0a11b')), ...l, pic(t.a[0], W * .8, Y(.87), Math.min(230 * u, h * .2)), ...(t.b ? [T_('PS', t.b, W * .42, Y(.9), W * .5, 44 * u, on(b, e.ink, '#ffffff'))] : [])], st: [[l, Y(.41), 26 * u, h * .4]] }; },
    // ---------- flyers and posters only ----------
    fly: (e, t) => { const { W, H, u } = e, k = btn(e, e.bg), a = [T_(t.f, t.h, W / 2, 0, W * .88, 112 * u, big(k, e.bg, e.ink))], n = t.l.length; return { o: [mkP(W / 2, H * .17, W, H * .34), mkR(W / 2, H * .4, W, H * .15, k), ...a, ...t.l.flatMap((s, i) => { const y = H * (.535 + i * .3 / n + .02); return [dot(W * .15, y, 78 * u, e.soft), mkS('check', W * .15, y, 42 * u, 36 * u, big(e.soft, e.ac, e.ink)), T_('PS', s, W * .22, y, W * .5, 42 * u, on(e.bg, e.ink), L)]; }), pic(t.a[0], W * .85, H * .66, 235 * u), mkR(W / 2, H * .925, W, H * .15, e.ink), T_('PO', t.b, W / 2, H * .905, W * .88, 74 * u, on(e.ink, e.bg, e.ac2)), T_('IN', 'yourwebsite.com', W / 2, H * .963, W * .8, 36 * u, on(e.ink, e.ac2, e.bg))], st: [[a, H * .4, 0, H * .125]] }; },
    bill: (e, t) => { const { W, H, u } = e, a = words(e, t, { p: 'kh', z: 170, up: t.f === 'AN' || t.f === 'BB' }), b = words(e, t, { p: 'sb', z: 90, sz: 52, bz: 54 }), k = btn(e, e.bg); return { o: [wave(W, H, H * .66, 90 * u, e.soft), wave(W, H, H * .76, 70 * u, k), dot(W / 2, H * .56, W * .56, '#ffffff'), pic(t.a[0], W / 2, H * .56, W * .4), pic(t.a[1] || t.a[0], W * .14, H * .62, W * .17, -8), pic(t.a[2] || t.a[1] || t.a[0], W * .86, H * .62, W * .17, 8), ...a, mkR(W / 2, H * .885, W * .86, H * .17, e.bg, 50 * u), ...b], st: [[a, H * .19, 14 * u, H * .29], [b, H * .885, 22 * u, H * .145]] }; },
    // ---------- wide pages: thumbnails, covers, banners, signs, slides, postcards ----------
    lart: (e, t) => { const { W, H, u } = e, d = Math.min(H * .86, W * .36), l = words(e, t, { l: 1, x: W * .06, w: W * .54, z: 200, sz: 66, bz: 60, kz: 48 }); return { o: [dot(W * .79, H / 2, d * 1.12, e.soft), pic(t.a[0], W * .79, H / 2, d * .76), ...l], st: [[l, H / 2, 24 * u, H * .8]] }; },
    lphoto: (e, t) => { const { W, H, u } = e, l = words(e, t, { l: 1, x: W * .05, w: W * .46, z: 190, sz: 62, bz: 58, kz: 48 }), x = W * .76; return { o: [mkP(x, H / 2, W * .48, H), pth(`M${W * .52} 0Q${W * .6} ${H / 2} ${W * .52} ${H}H${W * .46}V0Z`, e.bg), ...stickerPic(e, t.a[0], W * .56, H * .8, H * .27, e.soft), ...l], st: [[l, H / 2, 24 * u, H * .8]] }; },
    lcenter: (e, t) => { const { W, H, u } = e, s = H * .36, A = i => t.a[i % t.a.length], l = words(e, t, { w: W * .54, z: 180, sz: 62, bz: 58, kz: 48 }); return { o: [dot(0, H, H * 1.1, e.soft), dot(W, 0, H * 1.1, e.soft), pic(A(0), W * .11, H * .72, s, -8), pic(A(1), W * .89, H * .28, s, 8), pic(A(2), W * .12, H * .24, s * .6, 10), pic(A(3), W * .88, H * .77, s * .6, -10), ...l], st: [[l, H / 2, 22 * u, H * .82]] }; },
    lbig: (e, t) => { const { W, H, u } = e, k = btn(e, e.bg), a = [T_('AN', t.h.toUpperCase(), W * .05, 0, W * .62, 330 * u, big(e.bg, e.ink), L)]; return { o: [pth(`M${W * .7} 0H${W}V${H}H${W * .62}Z`, k), pic(t.a[0], W * .835, H / 2, Math.min(H * .66, W * .27), 6), ...a, ...(t.s ? [T_('PS', t.s, W * .05, H * .87, W * .55, 56 * u, on(e.bg, e.ac2, e.ink), L)] : [])], st: [[a, H * (t.s ? .42 : .5), 0, H * (t.s ? .7 : .86)]] }; },
    lsplit: (e, t) => { const { W, H, u } = e, k = btn(e, e.bg), l = words(e, t, { l: 1, x: W * .46, w: W * .48, z: 180, sz: 62, bz: 58, kz: 48 }); return { o: [mkR(W * .2, H / 2, W * .4, H, k), pic(t.a[0], W * .2, H / 2, Math.min(H * .7, W * .3)), ...l], st: [[l, H / 2, 24 * u, H * .82]] }; },
    lrays: (e, t) => { const { W, H, u } = e, l = words(e, t, { l: 1, x: W * .4, w: W * .54, z: 200, sz: 66, bz: 60, kz: 48 }), s = Math.min(H * .66, W * .28); return { o: [rays(W * .2, H / 2, W * 1.1, e.soft, 16), dot(W * .2, H / 2, s * 1.35, '#ffffff'), pic(t.a[0], W * .2, H / 2, s), ...l], st: [[l, H / 2, 24 * u, H * .8]] }; },
    lawn: (e, t) => { const { W, H, u } = e, k = btn(e, e.bg), n = Math.max(12, Math.round(W / H * 5)), s = H * .4, l = words(e, t, { w: W * .5, z: 160, sz: 58, bz: 56, kz: 46 }); return { o: [...awning(W, 0, H * .2, k, '#ffffff', n % 2 ? n : n + 1), pic(t.a[0], W * .12, H * .62, s), pic(t.a[1] || t.a[0], W * .88, H * .62, s), ...l], st: [[l, H * .61, 18 * u, H * .66]] }; },
    ltube: (e, t) => { const { W, H, u } = e, l = words(e, t, { p: 'hs', w: W * .52, z: 132, sz: 50 }), A = i => t.a[i % t.a.length]; return { o: [wave(W, H, H * .8, 90 * u, e.soft), dot(W * .08, H * .12, 420 * u, e.soft), ...[[.09, .3, 300, -8], [.91, .32, 300, 8], [.19, .78, 210, 6], [.81, .78, 210, -6], [.3, .15, 150, 8], [.7, .15, 150, -8]].map(([x, y, s, a], i) => pic(A(i), W * x, H * y, s * u, a)), ...l], st: [[l, H / 2, 10 * u, H * .27]] }; }
  };
  return { LAY, env, words, pic, T_, tx, L, R, c, FN, face, on, big, btn, pill, pth, dot, line, wave, rays, awning, checks, mkP, mkR, mkS, F };
};

/* Rodiversal's business papers: invoices, letterheads, resumes, slides, logos, planners, labels, cards and more. Made for this app. */
window.PAPERS = (K, P) => {
  const { pic, T_, L, R, on, big, pth, dot, line, wave, rays, awning, checks, mkP, mkR, mkS, words, env } = K, O = {}, add = (id, name, uses, top, fn) => { O['p-' + id] = [name, uses, top, fn]; };
  const IN = (s, x, y, w, z, k, o) => T_('IN', s, x, y, w, z, k, o), IB = (s, x, y, w, z, k, o) => T_('IB', s, x, y, w, z, k, o), box = (x, y, w, h, k, s, r = 0) => mkR(x, y, w, h, 'transparent', r, { stroke: k, strokeWidth: s, nm: 'Border' }), pill = (bg, r = .9) => ({ box: { c: bg, p: .5, r } });

  // ---------- invoices and estimates ----------
  const bill = (id, name, ttl, k, soft, ink, style, art) => add(id, name, 'invo', 'paper', (W, H, u) => {
    const m = W * .08, o = [], top = style === 1 ? H * .3 : H * .31;
    if (style === 1) o.push(mkR(W / 2, H * .085, W, H * .17, k), pic(art, m + 65 * u, H * .085, 120 * u), T_('PO', 'Your Business', m + 150 * u, H * .072, W * .44, 46 * u, on(k, '#ffffff'), L), IN('12 Main Street, Your Town, 555-0100', m + 150 * u, H * .108, W * .46, 21 * u, on(k, '#ffffff'), L), T_('PO', ttl, W - m, H * .085, W * .34, 66 * u, on(k, '#ffffff'), R));
    if (style === 2) o.push(pic(art, m + 55 * u, H * .08, 110 * u), T_('PF', 'Your Business', m + 130 * u, H * .073, W * .5, 48 * u, ink, L), IN('12 Main Street, Your Town, 555-0100', m + 130 * u, H * .108, W * .5, 21 * u, ink, L), T_('PF', ttl, m, H * .185, W * .5, 84 * u, k, L), line(W / 2, H * .142, W - m * 2, 3 * u, k));
    if (style === 3) o.push(mkR(W * .02, H / 2, W * .04, H, k), T_('AB', ttl.toUpperCase(), m, H * .085, W * .55, 82 * u, k, L), T_('PO', 'Your Business', W - m, H * .07, W * .36, 36 * u, ink, R), IN('12 Main Street, Your Town\n555-0100', W - m, H * .108, W * .36, 21 * u, ink, R));
    const yb = style === 2 ? H * .185 : H * .215;
    if (style === 2) o.push(IN('Number 0001\nDate: June 1\nPlease pay by: June 15', W - m, yb, W * .36, 23 * u, ink, R), IN('For: Customer name, 24 Maple Street, Your Town', m, H * .25, W * .8, 24 * u, ink, L));
    else o.push(IB('For', m, yb - 32 * u, W * .3, 22 * u, k, L), IN('Customer name\n24 Maple Street\nYour Town', m, yb + 28 * u, W * .42, 24 * u, ink, L), IN(ttl + ' 0001\nDate: June 1\nPlease pay by: June 15', W - m, yb + 10 * u, W * .4, 24 * u, ink, R));
    o.push(mkR(W / 2, top, W - m * 2, 58 * u, k, style === 3 ? 0 : 12 * u), IB('What we did', m + 24 * u, top, W * .4, 23 * u, on(k, '#ffffff'), L), IB('How many', W * .62, top, W * .16, 23 * u, on(k, '#ffffff')), IB('Price', W * .76, top, W * .12, 23 * u, on(k, '#ffffff')), IB('Total', W - m - 24 * u, top, W * .13, 23 * u, on(k, '#ffffff'), R));
    [['First job or item', '1', '$200', '$200'], ['Second job or item', '2', '$75', '$150'], ['Third job or item', '1', '$120', '$120'], ['Parts', '1', '$80', '$80'], ['', '', '', ''], ['', '', '', '']].forEach((r, i) => { const y = top + (72 + i * 66) * u; if (i % 2) o.push(mkR(W / 2, y, W - m * 2, 66 * u, soft)); if (r[0]) o.push(IN(r[0], m + 24 * u, y, W * .42, 25 * u, ink, L), IN(r[1], W * .62, y, W * .12, 25 * u, ink), IN(r[2], W * .76, y, W * .13, 25 * u, ink), IN(r[3], W - m - 24 * u, y, W * .13, 25 * u, ink, R)); });
    const y = top + 510 * u; o.push(line(W / 2, y - 24 * u, W - m * 2, 3 * u, k), IN('Before tax\nTax', W * .68, y + 24 * u, W * .22, 25 * u, ink, R), IN('$550\n$44', W - m - 24 * u, y + 24 * u, W * .2, 25 * u, ink, R), mkR(W * .75, y + 116 * u, W * .34, 78 * u, k, style === 3 ? 0 : 16 * u), T_('PO', 'Total  $594', W * .75, y + 116 * u, W * .31, 38 * u, on(k, '#ffffff')), IB('How to pay', m, y + 14 * u, W * .4, 24 * u, k, L), IN('Cash, card or check.\nMake checks out to Your Business.', m, y + 70 * u, W * .44, 23 * u, ink, L), T_('PA', 'Thank you!', W / 2, H * .9, W * .6, 56 * u, k), IN('yourwebsite.com   555-0100', W / 2, H * .95, W * .7, 22 * u, ink)); return { bg: '#ffffff', o };
  });
  bill('inv1', 'Clean invoice', 'Invoice', '#1f4d7a', '#eaf2f9', '#22303f', 1, 'house'); bill('inv2', 'Classic invoice', 'Invoice', '#8a5a2c', '#f8f1e6', '#2f2a24', 2, 'sprig'); bill('inv3', 'Bold invoice', 'Invoice', '#c23a2a', '#fbecea', '#1d2433', 3, 'tools'); bill('est1', 'Job estimate', 'Estimate', '#1f6b52', '#e6f3ec', '#20352c', 1, 'hammer'); bill('est2', 'Simple quote', 'Quote', '#5b3fb0', '#f0ecfb', '#2a2145', 3, 'pencil'); bill('rec1', 'Receipt', 'Receipt', '#0f5b66', '#e5f1f2', '#1d3135', 2, 'coin');

  // ---------- letterheads ----------
  const body = (x, y, w, u, ink) => [IN('June 1, 2027', x, y, w, 23 * u, ink, L), IN('Dear customer,\n\nWrite your letter here. Keep each part short and leave a line between them, so it is easy to read.\n\nSay what happens next, and when. Then tell people how to reach you if they have a question.\n\nThank you,\n\n\nYour Name\nYour Business', x, y + 330 * u, w, 25 * u, ink, { ...L, lineHeight: 1.45 })];
  add('let1', 'Letterhead with a band', 'letter', 'paper', (W, H, u) => ({ bg: '#ffffff', o: [mkR(W / 2, H * .055, W, H * .11, '#22386f'), pic('house', W * .13, H * .055, 105 * u), T_('PO', 'Your Business', W * .2, H * .055, W * .4, 42 * u, '#ffffff', L), IN('555-0100\nyourwebsite.com', W * .92, H * .055, W * .3, 23 * u, '#ffffff', R), ...body(W * .1, H * .19, W * .8, u, '#26304a'), mkR(W / 2, H * .985, W, H * .03, '#ffc845')] }));
  add('let2', 'Soft corner letterhead', 'letter', 'paper', (W, H, u) => ({ bg: '#fffdfa', o: [dot(W * .97, H * .01, 620 * u, '#f8cdb8'), dot(W * .8, 0, 260 * u, '#f3cf8e'), dot(0, H, 420 * u, '#bfe3d3'), T_('PF', 'Your Business', W * .1, H * .075, W * .54, 58 * u, '#6b2c17', L), IN('12 Main Street, Your Town', W * .1, H * .115, W * .5, 23 * u, '#6b4a3c', L), ...body(W * .1, H * .22, W * .8, u, '#3b2c26'), IN('555-0100   you@yourwebsite.com   yourwebsite.com', W * .58, H * .955, W * .76, 22 * u, '#6b2c17')] }));
  add('let3', 'Side line letterhead', 'letter', 'paper', (W, H, u) => ({ bg: '#ffffff', o: [mkR(W * .13, H / 2, W * .26, H, '#e6efe9'), pic('sprig', W * .13, H * .1, 170 * u), T_('PF', 'Your Business', W * .13, H * .19, W * .22, 34 * u, '#1f4a38'), IN('12 Main Street\nYour Town\n\n555-0100\n\nyour\nwebsite.com', W * .13, H * .33, W * .22, 22 * u, '#1f4a38'), ...body(W * .33, H * .1, W * .59, u, '#22302a')] }));

  // ---------- resumes ----------
  const jobs = (x, y, w, u, ink, k) => [['Job title, Company', '2022 to now', 'Write what you did and what got better because of it. Use one or two short lines.'], ['Job title, Company', '2018 to 2022', 'Name one result with a number, like 40 roofs a year or 200 happy customers.'], ['Job title, Company', '2015 to 2018', 'Keep the oldest job short. One good line about what you learned there is enough.']].flatMap(([a, b, d], i) => { const q = y + i * 200 * u; return [IB(a, x, q, w, 27 * u, ink, L), IB(b, x, q + 38 * u, w, 21 * u, k, L), IN(d, x, q + 100 * u, w, 22 * u, ink, L)]; });
  add('cv1', 'Resume with a side', 'cv', 'paper', (W, H, u) => { const x = W * .42, w = W * .51; return { bg: '#ffffff', o: [mkR(W * .18, H / 2, W * .36, H, '#22386f'), mkP(W * .18, H * .13, 240 * u, 240 * u, 1), ...[['Contact', '555-0100\nyou@yourwebsite.com\nYour Town', .285], ['Good at', 'Talking to people\nPlanning\nFixing things\nSpreadsheets', .455], ['Languages', 'English\nSpanish', .62], ['School', 'Course name\nSchool name, 2015', .755]].flatMap(([a, b, y]) => [IB(a, W * .045, H * y - 52 * u, W * .27, 27 * u, '#ffc845', L), IN(b, W * .045, H * y + 36 * u, W * .285, 21 * u, '#ffffff', { ...L, lineHeight: 1.45 })]), T_('PO', 'Your Name', x, H * .085, w, 82 * u, '#22386f', L), T_('PS', 'The job you want', x, H * .14, w, 34 * u, '#5a6a92', L), IB('About me', x, H * .205, w, 30 * u, '#22386f', L), IN('Two or three lines about who you are, what you do well, and what you are looking for next.', x, H * .25, w, 22 * u, '#2a3042', L), IB('Work', x, H * .33, w, 30 * u, '#22386f', L), ...jobs(x, H * .37, w, u, '#2a3042', '#5a6a92'), IB('Why me', x, H * .86, w, 30 * u, '#22386f', L), IN('One honest line that makes people want to call you.', x, H * .895, w, 22 * u, '#2a3042', L)] }; });
  add('cv2', 'Simple resume', 'cv', 'paper', (W, H, u) => ({ bg: '#ffffff', o: [T_('PF', 'Your Name', W / 2, H * .07, W * .84, 92 * u, '#2f2a24'), IN('The job you want   555-0100   you@yourwebsite.com', W / 2, H * .125, W * .84, 23 * u, '#7a4f22'), line(W / 2, H * .155, W * .84, 3 * u, '#c9a46b'), ...[['About', .2], ['Work', .305], ['School', .76], ['Good at', .87]].map(([s, y]) => T_('PF', s, W * .08, H * y, W * .2, 34 * u, '#7a4f22', L)), IN('Two or three lines about who you are, what you do well, and what you are looking for next.', W * .3, H * .21, W * .62, 23 * u, '#2f2a24', L), ...jobs(W * .3, H * .305, W * .62, u, '#2f2a24', '#7a4f22'), IB('Course name, School name', W * .3, H * .76, W * .62, 26 * u, '#2f2a24', L), IN('2011 to 2015', W * .3, H * .79, W * .62, 22 * u, '#7a4f22', L), IN('Talking to people, planning, fixing things, spreadsheets', W * .3, H * .875, W * .62, 23 * u, '#2f2a24', L)] }));
  add('cv3', 'Friendly resume', 'cv', 'paper', (W, H, u) => ({ bg: '#fff9f3', o: [mkR(W / 2, H * .1, W, H * .2, '#ffd9c4'), dot(W * .95, H * .02, 330 * u, '#f6a888'), mkP(W * .16, H * .11, 230 * u, 230 * u, 1), T_('BA', 'Hi, I am Your Name', W * .31, H * .085, W * .58, 68 * u, '#5b2412', L), T_('PS', 'The job you want', W * .31, H * .14, W * .56, 30 * u, '#8a4227', L), ...jobs(W * .08, H * .27, W * .5, u, '#3b2c26', '#a8492b'), ...[['Say hello', '555-0100\nyou@yourwebsite.com', .265], ['Good at', 'Talking to people\nPlanning\nFixing things', .415], ['School', 'Course name\nSchool name, 2015', .565]].flatMap(([a, b, y], i) => [mkR(W * .79, H * y + 62 * u, W * .3, H * .13, ['#ffe9b8', '#cfeadd', '#e2daf8'][i], 30 * u), IB(a, W * .665, H * y + 2 * u, W * .26, 26 * u, '#3b2c26', L), IN(b, W * .665, H * y + 80 * u, W * .265, 21 * u, '#3b2c26', L)]), IB('About me', W * .08, H * .76, W * .8, 28 * u, '#a8492b', L), IN('Two or three lines about who you are, what you do well, and what you are looking for next.', W * .08, H * .805, W * .84, 24 * u, '#3b2c26', L)] }));

  // ---------- presentation slides ----------
  const sl = (id, name, fn) => add('sl' + id, name, 'slide', 'paper', fn);
  sl(1, 'Slide: title', (W, H, u) => { const l = [T_('PO', 'The title of your talk', W * .07, 0, W * .56, 128 * u, '#ffffff', L), IN('Your Name, June 1', W * .07, 0, W * .5, 42 * u, '#cfd9f2', L)]; return { bg: '#1b2a4e', o: [dot(W * .9, H * .35, 900 * u, '#2b3f70'), dot(W * .78, H * .86, 420 * u, '#ff8a66'), dot(W * .95, H * .78, 260 * u, '#ffc845'), pic('chart', W * .84, H * .36, 420 * u), ...l], st: [[l, H / 2, 34 * u, H * .74]] }; });
  sl(2, 'Slide: main points', (W, H, u) => ({ bg: '#ffffff', o: [mkR(W * .02, H / 2, W * .04, H, '#1f7a5c'), T_('PO', 'What we will cover', W * .09, H * .15, W * .8, 82 * u, '#153f33', L), ...['The first point goes here', 'The second point goes here', 'The third point goes here', 'The last point goes here'].flatMap((s, i) => { const y = H * (.35 + i * .155); return [dot(W * .115, y, 84 * u, '#1f7a5c'), T_('PO', String(i + 1), W * .115, y, 90 * u, 44 * u, '#ffffff'), T_('PS', s, W * .165, y, W * .75, 48 * u, '#23302b', L)]; })] }));
  sl(3, 'Slide: new part', (W, H, u) => { const l = [T_('IB', 'PART 2', W / 2, 0, W * .6, 38 * u, '#5b2412'), T_('PF', 'Now for the good news', W / 2, 0, W * .74, 130 * u, '#4e2013')]; return { bg: '#ffd9c4', o: [dot(0, H, 800 * u, '#ffc3a3'), dot(W, 0, 800 * u, '#ffc3a3'), pic('star', W * .1, H * .82, 200 * u, -10), pic('star', W * .9, H * .2, 160 * u, 10), ...l], st: [[l, H / 2, 24 * u, H * .7]] }; });
  sl(4, 'Slide: words and photo', (W, H, u) => { const l = [T_('PO', 'One clear idea', W * .06, 0, W * .42, 92 * u, '#1d2433', L), IN('Explain it here in two or three short lines. The photo does the rest of the work.', W * .06, 0, W * .4, 40 * u, '#475069', L)]; return { bg: '#ffffff', o: [mkP(W * .76, H / 2, W * .48, H), mkR(W * .515, H / 2, 14 * u, H * .5, '#ffb02e', 7 * u), ...l], st: [[l, H / 2, 34 * u, H * .76]] }; });
  sl(5, 'Slide: big number', (W, H, u) => { const l = [T_('AB', '86%', W * .3, 0, W * .5, 330 * u, '#2a2140')]; return { bg: '#ffd24a', o: [dot(W * .3, H * .5, 860 * u, '#ffe28f'), ...l, T_('PO', 'of our customers call us again', W * .57, H * .42, W * .38, 72 * u, '#2a2140', L), IN('Say where the number comes from', W * .57, H * .72, W * .36, 34 * u, '#2a2140', L)], st: [[l, H / 2, 0, H * .7]] }; });
  sl(6, 'Slide: bar chart', (W, H, u) => ({ bg: '#fbf9ff', o: [T_('PO', 'Calls went up every month', W * .06, H * .13, W * .86, 72 * u, '#33215e', L), line(W / 2, H * .845, W * .86, 5 * u, '#b9a8e0'), ...[[.24, 'Jan', '120'], [.32, 'Feb', '160'], [.4, 'Mar', '200'], [.47, 'Apr', '235'], [.55, 'May', '275']].flatMap(([h, m, n], i) => { const x = W * (.16 + i * .17); return [mkR(x, H * (.845 - h / 2), W * .1, H * h, i === 4 ? '#e8674a' : '#8a6fd8', 18 * u, { nm: 'Bar' }), T_('PO', n, x, H * (.845 - h) - 42 * u, W * .14, 42 * u, '#33215e'), T_('PS', m, x, H * .905, W * .14, 36 * u, '#33215e')]; })] }));
  sl(7, 'Slide: this or that', (W, H, u) => ({ bg: '#f4f6fb', o: [T_('PO', 'Two ways to do it', W / 2, H * .13, W * .86, 78 * u, '#1d2433'), ...[['Option one', .27, '#dcedfb', '#173a5e'], ['Option two', .73, '#dff2e7', '#153f33']].flatMap(([s, x, k, i]) => [mkR(W * x, H * .59, W * .42, H * .66, k, 50 * u), T_('PO', s, W * x, H * .37, W * .36, 58 * u, i), ...['What is good about it', 'What it costs', 'How long it takes'].map((q, j) => T_('PS', q, W * x, H * (.53 + j * .13), W * .36, 40 * u, i))])] }));
  sl(8, 'Slide: steps in time', (W, H, u) => ({ bg: '#0f5b66', o: [T_('PO', 'What happens when', W * .06, H * .15, W * .86, 80 * u, '#ffffff', L), mkR(W / 2, H * .5, W * .8, 10 * u, '#ffd06b', 5 * u, { nm: 'Line' }), ...[['Week 1', 'We plan it together'], ['Week 2', 'We get what we need'], ['Week 3', 'We do the work'], ['Week 4', 'You check it']].flatMap(([a, b], i) => { const x = W * (.14 + i * .24); return [dot(x, H * .5, 90 * u, '#ffd06b'), T_('PO', String(i + 1), x, H * .5, 90 * u, 44 * u, '#0f3a41'), T_('PO', a, x, H * .38, W * .2, 46 * u, '#ffffff'), IN(b, x, H * .66, W * .19, 36 * u, '#ffffff')]; })] }));
  sl(9, 'Slide: quote', (W, H, u) => { const l = [T_('PF', 'Put one line here that people will remember.', W / 2, 0, W * .72, 96 * u, '#fdf6e3'), T_('IB', 'Who said it', W / 2, 0, W * .5, 38 * u, '#f2b84b')]; return { bg: '#173d31', o: [pic('sprig', W * .08, H * .75, 380 * u, 14), pic('sprig', W * .92, H * .25, 380 * u, 194), ...l], st: [[l, H / 2, 50 * u, H * .74]] }; });
  sl(10, 'Slide: thank you', (W, H, u) => { const l = [T_('PA', 'Thank you!', W / 2, 0, W * .7, 190 * u, '#5b1b34'), IN('555-0100   you@yourwebsite.com', W / 2, 0, W * .7, 44 * u, '#5b1b34')]; return { bg: '#fde7ec', o: [wave(W, H, H * .82, 80 * u, '#f8cdd8'), pic('flower', W * .1, H * .74, 330 * u), pic('flower', W * .9, H * .74, 330 * u), pic('heart', W / 2, H * .14, 130 * u), ...l], st: [[l, H * .52, 64 * u, H * .56]] }; });
  sl(11, 'Slide: meet the team', (W, H, u) => ({ bg: '#ffffff', o: [T_('PO', 'The people you will meet', W / 2, H * .13, W * .86, 74 * u, '#22386f'), ...[0, 1, 2, 3].flatMap(i => { const x = W * (.14 + i * .24); return [dot(x, H * .47, 370 * u, ['#ffd9c4', '#dff2e7', '#e2daf8', '#ffe9b8'][i]), mkP(x, H * .47, 320 * u, 320 * u, 1), T_('PO', 'First Name', x, H * .74, W * .21, 42 * u, '#22386f'), IN('What they do', x, H * .81, W * .21, 32 * u, '#4c5f8f')]; })] }));

  // ---------- logos ----------
  const lg = (id, name, top, fn) => add('lg' + id, name, 'logo igs', top, fn);
  lg(1, 'Logo: roof', 'roof', (W, H, u) => ({ bg: '#ffffff', o: [pic('roof', W / 2, H * .36, 430 * u), T_('PO', 'YOUR NAME', W / 2, H * .7, W * .86, 116 * u, '#1f4d7a'), T_('PS', 'Roofing', W / 2, H * .81, W * .7, 54 * u, '#b9402a')] }));
  lg(2, 'Logo: round badge', 'home', (W, H, u) => ({ bg: '#ffffff', o: [dot(W / 2, H / 2, 880 * u, '#17332b'), box(W / 2, H / 2, 820 * u, 820 * u, '#f2b84b', 8 * u, 410 * u), pic('tools', W / 2, H * .32, 250 * u), T_('BB', 'YOUR NAME', W / 2, H * .56, W * .66, 150 * u, '#fdf6e3'), T_('PS', 'Since 2015', W / 2, H * .69, W * .5, 48 * u, '#f2b84b')] }));
  lg(3, 'Logo: soft flower', 'beauty', (W, H, u) => ({ bg: '#fff7f5', o: [pic('lotus', W / 2, H * .34, 340 * u), T_('GV', 'Your Name', W / 2, H * .64, W * .84, 190 * u, '#8f3d52'), T_('IB', 'BEAUTY STUDIO', W / 2, H * .8, W * .7, 38 * u, '#8f3d52', { charSpacing: 200 })] }));
  lg(4, 'Logo: coffee', 'cafe', (W, H, u) => ({ bg: '#f4ece0', o: [pic('coffee', W / 2, H * .35, 370 * u), T_('PA', 'Your Cafe', W / 2, H * .69, W * .86, 160 * u, '#5a3420')] }));
  lg(5, 'Logo: leaf', 'garden', (W, H, u) => ({ bg: '#ffffff', o: [mkR(W / 2, H * .36, 440 * u, 440 * u, '#d8eaa6', 130 * u), pic('plant', W / 2, H * .36, 310 * u), T_('BA', 'yourname', W / 2, H * .72, W * .84, 170 * u, '#26401a')] }));
  lg(6, 'Logo: bold letters', 'shop', (W, H, u) => ({ bg: '#ffd24a', o: [mkR(W / 2, H * .5, W * .82, H * .42, '#2a2140', 60 * u), T_('AN', 'YOURNAME', W / 2, H * .5, W * .74, 260 * u, '#ffd24a')] }));
  lg(7, 'Logo: food', 'food', (W, H, u) => ({ bg: '#c93a28', o: [dot(W / 2, H * .38, 520 * u, '#ffffff'), pic('pizza', W / 2, H * .38, 340 * u), T_('LG', "Your Name's", W / 2, H * .77, W * .86, 130 * u, '#ffffff'), T_('PS', 'Pizza and more', W / 2, H * .88, W * .7, 50 * u, '#ffe28f')] }));
  lg(8, 'Logo: pets', 'pets', (W, H, u) => ({ bg: '#dcedfb', o: [dot(W / 2, H * .4, 520 * u, '#ffffff'), pic('dog', W / 2, H * .4, 360 * u), T_('BA', 'Your Pet Place', W / 2, H * .79, W * .88, 128 * u, '#173a5e')] }));
  lg(9, 'Logo: gym', 'fit', (W, H, u) => ({ bg: '#17181f', o: [pic('dumbbell', W / 2, H * .34, 460 * u, -18), T_('AN', 'YOUR GYM', W / 2, H * .7, W * .84, 210 * u, '#ffd24a')] }));

  // ---------- planners ----------
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  add('pl1', 'Week planner', 'plan slide', 'paper', (W, H, u) => { const g = W * .012, w = (W * .92 - g * 3) / 4, h = H * .355; return { bg: '#fbf4ea', o: [T_('PA', 'My week', W * .04, H * .1, W * .5, 92 * u, '#8a4227', L), pic('sun', W * .92, H * .1, 120 * u), ...[...days, 'Notes'].flatMap((d, i) => { const x = W * .04 + w / 2 + (i % 4) * (w + g), y = H * (.385 + Math.floor(i / 4) * .385); return [mkR(x, y, w, h, '#ffffff', 26 * u), mkR(x, y - h / 2 + 38 * u, w, 76 * u, ['#ffd9c4', '#ffe9b8', '#dff2e7', '#dcedfb', '#ece5fb', '#fde7ec', '#d8eaa6', '#f3dcc1'][i], 26 * u), T_('PS', d, x, y - h / 2 + 38 * u, w * .9, 32 * u, '#3a251b')]; })] }; });
  add('pl2', 'Month planner', 'plan', 'paper', (W, H, u) => { const w = W * .92 / 7, y0 = H * .27, h = H * .69 / 5; return { bg: '#ffffff', o: [mkR(W / 2, H * .085, W, H * .17, '#22386f'), T_('PO', 'June 2027', W / 2, H * .085, W * .7, 86 * u, '#ffffff'), ...days.map((d, i) => T_('PS', d.slice(0, 3), W * .04 + w * (i + .5), H * .222, w * .9, 32 * u, '#22386f')), ...[0, 1, 2, 3, 4, 5].map(j => line(W / 2, y0 + j * h, W * .92, 3 * u, '#b9c5de')), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => line(W * .04 + i * w, y0 + h * 2.5, 3 * u, h * 5, '#b9c5de')), ...Array.from({ length: 30 }, (_, i) => { const q = i + 1; return T_('PS', String(i + 1), W * .04 + w * (q % 7) + 16 * u, y0 + h * Math.floor(q / 7) + 28 * u, w * .4, 28 * u, '#22386f', L); })] }; });
  add('pl3', 'Work schedule', 'plan slide', 'hire', (W, H, u) => { const x0 = W * .2, w = W * .76 / 7, y0 = H * .3, h = H * .64 / 6, N = ['Alex', 'Sam', 'Jo', 'Kim', 'Lee', 'Pat']; return { bg: '#f3faf6', o: [T_('PO', 'Who works when', W * .04, H * .1, W * .7, 78 * u, '#153f33', L), IN('Week of June 1', W * .96, H * .1, W * .3, 36 * u, '#153f33', R), mkR(W * .5, H * .235, W * .92, H * .09, '#1f7a5c', 20 * u), ...days.map((d, i) => T_('PS', d.slice(0, 3), x0 + w * (i + .5), H * .235, w * .9, 34 * u, '#ffffff')), ...N.flatMap((n, j) => { const y = y0 + h * (j + .5); return [...(j % 2 ? [] : [mkR(W * .5, y, W * .92, h, '#dff2e7', 16 * u)]), T_('PS', n, W * .06, y, W * .13, 34 * u, '#153f33', L), ...days.map((_, i) => (i + j) % 4 === 3 ? null : IN('8 to 4', x0 + w * (i + .5), y, w * .92, 28 * u, '#153f33')).filter(Boolean)]; })] }; });
  add('pl4', 'Meal planner', 'plan', 'food', (W, H, u) => ({ bg: '#fdf3e3', o: [pic('plate', W * .08, H * .12, 150 * u), pic('apple', W * .92, H * .12, 130 * u), T_('PA', 'What is for dinner?', W / 2, H * .11, W * .7, 86 * u, '#a63d2b'), ...days.flatMap((d, i) => { const y = H * (.265 + i * .1); return [mkR(W * .15, y, W * .2, H * .078, ['#f6b49c', '#f3cf8e', '#b9e0cb', '#b9d8f3', '#d3c5f5', '#f8cdd8', '#d8eaa6'][i], 30 * u), T_('PS', d, W * .15, y, W * .18, 34 * u, '#33251d'), line(W * .445, y + H * .034, W * .35, 4 * u, '#d9c3a0')]; }), mkR(W * .805, H * .565, W * .31, H * .7, '#ffffff', 36 * u), T_('PS', 'Shopping list', W * .805, H * .27, W * .28, 40 * u, '#a63d2b'), ...Array.from({ length: 8 }, (_, i) => line(W * .805, H * (.37 + i * .065), W * .25, 4 * u, '#ead9bd'))] }));

  // ---------- labels and stickers ----------
  const lb = (id, name, top, bg, k, art, a, b, f, edge = 'circle') => add('lb' + id, name, 'label igs', top, (W, H, u) => { const l = [T_(f, a, W / 2, 0, W * .62, 128 * u, on(k, '#ffffff')), ...(b ? [T_('PS', b, W / 2, 0, W * .6, 48 * u, on(k, '#ffffff'))] : [])]; return { bg, o: [mkS(edge, W / 2, H / 2, W * .97, H * .97, k), box(W / 2, H / 2, W * (edge === 'burst' ? .74 : .87), H * (edge === 'burst' ? .74 : .87), on(k, '#ffffff'), 6 * u, W), pic(art, W / 2, H * .3, 190 * u), ...l], st: [[l, H * .6, 14 * u, H * .36]] }; });
  lb(1, 'Label: thank you', 'review', '#ffffff', '#c23a64', 'gift', 'Thank you', 'for shopping small', 'PA'); lb(2, 'Label: handmade', 'shop', '#ffffff', '#7a4f22', 'scissors', 'Made by hand', 'Your Name', 'PF'); lb(3, 'Label: fresh today', 'cafe', '#ffffff', '#b9402a', 'cupcake', 'Baked today', 'Best before Friday', 'PA', 'burst'); lb(4, 'Label: sale', 'sale', '#ffffff', '#c93a28', 'tag', '50% off', 'Today only', 'AB', 'burst'); lb(5, 'Label: garden', 'garden', '#ffffff', '#1f5a43', 'sprig', 'Grown here', 'Your Farm', 'PF'); lb(6, 'Label: birthday', 'party', '#ffffff', '#5b3fb0', 'balloons', 'Mia is 6!', 'Thanks for coming', 'BA'); lb(7, 'Label: handle with care', 'auto', '#ffffff', '#1d2433', 'heart', 'Handle with care', '', 'BB'); lb(8, 'Label: happy holidays', 'winter', '#ffffff', '#174536', 'tree', 'Happy holidays', 'From us to you', 'GV');

  // ---------- door hangers ----------
  const hg = (id, name, top, p, art, a, b, rows, call, f) => add('hg' + id, name, 'hanger', top, (W, H, u) => { const [bg, ink, ac, ac2, soft] = P[p], e = env(W, H, u, P[p]), k = K.btn(e, bg), l = [T_(f, a, W / 2, 0, W * .84, 132 * u, big(bg, ink)), IN(b, W / 2, 0, W * .82, 52 * u, on(bg, ink))]; return { bg, o: [dot(W / 2, H * .3, W * .74, soft), pic(art, W / 2, H * .3, W * .5), dot(W / 2, H * .075, 300 * u, '#ffffff'), box(W / 2, H * .075, 296 * u, 296 * u, '#9aa2ae', 4 * u, 148 * u), ...l, ...rows.flatMap((s, i) => { const y = H * (.665 + i * .05); return [dot(W * .13, y, 80 * u, k), mkS('check', W * .13, y, 44 * u, 38 * u, on(k, bg)), T_('PS', s, W * .21, y, W * .71, 50 * u, on(bg, ink), L)]; }), mkR(W / 2, H * .935, W, H * .13, k), T_('PO', call, W / 2, H * .92, W * .9, 96 * u, on(k, bg, ink)), T_('PS', 'yourwebsite.com', W / 2, H * .963, W * .86, 46 * u, on(k, bg, ink))], st: [[l, H * .535, 24 * u, H * .17]] }; });
  hg(1, 'Hanger: roofers next door', 'roof', 'navy', 'house', 'We are fixing a roof near you', 'While we are here, we can look at yours for free.', ['Free roof check', 'Photos of what we find', 'Written price'], '555-0100', 'PO'); hg(2, 'Hanger: storm check', 'roof', 'sky', 'storm', 'Did the storm reach you?', 'Small damage turns into leaks. Let us take a look.', ['Same week visit', 'Photos for you', 'No pressure'], '555-0100', 'AB'); hg(3, 'Hanger: lawn care', 'garden', 'lime', 'mower', 'Hello, neighbor!', 'We mow lawns on this street every week.', ['From $35 a visit', 'Edges and clippings', 'Skip any week'], '555-0100', 'PA'); hg(4, 'Hanger: cleaning', 'clean', 'lilac', 'bucket', 'Need a hand at home?', 'Friendly cleaners, clear prices.', ['Kitchens and baths', 'One time or weekly', 'We bring it all'], '555-0100', 'BA'); hg(5, 'Hanger: pizza', 'food', 'tomato', 'pizza', 'Dinner is sorted', 'Hot pizza at your door in 30 minutes.', ['Two large for $20', 'Free delivery', 'Open until 11 PM'], '555-0100', 'LG'); hg(6, 'Hanger: sorry we missed you', 'home', 'peach', 'clock', 'Sorry we missed you', 'We came by today. Call us and pick a new time.', ['Came for: ________', 'Time: ________', 'Ask for: ________'], '555-0100', 'PO'); hg(7, 'Hanger: house for sale', 'estate', 'gold', 'key', 'A home on your street just sold', 'Curious what yours is worth?', ['Free, no strings', 'Real local numbers', 'Ready in one day'], '555-0100', 'PF');

  // ---------- table and counter signs ----------
  add('tn1', 'Sign: wifi', 'tent igs pin', 'cafe', (W, H, u) => { const e = env(W, H, u, P.sky), l = [T_('PO', 'Free wifi', W / 2, 0, W * .84, 130 * u, e.ink), IN('Name: YourWifi\nPassword: yourpassword', W / 2, 0, W * .84, 54 * u, e.ink, { lineHeight: 1.5 })], a = 'M50 78A6 6 0 1 1 49.9 78M30 62Q50 44 70 62M16 46Q50 14 84 46'; return { bg: e.bg, o: [dot(W / 2, H * .32, 520 * u, '#ffffff'), pth(a, '', { stroke: e.ac, strokeWidth: 9, strokeLineCap: 'round', scaleX: 3.6 * u, scaleY: 3.6 * u, left: W / 2, top: H * .32, nm: 'Wifi' }), ...l].map(o => o.nm === 'Wifi' ? o.set({ originX: 'center', originY: 'center', left: W / 2, top: H * .32 }) : o), st: [[l, H * .76, 24 * u, H * .36]] }; });
  add('tn2', 'Sign: reserved', 'tent', 'food', (W, H, u) => ({ bg: '#fffaf3', o: [box(W / 2, H / 2, W - 90 * u, H - 90 * u, '#b98a3e', 8 * u), pic('plate', W / 2, H * .28, 280 * u), T_('PF', 'Reserved', W / 2, H * .52, W * .8, 170 * u, '#4a3525'), IN('for the Smith family, 7 PM', W / 2, H * .66, W * .74, 52 * u, '#4a3525'), pic('sprig', W / 2, H * .83, 170 * u, 90)] }));
  add('tn3', 'Sign: opening hours', 'tent flyer poster', 'shop', (W, H, u) => ({ bg: '#1c3d36', o: [pic('clock', W / 2, H * .13, 200 * u), T_('PA', 'We are open', W / 2, H * .285, W * .86, 130 * u, '#ffe0a3'), ...[['Monday to Friday', '8 to 6'], ['Saturday', '9 to 3'], ['Sunday', 'Closed']].flatMap(([a, b], i) => { const y = H * (.45 + i * .12); return [T_('PS', a, W * .09, y, W * .54, 54 * u, '#ffffff', L), T_('PO', b, W * .91, y, W * .3, 58 * u, '#ffe0a3', R), line(W / 2, y + H * .058, W * .82, 4 * u, '#3a6a5e')]; }), IN('Call 555-0100', W / 2, H * .87, W * .8, 54 * u, '#ffffff')] }));
  add('tn4', 'Sign: tips', 'tent', 'cafe', (W, H, u) => { const l = [T_('BA', 'Tips make us dance', W / 2, 0, W * .84, 150 * u, '#5b2412'), IN('Thank you, you are lovely!', W / 2, 0, W * .8, 54 * u, '#5b2412')]; return { bg: '#ffd9c4', o: [dot(W / 2, H * .33, 560 * u, '#fff1e8'), pic('coin', W * .4, H * .31, 260 * u, -10), pic('heart', W * .62, H * .37, 210 * u, 10), ...l], st: [[l, H * .76, 26 * u, H * .38]] }; });
  add('tn5', 'Sign: ask us', 'tent', 'review', (W, H, u) => { const l = [T_('PO', 'Happy with us?', W / 2, 0, W * .84, 120 * u, '#ffffff'), IN('Please leave a review. It takes one minute.', W / 2, 0, W * .8, 54 * u, '#ffffff')]; return { bg: '#1b2a4e', o: [...l, mkR(W / 2, H * .69, W * .56, W * .56, '#ffffff', 50 * u), mkP(W / 2, H * .69, W * .48, W * .48), IN('Put your code in the grey space', W / 2, H * .93, W * .84, 40 * u, '#cfd9f2')], st: [[l, H * .24, 26 * u, H * .36]] }; });

  // ---------- calling cards ----------
  const cd = (id, name, top, fn) => add('cd' + id, name, 'card', top, fn), three = '555-0100\nyou@yourwebsite.com\nyourwebsite.com';
  cd(1, 'Card: roofer', 'roof', (W, H, u) => { const l = [T_('PO', 'Your Name', W * .07, 0, W * .52, 134 * u, '#ffffff', L), T_('PS', 'Roofing and repairs', W * .07, 0, W * .52, 66 * u, '#ffc845', L), IN(three, W * .07, 0, W * .54, 64 * u, '#ffffff', L)]; return { bg: '#1b2a4e', o: [dot(W * .86, H * .5, 780 * u, '#ffc845'), pic('house', W * .82, H * .5, 420 * u), ...l], st: [[l, H / 2, 34 * u, H * .8]] }; });
  cd(2, 'Card: salon', 'beauty', (W, H, u) => ({ bg: '#fff5f4', o: [pic('flower', W * .1, H * .24, 330 * u, -12), pic('flower', W * .91, H * .8, 360 * u, 12), T_('GV', 'Your Name', W / 2, H * .36, W * .72, 230 * u, '#8f3d52'), T_('PS', 'Hair and nails', W / 2, H * .6, W * .6, 68 * u, '#8f3d52'), IN('555-0100, yourwebsite.com', W / 2, H * .8, W * .66, 64 * u, '#5b2434')] }));
  cd(3, 'Card: cafe', 'cafe', (W, H, u) => { const l = [T_('PA', 'Your Cafe', W * .4, 0, W * .54, 170 * u, '#5a3420', L), IN('12 Main Street\nOpen 7 AM to 5 PM\n555-0100', W * .4, 0, W * .54, 66 * u, '#5a3420', L)]; return { bg: '#f4ece0', o: [mkR(W * .17, H / 2, W * .34, H, '#c98a4b'), dot(W * .17, H / 2, 360 * u, '#f4ece0'), pic('coffee', W * .17, H / 2, 240 * u), ...l], st: [[l, H / 2, 30 * u, H * .82]] }; });
  cd(4, 'Card: free tenth coffee', 'cafe', (W, H, u) => ({ bg: '#5a3420', o: [T_('PA', 'Buy 9, get 1 free', W / 2, H * .19, W * .88, 116 * u, '#ffe0b3'), ...Array.from({ length: 10 }, (_, i) => { const x = W * (.14 + (i % 5) * .18), y = H * (.48 + Math.floor(i / 5) * .29); return i === 9 ? [dot(x, y, 156 * u, '#ffc845'), T_('PO', 'Free', x, y, 150 * u, 54 * u, '#3a2010')] : [dot(x, y, 156 * u, '#ffffff'), pic('coffee', x, y, 88 * u)]; }).flat()] }));
  cd(5, 'Card: agent', 'estate', (W, H, u) => { const l = [T_('PF', 'Your Name', W * .07, 0, W * .5, 146 * u, '#4a3525', L), T_('PS', 'Real estate agent', W * .07, 0, W * .5, 64 * u, '#8a5a1e', L), IN(three, W * .07, 0, W * .52, 64 * u, '#4a3525', L)]; return { bg: '#fffaf3', o: [mkP(W * .8, H / 2, W * .4, H), mkR(W * .6, H / 2, 14 * u, H, '#c79a5b'), ...l], st: [[l, H / 2, 34 * u, H * .8]] }; });
  cd(6, 'Card: appointment', 'health', (W, H, u) => ({ bg: '#e6f4f3', o: [pic('calendar', W * .13, H * .24, 210 * u), T_('PO', 'Your next visit', W * .25, H * .24, W * .68, 116 * u, '#0f4c55', L), ...[['Day', .5], ['Time', .69]].flatMap(([s, y]) => [T_('PS', s, W * .08, H * y, W * .16, 68 * u, '#0f4c55', L), line(W * .59, H * y + 40 * u, W * .66, 6 * u, '#0f4c55')]), IN('Need to change it? Call 555-0100', W / 2, H * .88, W * .88, 62 * u, '#0f4c55')] }));
  cd(7, 'Card: soft wave', 'money', (W, H, u) => { const l = [T_('PO', 'Your Name', W * .07, 0, W * .8, 160 * u, '#33215e', L), T_('PS', 'Your job, Your Business', W * .07, 0, W * .8, 66 * u, '#6a48c4', L)]; return { bg: '#ffffff', o: [wave(W, H, H * .68, 90 * u, '#d3c5f5'), wave(W, H, H * .8, 60 * u, '#6a48c4'), ...l, IN('555-0100   yourwebsite.com', W / 2, H * .925, W * .9, 64 * u, '#ffffff')], st: [[l, H * .31, 18 * u, H * .48]] }; });
  cd(8, 'Card: pets', 'pets', (W, H, u) => { const l = [T_('BA', 'Your Pet Place', W * .07, 0, W * .54, 146 * u, '#4e2013', L), IN('Walks, baths and sitting\n555-0100\nyourwebsite.com', W * .07, 0, W * .54, 64 * u, '#4e2013', L)]; return { bg: '#ffd9c4', o: [dot(W * .82, H * .58, 640 * u, '#fff1e8'), pic('dog', W * .82, H * .56, 430 * u), ...l], st: [[l, H / 2, 30 * u, H * .8]] }; });
  const cv = (id, name, top, fn) => add('cu' + id, name, 'cardv', top, fn);
  cv(1, 'Upright: builder', 'home', (W, H, u) => ({ bg: '#ffd24a', o: [mkR(W / 2, H * .82, W, H * .36, '#2a2140'), pic('tools', W / 2, H * .2, 380 * u), T_('AN', 'YOUR NAME', W / 2, H * .45, W * .88, 190 * u, '#2a2140'), T_('PS', 'Repairs and more', W / 2, H * .57, W * .86, 70 * u, '#2a2140'), T_('PO', '555-0100', W / 2, H * .77, W * .86, 110 * u, '#ffd24a'), IN('yourwebsite.com', W / 2, H * .88, W * .86, 68 * u, '#ffffff')] }));
  cv(2, 'Upright: wave', 'tech', (W, H, u) => { const l = [T_('PO', 'Your Name', W / 2, 0, W * .86, 150 * u, '#173a5e'), T_('PS', 'Your job', W / 2, 0, W * .8, 72 * u, '#1f68b3')]; return { bg: '#ffffff', o: [wave(W, H, H * .62, 90 * u, '#b9d8f3'), wave(W, H, H * .7, 70 * u, '#1f5c9e'), pic('rocket', W / 2, H * .17, 270 * u), ...l, IN('555-0100\nyourwebsite.com', W / 2, H * .87, W * .86, 72 * u, '#ffffff', { lineHeight: 1.4 })], st: [[l, H * .42, 14 * u, H * .24]] }; });
  cv(3, 'Upright: night', 'music', (W, H, u) => ({ bg: '#10203f', o: [dot(W * .5, H * .3, 760 * u, '#1c335e'), pic('mic', W / 2, H * .28, 380 * u), T_('RI', 'Your Name', W / 2, H * .6, W * .88, 150 * u, '#ffffff'), T_('PS', 'Singer and host', W / 2, H * .71, W * .86, 70 * u, '#ffd98a'), IN('555-0100\nyourwebsite.com', W / 2, H * .86, W * .86, 70 * u, '#ffffff', { lineHeight: 1.4 })] }));
  cv(4, 'Upright: baker', 'cafe', (W, H, u) => ({ bg: '#fde7ec', o: [...awning(W, 0, H * .17, '#c23a64', '#ffffff', 6), pic('cake', W / 2, H * .35, 360 * u), T_('PA', 'Your Bakery', W / 2, H * .6, W * .9, 126 * u, '#5b1b34'), IN('Cakes made to order', W / 2, H * .72, W * .86, 68 * u, '#5b1b34'), T_('PS', '555-0100', W / 2, H * .86, W * .8, 80 * u, '#ffffff', pill('#c23a64'))] }));

  // ---------- badges, price lists, vouchers, certificates ----------
  add('bg1', 'Badge: crew', 'badge', 'home', (W, H, u) => ({ bg: '#ffd24a', o: [mkR(W / 2, H * .63, W * .88, H * .66, '#ffffff', 60 * u), T_('AN', 'YOUR COMPANY', W / 2, H * .14, W * .88, 120 * u, '#2a2140'), mkP(W / 2, H * .47, 460 * u, 460 * u, .25), T_('PO', 'Full Name', W / 2, H * .73, W * .8, 110 * u, '#2a2140'), T_('PS', 'Crew', W / 2, H * .83, W * .6, 68 * u, '#ffffff', pill('#c73a2a')), IN('ID 0001', W / 2, H * .92, W * .7, 56 * u, '#2a2140')] }));
  add('bg2', 'Badge: volunteer', 'badge', 'church', (W, H, u) => ({ bg: '#e2f3ea', o: [wave(W, H, H * .74, 80 * u, '#1f7a5c'), pic('hands', W / 2, H * .2, 330 * u), T_('BA', 'Volunteer', W / 2, H * .42, W * .88, 160 * u, '#153f33'), T_('PO', 'First Name', W / 2, H * .57, W * .86, 116 * u, '#1f6b52'), IN('Ask me anything!', W / 2, H * .89, W * .86, 70 * u, '#ffffff')] }));
  add('bg3', 'Badge: student', 'badge', 'school', (W, H, u) => ({ bg: '#ffffff', o: [mkR(W / 2, H * .12, W, H * .24, '#b9402a'), pic('gradcap', W * .16, H * .12, 180 * u), T_('PO', 'Your School', W * .6, H * .12, W * .66, 78 * u, '#ffffff'), mkP(W / 2, H * .45, 420 * u, 500 * u, .1), T_('PO', 'Full Name', W / 2, H * .72, W * .88, 104 * u, '#4e2013'), IN('Class 5B', W / 2, H * .81, W * .8, 68 * u, '#4e2013'), mkR(W / 2, H * .955, W, H * .09, '#ffd9c4'), T_('PS', 'Good until June 2027', W / 2, H * .955, W * .9, 56 * u, '#4e2013')] }));
  const pl = (id, name, top, p, art, title, parts, f) => add('pr' + id, name, 'price', top, (W, H, u) => { const [bg, ink, ac, ac2, soft] = P[p], k = K.btn(env(W, H, u, P[p]), bg), n = parts.length, o = [mkR(W / 2, H * .085, W, H * .17, k), T_(f, title, W / 2, H * .085, W * .6, 84 * u, on(k, bg, ink)), dot(W * .13, H * .085, 190 * u, '#ffffff'), pic(art[0], W * .13, H * .085, 124 * u), dot(W * .87, H * .085, 190 * u, '#ffffff'), pic(art[1], W * .87, H * .085, 124 * u)]; parts.forEach(([s, l], i) => { const x = i % 2 ? W * .74 : W * .26, y0 = H * (.215 + Math.floor(i / 2) * .355), w = W * .44; o.push(mkR(x, y0 + H * .16, w, H * .335, soft, 40 * u), T_(f, s, x, y0 + 46 * u, w * .88, 58 * u, on(soft, ac, ink))); l.forEach((q, j) => { const [a, b] = q.split('='), y = y0 + (130 + j * 68) * u; o.push(T_('PS', a, x - w * .44, y, w * .6, 32 * u, on(soft, ink), L), T_('PO', b, x + w * .44, y, w * .27, 34 * u, on(soft, ink), R)); }); }); o.push(T_('PS', 'Call 555-0100   yourwebsite.com', W / 2, H * .955, W * .86, 38 * u, on(bg, ink))); return { bg, o }; });
  pl(1, 'Salon price list', 'beauty', 'rose', ['scissors', 'polish'], 'Hair and nails', [['Hair', ['Cut=$35;Wash=$15;Style=$25;Kids=$20'.split(';')].flat()], ['Color', 'Roots=$60;Full=$90;Highlights=$110;Toner=$30'.split(';')], ['Nails', 'Manicure=$30;Pedicure=$40;Gel=$45;Art=$10'.split(';')], ['Face', 'Brows=$15;Lashes=$50;Facial=$65;Makeup=$55'.split(';')]], 'PF');
  pl(2, 'Diner menu', 'food', 'cream', ['burger', 'coffee'], 'Menu', [['Breakfast', 'Eggs any way=$8;Pancakes=$9;Omelette=$11;Oatmeal=$6'.split(';')], ['Burgers', 'Classic=$11;Cheese=$12;Double=$15;Veggie=$12'.split(';')], ['Sides', 'Fries=$4;Salad=$6;Soup=$5;Onion rings=$5'.split(';')], ['Drinks', 'Coffee=$3;Tea=$3;Milkshake=$6;Soda=$3'.split(';')]], 'LG');
  pl(3, 'Home service prices', 'home', 'sky', ['hammer', 'spray'], 'Our prices', [['Outside', 'Gutters=$99;Roof check=Free;Pressure wash=$150;Fence fix=$120'.split(';')], ['Inside', 'Painting=$250;Doors=$80;Shelves=$60;Lights=$70'.split(';')], ['Water', 'Leaks=$90;Drains=$110;Taps=$75;Heater=$180'.split(';')], ['Cleaning', 'One room=$40;Home=$130;Deep=$220;Windows=$90'.split(';')]], 'PO');
  pl(4, 'Pet care prices', 'pets', 'mint', ['dog', 'cat'], 'Pet care', [['Wash', 'Small dog=$30;Big dog=$45;Cat=$40;Nails=$12'.split(';')], ['Walks', '30 minutes=$18;One hour=$30;Two dogs=$40;Weekend=$25'.split(';')], ['Sitting', 'Visit=$20;Day=$45;Night=$70;Holiday=$90'.split(';')], ['Extras', 'Brushing=$15;Photos=Free;Pick-up=$10;Treats=$5'.split(';')]], 'BA');
  const gf = (id, name, top, p, art, a, b, big_, f) => add('gf' + id, name, 'gift', top, (W, H, u) => { const [bg, ink, ac, ac2, soft] = P[p], e = env(W, H, u, P[p]), l = [T_(f, a, W * .4, 0, W * .54, 190 * u, big(bg, ink), L), IN(b, W * .4, 0, W * .54, 64 * u, on(bg, ink), L)]; return { bg, o: [dot(W * .17, H / 2, H * 1.02, soft), pic(art, W * .17, H / 2, H * .66), ...l, T_('PO', big_, W * .4 + 44 * u, H * .73, W * .4, 88 * u, on(K.btn(e, bg), bg, ink), { ...L, ...pill(K.btn(e, bg)) }), IN('Your Business, 555-0100', W * .4, H * .91, W * .54, 54 * u, on(bg, ink), L)], st: [[l, H * .33, 18 * u, H * .5]] }; });
  gf(1, 'Voucher: spa day', 'beauty', 'lilac', 'lotus', 'A quiet hour', 'Good for one massage. Book any weekday.', 'Worth $70', 'PF'); gf(2, 'Voucher: coffee', 'cafe', 'sand', 'coffee', 'Coffee is on us', 'Good for one drink of any size.', 'Free', 'PA'); gf(3, 'Voucher: home service', 'home', 'navy', 'house', '$50 off your first job', 'Show this when we visit.', 'Save $50', 'PO'); gf(4, 'Voucher: dinner', 'food', 'tomato', 'plate', 'Dinner for two', 'Good any night until June 30.', 'Worth $60', 'LG'); gf(5, 'Voucher: holiday gift', 'winter', 'forest', 'gift', 'Happy holidays', 'To:                       From:', '$25', 'GV'); gf(6, 'Voucher: birthday', 'party', 'peach', 'cake', 'Happy birthday!', 'A little something, just for you.', '$20', 'BA');
  const ct = (id, name, top, p, art, ttl, why, f) => add('ct' + id, name, 'cert slide', top, (W, H, u) => { const [bg, ink, ac, ac2, soft] = P[p], k = big(bg, ac, ac2, ink); return { bg, o: [dot(0, 0, 620 * u, soft), dot(W, H, 620 * u, soft), box(W / 2, H / 2, W - 60 * u, H - 60 * u, k, 10 * u, 40 * u), pic(art, W / 2, H * .17, 180 * u), T_(f, ttl, W / 2, H * .335, W * .84, 84 * u, big(bg, ink)), IN('This goes to', W / 2, H * .43, W * .6, 32 * u, on(bg, ink)), T_('GV', 'Full Name', W / 2, H * .54, W * .8, 130 * u, k), IN(why, W / 2, H * .665, W * .7, 34 * u, on(bg, ink)), ...[['Date', .28], ['Signed', .72]].flatMap(([s, x]) => [line(W * x, H * .83, W * .26, 4 * u, ink), IN(s, W * x, H * .87, W * .26, 28 * u, on(bg, ink))])] }; });
  ct(1, 'Certificate: well done, kids', 'kids', 'sun', 'star', 'Super Star Award', 'for being kind, brave and trying again', 'BA'); ct(2, 'Certificate: best worker', 'hire', 'navy', 'trophy', 'Worker of the Month', 'for great work and a good word for everyone', 'PO'); ct(3, 'Certificate: course finished', 'school', 'mint', 'gradcap', 'Course Complete', 'for finishing every lesson of the course name', 'PF'); ct(4, 'Certificate: sports', 'fit', 'tomato', 'trophy', 'First Place', 'for winning the race on June 14', 'AB'); ct(5, 'Certificate: thank you', 'church', 'gold', 'hands', 'With Our Thanks', 'for giving your time to help others', 'PF');
  return O;
};

/* Rodiversal's templates by topic, made for this app. Each line: layout, colors, name, where it fits, drawings, "headline|sentence|button|small line", list or number, font. */
(() => {
  const P = { cream: '#fbf1e4 #3a251b #c8452d #f0b352 #f3dcc1', navy: '#1b2a4e #ffffff #ffc845 #ff8a66 #2b3f70', mint: '#dff2e7 #153f33 #1f7a5c #ffb84d #b9e0cb', rose: '#fde7ec #5b1b34 #c23a64 #f3a0a8 #f8cdd8', sky: '#dcedfb #173a5e #1f68b3 #ffb547 #b9d8f3', plum: '#3b1f4f #ffffff #ff9fb6 #ffd27a #54306d', sand: '#f4ece0 #2f2a24 #8a5a2c #c9a46b #e6d7c0', forest: '#173d31 #fdf6e3 #f2b84b #e8795a #24564a', tomato: '#c93a28 #ffffff #ffd75a #ffb199 #a92c1c', sun: '#ffd24a #2a2140 #c73a2a #ffffff #ffe28f', lilac: '#ece5fb #33215e #6a48c4 #ff9f7c #d3c5f5', ink: '#17181f #ffffff #ff7a5c #ffd166 #2c2f3d', teal: '#0f5b66 #ffffff #ffd06b #ff9b7b #1a717d', peach: '#ffd9c4 #4e2013 #b9402a #2f7d76 #ffc3a3', white: '#ffffff #1d2433 #2456d6 #ffb02e #e8eefb', stone: '#e9ebe6 #23302b #4b6b57 #d08a4e #d3d9d0', berry: '#7c1d44 #ffffff #ffc9d6 #ffb84d #96305a', gold: '#fffaf3 #4a3525 #9a6828 #e2bf8a #f5e6d0', snow: '#10203f #ffffff #eaf3fb #8fc4e8 #274574', night: '#10203f #ffffff #ffd98a #8fc4e8 #1c335e', lime: '#eef6d2 #26401a #4a7d1f #f2a03d #d8eaa6' };
  for (const k in P) P[k] = P[k].split(' ');
  const S = 'igp igs fbp sty fbs pin', F = S + ' flyer poster', G = 'flyer poster', W = 'yt lnk post', C = 'fbc lic xh mail', N = 'sign ban', V = 'inv ' + S, E = 'tent ' + S, O = 'igp igs fbp pin';
  const TOPICS = {
    roof: ['Roofing', ['PO', 'AN', 'PF'], [
      ['photo', 'cream', 'Roof check', F, 'roof', 'Is your roof ready for the rain?|We look at every shingle and send you photos.|Book a free look'],
      ['corner', 'navy', 'New roof', F, 'house', 'A roof you can stop thinking about|Clear price before we start. Clean yard when we leave.|Call 555-0100|Roof repair'],
      ['list', 'sky', 'Roof warning signs', F, 'storm', 'Signs your roof needs help', 'Dark spots on the ceiling;Shingles in the yard;Grit in the gutters;Curling edges'],
      ['chat', 'mint', 'Roof question', S, 'roof', 'Good question', 'Do I need a whole new roof?;Not always. Many roofs only need a repair. We will tell you which.'],
      ['type', 'sun', 'Storm damage', F, 'storm', 'Storm hit your roof?|We come out within 24 hours.|Call 555-0100'],
      ['offer', 'tomato', 'Roof offer', F, 'ladder', 'Off any roof repair|Book before the end of the month.|Call 555-0100', '$250 OFF'],
      ['trio', 'cream', 'Roof steps', F, 'phone ladder house', 'Three easy steps||Start with a call', 'You call us;We check the roof;You get it fixed'],
      ['tiles', 'white', 'Roof project photos', S, 'roof hammer', 'Finished in two days|Maple Street, new shingles and gutters.'],
      ['fly', 'navy', 'Roof flyer', G, 'house', 'Your roof, done right|Free estimates|Call 555-0100', 'Repairs and new roofs;Gutters and vents;Storm damage help;Written price first', 'AN'],
      ['bill', 'sky', 'Roof poster', G, 'house ladder hammer', 'Free roof checks this month|We look, take photos and explain. No pressure.|Call 555-0100|Your local roofers', '', 'AN'],
      ['lart', 'navy', 'Roof tips', W, 'roof', '5 roof mistakes that cost you|Number 3 surprises everyone'],
      ['lsplit', 'cream', 'Roofers cover', C + ' ban', 'house', 'Your Roofing Company|Repairs, new roofs and gutters|555-0100'],
      ['lbig', 'sun', 'Roof sign', N + ' yt', 'house', 'Roof repair|555-0100, free estimates']
    ]],
    home: ['Home repair', ['BA', 'PO', 'BB'], [
      ['trio', 'peach', 'What we fix', F, 'hammer roller drop', 'One call fixes it all||Call 555-0100', 'Repairs;Painting;Plumbing'],
      ['corner', 'teal', 'Painter', F, 'roller', 'Fresh paint, new mood|Walls, ceilings and trim, done neatly.|Get a price|House painting'],
      ['disc', 'sky', 'Plumber', F, 'drop', 'Leaks fixed today|Taps, pipes, toilets and drains.|Call 555-0100'],
      ['note', 'sand', 'Fix-it list', S, 'wrench', 'What is on your fix-it list?|Send us a photo of it. We reply with a price the same day.|Send a photo'],
      ['board', 'stone', 'Repair prices', E + ' flyer', 'hammer wrench', 'Small repairs||Call 555-0100', 'Leaky tap=$60;Door that sticks=$45;Hole in the wall=$80;New light=$70'],
      ['fly', 'mint', 'Handyman flyer', G, 'tools', 'Handy help near you||Call 555-0100', 'Doors and locks;Shelves and walls;Taps and drains;Decks and fences'],
      ['lcenter', 'sand', 'Handyman cover', C + ' ban', 'hammer wrench roller ladder', 'Your Repair Company|No job is too small|555-0100'],
      ['lrays', 'sky', 'Fix it yourself', W, 'wrench', 'Fix it in 5 minutes|No special tools needed']
    ]],
    clean: ['Cleaning', ['BA', 'PA', 'PO'], [
      ['wave', 'sky', 'Home cleaning', F, 'bucket', 'Come home to clean|We bring everything. You relax.|Book a clean'],
      ['list', 'mint', 'What we clean', F, 'spray', 'Every visit includes', 'Kitchen and counters;Bathrooms;Floors and rugs;Dusting;Trash taken out'],
      ['offer', 'lilac', 'First clean offer', F, 'spray', 'Your first clean|New customers, this month only.|Book now', '30% OFF'],
      ['polar', 'white', 'Clean before and after', S, 'spray', 'Same room, two hours later|Tell us which room is next.'],
      ['board', 'sky', 'Cleaning prices', E + ' flyer', 'bucket spray', 'Simple prices||Call 555-0100', 'One bedroom=$90;Two bedrooms=$120;Three bedrooms=$150;Deep clean=$220'],
      ['bill', 'mint', 'Cleaning poster', G, 'bucket spray', 'We clean, you rest|Homes, offices and move-outs.|Call 555-0100'],
      ['lart', 'sky', 'Cleaning cover', C + ' ' + N, 'bucket', 'Your Cleaning Company|Homes and offices|555-0100'],
      ['lcenter', 'lilac', 'Cleaning tips', W, 'spray bucket', '7 cleaning tricks|That really work']
    ]],
    garden: ['Garden and lawn', ['PO', 'PF', 'PA'], [
      ['corner', 'lime', 'Lawn care', F, 'mower', 'Your weekend back|We mow, trim and tidy every week.|Get a price|Lawn care'],
      ['arch', 'stone', 'Garden photo', S, 'plant sprig', 'Small garden, big change|Three days of work in one photo.'],
      ['list', 'lime', 'Spring garden list', F, 'plant', 'Spring garden list', 'Clear old leaves;Feed the lawn;Trim the hedges;Plant something new'],
      ['pattern', 'forest', 'Plant sale', F, 'plant flower sprig', 'Plant sale|Saturday, 9 AM to 1 PM|Bring a box', '', 'PA'],
      ['fly', 'lime', 'Lawn flyer', G, 'mower', 'Lawn care you can count on||Call 555-0100', 'Weekly mowing;Hedges and edges;Leaf clean-up;Fair, clear prices'],
      ['lart', 'forest', 'Garden cover', C + ' ' + N, 'plant', 'Your Garden Company|Lawns, hedges and plants|555-0100'],
      ['lphoto', 'lime', 'Garden video', W, 'flower', 'Grow this at home|It is easier than it looks']
    ]],
    food: ['Restaurant and food', ['LG', 'RI', 'AF'], [
      ['awn', 'tomato', 'Pizza night', F, 'pizza wine', 'Pizza night|Two large pizzas for $20, every Friday.|Order now'],
      ['checker', 'cream', 'Burger special', F, 'burger', 'The big one is back|Double burger, fries and a drink for $12.|This week only'],
      ['retro', 'sun', 'Taco day', F, 'taco', 'Taco Tuesday|Three tacos for $5, all day long.|See you there'],
      ['disc', 'navy', 'Noodle bowl', F, 'bowl', 'Warm up with a bowl|Handmade noodles, slow cooked broth.|Open until 10 PM'],
      ['full', 'ink', 'Dish of the day', S, 'plate', 'Dish of the day|Tell people what makes it good.|Book a table|Today only'],
      ['board', 'forest', 'Today on the menu', E + ' flyer', 'plate wine', 'On the menu today||Open 11 AM to 10 PM', 'Soup of the day=$6;Grilled fish=$18;Pasta of the day=$14;Chocolate cake=$7'],
      ['frame', 'gold', 'Dinner for two', V, 'wine', 'Dinner for two|Three courses and a glass of wine, $60.|Reserve your table', '', 'PF'],
      ['trio', 'peach', 'Lunch deal', F, 'burger taco pizza', 'Pick your lunch||Any lunch, $9', 'Burger;Tacos;Pizza'],
      ['rays', 'tomato', 'Barbecue', F, 'bbq', 'Fire up the grill|Barbecue in the park, Saturday at noon.|Free entry'],
      ['bill', 'cream', 'Grand opening, food', G, 'burger pizza taco', 'We are open!|Free dessert for the first 100 guests.|12 Main Street|Saturday, 11 AM', '', 'LG'],
      ['tiles', 'white', 'Food photos', S, 'plate wine', 'New on the menu|Which one would you try first?'],
      ['lawn', 'tomato', 'Restaurant cover', C + ' ' + N, 'pizza burger', 'Your Restaurant|Good food, made fresh|Order: 555-0100'],
      ['lbig', 'sun', 'Food video', W, 'burger', 'I cooked it at home|And it was better'],
      ['ltube', 'cream', 'Food channel', 'ytb', 'burger pizza taco wine bowl plate', 'Your Food Channel|New recipes every week']
    ]],
    cafe: ['Coffee and bakery', ['PA', 'AF', 'PF'], [
      ['disc', 'sand', 'Morning coffee', F, 'coffee', 'But first, coffee|Open every day from 7 AM.|Come say hello'],
      ['awn', 'rose', 'Cupcakes', F, 'cupcake', 'Fresh cupcakes today|Vanilla, chocolate and strawberry.|While they last'],
      ['frame', 'gold', 'Bakery', F, 'bread', 'Baked this morning|Bread, rolls and pastries, warm from the oven.|From 7 AM'],
      ['pattern', 'peach', 'Cake orders', F, 'cake cupcake', 'Cakes made to order|Three days ahead, please.|Call 555-0100'],
      ['seal', 'sand', 'Free coffee', S, 'coffee', 'Tenth cup free|Ask for your card|With every coffee card'],
      ['retro', 'rose', 'Ice cream', F, 'icecream', 'Two scoops of summer|Twelve flavors, made here.|Open late'],
      ['board', 'gold', 'Coffee menu', E + ' flyer', 'coffee bread', 'Coffee and more||Free wifi', 'Espresso=$3;Latte=$4.50;Iced coffee=$4;Fresh roll=$2.50;Slice of cake=$5'],
      ['full', 'ink', 'Coffee photo', S, 'coffee', 'Slow mornings start here|Your seat by the window is waiting.||Open at 7 AM'],
      ['lcenter', 'peach', 'Cafe cover', C + ' ' + N, 'coffee cupcake bread icecream', 'Your Cafe|Coffee, cakes and good company'],
      ['lart', 'rose', 'Baking video', W, 'cake', 'My easiest cake ever|Only five ingredients']
    ]],
    estate: ['Real estate', ['PF', 'MO', 'PO'], [
      ['mag', 'stone', 'New home for sale', F, 'key', 'Room to grow|Four beds, big garden, quiet street.||New on the market'],
      ['full', 'ink', 'House photo', S, 'house', '24 Maple Street|3 beds, 2 baths, 1,850 square feet|$425,000|Just listed'],
      ['date', 'sky', 'Open house day', F, 'house key', 'Open house|Come and look around, 1 to 4 PM.|24 Maple Street', 'JUN 14'],
      ['seal', 'navy', 'Sold', S, 'key', 'Sold!|Congratulations to the new owners|24 Maple Street'],
      ['list', 'white', 'Buyer tips', F, 'key', 'Before you buy a home', 'Know your budget;Check the roof;Visit twice;Ask about bills'],
      ['tiles', 'sand', 'Home tour', S, 'sofa key', 'Take a look inside|Ask me for the full tour.'],
      ['arch', 'gold', 'Meet your agent', S, 'house', 'Hi, I am Alex|I help families find the right home.|Let us talk'],
      ['chat', 'lilac', 'Market question', S, 'house', 'Ask an agent', 'Is now a good time to sell?;It depends on your street. I can show you real numbers.'],
      ['fly', 'navy', 'House flyer', G, 'key', 'For sale by owner||Call 555-0100', '3 beds, 2 baths;New roof, 2025;Close to schools;Big back garden', 'PF'],
      ['lphoto', 'navy', 'House tour video', W + ' ' + N, 'house', 'Inside a $425,000 home|Full tour|555-0100'],
      ['lsplit', 'stone', 'Agent cover', C + ' ban', 'key', 'Your Name, real estate|Helping you buy and sell with care|555-0100']
    ]],
    sale: ['Sales and offers', ['AN', 'AB', 'RI'], [
      ['type', 'tomato', 'Everything must go', F, 'tag', 'Everything must go|Saturday and Sunday only.|Up to 70% off'],
      ['offer', 'sun', 'Half price', F, 'bag', 'On everything in store|This weekend only.|Shop now', '50% OFF'],
      ['rays', 'plum', 'Flash sale', F, 'clock', 'Flash sale|Ends tonight at midnight.|Shop now', '', 'LG'],
      ['card', 'peach', 'Free gift', F, 'gift', 'A free gift for you|With any order over $50.|This week only'],
      ['ticket', 'teal', 'Coupon', F, 'tag', '$10 off your next visit|Show this at the counter.|Good until June 30|Coupon'],
      ['pattern', 'sun', 'Weekend deals', F, 'bag tag gift', 'Weekend deals|New ones every Friday.|Take a look'],
      ['seal', 'tomato', 'Buy one, get one', S, 'gift', 'Buy one, get one|On all small items|Until Sunday'],
      ['split', 'lilac', 'Free delivery', F, 'truck', 'Free delivery|On every order, all month long.|Order today'],
      ['wave', 'sky', 'Summer sale', F, 'sun umbrella', 'Summer sale|Up to 40% off, while it is sunny.|Shop the sale', '', 'PA'],
      ['retro', 'cream', 'Clearance', F, 'tag', 'Last chance prices|When it is gone, it is gone.|Come early'],
      ['lbig', 'tomato', 'Sale banner', N + ' ' + W, 'tag', 'Big sale|This weekend only'],
      ['lrays', 'plum', 'Sale cover', C, 'gift', 'Our biggest sale|Friday to Sunday|Up to 50% off']
    ]],
    hire: ['Hiring', ['PO', 'AB', 'BA'], [
      ['type', 'navy', 'We are hiring', F, 'briefcase', 'We are hiring|Good pay, kind people.|Apply today'],
      ['list', 'mint', 'Job with benefits', F, 'briefcase', 'Come work with us', 'Weekly pay;Paid training;Health plan;Weekends off'],
      ['speech', 'lilac', 'From our team', S, 'heart', 'Best team I have ever worked with.|Sam, with us since 2019|We are hiring'],
      ['corner', 'sun', 'Roofer wanted', F, 'ladder', 'Roofers wanted|Full time, from $25 an hour.|Call 555-0100|Now hiring'],
      ['card', 'teal', 'One open job', F, 'horn', 'Office helper|Part time, mornings. No experience needed.|Send your resume|Open job'],
      ['trio', 'peach', 'How to apply', F, 'phone calendar hands', 'Get the job in 3 steps||jobs@yourwebsite.com', 'Send a message;Come and meet us;Start next week'],
      ['bill', 'sun', 'Hiring poster', G, 'briefcase horn star', 'Join our crew|All jobs come with paid training.|Ask inside|Now hiring', '', 'AN'],
      ['lart', 'navy', 'Hiring banner', N + ' ' + W, 'horn', 'Now hiring|Apply inside or call|555-0100'],
      ['lcenter', 'mint', 'Hiring cover', C, 'briefcase star', 'Come build with us|See our open jobs|Apply today']
    ]],
    event: ['Events and shows', ['RI', 'AB', 'BB'], [
      ['date', 'plum', 'Save the day', F, 'star note', 'Summer concert|Live music from 6 PM, City Park.|Free entry', 'JUL 17'],
      ['ticket', 'tomato', 'Event ticket', F, 'mic', 'Open mic night|Friday at 8 PM, 12 Main Street|Get your seat|Admit one'],
      ['flags', 'sky', 'Street fair', F, 'balloons icecream', 'Street fair|Food, games and music for everyone.|Sunday, 10 AM'],
      ['retro', 'plum', 'Movie night', F, 'popcorn', 'Movie night|Bring a blanket. We bring the popcorn.|Friday, 8 PM'],
      ['pattern', 'night', 'Night market', F, 'star moon', 'Night market|Fifty stalls under the lights.|Saturday, 6 PM'],
      ['list', 'white', 'Event plan', F, 'calendar', 'Plan for the day', '9:00  Doors open;10:00  First talk;12:00  Lunch;2:00  Workshops;4:00  Closing', 'PO'],
      ['bill', 'plum', 'Festival poster', G, 'note mic star', 'Music in the park|Three stages, twelve bands, one day.|Saturday, July 17|Free entry', '', 'BB'],
      ['disc', 'mint', 'Farmers market', F, 'apple', 'Farmers market|Fresh from local farms, every Sunday.|8 AM to 1 PM'],
      ['lrays', 'plum', 'Event banner', N + ' ' + C, 'mic', 'Live tonight|Doors open at 7 PM|Free entry'],
      ['lcenter', 'night', 'Online event', W, 'laptop star', 'Join us live|Thursday at 7 PM|Save your seat']
    ]],
    party: ['Birthdays and parties', ['BA', 'PA', 'LG'], [
      ['flags', 'peach', 'Birthday party', V, 'cake balloons', 'It is party time!|Saturday at 3 PM, 12 Garden Lane|Please reply by May 1'],
      ['wave', 'sky', 'Balloons', V, 'balloons gift', 'Happy birthday!|Hope your day is full of good things.'],
      ['disc', 'rose', 'Birthday cake', V, 'cake', 'Another year, another cake|Join us on Sunday at 4 PM.|Reply to Mia'],
      ['pattern', 'lilac', 'Kids party', V, 'hat balloons gift', 'Leo turns 5|Games, cake and a treasure hunt.|June 7, 2 PM'],
      ['rays', 'plum', 'Surprise party', V, 'gift', 'Shh, it is a surprise|Be there by 6:30 PM. Do not tell Sam.|Saturday, May 8'],
      ['frame', 'gold', 'Elegant birthday', V, 'toast', 'Fifty and fabulous|Dinner and dancing, Saturday at 7 PM|Please reply by June 1', '', 'GV'],
      ['card', 'mint', 'Baby shower', V, 'bottle', 'A little one is coming|Join us for a baby shower, Sunday at 2 PM.|12 Garden Lane'],
      ['date', 'berry', 'Birthday date', V, 'hat cake', 'You are invited|Come hungry and ready to dance.|8 PM, my place', 'AUG 23'],
      ['lcenter', 'peach', 'Birthday banner', 'ban sign post fbc', 'cake balloons hat gift', 'Happy birthday!|We love you, Mia', '', 'PA']
    ]],
    wedding: ['Weddings and love', ['GV', 'PF'], [
      ['frame', 'gold', 'Save the date', V, 'rings', 'Anna and James|Saturday, June 19, 2027|Save the date|We are getting married'],
      ['arch', 'stone', 'Wedding photo', V, 'sprig', 'Anna and James|June 19, 2027, Rose Hall'],
      ['disc', 'rose', 'She said yes', S, 'rings', 'We said yes!|And we cannot wait to celebrate with you.'],
      ['card', 'berry', 'Bridal shower', V, 'flower', 'Bridal shower|For Anna, Sunday at 1 PM|Please reply by May 1'],
      ['mag', 'sand', 'Our story', S, 'heart', 'Five years of us|From one coffee to one home.||Happy anniversary', '', 'PF'],
      ['note', 'rose', 'Wedding thank you', V, 'heart', 'Thank you|For the love, the gifts and the dancing.'],
      ['board', 'gold', 'Wedding day plan', E + ' poster', 'toast rings', 'Our day', 'Ceremony=2 PM;Photos=3 PM;Dinner=5 PM;First dance=7 PM', 'GV'],
      ['lcenter', 'stone', 'Wedding welcome', 'post sign fbc', 'sprig flower rings heart', 'Welcome to our wedding|Anna and James']
    ]],
    winter: ['Christmas and New Year', ['PA', 'PF', 'GV'], [
      ['pattern', 'forest', 'Merry Christmas', V, 'tree gift snow', 'Merry Christmas|From our family to yours.'],
      ['wave', 'snow', 'Snowy night', V, 'snowman snow', 'Let it snow|Warm wishes for a cozy winter.'],
      ['offer', 'forest', 'Christmas sale', F, 'gift', 'Christmas sale|Gifts for everyone on your list.|Until December 24', '25% OFF'],
      ['date', 'tomato', 'Christmas party', V, 'tree gift', 'Christmas party|Bring a small gift and a big smile.|6 PM at the office', 'DEC 19'],
      ['frame', 'gold', 'Classic holiday card', V, 'bell', 'Peace and joy|Wishing you a gentle season and a bright new year.'],
      ['rays', 'night', 'Happy New Year', V, 'firework', 'Happy New Year|Here is to good health and good news.'],
      ['type', 'ink', 'New year, big words', F, 'firework', 'Hello 2027|New year, same kind service.'],
      ['ticket', 'berry', 'New Year party', V, 'toast', 'New Year party|December 31 at 9 PM, dress to shine|Get your seat|Admit one'],
      ['disc', 'sky', 'Closed for the holidays', F, 'snow', 'We are closed December 24 to 26|Back on December 27. Happy holidays!'],
      ['lcenter', 'forest', 'Christmas cover', C + ' post ban', 'tree gift bell snow', 'Happy holidays|From all of us'],
      ['lart', 'night', 'Winter video', W, 'snowman', 'My winter favorites|Cozy ideas for cold days']
    ]],
    holiday: ['More holidays', ['PA', 'LG', 'BA'], [
      ['disc', 'rose', "Valentine's Day", V, 'heart', "Happy Valentine's Day|You make every day softer."],
      ['offer', 'berry', "Valentine's offer", F, 'heart', 'Dinner for two|February 14, one free dessert to share.|Book a table', '2 FOR 1'],
      ['wave', 'mint', 'Easter', V, 'bunny egg', 'Happy Easter|Wishing you a day of spring and chocolate.'],
      ['flags', 'lime', 'Egg hunt', F, 'egg bunny', 'Easter egg hunt|Sunday at 10 AM in the park.|All kids welcome'],
      ['card', 'rose', "Mother's Day", V, 'flower', "Happy Mother's Day|Thank you for everything, every day."],
      ['corner', 'sky', "Father's Day", V, 'tools', "Happy Father's Day|To the one who can fix anything."],
      ['rays', 'navy', 'Fourth of July', V, 'firework', 'Happy 4th of July|Stay safe and enjoy the fireworks.'],
      ['pattern', 'white', 'Memorial Day', V, 'flag star', 'We remember|With thanks to all who served.', '', 'PF'],
      ['wave', 'plum', 'Halloween', V, 'pumpkin ghost', 'Happy Halloween|Treats this way. Tricks that way.'],
      ['type', 'ink', 'Halloween party', V, 'ghost', 'Boo! It is a party|Costumes, please.|October 31, 7 PM'],
      ['frame', 'cream', 'Thanksgiving', V, 'leaf', 'So much to be thankful for|Happy Thanksgiving from our family to yours.'],
      ['trio', 'peach', 'Fall favorites', F, 'pumpkin leaf coffee', 'Fall is here', 'Pumpkins;Long walks;Warm drinks'],
      ['disc', 'mint', "St. Patrick's Day", V, 'clover', 'Lucky you!|Wishing you a little extra luck today.'],
      ['lcenter', 'plum', 'Halloween cover', C + ' ' + W, 'pumpkin ghost moon', 'Spooky season|Come in, if you dare'],
      ['lrays', 'navy', 'Fourth of July banner', N + ' fbc', 'flag', 'Fourth of July|Food, games and fireworks']
    ]],
    fit: ['Fitness and sports', ['AN', 'BB', 'AB'], [
      ['type', 'sun', 'Start today', F, 'dumbbell', 'Start before you are ready|First class is free.|Join us'],
      ['full', 'ink', 'Gym photo', S, 'dumbbell', 'Stronger every week|Small groups, real coaches.|Try a class|Your gym'],
      ['list', 'sky', 'Home workout', S, 'dumbbell', 'Ten minute workout', '20 squats;10 push-ups;30 second plank;20 lunges;Repeat 3 times', 'PO'],
      ['disc', 'lilac', 'Yoga class', F, 'yoga', 'Breathe in, slow down|Yoga for beginners, Tuesdays at 6 PM.|Save your mat', '', 'PF'],
      ['offer', 'ink', 'Gym offer', F, 'dumbbell', 'Join for one dollar|Then $29 a month. Stop any time.|Join today', '$1'],
      ['ticket', 'forest', 'Game day', F, 'ball', 'Game day|Saturday at 3 PM, home field|Bring your friends|Your team'],
      ['rays', 'navy', 'We won', S, 'trophy', 'What a win!|Proud of every player on this team.'],
      ['board', 'white', 'Class times', E + ' flyer', 'yoga dumbbell', 'This week', 'Monday=6 PM;Tuesday=7 AM;Wednesday=6 PM;Friday=5 PM;Saturday=9 AM', 'BB'],
      ['lbig', 'ink', 'Workout video', W + ' ' + N, 'dumbbell', 'No gym? No problem|Try this at home'],
      ['lart', 'sun', 'Gym cover', C, 'dumbbell', 'Your Gym|Open 5 AM to 11 PM|First class free'],
      ['ltube', 'ink', 'Fitness channel', 'ytb', 'dumbbell trophy yoga ball', 'Your Fitness Channel|New workouts every Monday']
    ]],
    beauty: ['Beauty and hair', ['PF', 'AF', 'GV'], [
      ['arch', 'rose', 'Hair salon', S, 'scissors', 'New hair, new mood|Book your cut and color.|Book now'],
      ['frame', 'gold', 'Beauty studio', F, 'lipstick', 'Your moment of calm|Facials, brows and lashes by appointment.|Call 555-0100'],
      ['board', 'rose', 'Salon prices', E + ' flyer', 'scissors polish', 'Hair and nails||Book: 555-0100', 'Cut and style=$45;Color=$90;Manicure=$30;Pedicure=$40'],
      ['disc', 'berry', 'Nail art', F, 'polish', 'Fresh set, who is next?|Spots open this Friday.|Send a message'],
      ['retro', 'sand', 'Barber shop', F, 'scissors', 'Sharp cuts, good talk|No appointment needed.|Open 9 to 7', '', 'RI'],
      ['tiles', 'rose', 'Salon photos', S, 'scissors lipstick', 'Looks from this week|Save the one you like best.'],
      ['card', 'lilac', 'Spa day', F, 'lotus', 'A quiet hour just for you|Massage and warm tea, $70.|Book a time'],
      ['lcenter', 'rose', 'Beauty cover', C + ' ' + N, 'flower lipstick polish', 'Your Beauty Studio|Hair, nails and skin'],
      ['lphoto', 'berry', 'Beauty video', W, 'lipstick', 'My 5 minute look|For busy mornings']
    ]],
    health: ['Health and care', ['PO', 'BA', 'PF'], [
      ['disc', 'sky', 'Dentist', F, 'tooth', 'Time for a check-up?|Gentle care for the whole family.|Book a visit'],
      ['list', 'mint', 'Healthy habits', F, 'apple', 'Small healthy habits', 'Drink more water;Walk 20 minutes;Sleep 8 hours;Eat something green'],
      ['card', 'teal', 'Clinic', F, 'steth', 'Care close to home|Same day visits, Monday to Friday.|Call 555-0100'],
      ['split', 'rose', 'Blood drive', F, 'drop', 'Give blood, save lives|Thursday, 9 AM to 3 PM, City Hall|Sign up'],
      ['chat', 'sky', 'Health question', S, 'steth', 'Ask the nurse', 'How often should I see a dentist?;Most people do well with twice a year.'],
      ['wave', 'lilac', 'Mind matters', F, 'lotus sprig', 'It is okay to rest|You do not have to do it all today.'],
      ['photo', 'mint', 'Home care', F, 'hands', 'Care that feels like family|Help at home, a few hours or all day.|Talk to us'],
      ['lsplit', 'sky', 'Clinic cover', C + ' ' + N, 'plus', 'Your Clinic|Open Monday to Saturday|555-0100'],
      ['lart', 'mint', 'Health video', W, 'heart', 'Sleep better tonight|3 simple changes']
    ]],
    school: ['School and courses', ['BA', 'LG', 'PO'], [
      ['wave', 'sun', 'Back to school', F, 'pencil book', 'Back to school|New books, new friends, new start.'],
      ['card', 'navy', 'Graduation', V, 'gradcap', 'I did it!|Join us to celebrate, Saturday at 2 PM.|Class of 2027'],
      ['note', 'sky', 'Homework help', F, 'pencil', 'Homework help|Math, reading and science, ages 7 to 14.|First hour free'],
      ['list', 'cream', 'Study tips', S, 'book', 'Study smarter', 'One subject at a time;Phone in another room;Short breaks;Test yourself;Sleep on it'],
      ['trio', 'mint', 'Course steps', F, 'laptop pencil gradcap', 'Learn at your own pace||Start today', 'Watch;Practice;Finish'],
      ['corner', 'plum', 'Online class', F, 'laptop', 'Learn it this weekend|Live online class with a real teacher.|Save your seat|New course'],
      ['tiles', 'sky', 'School photos', S, 'apple book', 'A great week in class|Look what we made.'],
      ['fly', 'sun', 'School open day', G, 'book', 'Come see our school||Call 555-0100', 'Meet the teachers;See the classrooms;Free snacks;Fun for kids'],
      ['lrays', 'sun', 'Lesson video', W, 'bulb', 'Learn this in 10 minutes|Lesson 1'],
      ['lcenter', 'mint', 'School cover', C + ' ' + N, 'pencil apple book globe', 'Your School|Where good days start'],
      ['ltube', 'sky', 'Teaching channel', 'ytb', 'pencil book globe apple bulb laptop', 'Your Lesson Channel|Learn something small every day']
    ]],
    kids: ['Kids and family', ['BA', 'LG', 'PA'], [
      ['pattern', 'sky', 'Story time', F, 'moon star book', 'Story time|Every Saturday at 10 AM.|Bring a pillow'],
      ['retro', 'mint', 'Play day', F, 'sun', 'Come out and play|Games in the park, ages 3 to 8.|Sunday, 2 PM'],
      ['disc', 'lilac', 'Baby is here', V, 'bottle', 'Hello, little one|Mia Rose, born May 3, 7 pounds of joy.'],
      ['list', 'sun', 'Chore list', O + ' flyer', 'star', 'My jobs today', 'Make my bed;Feed the dog;Put toys away;Brush my teeth;Read one book'],
      ['flags', 'peach', 'Family day', F, 'icecream balloons', 'Family fun day|Face paint, music and ice cream.|Free for all'],
      ['wave', 'lime', 'Summer camp', F, 'tent mountain', 'Summer camp|Five days outside, ages 8 to 12.|Sign up now'],
      ['lcenter', 'sky', 'Daycare cover', C + ' ' + N, 'sun star balloons cloud', 'Your Daycare|Happy days, safe hands'],
      ['lart', 'sun', 'Kids video', W, 'rocket', 'Rainy day fun|10 easy games']
    ]],
    church: ['Church and community', ['PF', 'PO', 'GV'], [
      ['photo', 'sand', 'Sunday service', F, 'church', 'You are welcome here|Sundays at 10 AM, 12 Hill Road|Come as you are'],
      ['disc', 'night', 'Prayer night', F, 'candle', 'A quiet evening of prayer|Wednesday at 7 PM. All are welcome.'],
      ['speech', 'navy', 'Verse', S, 'book', 'Love is patient, love is kind.|1 Corinthians 13:4'],
      ['list', 'stone', 'This week at church', F, 'church', 'This week', 'Sunday  10 AM service;Tuesday  Choir;Wednesday  Prayer;Friday  Youth night'],
      ['split', 'mint', 'Food drive', F, 'hands', 'Fill a bag, feed a family|Drop off cans and dry food until Friday.|12 Hill Road'],
      ['corner', 'peach', 'Volunteers needed', F, 'hands', 'Two hours can change a day|We need drivers, cooks and friends.|Sign up|Volunteer'],
      ['card', 'forest', 'Fundraiser', F, 'piggy', 'Help us reach $5,000|Every dollar goes to the new playground.|Give today'],
      ['lcenter', 'sand', 'Church cover', C + ' ' + N, 'church candle sprig', 'Your Church|Sundays at 10 AM'],
      ['lart', 'night', 'Message video', W, 'candle', 'Hope for hard days|Sunday message']
    ]],
    travel: ['Travel', ['PA', 'RI', 'AB'], [
      ['wave', 'sky', 'Beach trip', F, 'palm umbrella', 'Take me to the sea|Five days, four nights, from $399.|Book your trip'],
      ['full', 'ink', 'Travel photo', S, 'plane', 'The view was worth the walk|Tell the story behind the photo.||Day 3'],
      ['list', 'cream', 'Packing list', S, 'suitcase', 'Pack this, not that', 'Passport;Chargers;Sun cream;One warm layer;Small first aid kit'],
      ['corner', 'teal', 'Fly away', F, 'plane', 'Where to next?|Flights, hotels and tours in one place.|Ask us|Travel agent'],
      ['polar', 'sand', 'Trip memories', S, 'camera', 'Three days in the hills|Good food, muddy boots, no signal.'],
      ['retro', 'peach', 'Camping', F, 'tent', 'Sleep under the stars|Tents, fires and quiet mornings.|Open May to October'],
      ['trio', 'mint', 'Trip plan', S, 'plane palm camera', 'A perfect weekend', 'Fly on Friday;Beach on Saturday;Photos on Sunday'],
      ['lphoto', 'teal', 'Travel video', W, 'plane', '48 hours in one city|What we saw and spent'],
      ['lcenter', 'sky', 'Travel cover', C + ' ban', 'plane palm suitcase globe', 'Your Travel Company|Trips made simple'],
      ['ltube', 'teal', 'Travel channel', 'ytb', 'plane globe suitcase palm camera mountain', 'Your Travel Channel|A new place every month']
    ]],
    pets: ['Pets', ['BA', 'LG', 'PO'], [
      ['disc', 'peach', 'Dog walker', F, 'dog', 'Happy walks, happy dogs|Daily walks in your area.|Call 555-0100'],
      ['wave', 'mint', 'Pet wash', F, 'dog bone', 'Bath day!|Wash, trim and nails from $35.|Book a bath'],
      ['arch', 'cream', 'Find me a home', S, 'paw', 'Hi, I am Biscuit|Two years old, loves kids and naps.|Adopt me'],
      ['corner', 'lilac', 'Cat sitter', F, 'cat', 'Away for the weekend?|We feed, play and send photos.|Ask about dates|Pet sitting'],
      ['photo', 'sun', 'Lost pet', F, 'paw', 'Lost dog|Brown and white, blue collar, answers to Max.|Call 555-0100', '', 'AB'],
      ['pattern', 'sky', 'Pet shop', F, 'fish cat dog', 'For all your best friends|Food, toys and beds.|Open 9 to 6'],
      ['lart', 'peach', 'Pet cover', C + ' ' + N, 'dog', 'Your Pet Shop|Food, toys and grooming|555-0100'],
      ['lbig', 'lilac', 'Pet video', W, 'cat', 'Why cats do this|A vet explains']
    ]],
    auto: ['Cars and delivery', ['AN', 'AB', 'PO'], [
      ['corner', 'ink', 'Car repair', F, 'car', 'Back on the road by five|Brakes, oil, tires and more.|Call 555-0100|Car repair'],
      ['wave', 'sky', 'Car wash', F, 'car drop', 'Shiny in ten minutes|Wash and dry, $12.|Open every day', '', 'BA'],
      ['board', 'white', 'Garage prices', E + ' flyer', 'car wrench', 'Honest prices||Call 555-0100', 'Oil change=$45;Brake check=$30;Tire change=$60;Full service=$180'],
      ['split', 'sun', 'Moving help', F, 'truck', 'Moving? We carry it all|Two people and a truck, $90 an hour.|Get a price'],
      ['photo', 'navy', 'Car for sale', F, 'key', 'For sale, $8,500|2018, one owner, 60,000 miles.|Call 555-0100'],
      ['list', 'cream', 'Car checklist', S, 'car', 'Before a long drive', 'Tire pressure;Oil and water;Lights;Spare tire;Snacks', 'PO'],
      ['lbig', 'ink', 'Garage sign', N + ' ' + W, 'car', 'Car repair|555-0100, open 7 days'],
      ['lart', 'sky', 'Movers cover', C, 'truck', 'Your Moving Company|Local and long distance|555-0100']
    ]],
    tech: ['Tech and online', ['PO', 'MO', 'JB'], [
      ['disc', 'lilac', 'New app', F, 'phone', 'Now on your phone|Book, pay and chat in one place.|Get the app'],
      ['corner', 'night', 'New website', F, 'laptop', 'Our new website is here|Faster, simpler, open all night.|Take a look|New'],
      ['list', 'white', 'Stay safe online', S, 'shield', 'Stay safe online', 'Use long passwords;Turn on 2 steps;Check the sender;Update your phone'],
      ['split', 'navy', 'Launch day', F, 'rocket', 'We are live!|Thank you for waiting with us.|Try it free'],
      ['trio', 'sky', 'How the app works', F, 'phone calendar star', 'Book in one minute||Try it now', 'Open the app;Pick a time;All set'],
      ['chat', 'mint', 'Computer help', S, 'laptop', 'Tech made simple', 'Why is my laptop so slow?;Often it is full. We can clean it up in a day.'],
      ['lsplit', 'night', 'Tech video', W, 'laptop', 'Stop doing this on your phone|3 settings to change now'],
      ['lcenter', 'lilac', 'Tech cover', C, 'rocket laptop phone bulb', 'Your Company|Simple tools for busy people'],
      ['ltube', 'night', 'Tech channel', 'ytb', 'laptop phone rocket bulb shield star', 'Your Tech Channel|Made simple, every week']
    ]],
    money: ['Money and office', ['PO', 'PF', 'MO'], [
      ['list', 'forest', 'Saving tips', S, 'piggy', 'Save without trying', 'Pay yourself first;Cook one more meal;Cancel one plan;Round up change'],
      ['disc', 'mint', 'Tax time', F, 'calendar', 'Tax time, no stress|Bring your papers. We do the rest.|Book a time'],
      ['offer', 'navy', 'Big result', S, 'chart', 'More calls in 90 days|Put your own true number here.', '42%'],
      ['corner', 'white', 'Insurance', F, 'umbrella', 'Covered, rain or shine|Home, car and life, from one team.|Get a quote|Insurance'],
      ['chat', 'stone', 'Money question', S, 'coin', 'Money made simple', 'How much should I save?;Start small. Even $10 a week adds up.'],
      ['card', 'navy', 'Meeting notice', F, 'clock', 'Team meeting|Monday at 9 AM, big room upstairs.|Bring one idea|Reminder'],
      ['lart', 'forest', 'Money video', W, 'piggy', 'Save $1,000 this year|The easy way'],
      ['lsplit', 'white', 'Office cover', C + ' ban', 'chart', 'Your Company|Clear advice you can use|555-0100']
    ]],
    shop: ['Fashion and shop', ['AF', 'MO', 'PF'], [
      ['mag', 'sand', 'New collection', S, 'dress', 'The summer edit|Light fabrics, easy shapes.||New in'],
      ['tiles', 'rose', 'Outfit photos', S, 'dress bag', 'Pick your favorite|Tell us, one or two?'],
      ['disc', 'peach', 'New T-shirts', F, 'shirt', 'Soft, simple, made to last|Six colors, all sizes.|Shop now'],
      ['side', 'berry', 'Shop news', F, 'dress bag shirt', 'New things every Friday|Come early, sizes go fast.|12 Main Street'],
      ['arch', 'gold', 'Handmade', S, 'bag', 'Made by hand, one by one|Each piece takes two days.|Order yours'],
      ['type', 'ink', 'Drop day', F, 'shirt', 'Friday. 6 PM. Do not blink|Only 100 made.', '', 'AN'],
      ['lphoto', 'sand', 'Shop cover', C + ' ' + N, 'bag', 'Your Shop|Clothes for real life|Open daily'],
      ['lcenter', 'rose', 'Haul video', W, 'dress shirt bag', 'What I really wear|Honest closet tour']
    ]],
    music: ['Music and podcast', ['BB', 'RI', 'AN'], [
      ['disc', 'plum', 'New episode', S, 'mic', 'New episode|What I learned from my first year in business.|Listen now|Episode 12'],
      ['split', 'ink', 'Podcast guest', S, 'mic', 'This week: Alex Reed|On work, rest and starting over.|Out Thursday'],
      ['retro', 'teal', 'Band night', F, 'note', 'Live music tonight|Three bands, one small room.|Doors at 7'],
      ['full', 'ink', 'New song', S, 'note', 'New song out now|Turn it up and tell a friend.||Your name'],
      ['speech', 'plum', 'Podcast quote', S, 'mic', 'Start small, but start today.|From episode 12|Listen to the full talk'],
      ['pattern', 'sun', 'Music lessons', F, 'note mic', 'Music lessons|Piano, guitar and voice, all ages.|First one free'],
      ['lsplit', 'plum', 'Podcast video', W, 'mic', 'The talk everyone needs|Episode 12'],
      ['lrays', 'teal', 'Music cover', C + ' ban', 'note', 'Your Band|New songs and live shows'],
      ['ltube', 'plum', 'Podcast channel', 'ytb', 'mic note star horn', 'Your Podcast|New talks every Thursday']
    ]],
    quotes: ['Quotes and thoughts', ['PF', 'AF', 'PA', 'MO', 'GV'], [
      ['frame', 'sand', 'Quiet quote', S, 'sprig', 'Slow is still moving|Your name'],
      ['disc', 'sky', 'Cloud quote', S, 'cloud', 'Let it be easy today'],
      ['type', 'peach', 'Loud quote', F, 'star', 'Do it scared', '', 'AN'],
      ['wave', 'night', 'Night quote', S, 'moon star', 'Rest is part of the work'],
      ['corner', 'lime', 'Growing quote', S, 'plant', 'Grow at your own speed|No one checks a tree with a clock.'],
      ['note', 'rose', 'Note to self', S, 'heart', 'Note to self|You have done hard things before.', '', 'PM'],
      ['rays', 'sun', 'Sunny quote', S, 'sun', 'Good things take a little light'],
      ['card', 'lilac', 'Kind words', S, 'flower', 'Be kind, it is free|And it comes back around.'],
      ['seal', 'mint', 'Tiny reminder', S, 'coffee', 'You are doing fine|Really|A tiny reminder'],
      ['retro', 'cream', 'Seventies quote', S, 'flower', 'Bloom anyway', '', 'RI']
    ]],
    review: ['Reviews and thanks', ['PF', 'PO', 'PA'], [
      ['speech', 'navy', 'Five stars', S, 'house', 'They showed up when they said they would.|Customer name, town|Thank you!'],
      ['speech', 'mint', 'Kind review', S, 'heart', 'I will tell all my neighbors.|Customer name, town|We love this'],
      ['speech', 'tomato', 'Bold review', S, 'star', 'Worth every dollar.|Customer name, town|5 out of 5', '', 'AB'],
      ['arch', 'stone', 'Review with photo', S, 'star', 'So easy from start to end|Customer name, town'],
      ['card', 'sun', 'Leave a review', F, 'star', 'How did we do?|Your words help other people find us.|Leave a review'],
      ['wave', 'rose', 'Thank you', V, 'heart flower', 'Thank you!|For trusting us with your home.'],
      ['rays', 'teal', 'Milestone', S, 'trophy', '1,000 happy customers|We could not have done it without you.'],
      ['chat', 'peach', 'Customer message', S, 'phone', 'A message that made our day', 'Just wanted to say it looks amazing!;Thank you! That means a lot to the whole team.'],
      ['lcenter', 'sun', 'Thank you card', 'post fbc mail lnk', 'heart star flower', 'Thank you!|For choosing Your Business']
    ]],
    tips: ['Tips and news', ['PO', 'BA', 'AB', 'OS'], [
      ['side', 'navy', 'Good to know', F, 'bulb clock star', 'One small thing to know today|Write the tip here in one or two lines.|Save this'],
      ['list', 'peach', 'Do this first', S, 'bulb', 'Do this first', 'Write the first step;Write the second step;Write the third step;Write the last step'],
      ['corner', 'tomato', 'Big news', F, 'horn', 'We have big news|Say it here in one short line.|Read more|News'],
      ['disc', 'lime', 'Green tip', S, 'recycle', 'Small swap, big change|Bring your own bag, every time.'],
      ['note', 'lilac', 'Reminder', F, 'clock', 'Do not forget|Clocks change this Sunday.'],
      ['chat', 'cream', 'Question and answer', S, 'bulb', 'You asked', 'Write the question here;Write a short, clear answer here.'],
      ['card', 'teal', 'New hours', F + ' tent', 'clock', 'We have new hours|Monday to Friday 8 to 6, Saturday 9 to 1.|From June 1'],
      ['photo', 'white', 'Local news', S, 'horn', 'Headline of the story|One line that tells people why it matters.'],
      ['lart', 'peach', 'Tip video', W, 'bulb', 'I wish I knew this sooner|Watch before you start'],
      ['lbig', 'navy', 'News video', W, 'horn', 'It finally happened|Here is what it means'],
      ['ltube', 'peach', 'Tips channel', 'ytb', 'bulb star clock heart', 'Your Channel|Small tips, big difference']
    ]]
  };
  const NEW = { pin: ['Pinterest pin', 1000, 1500, 96, 'Social posts'], lnk: ['Link picture, Facebook and LinkedIn', 1200, 628, 96, 'Social posts'], lic: ['LinkedIn cover', 1584, 396, 96, 'Covers'], xh: ['X cover', 1500, 500, 96, 'Covers'], mail: ['Email header', 1200, 400, 96, 'Covers'], slide: ['Presentation slide', 1920, 1080, 96, 'Business'], logo: ['Logo', 1000, 1000, 96, 'Business'], invo: ['Invoice or estimate', 2550, 3300, 300, 'Business'], letter: ['Letterhead', 2550, 3300, 300, 'Business'], cv: ['Resume', 2550, 3300, 300, 'Business'], plan: ['Planner or schedule', 3300, 2550, 300, 'Business'], label: ['Round label or sticker, 3 in', 900, 900, 300, 'Print'], post: ['Postcard, 6 x 4 in', 1800, 1200, 300, 'Print'], tent: ['Table sign, 4 x 6 in', 1200, 1800, 300, 'Print'], hanger: ['Door hanger, 4.25 x 11 in', 1275, 3300, 300, 'Print'] };
  const OLDTOP = { roof: 'project steps work phone service', estate: 'listed house', sale: 'price product sale gift2', hire: 'hiring', event: 'party grand event visitor', party: 'invite bday', wedding: 'formal', winter: 'holiday', review: 'review', quotes: 'pill quote', tips: 'tips fact alert thisor list', food: 'menu', money: 'cside cline cphoto cround cbold cback vphoto vsoft badge award award2 prices team', shop: 'gift' };
  const papers = window.PAPERS;
  const first = window.TPL; window.TPL = h => {
    const a = first(h), K = window.LAYS(h), USES = {}, order = ['igp', 'igs', 'fbp', 'sty', 'fbs', 'pin', 'lnk', 'fbc', 'lic', 'xh', 'mail', 'ytb', 'yt', 'card', 'cardv', 'logo', 'slide', 'invo', 'letter', 'cv', 'plan', 'badge', 'price', 'gift', 'cert', 'flyer', 'poster', 'post', 'inv', 'hanger', 'tent', 'label', 'sign', 'ban'];
    for (const k of order) USES[k] = a.USES[k] || NEW[k];
    const T = {}, TOP = {};
    for (const [k, [name, fonts, rows]] of Object.entries(TOPICS)) rows.forEach((r, i) => {
      const [lay, pal, title, us, art, say, more = '', font] = r, [hh, s, b, kk] = say.split('|'), id = `${k}-${i}`, list = more.includes(';') || more.includes('='), f = K.FN[more] ? more : font || fonts[i % fonts.length], t = { a: art.split(' '), h: hh, s, b, k: kk, f, l: list ? more.split(';') : [], n: list ? '' : more };
      T[id] = [title, (W, H, u) => { const e = K.env(W, H, u, P[pal]), o = K.LAY[lay](e, t), g = { PA: 26, GV: 20 }[t.f] || 0; if (g) (o.st || []).forEach(q => { if (q[0].length > 1) q[2] += g * u; }); return { bg: e.bg, ...o }; }, us.split(' ')]; TOP[id] = k;
    });
    for (const [id, [title, us, top, fn]] of Object.entries(papers ? papers(K, P) : {})) { T[id] = [title, fn, us.split(' ')]; TOP[id] = top; }
    for (const [k, l] of Object.entries(OLDTOP)) for (const t of l.split(' ')) TOP[t] = k;
    // the sizes: the new designs go in turns by topic, so the first ones you see are all different
    const LIST = Object.fromEntries(order.map(u => { const l = Object.keys(T).filter(t => T[t][2].includes(u)), by = {}; l.forEach(t => (by[TOP[t]] ||= []).push(t)); const out = [], g = Object.values(by); for (let i = 0; g.some(x => x[i]); i++) g.forEach(x => x[i] && out.push(x[i])); return [u, [...out, ...(a.LIST[u] || [])]]; }));
    const TOPS = Object.fromEntries([...Object.entries(TOPICS).map(([k, v]) => [k, v[0]]), ['paper', 'Business papers']]);
    return { USES, LIST, T: { ...a.T, ...T }, TOP, TOPS };
  };
})();
