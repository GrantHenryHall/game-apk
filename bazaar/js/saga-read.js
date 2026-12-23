// How the long story is written down.
// '@' names the speaker. '#' begins a conversation: # id | day 3 | to 5 | after a, b | not c | sets d | at clock | call Shah. A moment.
// '>' is the merchant, '~id:' is somebody else who is standing there. '[a & !b]' says a line only if that is so.
// '?name' asks something and waits: '+' is what follows if you come closer, '-' if you step away, '=' if you stand where you are.
const conds = t => t ? t.split(/[,&]/).map(x => x.trim()).filter(Boolean) : null;
const line = t => { let c = null; const m = t.match(/^\[([^\]]+)\]\s*/); if (m) { c = conds(m[1]); t = t.slice(m[0].length); } if (t[0] === '>') return { s: 'me', t: t.slice(1).trim(), c }; const o = t.match(/^~(\w+):\s*/); if (o) return { s: o[1], t: t.slice(o[0].length), c }; return { s: '', t, c }; };
export function read(text) {
  const out = []; let who = '', v = null, q = null;
  for (const raw of text.split('\n')) {
    const s = raw.trim(); if (!s || s.startsWith('//')) continue;
    if (s[0] === '@') { who = s.slice(1).trim(); v = q = null; continue; }
    if (s[0] === '#') { v = { who, l: [], day: 1 }; q = null; s.slice(1).split('|').forEach((p, i) => { p = p.trim(); if (!i) { v.id = p; return; } const k = p.split(' ')[0], x = p.slice(k.length).trim(); v[k] = k === 'day' || k === 'to' ? +x : k === 'after' || k === 'not' || k === 'sets' ? conds(x) : x || 1; }); out.push(v); continue; }
    if (!v) throw new Error('no conversation for: ' + s);
    if (s[0] === '?') { const n = s.slice(1).split(' ')[0]; q = { ...line(s.slice(n.length + 2)), q: n, yes: [], no: [], quiet: [] }; v.l.push(q); continue; }
    const b = q && { '+': 'yes', '-': 'no', '=': 'quiet' }[s[0]]; if (b) { q[b].push(line(s.slice(1).trim())); continue; }
    q = null; v.l.push(line(s));
  }
  return out;
}
