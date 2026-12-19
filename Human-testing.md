# CleanCheck: human testing

## Round 2 · 19 December 2026

Three people tried the version with the litter AI, the checklist and the ranger approval. We gave them the site on our PC before uploading it, so we could fix problems straight away.

| | What happened | What we changed the same evening |
|---|---|---|
| **Tester 1** | Did not find the site straightforward. Could not find where to upload a photo, and that confused him | **Check a photo** became the first button on the page and stays at the top while you scroll. The photo section moved up to right after the opening. In the app, the photo button became the biggest thing on the screen, and you could skip straight to it |
| **Tester 2** | Found the upload and used it. Thought it was very cool to see the AI show what it found, but it always counted fewer bottles than there were | When there is clearly a group, the AI now looks again for weaker signs. We added a third small model that is good at bottles and cups. The result is now a proper reveal: items light up one by one with numbers and close-ups. You can tap the photo to add something it missed, or remove a mistake |
| **Tester 3** | Found mistakes in the Arabic translation and found it harder to read | We rewrote all of the Arabic. The word we used for "camper" read as "the camp", and "check in" said "log in". We also changed the font, made the text bigger, gave the lines more room, and moved the drawing that sat behind the text |

**Did the counting get better?** We checked photos that really have several items:

| | Really there | Counted before | Counted now |
|---|---|---|---|
| Beach | 209 | 155 | 191 |
| Streets and grass | 212 | 84 | 93 |

It still counts too few in messy street photos, which is why people can correct it by hand.

We did not time the testers.

**Later the same evening** we compared our site with good phone apps and saw that ours still felt like a long web page. We rebuilt it so that every screen has one clear thing to do, and kept what the testers asked for:

| They said | In the rebuilt app |
|---|---|
| Could not find the upload | The camera is the main button on the first screen |
| Counted too few bottles | Google Gemini can look closer, and you can tap the photo to add an item |
| Arabic hard to read | All the Arabic was written again, in a new font |

The testers have not tried the rebuilt app.

## Round 1 · 15 December 2026

This was the first working version, before the step-by-step guide. Across our two projects we tested with six people we met on the street, none of them on our team.

| | |
|---|---|
| Feedback | The people who tried CleanCheck liked it |
| What they asked for | A bit more instruction |
| What we changed | Added a guide above the phone that says what to tap at each step, a short explanation under every step, and an explanation of the score |

We did not record how long each test took or whether the task was finished without help.
