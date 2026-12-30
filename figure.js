'use strict';
/* Boneco animado em SVG.
   Cada exercício define poses-chave (quadril, tronco, mãos e pés). Joelhos e cotovelos são
   calculados por cinemática inversa, então os membros nunca esticam e mãos/pés apoiados não deslizam.
   Medidas em unidades do viewBox (200 x 150), com o chão em y = 140. */
const Figure = (() => {
  const THIGH = 27, SHIN = 27, TORSO = 36, UPPER = 18, FORE = 18, NECK = 14.5, STEPS = 8;
  const rad = d => d * Math.PI / 180;
  const lerp = (a, b, u) => a + (b - a) * u;
  const f1 = n => (Math.round(n * 10) / 10).toString();
  const pt = p => f1(p[0]) + ',' + f1(p[1]);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const SIDE = { h: [100, 81.3], t: 0, c: 0, a: { p: 6, r: 34 }, b: { p: -4, r: 34 }, fa: [102, 135], fb: [97, 135],
    ka: 1, kb: 1, ea: -1, eb: -1, ta: 0, tb: 0 };
  const FRONT = { h: [100, 81.3], t: 0, c: 0, a: { p: 8, r: 34 }, b: { p: -8, r: 34 }, fa: [107, 135], fb: [93, 135],
    ka: 1, kb: -1, ea: 1, eb: -1, ta: 25, tb: 155 };

  // Junta intermediária (joelho/cotovelo) entre a raiz e o alvo.
  function ik(root, target, l1, l2, side) {
    let dx = target[0] - root[0], dy = target[1] - root[1];
    let d = Math.hypot(dx, dy) || 0.01;
    const max = l1 + l2 - 0.05;
    if (d > max) { target = [root[0] + dx / d * max, root[1] + dy / d * max]; dx = target[0] - root[0]; dy = target[1] - root[1]; d = max; }
    const along = (d * d + l1 * l1 - l2 * l2) / (2 * d);
    const off = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * side;
    return [[root[0] + dx / d * along + dy / d * off, root[1] + dy / d * along - dx / d * off], target];
  }

  function roots(p, front) {
    const s = Math.sin(rad(p.t)), c = Math.cos(rad(p.t));
    const neck = [p.h[0] + s * TORSO, p.h[1] - c * TORSO];
    const w = front ? 10 : 0, hw = front ? 6 : 0;
    return { neck, a: [neck[0] + c * w, neck[1] + s * w], b: [neck[0] - c * w, neck[1] - s * w],
      fa: [p.h[0] + hw, p.h[1]], fb: [p.h[0] - hw, p.h[1]] };
  }
  const abs = (v, root) => Array.isArray(v) ? v : [root[0] + Math.sin(rad(v.p)) * v.r, root[1] + Math.cos(rad(v.p)) * v.r];

  function blend(p, q, u, front) {
    const o = { h: [lerp(p.h[0], q.h[0], u), lerp(p.h[1], q.h[1], u)] };
    for (const k of ['t', 'c', 'ka', 'kb', 'ea', 'eb', 'ta', 'tb']) o[k] = lerp(p[k], q[k], u);
    o.n = lerp(p.n ?? p.t, q.n ?? q.t, u);
    const rp = roots(p, front), rq = roots(q, front);
    for (const k of ['a', 'b', 'fa', 'fb']) {
      if (!Array.isArray(p[k]) && !Array.isArray(q[k])) o[k] = { p: lerp(p[k].p, q[k].p, u), r: lerp(p[k].r, q[k].r, u) };
      else { const A = abs(p[k], rp[k]), B = abs(q[k], rq[k]); o[k] = [lerp(A[0], B[0], u), lerp(A[1], B[1], u)]; }
    }
    return o;
  }

  function shapes(p, front) {
    const r = roots(p, front), out = {};
    const limb = (k, l1, l2, side) => { const [j, e] = ik(r[k], abs(p[k], r[k]), l1, l2, side); return [r[k], j, e]; };
    const la = limb('fa', THIGH, SHIN, p.ka), lb = limb('fb', THIGH, SHIN, p.kb);
    const aa = limb('a', UPPER, FORE, p.ea), ab = limb('b', UPPER, FORE, p.eb);
    const foot = (e, ang) => { const l = front ? 6 : 9; return [e, [e[0] + Math.cos(rad(ang)) * l, e[1] + Math.sin(rad(ang)) * l]]; };
    const seg = (a, b) => `${pt(a)} ${pt(b)}`;
    const cut = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    out.shortsA = seg(la[0], cut(la[0], la[1], .62)); out.shortsB = seg(lb[0], cut(lb[0], lb[1], .62));
    out.thighA = seg(la[0], la[1]); out.shinA = seg(la[1], la[2]);
    out.thighB = seg(lb[0], lb[1]); out.shinB = seg(lb[1], lb[2]);
    out.upperA = seg(aa[0], aa[1]); out.foreA = seg(aa[1], aa[2]);
    out.upperB = seg(ab[0], ab[1]); out.foreB = seg(ab[1], ab[2]);
    out.kneeA = la[1]; out.kneeB = lb[1]; out.elbowA = aa[1]; out.elbowB = ab[1];
    out.footA = seg(...foot(la[2], p.ta)); out.footB = seg(...foot(lb[2], p.tb));
    const c = Math.cos(rad(p.t)), s = Math.sin(rad(p.t));
    const mid = [(p.h[0] + r.neck[0]) / 2 - c * p.c * 2, (p.h[1] + r.neck[1]) / 2 - s * p.c * 2];
    out.torso = `M${pt(p.h)} Q${pt(mid)} ${pt(r.neck)}`;
    out.head = [r.neck[0] + Math.sin(rad(p.n)) * NECK, r.neck[1] - Math.cos(rad(p.n)) * NECK];
    out.neck = seg(r.neck, out.head);
    out.eye = front ? [out.head[0] - 2.6, out.head[1] - 0.5] : [out.head[0] + Math.cos(rad(p.n)) * 4.2, out.head[1] + Math.sin(rad(p.n)) * 4.2];
    out.eye2 = front ? [out.head[0] + 2.6, out.head[1] - 0.5] : null;
    const minX = Math.min(p.h[0], r.neck[0], la[2][0], lb[2][0], aa[2][0], ab[2][0]);
    const maxX = Math.max(p.h[0], r.neck[0], la[2][0], lb[2][0], aa[2][0], ab[2][0]);
    const lowY = Math.max(la[2][1], lb[2][1], p.h[1]);
    const lift = Math.max(0, 135 - lowY);
    out.shadowCx = f1((minX + maxX) / 2);
    out.shadowRx = f1(Math.max(14, Math.min(46, (maxX - minX) * 0.45 + 12 - lift * 0.25)));
    return out;
  }

  function poses(an) {
    const base = Object.assign({}, an.front ? FRONT : SIDE, an.base);
    const k = an.kf.map(x => Object.assign({}, base, x));
    if (!an.open) k.push(k[0]);
    return k;
  }

  function frames(an) {
    const k = poses(an), out = [];
    for (let i = 0; i < k.length - 1; i++)
      for (let j = 0; j < STEPS; j++) {
        const u = j / STEPS;
        out.push(shapes(blend(k[i], k[i + 1], an.linear ? u : (1 - Math.cos(Math.PI * u)) / 2, an.front), an.front));
      }
    out.push(shapes(blend(k[k.length - 1], k[k.length - 1], 0, an.front), an.front));
    return out;
  }

  const WALLS = { right: '<rect class="wall" x="147" y="14" width="6" height="126"/>', left: '<rect class="wall" x="62" y="14" width="6" height="126"/>' };

  /* svg(ex, {animated}) devolve a marcação. A animação usa SMIL: nativa do navegador, sem script rodando. */
  function svg(ex, { animated = true, label = true } = {}) {
    const an = ex.anim;
    const fr = animated ? frames(an) : [shapes(blend(...Array(2).fill(poses(an)[an.thumb ?? 1]), 0, an.front), an.front)];
    const anim = (attr, get) => animated ? `<animate attributeName="${attr}" dur="${an.dur}s" repeatCount="indefinite" values="${fr.map(get).join(';')}"/>` : '';
    const poly = (cls, key) => `<polyline class="${cls}" points="${fr[0][key]}">${anim('points', f => f[key])}</polyline>`;
    const dot = (cls, r, key) => `<circle class="${cls}" r="${r}" cx="${f1(fr[0][key][0])}" cy="${f1(fr[0][key][1])}">${anim('cx', f => f1(f[key][0]))}${anim('cy', f => f1(f[key][1]))}</circle>`;
    const leg = (depth, s) => poly(`limb thigh ${depth}`, `thigh${s}`) + poly(`limb shin ${depth}`, `shin${s}`) + poly(`shorts ${depth}`, `shorts${s}`) + dot(`joint ${depth}`, 2.2, `knee${s}`);
    const arm = (depth, s) => poly(`limb arm upper ${depth}`, `upper${s}`) + poly(`limb arm fore ${depth}`, `fore${s}`) + dot(`joint ${depth}`, 1.9, `elbow${s}`);
    const torso = `<path class="torso${an.front ? ' wide' : ''}" d="${fr[0].torso}">${anim('d', f => f.torso)}</path>`;
    const neck = poly('limb neck', 'neck');
    const head = dot('head', 8, 'head') + dot('eye', 1.6, 'eye') + (an.front ? dot('eye', 1.6, 'eye2') : '');
    const shadow = `<ellipse class="shadow" cy="141.5" ry="2.8" cx="${fr[0].shadowCx}" rx="${fr[0].shadowRx}">${anim('cx', f => f.shadowCx)}${anim('rx', f => f.shadowRx)}</ellipse>`;
    const body = an.front
      ? poly('foot', 'footB') + poly('foot', 'footA') + leg('near', 'B') + leg('near', 'A') + neck + torso + head + arm('near', 'B') + arm('near', 'A')
      : arm('far', 'B') + poly('foot far', 'footB') + leg('far', 'B') + neck + head + torso + poly('foot', 'footA') + leg('near', 'A') + arm('near', 'A');
    const a11y = label ? `role="img" aria-label="Ilustração: ${esc(ex.name)}"` : 'aria-hidden="true"';
    return `<svg class="fig" viewBox="0 0 200 150" ${a11y}><g class="fig-body">${WALLS[an.wall] || ''}<line class="ground" x1="14" y1="140.5" x2="186" y2="140.5"/>${shadow}${body}</g></svg>`;
  }
  return { svg };
})();
