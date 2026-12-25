# Ipek's Games

Educational web games for Ipek, learning in Turkish and English.
Every game works on phones, tablets and desktops, uses touch controls and opens in English by default and can be switched to Turkish (TR) with the
EN/TR toggle (Ice Cream Shop is Turkish only; Little House and the six games built on `ortak/` start in Turkish).

**Play:** https://sguven.github.io/ipek-oyunlari/

## Games

| Folder | Game | What it practises |
|---|---|---|
| `minik-kasif/` | Little Explorer Ipek | Counting, colours, shapes |
| `unicorn/` | Ipek & Sparkle's Rainbow | Patterns, more or less, shadows |
| `kelebek/` | Ipek's Butterfly Garden | Catching, colour hunt, counting, teaching a robot |
| `araba/` | Ipek's Car Trip | 3D ride (dragon or car) over the highway bridge, around Köprüköy village and back across the historic Çeşnigir Bridge |
| `cesnigir/` | Ipek's Çeşnigir Tour | Stand-alone 3D tour of the Çeşnigir Bridge |
| `yardim/` | Ipek's Helping Village | Helping friends, sharing fairly, tidying up |
| `boyama/` | Ipek's Coloring Book | Painting with colours, brush and stamps; saving pictures |
| `zeka/` | Ipek's Brain Games | Memory cards, jigsaws, robot paths, odd one out, ordering |
| `veteriner/` | Ipek's Animal Hospital | Pretend vet for the youngest: drag or tap tools to make five sick animals feel better, no reading needed |
| `direksiyon/` | Ipek at the Wheel | Easy driving for the youngest: pick a car and a place, steer into the stars with big arrows, find the asked balloon colour, stop at the traffic light, honk at animals on the road, no reading needed |
| `agac/` | Ipek's New Year Tree | Decorating a pine tree for a 4-year-old: a voice asks for an ornament by colour, shape, number, size or what comes next in a row; a wrong tap is never punished, no reading needed |
| `sayi-treni/` | Ipek's Number Train | Numbers 1 to 20 for a 4-year-old on a map of 20 stations (a finished station opens the next number). Each number is taught three ways: seeing (meet the number in ten-frame wagons, write it with a finger, match it to a dot card), hearing (count by touch, count drum beats, find the number you hear) and thinking (more or fewer, one more / one less, adding two wagons, the missing number). Stars, points, badges and saved progress; one calm recorded Turkish voice that never talks over itself; no reading needed |
| `evcilik/` | Ipek’s Little House | Rotatable 3D play sets with nine animated activities, Turkish voice clips, stars and an illustrated fallback |
| `kukla/` | Puppet Theatre | Drag the bear, dance and replay a 20-second puppet show |
| `dondurma/` | Ipek’s Ice Cream Shop | Five illustrated orders and a free-play sundae, with recorded Turkish prompts, touch controls and animated hints |
| `saklambac/` | Ipek’s Hide & Seek | Tap or hold to count to 5, 7 or 10. Look for Ece, Can and Defne in three illustrated scenes. Replays move every child. The Turkish version reuses Number Train’s voice clips. |
| `bade/` | Ipek & Bade | Stroke Bade, feed her, help her jump and play with a ball of yarn to earn a star. Tuck her in under a blanket, pet her as she naps and scoop her litter box. |
| `konusan-kedi/` | Pofi the Talking Cat | Talk and Pofi repeats it in a higher, funny voice (microphone; nothing is saved or sent). Pet, tickle, tap the nose, feet or tail, feed fish, milk, cupcakes and strawberries, dance and pop bubbles. No reading needed |
| `jimnastik/` | Ipek’s Gym | First gymnastics moves for a 4-year-old with Coach Bade the cat: watch a move, do it together and count. Seven stations: body parts, colours and “first, then” on the mats, the number line to 20 on the beam, counting jumps on the trampoline, matching poses and shadows, drawing shapes and numerals with a ribbon, and remembering the order of a show; then she makes her own show. Moves that need a grown-up (forward roll, cartwheel) say so. No reading needed |
| `hayvan-jimnastik/` | Animal Gym School (Hayvan Jimnastik Okulu) | Four short games with animals for a 4-year-old, Turkish voice only: who is it (first sounds), who lives where and eats what (checked facts), line up patterned mats so the animal can cross, and build your own show with outfit, stage, music and moves. Multi-file ES modules, works offline. Pictures are AI-generated with the open SDXL-Turbo model (Powered by Stability AI); known limits are listed in `hayvan-jimnastik/README.md`. No reading needed |
| `orkestra/` | Ipek's Orchestra | Listening and music for a 4-year-old with six animals and six instruments: find the instrument behind the curtain, high or low, repeat a melody that grows, play "Twinkle, Twinkle" with glowing keys, or lead the band freely. No reading needed |
| `bahce/` | Ipek's Little Garden | How a plant grows: dig, sow, give water (not a sock!), let the sun out, a bee visits, count the harvest, then put seed, sprout and plant in order. The soil is cut open so roots and carrots can be seen. Five plants. No reading needed |
| `hava/` | What's the Weather? | Sun, rain, snow and wind: look out of the window, choose clothes that fit and hear why, then play outside (sandcastle, puddles, snowman, kite). No reading needed |
| `yuzer-batar/` | Float or Sink? | First science: guess, drop things into the tank and see. An orange floats only with its peel on; dough sinks as a ball and floats as a boat. No reading needed |
| `duygular/` | Feelings Friends | Happy, sad, angry, surprised, scared, sleepy: find the friend, see what happened and help (a hug, deep breaths, a lamp, a blanket), then make faces in a mirror. No reading needed |
| `ingilizce/` | English with Coco (Koko ile İngilizce) | First English for a Turkish-speaking 4-year-old. Coco the parrot speaks only English (natural recorded voice), a Turkish mother voice explains what to do. 30 words in six places: animals (with real animal sounds), colours, food, body, moves and numbers 1-5. Each word is met, found by listening, used (feed Coco, pop balloons, light candles, move along) and said after Coco; a birthday party mixes them, missed words first. Nothing is recorded or judged. No reading needed |

Folder names are Turkish because they are part of each game's web address.
`index.html` at the root is the home page with a card for each game.

## How it's built

- Each game opens from its own `index.html` (HTML, CSS and JavaScript), with a
  `manifest.webmanifest` so it can be added to a home screen.
- Bade moves in real time using WebGL 2. `bade/motion.js` controls the joints,
  `bade/cat-mesh.js` builds the posed surfaces, and `bade/cat-gl.js` draws the fur,
  eyes and whiskers. The body wears two photos, `bade/sit.webp` and `bade/stand.webp`; the outline
  tables in `cat-mesh.js` fit the mesh to them, so change both together. Browsers without WebGL 2 load the pre-rendered animation packs.
- Ipek’s Gym draws İpek with a small skeleton: `jimnastik/rig.js` holds the poses (joint angles) and the moves,
  `hall.js` the gym and Coach Bade, `lines.js` every sentence, `game.js` the stations. A new move needs a pose, an
  entry in `MOVES` and its words in `lines.js`.
- `orkestra/`, `bahce/`, `hava/`, `yuzer-batar/`, `duygular/` and `ingilizce/` share one engine: `ortak/motor.js` (header, recorded voice, questions,
  hints, stars), `ortak/motor.css` and `ortak/cizim.js` (the animals with six feelings, and İpek). Each game adds its own `lines.js`
  (every sentence by id, Turkish and English) and `game.js` (its pictures and story). A change in `ortak/` touches all six.
  In `ingilizce/lines.js` the sentences under `ing` are always spoken in English, whatever the chosen language; the animal
  recordings in `ingilizce/ses/` are for non-commercial use (`ses/KAYNAK.md`).
- These six games are hidden on the home page for now (`hidden:true` on their cards in the root `index.html`); their own addresses work.
- Recorded voice lines live in each game's `audio/` folder, listed in `audio/manifest.json`.
  Turkish clips are in `audio/kadin/` (manifest `clips`), English clips in `audio/en/` (manifest `en`); both map the
  exact sentence to its file, so a changed sentence needs a new clip. Turkish: `python3 tools/ses-anne.py <game> "Cümle."`
  (warm mother voice); English: `SES_LANG=en python3 tools/ses-uret.py <game> "Sentence."`. The device voice is only a fallback.
- `zeka/index.html` is generated: `zeka/build.py` combines `zeka/src.html` with the jigsaw
  pictures and sound engine from the Coloring Book. Edit `src.html`, then run
  `python3 zeka/build.py`.
- The site is published with GitHub Pages from the root of `main`; there's no build step for the
  other games.

- `ebeveyn/` is the parents' page (time played per day and per game, and the stage reached). It opens from the small lock on the
  home page behind an addition question. `ebeveyn/kayit.js`, loaded by every game, counts time while the game is on screen and
  stops after 90 seconds without a touch; stages are read from each game's own save by `ebeveyn/oyunlar.js`. Everything stays in
  this browser's localStorage (`ipek-ebeveyn-v1`). The list of games comes from the cards in the
  root `index.html`, so a new card shows up by itself.
  The page also tells parents what every game is about and what it practises, hidden games included (`ebeveyn/ozetler.js`).
  Parents can hide or show any card there; the choice is kept on that device (`ipek-gizli-v1`) and wins over `hidden:true` in the card
  list, which only means "hidden until a parent turns it on". `hayvan-jimnastik/sw.js` caches `kayit.js`, so bump
  its `VERSION` when `kayit.js` changes.

## Adding a game

1. Make the game's folder with its `index.html`, and add its card to both languages in the root `index.html` and a row to the table above.
2. **Connect it to the parents' page:** run `node tools/ebeveyn-kayit.js` (adds the time counter to every game that lacks it) and call
   `window.ipekKayit?.asama(done, total)` in the game whenever a level or step is finished.
3. **Write its summary for parents (required):** add the game to `ebeveyn/ozetler.js` in Turkish: `konu` (what it is about, a few words) and
   `fayda` (what the child does and practises, one or two short sentences, only what the game really does).
4. Run `node tests/ebeveyn-test.js`. It fails for any game that isn't connected or has no summary.

## Tests

Automated Playwright tests play each game by touch at several phone, tablet and desktop sizes and
check layout, sound, rewards, both languages and console errors.

```bash
cd tests
npm install
npm test                  # main test run + butterfly garden
node run-tests.js --quick # faster pass
node run-tests.js --game=minik-kasif
node araba-test.js        # each game also has its own test file
node veteriner-test.js    # Animal Hospital
node direksiyon-test.js   # Ipek at the Wheel
node agac-test.js         # New Year Tree
node sayi-test.js         # Number Train
node evcilik-test.js      # Little House
node dondurma-test.js    # Ice Cream Shop
node bade-test.js          # Ipek & Bade
node ebeveyn-test.js       # Parents' page and time counter
node jimnastik-test.js     # Ipek's Gym
node ortak-test.js         # Orchestra, Little Garden, Weather, Float or Sink, Feelings, English with Coco
node --test saklambac-test.js # Hide & Seek rules and assets (Node only)
```

Screenshots from a run are written to `tests/out/` (git-ignored).
