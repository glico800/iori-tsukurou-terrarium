// 「好きに作る」の 絵：入れもの、かざり、できた ものの かきかた

// ---- 入れもの ---- 名前 / 種類（できた ときの 名前に つかう） / water 水が 入る / open ガラスなし
const POTS = {
  dome: { name: 'ドーム', kind: 'テラリウム' }, jar: { name: 'びん', kind: 'テラリウム' }, cube: { name: '四角', kind: 'テラリウム' }, ball: { name: '丸', kind: 'テラリウム' }, hexa: { name: '六角', kind: 'テラリウム' },
  suisou: { name: '水そう', kind: 'アクアリウム', water: 1 }, dai: { name: 'ガラスなし', kind: 'かざり', open: 1 },
};
POT.suisou = ['M-74-10L-74-128L74-128L74-10Z', () => { box(-79, -16, 158, 16, 5, WOOD); box(-79, -138, 158, 12, 5, INK); }];
POT.dai = ['M-80-8L-80-160L80-160L80-8Z', () => { box(-82, -14, 164, 14, 6, WOOD2); }];

// ---- 色 ----
const IRO = ['#cf4a34', '#f0953a', '#f5cf45', '#7da044', '#2f93a8', '#2f4f8a', '#8a5aa0', '#f3a5b5', '#fffaf0', '#3f3a3c'];

/* かざり。下の まん中が 0,0、高さは だいたい 45。draw(c, t) の c は 色。
   c0 = さいしょの 色（ある ものは、色を かえられる） / up = 土から どのくらい うかせて おくか */
const THINGS = {
  kusa: { name: '草', c0: '#7da044', draw(c, t) { grass(0, 0, 40, c, t); } },
  shida: { name: 'シダ', c0: '#9cc257', draw(c, t) { fern(0, 0, .85, c, t); } },
  koke: { name: 'コケ', c0: '#7da044', draw(c) { mossy(0, 0, 20, c); } },
  ishi: { name: '石', c0: '#9aa09a', draw(c) { rock(0, 0, 20, c); } },
  hana: { name: '花', c0: '#f3a5b5', draw(c, t) { at(0, 0, () => { wire(INK, 8, [0, 0], [0, -26]); wire(MOSS2, 4, [0, 0], [0, -26]); g.lineWidth = 3; oval(8, -10, 8, 4, MOSS, 1, -.5); for (let i = 0; i < 6; i++) oval(cos(i * TAU / 6) * 9, -34 + sin(i * TAU / 6) * 9, 7, 7, c); oval(0, -34, 6, 6, '#f5cf45'); }, sin(t * 1.5) * .06); } },
  kinoko: { name: 'きのこ', c0: '#cf4a34', draw(c) { kinoko(0, 0, .95, c); } },
  saboten: { name: 'サボテン', c0: '#cf4a34', draw(c) { saboten(0, 0, .85, c); } },
  yashi: { name: 'ヤシの木', c0: '#6fa84e', draw(c, t) { path('M-5 2Q-8-26 2-46L10-45Q3-24 6 2Z', WOOD); g.lineWidth = 3; for (const a of [-2.7, -2, -1.1, -.3, .35]) at(6, -46, () => path('M0 0Q14-10 27 4Q14 0 0 0Z', c), a + sin(t) * .05); } },
  ki: { name: '桜の木', c0: '#f2a9b8', draw(c) { wire(INK, 12, [0, 0], [-3, -20], [5, -34]); wire(WOOD2, 6, [0, 0], [-3, -20], [5, -34]); for (const [x, y, r] of [[-13, -34, 14], [16, -38, 14], [2, -50, 15]]) oval(x, y, r, r * .85, c); } },
  kaeru: { name: 'カエル', c0: '#8fb84c', draw(c) { g.lineWidth = 4; oval(-13, -6, 8, 6, c); oval(13, -6, 8, 6, c); oval(0, -14, 17, 14, c); oval(-8, -28, 7, 7, '#fff'); oval(8, -28, 7, 7, '#fff'); oval(-8, -28, 3, 3, INK, 0); oval(8, -28, 3, 3, INK, 0); g.beginPath(); g.arc(0, -16, 7, .3, 2.8); g.stroke(); } },
  penguin: { name: 'ペンギン', c0: '#3a4656', draw(c, t) { at(0, 0, () => { g.lineWidth = 4; oval(0, -22, 17, 21, c); oval(2, -18, 11, 15, '#fff', 0); oval(-3, -30, 2.4, 3, INK, 0); oval(7, -30, 2.4, 3, INK, 0); poly('#f0a02e', 0, [-2, -26], [9, -26], [4, -20]); box(-13, -3, 12, 6, 3, '#f0a02e', 0); box(3, -3, 12, 6, 3, '#f0a02e', 0); }, sin(t * 3) * .08); } },
  kyoryu: { name: '恐竜', c0: '#6fa8a0', draw(c, t) { g.lineWidth = 4; const q = sin(t) * 2; path('M-15-11Q-30-9-38-20Q-34-1-14 0Z', c); box(-15, -8, 9, 10, 3, c); box(6, -8, 9, 10, 3, c); path(`M10-18Q16-36 ${14 + q}-52L${26 + q}-52Q28-28 18-8Z`, c); oval(0, -14, 20, 13, c); oval(24 + q, -54, 11, 8, c); oval(27 + q, -56, 2.2, 2.6, INK, 0); } },
  katatsumuri: { name: 'カタツムリ', c0: '#b9764a', draw(c) { g.lineWidth = 4; box(-18, -9, 40, 10, 5, '#e6c08b'); wire(INK, 3.5, [18, -8], [25, -21]); wire(INK, 3.5, [14, -8], [16, -21]); oval(-3, -18, 14, 14, c); g.lineWidth = 3; g.beginPath(); g.arc(-3, -18, 6, 0, 4.6); g.stroke(); } },
  kani: { name: 'カニ', c0: '#e0603c', draw(c) { g.lineWidth = 4; for (const s of [-1, 1]) { wire(INK, 4, [s * 10, -6], [s * 20, 1]); wire(INK, 4, [s * 12, -10], [s * 23, -7]); oval(s * 21, -21, 8, 7, c); } oval(0, -12, 17, 11, c); oval(-5, -16, 2.4, 3, INK, 0); oval(5, -16, 2.4, 3, INK, 0); } },
  sakana: { name: '魚', c0: '#f0953a', up: 45, draw(c, t) { g.lineWidth = 4; fish(5, -12, 1.1, c, 1, t); } },
  kame: { name: 'カメ', c0: '#5f8a4a', up: 30, draw(c, t) { g.lineWidth = 4; oval(-14, -5, 8, 4, '#a5c468', 1, .5 + sin(t * 3) * .3); oval(12, -4, 8, 4, '#a5c468', 1, -.5); oval(24, -14, 9, 8, '#a5c468'); oval(0, -14, 20, 13, c); star(0, -14, 8, '#d9e6a0', 6, .6); oval(27, -16, 2, 2.4, INK, 0); } },
  kurage: { name: 'クラゲ', c0: '#c9b9f3', up: 50, draw(c, t) { jelly(0, -22, .8, c, t); } },
  same: { name: 'サメ', c0: '#7f9fb5', up: 40, draw(c, t) { g.lineWidth = 4; const w = sin(t * 6) * 3; path(`M-24-14L-40${-26 + w}L-36-13L-40${w}L-22-9Z`, c); poly(c, 1, [-8, -22], [0, -38], [8, -21]); path('M-26-13Q-6-32 34-15Q20 2 0 1Q-16 0-26-13Z', c); path('M-12-5Q10-2 27-10Q14 0 0-1Z', '#fff', 0); oval(20, -17, 2.4, 3, INK, 0); } },
  uchu: { name: '宇宙人', c0: '#9fd46a', draw(c, t) { at(0, sin(t * 2) * 2, () => { g.lineWidth = 4; box(-8, -14, 16, 16, 6, c); oval(0, -26, 15, 14, c); oval(-6, -27, 3.4, 5, INK, 0, .3); oval(6, -27, 3.4, 5, INK, 0, -.3); wire(INK, 3.5, [0, -40], [0, -48]); oval(0, -49, 4, 4, GOLD); }); } },
  rocket: { name: 'ロケット', c0: '#cf4a34', draw(c) { g.lineWidth = 4; poly(c, 1, [-9, -18], [-20, 0], [-7, -3]); poly(c, 1, [9, -18], [20, 0], [7, -3]); path('M-11-2Q-17-32 0-54Q17-32 11-2Z', '#f6f3ea'); oval(0, -28, 6, 6, '#7fc4d6'); } },
  fune: { name: '船', c0: '#cf4a34', up: 30, draw(c, t) { at(0, 0, () => { g.lineWidth = 4; wire(INK, 5, [0, -10], [0, -46]); poly(c, 1, [4, -46], [4, -16], [26, -16]); path('M-26-12L28-12L18 2L-16 2Z', WOOD2); }, sin(t * 1.4) * .07); } },
  kazan: { name: '火山', c0: '#7b5a50', draw(c, t) { g.lineWidth = 4; poly(c, 1, [-34, 0], [-10, -44], [10, -44], [34, 0]); path(`M-10-44L10-44L7-30Q6-22 8-${20 - sin(t * 2) * 3}Q2-18 0-28Q-4-14-8-28Z`, '#ff7a2f'); oval(0, -44, 10, 3.4, '#ffd04a'); } },
  torii: { name: '鳥居', c0: '#cf4a34', draw(c) { g.lineWidth = 4; for (const x of [-20, 13]) box(x, -40, 7, 42, 1, c); box(-24, -34, 48, 6, 1, c); path('M-33-52Q0-44 33-52L30-42Q0-37-30-42Z', c); } },
  ie: { name: '家', c0: '#2f93a8', draw(c) { g.lineWidth = 4; box(-19, -26, 38, 27, 2, '#f6eedb'); poly(c, 1, [-27, -24], [0, -48], [27, -24]); box(-5, -15, 11, 16, 1, WOOD2); oval(12, -14, 3.5, 3.5, '#ffd04a', 0); } },
  andon: { name: 'あんどん', draw(c, t) { ITEMS.andon.draw(t, 0, 0); }, k: .32 },
  tetsu: { name: '鉄の恐竜', draw(c, t) { ITEMS.dino.draw(t, 0, 0); }, k: .42 },
  kuma: { name: '木のクマ', draw(c, t) { ITEMS.bear.draw(t, 0, 0); }, k: .34 },
  daiku: { name: '大工さん', draw(c, t) { daiku(t, { up: .5 + sin(t * 4) * .3, blink: t % 3.4 < .13 }); }, k: .28 },
};
// 道具で つくる もの（かざりの 一らんには 出さない）
const MARKS = {
  hanko: { c0: '#cf4a34', draw(c) { for (let k = 0; k < 6; k++) oval(cos(k * TAU / 6) * 8, -12 + sin(k * TAU / 6) * 8, 5.4, 3.8, c, 0, k * TAU / 6); oval(0, -12, 4, 4, c === '#f5cf45' ? '#fffaf0' : '#f5cf45', 0); } },
  tile: { c0: '#2f93a8', draw(c) { g.lineWidth = 3; star(0, -12, 13, c, 8, .74, 0, 1); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(0, -12, 5, 0, TAU); g.stroke(); } },
  tama: { c0: '#2f93a8', draw(c) { g.save(); g.globalAlpha *= .55; oval(0, -12, 12, 12, c, 0); g.restore(); g.lineWidth = 2.5; oval(0, -12, 12, 12, null); g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, -12, 8, 3.4, 4.5); g.stroke(); } },
};
const thing = o => THINGS[o.t] || MARKS[o.t];
const blank = pot => ({ pot, sky: POTS[pot].water ? '#9bdbe6' : '#e6f3ec', soil: '#8a6248', h: Array(21).fill(34), o: [] });     // からっぽ。h は 土の 高さ（左から 右へ 21こ）
const landY = (d, x) => { const q = lim((x + 80) / 8, 0, 19.999), i = q | 0; return -mix(d.h[i], d.h[i + 1], q - i); };              // x の ところの 土の 高さ
function drawOne(o, t, hop = 0) {
  if (o.t === 'line') { if (o.c === 'iron') { wire(INK, 10, ...o.p); wire('#aab7be', 5, ...o.p); } else wire(o.c, 6, ...o.p); return; }
  const T = thing(o); if (T) at(o.x, o.y - (THINGS[o.t] ? Math.abs(sin(hop * 9 + o.x)) * hop * 12 : 0), () => T.draw(o.c, t + o.x), 0, (o.s || 1) * (T.k || 1) * (o.f || 1), (o.s || 1) * (T.k || 1));
}
// 部屋に かざる ときも、作っている ときも、これで かく
const FREE = { name: '好きに作る', glow: '#d9f2c0', word: 'すてき！', w: 160, draw(t, d, h = 0) {
  if (!d || !POTS[d.pot]) return; const P = POTS[d.pot], [shape, deco] = POT[d.pot], p = new Path2D(shape);
  g.save(); g.clip(p); if (!P.open) { g.fillStyle = d.sky; g.fillRect(-90, -170, 180, 175); }
  g.beginPath(); g.moveTo(-90, 10); g.lineTo(-90, -d.h[0]); for (let i = 0; i < 21; i++) { const x = -80 + i * 8, n = d.h[Math.min(20, i + 1)]; g.quadraticCurveTo(x, -d.h[i], x + 4, -(d.h[i] + n) / 2); } g.lineTo(90, -d.h[20]); g.lineTo(90, 10); g.closePath(); paint(d.soil, 1);
  for (const o of d.o) { g.save(); drawOne(o, t, h); g.restore(); } if (P.water) bubbles(48, -40, 80, t, 5); g.restore();
  if (!P.open) { g.stroke(p); wire('rgba(255,255,255,.8)', 5, [-50, -96], [-50, -76]); } deco();
} };
// できた ものの 名前。いちばん 多い かざりから つける
function nameOf(d) { const n = {}; for (const o of d.o) if (THINGS[o.t]) n[o.t] = (n[o.t] || 0) + 1; const k = Object.keys(n).sort((a, b) => n[b] - n[a])[0], kind = POTS[d.pot].kind; return !k ? `ひみつの${kind}` : k === 'koke' && kind === 'テラリウム' ? 'コケリウム' : `${THINGS[k].name}の${kind}`; }
