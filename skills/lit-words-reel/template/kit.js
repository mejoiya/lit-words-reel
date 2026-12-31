/* kit.js: the speaker's own footage, words that are lamps placed along the body, one camera that never stops.
   Units: screen pixels (1080x1920) of the REST framing (footage filling the height). z = pixels towards the lens. Painter order = the order you push.
   B(u, v) = a point on the body, counted in face widths from the centre of the face: B(0,.8) chin, B(0,1.3) collar, B(-1.4,1.7) shoulder, B(0,3) lap. Layouts made with B()
   survive a change of footage. Colours: window.LOOK = { RED:'#0a7d5a', HALO:[...] } before this file. */
window.KIT = (() => {
const { G, W, H, FOC, FPS, RES, mkc, cl, lerp, rnd, E, sub, P, place, tex, white, frame, D2R } = E3;
const F = n => n / FPS, REST = P(540, 960, FOC), { RED, INKRED, PAPER, WARM, HALO, GLOW } = Object.assign({ RED: '#a3000f', INKRED: '#c20a1e', PAPER: '#f8f4ed', WARM: [1, .84, .60], HALO: undefined, GLOW: undefined }, window.LOOK);
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), at = (x, y, z = 0) => place(REST, x, y, z), step = (n, L) => { if (n <= 0) return L[0]; const i = Math.floor(n); return i >= L.length - 1 ? L[L.length - 1] : lerp(L[i], L[i + 1], n - i); };
let O = null, S = null, fno = 0, raw = null, cut = null; const img = {};

/* ---------- type ---------- */
const mctx = mkc(4, 4).getContext('2d'), tcache = new Map();
/* word(text, { f font, size | w,h, fill, track, sx, sy, skew }) -> glyph cells in one texture. w,h force the capitals into a block (tall words) */
function word(txt, o) {
  const key = txt + JSON.stringify([o.f, o.size, o.w, o.h, o.fill, o.track, o.sx, o.sy, o.skew]); if (tcache.has(key)) return tcache.get(key);
  o = Object.assign({ f: 'WM', size: 100, fill: PAPER, track: .012, sx: 1, sy: 1, skew: 0 }, o); let fs = o.size, { sx, sy } = o;
  const set = c => { c.font = `${fs}px ${o.f}`; c.letterSpacing = o.track * fs + 'px'; c.textBaseline = 'alphabetic'; c.fontKerning = 'normal'; };
  if (o.w) { fs = 200; set(mctx); const m = mctx.measureText(txt), c = mctx.measureText('H').actualBoundingBoxAscent; sx = o.w / (m.width - o.track * fs); sy = o.h / c; const k = Math.max(sx, sy); fs *= k; sx /= k; sy /= k; }
  set(mctx); const cap = mctx.measureText('H').actualBoundingBoxAscent * sy, full = mctx.measureText(txt), asc = Math.max(cap, full.actualBoundingBoxAscent * sy), des = Math.max(2, full.actualBoundingBoxDescent * sy), pd = Math.max(8, Math.min(60, cap * .22)) + Math.abs(o.skew) * cap * (o.skew ? 1 : 0) + (o.f === 'SG' || o.f === 'SC' ? fs * .30 : 0), gl = []; let i = 0, X = 0;
  for (const ch of txt) { const cw = mctx.measureText(ch).width, pre = (mctx.measureText(txt.slice(0, i) + ch).width - cw) * sx, w = (cw - o.track * fs) * sx; if (ch !== ' ') { gl.push({ ch, x: pre, w, ax: X, i: gl.length }); X += w + 2 * pd + 4; } i += ch.length; }
  const w = (full.width - o.track * fs) * sx, hh = asc + des + 2 * pd, R = Math.min(RES, 8000 / X), c = mkc(X * R, hh * R), q = c.getContext('2d'); q.scale(R, R); set(q); q.letterSpacing = '0px';
  for (const g of gl) { q.save(); q.beginPath(); q.rect(g.ax, 0, g.w + 2 * pd, hh); q.clip(); q.translate(g.ax + pd, pd + asc); q.transform(1, 0, -o.skew, 1, 0, 0); q.scale(sx, sy); q.fillStyle = o.fill; q.fillText(g.ch, 0, 0); q.restore(); }
  const t = tex(c); for (const g of gl) { g.uv = [g.ax / X, 0, (g.ax + g.w + 2 * pd) / X, 1]; g.r = [-pd, -des - pd, g.w + pd, asc + pd]; }
  const r = { t, gl, w, asc, des, cap, fs, txt }; tcache.set(key, r); return r;
}
/* ---------- how a letter arrives (n = frames since its own start) ----------
   lamp:  the whole word stands there dull and grey for 2 frames, then switches on; the light overshoots and settles. White words.
   swing: letters one after another (1.3 frames apart), turned 38 degrees and low, swing up, lean 7 degrees too far, settle; each switches on as it arrives.
   ink:   red words. Soft and dark first, solid after 4 frames. No light.
   pop:   lands 1.25x too big and relaxes. For marks like !! */
const LIT = [0, 0, .4, 2.6, 2.2, 1.8, 1.5, 1.3, 1.16, 1.06, 1];
const ENT = {
  lamp: { gap: 0, fn: n => ({ a: step(n, [.26, .55, .86, 1]), g: step(n, [.50, .62, .84, 1]), lit: step(n, LIT), x: -9 * (1 - E.out3(cl(n / 9))), s: lerp(.965, 1, E.out3(cl(n / 8))), bl: 5 * (1 - cl(n / 3)) }) },
  swing: { gap: 1.3, fn: n => { const u = cl(n / 5), v = 1 - E.out3(u), o = Math.sin(cl((n - 3) / 9) * Math.PI) * (1 - cl((n - 3) / 9)); return { a: step(n, [.22, .5, .85, 1]), g: step(n, [.52, .66, .88, 1]), lit: step(n, LIT), ex: .20 * v, ey: -.32 * v, rz: -38 * v + 11 * o, bl: 4 * (1 - cl(n / 3)) }; } },
  ink: { gap: 0, fn: n => ({ a: step(n, [.25, .55, .84, .96, 1]), g: step(n, [.60, .72, .88, 1]), lit: 0, x: -7 * (1 - E.out3(cl(n / 9))), s: lerp(.975, 1, E.out3(cl(n / 9))), bl: 9 * (1 - cl(n / 4)) }) },
  inkl: { gap: 1.2, fn: n => { const v = 1 - E.out3(cl(n / 6)); return { a: step(n, [.2, .5, .82, 1]), g: step(n, [.6, .75, .9, 1]), lit: 0, ex: .10 * v, ey: -.20 * v, rz: -20 * v, bl: 7 * (1 - cl(n / 4)) }; } },
  pop: { gap: 3, fn: n => ({ a: step(n, [.4, 1]), g: 1, lit: step(n, [.4, 1.8, 1.5, 1.2, 1.05, 1]), s: n < 3 ? lerp(.5, 1.25, E.out3(n / 3)) : lerp(1.25, 1, E.sm(cl((n - 3) / 6))) }) } };
const SHD = { x: 5, y: 12, z: -10, bl: 9, a: .62 };
function ink(L, o, out) {                            // letters -> shadow, thickness, face + light
  const sd = o.shadow === undefined ? SHD : o.shadow; if (sd) for (const q of L) out.push({ t: q.s.t, uv: q.g.uv, r: q.g.r, f: sub(q.f, { x: sd.x, y: -sd.y, z: sd.z }), tint: [0, 0, 0, 1], a: sd.a * q.a * q.a, bl: sd.bl + q.bl });
  for (const q of L) { const e = (o.em ?? 1) * q.lit, g = q.g2; out.push({ t: q.s.t, uv: q.g.uv, r: q.g.r, f: q.f, a: q.a, bl: q.bl, mul: [g, g, g], tint: q.tint, em: e > .01 ? (o.warm || WARM).map(v => v * e) : null }); }
}
/* say(words, style, path, opts): words on a path. words: [['hold', time, {style, ent}], ...]
   path(s) -> { x, y, r degrees, k scale, z, bl, back }. al: 'c' centred | 'l' starts at s = 0 | 'r' ends there. gap between words in em. drift px/s along the path.
   Words with fill RED arrive as ink unless ent says otherwise. t1 = gone at. */
function say(words, st, path, o = {}) {
  o = Object.assign({ al: 'c', gap: .26, z: 0, drift: 0 }, o); const all = []; let X = 0;
  const L = words.map(([w, t0, s2]) => { const s = Object.assign({}, st, s2), m = word(w, s), red = s.fill && s.fill !== PAPER, en = ENT[s.ent || (red ? 'ink' : 'lamp')]; m.gl.forEach(g => all.push({ s: m, st: s, g, en, t0: t0 + F(g.i * en.gap), x: X + g.x + g.w / 2 })); X += m.w + (s.gap ?? o.gap) * m.fs; return { m, t0 }; });
  const tot = X - o.gap * L[L.length - 1].m.fs, off = o.al === 'c' ? -tot / 2 : o.al === 'r' ? -tot : 0;
  return { t0: L[0].t0, draw(t, out, side) { if (t < L[0].t0 || (o.t1 && t >= o.t1)) return; const R = [];
    for (const c of all) { const n = (t - c.t0) * FPS; if (n < 0) continue; const m = c.en.fn(n), p = path(off + c.x + (m.x || 0) + o.drift * (t - c.t0)); if (side && p.back !== undefined && (side === 'back') !== p.back) continue; const fs = c.s.fs, k = (p.k || 1) * (m.s || 1);
      const f = sub(sub(at(p.x, p.y, (p.z || 0) + o.z), { rz: p.r || 0, ry: p.ry || 0, s: k }), { x: (m.ex || 0) * fs, y: (m.ey || 0) * fs }), f2 = sub(sub(f, { y: c.s.cap * .36, rz: m.rz || 0 }), { x: -c.g.w / 2, y: -c.s.cap * .36 + (c.st.dy || 0) });
      R.push({ s: c.s, g: c.g, f: f2, a: m.a * (p.a ?? 1), g2: m.g, lit: m.lit * (p.lit ?? 1) * (c.st.lit ?? 1), bl: m.bl + (p.bl || 0) }); }
    ink(R, o, out); } };
}
/* put(word, x, y, t, style): one word standing on its own. r = turn in degrees, z = depth, al = 'l' | 'c' */
const put = (w, x, y, t, st = {}) => say([[w, t, st]], {}, line(x, y, st.r || 0, { z: st.z || 0, k: st.k || 1 }), { al: st.al || 'l', drift: st.drift ?? 5, t1: st.t1, shadow: st.shadow, em: st.em });
/* stack(rows, x, y, o): lines that overlap like stickers. rows: [[word, time, style, dx], ...]; lead = line height in em (.62 = the lines touch) */
function stack(rows, x, y, o = {}) { let Y = y; const L = rows.map(([w, t, st, dx = 0], i) => { const s = Object.assign({ size: 110 }, st), m = word(w, s); if (i) Y += m.cap * (s.lead ?? o.lead ?? .98); return put(w, x + dx * m.fs, Y, t, { ...s, r: s.r ?? o.r ?? 0, z: (o.z || 0) + i * 6, t1: o.t1 }); }); return { draw: (t, out) => L.forEach(l => l.draw(t, out)) }; }
/* tall(word, x, y, t, o): the key word. Narrow leaning capitals; each letter arrives grey, flashes white, fills with red and leaves a white edge behind it */
function tall(txt, x, y, t0, o = {}) {
  o = Object.assign({ w: 420, h: 400, f: 'TC', fill: INKRED, track: -.012, skew: .10, r: 0, z: 40, gap: 1.6, edge: 8, keep: 0, em: .22 }, o); const s = word(txt, o), wh = word(txt, { ...o, fill: PAPER });
  return { t0, draw(t, out) { if (t < t0 || (o.t1 && t >= o.t1)) return; const f0 = sub(at(x, y, o.z), { rz: o.r, s: 1 + .012 * (t - t0) }), A = [], Bk = [];
    for (const g of s.gl) { const n = (t - t0) * FPS - g.i * o.gap; if (n < 0) continue; const a = step(n, [.28, .7, 1]), red = o.keep ? 0 : step(n, [0, 0, 0, .45, .85, 1]), lit = o.keep ? (o.hit || 3) * step(n, [0, .1, 1, 1, .95, .85, .7, .55, .45, .4, .36]) : step(n, [0, .2, 1.8, 1, .45, .2, 0]), f = sub(f0, { x: g.x, y: 16 * (1 - E.out3(cl(n / 6))) }), g2 = step(n, [.6, .8, 1]);
      if (red < 1) A.push({ s: wh, g, f, a, g2, lit, bl: 0 }); if (red > 0) A.push({ s, g, f, a: red, g2: 1, lit: 0, bl: 0 }); if (!o.keep) for (const [dx, dy] of [[-1, 0], [-.7, .9], [0, 1]]) Bk.push({ s: wh, g, f: sub(f, { x: dx * o.edge, y: dy * o.edge, z: -3 }), a: a * cl(n / 3), g2: .93, lit: o.em * cl(n / 4), bl: 0 }); }
    ink(Bk, { shadow: { x: 10, y: 20, z: -20, bl: 18, a: .5 } }, out); ink(A, { shadow: null }, out); } };
}
/* ---------- paths ---------- */
const line = (x, y, r = 0, o = {}) => s => ({ x: x + s * Math.cos(r * D2R), y: y - s * Math.sin(r * D2R), r, ...o });
// over the head, reads left to right. mid = where the centre of the text sits (0 = top)
const halo = (R, c, mid = 0, o = {}) => s => { const a = mid * D2R + s / R; return { x: c[0] + Math.sin(a) * R, y: c[1] - Math.cos(a) * R * (o.sq || 1), r: -a / D2R, ...o }; };
// under the chin or round the lap, reads left to right along the bottom. mid = 0 is the lowest point, negative = left
const bowl = (R, c, mid = 0, o = {}) => s => { const a = mid * D2R + s / R; return { x: c[0] + Math.sin(a) * R, y: c[1] + Math.cos(a) * R * (o.sq || 1), r: a / D2R, ...o }; };
/* chain(points): one smooth line through body points, for a sentence that runs down an arm or round the body. points: [[x, y, scale, z], ...] */
function chain(pts) { const T = [], N = 40; let L = 0, pr = null; const c = (a, b, d, e, u) => .5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u ** 3), g = i => pts[cl(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < N; j++) { const u = j / N, p = [0, 1, 2, 3].map(k => c(g(i - 1)[k] ?? (k === 2 ? 1 : 0), g(i)[k] ?? (k === 2 ? 1 : 0), g(i + 1)[k] ?? (k === 2 ? 1 : 0), g(i + 2)[k] ?? (k === 2 ? 1 : 0), u)); if (pr) L += Math.hypot(p[0] - pr[0], p[1] - pr[1]); T.push([L, ...p]); pr = p; }
  return s => { let lo = 0, hi = T.length - 1; const q = cl(s, 0, L); while (hi - lo > 1) { const m = lo + hi >> 1; T[m][0] <= q ? lo = m : hi = m; } const A = T[lo], Z = T[hi], u = (q - A[0]) / (Z[0] - A[0] || 1), a = Math.atan2(-(Z[2] - A[2]), Z[1] - A[1]), e = s - q; return { x: lerp(A[1], Z[1], u) + e * Math.cos(a), y: lerp(A[2], Z[2], u) - e * Math.sin(a), r: a / D2R, k: lerp(A[3], Z[3], u), z: lerp(A[4], Z[4], u) }; }; }

/* ---------- footage and speaker ---------- */
const M = f => O.head[cl(Math.round(f), 0, O.head.length - 1)], src = f => cl(Math.round(S && S.src ? S.src(f) : f), 0, O.frames - 1);
const fitk = () => O.fit || H / O.size[1], T = () => { const k = fitk(); return { k, x: 540 - (O.cx ?? O.size[0] / 2) * k, y: (H - O.size[1] * k) * (O.top ?? .5) }; };
const scr = (px, py) => { const q = T(); return [q.x + px * q.k, q.y + py * q.k]; };          // footage pixel -> screen pixel of the rest framing
const face = f => { const h = M(f ?? src(S.f0 + (S.f1 - S.f0) * .4)), p = scr(h[0], h[1]); return { x: p[0], y: p[1], w: h[2] * fitk() }; };
const B = (u, v) => { const h = S.face || (S.face = face()); return [h.x + u * h.w, h.y + v * h.w]; };
const base = () => { const q = T(); return sub(at(q.x, q.y), { s: q.k }); };
/* plate(): the real frame behind the words, mirrored past its edges so the camera can pull out. him(): the speaker cut out of the same frame */
const plate = (out, o = {}) => { const [w, h] = O.size; out.push({ t: raw, r: [-w, -2 * h, 2 * w, h], uv: [-1, -1, 2, 2], wrap: true, f: base(), bl: O.soft ?? 3, ...o }); };
const him = (out, o = {}) => { const [w, h] = O.size; out.push({ t: cut, r: [0, -h, w, 0], f: base(), ...o }); };
/* crop(px, py, pw, ph): a piece of the current frame as a picture (for enlarged eyes and mouth) */
const crop = (px, py, pw, ph) => ({ t: raw, uv: [px / O.size[0], py / O.size[1], (px + pw) / O.size[0], (py + ph) / O.size[1]] });
/* scene(): footage, things behind the speaker, speaker, things in front. grade: { sat, mul, dot } touches footage and speaker, never the words (dot = fine print dots). light 0..1 = lamp behind the speaker */
const run = (L, t, out, side) => (L || []).forEach(x => x && (x.draw ? x.draw(t, out, side) : x(t, out, side)));
function scene(t, out, { back, fore, grade = {}, light = 0, sil } = {}) { const g = { sat: grade.sat ?? 1, mul: grade.mul || [1, 1, 1], print: grade.dot || 0 }; plate(out, { ...g, mul: g.mul.map(v => v * (1 - .18 * light)) }); run(back, t, out, 'back');
  const n = fno - S.f0, s = sil && sil.find(q => n >= q[0] && n < q[1]); if (s) him(out, { tint: [...hex(s[2]), 1], em: s[3] ? WARM.map(v => (v * .4 + .6) * s[3]) : hex(s[2]).map(v => v * (s[4] || 0)) }); else him(out, { ...g, rim: light ? [1, .82, .52, 1.1 * light] : undefined, rd: [.2, -1] }); run(fore, t, out, 'front'); }

/* ---------- pictures ---------- */
const load = s => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('missing ' + s)); i.src = s; }), asPic = async v => typeof v === 'string' ? load(v) : v;
const paint = (w, h, fn, k = 1.5) => { const c = mkc(w * k, h * k), q = c.getContext('2d'); q.scale(k, k); fn(q, w, h); return c; }, rr = (q, x, y, w, h, r) => { q.beginPath(); q.roundRect(x, y, w, h, r); };
const pic = (t, w, h, f, o = {}) => ({ t: t.t ? t : tex(t), r: [-w / 2, -h / 2, w / 2, h / 2], f, ...o });
const SB = {}, shadowOf = (w, h, f, o = {}) => { const bl = o.bl || 30, k = `${w | 0}|${h | 0}|${bl}`; SB[k] = SB[k] || tex(paint(w + bl * 8, h + bl * 8, q => { q.filter = `blur(${bl * .65}px)`; q.fillStyle = '#000'; rr(q, bl * 4, bl * 4, w, h, o.r || 14); q.fill(); }, .5)); return { t: SB[k], r: [-w / 2 - bl * 4, -h / 2 - bl * 4, w / 2 + bl * 4, h / 2 + bl * 4], f: sub(f, { x: o.x || 0, y: -(o.y ?? 20), z: -8 }), a: o.a ?? .45 }; };
const solid = (c, out) => out.push({ t: white, r: [-9000, -9000, 9000, 9000], f: at(540, 960, -900), tint: [...hex(c), 1] });

/* ---------- camera ----------
   keys: [time, { k zoom, at: [x, y] point that matters, to: [x, y] where it lands on the screen, yaw, pitch, roll }, ease]. Default ease 'cam': slow start, peak speed at 40 %, long settle.
   Overlaid on every shot: a slow drift (S.push, zoom per second), S.enter = n frames that still carry the speed of the cut before, S.exit = [n frames, zoom] that rush into the next cut,
   film({ floor: 1 }) keeps the lower edge of the footage out of the frame: needed when the take ends at the chest (landscape takes, with top: 1).
   And the focus pull: S.focus = [blur px at the first frame, frames until sharp, blur px at the last frame]. */
const CK = ['k', 'ax', 'ay', 'tx', 'ty', 'yaw', 'pitch', 'roll', 'ap', 'fz'], norm = c => { const a = c.at || [540, 960], b = c.to || a; return { k: Math.log(c.k || 1), ax: a[0], ay: a[1], tx: b[0], ty: b[1], yaw: c.yaw || 0, pitch: c.pitch || 0, roll: c.roll || 0, ap: c.ap ?? 46, fz: c.fz ?? 12 }; };
const EZ = { ...E, cam: u => { const x = u ** .8; return x * x * (3 - 2 * x); }, out: u => 1 - (1 - u) ** 3.2, in: u => u ** 2.6, io: u => u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2 };
function camAt(Q, t) { const L = Q.keys || (Q.keys = Q.cam.map(([a, c, e]) => ({ t: a, c: norm(c), e: e || 'cam' }))); let i = 0; while (i < L.length - 1 && t >= L[i + 1].t) i++; const A = L[i], Z = L[i + 1], c = {}, u = Z ? EZ[Z.e](cl((t - A.t) / (Z.t - A.t))) : 0; for (const q of CK) c[q] = Z ? lerp(A.c[q], Z.c[q], u) : A.c[q];
  c.k += (Q.push ?? .055) * (t - Q.a); if (Q.enter) c.k -= Math.log(Q.enter[1]) * (1 - cl((t - Q.a) * FPS / Q.enter[0])) ** 2.4; if (Q.exit) c.k += Math.log(Q.exit[1]) * cl(1 - (Q.b - t) * FPS / Q.exit[0]) ** 2.8;
  const h = Q.still ? 0 : 1; c.yaw += h * .45 * Math.sin(t * 1.3); c.pitch += h * .3 * Math.sin(t * 1.1 + 1); c.roll += h * .25 * Math.sin(t * .9 + 2); const k = Math.exp(c.k), q = T(); let y = (960 - c.ay) - (960 - c.ty) / k; if (O.floor && !Q.nohim) y = Math.max(y, 960 - q.y - O.size[1] * q.k + 985 / k);
  return { x: (c.ax - 540) - (c.tx - 540) / k, y, z: 0, d: FOC / k, foc: FOC / k - c.fz, yaw: c.yaw, pitch: c.pitch, roll: c.roll, ap: c.ap }; }
const defAt = (Q, t) => { const [a, n, z] = Q.focus || [13, 7, 7], i = (t - Q.a) * FPS, e = (Q.b - t) * FPS; return a * (1 - cl(i / n)) ** 2 + z * cl(1 - e / 4) ** 2; };

/* ---------- film ---------- */
const FONTS = ['WM', 'WX', 'TC', 'SC', 'SG'], DEF = [], shot = (a, cfg, fn) => DEF.push(Object.assign({ f0: a, fn }, cfg)), me = new Map();
const get = (kind, f) => { const k = kind + f; if (!me.has(k)) { me.set(k, asPic(O[kind](f)).then(i => createImageBitmap(i, { premultiplyAlpha: 'premultiply' }))); if (me.size > 14) { const o = me.keys().next().value, b = me.get(o); me.delete(o); b.then(x => x.close()); } } return me.get(k); };
function film(o) { O = o; const ready = (async () => { await Promise.all((O.fonts || FONTS).map(f => document.fonts.load(`40px ${f}`, 'Aa'))); for (const [k, v] of Object.entries(O.pics || {})) { const i = await asPic(v), c = mkc(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); img[k] = c; }
  DEF.sort((a, b) => a.f0 - b.f0); DEF.forEach((s, i) => { s.f1 = i < DEF.length - 1 ? DEF[i + 1].f0 : O.total; s.a = F(s.f0); s.b = F(s.f1); s.i = i; }); if (O.init) O.init(); })(); window.FILM = { ready, duration: O.total / FPS, seek, DEF }; }
async function seek(t) { const f = cl(Math.floor(t * FPS + .5), 0, O.total - 1); fno = f; S = DEF.findLast(s => f >= s.f0); t = f / FPS; if (!S.L) S.L = S.fn(S) || {};
  if (!S.nohim) { const g = src(f), [a, b] = await Promise.all([get('plate', g), get('person', g)]); raw = tex(a, G.MIRRORED_REPEAT, raw || undefined); cut = tex(b, undefined, cut || undefined); if (g + 1 < O.frames) { get('plate', g + 1); get('person', g + 1); } }
  const h = .30 / FPS, a = camAt(S, Math.max(S.a, t - h)), b = camAt(S, Math.min(S.b - 1e-4, t + h)), sp = Math.hypot(a.x - b.x, a.y - b.y) * 1400 / a.d + 800 * Math.abs(Math.log(a.d / b.d)) + 14 * Math.abs(a.yaw - b.yaw) + (S.busy ? S.busy(t) : 0), N = window.FAST ? 1 : cl(Math.ceil(sp / 7), 4, 20), ss = [];
  for (let j = 0; j < N; j++) { const q = cl(t + ((j + .5) / N - .5) * .6 / FPS, S.a, S.b - 1e-4); ss.push({ cam: camAt(S, q), def: defAt(S, q), cmds: () => { const out = []; S.draw(q, out); return out; } }); } frame(ss, { halo: HALO, glow: GLOW, vg: S.vg, ...(S.fx ? S.fx(t) : {}) }, f); }
/* planes(): three depths. The room far behind and always soft, the speaker, things near the lens. The camera moves through them, so they slide against each other. */
const BGZ = -620, plateAt = (out, o = {}) => { const im = raw, [w, h] = [im.w, im.h], s = (o.s || 1); out.push({ t: raw, r: [-1.5 * w, -1.5 * h, 1.5 * w, 1.5 * h], uv: [-1, -1, 2, 2], wrap: true, f: sub(at(o.x ?? 540, o.y ?? 620, BGZ), { s }), bl: 0, ...o.d }); };
const speaker = (out, o = {}) => { const [w, h] = O.size, q = T(); out.push({ t: cut, r: [0, -h, w, 0], f: sub(at(q.x, q.y), { s: q.k }), ...o }); };
function planes(t, out, { back, mid, fore, near, grade = {}, light = 0, sil, rim, bg } = {}) { const g = { sat: grade.sat ?? 1, mul: grade.mul || [1, 1, 1], print: grade.dot || 0 }; plateAt(out, { ...bg, d: { ...g, mul: g.mul.map(v => v * (1 - .25 * light)) } }); run(back, t, out);
  const n = fno - S.f0, s = sil && sil.find(q => n >= q[0] && n < q[1]); if (s) speaker(out, { tint: [...hex(s[2]), 1], em: s[3] ? WARM.map(v => (v * .4 + .6) * s[3]) : hex(s[2]).map(v => v * (s[4] || 0)) }); else speaker(out, { ...g, rim: light ? [1, .82, .52, 1.4 * light] : rim || [1, .72, .42, .5], rd: light ? [.2, -1] : [1, -.5] }); run(fore, t, out); run(near, t, out); }
/* page(): a sheet of paper bent round a cylinder, with a band of light on it. R = radius of the curl (negative = towards the lens) */
const page = (t, w, h, f, o = {}) => { const R = o.R || 380; return [{ t: white, r: [-w / 2, -h / 2, w / 2, h / 2], f: sub(f, { x: o.sx ?? 16, y: -(o.sy ?? 34), z: -(o.sz ?? 60) }), bend: R, tint: [0, 0, 0, 1], a: o.sa ?? .34, bl: 26 }, { t, r: [-w / 2, -h / 2, w / 2, h / 2], f, bend: R, pap: [1, o.spec ?? .1, o.sw ?? .16, o.sp ?? 1], bl: o.bl || 0, em: o.em }]; };
/* Building a different picture for every cut.
   still():    a picture from pics, w px wide, centred at x, y.   still(out, 'crowd', 540, 960, 1200, { z, rz, ry, bl, mul, sat, print })
   anywhere(): the cut-out speaker at any size in any place. x, y = middle of the face, fw = width of the face (118 = small in a wide room, 460 = chest up, 860 = macro). `flip: 1` turns the person round.
   floor():    a colour that rises from y down. Hides the straight lower edge of a cut-out that ends at the chest. */
const TX = {}, still = (out, k, x, y, w, o = {}) => { const im = img[k], { h = w * im.height / im.width, z = 0, rx = 0, ry = 0, rz = 0, ...r } = o; out.push({ ...pic(TX[k] || (TX[k] = tex(im)), w, h, sub(at(x, y, z), { rx, ry, rz })), ...r }); };
const anywhere = (out, x, y, fw, o = {}) => { const { z = 0, ry = 0, rz = 0, flip, ref = 6, ...r } = o, m = M(src(S.f0 + ref)), s = fw / m[2]; out.push({ t: cut, r: [0, -O.size[1], O.size[0], 0], f: sub(sub(at(x, y, z), { ry, rz, s, sx: flip ? -1 : 1 }), { x: -m[0], y: m[1] }), rim: [1, .72, .42, .6], rd: [1, -.5], ...r }); };
const FL = {}, floor = (out, y, c, z = 10) => out.push({ t: FL[c] || (FL[c] = tex(paint(64, 1000, q => { const g = q.createLinearGradient(0, 0, 0, 1000), v = hex(c).map(n => Math.round(n * 255)); for (let i = 0; i <= 8; i++) { const u = i / 8; g.addColorStop(u * .34, `rgba(${v},${u * u * (3 - 2 * u)})`); } g.addColorStop(1, c); q.fillStyle = g; q.fillRect(0, 0, 64, 1000); }))), r: [-1500, -1000, 1500, 0], f: at(540, y, z) });
return { still, anywhere, floor, planes, plateAt, speaker, page, cutTex: () => cut, film, shot, say, put, stack, tall, word, ink, line, halo, bowl, chain, scene, run, plate, him, crop, scr, face, B, M, src, at, sub, pic, paint, rr, shadowOf, solid, tex, img, hex, step, F, ENT, LIT, SHD, EZ, camAt, RED, INKRED, PAPER, WARM, S: () => S, size: () => O.size };
})();
