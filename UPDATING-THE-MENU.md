# Updating the table menu

The menu guests see after scanning the QR code is read from the **Apricity menus** Google Sheet. Change the sheet and the menu updates by itself. Nothing else needs doing.

**Changes usually appear within 5 minutes.** Google refreshes published sheets on its own schedule. Guests who already have the menu open see the change when they reload.

## The tabs

| Tab | What it controls |
| --- | --- |
| **Drinks** | Cocktails, To start, Soft, Beer & cider, To finish |
| **A la carte** | Bread, Starters, Mains, Sides, Puddings |
| **Tasting** | The courses, the dish choices and the sides |
| **Kids** | The Culinary Kids' tasting menu (its own *Kids* tab on the menu): courses and dish choices |
| **Tasting prices** | The 5-course, 7-course and kids' prices, and pairing prices |
| **Wine** | The wine list: your existing **apricity_wines** sheet, which also feeds the website. Keep using it exactly as you do now |
| **Chefs table** | Tonight's Chefs' Table courses, one row per course in the order served |
| **Chefs table details** | The Chefs' Table welcome line, date and personal message |
| **Special events** | The special event's menu, one row per dish in the order served |
| **Special events details** | The special event's welcome line, date, message and price |
| **Footer** | The notes at the end of every menu: the Apriciation contribution and the charity donation |

## Everyday changes

**Change a price.** Type the new price in the *Price* column. `18` and `£18` both work.

**Take a dish off for tonight.** Type `no` in its *Show* column. Type `yes` (or clear the cell) to bring it back. Don't delete the row, so it's quick to bring back.

**Add a dish.** Insert a row where you want it to appear and fill in *Section*, *Item*, *Allergens* and *Price*. The menu shows rows in the same order as the sheet.

**Add a new section** (for example "Snacks"). Type the new name in the *Section* column. Sections appear in the order they first appear in the sheet.

**A notice at the top of a menu** (like the Belu water on Drinks). Type `Note` in its *Section* column. It shows as a box at the top of that menu (on Drinks, at the end of the list instead), whatever row it's on, with its *Item*, *Price*, *Price note* and *Description*.

**Today's special** (A la carte). Add a row with `Special` in its *Section* column and fill in *Item*, *Description*, *Allergens* and *Price* as for any dish. It shows in a highlighted box at the top of the menu, headed *Today's special* (or *Today's specials* if there's more than one). Type `no` in *Show*, or delete the row, when it's gone.

**Something at the top with no heading** (like the bread). Leave its *Section* (or, on the Tasting tab, *Course*) empty and put the row first. It shows above the first section, with no heading and no button.

**Allergens.** Use the codes from the printed menu, separated by commas, for example `P-B, Mu`. Any dish with `P-B` appears when guests turn on the *Plant-based* filter.

**Change the charity, or the Apriciation note.** On the **Footer** tab, edit the *Text*. To link a name to a website, type the name exactly as it appears in the text in *Link text* and the full address (starting `https://`) in *Link*. To add another note, add a row; to hide one, type `no` in *Show*.

## Setting up the Chefs' Table for a booking

1. In **Chefs table details**, type the date (for example `Saturday 24th October`) and the guests' message (for example `HAPPY 50th BIRTHDAY NICK!`). Leave *Message* blank for no message.
2. In **Chefs table**, list tonight's courses in the order they're served, one dish per row:
   - *Course*: a name for the course, as on the **Tasting** tab (for example `Starter`, `Main`, `Dessert`). Guests don't see it; it ties a course's dishes together.
   - *Option*: `Main` for the dish everyone is served, or `Alternative` for a dish for other diets (for example a vegan main). Put each alternative on the row after its main dish, with the same *Course*. It shows in italics under the main dish, starting "or".
   - *Dish*, and optionally *Description* and *Allergens*. With allergen codes, the allergen key appears automatically.
3. After the booking, clear the message so the next guests don't see it.

## Setting up a special event

The special events menu is its own page with its own QR code. Like the Chefs' Table, it has Drinks and Wine but no link to the a la carte or tasting menus.

1. In **Special events details**, fill in the *Text* for each *Item*:
   - *Welcome*: the event's name, for example `New Year's Eve at Apricity`.
   - *Date*: for example `Thursday 31st December`.
   - *Message*: optional, for example `Happy New Year!`.
   - *Price*: optional, for example `150`. It shows in small text at the end of the menu.
   - *Price note*: optional small line under the price, for example `per person · wine pairing £95`.
   - *Snow*: optional. Type `yes` for gently falling snow behind the menu; `no`, or leave it out, for none. Guests whose phone is set to reduce motion don't see it. The Chefs' Table can have a *Snow* row too, in **Chefs table details**.

   Leave any *Text* blank to leave it out.
2. In **Special events**, list the dishes course by course, as on the **Tasting** tab: *Course*, *Dish*, and optionally *Description*, *Allergens* and *Supplement*.
   - Give each dish its course (for example `To start`, `Main course`, `Dessert`). Dishes with the same *Course* show under that heading with "or" between them, and the menu tells guests to "Choose one dish from each course", as on the tasting menu.
   - A course with one dish (for example `Pre dessert`) is served to everyone.
   - *Supplement*: the extra charge for a dish, for example `£15`. It shows on the right, as on the tasting menu. Give every dish in a course the same supplement (the cheese course, say) and it shows once, beside the course heading, as an optional supplement.
   - *Price*: for a row with no *Course*, such as the bread. A course where every dish has its own *Price*, such as `Drinks pairing` (non-alcoholic £50, core wine £99), shows after the menu as a priced list, laid out like the tasting menu's drinks pairing: the course name as the heading, the price on the right of each line and no "or" between them, because it isn't a choice of courses. Its *Course note* (for example `6 glasses`) shows beside the heading. These rows show above the menu with their price, as on the tasting menu.
   - *Course note*: optional, for example `All served with roasted Sussex carrots, crispy roast potatoes and Brussels sprouts`. Type it on any one row of the course; it shows once, in italics, under that course's dishes.
   - *Allergens*: with `P-B` on the plant-based dishes, the menu has the same *Plant-based* button as the tasting menu.
   - (Leave *Course* blank on every row and the dishes show one per line, like the Chefs' Table.)
3. After the event, type `no` in the *Show* column of each dish, or clear the tab, ready for the next one.

**Chefs table details** can also have *Price* and *Price note* rows, as for special events.

## Column guide

**Drinks** and **A la carte**

| Column | What to type | Example |
| --- | --- | --- |
| Section | The heading the dish sits under | Starters |
| Item | The dish or drink | Roasted Sussex carrot, vadouvan, carrot top pesto, Bombay mix |
| Description | Optional second line | Pickled pine vodka, dry vermouth |
| Allergens | Allergen codes | P-B, Mu |
| Price | The price | £17 |
| Price note | Optional small line under the price | main £49 |
| Section note | Optional note beside the heading (fill in once per section) | 50ml |
| Show | `no` to hide | yes |

**Tasting**

| Column | What to type | Example |
| --- | --- | --- |
| Course | The course name | Second starter |
| Dish | One choice for that course | Cured chalk stream trout, greengage, crème fraîche, bergamot |
| Allergens | Allergen codes | F, D |
| Supplement | Extra charge for this choice, shown as *£14 supplement* | 14 |
| Courses | `Both`, or `7 only` for courses served only on the 7-course menu | 7 only |
| Add to 5-course | For a 7-only course that 5-course guests can add, the price. The 5-course menu then shows that course in full, labelled *Optional · £8 supplement* | 8 |
| Description, Price | Only for priced extras: the bread and the *Add on the side* rows. Priced rows above the first course show before the courses; those below the last course (the sides) open from a drop-down under the *Main course* | £8 |
| Show | `no` to hide | yes |

**Kids**: the same columns as *Tasting*. Usually only *Course*, *Dish*, *Allergens* and *Show* are filled in.

**Tasting prices**: one row per menu, with columns *Menu*, *Price*, *Lunch & early dinner*, *Wine pairing*, *Non-alcoholic pairing*, *Pairing glasses* and *Note*. The kids' row must have "Kids" somewhere in its *Menu* name (for example `Culinary Kids`), and its *Note* shows under the price (for example `Up to age 12`). The menu shows one price per tasting menu, depending on the time in London: the *Lunch & early dinner* price from 3am to 4pm, and the *Price* (dinner) from 4pm to 3am. If *Lunch & early dinner* is empty, the menu shows *Price* all day. To check either price at any time, add `?prices=lunch` or `?prices=dinner` to the menu's address.

**Wine** (the existing *apricity_wines* sheet): one row per wine. *Section* is `By the Glass` or `Bottles`, *Subsection* is the style heading (for example `Red — Soft & Juicy`), and *Unique Expression (♢)* is `yes` for the marked wines. *Glass Price (£)* and *Glass Size* are only for wines that are also sold by the glass from a bottle, like the sweet wines. To take a wine off, delete its row, as you do now. (If you'd rather hide wines than delete them, add a *Show* column and type `no`; the table menu understands it.)

**Footer**: one row per note, shown in the same order at the end of every menu.

| Column | What to type | Example |
| --- | --- | --- |
| Heading | Optional bold word at the start, followed by a dash | Apriciation |
| Text | The note | A donation of 50p per person is added to each bill… |
| Link text | Optional: the words in the text to turn into a link, exactly as they appear | City Harvest London |
| Link | The website address for that link | https://www.cityharvest.org.uk/ |
| Show | `no` to hide | yes |

## Please don't

- Rename or reorder the column headings in row 1.
- Rename the tabs.
- Unpublish the sheet (File → Share → Publish to web). The menu stops loading if you do.

If the menu shows "The menu didn't load", check that the sheet is still published, then reload the page.
