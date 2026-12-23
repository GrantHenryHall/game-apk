// Where you had got to. Kept on this device at once, and with your account when the page is allowed to, so a refresh loses nothing.
const KEY = 'whispered-prices-1'; let doc = null, busy = false, want = null, last = 0;
const parse = t => { try { const j = JSON.parse(t); return j && j.purse >= 0 && j.day ? j : null; } catch (e) { return null; } };
export const local = { get() { try { return parse(localStorage.getItem(KEY)); } catch (e) { return null; } }, put(t) { try { localStorage.setItem(KEY, t); return true; } catch (e) { return false; } } };
// the copy kept with the account. Nothing is ever written there until it has answered what it already holds.
export const remote = (async () => { try { const c = window.claude; if (!c || !c.use) return null; const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return null; const id = await user.id(); if (!id) return null; const d = db.doc(`data/users/${id}/street`), n = await d.get(); if (!n.exists && n.metadata && n.metadata.fromCache) return null; doc = d; push(); return n.exists ? parse(n.data().s) : null; } catch (e) { return null; } })();
async function push() { if (!doc || busy || !want) return; busy = true; const t = want; want = null; last = Date.now(); try { await doc.set({ s: t, at: last }); } catch (e) { } busy = false; }
export function keep(s, now) { s.at = Date.now(); const t = JSON.stringify(s); local.put(t); want = t; if (now || Date.now() - last > 15000) push(); }
export const kept = () => ({ local: !!local.get(), account: !!doc });
// the later of what is known, waiting only a little for the account's answer
export async function recall(hot) { const a = local.get(), slow = new Promise(r => setTimeout(r, a || hot ? 1500 : 7000)), b = await Promise.race([remote, slow]), L = [hot, a, b].filter(Boolean); return L.length ? L.sort((x, y) => (y.at || 0) - (x.at || 0))[0] : null; }
