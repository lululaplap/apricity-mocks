// Fills the website's menu pages from the menu collections. Each page's code calls one of these with its $w.
// The element IDs it fills are listed in wix/README.md; an element a page doesn't have is skipped.
import wixData from "wix-data";
import { menuModel, tastingModel, footerHtml } from "public/menuModel";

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
