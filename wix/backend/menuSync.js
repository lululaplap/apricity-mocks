// Copies the "Apricity menus" Google Sheet into the website's menu collections. Runs every hour (jobs.config) and
// whenever staff choose Apricity → Publish to website now in the sheet (http-functions.js). The work is in menuCore.js.
// The first run also creates the three collections, with their fields and permissions, if they don't exist yet.
import { fetch } from "wix-fetch";
import wixData from "wix-data";
import { collections } from "wix-data.v2";
import { elevate } from "wix-auth";
import { sync } from "backend/menuCore";

const text = (key) => ({ key, displayName: key, type: "TEXT" });
const number = (key) => ({ key, displayName: key, type: "NUMBER" });
const yesNo = (key) => ({ key, displayName: key, type: "BOOLEAN" });
// The collections and their fields, as listed in docs/MENU-SYNC.md. Anyone can read them; only the site's admin
// (and this code) can change them.
const COLLECTIONS = [
  { _id: "MenuItems", displayName: "Menu items", fields: [
    text("menu"), text("kind"), text("section"), number("sectionOrder"), number("sortOrder"), text("item"), text("description"),
    text("allergens"), text("price"), text("priceNote"), text("sectionNote"), yesNo("plantBased"), text("courses"), text("supplement"), text("addTo5")] },
  { _id: "TastingPrices", displayName: "Tasting prices", fields: [
    text("menuName"), number("courses"), yesNo("kids"), number("sortOrder"), text("price"), text("lunchPrice"),
    text("winePairing"), text("nonAlcoholicPairing"), text("pairingGlasses"), text("note")] },
  { _id: "MenuFooter", displayName: "Menu footer", fields: [number("sortOrder"), text("heading"), text("text"), text("linkText"), text("link")] }
];
const PERMISSIONS = { insert: "ADMIN", update: "ADMIN", remove: "ADMIN", read: "ANYONE" };

// Creates any of the collections that doesn't exist yet. Returns what it did, for the sync's report.
export async function ensureCollections() {
  const get = elevate(collections.getDataCollection), create = elevate(collections.createDataCollection), done = [];
  for (const c of COLLECTIONS) {
    let exists = false;
    try { exists = !!(await get(c._id)); } catch (e) { exists = false; }
    if (exists) continue;
    try {
      await create(Object.assign({}, c, { permissions: PERMISSIONS }));
      done.push("created " + c._id);
    } catch (e) {
      done.push("couldn't create " + c._id + " (" + (e && e.message || e) + "): create it by hand, see docs/MENU-SYNC.md");
    }
  }
  return done;
}

async function fetchText(url) {
  const res = await fetch(url, { method: "get" });
  if (!res.ok) throw new Error("the sheet answered " + res.status);
  return res.text();
}

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

export async function syncMenus() {
  const setup = await ensureCollections();
  const created = setup.some((x) => x.indexOf("created") === 0);
  // A collection Wix has only just created can take a few seconds to accept rows, so the first sync waits, and tries
  // once more if saving still failed.
  if (created) await pause(5000);
  let report = await sync(fetchText, wixData);
  if (created && report.errors.some((e) => e.indexOf("couldn't save") > -1)) {
    await pause(10000);
    report = await sync(fetchText, wixData);
    report.retried = true;
  }
  if (setup.length) report.setup = setup;
  console.log("Menu sync", JSON.stringify(report));
  return report;
}
