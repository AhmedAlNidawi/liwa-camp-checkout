# CleanCheck: proof for the judges

Track 1: Environment · Falcon Labs · [Back to the README](README.md)

**Open this first:** https://ahmedalnidawi.github.io/liwa-camp-checkout/

## Where to find each thing

| You want to see | Short answer | Where |
|---|---|---|
| **It works** | Live app in English and Arabic. It opens offline after one visit | [Two-minute tour](#see-it-work-in-two-minutes) · [Run the test](#technical-notes) |
| **The AI works** | Our AI and Gemini together found 86% of the pieces in 30 random beach photos | [Evidence](#evidence-that-it-works) |
| **The problem is real** | A Liwa camp owner needed 60 people for two weeks to clear old camping rubbish | [Problem](docs/problem-and-plan.md#1-the-problem-in-al-dhafra) |
| **People used it** | Nine people outside our team tried our projects. Three tried the AI version of CleanCheck, and their problems shaped this one | [Human-testing.md](Human-testing.md) |
| **It is new** | It works with no signal, our model is trained for sand, and the result goes from phone to phone in a QR code | [What is new](#what-is-new-here) |
| **It can really happen** | Refundable camping deposits already exist in the UAE. It needs no new equipment | [Cost and pilot](docs/problem-and-plan.md#4-who-runs-it-and-what-it-costs) |

## See it work in two minutes

1. Open the link on a phone and tap **Start**, then **Check my campsite**. Photograph a few bottles, cans or wrappers on the ground. No litter near you? Go back and tap **Try it with a sample photo**. The first check downloads about 32 MB, so use Wi-Fi.
2. Say yes to **Look closer online** to let Google Gemini check the photo too.
3. Tap the items as you pick them up, then take the after photo.
4. Send it to the ranger. Scan the QR code with a **second phone**, approve it and type the 4-digit code into the first phone. With only one phone, tap **Be the ranger here**.
5. Open **See your trip report**, then look at **Guide** and **Trips** at the bottom.
6. **Try to cheat:** take the after photo somewhere very different. With internet on, the ranger sees whether the AI thinks it is the same place.

No time? [`Working-core-demo.mp4`](Working-core-demo.mp4) shows the whole thing in just over a minute.

## What is real and what is not

| Part | Status |
|---|---|
| AI on the phone | **Real.** Three models run in your browser, also without internet |
| Closer look with Google Gemini | **Real**, with permission and internet. If it is busy, the phone's own result stays |
| Same-place check and signed result | **Real**, with internet. Without it the ranger sees "Not checked" and "Not used" |
| Arrival photo, adding and removing marks, pick-up list, after photo | **Real** |
| QR pass to a second phone, ranger's list and download | **Real** |
| Trip report, trip history and the tip for next time | **Real**, made from what was found in your photo. "See an example report" uses made-up numbers and says so |
| Guide, live weather for Liwa, litter reports with location | **Real**. The sources are linked in the app |
| Ranger's 4-digit code | **Works**, but it is worked out on the phone, so someone who reads our code could find it |
| English and Arabic | **Real** |
| Sample campsite photo | Made by combining real sand and real litter photos. The AI really checks it |
| AED 100 deposit and campsite number | Practice only. No money moves |

## How it works

```mermaid
flowchart TD
  Z["Arrival photo: what was already there"] --> A["Leaving photo"]
  A --> B["Our AI checks it on the phone"]
  B --> C{"Internet and permission?"}
  C -->|"Yes"| D["Gemini looks closer and zooms in"]
  C -->|"No"| E["Marks and a count on the photo"]
  D --> E
  E --> F["Camper picks up each item, adds or removes marks"]
  F --> G["After photo: is it clean, and is it the same place?"]
  G -->|"Litter left"| F
  G -->|"Clean"| H["QR pass, with a signature if the online check was used"]
  H --> I["Ranger scans it with a second phone"]
  I -->|"Sees litter"| F
  I -->|"Approves"| J["4-digit code, deposit returned (practice)"]
```

**What travels where**

| Data | Where it goes |
|---|---|
| Photos | They stay on the phone. If the camper says yes, a smaller copy goes through our Cloudflare service to Google Gemini. Our service does not store it |
| The result | Inside the QR code, after the `#` in the link, so it is not sent to any website |
| The ranger's list | Saved in the ranger's own browser. It can be downloaded as a spreadsheet file |

## Technical notes

| File | What it does |
|---|---|
| `src/app.js` | The app. `check` runs both AIs, `quarters` zooms in, `merge` joins their answers, `passData` is what the ranger receives, `verify` checks the signature |
| `src/trip.js` | The guide, the weather, litter reports and the trip report |
| `src/text.js` | Every word in English and Arabic |
| `litter-worker.js` | Runs the three models in the background and combines them |
| `gemini-worker.js` | The online check on Cloudflare Workers. `sign` signs the result. The API key is a secret there |
| `sw.js` | Lets the app open without internet |
| `train_model.py` | How we trained our model |
| `browser-test.js` | Runs the whole flow with two separate phones and prints PASS or FAIL |

**Run it:** `python3 -m http.server 8000`, then open http://localhost:8000. Opening the file directly is not enough, because the AI needs a web address.

**Test it:**

```
npm install playwright
npx playwright install chromium
node browser-test.js
```

There is no framework and nothing to build.

## Evidence that it works

### Both AIs together

We ran the live app on 80 of our test photos, picked at random, and counted how many of the labelled pieces it found:

| | Pieces really there | Our AI alone | Our AI and Gemini |
|---|---|---|---|
| 30 beach photos with several items | 106 | 70 (66%) | **91 (86%)** |
| 25 street and grass photos with several items | 109 | 39 (36%) | 44 (40%) |
| 25 clean desert photos | 0 | no false marks | 1 photo with a false mark |

Cluttered street photos are still hard: both AIs miss many tiny pieces there. After this test we changed the app to keep all of our own marks and to zoom in when it finds three or more items. We have not measured that version yet.

### The phone's AI alone, on 867 photos

- Litter on a sandy beach: found in **194 of 200** photos (97%)
- Litter on streets and grass: found in **68 of 86** photos (79%)
- Clean desert photos: marked something by mistake in **14 of 200** (7%)

"Found" means it marked at least one piece. None of the photos were used to train our model, but the beach ones come from the same collection as some of our training photos. We have not tested on Liwa sand yet. The [README](README.md#how-well-the-ai-works) has every result and its limits.

## What is new here

Other projects use before and after photos at campsites too, and we name them in [problem-and-plan.md](docs/problem-and-plan.md#3-what-already-exists). This is what we do differently:

| What is new | Where to see it |
|---|---|
| **The check works in the desert, without signal.** Online AI is an extra, not a requirement | Turn on airplane mode after the first visit · `litter-worker.js` |
| **A model trained for sand**, with 300 clean desert photos so it learns that bare dunes are not litter | `train_model.py` |
| **Two AIs that cover for each other** | `merge` in `src/app.js` |
| **No server for passes.** The result travels inside the QR code from one phone to another | `passData` in `src/app.js` |
| **A signed result.** If someone changes the numbers, the ranger sees "Numbers were changed" | `sign` in `gemini-worker.js` |
| **The AI is never the judge.** The camper can disagree, the ranger sees how often they did, and the ranger decides | `rangerOne` in `src/app.js` |
| **The report writes itself.** Nobody counts rubbish by hand. One photo gives the types, the comparison and a tip for next time | Finish a check, then **See your trip report** |
| **It rewards finishing.** The deposit is shown as waiting for you, and the sky turns from night to morning as the ground gets cleaner | Tap the items in the app |

## What we did not make ourselves

We started from existing models and photo sets, the online check uses Google Gemini, and we used AI tools train the model. Everything is credited in the [README](README.md#credits).

## How the work went

- **10 December:** plan and problem
- **15 December:** first working version, tested with people
- **18 December:** new AI, camper checklist and ranger approval
- **19 December:** three more people tested it. We fixed what they found, rebuilt the app, added Gemini, made the ranger's side work on a second phone, added the arrival photo, same-place check and signed results, and then the guide, litter reports and trip report
