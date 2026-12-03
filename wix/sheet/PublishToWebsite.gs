// Publishes the Apricity menus sheet to the website (apricityrestaurant.com) automatically every 10 minutes, so staff
// only ever edit the sheet, from a phone or a computer. The "Apricity" menu also has "Publish to website now" for an
// instant update. The table menu doesn't need any of this: it reads the sheet directly.
//
// Set-up (once, on a computer): Extensions → Apps Script, paste this file in, then Project settings → Script
// properties and add
//   MENU_SYNC_URL  https://www.apricityrestaurant.com/_functions/menuSync
//   MENU_SYNC_KEY  the same key as MENU_SYNC_KEY in Wix's Secrets Manager
// Reload the sheet and choose Apricity → Turn on automatic publishing. The first time, Google asks you to allow the
// script to connect to the website and to run on its own.

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Apricity")
    .addItem("Publish to website now", "publishToWebsite")
    .addItem("Turn on automatic publishing (every 10 minutes)", "turnOnAutoPublish")
    .addItem("Turn off automatic publishing", "turnOffAutoPublish")
    .addToUi();
}

// Sends the publish request. Returns { ok, message }.
function publish_() {
  var props = PropertiesService.getScriptProperties();
  var url = props.getProperty("MENU_SYNC_URL"), key = props.getProperty("MENU_SYNC_KEY");
  if (!url || !key) return { ok: false, message: "Publishing isn't set up yet: add MENU_SYNC_URL and MENU_SYNC_KEY in the script's settings." };
  var res = UrlFetchApp.fetch(url, { method: "post", headers: { "x-menu-sync-key": key }, muteHttpExceptions: true });
  var code = res.getResponseCode(), body = {};
  try { body = JSON.parse(res.getContentText()); } catch (e) {}
  if (code !== 200) return { ok: false, message: "The website didn't publish the menus (" + code + "): " + String(body.error || res.getContentText()).slice(0, 300) };
  var errors = body.errors || [];
  return errors.length
    ? { ok: false, message: "Published, except:\n\n" + errors.join("\n") + "\n\nThose menus still show their last version on the website." }
    : { ok: true, message: "Published. The website now shows the menus from this sheet." };
}

// The menu item: publishes now and says how it went. Google's published copy of the sheet can lag a few minutes
// behind edits, so a change made seconds ago may only arrive with the next automatic publish.
function publishToWebsite() {
  SpreadsheetApp.getActive().toast("Publishing the menus to the website…", "Apricity", 30);
  SpreadsheetApp.getUi().alert(publish_().message);
}

// Runs every 10 minutes once turned on. It publishes whether or not anything changed: the published copy of the
// sheet lags behind edits, so checking for changes could skip one. Problems are written to the script's Executions
// log (Extensions → Apps Script → Executions) and, if the sheet's owner wants, emailed by Google's failure
// notifications for the trigger.
function autoPublish() {
  var result = publish_();
  if (!result.ok) throw new Error(result.message);
}

function turnOnAutoPublish() {
  turnOffAutoPublish_();
  ScriptApp.newTrigger("autoPublish").timeBased().everyMinutes(10).create();
  var first = publish_();
  SpreadsheetApp.getUi().alert("Automatic publishing is on: the website picks up changes to this sheet every 10 minutes.\n\n" + first.message);
}

function turnOffAutoPublish() {
  var n = turnOffAutoPublish_();
  SpreadsheetApp.getUi().alert(n ? "Automatic publishing is off. Use Apricity → Publish to website now to update the website." : "Automatic publishing wasn't on.");
}

function turnOffAutoPublish_() {
  var n = 0;
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "autoPublish") { ScriptApp.deleteTrigger(t); n++; }
  });
  return n;
}
