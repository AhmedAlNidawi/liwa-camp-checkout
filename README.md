<p align="center"><a href="https://ahmedalnidawi.github.io/liwa-camp-checkout/"><img src="docs/hero.jpg" alt="CleanCheck: find the litter before you drive away. Three phone screens show litter marked in a photo, items being ticked off, and the deposit coming back." width="100%"></a></p>

# CleanCheck

**CleanCheck shows campers the litter they left while they can still pick it up.** The camper photographs the ground, AI marks each item, and a ranger returns the deposit when the site is clean. It helps before, during and after the trip.

### [Open the app](https://ahmedalnidawi.github.io/liwa-camp-checkout/) · [Judges start here](JUDGES.md) · [Watch the demo](Working-core-demo.mp4) · [Problem, cost and pilot](docs/problem-and-plan.md)

Falcon Labs · Tatweer Hackathon Edition 2 · Track 1: Environment
**Team:** Obaid Alzaabi (team leader), Ahmed Al Nidawi, Mohamed Ali Al Remeithi

<img src="docs/screens.jpg" alt="Eight screens: the packing guide, the camp screen, litter marked in a photo, picking it up, the same spot clean, the ranger's check, the trip report, and the Arabic version" width="100%">

<sub>Weather and trip report numbers in this picture are examples.</sub>


## The problem

- More than 700,000 people came to the last Liwa International Festival.
- Before opening his camp in Liwa, one owner hired 60 people for two weeks to clear rubbish left by earlier campers.
- Plastic was packed in the stomachs of 300 camels examined in Dubai since 2008.

Litter is usually found after everyone has left, and by then nobody knows whose it was. Sources are in [problem-and-plan.md](docs/problem-and-plan.md#1-the-problem-in-al-dhafra).

## How it works

1. **Arrive.** Photograph the site first, so nobody blames you for old litter.
2. **Check.** Before leaving, photograph the ground. Our AI marks the litter on the phone, even without signal. With permission, Google Gemini looks closer and zooms in.
3. **Pick up.** Tap each item as it goes in the bag. Add what the AI missed, or remove a mark that is wrong.
4. **Prove it.** Photograph the same spot again. The app checks the ground, and whether it is the same place.
5. **Finish.** The ranger scans your QR pass with a second phone and gives you a code. The AI never returns a deposit by itself.

## The whole trip

| When | What the app does |
|---|---|
| **Before** | A packing list, the rules and fines in Al Dhafra, and live weather for Liwa with a warning on windy days |
| **At camp** | An arrival photo, steps to follow before leaving, the animals that live here, and emergency numbers |
| **Any time** | Report litter that isn't yours. The AI counts it, you add your location and share it |
| **Leaving** | The check, the pick-up list and the ranger's pass |
| **After** | A trip report: what your litter was made of, how it compares with your last trip, and **one thing to change next time**. The app reminds you at the start of the next trip |

The report needs no counting by hand. The AI already knows what was in the photo.

## What makes it different

| | |
|---|---|
| **Works with no signal** | Our own AI runs on the phone. After the first visit the app opens offline |
| **Trained for sand** | We trained a model on about 4,800 litter pictures and 300 of clean desert |
| **Two AIs** | Ours answers first. Gemini adds what it missed |
| **Hard to fake** | The online result is signed, so changed numbers are caught. Rangers also see if the place looks different |
| **No server for passes** | The result travels in the QR code from phone to phone |
| **Fair** | Campers are not blamed for litter that was already there |

## How well the AI works

We ran the live app on 80 of our test photos, picked at random, and counted how many of the labelled pieces it found:

| | Pieces really there | Our AI alone | Our AI and Gemini |
|---|---|---|---|
| 30 beach photos with several items | 106 | 70 (66%) | **91 (86%)** |
| 25 street and grass photos with several items | 109 | 39 (36%) | 44 (40%) |
| 25 clean desert photos | 0 | no false marks | 1 photo with a false mark |

Cluttered street photos are still hard: both AIs miss many tiny pieces there. After this test we changed the app to keep all of our own marks and to zoom in when it finds three or more items. We have not measured that version yet.

### The phone's AI alone

Tested in Chrome on 867 photos that were not used to train our model:

| Test | Result |
|---|---|
| Litter on a sandy beach | found in 194 of 200 photos (97%) |
| Litter on streets and grass | found in 68 of 86 photos (79%) |
| Wide shots where the litter looks small | found in 99 of 110 photos (90%) |
| Clean desert photos | something marked by mistake in 14 of 200 (7%) |
| Clean street and grass ground | marked by mistake in 10 of 120 (8%) |
| Beach sand with no labelled litter | marked in 18 of 91 (20%). Some of these were real scraps nobody had labelled |
| Wide beach shots with no labelled litter | marked in 28 of 60 (47%). Some of these were real scraps too |

Please read these numbers with care:

- "Found" means it marked at least one piece. Alone, it found 78% of the single items on the beach and only 39% on streets and grass.
- The beach photos come from the same collection as some of our training photos, so a new beach would probably score lower.
- We chose how strict the AI should be using these same photos. The wide shots are four photos joined together.
- We have not tested it on Liwa sand yet.

## Changes since Milestone 3

Since 15 December:

- **New AI.** We trained our own litter model, added two ready-made ones, and added a closer look with Gemini.
- **New app.** The camera is now the main button, after a tester could not find where to upload a photo.
- **The whole trip.** A camp guide, live weather, litter reports and a trip report with one tip for next time.
- **Better counting.** A tester saw it count too few bottles. The app now zooms in, and people can add items by hand.
- **New Arabic.** A tester found it hard to read, so we wrote it again in a clearer font.
- **A real second phone.** The ranger's side used to be on the same page. Now it works through a QR pass.
- **Arrival photo, same-place check and signed results**, so the system is fair and harder to cheat.
- **Works offline** after the first visit.
- **New proof.** [Sources, costs and a pilot plan](docs/problem-and-plan.md), and a test that runs the whole flow with two phones.

## What is not real yet

- The AED 100 deposit and the campsite number are for practice. No money moves.
- The ranger's 4-digit code is worked out on the phone, so someone who reads our code could find it. A real version needs ranger accounts and a small server.
- The signed result and the same-place check need internet. Without it the ranger sees "Not used" and "Not checked".
- We have not tested it at a real campsite in Liwa.

## Run it

```
python3 -m http.server 8000
```

Open http://localhost:8000. Opening the file directly is not enough, because the AI needs a web address. To run the test:

```
npm install playwright
npx playwright install chromium
node browser-test.js
```

## Files

| File | What it is |
|---|---|
| `index.html`, `src/` | The app. `src/app.js` is the check and the ranger, `src/trip.js` is the guide, weather and reports, `src/text.js` holds all the English and Arabic |
| `about.html` | The idea, the proof and the plan, inside the app |
| `litter-worker.js` | Runs the three AI models on the phone |
| `litter-model-ours.onnx`, `train_model.py` | The model we trained, and how |
| `litter-model-beach.onnx`, `litter-model-bottles.onnx` | The ready-made models |
| `gemini-worker.js` | The online check, on Cloudflare. The API key is a secret there and is not in this repository |
| `sw.js`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png` | Offline use, and adding the app to a home screen |
| `ort.wasm.min.js`, `ort-wasm.js`, `ort-wasm.wasm`, `qrcode.js` | Libraries that run the AI and draw the QR code |
| `browser-test.js`, `Automated-test-results.txt`, `test-photo.jpg` | Tests |
| `Human-testing.md` | What testers said and what we changed |
| `docs/` | Pictures, and the problem, cost and pilot |

## Credits

- Our model started from the YOLOv8n model in [Litter_Lens](https://github.com/kanakesh2006/Litter_Lens) by kanakesh2006
- Beach model and beach photos: [Cox's Bazar beach waste project](https://github.com/MDrakib-uddin/Cox_s-Bazar-Sea-Beach-Waste-Detection-using-YOLO11) by MDrakib-uddin (code MIT, photos CC BY 4.0). `test-photo.jpg` is from this set. We made the two sample photos by combining sand and litter from it
- Bottle and cup model: YOLO26n by [Ultralytics](https://github.com/ultralytics/ultralytics), trained by them on the COCO photo set (AGPL-3.0). All three models were made with Ultralytics YOLO (AGPL-3.0)
- Street and grass photos: [TACO](http://tacodataset.org/) by Pedro Proença and Pedro Simões, using the copy in [Trash-detection](https://github.com/mareckfrie/Trash-detection) by mareckfrie (CC BY 4.0). The 2,400 street pictures we trained on are varied copies of about 1,000 photos
- Clean desert photos: the desert folder of a public landscape photo set. We used them for training and testing only and do not share them here
- Online check: Google Gemini. Weather: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0)
- Rules and fines: [Gulf Today](https://www.gulftoday.ae/news/2026/01/02/al-dhafra-municipality-urges-public-to-avoid-fines-on-camping-in-public-places) and [Gulf News](https://gulfnews.com/living-in-uae/ask-us/abu-dhabi-cracks-down-on-littering-with-fines-up-to-dh4000-what-you-need-to-know-1.500040831). Emergency numbers: [the UAE government](https://u.ae/en/information-and-services/justice-safety-and-the-law/handling-emergencies)
- [ONNX Runtime Web](https://onnxruntime.ai/) by Microsoft (MIT), [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase (MIT), Alexandria font (SIL Open Font License)
