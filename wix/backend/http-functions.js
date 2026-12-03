// The sheet's "Publish to website now" button calls https://www.apricityrestaurant.com/_functions/menuSync with the
// key saved in Wix's Secrets Manager as MENU_SYNC_KEY. If this site already has an http-functions.js, add these lines
// to it instead of replacing it.
import { ok, forbidden, serverError } from "wix-http-functions";
import { getSecret } from "wix-secrets-backend";
import { syncMenus } from "backend/menuSync";

export async function post_menuSync(request) {
  const key = request.headers["x-menu-sync-key"] || "";
  if (!key || key !== (await getSecret("MENU_SYNC_KEY"))) return forbidden({ body: { error: "wrong key" } });
  try {
    const report = await syncMenus();
    return ok({ headers: { "Content-Type": "application/json" }, body: report });
  } catch (e) {
    return serverError({ body: { error: String(e && e.message || e) } });
  }
}
