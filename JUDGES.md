# CleanCheck: proof for the judges

Track 1: Environment · Falcon Labs

**Open this first:** https://ahmedalnidawi.github.io/liwa-camp-checkout/

## See it work in two minutes

1. Open the live site and tap **Check a photo now**. Choose `test-photo.jpg` from this repository, or photograph any bottle, can or bag on the ground. The first time, the AI downloads about 32 MB.
2. Watch it light up and count what it found. Tap the photo to add something it missed, or tap the cross to remove a mistake.
3. For the whole checkout, tap **Try the full app** and follow the dark green box above the phone. After the pick-up list, scan again with **Clean site**, send it to the ranger, then play the ranger and approve it.

No time? `Working-core-demo.mp4` is a one-minute screen recording of the same thing.

## What is real and what is not

| Part | Status |
|---|---|
| AI check on your own photo | **Real.** Three models run live in your browser |
| Adding or removing items by hand | **Real**, and the ranger sees the corrected picture |
| Camper checklist, pick-up list and re-scan | **Real** |
| Ranger sees both photos and approves or refuses | **Real**, but on the same page as the phone |
| Map, flagged sites and activity list for TM-A-014 | **Real**, they follow what you do |
| English and Arabic | **Real** |
| The three drawn sample scenes | Scripted results, for a quick demo |
| The other 29 campsites, groups, points and partner offers | Sample data |
| QR scan, location, deposit payment, cleaning crews | Simulated |
| Hours and money saved in the impact section | A calculator with numbers you can change, not measured |

## How it works

```mermaid
flowchart TD
  A["Camper takes a photo"] --> B["Page shrinks it to 640 x 640"]
  B --> C["litter-worker.js runs in the browser"]
  C --> D["Our litter model"]
  C --> E["Beach litter model"]
  C --> K["Bottle and cup model"]
  D --> F["Answers are combined and double marks removed"]
  E --> F
  K --> F
  F --> L["Items light up with numbers and close-ups"]
  L --> G["Camper adds what was missed and removes mistakes"]
  G -->|"Litter left"| H["List of what to pick up"]
  H --> A
  G -->|"Nothing left, or the AI is wrong"| I["Ranger sees arrival and leaving photos"]
  I -->|"Approves"| J["Deposit returned (simulated)"]
  I -->|"Sees litter"| H
```

Photos are never uploaded. There is no server, so everything stays in the browser.

## Technical notes

| File | What it does |
|---|---|
| `index.html` | The whole site. `detectImg` prepares the photo, `spot` shows what was found and lets people correct it, `settle` decides what happens to a campsite, `renderDash` draws the ranger's view |
| `litter-worker.js` | Loads the three models, runs them in the background and combines their answers |
| `litter-model-ours.onnx` | The model we trained |
| `litter-model-beach.onnx` | A ready-made beach litter model |
| `litter-model-bottles.onnx` | A ready-made model we use only for bottles and cups |
| `train_model.py` | How we trained ours, and on which photos |
| `browser-test.js` | Runs the whole checkout and prints PASS or FAIL |

**Run it yourself.** The AI needs the page to be on a web address, so opening the file directly is not enough:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

**Run the test:**

```
npm install playwright
npx playwright install chromium
node browser-test.js
```

## Evidence that it works

We tested the AI files used by the site in Chrome, on photos that were not used to train our model:

- Litter on a sandy beach: found in **194 of 200** photos (97%)
- Litter on streets and grass: found in **68 of 86** photos (79%)
- Clean desert photos: marked something by mistake in **14 of 200** (7%)
- Counting: in 57 beach photos with several items there were 209 items. It counted 155 before our testers' feedback and **191** after

"Found" means it marked at least one piece. It still counts messy piles too low, it often misses tiny things like cigarette ends, and we have not tested it on Liwa sand yet. The README has the full results and their limits. Feedback from people is in `Human-testing.md`.

## What is new here

- **The AI is never the judge.** It can only point at litter. A camper confirms, and a ranger decides. See `settle` in `index.html`.
- **A model trained for sand.** We trained it on street, grass and beach litter together, and added 300 clean desert photos so it learns that bare dunes are not litter. See `train_model.py`.
- **It adds up its doubts.** If the model is unsure whether something is a cup or a bottle, it still counts as litter. When it sees a clear group, it also counts the items it is less sure about. See `one` in `litter-worker.js`.
- **You can argue with it.** People tap the photo to add or remove items, and the ranger sees the corrected picture.
- **No server and no new hardware.** The check runs on the camper's own phone, and the photo stays there.

## What we did not make ourselves

We started from existing models and photo sets, and we used AI tools to help write the code and train the model. Everything is credited in the README.

## How the work went

- **10 December:** plan and problem
- **15 December:** first working version, tested with people
- **18 December:** step change after that feedback: new AI, camper checklist and ranger approval
- **19 December:** three more people tested it. One could not find the upload, one saw it count too few bottles, and one found the Arabic hard to read. We fixed all three the same day
