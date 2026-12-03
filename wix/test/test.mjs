// Tests the website sync and page layout logic against the sheet copies in sheets/ and, if reachable, the live sheet.
// Run: node wix/test/test.mjs   (from the repo root)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import * as core from "../backend/menuCore.js";
import { menuModel, tastingModel, footerHtml } from "../public/menuModel.js";
import { alacarteHtml, tastingHtml, kidsHtml, drinksHtml, notesHtml, keep, trailingCodes } from "./menuText.node.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)), sheets = path.join(here, "..", "..", "sheets");
const local = { drinks: "drinks", alacarte: "alacarte", tasting: "tasting", kids: "kids", tastingPrices: "tasting-prices", footer: "footer" };
const read = (tab) => fs.readFileSync(path.join(sheets, local[tab] + ".csv"), "utf8");

// A stand-in for wix-data: collections in memory, with the query, bulkSave and bulkRemove the sync uses.
function fakeData() {
  const db = {};
  const table = (c) => (db[c] = db[c] || {});
  return {
    db,
    query(c) {
      const filters = [];
      const q = { limit: () => q, eq: (k, v) => { filters.push([k, v]); return q; },
        find: async () => {
          const items = Object.values(table(c)).filter((r) => filters.every(([k, v]) => r[k] === v));
          return { items, hasNext: () => false };
        } };
      return q;
    },
    async bulkSave(c, rows) { rows.forEach((r) => { table(c)[r._id] = Object.assign({}, r); }); },
    async bulkRemove(c, ids) { ids.forEach((id) => { delete table(c)[id]; }); }
  };
}
const tabsAll = Object.assign({}, core.TABS);
const byGid = Object.fromEntries(Object.entries(tabsAll).map(([t, g]) => [g, t]));
const fromLocal = async (url) => read(byGid[new URL(url).searchParams.get("gid")]);

let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log("ok  " + name); }

await test("reads the sheet copies like the table menu", async () => {
  const drinks = core.toRows(read("drinks"));
  assert.ok(drinks.length > 20);
  assert.equal(core.toRows("Section,Item,Show\nA,x,no\n,,\nB,y,yes\n").length, 1, "Show=no and blank rows are left out");
  assert.equal(core.money("18"), "£18"); assert.equal(core.money("£18"), "£18");
});

await test("syncs every menu into the collections", async () => {
  const data = fakeData();
  const report = await core.sync(fromLocal, data, tabsAll);
  assert.deepEqual(report.errors, []);
  const items = Object.values(data.db.MenuItems);
  for (const m of ["drinks", "alacarte", "tasting", "kids"]) assert.ok(items.some((r) => r.menu === m), m);
  assert.equal(Object.keys(data.db.TastingPrices).length, 3);
  assert.equal(Object.keys(data.db.MenuFooter).length, 2);
});

await test("a re-sync removes rows taken off the sheet, and keeps the rest", async () => {
  const data = fakeData();
  await core.sync(fromLocal, data, tabsAll);
  const before = Object.values(data.db.MenuItems).filter((r) => r.menu === "drinks").length;
  const fewer = async (url) => {
    const tab = byGid[new URL(url).searchParams.get("gid")], text = read(tab);
    return tab === "drinks" ? text.split(/\r?\n/).slice(0, -3).join("\n") : text;
  };
  await core.sync(fewer, data, tabsAll);
  const after = Object.values(data.db.MenuItems).filter((r) => r.menu === "drinks").length;
  assert.ok(after < before && after > 0, before + " -> " + after);
  assert.ok(Object.values(data.db.MenuItems).some((r) => r.menu === "alacarte"));
});

await test("a tab that can't be read leaves its menu as it was", async () => {
  const data = fakeData();
  await core.sync(fromLocal, data, tabsAll);
  const count = Object.values(data.db.MenuItems).filter((r) => r.menu === "alacarte").length;
  const broken = async (url) => {
    const tab = byGid[new URL(url).searchParams.get("gid")];
    if (tab === "alacarte") throw new Error("offline");
    if (tab === "drinks") return "Sektion,Thing\nx,y\n";       // a renamed heading
    if (tab === "kids") return "Course,Dish,Show\n";            // emptied by mistake
    return read(tab);
  };
  const report = await core.sync(broken, data, tabsAll);
  assert.equal(report.errors.length, 3, JSON.stringify(report.errors));
  assert.equal(Object.values(data.db.MenuItems).filter((r) => r.menu === "alacarte").length, count);
  assert.ok(Object.values(data.db.MenuItems).some((r) => r.menu === "drinks"));
  assert.ok(Object.values(data.db.MenuItems).some((r) => r.menu === "kids"));
});

await test("a la carte page: special, bread first, sections in order", async () => {
  const data = fakeData(); await core.sync(fromLocal, data, tabsAll);
  const m = menuModel(Object.values(data.db.MenuItems).filter((r) => r.menu === "alacarte"));
  assert.equal(m.specials.length, 1);
  assert.ok(/sourdough/i.test(m.first[0].item));
  assert.deepEqual(m.sections.map((s) => s.title), ["Starters", "Mains", "Sides", "Puddings"]);
});

await test("tasting page: 7 and 5 courses, cheese as an optional supplement, sides and pairings", async () => {
  const data = fakeData(); await core.sync(fromLocal, data, tabsAll);
  const items = Object.values(data.db.MenuItems).filter((r) => r.menu === "tasting"), prices = Object.values(data.db.TastingPrices);
  const seven = tastingModel(items, prices, 7, false), five = tastingModel(items, prices, 5, false);
  assert.deepEqual(seven.menus.map((m) => m.title), ["7 courses", "5 courses"]);
  assert.equal(seven.heading, "7-course menu");
  assert.ok(seven.courses.some((c) => /middle/i.test(c.title)));
  assert.ok(!five.courses.some((c) => /middle/i.test(c.title)), "7-only course left out of 5");
  const cheese = five.courses.find((c) => /cheese/i.test(c.title));
  assert.equal(cheese.supplement, "£8");
  assert.equal(seven.courses.find((c) => /cheese/i.test(c.title)).supplement, "");
  assert.ok(seven.courses.some((c) => c.dishes.some((d) => d.supplement === "£14")));
  assert.ok(seven.sides.length >= 3 && seven.first.length === 1);
  assert.equal(seven.pairing.glasses, "6 glasses");
  assert.equal(seven.menus[0].lunchPrice, "£79");
});

await test("kids page", async () => {
  const data = fakeData(); await core.sync(fromLocal, data, tabsAll);
  const m = tastingModel(Object.values(data.db.MenuItems).filter((r) => r.menu === "kids"), Object.values(data.db.TastingPrices), 7, true);
  assert.equal(m.menus.length, 1); assert.equal(m.menus[0].price, "£36");
  assert.equal(m.heading, "Culinary Kids’ menu");
  assert.equal(m.pairing, null); assert.equal(m.sides.length, 0);
});

await test("footer notes", async () => {
  const rows = core.footerRows(core.toRows(read("footer")));
  const html = footerHtml(rows[1]);
  assert.ok(html.includes('<a href="https://www.cityharvest.org.uk/" target="_blank">City Harvest London</a>'), html);
  assert.ok(footerHtml(rows[0]).startsWith("<p><strong>Apriciation</strong> - "));
});

await test("website text: the pages' own formatting, from the sheet", async () => {
  const data = fakeData(); await core.sync(fromLocal, data, tabsAll);
  const items = (m) => Object.values(data.db.MenuItems).filter((r) => r.menu === m).sort((a, b) => a.sortOrder - b.sortOrder);
  const prices = Object.values(data.db.TastingPrices);
  const alc = alacarteHtml(items("alacarte"));
  assert.ok(alc.includes('<span style="font-size:14px;">V, D</span> £17'), "allergen codes at 14px, then the price");
  for (const html of [alc]) {
    assert.ok(!/font-size:(1[0-3]|[0-9])px/.test(html), "nothing under 14px");
    assert.ok(!/brandon-grot-w0\d-light/.test(html), "no thin Brandon Light");
    assert.ok(/<h2 /.test(html), "real headings");
  }
  assert.ok(alc.includes(">STARTERS<") && alc.includes("TODAY’S SPECIAL"));
  // Checks the text a visitor reads, whatever spans style it.
  const t = tastingHtml(items("tasting"), prices).replace(/<(?!\/?(p|h\d)\b)[^>]+>/g, "");
  assert.ok(t.includes("5-Course Tasting Menu £85") && t.includes("(Lunch &amp; early evening special £65*)"));
  assert.ok(t.includes("MIDDLE COURSE (for 7-courses)") && t.includes("(Supplement £14)") && t.includes("ADD ON THE SIDE:"));
  assert.ok(t.indexOf("ADD ON THE SIDE:") > t.indexOf("MAIN COURSE") && t.indexOf("ADD ON THE SIDE:") < t.indexOf("CHEESE COURSE"));
  assert.ok(kidsHtml(items("kids"), prices).includes("5-Course Culinary Kids&#39; Tasting Menu £36"));
  assert.ok(drinksHtml(items("drinks"), ["Cocktails"], { Cocktails: "Today’s cocktails" }).includes("TODAY’S COCKTAILS"));
  assert.deepEqual(trailingCodes("or yellow pea hummus, chilli (P-B)"), { text: "or yellow pea hummus, chilli", codes: "P-B" });
  const kept = keep('<p style="font-size:12px; line-height:normal;"><span style="font-family:brandon-grot-w01-light,sans-serif;">Booking Terms</span></p>', { from: "Booking Terms" }).tail;
  assert.ok(kept.includes("font-size:14px") && kept.includes("league-spartan") && kept.includes("line-height:1.4em") && kept.includes("Booking Terms"), kept);
  const own = keep('<p class="font_8">Intro</p><p class="font_8">TO FINISH</p><p class="font_8">x</p><p class="font_8">OUR FAVOURITE SPIRITS</p><p>y</p>', { before: "TO FINISH", from: "OUR FAVOURITE SPIRITS" });
  const words = (h) => h.replace(/<[^>]+>/g, "").trim();
  assert.ok(words(own.head) === "Intro" && words(own.tail).startsWith("OUR FAVOURITE SPIRITS"), JSON.stringify(own));
  assert.ok(own.tail.includes("color:#034852"), "kept capitalised lines are set as headings");
});

await test("a collection that won't take rows yet is reported, and the other menus still save", async () => {
  const data = fakeData(), save = data.bulkSave;
  data.bulkSave = async (c, rows) => { if (c === "TastingPrices") throw new Error("collection not ready"); return save(c, rows); };
  const report = await core.sync(fromLocal, data, tabsAll);
  assert.ok(report.errors.some((e) => /tastingPrices: couldn't save to TastingPrices/.test(e)), JSON.stringify(report.errors));
  assert.ok(Object.values(data.db.MenuItems).some((r) => r.menu === "drinks"));
});

await test("website notes: the Footer tab, and Drinks' Note rows first", async () => {
  const data = fakeData(); await core.sync(fromLocal, data, tabsAll);
  const foot = Object.values(data.db.MenuFooter), notes = Object.values(data.db.MenuItems).filter((r) => r.menu === "drinks" && r.kind === "note");
  const html = notesHtml(foot, notes), words = html.replace(/<[^>]+>/g, "");
  assert.ok(words.indexOf("Belu") > -1 && words.indexOf("Belu") < words.indexOf("Apriciation") && words.indexOf("Apriciation") < words.indexOf("City Harvest"));
  assert.ok(html.includes('<a href="https://www.cityharvest.org.uk/" target="_blank"'));
  assert.ok(!/font-size:(1[0-3]|[0-9])px/.test(html));
  const kept = keep("<p>KEY</p><p>&#39;Apriciation&#39; - old</p><p>old charity</p>", { before: ["APRICIATION"] });
  assert.equal(kept.head.replace(/<[^>]+>/g, ""), "KEY", "the allergen key above the notes is kept, quotes before Apriciation ignored");
});

// The live sheet, if this machine can reach it.
let live = null;
try {
  const res = await fetch(core.tabUrl(core.TABS.drinks));
  if (res.ok) live = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.text(); };
} catch (e) { /* offline */ }
if (live) await test("syncs the live published sheet", async () => {
  const data = fakeData();
  const report = await core.sync(live, data);
  assert.deepEqual(report.errors, [], JSON.stringify(report.errors));
  console.log("    live:", report.ok.join(" | "), report.skipped.length ? "| skipped " + report.skipped.join(", ") : "");
  const t = tastingModel(Object.values(data.db.MenuItems).filter((r) => r.menu === "tasting"), Object.values(data.db.TastingPrices), 7, false);
  assert.ok(t.courses.length >= 5);
});
else console.log("--  live sheet not reachable; skipped");

console.log(passed + " passed");
