// Shapes the MenuItems and TastingPrices rows into what each website menu page shows, following the same rules as
// the table menu. Plain JavaScript with no Wix imports, so it can be tested anywhere; menuView.js puts it on the page.

const bySort = (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0);
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "s";

// Drinks and A la carte. Returns the boxed notes (the Belu water), today's specials, the rows with no heading that sit
// first (the bread), and the sections in sheet order, each with its items.
export function menuModel(items) {
  const rows = items.slice().sort(bySort), sections = [], index = {};
  rows.filter((r) => r.kind === "item").forEach((r) => {
    if (!(r.section in index)) { index[r.section] = sections.length; sections.push({ _id: "sec-" + slug(r.section), title: r.section, note: "", items: [] }); }
    const s = sections[index[r.section]];
    if (!s.note && r.sectionNote) s.note = r.sectionNote;
    s.items.push(r);
  });
  return {
    notes: rows.filter((r) => r.kind === "note"),
    specials: rows.filter((r) => r.kind === "special"),
    first: rows.filter((r) => r.kind === "untitled"),
    sections
  };
}

// Tasting and Kids. `courses` is 7 or 5 (ignored for kids). Returns the menu choices with prices, the rows shown before
// the courses (the bread), the courses with their dishes, the sides, and the pairing prices for the chosen menu.
// On the 5-course menu a 7-only course is left out, unless it can be added for a price (the cheese course): then it
// shows with an "optional supplement" amount.
export function tastingModel(items, prices, courses, kids) {
  const rows = items.slice().sort(bySort);
  const menus = prices.filter((p) => !!p.kids === !!kids && (kids || p.courses)).sort((a, b) => kids ? 0 : b.courses - a.courses);
  const chosen = kids ? menus[0] : menus.filter((m) => m.courses === courses)[0] || menus[0];
  const n = kids ? 0 : chosen ? chosen.courses : courses;
  const list = [], index = {};
  rows.filter((r) => r.kind === "dish").forEach((r) => {
    if (!(r.section in index)) { index[r.section] = list.length; list.push({ _id: "course-" + slug(r.section), title: r.section, sevenOnly: true, addTo5: "", dishes: [] }); }
    const c = list[index[r.section]];
    if (r.courses !== "7") c.sevenOnly = false;
    if (!c.addTo5 && r.addTo5) c.addTo5 = r.addTo5;
    if (r.item) c.dishes.push(r);
  });
  const shown = list.filter((c) => kids || n === 7 || !c.sevenOnly || c.addTo5).map((c) => ({
    _id: c._id, title: c.title, dishes: c.dishes,
    supplement: !kids && n !== 7 && c.sevenOnly && c.addTo5 ? c.addTo5 : ""
  }));
  return {
    menus: menus.map((m) => ({ _id: m._id, title: kids ? m.menuName : m.courses + " courses", courses: m.courses, price: m.price, lunchPrice: m.lunchPrice, note: m.note, chosen: m === chosen })),
    chosen: chosen || null,
    heading: kids ? (chosen && chosen.menuName ? chosen.menuName + "’ menu" : "Kids’ menu") : n + "-course menu",
    first: rows.filter((r) => r.kind === "before"),
    courses: shown,
    sides: rows.filter((r) => r.kind === "side"),
    pairing: !kids && chosen && (chosen.winePairing || chosen.nonAlcoholicPairing) ? {
      wine: chosen.winePairing, nonAlcoholic: chosen.nonAlcoholicPairing,
      glasses: /^\d+$/.test(chosen.pairingGlasses || "") ? chosen.pairingGlasses + " glasses" : chosen.pairingGlasses || ""
    } : null
  };
}

// The footer notes as HTML for a Wix rich text element: the heading in bold before the text, and the first place the
// link text appears turned into a link.
const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export function footerHtml(note) {
  let text = esc(note.text);
  if (note.linkText && note.link && text.indexOf(esc(note.linkText)) > -1)
    text = text.replace(esc(note.linkText), '<a href="' + esc(note.link) + '" target="_blank">' + esc(note.linkText) + "</a>");
  return "<p>" + (note.heading ? "<strong>" + esc(note.heading) + "</strong> - " : "") + text + "</p>";
}
