# Apricity table menu mockup

A phone-first menu that guests open by scanning the QR code on their table.

- `chefs-table.html`: the Chefs' Table menu, for that table's own QR code. See *Chefs' Table and special events* below.
- `special-events.html`: the special events menu, for an event's own QR code. See *Chefs' Table and special events* below.
- `index.html`: the menu page. It loads its content, so open it through a web server rather than as a file, e.g. `python3 -m http.server` then http://localhost:8000/.
- `sheets/*.csv`: copies of each Google Sheet tab, read only by the preview and local testing. The live pages read the Google Sheets.
- `UPDATING-THE-MENU.md`: the guide for staff.
- `wix/`: the website (Wix) shows the same menus from the same sheet. Its code and set-up guide are in the `apricityrestaurant/apricityrestarauntwebsite` repository; this folder has the sheet's publish script and the tests.
- `accessibility/`: the accessibility comparison with the current website, raw results and the audit script.
- `screenshots/`: before-and-after phone screenshots and task boards showing the journey improvements.
- `src/menu.html`: the source used for the hosted preview. Edit it, then run `./build.sh` to regenerate `index.html`.

## Problems guests have at the table, and how this menu solves them

The team sees these problems again and again during service.

| What guests struggle with today | What this menu does |
| --- | --- |
| **Losing their place.** Guests find the wine they want, look at the food, then can't find the wine again when it's time to order drinks. | Each menu remembers where the guest was. Switch to the food and back, and the wine list reopens at the same wine (tabs, end-of-list links and the back button all work). Two buttons, *By the glass* and *Bottles*, reach any part of the wine list; *Bottles* opens into a button per style. |
| **Vegan guests overwhelmed, and unsure what is plant-based.** They scan every dish for a small "P-B" code. On the tasting menu there's often only one dish per course they can have, and that isn't obvious. | A *Plant-based* button hides everything else, on the a la carte and all tasting menus, and the phone remembers it. While it's on, the button stays pinned at the left of the section row, filled blue, so guests can always see the filter is on. With it on, each tasting course shows its single plant-based dish, so a vegan guest sees their menu rather than choices they can't have. "P-B" is printed in bold on every dish. |
| **Older guests struggling to read.** Thin, small, grey lettering, in a softly lit dining room, often without reading glasses. | At least 14px text (main text 17px), never thin, with contrast of at least 6.7:1 (the website: down to 12px, mostly thin, 3.6:1). A *Larger text* button (115% and 132%) on the start page and at the end of every menu, and tap targets of at least 44px. See [`accessibility/`](accessibility/REPORT.md). |
| **Unsure how many choices to make on the tasting menu.** The website shows the 5- and 7-course menus on one page, in one list, with 7-course-only courses marked "(for 7-courses)" and "*" inside it. Guests have to work out which courses, and how many choices, apply to them. | Guests tap *7 courses* or *5 courses* (the kids' menu has its own *Kids* tab), and only that menu's courses show, under a heading such as "5-course menu" and a clear line, "Choose one dish from each course", with an **or** between each course's dishes so it's clear a choice is needed. The 7-course extras disappear from the 5-course menu, apart from the cheese course, which shows its dishes in full under an *Optional · £8 supplement* label. The price and pairings change with the choice, and the price shown is the one that applies now: lunch prices from 3am to 4pm, dinner prices from 4pm (London time). |

The plant-based filter follows the restaurant's own "P-B" codes. Guests with a strict vegan diet or an allergy should still check with their server.

## Menu content lives in Google Sheets

Staff update the menu in a Google Sheet, never in code. The page fetches each tab as CSV when a guest opens a menu, so changes appear within about 5 minutes. Rows with *Show* = `no` are hidden, which makes it quick to take a dish off for the night. See `UPDATING-THE-MENU.md`.

**One-off setup**
1. The **Apricity menus** Google Sheet is in Google Drive, with one tab per menu: Drinks, A la carte, Tasting, Kids, Tasting prices, Chefs table, Chefs table details, Special events, Special events details, Footer. (Starting again: import each file from `sheets/` as its own tab.)
2. In the Google Sheet, File → Share → Publish to web, *Entire document*, *Web page*, then *Publish*. Copy the link.
3. In `build.sh`, set `MENUS` to that link up to `/pub` (it starts `https://docs.google.com/spreadsheets/d/e/2PACX-`), and each `…_GID` to that tab's number: click the tab and copy the number after `#gid=` in the address bar. Run `./build.sh`, which points `index.html` and `chefs-table.html` at the sheet. Any tab left blank keeps reading its copy in `sheets/`. This is done: the live pages read the published *Apricity menus* sheet (published 30 Oct 2026). The *Footer* tab (the Apriciation and charity notes) was added later: until `FOOTER_GID` is set, the live pages read `sheets/footer.csv`.
4. The wine list is already connected. The live pages read the restaurant's existing published **apricity_wines** sheet as it is (columns *Section*, *Subsection*, *Unique Expression (♢)*, *Vintage*, *Producer*, *Cuvée*, *Grape Varieties*, *Region*, *Bottle Price (£)*, *Glass Price (£)*, *Glass Size*). The preview and local testing read the copy in `sheets/wine.csv` (taken from the sheet on 28 Oct 2026).
5. Host it. The repo root is the site (`index.html`, `chefs-table.html`), so GitHub Pages can serve it as is. The menu is live at https://menus.apricityrestaurant.com/ (the `CNAME` file sets that address; keep it). The repository is `apricityrestaurant/apricity-mocks`.
6. Keep the existing QR codes. They open apricityrestaurant.com/menus, so move the website's Menus page to a new address and redirect `/menus` to this menu. See *Switching over, and switching back* below.

If a sheet can't be reached, the page says the menu didn't load and offers *Try again*. It never shows stale or made-up content.

## Chefs' Table and special events

`chefs-table.html` and `special-events.html` are separate sets of pages for a set menu, built from the same source (`./build.sh` writes all three pages). Neither links to the main menus. Each has:
- a start page with the welcome line, the date and a personal message (for example a birthday), then links to the menu (*Tonight's menu* on the Chefs' Table, *Menu* for an event), *Drinks* and *Wine list*;
- tabs for *Chefs' table · Drinks · Wine* (or *Menu · Drinks · Wine*), with no a la carte or tasting menus;
- the menu, with the message repeated at the top and, if the sheet gives one, the price in a quiet line at the end. Dishes with no *Course* show one per line, in bold. Dishes sharing a *Course* show under it in blue with "or" between them, with *Choose one dish from each course* and the *Plant-based* button, as on the tasting menu. Special events are set up this way, with choices for each course;
- the same Drinks and Wine pages and sheets as the main menu.

Staff set each one up in two sheet tabs:
- **Chefs table**: one row per dish, with *Course*, *Option*, *Dish*, *Description*, *Allergens* and *Show*. Each course is one line with no heading: its *Main* dish in bold, and any *Alternative* dishes (for other diets, such as a vegan main) in italics underneath, starting "or".
- **Special events**: one row per dish, with *Course*, *Dish*, *Description*, *Allergens*, *Supplement* (optional), *Course note* (optional, shown once in italics under the course) and *Show*. Dishes sharing a *Course* are the choices for that course.
- **Chefs table details** and **Special events details**: *Item* and *Text* rows for *Welcome*, *Date*, *Message*, *Price*, *Price note* and *Snow*. A blank *Text* is left out. *Snow* `yes` draws gently falling snow behind the pages (a canvas that takes no taps, never shown with reduced motion, paused while the page is hidden).

Each page needs its own QR code: one pointing at `chefs-table.html` (or at a Wix redirect from the address the Chefs' Table's current QR code uses), the other at `special-events.html`. The live page reads the *Special events* and *Special events details* tabs of the *Apricity menus* sheet; `sheets/special-events*.csv` are the copies the preview and local testing read.

## Switching over, and switching back

The QR codes on the tables open `apricityrestaurant.com/menus`, which is also the website's Menus page. To send QR scans to this menu without changing the website, the website page moves to a new address and `/menus` is redirected here. Nothing is deleted, so switching back restores today's set-up exactly.

**Switching over (about 10 minutes)**
1. In the Wix editor, open the Menus page's settings and change its URL from `menus` to `our-menus`.
2. Check that the website's Menus link now opens `/our-menus`. Wix menus link to pages, not addresses, so it should follow automatically.
3. In the Wix dashboard, open **SEO settings → URL Redirect Manager** and add a single redirect from `/menus` to this menu's full address ([Wix help](https://support.wix.com/en/article/setting-up-301-redirects)). If Wix created a redirect from `/menus` to `/our-menus` in step 1, edit that one instead.
4. Scan a table QR code and check it opens this menu.

**Switching back (about 5 minutes)**
1. In **URL Redirect Manager**, delete the `/menus` redirect.
2. In the Wix editor, change the Menus page's URL back from `our-menus` to `menus`. Delete any redirect Wix offers to create from `/our-menus`.
3. Scan a table QR code and check it opens the website's Menus page again.

Effect on the website: visitors see no change, because the site's navigation follows the page to its new address. Only old links to `/menus` from outside the site (such as search results) open this menu while the redirect is in place.

To keep switching back instant, keep the website's menu pages in Wix up to date during the trial, as today. If this menu is adopted, the website's menu pages could later read the same Google Sheet, leaving one place to update.

## Content

The starting content in `sheets/` is copied from apricityrestaurant.com (captured 25 Oct 2026): the menus intro, the à la carte, tasting and drinks menus, the allergen key and trace warning, the 13.5% 'Apriciation' note, the 50p charity donation (now City Harvest London) and the Belu water note.

The wine list comes from the restaurant's own published wine sheet (148 wines on 28 Oct 2026), the same sheet that feeds the website's wine list, so the two always match.

The Culinary Kids' tasting menu (£36, five courses, up to age 12) was taken from a saved copy of its website page (26 Oct 2026). The website doesn't name its courses, so the course names follow the adult tasting menu.

## Visual style

- The logo from the brand's logo pack, in its Apricity blue (#034852), on the start page and in the header. It's a 1.8KB vector (`brand/apricity-logo.svg`, traced from the pack's PNG) drawn once inside the page, so it needs no extra download and stays sharp at every text size.

- The site's peach (#F9C6BA) everywhere, with the website's colours: black text (13.8:1 on the peach), its dark grey #3A3A3A (7.5:1), and #414141 in place of its light grey #6A6A6A, which fails contrast (3.6:1). No teal bands or backgrounds, no photo, no intro paragraphs.
- Josefin Sans, the fallback font the website itself names after Brandon Grotesque (a licensed font).
- Selected tabs are underlined, as in the site's navigation. Selected section buttons, the Plant-based button and the chosen tasting menu are filled in the Apricity logo's blue (#034852) with peach lettering (6.9:1); nothing is filled solid black.
- Always light: no dark mode, and the page asks browsers not to darken it automatically.

## User flow

```mermaid
flowchart LR
  QR[Existing table QR<br/>apricityrestaurant.com/menus] -->|Wix redirect| S[Splash<br/>APRICITY + 5 links]
  S --> D[Drinks] & W[Wine list] & A[A la carte] & T[Tasting menus] & K[Kids' menu]
  D <--> W <--> A <--> T <--> K
  D & W & A & T & K -->|tap APRICITY or back| S
```

1. **Scan → splash.** The existing QR codes still work, through a redirect from /menus. The splash has only the wordmark, five links (Drinks, Wine list, A la carte, Tasting menus, Kids' menu), one allergy line and the *Larger text* button. No photo and no intro text.
2. **Switch menus in one tap.** Inside a menu, the header shows *Drinks · Wine | A la carte · Tasting · Kids*, so guests never have to go back to the splash. Each drinks list ends with "Food menu →" and each food list ends with "Drinks →".
3. **Find the section.** Chips under the tabs jump to sections. The chip for the section on screen is highlighted as the guest scrolls.
4. **Table water.** The Drinks page ends (just above *Food menu →*) with a boxed notice, worded as on the website: "Unlimited Belu still or sparkling water - £2.50 per person", then the WaterAid line. It comes from a *Note* row in the Drinks sheet.
5. **Wine.** By the glass first, then bottles by style. The section row has just two buttons, *By the glass* and *Bottles*. Tapping *Bottles* jumps to the bottles and opens it into a button per style (Sparkling, Champagne, White: Aromatic & Fresh…), which slide out one after another. It stays open while the guest is anywhere in the bottles, closes again back in *By the glass*, and turns off its animation for guests whose phone asks for reduced motion.
6. **Food.** One short allergy line and a Plant-based filter chip (remembered on the phone). Allergen codes sit beside each dish, and the full key is folded away at the bottom.
7. **Tasting.** Two buttons in the Apricity blue (7 courses £99, 5 courses £85; 7 courses is selected when the page opens, filled blue) switch the course list and the drinks pairing prices (wine and non-alcoholic) together.
8. **Kids.** The Culinary Kids' menu has its own *Kids* tab (and the *Kids' menu* link on the splash), with its price in a blue box, its courses, and no pairings or sides. On phones narrower than 390px (such as the iPhone SE), the food tabs wrap onto a second line.
9. **Keeping your place.** Each menu remembers where the guest was. Find a wine, check the food, tap *Wine* again and the list opens at that wine, not the top (the back button does the same). Places are kept for the browser session, so they survive the phone reloading the page after switching apps. Tapping the tab you're already on still scrolls to the top.
10. **Getting back.** Tap APRICITY or use the phone's back button to return to the splash.

## Accessibility

Older guests are a key audience, so the page sets a floor stricter than WCAG 2.2 AA:
- No text under 14px (body 17px), regular weight or heavier, and text contrast of at least 6.7:1 on the peach.
- Every tab, section button and link is at least 44px tall.
- A *Larger text* button (115%, then 132%) on the start page and at the end of every menu, remembered on the phone. Every size is in rem, so it scales everything, and the page still fits a 320px screen at the largest size.
- Allergen codes are read out in words by screen readers ("plant-based; contains mustard"), and the allergy note links to the code key.
- Real headings and landmarks; the current menu tab carries `aria-current`; focus moves to the menu title after switching; loading and error messages are announced.
- No dark mode, and no animated scrolling when the phone asks for reduced motion. Pinch zoom stays enabled.

axe-core 4.10 (WCAG 2.0–2.2 A/AA and best-practice rules) reports no issues on any of the five screens. The comparison with the current website, the before-and-after results and the audit script are in [`accessibility/`](accessibility/REPORT.md). Run it again after design changes.

## What was cut for clarity

Hero photo, menu intro paragraphs, the non-alcoholic pairing description and spirits blurb, the "♢ unique only" wine filter and the teal bands.
