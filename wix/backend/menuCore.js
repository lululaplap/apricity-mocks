// Turns the published "Apricity menus" Google Sheet into rows for the website's Wix collections, and keeps those
// collections in step with it. Plain JavaScript with no Wix imports, so it can be tested anywhere: menuSync.js passes
// in Wix's fetch and wix-data.
//
// Collections (see wix/README.md for their fields):
//   MenuItems      every drink and dish on Drinks, A la carte, Tasting and Kids, one row each, with a `menu` field
//   TastingPrices  one row per tasting menu (7 courses, 5 courses, kids)
//   MenuFooter     the notes at the end of every menu (Apriciation, the charity)

// The published sheet (File → Share → Publish to web) and each tab's number (gid). Leave a gid empty to skip that tab.
export const SHEET = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRH461lNEKHLiOt1PwiXBaHZaFvvZ40PBM4OmvGivX--VYyvd5MQZyqb-ByvsShOZQho554CRt0ziFZ/pub";
export const TABS = {
  drinks: "582856367",
  alacarte: "1788082523",
  tasting: "1307369044",
  kids: "1728861107",
  tastingPrices: "1503099288",
  footer: "564008384"
};
export function tabUrl(gid) { return SHEET + "?gid=" + gid + "&single=true&output=csv"; }

// ---------- reading the sheet (the same rules as the table menu) ----------
export function parseCSV(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
// Rows become objects keyed by the lower-case column heading. Blank rows and rows with Show = "no" are left out.
export function toRows(text) {
  const all = parseCSV(String(text).replace(/^﻿/, ""));
  const head = (all.shift() || []).map((h) => h.trim().toLowerCase());
  return all.map((r) => {
    const o = {};
    head.forEach((h, i) => { if (h) o[h] = (r[i] || "").trim(); });
    return o;
  }).filter((o) => Object.keys(o).some((k) => k !== "show" && o[k]) && !/^(no|n|hide|hidden|false)$/i.test(o.show || ""));
}
export function money(v) { return /^\d+(\.\d+)?$/.test(v || "") ? "£" + v : (v || ""); }
export function isPlantBased(r) { return /\bP-B\b/.test((r.allergens || "") + " " + (r.description || "")); }

// Each tab must have these headings, or the tab is treated as unreadable and the website keeps what it has.
const NEEDS = {
  drinks: ["section", "item"], alacarte: ["section", "item"], tasting: ["course", "dish"], kids: ["course", "dish"],
  tastingPrices: ["menu", "price"], footer: ["text"]
};
export function checkHeadings(tab, text) {
  const head = (parseCSV(String(text).replace(/^﻿/, ""))[0] || []).map((h) => h.trim().toLowerCase());
  const missing = (NEEDS[tab] || []).filter((h) => head.indexOf(h) < 0);
  if (missing.length) throw new Error(tab + ": the sheet is missing the column" + (missing.length > 1 ? "s " : " ") + missing.join(", "));
}

// ---------- building the collection rows ----------
// Drinks and A la carte: Section | Item | Description | Allergens | Price | Price note | Section note | Show
// kind: "note" (Section "Note", a boxed notice), "special" (Section "Special"), "untitled" (no Section, like the
// bread, shown first with no heading) or "item". Sections keep the order they first appear in the sheet.
export function menuRows(menu, rows) {
  const order = {};
  return rows.map((r, i) => {
    const section = r.section || "";
    const kind = /^note$/i.test(section) ? "note" : /^specials?$/i.test(section) ? "special" : section ? "item" : "untitled";
    const key = kind === "item" ? section : "";
    if (!(key in order)) order[key] = Object.keys(order).length;
    return {
      _id: menu + "-" + (i + 1), menu, kind, section: kind === "item" ? section : "", sectionOrder: order[key], sortOrder: i + 1,
      item: r.item || "", description: r.description || "", allergens: r.allergens || "",
      price: money(r.price), priceNote: r["price note"] || "", sectionNote: r["section note"] || "",
      plantBased: isPlantBased(r), courses: "", supplement: "", addTo5: ""
    };
  });
}
// Tasting and Kids: Course | Dish | Allergens | Supplement | Courses (Both / 7 only) | Add to 5-course | Description | Price | Show
// kind: "dish" (a course choice), "before" (priced rows above the first course, like the bread) or "side" (priced rows
// below it, the sides). Courses keep the sheet's order.
export function tastingRows(menu, rows) {
  const order = {}; let seenCourse = false;
  return rows.map((r, i) => {
    const priced = !!r.price, course = r.course || "";
    const kind = priced ? (seenCourse ? "side" : "before") : "dish";
    if (kind === "dish") seenCourse = true;
    if (!(course in order)) order[course] = Object.keys(order).length;
    const seven = /7/.test(r.courses || "") && !/both|5/i.test(r.courses || "");
    return {
      _id: menu + "-" + (i + 1), menu, kind, section: course, sectionOrder: order[course], sortOrder: i + 1,
      item: r.dish || "", description: r.description || "", allergens: r.allergens || "",
      price: money(r.price), priceNote: "", sectionNote: "",
      plantBased: isPlantBased(r), courses: seven ? "7" : "both", supplement: money(r.supplement), addTo5: money(r["add to 5-course"])
    };
  });
}
// Tasting prices: Menu | Price | Lunch & early dinner | Wine pairing | Non-alcoholic pairing | Pairing glasses | Note
export function priceRows(rows) {
  return rows.map((r, i) => {
    const kids = /kid/i.test(r.menu || ""), courses = kids ? 0 : parseInt(r.menu, 10) || 0;
    return {
      _id: kids ? "kids" : "menu-" + (courses || i + 1), menuName: r.menu || "", courses, kids, sortOrder: i + 1,
      price: money(r.price), lunchPrice: money(r["lunch & early dinner"] || r["lunch & early evening"] || r["lunch price"]),
      winePairing: money(r["wine pairing"]), nonAlcoholicPairing: money(r["non-alcoholic pairing"] || r["alcohol-free pairing"]),
      pairingGlasses: r["pairing glasses"] || "", note: r.note || ""
    };
  }).filter((r) => r.menuName);
}
// Footer: Heading | Text | Link text | Link | Show
export function footerRows(rows) {
  return rows.map((r, i) => ({
    _id: "note-" + (i + 1), sortOrder: i + 1, heading: r.heading || "", text: r.text || "",
    linkText: r["link text"] || "", link: /^https?:\/\//i.test(r.link || "") ? r.link : ""
  }));
}

// ---------- keeping a collection in step ----------
// Saves the new rows (by _id) first, then removes the rows that are no longer in the sheet, so the website is never
// left empty part-way through. `where` limits it to one menu's rows in MenuItems.
async function replace(data, collection, rows, where) {
  const opts = { suppressAuth: true };
  let query = data.query(collection).limit(1000);
  if (where) query = query.eq(where[0], where[1]);
  let page = await query.find(opts), old = page.items.slice();
  while (page.hasNext()) { page = await page.next(); old = old.concat(page.items); }
  for (let i = 0; i < rows.length; i += 1000) await data.bulkSave(collection, rows.slice(i, i + 1000), opts);
  const keep = {}; rows.forEach((r) => { keep[r._id] = true; });
  const stale = old.map((r) => r._id).filter((id) => !keep[id]);
  for (let i = 0; i < stale.length; i += 1000) await data.bulkRemove(collection, stale.slice(i, i + 1000), opts);
  return { saved: rows.length, removed: stale.length };
}

// Reads every tab and updates the collections. A tab that can't be read (no connection, unpublished, a heading
// renamed) is skipped and reported, and its part of the website stays as it was. `fetchText(url)` returns the text
// of a URL; `data` is wix-data.
export async function sync(fetchText, data, tabs = TABS) {
  const report = { ok: [], skipped: [], errors: [] };
  async function read(tab) {
    if (!tabs[tab]) { report.skipped.push(tab); return null; }
    try {
      const text = await fetchText(tabUrl(tabs[tab]));
      checkHeadings(tab, text);
      const rows = toRows(text);
      if (!rows.length && tab !== "footer") throw new Error(tab + ": the sheet has no rows");
      return rows;
    } catch (e) { report.errors.push(tab + ": " + (e && e.message || e)); return null; }
  }
  // Saving one menu can fail (for example, a collection Wix created moments ago isn't ready yet): that's reported and
  // the other menus still go ahead.
  async function save(name, collection, rows, where) {
    try { report.ok.push(name + " " + JSON.stringify(await replace(data, collection, rows, where))); }
    catch (e) { report.errors.push(name + ": couldn't save to " + collection + " (" + (e && e.message || e) + ")"); }
  }
  for (const menu of ["drinks", "alacarte", "tasting", "kids"]) {
    const rows = await read(menu);
    if (!rows) continue;
    await save(menu, "MenuItems", menu === "tasting" || menu === "kids" ? tastingRows(menu, rows) : menuRows(menu, rows), ["menu", menu]);
  }
  const prices = await read("tastingPrices");
  if (prices) await save("tastingPrices", "TastingPrices", priceRows(prices));
  const foot = await read("footer");
  if (foot) await save("footer", "MenuFooter", footerRows(foot));
  return report;
}
