# The website's menus, from the same Google Sheet

> **This code now lives in the website's own repository, `apricityrestaurant/apricityrestarauntwebsite`** (`src/backend`, `src/public`, set-up guide in `docs/MENU-SYNC.md`), which is connected to the Wix site. Make code changes there. This folder keeps the tests (`test/test.mjs`, run against these copies) and the sheet's script (`sheet/PublishToWebsite.gs`); if you change the website code, copy it back here and run the tests.

The table menu reads the **Apricity menus** Google Sheet directly. This folder makes the Wix website show the same menus from the same sheet, so staff update the menu once.

```
Apricity menus (Google Sheet)
   │  published as CSV
   ▼
Wix backend: menuSync.js ── every hour, and on "Publish to website now" in the sheet
   │  copies each tab into three Wix collections
   ▼
MenuItems · TastingPrices · MenuFooter (Wix CMS)
   │
   ▼
Website pages: Drinks, A la carte, Tasting menus, Kids' menu (designed in the Wix editor, filled by page code)
```

Because the menus become real Wix content, Google indexes them like any other page, and the pages are designed in the Wix editor like the rest of the site.

**Safety.** The sync checks each tab before using it. If a tab can't be read (no connection, the sheet unpublished, a column heading renamed, a tab emptied by mistake), that menu is left as it was on the website and the problem is reported; the other menus still update. New rows are saved before old ones are removed, so a page is never empty part-way through.

**What's in here**

| File | Goes in Wix at | What it does |
| --- | --- | --- |
| `backend/menuCore.js` | Backend → `menuCore.js` | Reads the sheet and keeps the collections in step. The sheet's link and tab numbers are at the top. |
| `backend/menuSync.js` | Backend → `menuSync.js` | Runs the sync with Wix's fetch and data tools. |
| `backend/jobs.config` | Backend → `jobs.config` | Runs the sync every hour, at 7 minutes past. |
| `backend/http-functions.js` | Backend → `http-functions.js` | The address the sheet's "Publish to website now" calls. |
| `public/menuModel.js` | Public → `menuModel.js` | Works out each page's sections, courses, prices and sides (the same rules as the table menu). |
| `public/menuView.js` | Public → `menuView.js` | Puts that on the page. |
| `pages/*.js` | Each page's code panel | One line per page. |
| `sheet/PublishToWebsite.gs` | The sheet: Extensions → Apps Script | Adds **Apricity → Publish to website now** to the sheet. |
| `test/test.mjs` | (not in Wix) | `node wix/test/test.mjs` tests the sync and page logic against `sheets/` and the live sheet. |

## Setting it up (about half a day, once)

Do this on new, hidden pages, so the current website menus keep working until you switch over. To be extra safe, try it first on a copy of the site (Wix dashboard → Site actions → Duplicate site).

### 1. Turn on Dev Mode
In the Wix editor: **Dev Mode → Turn on Dev Mode**. The code panel and the Code files list (Backend, Public) appear.

### 2. Create the three collections
In **CMS → Create collection**, create each collection with exactly these IDs and field keys. Set each collection's permissions to **Read: Anyone**; **Create, Update, Delete: Admin**.

**MenuItems** (every drink and dish)

| Field key | Type | Example |
| --- | --- | --- |
| `menu` | Text | `drinks`, `alacarte`, `tasting` or `kids` |
| `kind` | Text | `item`, `note`, `special`, `untitled`; on tasting and kids `dish`, `before` or `side` |
| `section` | Text | Starters (on tasting and kids: the course, such as Main course) |
| `sectionOrder` | Number | 0 |
| `sortOrder` | Number | 12 |
| `item` | Text | Roasted Sussex carrot, vadouvan, carrot top pesto, Bombay mix |
| `description` | Text | |
| `allergens` | Text | P-B, Mu |
| `price` | Text | £17 |
| `priceNote` | Text | main £49 |
| `sectionNote` | Text | 50ml |
| `plantBased` | Boolean | |
| `courses` | Text | `both` or `7` |
| `supplement` | Text | £14 |
| `addTo5` | Text | £8 |

**TastingPrices** (one row per tasting menu): `menuName` (Text), `courses` (Number, 0 for kids), `kids` (Boolean), `sortOrder` (Number), `price`, `lunchPrice`, `winePairing`, `nonAlcoholicPairing`, `pairingGlasses`, `note` (all Text).

**MenuFooter** (the notes at the end of each menu): `sortOrder` (Number), `heading`, `text`, `linkText`, `link` (all Text).

### 3. Add the code files
In the Code files list, add each file from the table above under **Backend** or **Public** with the same name, and paste its contents in. If the site already has an `http-functions.js` or `jobs.config`, add these functions or jobs to the existing file instead of replacing it.

### 4. Add the publishing key
Make up a long random key (for example from a password manager, 30+ characters). In the Wix dashboard: **Developer Tools → Secrets Manager → Store Secret**, name it `MENU_SYNC_KEY`, and paste the key. Keep it for step 6. Never put the key in the code or in the sheet's cells.

### 5. Publish, then fill the collections
Publish the site (the new code only runs once it's published). Then fill the collections for the first time with the sheet button (step 6), or in the editor: open `backend/menuSync.js`, select `syncMenus` and press **Run** (the play button next to the function). Check the three collections in the CMS now have rows.

### 6. Add "Publish to website now" to the sheet
In the **Apricity menus** sheet: **Extensions → Apps Script**. Replace the editor's contents with `sheet/PublishToWebsite.gs` and save. In **Project settings → Script properties**, add:
- `MENU_SYNC_URL`: `https://www.apricityrestaurant.com/_functions/menuSync`
- `MENU_SYNC_KEY`: the key from step 4

Reload the sheet. An **Apricity** menu appears; choose **Publish to website now**. The first time, Google asks you to allow the script to connect to the website. It then says "Published", or which menus it couldn't publish and why.

### 7. Design the pages
Add four new pages (hidden from the site menu for now): **Drinks**, **A la carte**, **Tasting menus** and **Kids' menu**. Design them however you like in the editor, using the elements below, and give each element its ID in its properties panel (`#` is not part of the ID). An element you leave out is simply skipped, and text elements with nothing to show are collapsed, so the layout closes up around them.

**Drinks** and **A la carte**

| ID | Element | Shows |
| --- | --- | --- |
| `noteBox` | Box | The boxed note (the Belu water on Drinks), with texts `noteTitle`, `notePrice`, `noteText` inside. Hidden when there's no note. Put it where you want it: at the end on Drinks. |
| `specialBox` | Box | Today's special (A la carte), hidden when there's none. Inside: text `specialLabel` ("Today's special"), and a repeater `specialRepeater` with texts `specialName`, `specialAllergens`, `specialPrice`, `specialPriceNote`, `specialDescription`. |
| `firstRepeater` | Repeater | Rows with no heading shown first (the bread): `firstName`, `firstAllergens`, `firstPrice`, `firstPriceNote`, `firstDescription`. |
| `sections` | Repeater | One item per section: texts `sectionTitle`, `sectionNote`, and inside it a repeater `items` with texts `itemName`, `itemAllergens`, `itemPrice`, `itemPriceNote`, `itemDescription`. |
| `footer` | Repeater | One item per footer note, with a rich text `footerText`. |

**Tasting menus**

| ID | Element | Shows |
| --- | --- | --- |
| `menus` | Repeater | One item per menu (7 courses, 5 courses): a box `menuBox` (clicked to choose) holding texts `menuTitle`, `menuPrice` and `menuLunch` ("Lunch & early dinner £79"). The chosen menu is filled Apricity blue with peach text. |
| `courseHeading` | Text | "7-course menu" or "5-course menu". |
| `firstRepeater` | Repeater | The bread, as on A la carte. |
| `courses` | Repeater | One item per course: texts `courseName` and `courseSupplement` ("£8 optional supplement" for the cheese course on 5 courses), and a repeater `dishes` with texts `dishOr` ("or", hidden before the first dish), `dishName`, `dishAllergens`, `dishSupplement` ("£14 supplement"). |
| `sidesBox` | Box | "Add on the side", holding a repeater `sides` with texts `sideName`, `sideAllergens`, `sidePrice`, `sidePriceNote`, `sideDescription`. |
| `pairingBox` | Box | The drinks pairing: texts `winePairing`, `naPairing` and `pairingGlasses` ("6 glasses"). |
| `footer` | Repeater | As above. |

The website shows both the dinner price and the lunch & early dinner price, since people read it at any time of day (the table menu shows whichever applies now).

**Kids' menu**: the Tasting menus elements without `sidesBox` and `pairingBox`; `menus` shows the one kids' menu with its price and note ("Up to age 12").

### 8. Add the page code
On each page, open the code panel at the bottom and replace its contents with the matching file from `pages/` (for example `pages/alacarte.js` on the A la carte page). Preview, then publish.

### 9. Switch over
When the new pages look right, swap them into the site menu in place of the current menu pages, and hide (don't delete) the old ones. To switch back, swap them again. The table menu and its QR codes are unaffected either way.

## Day to day

Staff carry on editing the **Apricity menus** sheet exactly as now (see `UPDATING-THE-MENU.md`).
- The table menu shows changes within about 5 minutes, as now.
- The website picks them up within the hour, or straight away with **Apricity → Publish to website now**. Google's published copy of the sheet can lag a few minutes behind an edit, so if a change you just made doesn't appear, wait a couple of minutes and publish again.
- The wine list on the website keeps working as it does today, from its own apricity_wines sheet.

**The footer notes** come from the sheet's **Footer** tab. Until that tab is added (see the main README), `MenuFooter` isn't updated; add the tab, then put its number in `footer:` at the top of `backend/menuCore.js`.

**If something looks wrong**, the sync's report is in the Wix dashboard under **Developer Tools → Logs** (search the site events for "Menu sync"), and "Publish to website now" shows it too.
