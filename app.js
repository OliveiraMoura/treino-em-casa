'use strict';
/* Treino em Casa: tudo roda e fica salvo neste aparelho. Nenhum dado sai daqui. */

/* ===== Utilidades ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pad = n => String(n).padStart(2, '0');
const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const mmss = s => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

const ICONS = {
  treino: '<path d="M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10"/>',
  exercicios: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  historico: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4"/>',
  lembretes: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4"/>',
  ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  check: '<path d="M5 13l4 4L19 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  swap: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>', trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
  breath: '<path d="M3 9h10a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M12 10v6M9 13h6"/>',
  share: '<path d="M12 15V4M8 7l4-4 4 4M6 11H5v9h14v-9h-1"/>', play: '<path d="M7 5l12 7-12 7z" fill="currentColor"/>'
};
const icon = n => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

/* ===== Dados ===== */
const KEY = 'treino-em-casa:v1';
const FOCI = { corpo: 'Corpo todo', superior: 'Superior', inferior: 'Inferior', core: 'Core e abdômen' };
const LEVELS = { 1: { name: 'Leve', work: 30, rest: 30 }, 2: { name: 'Médio', work: 40, rest: 20 }, 3: { name: 'Intenso', work: 45, rest: 15 } };
/* warm/cool: exercícios de 30 s · main: circuitos de exercícios de 1 min, 3 séries cada. A soma fecha a duração exata. */
const SHAPES = { 15: { warm: 3, cool: 3, main: [4] }, 20: { warm: 5, cool: 5, main: [5] }, 30: { warm: 6, cool: 6, main: [4, 4] } };
const SETS = 3;
const DAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const WEEK = [1, 2, 3, 4, 5, 6, 0];

const defaults = () => ({
  settings: { theme: 'auto', sound: true, silent: true },
  options: { focus: 'corpo', min: 20, level: 2, low: false },
  reminders: { days: DAYS.map(() => ({ on: false, time: '07:00' })), lead: 0, notify: false, seq: 0, last: '' },
  history: [], plan: null, backupAt: null
});
const isDate = k => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k) && dateKey(fromKey(k)) === k;
const isTime = t => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);

/* Aceita só campos conhecidos: serve tanto para o que está salvo quanto para backups importados. */
function sanitize(raw) {
  const s = defaults(), r = raw && typeof raw === 'object' ? raw : {};
  const st = r.settings || {}, op = r.options || {}, rm = r.reminders || {};
  if (['auto', 'light', 'dark'].includes(st.theme)) s.settings.theme = st.theme;
  for (const k of ['sound', 'silent']) if (typeof st[k] === 'boolean') s.settings[k] = st[k];
  if (Object.hasOwn(FOCI, op.focus)) s.options.focus = op.focus;
  if (Object.hasOwn(SHAPES, op.min)) s.options.min = Number(op.min);
  if (Object.hasOwn(LEVELS, op.level)) s.options.level = Number(op.level);
  s.options.low = op.low === true;
  if (Array.isArray(rm.days)) rm.days.slice(0, 7).forEach((d, i) => { if (d && isTime(d.time)) s.reminders.days[i] = { on: d.on === true, time: d.time }; });
  if ([0, 10, 30, 60].includes(rm.lead)) s.reminders.lead = rm.lead;
  s.reminders.notify = rm.notify === true;
  if (Number.isInteger(rm.seq) && rm.seq >= 0) s.reminders.seq = rm.seq;
  if (typeof rm.last === 'string') s.reminders.last = rm.last.slice(0, 20);
  const seen = new Set();
  if (Array.isArray(r.history)) for (const h of r.history) {
    if (!h || !isDate(h.date) || !Object.hasOwn(FOCI, h.focus) || !(h.secs > 0 && h.secs < 86400)) continue;
    const id = typeof h.id === 'string' && /^[\w-]{1,40}$/.test(h.id) ? h.id : uid();
    if (seen.has(id)) continue;
    seen.add(id);
    s.history.push({ id, date: h.date, ts: Number.isFinite(h.ts) ? h.ts : fromKey(h.date).getTime(), focus: h.focus,
      min: Object.hasOwn(SHAPES, h.min) ? Number(h.min) : 20, secs: Math.round(h.secs), full: h.full !== false });
  }
  s.history.sort((a, b) => a.ts - b.ts);
  const p = r.plan;
  if (p && Array.isArray(p.main) && [p.warm, p.cool, ...p.main].every(a => Array.isArray(a) && a.length && a.every(id => typeof id === 'string' && Object.hasOwn(EX, id)))
    && Object.hasOwn(FOCI, p.focus) && Object.hasOwn(SHAPES, p.min) && Object.hasOwn(LEVELS, p.level))
    s.plan = { focus: p.focus, min: p.min, level: p.level, low: p.low === true, warm: p.warm, main: p.main, cool: p.cool };
  if (isDate(r.backupAt)) s.backupAt = r.backupAt;
  return s;
}
function load() { try { return sanitize(JSON.parse(localStorage.getItem(KEY))); } catch { return defaults(); } }
let state = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch { toast('Não foi possível salvar neste navegador. Saia da navegação privada ou libere espaço.'); return false; }
}

/* ===== Montador ===== */
const LEVEL_COST = { 1: [0, 1.1, 5], 2: [.5, 0, .6], 3: [1.3, .2, 0] };
const PREFER = {
  aquecimento: { superior: ['circulos-bracos', 'inclinacao-lateral', 'gato-vaca'], inferior: ['calcanhar-gluteo', 'balanco-perna', 'bom-dia'], core: ['gato-vaca', 'inclinacao-lateral', 'bom-dia'], corpo: ['circulos-bracos', 'bom-dia', 'calcanhar-gluteo'] },
  alongamento: { superior: ['along-triceps', 'postura-crianca', 'cobra'], inferior: ['along-quadriceps', 'along-posterior', 'along-flexor', 'borboleta'], core: ['cobra', 'postura-crianca', 'joelho-peito'], corpo: ['along-quadriceps', 'along-posterior', 'postura-crianca', 'along-triceps'] }
};
function pool(group, o) { return EXERCISES.filter(e => e.g === group && !(o.low && e.jump)); }
const rank = (list, o) => list.map(e => [LEVEL_COST[o.level][e.lv - 1] + Math.random(), e]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

function pickSoft(group, n, o, fixed, used) {
  const pref = PREFER[group][o.focus];
  const rest = pool(group, o).filter(e => !fixed.includes(e.id) && !used.has(e.id))
    .map(e => [(pref.includes(e.id) ? 0 : 1) + Math.random() * .9, e.id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return rest.slice(0, n - fixed.length);
}
function buildPlan(o) {
  const shape = SHAPES[o.min], n = shape.main.reduce((a, b) => a + b, 0);
  let picks = [];
  if (o.focus === 'corpo') {
    const order = ['inferior', 'superior', 'core', 'cardio'], ranked = Object.fromEntries(order.map(g => [g, rank(pool(g, o), o)]));
    for (let i = 0; i < n; i++) picks.push(ranked[order[i % 4]].shift());
  } else {
    // Alterna os músculos para que dois seguidos não repitam o mesmo grupo quando houver opção.
    const left = rank(pool(o.focus, o), o).slice(0, n);
    while (left.length) { const k = left.findIndex(e => e.m !== picks.at(-1)?.m); picks.push(left.splice(Math.max(0, k), 1)[0]); }
  }
  picks = picks.map(e => e.id);
  const warmFixed = ['marcha', 'polichinelo-sem-salto'], warm = [...warmFixed, ...pickSoft('aquecimento', shape.warm, o, warmFixed, new Set())];
  const cool = [...pickSoft('alongamento', shape.cool, o, ['respiracao'], new Set(warm)), 'respiracao'];
  return { ...o, warm, cool, main: shape.main.map(k => picks.splice(0, k)) };
}
function swap(part, i) {
  const p = state.plan, list = part === 'warm' ? p.warm : part === 'cool' ? p.cool : p.main[part];
  const used = new Set([...p.warm, ...p.cool, ...p.main.flat()]);
  const opts = rank(pool(EX[list[i]].g, p).filter(e => !used.has(e.id)), p);
  if (!opts.length) return toast('Todos os exercícios desse grupo já estão no treino.');
  list[i] = opts[0].id; save();
}
function buildSteps(p) {
  const { work, rest } = LEVELS[p.level], steps = [], main = p.main.flat();
  const push = (phase, sec, ex, info) => steps.push({ phase, sec, ex: EX[ex], info });
  push('prep', 10, p.warm[0], 'Prepare-se');
  const soft = (ids, phase, label, next) => ids.forEach((id, i) => {
    push(phase, 25, id, `${label} ${i + 1} de ${ids.length}`);
    const n = ids[i + 1] || next; if (n) push('rest', 5, n, 'Troca');
  });
  soft(p.warm, 'warm', 'Aquecimento', p.main[0][0]);
  const seq = [];
  p.main.forEach(c => { for (let s = 1; s <= SETS; s++) c.forEach(id => seq.push([id, s])); });
  seq.forEach(([id, s], i) => {
    push('work', work, id, `${main.indexOf(id) + 1} de ${main.length}, série ${s} de ${SETS}`);
    push('rest', rest, seq[i + 1]?.[0] || p.cool[0], 'Descanso');
  });
  soft(p.cool, 'cool', 'Alongamento', null);
  return steps;
}

/* ===== Histórico ===== */
const doneDays = () => new Set(state.history.map(h => h.date));
/* Conta dias com treino. Com dias programados, só um dia programado perdido quebra a sequência;
   sem programação, qualquer dia parado quebra. Hoje nunca quebra, porque ainda dá tempo. */
function streaks(days = doneDays(), now = new Date()) {
  if (!days.size) return { now: 0, best: 0 };
  const sched = state.reminders.days.map(d => d.on), any = sched.some(Boolean), today = dateKey(now);
  let run = 0, best = 0;
  for (let d = fromKey([...days].sort()[0]); dateKey(d) <= today; d = addDays(d, 1)) {
    const k = dateKey(d);
    if (days.has(k)) best = Math.max(best, ++run);
    else if (k !== today && (!any || sched[d.getDay()])) run = 0;
  }
  return { now: run, best };
}

/* ===== Som ===== */
const Sound = {
  ctx: null,
  unlock() { // precisa ser chamado a partir de um toque (regra do Safari)
    if (!state.settings.sound) return;
    try {
      if (navigator.audioSession) navigator.audioSession.type = state.settings.silent ? 'playback' : 'ambient';
      this.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    } catch { /* sem áudio: o treino segue com os sinais visuais */ }
  },
  beep(freq, dur = .12, delay = 0, vol = .5) {
    const c = this.ctx;
    if (!c || !state.settings.sound) return;
    if (c.state !== 'running') c.resume().catch(() => {});
    const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01);
    g.gain.setValueAtTime(vol, t + dur * .7); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
  },
  tick() { this.beep(880); },
  phase(p) { p === 'rest' ? this.beep(520, .45) : this.beep(1320, .45); },
  side() { this.beep(1040, .1); this.beep(1040, .1, .16); },
  done() { [660, 880, 1100, 1320].forEach((f, i) => this.beep(f, .22, i * .18)); },
  release() { this.ctx?.suspend().catch(() => {}); try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch { /* ignora */ } }
};

/* ===== Tela ligada ===== */
const Wake = {
  lock: null, want: false, failed: false,
  async on() {
    this.want = true;
    if (this.lock || document.visibilityState !== 'visible') return;
    try {
      if (!navigator.wakeLock) throw 0;
      const l = await navigator.wakeLock.request('screen');
      if (!this.want) { l.release(); return; }
      this.lock = l; this.failed = false;
      l.addEventListener('release', () => { if (this.lock === l) this.lock = null; Player.status(); });
    } catch { this.failed = true; }
    Player.status();
  },
  off() { this.want = false; const l = this.lock; this.lock = null; l?.release().catch(() => {}); }
};
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Wake.want) Wake.on(); });

/* ===== Modo treino ===== */
const PHASE = { prep: 'Prepare-se', warm: 'Aquecimento', work: 'Exercício', rest: 'Descanso', cool: 'Alongamento' };
const Player = {
  el: $('#player'), active: false, worker: null, timer: 0,
  start(plan) {
    Sound.unlock();
    Object.assign(this, { active: true, plan, steps: buildSteps(plan), i: 0, elapsed: 0, running: true, note: '' });
    this.total = this.steps.reduce((a, s) => a + s.sec, 0);
    this.el.hidden = false; this.el.className = ''; document.body.classList.add('training'); $('#shell').inert = true;
    this.el.innerHTML = `
      <div class="p-top"><div class="row between"><div class="grow" aria-live="polite"><p class="p-phase"></p><p class="p-sub"></p></div>
        <button class="iconbtn" data-p="exit" aria-label="Encerrar treino">${icon('close')}</button></div>
        <div class="p-bar"><i></i></div><div class="row between nowrap small"><span class="p-status"></span><span class="p-left num"></span></div></div>
      <div class="p-stage"></div>
      <div class="p-info"><h2></h2><div class="p-time num" role="timer"></div><span class="p-side" hidden></span><div class="p-text"></div></div>
      <div class="p-controls">
        <button data-p="prev" aria-label="Voltar etapa"><svg viewBox="0 0 24 24"><path d="M19 5v14L9 12zM5 5h3v14H5z"/></svg></button>
        <button class="main" data-p="toggle"></button>
        <button data-p="next" aria-label="Pular etapa"><svg viewBox="0 0 24 24"><path d="M5 5v14l10-7zM16 5h3v14h-3z"/></svg></button></div>`;
    this.go(0); Wake.on(); this.clock(); $('[data-p=toggle]', this.el).focus({ preventScroll: true });
  },
  clock() {
    this.last = Date.now();
    const fallback = () => { this.worker = null; clearInterval(this.timer); this.timer = setInterval(() => this.tick(), 100); };
    try { this.worker = new Worker('worker.js'); this.worker.onmessage = () => this.tick(); this.worker.onerror = fallback; } catch { fallback(); }
  },
  stopClock() { this.worker?.terminate(); this.worker = null; clearInterval(this.timer); },
  tick() {
    if (!this.active) return;
    const now = Date.now(), dt = now - this.last; this.last = now;
    if (!this.running || dt <= 0) return;
    // O iPhone congela o app em segundo plano ou com a tela bloqueada: pausa em vez de "comer" o treino.
    if (dt > 4000) { this.note = 'Pausado porque o app ficou em segundo plano'; return this.setRunning(false); }
    const s = this.steps[this.i], before = this.left;
    this.left -= dt; if (s.phase !== 'prep') this.elapsed += dt;
    for (const m of [3000, 2000, 1000]) if (before > m && this.left <= m) Sound.tick();
    if (s.ex.sides && s.phase !== 'rest' && s.phase !== 'prep') { const h = s.sec * 500; if (before > h && this.left <= h) { Sound.side(); this.side(2); } }
    if (this.left <= 0) return this.go(this.i + 1, this.left);
    this.paint();
  },
  go(i, carry = 0) {
    if (i >= this.steps.length) return this.finish();
    this.i = Math.max(0, i);
    const s = this.steps[this.i];
    this.left = s.sec * 1000 + carry;
    if (this.i || carry) Sound.phase(s.phase);
    this.el.dataset.phase = s.phase;
    $('.p-phase', this.el).textContent = s.info === 'Troca' ? 'Troca' : PHASE[s.phase];
    $('.p-sub', this.el).textContent = s.phase === 'rest' || s.phase === 'prep' ? 'A seguir' : s.info;
    $('h2', this.el).textContent = s.ex.name;
    $('.p-stage', this.el).innerHTML = Figure.svg(s.ex);
    this.sideShown = 0; this.side(s.ex.sides && s.phase !== 'rest' && s.phase !== 'prep' ? 1 : 0);
    this.before = this.steps.slice(0, this.i).reduce((a, x) => a + x.sec, 0);
    this.sync(); this.paint();
  },
  side(n) {
    const el = $('.p-side', this.el); el.hidden = !n;
    el.textContent = n === 2 ? 'Troque de lado' : 'Primeiro lado';
    $('.fig', this.el)?.classList.toggle('flip', n === 2);
  },
  paint() {
    const s = this.steps[this.i], sec = Math.ceil(this.left / 1000), txt = sec > 59 ? mmss(sec) : String(sec);
    const t = $('.p-time', this.el); if (t.textContent !== txt) t.textContent = txt;
    const done = this.before + s.sec - this.left / 1000;
    $('.p-bar i', this.el).style.transform = `scaleX(${Math.min(1, done / this.total)})`;
    const l = $('.p-left', this.el), lt = `Faltam ${mmss(Math.max(0, Math.ceil(this.total - done)))}`; if (l.textContent !== lt) l.textContent = lt;
  },
  sync() { // textos e botão que dependem de estar pausado
    const s = this.steps[this.i], b = $('[data-p=toggle]', this.el);
    b.innerHTML = this.running ? '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M7 4.5l13 7.5-13 7.5z"/></svg>';
    b.setAttribute('aria-label', this.running ? 'Pausar' : 'Continuar');
    $('.p-text', this.el).innerHTML = this.running
      ? `<p class="p-cue">${esc(s.phase === 'rest' || s.phase === 'prep' ? s.ex.how[0] : s.ex.breath)}</p>`
      : `<ol class="p-how small">${s.ex.how.map(h => `<li>${esc(h)}</li>`).join('')}<li>${esc(s.ex.breath)}</li></ol>`;
    const svg = $('.p-stage svg', this.el); // a demonstração continua durante a pausa, para tirar dúvidas
    svg?.unpauseAnimations?.();
    this.status();
  },
  status() {
    if (!this.active) return;
    const el = $('.p-status', this.el); if (!el) return;
    el.textContent = !this.running ? (this.note || 'Pausado') : Wake.lock ? 'Tela mantida ligada' : Wake.failed ? 'A tela pode apagar neste aparelho' : '';
  },
  setRunning(on) { this.running = on; this.last = Date.now(); if (on) { this.note = ''; Sound.unlock(); Wake.on(); } this.sync(); },
  act(a) {
    if (a === 'toggle') this.setRunning(!this.running);
    if (a === 'next') { Sound.unlock(); this.go(this.i + 1); }
    if (a === 'prev') { Sound.unlock(); this.go(this.left < this.steps[this.i].sec * 1000 - 3000 ? this.i : this.i - 1); }
    if (a === 'exit') this.exit();
    if (a === 'close') this.close();
  },
  async exit() {
    const was = this.running; this.setRunning(false);
    const can = this.elapsed >= 60000;
    const r = await ask({ title: 'Encerrar o treino?', text: can ? `Você treinou por ${mmss(this.elapsed / 1000)}. Pode salvar o que já fez no histórico.` : 'Com menos de 1 minuto, este treino não entra no histórico.',
      buttons: [['stay', 'Continuar treinando', 'primary'], ...(can ? [['save', 'Encerrar e salvar', '']] : []), ['drop', can ? 'Encerrar sem salvar' : 'Encerrar', 'danger']] });
    if (r === 'save') { this.record(false); this.close(); toast('Treino salvo no histórico.'); }
    else if (r === 'drop') this.close();
    else if (was) this.setRunning(true);
  },
  record(full) {
    const now = new Date();
    state.history.push({ id: uid(), date: dateKey(now), ts: now.getTime(), focus: this.plan.focus, min: this.plan.min, secs: Math.round(this.elapsed / 1000), full });
    return save();
  },
  finish() {
    this.running = false; this.stopClock(); Wake.off(); Sound.done(); setTimeout(() => { if (!this.active || !this.running) Sound.release(); }, 1500);
    const ok = this.elapsed >= 60000; if (ok) this.record(true);
    const s = streaks();
    this.el.dataset.phase = 'rest';
    this.el.innerHTML = `<div class="p-done">${Figure.svg(EX.polichinelo, { label: false })}<h1>${ok ? 'Treino concluído!' : 'Fim da sequência'}</h1>
      <p>${ok ? `${mmss(this.elapsed / 1000)} de treino salvos. ${s.now > 1 ? `Sua sequência está em ${s.now} dias.` : 'Sua sequência começou hoje.'}` : 'Quase todas as etapas foram puladas, então este treino não entrou no histórico.'}</p>
      <button class="btn big" data-p="close">Voltar ao início</button></div>`;
    $('[data-p=close]', this.el).focus();
  },
  close() {
    this.active = this.running = false; this.stopClock(); Wake.off(); if (Sound.ctx) Sound.release();
    this.el.hidden = true; this.el.innerHTML = ''; document.body.classList.remove('training'); $('#shell').inert = false; render();
    if (pendingUpdate) promptUpdate();
  }
};
Player.el.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) Player.act(b.dataset.p); });
document.addEventListener('keydown', e => {
  if (!Player.active || $('#dialog').open || !$('.p-controls') || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const a = { ' ': 'toggle', ArrowRight: 'next', ArrowLeft: 'prev', Escape: 'exit' }[e.key];
  if (a) { e.preventDefault(); Player.act(a); }
});

/* ===== Janela e avisos ===== */
let toastTimer;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 4200); }
function ask({ title, text, body = '', buttons }) {
  const d = $('#dialog');
  if (d.open) d.close();
  d.innerHTML = `<div class="stack"><h2 id="dlg-title">${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}${body}<div class="actions">${buttons.map(([v, l, c]) => `<button class="btn ${c}" value="${v}">${esc(l)}</button>`).join('')}</div></div>`;
  d.setAttribute('aria-labelledby', 'dlg-title');
  return new Promise(res => {
    let value = null;
    d.onclick = e => { const b = e.target.closest('button[value]'); if (b) { value = b.value; d.close(); } else if (e.target === d) d.close(); };
    d.onclose = () => { d.innerHTML = ''; res(value); };
    d.showModal(); d.scrollTop = 0;
  });
}
const tags = e => [e.m, e.jump && 'com salto', e.sides && 'dois lados', e.hold && 'segurar posição'].filter(Boolean).join(' · ');
const showExercise = e => ask({ title: e.name, buttons: [['ok', 'Fechar', '']], body: `<div class="demo">${Figure.svg(e)}</div><p class="muted small">${esc(tags(e))}</p>
  <ol class="steps">${e.how.map(h => `<li>${esc(h)}</li>`).join('')}</ol><p class="breath">${icon('breath')}<span>${esc(e.breath)}</span></p>` });

/* ===== Arquivos ===== */
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type })), a = document.createElement('a');
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
}
const canShare = () => { try { return !!navigator.canShare?.({ files: [new File(['x'], 'x.json', { type: 'application/json' })] }); } catch { return false; } };
async function share(name, text, type) {
  const file = new File([text], name, { type });
  if (!navigator.canShare?.({ files: [file] })) { download(name, text, type); return true; }
  try { await navigator.share({ files: [file] }); return true; }
  catch (e) { if (e.name !== 'AbortError') { download(name, text, type); return true; } return false; }
}
const backupText = () => JSON.stringify({ app: 'treino-em-casa', version: 1, exportedAt: new Date().toISOString(), data: { ...state, backupAt: null } }, null, 2);
async function exportBackup(viaShare) {
  const name = `treino-em-casa-backup-${dateKey(new Date())}.json`;
  if (viaShare) { if (!await share(name, backupText(), 'application/json')) return; } else download(name, backupText(), 'application/json');
  state.backupAt = dateKey(new Date()); save(); render(); toast('Backup gerado.');
}
async function importBackup(file) {
  let data;
  try {
    if (file.size > 5e6) throw 0;
    const j = JSON.parse(await file.text());
    if (j?.app !== 'treino-em-casa' || j.version !== 1 || !Array.isArray(j.data?.history)) throw 0;
    data = sanitize(j.data);
  } catch { return ask({ title: 'Arquivo não reconhecido', text: 'Escolha um arquivo .json gerado pelo botão Exportar backup deste app. Nada foi alterado.', buttons: [['ok', 'Entendi', 'primary']] }); }
  const have = new Set(state.history.map(h => h.id)), fresh = data.history.filter(h => !have.has(h.id));
  const r = await ask({ title: 'Importar backup', text: `O arquivo tem ${plural(data.history.length, 'treino', 'treinos')}, ${fresh.length} ainda não ${fresh.length === 1 ? 'está' : 'estão'} neste aparelho.`,
    body: '<p class="muted small">Juntar mantém seus ajustes e lembretes daqui. Substituir troca histórico, lembretes e ajustes pelos do arquivo.</p>',
    buttons: [['merge', 'Juntar com o que já tenho', 'primary'], ['replace', 'Substituir tudo', 'danger'], ['cancel', 'Cancelar', '']] });
  if (r === 'merge') {
    state.history = [...state.history, ...fresh].sort((a, b) => a.ts - b.ts);
    if (!state.reminders.days.some(d => d.on)) state.reminders.days = data.reminders.days;
  } else if (r === 'replace') { const notify = state.reminders.notify; state = data; state.reminders.notify = notify; } else return;
  if (save()) toast('Backup importado.');
  Theme.apply(state.settings.theme); render();
}

/* ===== Lembretes ===== */
function buildICS(now = new Date()) {
  const r = state.reminders, groups = {}, codes = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  r.days.forEach((d, i) => { if (d.on) (groups[d.time] ||= []).push(i); });
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, ''), min = state.options.min;
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Treino em Casa//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const [time, days] of Object.entries(groups)) {
    const [h, m] = time.split(':').map(Number);
    let d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
    while (!days.includes(d.getDay()) || d <= now) d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, h, m);
    // Horário "flutuante" (sem fuso): toca sempre na hora local do aparelho.
    out.push('BEGIN:VEVENT', `UID:treino-${time.replace(':', '')}@treino-em-casa.local`, `SEQUENCE:${r.seq}`, `DTSTAMP:${stamp}`,
      `DTSTART:${dateKey(d).replace(/-/g, '')}T${pad(h)}${pad(m)}00`, `DURATION:PT${min}M`, `RRULE:FREQ=WEEKLY;BYDAY=${days.map(i => codes[i]).join(',')}`,
      'SUMMARY:Treino em casa', 'DESCRIPTION:Hora do treino. Abra o app Treino em Casa.', 'TRANSP:TRANSPARENT');
    for (const lead of new Set([r.lead, 0])) out.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Hora do treino', `TRIGGER:${lead ? '-' : ''}PT${lead}M`, 'END:VALARM');
    out.push('END:VEVENT');
  }
  return out.concat('END:VCALENDAR', '').join('\r\n');
}
async function exportICS(viaShare) {
  if (!state.reminders.days.some(d => d.on)) return toast('Ative pelo menos um dia da semana.');
  state.reminders.seq++; save();
  const a = ['lembretes-de-treino.ics', buildICS(), 'text/calendar'];
  if (viaShare) await share(...a); else download(...a);
}
async function notify(body) {
  const o = { body, icon: 'icons/icon-192.png', tag: 'treino' };
  try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg?.active) await reg.showNotification('Treino em Casa', o); else new Notification('Treino em Casa', o); return true; } catch { return false; }
}
function checkReminder(now = new Date()) {
  const r = state.reminders, d = r.days[now.getDay()];
  if (!r.notify || !d.on || !('Notification' in window) || Notification.permission !== 'granted') return;
  const [h, m] = d.time.split(':').map(Number), late = now - new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m), id = `${dateKey(now)} ${d.time}`;
  if (late < 0 || late > 15 * 60000 || r.last === id || Player.active || doneDays().has(dateKey(now))) return;
  r.last = id; save(); notify('Hora do treino! Vamos lá?');
}
setInterval(checkReminder, 20000);

/* ===== Telas ===== */
const TABS = { treino: 'Treino', exercicios: 'Exercícios', historico: 'Histórico', lembretes: 'Lembretes', ajustes: 'Ajustes' };
const seg = (name, opts, cur, cls = '') => `<div class="seg ${cls}">${opts.map(([v, l, sub]) => `<label><input type="radio" name="${name}" value="${v}" ${String(cur) === String(v) ? 'checked' : ''}><span>${l}${sub ? `<small>${sub}</small>` : ''}</span></label>`).join('')}</div>`;
const toggle = (name, on, title, sub) => `<label class="switch"><input type="checkbox" role="switch" name="${name}" ${on ? 'checked' : ''}><span class="grow"><b>${title}</b>${sub ? `<br><span class="muted small">${sub}</span>` : ''}</span></label>`;
const thumb = e => `<span class="thumb">${Figure.svg(e, { animated: false, label: false })}</span>`;
const exButton = (e, sub) => `<button class="exbtn" data-ex="${e.id}">${thumb(e)}<span class="grow"><b>${esc(e.name)}</b><span class="muted small">${esc(sub ?? tags(e))}</span></span></button>`;
let calMonth = null, calDay = null, libFilter = 'todos', deferredInstall = null, offlineReady = false;

const Views = {
  treino() {
    const o = state.options, p = state.plan, days = doneDays(), now = new Date(), s = streaks(days), today = dateKey(now);
    const monday = addDays(now, -((now.getDay() + 6) % 7)), lv = LEVELS[p.level];
    const block = (title, sub, ids, part) => `<div><div class="block-title"><h3>${title}</h3><span class="muted small">${sub}</span></div><ul class="exlist">${ids.map((id, i) =>
      `<li>${exButton(EX[id])}<button class="iconbtn" data-swap="${part},${i}" aria-label="Trocar ${esc(EX[id].name)}">${icon('swap')}</button></li>`).join('')}</ul></div>`;
    return `<header class="head"><h1>${days.has(today) ? 'Treino de hoje feito' : 'Monte seu treino'}</h1><p class="muted">Só com o peso do corpo, no seu espaço.</p></header>
    <div class="home"><div class="stack">
      <section class="card stack" aria-label="Sua semana"><div class="streak"><span class="num">${s.now}</span><span>${s.now === 1 ? 'dia em sequência' : 'dias em sequência'}</span></div>
        <div class="week">${WEEK.map((wd, i) => { const d = addDays(monday, i), k = dateKey(d), done = days.has(k), plan = state.reminders.days[wd].on;
          return `<div class="${k === today ? 'today' : ''}"><span aria-hidden="true">${DAYS[wd].slice(0, 3)}</span><i class="${done ? 'done' : plan ? 'plan' : ''}" role="img" aria-label="${DAYS[wd]}: ${done ? 'treino feito' : plan ? 'treino programado' : 'sem treino'}">${done ? icon('check') : d.getDate()}</i></div>`; }).join('')}</div></section>
      <form class="card stack" id="builder"><fieldset><legend>Foco</legend>${seg('focus', Object.entries(FOCI), o.focus, 'two')}</fieldset>
        <fieldset><legend>Duração</legend>${seg('min', [15, 20, 30].map(m => [m, `${m} min`]), o.min)}</fieldset>
        <fieldset><legend>Ritmo</legend>${seg('level', Object.entries(LEVELS).map(([k, l]) => [k, l.name, `${l.work}s / ${l.rest}s`]), o.level)}</fieldset>
        ${toggle('low', o.low, 'Sem saltos', 'Mais silencioso e leve para os joelhos')}</form></div>
      <div class="stack"><section class="card stack" id="plan"><div class="row between"><div><h2>${FOCI[p.focus]}, ${p.min} min</h2><p class="muted small">${lv.work}s de exercício e ${lv.rest}s de descanso</p></div>
        <button class="btn" data-act="reroll">${icon('swap')}Sortear outro</button></div>
        ${block('Aquecimento', `${p.warm.length} × 30s`, p.warm, 'warm')}
        ${p.main.map((c, i) => block(p.main.length > 1 ? `Circuito ${i + 1}` : 'Circuito', `${SETS} séries de ${lv.work}s`, c, i)).join('')}
        ${block('Alongamento', `${p.cool.length} × 30s`, p.cool, 'cool')}</section>
      <div class="startbar"><button class="btn primary big" data-act="start">${icon('play')}Começar treino</button></div></div></div>`;
  },
  exercicios() {
    const groups = { todos: 'Todos', superior: 'Superior', inferior: 'Inferior', core: 'Core', cardio: 'Corpo todo', aquecimento: 'Aquecimento', alongamento: 'Alongamento' };
    const l = EXERCISES.filter(e => libFilter === 'todos' || e.g === libFilter);
    return `<header class="head"><h1>Exercícios</h1><p class="muted">Toque em um para ver o movimento, a postura e a respiração.</p></header>
      <div class="chips" role="group" aria-label="Filtrar">${Object.entries(groups).map(([k, n]) => `<button data-filter="${k}" aria-pressed="${k === libFilter}">${n}</button>`).join('')}</div>
      <ul class="exlist library">${l.map(e => `<li>${exButton(e)}</li>`).join('')}</ul>`;
  },
  historico() {
    const now = new Date(), days = doneDays(), s = streaks(days), today = dateKey(now), m = calMonth ||= new Date(now.getFullYear(), now.getMonth(), 1);
    const lead = (m.getDay() + 6) % 7, count = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), mins = Math.round(state.history.reduce((a, h) => a + h.secs, 0) / 60);
    const list = (calDay ? state.history.filter(h => h.date === calDay) : state.history.slice(-10)).slice().reverse();
    const fmt = k => fromKey(k).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });
    const stat = (n, l) => `<div><span class="num">${n}</span><span class="muted small">${l}</span></div>`;
    return `<header class="head"><h1>Histórico</h1></header><div class="stack">
      <section class="card"><div class="stats">${stat(s.now, 'dias em sequência')}${stat(s.best, 'melhor sequência')}${stat(state.history.length, 'treinos feitos')}${stat(mins, 'minutos no total')}</div></section>
      <div class="cols"><section class="card stack"><div class="row between nowrap"><button class="iconbtn" data-month="-1" aria-label="Mês anterior">${icon('left')}</button>
        <h2>${m.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2><button class="iconbtn" data-month="1" aria-label="Próximo mês">${icon('right')}</button></div>
        <div class="cal">${WEEK.map(d => `<span>${DAYS[d].slice(0, 3)}</span>`).join('')}${'<i></i>'.repeat(lead)}${Array.from({ length: count }, (_, i) => { const d = addDays(m, i), k = dateKey(d), done = days.has(k), plan = !done && k >= today && state.reminders.days[d.getDay()].on;
          return `<button data-day="${k}" class="${done ? 'done' : ''} ${plan ? 'plan' : ''} ${k === today ? 'today' : ''}" aria-pressed="${k === calDay}" aria-label="${fmt(k)}${done ? ', treino feito' : plan ? ', programado' : ''}">${i + 1}</button>`; }).join('')}</div>
        <p class="muted small">${state.reminders.days.some(d => d.on) ? 'Dias de descanso não quebram a sequência, só dias programados sem treino. Se você mudar os dias em Lembretes, a conta é refeita.' : 'A sequência conta dias seguidos. Programe seus dias em Lembretes para que os de descanso não a quebrem.'}</p></section>
      <section class="card"><h2>${calDay ? fmt(calDay) : 'Últimos treinos'}</h2>${list.length ? `<ul class="entries">${list.map(h => `<li><div class="grow"><b>${FOCI[h.focus]}</b><br><span class="muted small">${fmt(h.date)}, ${mmss(h.secs)}${h.full ? '' : ', parcial'}</span></div>
        <button class="iconbtn" data-del="${h.id}" aria-label="Excluir treino de ${fmt(h.date)}">${icon('trash')}</button></li>`).join('')}</ul>` : `<p class="muted">${calDay ? 'Nenhum treino neste dia.' : 'Seu primeiro treino concluído aparece aqui.'}</p>`}</section></div></div>`;
  },
  lembretes() {
    const r = state.reminders, perm = 'Notification' in window ? Notification.permission : 'none';
    return `<header class="head"><h1>Lembretes</h1><p class="muted">Escolha seus dias e leve os alarmes para o calendário.</p></header><div class="cols"><section class="card stack"><h2>Dias e horários</h2>
      <ul class="days">${WEEK.map(i => `<li>${toggle(`day${i}`, r.days[i].on, DAYS[i])}<input type="time" name="time${i}" value="${r.days[i].time}" aria-label="Horário de ${DAYS[i]}" ${r.days[i].on ? '' : 'disabled'}></li>`).join('')}</ul>
      <label class="row between"><b>Aviso antecipado</b><select name="lead">${[[0, 'Só na hora'], [10, '10 min antes'], [30, '30 min antes'], [60, '1 hora antes']].map(([v, l]) => `<option value="${v}" ${v === r.lead ? 'selected' : ''}>${l}</option>`).join('')}</select></label></section>
      <div class="stack"><section class="card stack"><h2>Calendário do iPhone</h2><p>O arquivo .ics cria eventos semanais com alarme. Quem avisa é o Calendário, mesmo com este app fechado.</p>
        <button class="btn primary" data-act="ics">${icon('calendar')}Exportar para o Calendário (.ics)</button>${canShare() ? `<button class="btn" data-act="ics-share">${icon('share')}Compartilhar o arquivo .ics</button>` : ''}
        <ol class="steps small"><li>Toque em Exportar e abra o arquivo baixado.</li><li>Escolha Adicionar tudo e confirme o calendário.</li><li>Se o arquivo não abrir, use Compartilhar, salve em Arquivos e toque nele por lá.</li></ol>
        <p class="muted small">Mudou os horários? Apague os eventos antigos do Calendário antes de exportar de novo, para não receber avisos repetidos.</p></section>
      <section class="card stack"><h2>Notificações no computador</h2>
        ${perm === 'none' ? '<p class="muted">Este navegador não oferece notificações aqui. Use o arquivo de calendário.</p>' : `${toggle('notify', r.notify && perm === 'granted', 'Avisar pelo navegador', 'Funciona enquanto o app estiver aberto em uma aba ou janela')}
        ${perm === 'denied' ? '<p class="note small">As notificações estão bloqueadas. Libere nas permissões do site, no navegador.</p>' : ''}${r.notify && perm === 'granted' ? '<button class="btn" data-act="test-notify">Enviar um teste</button>' : ''}`}</section></div></div>`;
  },
  ajustes() {
    const s = state.settings;
    return `<header class="head"><h1>Ajustes</h1></header><div class="cols"><div class="stack">
      <section class="card stack"><h2>Aparência</h2>${seg('theme', [['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']], s.theme)}</section>
      <section class="card stack"><h2>Som</h2>${toggle('sound', s.sound, 'Bipes do cronômetro', 'Nos 3 segundos finais e na troca de etapa')}
        ${toggle('silent', s.silent, 'Tocar com o iPhone no silencioso', 'Pode pausar a música de outros apps. Desligue para treinar ouvindo música.')}
        <button class="btn" data-act="test-sound">Testar som</button></section>
      <section class="card stack"><h2>Cuidados</h2><p class="small">Pare se sentir dor, tontura ou falta de ar fora do normal. Se você tem lesão, condição de saúde ou está grávida, fale com um profissional antes de começar.</p></section></div>
      <div class="stack"><section class="card stack"><h2>Backup</h2><p>Leve seu histórico entre o iPhone e o PC, ou guarde uma cópia segura.</p>
        <button class="btn primary" data-act="export">Exportar backup (.json)</button>${canShare() ? `<button class="btn" data-act="export-share">${icon('share')}Compartilhar backup</button>` : ''}
        <button class="btn" data-act="import">Importar backup (.json)</button>
        <p class="muted small">${state.backupAt ? `Último backup neste aparelho: ${fromKey(state.backupAt).toLocaleDateString('pt-BR')}.` : 'Você ainda não fez backup neste aparelho.'}</p></section>
      <section class="card stack"><h2>Instalar</h2>${STANDALONE ? '<p>O app já está instalado neste aparelho.</p>' : deferredInstall ? '<button class="btn primary" data-act="install">Instalar neste computador</button>' : `<ol class="steps"><li>No iPhone, abra este endereço no Safari.</li><li>Toque em Compartilhar e em Adicionar à Tela de Início.</li><li>Abra pelo ícone uma vez com internet.</li></ol>
        <p class="note small">No iPhone, o app do ícone e o Safari guardam dados separados. Treine sempre pelo ícone.</p>`}
        <p class="muted small">${offlineReady ? 'Pronto para usar sem internet.' : 'O uso sem internet ainda não está ativo. Ele exige abrir o app por um endereço https.'}</p></section>
      <section class="card stack"><h2>Privacidade</h2><p class="small">Seus dados ficam só neste aparelho. O app não tem conta, servidor, anúncios nem rastreadores.</p><button class="btn danger" data-act="wipe">Apagar todos os dados</button></section></div></div>`;
  }
};
const currentTab = () => { const h = location.hash.slice(1); return Object.hasOwn(TABS, h) ? h : 'treino'; };
let shownTab = null;
function render() {
  const tab = currentTab(), f = document.activeElement, sel = f && $('#view').contains(f) ? (f.dataset.act ? `[data-act="${f.dataset.act}"]` : f.name ? `[name="${f.name}"]${f.type === 'radio' ? ':checked' : ''}` : f.dataset.swap ? `[data-swap="${f.dataset.swap}"]` : f.dataset.month ? `[data-month="${f.dataset.month}"]` : f.dataset.day ? `[data-day="${f.dataset.day}"]` : f.dataset.filter ? `[data-filter="${f.dataset.filter}"]` : null) : null;
  if (!state.plan) { state.plan = buildPlan(state.options); save(); }
  const chipsX = $('.chips')?.scrollLeft || 0;
  $('#nav').innerHTML = `<div class="brand">Treino em Casa</div>${Object.entries(TABS).map(([k, n]) => `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ''}>${icon(k)}<span>${n}</span></a>`).join('')}`;
  $('#view').innerHTML = Views[tab]();
  document.title = `${TABS[tab]} · Treino em Casa`;
  if (tab !== shownTab) { if (shownTab) { scrollTo(0, 0); $('#view').focus({ preventScroll: true }); } shownTab = tab; }
  else { if (sel) $(sel, $('#view'))?.focus({ preventScroll: true }); if ($('.chips')) $('.chips').scrollLeft = chipsX; }
}
addEventListener('hashchange', () => { calDay = null; render(); });
addEventListener('storage', e => { if (e.key === KEY || e.key === null) { state = load(); Theme.apply(state.settings.theme); if (!Player.active) render(); } });

const Actions = {
  start: () => Player.start(state.plan),
  reroll() { state.plan = buildPlan(state.options); save(); render(); },
  ics: () => exportICS(false), 'ics-share': () => exportICS(true),
  export: () => exportBackup(false), 'export-share': () => exportBackup(true), import: () => $('#file').click(),
  'test-sound'() { if (!state.settings.sound) return toast('Ative os bipes para testar.'); Sound.unlock(); [0, .5, 1].forEach(d => Sound.beep(880, .12, d)); Sound.beep(1320, .45, 1.5); },
  async 'test-notify'() { if (!await notify('Os avisos estão funcionando.')) toast('O navegador não conseguiu mostrar a notificação.'); },
  async install() { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; render(); },
  async wipe() {
    const r = await ask({ title: 'Apagar todos os dados?', text: 'Histórico, lembretes e ajustes deste aparelho serão apagados. Sem um backup, não há como recuperar.', buttons: [['no', 'Cancelar', 'primary'], ['yes', 'Apagar tudo', 'danger']] });
    if (r === 'yes') { state = defaults(); save(); Theme.apply('auto'); render(); toast('Dados apagados.'); }
  }
};
$('#view').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.act) Actions[d.act]();
  else if (d.ex) showExercise(EX[d.ex]);
  else if (d.swap) { const [p, i] = d.swap.split(','); swap(/^\d$/.test(p) ? +p : p, +i); render(); }
  else if (d.filter) { libFilter = d.filter; render(); }
  else if (d.month) { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + +d.month, 1); calDay = null; render(); }
  else if (d.day) { calDay = calDay === d.day ? null : d.day; render(); }
  else if (d.del) {
    const r = await ask({ title: 'Excluir este treino?', text: 'Ele sai do calendário e da sua sequência.', buttons: [['no', 'Cancelar', 'primary'], ['yes', 'Excluir', 'danger']] });
    if (r === 'yes') { state.history = state.history.filter(h => h.id !== d.del); save(); render(); }
  }
});
$('#view').addEventListener('submit', e => e.preventDefault());
$('#view').addEventListener('change', async e => {
  const { name, value, checked } = e.target, o = state.options, r = state.reminders;
  if (['focus', 'min', 'level', 'low'].includes(name)) { o[name] = name === 'low' ? checked : name === 'focus' ? value : +value; state.plan = buildPlan(o); }
  else if (name === 'theme') { state.settings.theme = value; Theme.apply(value); }
  else if (name === 'sound' || name === 'silent') state.settings[name] = checked;
  else if (name.startsWith('day')) r.days[+name.slice(3)].on = checked;
  else if (name.startsWith('time')) { if (isTime(value)) r.days[+name.slice(4)].time = value; save(); return; } // não redesenha: o seletor do iPhone fecharia
  else if (name === 'lead') r.lead = +value;
  else if (name === 'notify') { r.notify = checked && await Notification.requestPermission() === 'granted'; if (checked && !r.notify) toast('O navegador não liberou as notificações.'); }
  save(); render();
});
$('#file').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) importBackup(f); });

let pendingUpdate = false;
async function promptUpdate() {
  if (Player.active) { pendingUpdate = true; return; }
  pendingUpdate = false;
  const r = await ask({
    title: 'Nova versão disponível',
    text: 'O app foi atualizado. Recarregue para usar a versão mais recente.',
    buttons: [['reload', 'Atualizar agora', 'primary'], ['later', 'Depois', '']]
  });
  if (r === 'reload') location.reload();
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (currentTab() === 'ajustes') render(); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const hadController = !!navigator.serviceWorker.controller;
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || refreshing) return;
    refreshing = true;
    promptUpdate();
  });
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.update().catch(() => {});
    return navigator.serviceWorker.ready;
  }).then(() => {
    offlineReady = true;
    if (currentTab() === 'ajustes' && !Player.active) render();
  }).catch(() => {});
}
navigator.storage?.persist?.().catch(() => {});
render(); checkReminder();
