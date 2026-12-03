// Adds an "Apricity" menu to the Apricity menus sheet with "Publish to website now", which asks the website to copy
// the sheet straight away instead of waiting for its hourly update. The table menu doesn't need this: it reads the
// sheet directly.
//
// Set-up (once): Extensions → Apps Script, paste this file in, then Project settings → Script properties and add
//   MENU_SYNC_URL  https://www.apricityrestaurant.com/_functions/menuSync
//   MENU_SYNC_KEY  the same key as MENU_SYNC_KEY in Wix's Secrets Manager
// Reload the sheet; the first time, Google asks you to allow the script to connect to the website.

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Apricity").addItem("Publish to website now", "publishToWebsite").addToUi();
}

function publishToWebsite() {
  var ui = SpreadsheetApp.getUi(), props = PropertiesService.getScriptProperties();
  var url = props.getProperty("MENU_SYNC_URL"), key = props.getProperty("MENU_SYNC_KEY");
  if (!url || !key) { ui.alert("Publishing isn't set up yet: add MENU_SYNC_URL and MENU_SYNC_KEY in the script's settings."); return; }
  // Google's published copy of the sheet can lag a few minutes behind edits; publishing now picks up whatever it has.
  SpreadsheetApp.getActive().toast("Publishing the menus to the website…", "Apricity", 30);
  var res = UrlFetchApp.fetch(url, { method: "post", headers: { "x-menu-sync-key": key }, muteHttpExceptions: true });
  var code = res.getResponseCode(), body = {};
  try { body = JSON.parse(res.getContentText()); } catch (e) {}
  if (code !== 200) { ui.alert("The website didn't publish the menus (" + code + "): " + (body.error || res.getContentText()).slice(0, 300)); return; }
  var errors = body.errors || [];
  ui.alert(errors.length
    ? "Published, except:\n\n" + errors.join("\n") + "\n\nThose menus still show their last version on the website."
    : "Published. The website now shows the menus from this sheet.");
}
