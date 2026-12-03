# The website's menus, from the same Google Sheet

The Wix website shows the same Drinks, A la carte, Tasting and Kids menus as the table menu, from the same **Apricity menus** sheet, so staff update the menu once.

**The code and the set-up guide live in the website's own repository**, `apricityrestaurant/apricityrestarauntwebsite`, which is connected to the Wix site:
- `src/backend/` (the sync) and `src/public/` (the page helpers)
- `docs/MENU-SYNC.md`: how it works and how to set it up in Wix

Code changes are made there on a branch and merged into `main`, which puts them in the Wix editor; they go live when the site is published from Wix.

This folder keeps what doesn't belong in the Wix site:

| File | What it's for |
| --- | --- |
| `sheet/PublishToWebsite.gs` | The sheet's **Apricity → Publish to website now** menu (Extensions → Apps Script; see the guide, step 5). |
| `test/test.mjs` | Tests the sync and page logic against `sheets/` and the live sheet: `node wix/test/test.mjs`. |
| `backend/`, `public/` | Copies of the website code that the tests run against. After changing the website code, copy it here and run the tests. |
