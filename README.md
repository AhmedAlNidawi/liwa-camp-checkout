# CleanCheck

Falcon Labs · Tatweer Hackathon 2026 · Track 1: Environment · Final submission

**Team:** Obaid Alzaabi (team leader), Ahmed Al Nidawi, Mohamed Ali Al Remeithi

**Live site:** https://ahmedalnidawi.github.io/liwa-camp-checkout/

**Judges:** start with [JUDGES.md](JUDGES.md)

## What it is

Litter at campsites is often found only after the campers have left. CleanCheck is a campsite checkout for Tal Moreeb, Liwa. Campers pay a refundable deposit when they arrive. Before they leave, they photograph the ground, AI marks the litter it can find, and a ranger approves the photo before the deposit goes back.

| | |
|---|---|
| What we protect | The sand and wildlife around Tal Moreeb |
| What threatens it | Bottles, cans, bags and wrappers left at temporary campsites |
| How we reduce it | Campers see what they left while they are still there and can pick it up |

## How it works

1. **Check in** at the site marker with a pretend AED 100 deposit.
2. **Photograph the site** on arrival and again before leaving.
3. **Three small AI models** check the leaving photo inside the browser. Each item lights up with a number and a close-up.
4. **The camper corrects it**: tap the photo to add something the AI missed, remove a mistake, or tick a short checklist.
5. **If there is litter**, the app lists what to pick up and the camper scans again.
6. **If nothing is left**, a ranger sees the arrival and leaving photos side by side and either approves the refund or says they can see litter.

The AI never returns a deposit by itself. The page works in English and Arabic.

## Try it

Open the live site and tap **Check a photo now**. Photograph a bottle, can or bag on the ground, or use `test-photo.jpg` from this repository. The first check downloads about 32 MB, so use Wi-Fi.

To see the whole checkout, tap **Try the full app** and follow the dark green box above the phone.

The AI does not run if you open `index.html` straight from a folder. It needs to be on a website.

## The AI

Three small models run in the browser, and their answers are combined.

1. **Our own model.** We took a street litter model and trained it further during the hackathon on about 4,800 pictures of litter on streets, grass and beach sand, plus 300 clean desert photos so it does not mistake dunes for litter. `train_model.py` shows exactly how.
2. **A ready-made beach litter model.** We only use its very sure answers.
3. **A ready-made everyday-objects model.** We only use it for bottles and cups, because a tester told us we counted too few bottles.

When there is clearly a group of items, the AI also counts the ones it is less sure about. When there is only one, it stays strict.

We tested the AI files used by the site in Chrome, on photos that were not used to train our model:

| Test | Result |
|---|---|
| Litter on a sandy beach | found in 194 of 200 photos (97%) |
| Litter on streets and grass | found in 68 of 86 photos (79%) |
| Wide shots where the litter looks small | found in 99 of 110 photos (90%) |
| Clean desert photos | something marked by mistake in 14 of 200 (7%) |
| Clean street and grass ground | marked by mistake in 10 of 120 (8%) |
| Beach sand with no labelled litter | marked in 18 of 91 (20%). Some of these were real scraps nobody had labelled |
| Wide beach shots with no labelled litter | marked in 28 of 60 (47%). Some of these were real scraps too |

**Counting.** These are photos that really have two or more items:

| | Really there | Counted before the tester's feedback | Counted now |
|---|---|---|---|
| 57 beach photos | 209 | 155 | 191 |
| 53 street and grass photos | 212 | 84 | 93 |

Please read these numbers with care:

- "Found" means it marked at least one piece of litter. It found 78% of the single items on the beach and 39% on streets and grass. Messy piles are still counted too low, and tiny things like cigarette ends are often missed. It can also give an item the wrong name, such as calling a stone a cup.
- The counts compare totals, so a few of the marks may be in the wrong place.
- The beach photos come from the same collection as some of our training photos, so a new beach would probably score lower.
- We chose how strict the AI should be using these same photos.
- The wide shots are four photos joined together.
- We have not tested it on Liwa sand yet.

This is why people can correct the AI, and why a ranger makes the final decision.

## What we changed after testing with people

**15 December.** Across our two projects we tested with six people we met on the street, none of them on our team. The ones who tried CleanCheck liked it, but wanted a bit more instruction. We added a guide that says what to tap at each step.

**19 December.** Three people tried the version with the new AI:

- One could not find where to upload a photo. **Check a photo** is now the first and biggest button.
- One loved seeing what the AI found, but it counted too few bottles. We improved the counting, added a bottle model, and turned the result into a reveal you can tap to correct.
- One found mistakes in the Arabic and found it hard to read. We rewrote the Arabic and made the text larger and clearer.

They have not tried the fixed version yet. Notes are in `Human-testing.md`.

## What is not real yet

- The QR scan, location, payments and cleaning crews are simulated.
- Results for the sample pictures are scripted. Only your own photos go through the AI.
- The phone and the ranger's dashboard are on the same page. A real version needs a server to send photos between them.
- The hours saved in the impact section come from a calculator with numbers you can change. They are not measured.

## Files

- `JUDGES.md`: proof, diagram and how to run it
- `index.html`: the prototype
- `litter-worker.js`: runs the three AI models in the browser
- `litter-model-ours.onnx`: the AI model we trained
- `litter-model-beach.onnx`: the ready-made beach model
- `litter-model-bottles.onnx`: the ready-made model we use for bottles and cups
- `train_model.py`: how we trained ours
- `ort.wasm.min.js`, `ort-wasm.js`, `ort-wasm.wasm`: the engine that runs the models
- `console.html`: an earlier concept screen, kept for reference
- `Working-core-demo.mp4`: a screen recording of the site, clicked through by a script
- `test-photo.jpg`: a photo to try the AI with
- `browser-test.js`: runs the whole checkout and prints PASS or FAIL
- `Automated-test-results.txt`: browser checks
- `Human-testing.md`: tester feedback and what we changed

## Credits

- Our model started from the YOLOv8n model in [Litter_Lens](https://github.com/kanakesh2006/Litter_Lens) by kanakesh2006
- Beach model and beach photos: [Cox's Bazar beach waste project](https://github.com/MDrakib-uddin/Cox_s-Bazar-Sea-Beach-Waste-Detection-using-YOLO11) by MDrakib-uddin (code MIT, photos CC BY 4.0). `test-photo.jpg` and the photos in the demo video are from this set
- Street and grass photos: [TACO](http://tacodataset.org/) by Pedro Proença and Pedro Simões, using the copy in [Trash-detection](https://github.com/mareckfrie/Trash-detection) by mareckfrie (CC BY 4.0)
- Clean desert photos: the desert folder of a public landscape photo set. We used them for training and testing only and do not share them here
- Bottle and cup model: YOLO26n by [Ultralytics](https://github.com/ultralytics/ultralytics), trained by them on the COCO photo set (AGPL-3.0)
- All three models were made with Ultralytics YOLO (AGPL-3.0)
- [ONNX Runtime Web](https://onnxruntime.ai/) by Microsoft (MIT) runs them in the browser
- We used AI tools to help write the code and train the model
