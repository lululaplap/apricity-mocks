// Writes the menus into the website's existing text boxes, in the layout those boxes already use (the site's
// Paragraph style, bold headings, "or" and "—" lines, centred tasting and kids' menus), adjusted to meet the
// accessibility standards in the table menu's accessibility/REPORT.md: regular-weight text and nothing under 14px. Plain JavaScript with no Wix imports, so it can be tested anywhere; menuView.js
// puts the result on the page.
import { menuModel, tastingModel } from "../public/menuModel.js";

const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// The site's own Paragraph font (League Spartan), in regular weight. The text typed into these boxes used Brandon
// Grotesque Light, the only Brandon weight the site has, which is too thin to read easily.
const FONT = "font-family:league-spartan-v2,sans-serif;";
const MIN = "font-size:14px;";  // the smallest text: allergen codes, descriptions, notes
const p = (style, inner) => '<p class="font_8" style="' + style + '">' + inner + "</p>";
// Headings are real headings, so screen readers can jump between sections, but styled exactly like the paragraphs
// around them (same class, size and spacing), so they look as they do now.
const h = (level, style, inner) => "<h" + level + ' class="font_8" style="' + style + ' margin:0;">' + inner + "</h" + level + ">";
// Text in the website's dark grey (7.5:1 on the peach) with a little less letter spacing than the boxes' 0.05em, as
// League Spartan is a wide font; headings, "or" and supplements in the Apricity blue the site's own headings use
// (6.7:1), in a medium weight rather than heavy bold. Both meet the 6.7:1 floor.
const TEXT = "font-weight:400; color:#3A3A3A; letter-spacing:0.02em;";
const ACCENT = "font-weight:500; color:#034852; letter-spacing:0.06em;";
const HEAD = "font-weight:500; color:#034852; letter-spacing:0.12em;";
const regular = (html) => '<span style="' + FONT + " " + TEXT + '">' + html + "</span>";
const bold = (html) => '<span style="' + FONT + " " + ACCENT + '">' + html + "</span>";
const heading = (html) => '<span style="' + FONT + " " + HEAD + '">' + html + "</span>";
const small = (codes) => codes ? ' <span style="' + MIN + '">' + esc(codes) + "</span>" : "";
const upper = (s) => String(s || "").toUpperCase();
const CODES = ["V", "P-B", "C", "Ce", "D", "E", "F", "P", "G", "L", "N", "Mo", "Mu", "S", "SD", "Se", "A"];

// "or yellow pea hummus, chilli (P-B, Se)" → text "or yellow pea hummus, chilli" and codes "P-B, Se", so the codes
// can be set small like the rest.
export function trailingCodes(text) {
  const m = /^(.*?)\s*\(([^()]+)\)\s*$/.exec(text || "");
  if (m && m[2].split(/\s*,\s*/).every((c) => CODES.indexOf(c) > -1)) return { text: m[1], codes: m[2] };
  return { text: text || "", codes: "" };
}
// A short description such as "25ml" or "0.5% · 330ml" sits after the price, in brackets; a longer one is a line of
// its own.
const isShort = (d) => !!d && d.length <= 20 && d.indexOf(",") < 0;

// ---------- A la carte: left-aligned, a blank line between dishes ----------
const ALC = "line-height:1.5em; font-size:16px;";
function alcDish(r) {
  const price = esc(r.price) + (r.priceNote ? " (" + esc(r.priceNote) + ")" : "");
  const desc = trailingCodes(r.description);
  // A description starting "or" is an alternative: on the bread (no section) it's a line of its own, with the price
  // after it; on a side it follows on the same line.
  if (/^or\b/i.test(desc.text) && r.kind === "untitled") {
    return p(ALC, regular(esc(r.item) + small(r.allergens))) + p(ALC, regular(esc(desc.text) + small(desc.codes) + (price ? " " + price : "")));
  }
  if (/^or\b/i.test(desc.text)) return p(ALC, regular(esc(r.item) + small(r.allergens) + " " + esc(desc.text) + small(desc.codes) + (price ? " " + price : "")));
  const note = desc.text ? ' <span style="' + MIN + '">(' + esc(desc.text.charAt(0).toLowerCase() + desc.text.slice(1)) + ")</span>" : "";
  return p(ALC, regular(esc(r.item) + note + small(r.allergens || desc.codes) + (price ? " " + price : "")));
}
const alcHeading = (t) => h(2, ALC, heading(esc(upper(t))));
const blank = (style) => p(style, "&nbsp;");
export function alacarteHtml(items) {
  const m = menuModel(items), out = [];
  if (m.specials.length) {
    out.push(alcHeading(m.specials.length > 1 ? "Today’s specials" : "Today’s special"), blank(ALC));
    m.specials.forEach((r) => out.push(alcDish(r), blank(ALC)));
    out.push(blank(ALC));
  }
  m.first.forEach((r) => out.push(alcDish(r), blank(ALC)));
  m.sections.forEach((s) => {
    out.push(blank(ALC), alcHeading(s.title + (s.note ? " (" + s.note + ")" : "")), blank(ALC));
    s.items.forEach((r, i) => { out.push(alcDish(r)); if (i < s.items.length - 1) out.push(blank(ALC)); });
  });
  return out.join("\n");
}

// ---------- Tasting: centred, both menus' prices at the top, one course list with the 7-course extras marked ----------
const TST = "text-align:center; font-size:16px;";
const WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const glassesText = (g) => { const n = parseInt(g, 10); return n ? "(" + (WORDS[n] || n) + " glasses)" : g ? "(" + g + ")" : ""; };
function tstLine(r, star) {
  const desc = trailingCodes(r.description);
  return p(TST, regular((star ? "*" : "") + esc(r.item) + small(r.allergens) + (desc.text ? " " + esc(desc.text) + small(desc.codes) : "") + (r.price ? " " + esc(r.price) : "")));
}
const or = (style) => p(style, bold("or"));
const dash = (style) => p(style, regular("&mdash;"));
// Wording that isn't in the sheet, as it reads on the website today.
export const TASTING_WORDS = {
  lunch: "Lunch & early evening special",
  lunchNote: "*Valid for lunch & pre-booked early dinner reservations, for groups of up to 6 guests",
  choose: "CHOOSE ONE DISH PER COURSE",
  chooseNote: "(apart from the pre-dessert):",
  sevenOnly: " (for 7-courses)"
};
export function tastingHtml(items, prices, words = TASTING_WORDS) {
  const seven = tastingModel(items, prices, 7, false), five = tastingModel(items, prices, 5, false), out = [];
  // Prices: the shorter menu first, as on the website today.
  const menus = prices.filter((x) => !x.kids && x.courses).sort((a, b) => a.courses - b.courses);
  const cheese = five.courses.filter((c) => c.supplement)[0];
  menus.forEach((m, i) => {
    out.push(h(2, TST, '<span style="font-size:18px;">' + bold(m.courses + "-Course Tasting Menu " + esc(m.price) +
      (m.lunchPrice ? "<br>\n(" + esc(words.lunch) + " " + esc(m.lunchPrice) + "*)" : "")) + "</span>"));
    const adds = [];
    if (cheese && m.courses === 5) adds.push("ADD " + esc(cheese.title.toLowerCase()) + " " + esc(cheese.supplement));
    if (m.winePairing || m.nonAlcoholicPairing) adds.push("ADD wine pairing " + esc(m.winePairing) + " | non-alcoholic pairing " + esc(m.nonAlcoholicPairing));
    if (adds.length) out.push(p(TST, regular(adds.join("<br>\n"))));
    const g = glassesText(m.pairingGlasses);
    const note = i === menus.length - 1 && menus.some((x) => x.lunchPrice) ? words.lunchNote : "";
    if (g || note) out.push(p(TST, regular('<span style="font-style:italic;">' + esc(g) + (g && note ? "<br>\n<br>\n" : "") + esc(note) + "</span>")));
    out.push(p("font-size:18px; text-align:center;", "&nbsp;"));
  });
  // Four more blank lines: the page's divider line sits in this gap.
  out.push(blank(TST), blank(TST), blank(TST), blank(TST));
  seven.first.forEach((r) => out.push(tstLine(r)));
  out.push(blank(TST), blank(TST), p(TST, heading(esc(words.choose)) + "<br>\n" + regular(esc(words.chooseNote))), blank(TST));
  // The 7-course list has every course; the ones the 5-course menu leaves out (or charges extra for) are marked.
  const inFive = {}; five.courses.forEach((c) => { inFive[c.title] = !c.supplement; });
  seven.courses.forEach((c, n) => {
    if (n) out.push(blank(TST));
    const only7 = !inFive[c.title];
    out.push(h(3, TST, heading(esc(upper(c.title))) + (only7 ? bold(esc(words.sevenOnly)) : "")));
    c.dishes.forEach((d, i) => {
      if (i) out.push(or(TST));
      out.push(tstLine(d, only7));
      if (d.supplement) out.push(p("text-align:center; " + MIN, bold("(Supplement " + esc(d.supplement) + ")")));
    });
    out.push(dash(TST));
    if (/main/i.test(c.title) && seven.sides.length) {
      out.push(blank(TST), h(3, TST, heading("ADD ON THE SIDE:")));
      seven.sides.forEach((r) => out.push(tstLine(r)));
      out.push(dash(TST), blank(TST));
    }
  });
  return out.join("\n");
}

// ---------- Kids: centred, no course names, the price at the top ----------
const KID = "line-height:1.4em; text-align:center; font-size:16px;";
export function kidsHtml(items, prices) {
  const m = tastingModel(items, prices, 0, true), out = [], menu = m.menus[0];
  if (menu) out.push(h(2, "font-size:16px; line-height:1.4em; text-align:center;", bold(m.courses.length + "-Course " + esc(menu.title) + "&#39; Tasting Menu " + esc(menu.price))), blank(KID), blank(KID));
  m.courses.forEach((c, i) => {
    if (c.dishes.length) c.dishes.forEach((d, j) => { if (j) out.push(or(KID)); out.push(p(KID, regular(esc(d.item) + small(d.allergens)))); });
    else out.push(p(KID, regular(esc(c.title.charAt(0).toUpperCase() + c.title.slice(1).toLowerCase().replace(/ /g, "-")))));
    if (i < m.courses.length - 1) out.push(blank(KID), dash(KID), blank(KID));
  });
  out.push(blank(KID), blank(KID));
  return out.join("\n");
}

// ---------- Drinks: left-aligned, spread over several text boxes ----------
const DRK = "font-size:16px; line-height:1.4em;";
const drkHeading = (t) => h(2, DRK, heading(esc(upper(t))));
function drkItem(r) {
  const short = isShort(r.description);
  const line = p(DRK, regular(esc(r.item) + (r.price ? " " + esc(r.price) : "") + (short ? ' <span style="' + MIN + '">(' + esc(r.description) + ")</span>" : "")));
  return !r.description || short ? line : line + "\n" + p(MIN + " line-height:1.4em;", '<span style="' + MIN + '">' + regular(esc(r.description)) + "</span>");
}
// `sections` lists the sheet's sections for this box; `headings` renames any of them (Cocktails → TODAY’S COCKTAILS).
// The boxes are spaced differently on the page today, so: `gapAfterHeading` puts a blank line under each heading,
// `gapBetween` a small blank line between drinks (the cocktails), and `gapAfter` blank lines after the last section.
export function drinksHtml(items, sections, headings = {}, gaps = {}) {
  const m = menuModel(items), out = [];
  m.sections.filter((s) => sections.indexOf(s.title) > -1).forEach((s, i) => {
    if (i) out.push(blank(DRK));
    out.push(drkHeading(headings[s.title] || s.title));
    if (gaps.gapAfterHeading) out.push(blank(DRK));
    s.items.forEach((r, j) => { out.push(drkItem(r)); if (gaps.gapBetween && j < s.items.length - 1) out.push(blank(MIN + " line-height:1.4em;")); });
  });
  for (let i = 0; i < (gaps.gapAfter || 0); i++) out.push(blank(DRK));
  return out.join("\n");
}

// ---------- the notes at the end of each page ----------
// The Footer tab's notes (Apriciation, the charity), and on Drinks the tab's Note rows first (the spirits serve, the
// Belu water): centred, 14px, as the notes boxes are today, in the menu's colours.
const NOTE = "text-align:center; font-size:14px; line-height:1.4em;";
function footerNote(n) {
  let text = esc(n.text);
  if (n.linkText && n.link && text.indexOf(esc(n.linkText)) > -1)
    text = text.replace(esc(n.linkText), '<a href="' + esc(n.link) + '" target="_blank" style="color:#034852; text-decoration:underline;">' + esc(n.linkText) + "</a>");
  return p(NOTE, (n.heading ? bold(esc(n.heading)) + regular(" - ") : "") + regular(text));
}
export function notesHtml(footer, notes = []) {
  const out = [];
  notes.forEach((r) => {
    out.push(p(NOTE, regular(esc(r.item) + (r.price ? " " + esc(r.price) : ""))));
    if (r.description) out.push(p(NOTE, regular(esc(r.description))));
    out.push(blank(NOTE));
  });
  footer.slice().sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)).forEach((n, i) => { if (i) out.push(blank(NOTE)); out.push(footerNote(n)); });
  return out.join("\n");
}

// ---------- keeping a box's own text ----------
// Splits a text box's HTML into paragraphs, so text that isn't in the sheet (the kids' booking terms, the
// non-alcoholic pairing blurb) can be kept: everything before the paragraph starting `before`, and everything from
// the paragraph starting `from` (either can be a list of starts).
const plain = (h) => h.replace(/<[^>]+>/g, "").replace(/&nbsp;|\u00a0/g, " ").replace(/&rsquo;|&lsquo;|&#39;/g, "'").replace(/&amp;/g, "&").replace(/[\u200b\s]+/g, " ").trim().replace(/^['\u2018\u2019"]+/, "").replace(/\u2019/g, "'").toUpperCase();
export function paragraphs(html) {
  return (String(html || "").match(/<(p|h[1-6]|ul|ol)\b[\s\S]*?<\/\1>/g) || []);
}
export function keep(html, { before, from } = {}) {
  const ps = paragraphs(html), at = (m) => m ? ps.findIndex((x) => [].concat(m).some((one) => plain(x).indexOf(one.toUpperCase()) === 0)) : -1;
  const b = at(before), f = at(from);
  return { head: b > 0 ? readable(ps.slice(0, b).join("\n")) : "", tail: f > -1 ? readable(ps.slice(f).join("\n")) : "" };
}
// The kept text gets the same accessibility fixes as the menu: the regular-weight font instead of Brandon Grotesque
// Light, nothing under 14px, 1.4× line spacing where it was "normal" (cramped in this font), and the menu's colours
// (dark grey text, bold as medium-weight blue). Its words and layout are unchanged.
export function readable(html) {
  // Short lines in capitals ("OUR FAVOURITE SPIRITS") are headings: set them like the menu's headings.
  html = paragraphs(html).map((x) => {
    const t = plain(x), raw = x.replace(/<[^>]+>/g, "").replace(/&nbsp;|[\u200b\s]/g, "");
    if (!raw || t.length > 40 || /[a-z]/.test(x.replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, ""))) return x;
    const open = x.match(/^<(p|h[1-6])\b[^>]*>/)[0], tag = open.match(/^<(\w+)/)[1];
    return open + heading(esc(t)) + "</" + tag + ">";
  }).join("\n");
  return String(html || "")
    .replace(/(<(?:p|h[1-6])\b[^>]*style=")/g, "$1color:#3A3A3A; ")
    .replace(/line-height:\s*normal/g, "line-height:1.4em")
    .replace(/color:\s*(#000000|#000|rgb\(0,\s*0,\s*0\))/g, "color:#3A3A3A")
    .replace(/font-weight:\s*bold/g, "font-weight:500; color:#034852")
    .replace(/font-family:\s*brandon-grot-w0\d-light(,\s*brandon-grot-w0\d-light)*,\s*sans-serif;?/g, FONT)
    .replace(/font-size:\s*(\d+(?:\.\d+)?)px/g, (m, n) => (+n < 14 ? MIN.slice(0, -1) : m));
}
