# CleanCheck — Liwa Camp Checkout
Falcon Labs · Environment · First design


## Camper view · Site TM-07
Walk around the pitch and its edges. Collect packaging and bottles. Take two wide photos of the pitch from opposite sides. Keep people and vehicle plates outside the frame.


[Add first view] [Add opposite view] [Request checkout]


Show **Waiting for review** once submitted. If the connection fails, show **Photos unsent — retry**. Keep the site open until a reviewer approves it.


## Management view · Example review queue
| Site | Evidence | Decision |
| --- | --- | --- |
| TM-07 | Bottle beside tent footprint in view 2 | Request cleanup: “Please collect the bottle at the right edge and retake view 2.” |
| TM-08 | Both views cover the pitch and edges; no visible litter | Approve checkout |
| TM-09 | Both photos show the same side | Request the missing angle |


## First walkthrough
Stage a bottle at one edge of a mock pitch. Ask a camper to submit both views and a reviewer to flag the bottle. Remove it and resubmit. Check that the reviewer sees the new photo and closes the same site record. Record review time and whether the camper understood the request.



## CleanCheck prototype plan
At a pitch near Tal Moreeb, a camper scans its QR code and records a simulated AED 100 refundable deposit. Before departure, on-device AI will check the two photos for visible bottles, bags and wrappers, give a Clean Score out of 100 and point out what to collect. The camper can clean up and rescan. Approval releases the simulated deposit and awards reward points. A manager reviews unclear or disputed results. A live map will show cleanup crews the pitches that still need attention.

## Trial and success measures
Stage clean pitches, litter at the edge of a frame and bottles partly hidden in shadow. Compare the AI with a person’s inspection. Count missed litter and false flags separately, and time clean checkouts against a 30-second target.
