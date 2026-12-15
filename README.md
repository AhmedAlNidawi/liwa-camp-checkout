# CleanCheck

Falcon Labs · Tatweer 2026 · Environment track · Milestone 3

**Team:** Obaid Alzaabi (team leader), Ahmed Al Nidawi, Mohamed Ali Al Remeithi

## What it is

Litter at campsites is often found only after the campers have left. CleanCheck is a campsite checkout for Tal Moreeb, Liwa. Campers check in at their site marker, pay a refundable deposit, and get it back when the site is checked clean before they leave.

## What works

1. Check in at site marker TM-A-014 with a pretend AED 100 deposit.
2. Choose a sample scene of the campsite, clean or littered.
3. Get a score out of 100 and a list of what to pick up.
4. Scan again after cleaning. A score of 85 or more returns the deposit.
5. The dashboard on the same page updates that campsite.

The page works in English and Arabic.

## Try it

Open `index.html` in a browser, go to **Camper app** and follow the dark green box above the phone. `console.html` is a separate demo of the operations screen.

## What we changed after testing

Across our two projects we tested with six people we met on the street, none of them on our team. The ones who tried CleanCheck liked it, but wanted a bit more instruction. We added:

- a guide above the phone that says what to tap at each of the seven steps
- a short explanation under every step in the list
- an explanation of why a site passed or failed, with a link to the dashboard at the end

The new version has not been tested with people yet. Notes are in `Human-testing.md`.

## What is not real yet

- The QR scan, location, payments and crew dispatch are simulated.
- Results for the sample scenes are scripted.
- Uploading your own photo uses a general object-detection model (COCO-SSD). We have not checked how well it finds litter, and it needs an internet connection.
- `console.html` does not share data with the main page.

## Files

- `index.html`: the prototype
- `console.html`: the separate operations screen
- `Working-core-demo.mp4`: a walkthrough made from screenshots of the prototype, not a recording of testers
- `Automated-test-results.txt`: browser checks
- `Human-testing.md`: tester feedback and what we changed
