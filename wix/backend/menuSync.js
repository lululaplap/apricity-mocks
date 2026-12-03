// Copies the "Apricity menus" Google Sheet into the website's menu collections. Runs every hour (jobs.config) and
// whenever staff choose Apricity → Publish to website now in the sheet (http-functions.js). The work is in menuCore.js.
import { fetch } from "wix-fetch";
import wixData from "wix-data";
import { sync } from "backend/menuCore";

async function fetchText(url) {
  const res = await fetch(url, { method: "get" });
  if (!res.ok) throw new Error("the sheet answered " + res.status);
  return res.text();
}

export async function syncMenus() {
  const report = await sync(fetchText, wixData);
  console.log("Menu sync", JSON.stringify(report));
  return report;
}
