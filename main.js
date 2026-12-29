{
// ===== ここを かえると あそびかたが かわる =====
const CHOICES = 4;          // 道具を いくつの 中から えらぶか
const RUB = 900;            // こする・まわす 作業の 長さ（小さいほど すぐ おわる）
const HOLD = 1.1;           // 押しっぱなしの 作業は 何秒か
const END_WAIT = .55;       // 1つ できてから つぎの 作業まで 何秒か
const TOILET_WRONG = .5;    // 道具を まちがえたとき、大工さんが トイレに 行く わりあい（0〜1）
const TOILET_WORK = .12;    // 作業の とちゅうで、とつぜん トイレに 行く わりあい（0〜1）
const TOILET_SEC = [.8, .7, 1.3];   // 行くまで、いない時間、帰ってくるまで（秒）
const HINT = 2;             // 何回 まちがえたら 正しい 道具が ゆれるか

const $ = id => document.getElementById(id), cv = $('cv'), main = cv.getContext('2d'), stage = $('stage'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
g = main;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ================= 記録（この ブラウザの 中だけ） =================
const KEY = 'iori-tsukurou-terrarium';
let save = { items: [], seen: {}, made: {}, night: false, wrong: 0 };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.items)) save = { ...save, ...s, items: s.items.filter(i => ITEMS[i.k]) }; } catch (e) {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

// ================= 音 =================
let ac, out, noise, mute = false;
function audioOn() {
  try {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   // マナーモードでも鳴るように
    out = ac.createGain(); out.gain.value = .7; out.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { ac = null; }
}
function tone(type, f0, f1, len, vol, wait = 0) { if (!ac || mute) return; const t = ac.currentTime + wait, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v); v.connect(out); o.start(t); o.stop(t + len); }
function hiss(type, f0, f1, len, vol, wait = 0, q = 1) { if (!ac || mute) return; const t = ac.currentTime + wait, s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f); f.connect(v); v.connect(out); s.start(t, Math.random() * .4, len); }
let sawDir = 0;
const SND = {   // 名前: [つぎに 鳴らすまでの 時間, 鳴らしかた]
  gear: [.07, () => tone('square', 900, 500, .03, .12)], saw: [.13, () => { sawDir ^= 1; hiss('bandpass', sawDir ? 900 : 1500, sawDir ? 1600 : 800, .13, .55, 0, 2); }],
  knock: [0, () => { tone('triangle', 420, 140, .1, .7); hiss('bandpass', 1800, 700, .05, .5); }], clang: [0, () => { for (const [f, v] of [[1180, .3], [1770, .2], [2930, .14]]) tone('sine', f, f * .99, .5, v); hiss('highpass', 3000, 3000, .04, .4); }],
  creak: [.16, () => tone('sawtooth', 180, 320, .14, .14)], shave: [.15, () => hiss('highpass', 2500, 5500, .15, .3)], motor: [.09, () => { tone('sawtooth', 210, 225, .11, .12); hiss('bandpass', 3000, 3200, .1, .14); }],
  zap: [.06, () => { hiss('highpass', 2000, 6000, .06, .45); tone('square', 110, 90, .06, .13); }], glass: [.12, () => tone('sine', 2600, 3300, .09, .16)], puff: [.16, () => hiss('lowpass', 500, 1100, .2, .5)],
  pop: [0, () => tone('sine', 420, 980, .1, .5)], dig: [0, () => hiss('lowpass', 1600, 400, .16, .9)], roll: [.13, () => tone('triangle', 130, 95, .12, .4)], tick: [.28, () => tone('sine', 1300, 1300, .04, .25)], spray: [0, () => hiss('highpass', 4200, 6500, .2, .5)],
  ok: [0, () => { tone('sine', 880, 890, .12, .35); tone('sine', 1320, 1330, .25, .35, .09); }], boing: [0, () => { tone('sine', 160, 520, .16, .5); tone('sine', 480, 190, .2, .35, .15); }], fan: [0, () => [523, 659, 784, 1047, 1319].forEach((f, i) => { tone('triangle', f, f, .35, .4, i * .1); tone('sine', f * 1.5, f * 1.5, .3, .13, i * .1); })],
  run: [.1, () => tone('triangle', 260, 170, .06, .4)], flush: [0, () => { hiss('lowpass', 2400, 250, .75, .8); tone('sine', 300, 90, .7, .15); }], paper: [0, () => hiss('highpass', 1800, 4200, .3, .4)], rin: [0, () => { tone('sine', 2637, 2630, 1.3, .35); tone('sine', 3951, 3945, .8, .16); tone('sine', 2637, 2630, 1, .2, .28); }],
  kakon: [0, () => { tone('triangle', 520, 330, .12, .9); tone('sine', 780, 640, .2, .4); hiss('lowpass', 900, 500, .4, .2, .1); }], set: [0, () => { tone('triangle', 240, 120, .1, .6); tone('sine', 880, 900, .15, .2, .06); }],
};
const last = {}; function snd(n) { const s = SND[n]; if (!s) return; const now = performance.now() / 1000; if (now - (last[n] || 0) < s[0]) return; last[n] = now; s[1](); }

// ================= 画面の 大きさ =================
let W = 1, H = 1, dpr = 1, S = 1, oy = 0, J = 1, jx = 0, jy = 0, man0 = [0, 0, 1];
function size() {
  W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
  S = Math.max(H / 1000, Math.min(W / ROOM, H / 850)); oy = H - 1000 * S; cam = lim(cam, ...camEnd());
  const wide = W > H * 1.05, foot = wide ? Math.min(150, H * .3) : 236, top = wide ? 62 : 186, h = H - foot - top; J = Math.min(W / 350, h / 345, 2.1); jx = W / 2; jy = top + h * .5 + 40 * J;
  const ms = wide ? Math.min(1.5, H / 560) : .62; man0 = wide ? [Math.max(70, W / 2 - 240 * J), H - foot - 10, ms] : [48, 184, ms];
  stage.classList.toggle('wide', wide);
}
const camEnd = () => { const v = W / S; return v >= ROOM ? [(ROOM - v) / 2, (ROOM - v) / 2] : [0, ROOM - v]; };
const floorMax = () => 1000 - 118 / S;

// 絵を 切りぬいて ボタン用の 画像に する
function picture(draw, k = 1, dark = false) {
  const n = 440, c = document.createElement('canvas'); c.width = c.height = n; const old = g; g = c.getContext('2d', { willReadFrequently: true }); g.lineWidth = 5; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; at(n / 2, n * .72, draw, 0, 1.25 * k); 
  if (dark) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#b8a888'; g.fillRect(0, 0, n, n); }
  const d = g.getImageData(0, 0, n, n).data; g = old; let x0 = n, y0 = n, x1 = 0, y1 = 0; for (let y = 0; y < n; y += 2) for (let x = 0; x < n; x += 2) if (d[(y * n + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.max(0, x0 - 3); y0 = Math.max(0, y0 - 3); const w = x1 - x0 + 5, h = y1 - y0 + 5, o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, w, h); return o.toDataURL();
}
const pics = {}, toolPic = (k, dark) => pics[k + dark] ||= picture(() => TOOLS[k].draw(), 1, dark), itemPic = k => pics['i' + k] ||= picture(() => ITEMS[k].draw(1.2, 0, 0));

// ================= あそびの ながれ =================
let scene = 'title', time = 0, cam = 440, camGo = null, camV = 0, job = null, bits = [], words = [], sayT = 0, prize = null, wc = null;   // wc = トイレ中
const man = { x: 700, to: 700, y: 800, wait: 1, face: 1, paper: 0, yank: 0, joy: 0 };
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
function show(name) { scene = name; stage.dataset.scene = name; for (const id of ['title', 'room', 'job', 'done', 'odai', 'zukan']) $(id).hidden = id !== name; if (name === 'title' || name === 'odai' || name === 'zukan') return; snap(); }
const snap = () => { if (scene === 'room') $('night').textContent = save.night ? '昼にする' : '夜にする'; };
function talk(text) { $('ask').textContent = text; $('ask').classList.remove('pop'); void $('ask').offsetWidth; $('ask').classList.add('pop'); }
function toast(text, sec = 2) { $('toast').textContent = text; $('toast').hidden = false; sayT = sec; }
function burst(x, y, c, n = 6, v = 170) { for (let i = 0; i < n && bits.length < 160; i++) { const a = rnd(0, TAU); bits.push({ x, y, vx: cos(a) * rnd(.3, 1) * v, vy: sin(a) * rnd(.3, 1) * v - v * .5, c: Array.isArray(c) ? pick(c) : c, a: 0, r: rnd(3, 7), s: rnd(0, 6) }); } }
const PARTY = ['#cf4a34', '#f0b429', '#7da044', '#2f7f93', '#f6eedb'];

// ---- 作る ----
function nextItem() { const left = Object.keys(ITEMS).filter(k => !save.made[k]); return left.includes('terra') ? 'terra' : left[0] || pick(Object.keys(ITEMS)); }
function begin(k) { audioOn(); job = { k, v: (save.made[k] || 0) % 3, i: -1, phase: 'pick', p: 0, q: 0 }; show('job'); $('pips').innerHTML = ITEMS[k].steps.map(() => '<i></i>').join(''); $('what').textContent = ITEMS[k].name; nextStep(); }
function nextStep() {
  job.i++; const it = ITEMS[job.k]; [...$('pips').children].forEach((e, i) => e.className = i < job.i ? 'on' : i === job.i ? 'now' : '');
  if (job.i >= it.steps.length) return finish();
  const id = it.steps[job.i], T = TOOLS[id]; Object.assign(job, { id, T, phase: 'pick', p: 0, q: 0, miss: 0, amt: 0, touch: false, ptr: null, hit: 0, surprise: Math.random() < TOILET_WORK ? rnd(.3, .7) : 0 });
  // ほかの 答えに なる 道具は 出さない。おたがいに にた 道具も さける
  const others = shuffle(Object.keys(TOOLS)).filter(k => k !== id && !(T.like || []).includes(k) && !(TOOLS[k].like || []).includes(id));
  let list = others.slice(0, CHOICES - 1); if (['plus', 'robert', 'hex'].includes(id)) list = [...['plus', 'robert', 'hex'].filter(k => k !== id), ...others.filter(k => !['plus', 'robert', 'hex'].includes(k))].slice(0, CHOICES - 1);   // ネジは 形を 見て えらぶ
  $('tray').innerHTML = ''; $('tray').hidden = false; $('verb').hidden = true;
  for (const k of shuffle([id, ...list])) { const b = el('button', 'tool', `<img alt="" src="${toolPic(k, false)}"><span><b>${TOOLS[k].name}</b><small>${TOOLS[k].from}</small></span>`); b.type = 'button'; b.dataset.k = k; b.onclick = () => choose(k, b); $('tray').append(b); }
  talk(T.ask);
}
function choose(k, b) {
  if (!job || job.phase !== 'pick' || wc) return; audioOn();
  if (k === job.id) { snd('ok'); if (!save.seen[k]) save.seen[k] = 1; keep(); job.phase = 'act'; $('tray').hidden = true; $('verb').hidden = false; $('verbText').textContent = job.T.verb; talk(`${job.T.name}だ！`); return; }
  // ちがう 道具
  snd('boing'); b.disabled = true; b.classList.add('no'); job.miss++; if (job.miss >= HINT) $('tray').querySelector(`[data-k="${job.id}"]`).classList.add('hint');
  if (!save.wrong++ || Math.random() < TOILET_WRONG) toilet(job.T.ask); else { talk(`それは「${TOOLS[k].use}」道具だよ！`); man.joy = -.6; } keep();
}
// ---- 大工さん、トイレに 行く。作業は そのまんま ----
function toilet(back) { wc = { t: 0, step: 0, back }; man.paper = 0; talk('あっ、トイレ行ってくる！'); $('tray').classList.add('wait'); }
function wcStep(dt) {
  wc.t += dt * (wc.fast ? 2.6 : 1); const [a, b, c] = TOILET_SEC; if (wc.step === 0 && wc.t > .35) snd('run');
  if (wc.step === 0 && wc.t > a) { wc.step = 1; talk('…………'); }
  if (wc.step === 1 && wc.t > a + b * .3 && !wc.f) { wc.f = 1; snd('flush'); talk('ジャーーッ'); }
  if (wc.step === 1 && wc.t > a + b) { wc.step = 2; man.paper = 1; talk('ただいま〜！'); }
  if (wc.step === 2) snd('run');
  if (wc.t > a + b + c) { const back = wc.back; wc = null; man.paper = 1; $('tray').classList.remove('wait'); talk('スッキリ！'); toast('おしりに紙が！ タッチで取って！', 2.6); setTimeout(() => { if (job && !wc && job.phase !== 'end' && scene === 'job') talk(back); }, 900); }
}
function yank(x, y) { man.paper = 0; man.joy = 1; snd('paper'); burst(x, y, '#fff', 16, 230); if (scene === 'job') { const b = job.phase === 'act' ? job.T.verb : job.T.ask; talk('わっ、はずかしい！'); setTimeout(() => { if (scene === 'job' && job.phase !== 'end' && !wc) talk(b); }, 900); } else words.push({ x, y: y - 50, s: 'わっ、はずかしい！', a: 0 }); $('toast').hidden = true; }
const where = p => { const v = job.T.tip(p, time); return v; };
const spot = () => { let [x, y, r] = where(job.p); if (job.T.area && job.touch) { const [a, b, c, d] = job.T.area; x = lim((job.ptr[0] - jx) / J, a, c); y = lim((job.ptr[1] - jy) / J, b, d); } else if (job.T.area && job.phase === 'act') { const [a, b, c, d] = job.T.area; x = mix(a, c, .5 + sin(time * 4) * .5); y = mix(b, d, .5 + sin(time * 4) * .5); } return [x, y, r]; };
function work(n) {                                     // 作業が n だけ すすむ
  if (!job || job.phase !== 'act' || wc) return; const T = job.T; job.p = Math.min(1, job.p + n); snd(T.snd);
  const [x, y] = spot(); if (Math.random() < .5 || T.act === 'tap') burst(jx + x * J, jy + y * J, T.dust, T.act === 'tap' ? 7 : 2, 150 * J);
  if (job.surprise && job.p >= job.surprise && job.p < 1) { job.surprise = 0; job.touch = false; toilet(T.verb); return; }
  if (job.p >= .999) { job.p = 1; job.phase = 'end'; job.q = 0; job.touch = false; snd('ok'); talk(pick(['できた！', 'バッチリ！', 'いいね！', 'うまい！'])); burst(jx, jy, ['#fff', GOLD, T.dust], 14, 260); $('verb').hidden = true; man.joy = .8; }
}
function finish() { prize = { k: job.k, v: job.v, t: 0 }; save.made[job.k] = (save.made[job.k] || 0) + 1; keep(); job = null; show('done'); $('doneName').textContent = ITEMS[prize.k].name; snd('fan'); for (let i = 0; i < 40; i++) bits.push({ x: rnd(0, W), y: rnd(-H * .3, 0), vx: rnd(-30, 30), vy: rnd(60, 200), c: pick(PARTY), a: -1.2, r: rnd(4, 8), s: rnd(0, 6) }); }
// ---- かざる ----
const SPOTS = [[675, 600], [200, 662], [1000, 268], [1230, 400], [1000, 575], [1235, 575], [430, 745], [900, 745], [565, 600], [790, 600], [640, 790], [1120, 780], [190, 810], [820, 830], [90, 740], [1290, 740], [330, 820], [1010, 830], [1270, 850], [480, 850]];
function place() {
  const near = ([x, y]) => save.items.some(i => Math.abs(i.x - x) < 105 && Math.abs(i.y - y) < 60), [x, y] = SPOTS.find(s => !near(s)) || [rnd(150, ROOM - 150), rnd(720, floorMax())];
  const it = { k: prize.k, v: prize.v, x, y: Math.min(y, Math.max(670, floorMax())) }; save.items.push(it); keep(); prize = null; show('room'); camGo = x - W / S / 2; it.hop = 1; man.to = lim(x + 150, 80, ROOM - 80); man.joy = 1; snd('set'); toast('指で動かして、好きなところにかざってね', 2.6);
}
const scaleAt = i => { const s = SURF.find(s => s[2] === i.y && i.x >= s[0] && i.x <= s[1]); return s ? s[3] : mix(.95, 1.35, lim((i.y - 670) / 330)); };
function settle(i) {                                   // いちばん 近い 台か 床に おく
  i.x = lim(i.x, 60, ROOM - 60); const m = floorMax();
  if (i.y > 690) { i.y = lim(i.y, 715, Math.max(720, m)); return; }
  const s = SURF.filter(s => i.x > s[0] - 40 && i.x < s[1] + 40).sort((a, b) => Math.abs(a[2] - i.y) - Math.abs(b[2] - i.y))[0]; if (s && Math.abs(s[2] - i.y) < 190) { i.x = lim(i.x, s[0], s[1]); i.y = s[2]; } else i.y = 725;
}

// ================= うごき =================
function step(dt) {
  time += dt; if (sayT > 0 && (sayT -= dt) <= 0) $('toast').hidden = true; man.joy += (0 - man.joy) * Math.min(1, dt * 2.2);
  for (const b of bits) { b.a += dt * 1.4; b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter(b => b.a < 1); for (const w of words) w.a += dt * .8; words = words.filter(w => w.a < 1);
  if (scene === 'job') {
    if (wc) wcStep(dt); job.hit = Math.max(0, job.hit - dt * 7);
    if (job.phase === 'act' && job.T.act === 'hold' && job.touch && !wc) work(dt / HOLD);
    if (job && job.phase === 'end') { job.q += dt / END_WAIT; if (job.q >= 1) nextStep(); }
  } else if (scene === 'done') prize.t += dt;
  else {
    if (camGo !== null) { camGo = lim(camGo, ...camEnd()); cam += (camGo - cam) * Math.min(1, dt * 6); if (Math.abs(camGo - cam) < 1) camGo = null; } else if (!drag) { cam = lim(cam + camV * dt, ...camEnd()); camV *= Math.pow(.04, dt); }
    if (scene === 'title' && !calm) cam = lim(675 - W / S / 2 + sin(time * .3) * 60, ...camEnd());
    if (drag?.it && drag.moved) { const e = 46; if (drag.sx < e) cam -= 520 * dt; if (drag.sx > W - e) cam += 520 * dt; cam = lim(cam, ...camEnd()); drag.it.x = cam + drag.sx / S; drag.it.y = (drag.sy - oy) / S + 50; }
    const d = man.to - man.x; if (Math.abs(d) > 5) { man.face = Math.sign(d); man.x += man.face * Math.min(Math.abs(d), 190 * dt); man.go = 1; } else { man.go = 0; if ((man.wait -= dt) < 0) { man.wait = rnd(2, 5); man.to = lim(man.x + rnd(-330, 330), 90, ROOM - 90); } }
    for (const i of save.items) { i.hit = Math.max(0, (i.hit || 0) - dt * .9); i.hop = Math.max(0, (i.hop || 0) - dt * 2.4); }
  }
}

// ================= えがく =================
const DEMO = [['aqua', 675, 600], ['terra', 560, 735], ['kingyo', 800, 600], ['andon', 200, 662], ['kurage', 1230, 400], ['koke', 1000, 268], ['bear', 1000, 575], ['dino', 960, 745]].map(([k, x, y]) => ({ k, x, y, v: 0 }));   // さいしょの 画面に ならべる もの
const shadow = (w, a = .2) => oval(0, 0, w, w * .16, `rgba(40,25,15,${a})`, 0);
function drawRoom() {
  const items = scene === 'title' && !save.items.length ? DEMO : save.items;
  g.save(); g.translate(-cam * S, oy); g.scale(S, S); const wall = -900; room(time, save.night, scene === 'title');
  if (save.night) { g.fillStyle = 'rgba(18,24,62,.6)'; g.fillRect(-900, wall, 3200, 2800); g.save(); g.globalCompositeOperation = 'lighter'; for (const i of items) { const I = ITEMS[i.k], s = scaleAt(i), r = (I.lamp ? 330 : 190) * s, y = i.y - 70 * s, q = g.createRadialGradient(i.x, y, 10, i.x, y, r); q.addColorStop(0, I.glow + (I.lamp ? '88' : '3c')); q.addColorStop(1, I.glow + '00'); g.fillStyle = q; g.fillRect(i.x - r, y - r, r * 2, r * 2); } g.restore(); }
  const held = drag?.it && drag.moved ? drag.it : null, one = i => at(i.x, i.y, () => { if (i !== held) shadow((ITEMS[i.k].w || 140) * .48); const h = sin((i.hop || 0) * Math.PI); at(0, -h * 34, () => ITEMS[i.k].draw(time, i.v, calm ? 0 : i.hit || 0), i === held ? sin(time * 9) * .05 : 0, i === held ? 1.1 : 1); }, 0, scaleAt(i));
  const m = Math.min(man.y, floorMax() - 5), all = items.filter(i => i !== held).map(i => [i.y, () => one(i)]); const mx = scene === 'title' ? cam + W / S * (W > H ? .57 : .7) : man.x; all.push([m, () => at(mx, m, () => { shadow(44); daiku(time, { walk: scene === 'title' ? 0 : man.go, up: scene === 'title' ? .5 + sin(time * 5) * .25 : Math.max(0, man.joy), paper: man.paper, mouth: man.joy > .3, blink: time % 3.4 < .13 }); }, 0, (scene === 'title' ? 1 : man.face) * 1.12, 1.12)]);
  all.sort((a, b) => a[0] - b[0]).forEach(a => a[1]()); if (held) one(held); g.restore();
}
function drawJob() {
  // 作業場
  g.fillStyle = '#e9d6ac'; g.fillRect(0, 0, W, H); const fy = jy + 120 * J; g.fillStyle = '#dcc48f'; for (let x = 0; x < W; x += 86) g.fillRect(x, 0, 3, fy); g.fillStyle = '#7f8f5e'; g.fillRect(0, fy, W, H); g.fillStyle = '#6b7b4c'; g.fillRect(0, fy, W, 7);
  oval(jx, jy - 20 * J, 178 * J, 158 * J, '#f5e8c8', 0);
  const T = job.T, it = ITEMS[job.k];
  at(jx, jy, () => {
    T.job(job.p, time, job.phase === 'end' ? lim(job.q * 1.6) : 0);
    if (job.phase !== 'act') return; const [x, y, r] = spot(), a = T.act, busy = job.touch && !wc;
    let up = 0; if (a === 'tap') up = busy || job.hit > 0 ? 1 - job.hit : .5 + sin(time * 6) * .5; const shake = busy && (a === 'hold' || T.snd === 'motor') ? sin(time * 90) * 2.5 : 0;
    at(x + shake + (a === 'tap' ? up * 12 : 0), y - (a === 'tap' ? up * 38 : 0), () => T.draw(job.id === 'level' ? job.p : time), r + (a === 'tap' ? up * .3 : 0), 1.12);
    if (job.id === 'spray' && job.hit > .3) for (let i = 0; i < 9; i++) oval(30 - i * 14, 6 + (i * 37 % 40) - 14, 4, 4, '#bfe8f4', 0);
  }, 0, J);
  // できあがりの 絵。下から だんだん 色が つく
  const wide = W > H * 1.05, ix = wide ? Math.min(W - 90, W / 2 + 250 * J) : W - 50, iy = wide ? man0[1] - 4 : 182, is = wide ? Math.min(1, H / 760) : .5, k = lim((job.i + (job.phase === 'end' ? 1 : job.p)) / it.steps.length);
  at(ix, iy, () => { g.globalAlpha = .22; it.draw(1.2, job.v, 0); g.globalAlpha = 1; g.beginPath(); g.rect(-110, -182 * k, 220, 182 * k + 6); g.clip(); it.draw(time, job.v, 0); }, 0, is);
  // 大工さん
  let [mx, my, ms] = man0, face = man.paper ? -1 : 1, pose = { up: man.joy, paper: man.paper, mouth: man.joy > .3, blink: time % 3.4 < .13 };
  if (wc) { const [a, b, c] = TOILET_SEC, far = W + 130; if (wc.step === 0) { const q = lim((wc.t - .3) / (a - .3)); mx = mix(mx, far, q * q); pose = { walk: wc.t > .3, need: 1 }; } else if (wc.step === 1) mx = -999; else { const q = lim((wc.t - a - b) / c), big = 1 + sin(q * Math.PI) * (wide ? .35 : 1.1); mx = mix(far, mx, q); my += sin(q * Math.PI) * (wide ? 30 : H * .3); ms *= big; face = -1; pose = { walk: 1, paper: 1, mouth: 1 }; } }
  at(mx, my, () => { shadow(40); daiku(time, pose); }, 0, ms * face, ms); manAt = [mx, my, ms];
}
let manAt = [0, 0, 1];
function drawDone() {
  g.fillStyle = '#2f5c56'; g.fillRect(0, 0, W, H); const y = H * (W > H ? .66 : .56), s = Math.min(W / 230, H / 360), k = ease(prize.t * 3); g.fillStyle = '#3d7068'; for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + time * .12, r = W + H; g.beginPath(); g.moveTo(W / 2, y - 70 * s); g.lineTo(W / 2 + cos(a) * r, y + sin(a) * r); g.lineTo(W / 2 + cos(a + .22) * r, y + sin(a + .22) * r); g.fill(); }
  oval(W / 2, y + 4, 105 * s, 20 * s, '#8a5636'); at(W / 2, y, () => ITEMS[prize.k].draw(time, prize.v, 0), 0, s * k * (1 + sin(lim(prize.t * 2) * Math.PI) * .12));
  const ms = Math.min(1.1, H / 760); at(man.paper ? W * .4 : Math.min(W * .2, W / 2 - 60), H * (W > H ? .86 : .8), () => { shadow(40); daiku(time, { up: 1, mouth: 1, paper: man.paper }); }, 0, ms);
}
function draw() {
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineWidth = 5; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
  if (scene === 'job') drawJob(); else if (scene === 'done') drawDone(); else drawRoom();
  for (const b of bits) if (b.a > -9) { g.save(); g.globalAlpha = 1 - Math.max(0, b.a); g.translate(b.x, b.y); g.rotate(b.s + b.a * 5); g.fillStyle = b.c; g.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); g.restore(); }
  g.save(); g.font = '20px "Mochiy Pop One",sans-serif'; g.textAlign = 'center'; g.lineWidth = 7; for (const w of words) { g.globalAlpha = lim((1 - w.a) * 3); const x = lim(w.x, 90, W - 90), y = w.y - ease(w.a * 2) * 26; g.strokeStyle = INK; g.strokeText(w.s, x, y); g.fillStyle = '#fffaf0'; g.fillText(w.s, x, y); } g.restore();
}

// ================= ゆび =================
let drag = null, ptrs = null;
const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const onMan = (x, y, mx, my, s) => Math.abs(x - mx) < 78 * s && y > my - 190 * s && y < my + 18;
cv.addEventListener('pointerdown', e => {
  if (ptrs !== null) return; ptrs = e.pointerId; audioOn(); const [x, y] = pos(e); try { cv.setPointerCapture(ptrs); } catch (err) {}
  if (scene === 'job') {
    if (wc) { wc.fast = true; return; }                                                         // トイレ中に さわると、いそいで 帰ってくる
    if (man.paper && onMan(x, y, ...manAt)) return yank(manAt[0] - 40 * manAt[2], manAt[1] - 40 * manAt[2]);
    if (job.phase !== 'act') return; job.touch = true; job.ptr = [x, y]; if (job.T.act === 'tap') { job.hit = 1; work(1 / job.T.n + .001); }
  } else if (scene === 'room') {
    camGo = null; camV = 0; const u = cam + x / S, v = (y - oy) / S, it = [...save.items].sort((a, b) => b.y - a.y).find(i => { const s = scaleAt(i); return Math.abs(u - i.x) < (ITEMS[i.k].w || 140) * .5 * s && v < i.y + 12 && v > i.y - 165 * s; });
    const my = Math.min(man.y, floorMax() - 5), m = onMan(u, v, man.x, my, 1.12) && (!it || it.y <= my); drag = { it: m ? null : it, man: m, sx: x, sy: y, x0: x, y0: y, cam0: cam, moved: false, lx: x, lt: performance.now() };
  }
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId !== ptrs) return; const [x, y] = pos(e);
  if (scene === 'job' && job?.touch) { const d = Math.hypot(x - job.ptr[0], y - job.ptr[1]); job.ptr = [x, y]; if (job.T.act === 'rub' || job.T.act === 'turn') work(Math.min(d, 90 * J) / J / RUB); }
  else if (scene === 'room' && drag) {
    drag.sx = x; drag.sy = y; if (!drag.moved && Math.hypot(x - drag.x0, y - drag.y0) > 9) { drag.moved = true; if (drag.it) { $('bin').hidden = false; snd('pop'); } }
    if (drag.moved && !drag.it) { cam = lim(drag.cam0 - (x - drag.x0) / S, ...camEnd()); const n = performance.now(); if (n - drag.lt > 8) { camV = lim(-(x - drag.lx) / S / ((n - drag.lt) / 1000), -2600, 2600); drag.lx = x; drag.lt = n; } }
    if (drag.it) $('bin').classList.toggle('on', inBin(x, y));
  }
});
const inBin = (x, y) => { const r = $('bin').getBoundingClientRect(), c = cv.getBoundingClientRect(); return !$('bin').hidden && x + c.left > r.left - 10 && x + c.left < r.right + 10 && y + c.top < r.bottom + 10; };
const lift = e => {
  if (e.pointerId !== ptrs) return; ptrs = null; if (job) job.touch = false; if (!drag) return; const d = drag;
  if (d.it && d.moved) { if (e.type === 'pointerup' && inBin(d.sx, d.sy)) { save.items = save.items.filter(i => i !== d.it); snd('paper'); toast('しまったよ。また作れるよ', 1.6); } else { settle(d.it); snd('set'); } keep(); }
  else if (d.it) { d.it.hit = 1; const I = ITEMS[d.it.k]; snd(I.snd || 'pop'); words.push({ x: d.sx, y: d.sy - 40, s: I.word, a: 0 }); }
  else if (d.man && !d.moved) { if (man.paper) yank(d.sx, d.sy); else { man.joy = 1; man.wait = 1.5; man.to = man.x; snd('pop'); words.push({ x: d.sx, y: d.sy - 60, s: pick(['いい部屋だなぁ', '次はなに作る？', 'まかせとけ！', '道具って楽しい！']), a: 0 }); } }
  if (!d.moved || d.it || performance.now() - d.lt > 80) camV = 0; drag = null; $('bin').hidden = true; $('bin').classList.remove('on');
};
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);

// ================= ボタン =================
$('go').onclick = () => { audioOn(); snd('ok'); if (save.items.length) { show('room'); } else begin(nextItem()); };
$('make').onclick = () => begin(nextItem());
$('quit').onclick = () => { wc = null; $('tray').classList.remove('wait'); job = null; show('room'); };
$('put').onclick = place;
$('night').onclick = () => { save.night = !save.night; keep(); snap(); snd('ok'); };
$('mute').onclick = () => { mute = !mute; $('mute').setAttribute('aria-pressed', mute); if (out) out.gain.value = mute ? 0 : .7; };
$('toOdai').onclick = () => { show('odai'); $('odaiBox').innerHTML = ''; for (const [k, I] of Object.entries(ITEMS)) { const b = el('button', 'card', `<img alt="" src="${itemPic(k)}"><b>${I.name}</b><small>${save.made[k] ? `${save.made[k]}回作った` : 'まだ作ってない'}</small>`); b.type = 'button'; b.onclick = () => begin(k); $('odaiBox').append(b); } };
$('toZukan').onclick = () => { show('zukan'); const all = Object.entries(TOOLS); $('zukanN').textContent = `${all.filter(([k]) => save.seen[k]).length} / ${all.length}`; $('zukanBox').innerHTML = all.map(([k, T]) => save.seen[k] ? `<div class="card"><img alt="" src="${toolPic(k, false)}"><b>${T.name}</b><i>${T.from}</i><small>${T.use}</small></div>` : `<div class="card yet"><img alt="" src="${toolPic(k, true)}"><b>？？？</b><i>${T.from}</i><small>使うとわかるよ</small></div>`).join(''); };
document.querySelectorAll('.back').forEach(b => b.onclick = () => show('room'));
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

new ResizeObserver(() => { size(); draw(); }).observe(stage); size(); show('title');
let prev = 0; const loop = n => { const dt = Math.min(.05, (n - prev) / 1000 || 0); prev = n; if (scene !== 'odai' && scene !== 'zukan') { step(dt); draw(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
