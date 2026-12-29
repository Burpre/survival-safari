// Playing with friends. Everyone shares their own position; one player's computer (the host) also
// runs the bots and shares those. If the host leaves, the next player in the list takes over.
let room = null; const seen = new Map(); let state = {};
export const net = {
  ready: false, me: null, error: false,
  async init(cb) { try { room = await window.claude?.use?.('room'); } catch { room = null; } if (!room) { net.error = true; cb(); return; } const bad = () => { net.ready = false; net.error = true; cb(); }; room.onPeers(ch => { const m = ch.peers.find(p => p.sameTab); if (m) net.me = m.peer; net.ready = !!net.me; cb(ch); }, bad); room.onConnection(c => { net.online = c; cb(); }, bad); },
  peers: () => room ? room.peers().filter(p => p.kind === 'viewer') : [],
  get: id => room ? room.peers().find(p => p.peer === id) : null,
  set(patch) { if (!room) return; Object.assign(state, patch); room.presence(patch).catch(e => console.warn('presence', e?.code || e)); },
  // rolling lists: each entry starts with a rising number so nobody handles it twice
  fresh(peer, key, list) { if (!Array.isArray(list)) return []; const k = peer + key, last = seen.get(k) ?? -1, o = list.filter(e => Array.isArray(e) && Number.isFinite(e[0]) && e[0] > last); if (o.length) seen.set(k, o.at(-1)[0]); return o; },
};
export class Rolling { constructor(n) { this.n = n; this.l = []; } add(...v) { this.l = [...this.l, [Rolling.s++, ...v]].slice(-this.n); } } Rolling.s = Date.now() % 1e9;
export const clean = s => String(s ?? '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 14);
