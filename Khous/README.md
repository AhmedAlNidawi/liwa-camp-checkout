# Khous Maker Card — Community
Falcon Labs · Tatweer Milestone 3 · 15 December 2026

**Team:** Obaid Alzaabi (team leader), Ahmed Al Nidawi, Mohamed Ali Al Remeithi.

## Working core
The working core lets a visitor enter a unique craft code, open a fictional artisan’s product card, write a custom request, preview and confirm a demo enquiry. The request is routed to the matching artisan inbox, where a response and proposal status can be saved. Scripted browser checks passed invalid-code handling, enquiry preview, correct routing, inbox isolation and reply saving in memory. The prototype uses fictional artisans and demo contact details; no real messages, payments or orders are processed. Browser storage is supported where available, but persistence was not verified in the restricted test environment.

## Run locally
Open `index.html` in a modern browser. No account or payment is needed. Use fictional contact details only. If browser storage is unavailable, the current session uses memory; do not reload during the demonstration.

## Evidence
`Working-core-demo.mp4` is an automated screenshot sequence captured from actual browser interactions. It is not human-testing evidence. `Automated-test-results.txt` records technical checks.

## User testing
Ask the tester to open index.html, enter K-014, identify the correct artisan, request a larger basket, preview and confirm using the provided fictional contact, open Artisan A’s inbox, save a response, then check that Artisan B has no copy. Ask what was confusing and whether they understood that an enquiry is not an order.

Record two real people outside Falcon Labs in `Human-testing.md` before submission.

## Submission status
Independent human testing is pending evidence. The demo is a technical walkthrough, not a recording of external users. Public hosting is not confirmed.
