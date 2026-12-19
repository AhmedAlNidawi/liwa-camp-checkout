# CleanCheck: the problem, what exists, the cost and the pilot

Every number that is not ours has a link. Our own sums are marked as estimates.

## 1. The problem in Al Dhafra

| What we know | Source |
|---|---|
| More than 700,000 people came to the last Liwa International Festival (12 December 2025 to 3 January 2026), around Tal Moreeb | [Khaleej Times](https://www.khaleejtimes.com/uae/tallest-dune-tal-moreeb-700000-visitors-liwa-festival-2026) |
| A camp owner in Liwa hired 60 people for two weeks to clear rubbish left by people who had camped there during earlier festivals | [CNN story, published by KVIA, 2022](https://kvia.com/entertainment/cnn-style/2022/09/28/the-man-who-knows-every-sand-dune-in-the-desert/) |
| Of more than 30,000 camels examined since 2008 at a Dubai laboratory, 300 had plastic packed in their stomachs. The researchers link it to about 1% of camel deaths in the region | [Eriksen and others, 2021](https://hdl.handle.net/11250/2764304) |
| That plastic comes from people littering, including campers | [The National](https://www.thenationalnews.com/uae/environment/uae-recycling-hundreds-of-uae-camels-have-died-from-eating-plastic-bags-study-shows-1.1117788) |

**The gap:** once the campers have gone, nobody can prove whose litter it was, and somebody else has to pick it up.

## 2. Why a deposit can work here

We did not invent the deposit. It is already used for camping in the UAE, and Al Dhafra already checks camping licences:

| What exists today | Source |
|---|---|
| Al Dhafra Municipality fines people who break the conditions of their licence: AED 3,000, then 5,000, then 7,000 | [Gulf News, January 2026](https://gulfnews.com/uae/abu-dhabi-al-dhafra-municipality-warns-against-unauthorised-camping-public-space-violations-1.500397428) |
| Umm Al Quwain asks winter campers for a refundable deposit of AED 10,000. They must keep the site clean and can lose the deposit if they break the rules | [Gulf News, October 2025](https://gulfnews.com/lifestyle/umm-al-quwain-opens-winter-camping-permit-applications-for-20252026-season-1.500320327) |

What is missing is a quick and fair way to show that a site was left clean. That is what CleanCheck adds: a before photo, an after photo, a count, and a ranger who decides. Our AED 100 is only an example. The organiser would choose the amount.

## 3. What already exists

| Tool | What it does | What we add |
|---|---|---|
| [Sahim](https://www.mediaoffice.abudhabi/en/technology/environment-agency-abu-dhabi-launches-all-new-sahim-app-encourage-community-driven-environmental-and-conservation-research/), Environment Agency – Abu Dhabi | Volunteers record the waste they find, so the agency gets data | We reach the camper before they leave, not a volunteer afterwards |
| [Litterati](https://www.litterati.org/app-faqs) | People photograph and tag litter for an open database | A check of one campsite, with a pick-up list and a result |
| Other Tatweer projects, such as [Kashta Clean](https://github.com/rashidmalik121/kashta-clean) and [Hima](https://github.com/parkar4308-cell/dhafra-watch) | Also use before and after photos at campsites. We found them on GitHub on 19 December | See below |

**What we do differently from the other campsite projects**

1. **The AI check works with no signal.** Our own model runs on the phone. Kashta Clean sends each photo to Google, and Hima's checkout needs a connection, according to their own notes.
2. **We trained a model for sand** and tested it on 867 photos, including 200 of clean desert.
3. **The ranger needs no server.** The result goes from phone to phone inside a QR code.

Checking the same place and finding litter with Gemini are not new. Kashta Clean does both, and we say so.

## 4. Who runs it and what it costs

| Who | What they do | What they gain |
|---|---|---|
| **Organiser** (a municipality, the festival or a camp operator) | Sets the deposit and pays the running cost | Less clean-up, and a record for each site |
| **Ranger** | Scans a pass at the exit, and only walks to sites that look wrong | Time for the sites that need it |
| **Camper** | Takes two photos | Gets the deposit back without arguing |

| Cost | Estimate |
|---|---|
| Website and phone AI | AED 0. It is a set of files on free hosting, and the AI runs on the camper's phone |
| Gemini check | Free for a pilot. Later about AED 0.01 for each photo, so a few fils for each campsite. Big piles use up to 5 checks for each photo |
| New equipment | None. Campers and rangers use their own phones |

How we worked out the photo cost: about 2,500 tokens in and 1,000 out, at $0.30 and $2.50 for each million ([price list](https://dev.to/hassann/gemini-api-free-tier-in-2026-limits-models-and-when-you-get-billed-4081)), is $0.003, or about 1 fil. Real use may differ.

**Not priced yet:** collecting and returning real deposits, ranger accounts and a small server for a real version.

## 5. The pilot

**Where:** one managed camping area near Tal Moreeb. **When:** two similar weekends. **Who:** 20 campsites each time.

| | Weekend 1 | Weekend 2 |
|---|---|---|
| What happens | No app | Campers use CleanCheck before leaving |
| What we count | Pieces of litter left at each site, counted by hand | The same, counted by the same person |

**Our claim to test:** sites that use CleanCheck have at least 50% fewer pieces of litter left behind.

We would also measure how long a check takes, how often the ranger disagrees with the AI, and how many people give up. If it does not reach 50%, we would say so and ask campers why.

**After that:** photograph Liwa sand during the pilot, retrain our model on it, and offer it to other camping areas. Each new area needs only a new list of site numbers.
