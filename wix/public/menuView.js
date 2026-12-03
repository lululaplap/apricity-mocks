// Fills the website's menu pages from the menu collections. Each page's code calls one of these with its $w.
// The element IDs it fills are listed in wix/README.md; an element a page doesn't have is skipped.
import wixData from "wix-data";
import { menuModel, tastingModel, footerHtml } from "public/menuModel";
import { alacarteHtml, tastingHtml, kidsHtml, drinksHtml, notesHtml, keep } from "public/menuText";

const BLUE = "#034852", PEACH = "#F9C6BA";

async function all(collection, where) {
  let q = wixData.query(collection).ascending("sortOrder").limit(1000);
  if (where) q = q.eq(where[0], where[1]);
  return (await q.find()).items;
}
// Sets a text element, or collapses it when there's nothing to show. Missing elements are ignored.
function put(el, value) {
  try { if (value) { el.text = value; el.expand(); } else el.collapse(); } catch (e) { /* not on this page */ }
}
function show(el, on) { try { if (on) el.expand(); else el.collapse(); } catch (e) { /* not on this page */ } }
function fill(repeater, rows, each) {
  try { repeater.onItemReady(each); repeater.data = rows; show(repeater, rows.length > 0); } catch (e) { /* not on this page */ }
}
// One dish or drink: name, allergen codes, price, price note and description.
function item(prefix) {
  return ($item, r) => {
    put($item("#" + prefix + "Name"), r.item);
    put($item("#" + prefix + "Allergens"), r.allergens);
    put($item("#" + prefix + "Price"), r.price);
    put($item("#" + prefix + "PriceNote"), r.priceNote);
    put($item("#" + prefix + "Description"), r.description);
  };
}

// Drinks or A la carte: renderMenu($w, "drinks") or renderMenu($w, "alacarte").
export async function renderMenu($w, menu) {
  const m = menuModel(await all("MenuItems", ["menu", menu]));
  const note = m.notes[0];
  show($w("#noteBox"), !!note);
  if (note) { put($w("#noteTitle"), note.item); put($w("#notePrice"), note.price); put($w("#noteText"), note.description); }
  show($w("#specialBox"), m.specials.length > 0);
  put($w("#specialLabel"), m.specials.length > 1 ? "Today’s specials" : "Today’s special");
  fill($w("#specialRepeater"), m.specials, item("special"));
  fill($w("#firstRepeater"), m.first, item("first"));
  fill($w("#sections"), m.sections, ($s, s) => {
    put($s("#sectionTitle"), s.title);
    put($s("#sectionNote"), s.note);
    fill($s("#items"), s.items, item("item"));
  });
  await renderFooter($w);
}

// Tasting (kids false) or Kids (kids true). The tasting page switches between 7 and 5 courses, showing both the
// dinner price and the lunch & early dinner price, since the website is read at any time of day.
export async function renderTasting($w, kids) {
  const [items, prices] = await Promise.all([all("MenuItems", ["menu", kids ? "kids" : "tasting"]), all("TastingPrices")]);
  let courses = 7;
  // The menu choices are drawn once; choosing one restyles them (repeaters don't redraw items they already have).
  fill($w("#menus"), tastingModel(items, prices, courses, kids).menus, ($item, choice) => {
    put($item("#menuTitle"), choice.title);
    put($item("#menuPrice"), choice.price);
    put($item("#menuLunch"), choice.lunchPrice ? "Lunch & early dinner " + choice.lunchPrice : choice.note);
    if (!kids) try { $item("#menuBox").onClick(() => { courses = choice.courses; draw(); }); } catch (e) { /* no box */ }
  });
  function draw() {
    const m = tastingModel(items, prices, courses, kids);
    try {
      $w("#menus").forEachItem(($item, choice) => {
        const on = m.chosen && m.chosen._id === choice._id;
        $item("#menuBox").style.backgroundColor = on ? BLUE : PEACH;
        ["#menuTitle", "#menuPrice", "#menuLunch"].forEach((id) => {
          const el = $item(id);
          if (el.text) el.html = '<p style="color:' + (on ? PEACH : BLUE) + '">' + el.text + "</p>";
        });
      });
    } catch (e) { /* no menu choices on this page */ }
    put($w("#courseHeading"), m.heading);
    fill($w("#firstRepeater"), m.first, item("first"));
    // Course ids include the menu (7 or 5), so switching redraws every course, including the cheese course's supplement.
    fill($w("#courses"), m.courses.map((c) => Object.assign({}, c, { _id: c._id + "-" + courses })), ($c, c) => {
      put($c("#courseName"), c.title);
      put($c("#courseSupplement"), c.supplement ? c.supplement + " optional supplement" : "");
      fill($c("#dishes"), c.dishes.map((d, i) => Object.assign({}, d, { first: i === 0 })), ($d, d) => {
        show($d("#dishOr"), !d.first);
        put($d("#dishName"), d.item);
        put($d("#dishAllergens"), d.allergens);
        put($d("#dishSupplement"), d.supplement ? d.supplement + " supplement" : "");
      });
    });
    show($w("#sidesBox"), m.sides.length > 0);
    fill($w("#sides"), m.sides, item("side"));
    show($w("#pairingBox"), !!m.pairing);
    if (m.pairing) { put($w("#winePairing"), m.pairing.wine); put($w("#naPairing"), m.pairing.nonAlcoholic); put($w("#pairingGlasses"), m.pairing.glasses); }
  }
  draw();
  await renderFooter($w);
}

// The Apriciation and charity notes, into a repeater #footer with a rich text element #footerText.
export async function renderFooter($w) {
  const notes = await all("MenuFooter");
  fill($w("#footer"), notes, ($n, n) => { try { $n("#footerText").html = footerHtml(n); } catch (e) { /* not on this page */ } });
}

// ---------- writing into the existing text boxes (the pages keep their current design) ----------
// Each takes a text box already on the page. If the menu can't be loaded, the box keeps what it has.

// Finds a page's menu text box: the one with the given ID if it has been set in the editor, otherwise the text box
// whose saved text contains `phrase` (such as "STARTERS"). Returns null, and logs why, if there isn't one, so nothing
// on the page changes.
const norm = (t) => String(t || "").replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").toUpperCase();
export function findBox($w, id, phrase) {
  try { const byId = $w("#" + id); if (byId && typeof byId.html === "string") { console.log("Menu text: using #" + id); return byId; } } catch (e) { /* no such ID */ }
  try {
    const all = $w("Text"), list = Array.isArray(all) ? all : all && typeof all.length === "number" ? Array.from(all) : [];
    const hit = list.filter((t) => norm(t.text).indexOf(norm(phrase)) > -1)[0];
    if (hit) { console.log("Menu text: found the box containing \"" + phrase + "\": #" + hit.id); return hit; }
  } catch (e) { /* type selection not available */ }
  console.log("Menu text: this page has no text box with ID " + id + " or containing \"" + phrase + "\", so it's left as it is. If it should show the menu, give its text box the ID " + id + " in the editor.");
  return null;
}

// Every step says what it did in the developer console (Preview → Developer Console), so a page that doesn't change
// shows why.
function write(box, html, keepOpts, name) {
  try {
    if (!box) return;
    if (!html) { console.log("Menu text: " + name + ": nothing to write"); return; }
    const own = keepOpts ? keep(box.html, keepOpts) : { head: "", tail: "" };
    box.html = [own.head, html, own.tail].filter(Boolean).join("\n");
    console.log("Menu text: " + name + ": written into #" + box.id);
  } catch (e) { console.log("Menu text: " + name + ": couldn't fill #" + (box && box.id), e); }
}
async function load(collection, where) {
  try {
    const rows = await all(collection, where);
    console.log("Menu text: " + collection + (where ? " (" + where[1] + ")" : "") + ": " + rows.length + " rows" +
      (rows.length ? "" : ". Empty, so the page keeps its saved text: run syncMenus (Backend → menuSync.js) first"));
    return rows;
  } catch (e) { console.log("Menu text: couldn't load " + collection + ". Has syncMenus created it? ", e); return []; }
}

// A la carte: writeALaCarte($w("#alacarteMenu")).
export async function writeALaCarte(box) {
  const items = await load("MenuItems", ["menu", "alacarte"]);
  if (items.length) write(box, alacarteHtml(items), null, "A la carte");
}
// Tasting menus: writeTasting($w("#tastingMenu")).
export async function writeTasting(box) {
  const [items, prices] = await Promise.all([load("MenuItems", ["menu", "tasting"]), load("TastingPrices")]);
  if (items.length && prices.length) write(box, tastingHtml(items, prices), null, "Tasting");
}
// Kids: writeKids($w("#kidsMenu"), { from: "Booking Terms" }) keeps the booking terms below the menu.
export async function writeKids(box, keepOpts) {
  const [items, prices] = await Promise.all([load("MenuItems", ["menu", "kids"]), load("TastingPrices")]);
  if (items.length && prices.length) write(box, kidsHtml(items, prices), keepOpts, "Kids");
}
// Drinks, over several boxes: writeDrinks([{ box: $w("#drinksCocktails"), sections: ["Cocktails"], headings: {...} }, ...]).
// A box can keep its own text with `keep: { before, from }`, match today's spacing with `gaps` (see drinksHtml), and
// one box marked `rest: true` also takes any section
// that isn't listed for another box, so a section added to the sheet still appears.
export async function writeDrinks(boxes) {
  const items = await load("MenuItems", ["menu", "drinks"]);
  if (!items.length) return;
  const listed = [].concat(...boxes.map((b) => b.sections));
  const extra = [...new Set(items.filter((r) => r.kind === "item" && listed.indexOf(r.section) < 0).map((r) => r.section))];
  boxes.forEach((b) => write(b.box, drinksHtml(items, b.rest ? b.sections.concat(extra) : b.sections, b.headings, b.gaps), b.keep, "Drinks " + b.sections.join(", ")));
}

// The notes at the end of a page: writeNotes(box, { drinks: true }) on Drinks (the tab's Note rows, then the Footer
// tab), writeNotes(box, { before: [...] }) on the food pages (the Footer tab, below the allergen key and traces
// warning they keep). Without the Footer tab's rows the box is left as it is, so the notes never go missing.
export async function writeNotes(box, opts = {}) {
  const footer = await load("MenuFooter");
  if (!footer.length) return;
  const notes = opts.drinks ? (await load("MenuItems", ["menu", "drinks"])).filter((r) => r.kind === "note") : [];
  write(box, notesHtml(footer, notes), opts.before ? { before: opts.before } : null, "Notes");
}
