// 高雄發大財 v2 增強層 CLEAN：特色做進 3D 場景本身，不用文字覆蓋層。
// UI 只留一顆 ⚙ 按鈕（展開雨天/爆炸/慢動作/色調/加速）＋一條小任務列。
// 場景內容：機車海車流（高雄式左轉/雙白線/逆向/拖鞋/手搖飲/紅燈吃便當）、
// 路邊停滿機車一格塞兩三台、待轉區機車群＋汽車佔待轉區、人肉擋車、
// 代步車/電動輪椅 NPC、大卡車聯結車（港區柏油特別爛）、爛柏油貼花
// 搶車：機車駕駛是 NPC（露臉），機車/代步車/電動輪椅/卡車/公車/宣傳車/悍馬全可搶，NPC 下車逃跑＋通緝。
// （坑洞/補丁/裂縫/積水/標線磨損/車轍，過坑震動）、街頭垃圾（痰痕/煙蒂/
// 手搖飲杯/滿出垃圾桶＋垃圾袋）、廟會陣頭、夜市燈串、2027 新地標
// （富邦BOT/義享/好市多/台積電/亞灣棧庫/世運演唱會/漢神巨蛋＋市集/
// 駁二文創市集/仁武釣蝦場/圓山飯店/果嶺公園/農十六/左營眷村/捷運站/
// 美麗島光之穹頂/圓環/港灣夜景渡輪倒影/85大樓全亮/LED廣告牆）。
(function () {
'use strict';
const $ = id => document.getElementById(id);
// ---------- 乾淨 UI ----------
const cv = document.createElement('canvas'); cv.id = 'enhFx';
cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';
document.body.appendChild(cv); const x2 = cv.getContext('2d');
let W, H; function rs() { W = cv.width = innerWidth; H = cv.height = innerHeight; } rs(); addEventListener('resize', rs);
const gl = $('gl'); let grade = 0; // 預設不套 CSS 濾鏡（會拖效能又不銳利），G 鍵仍可切
const grades = ['none', 'contrast(1.12) saturate(1.25) hue-rotate(-4deg)', 'contrast(1.2) saturate(1.45) brightness(1.05)', 'contrast(1.05) saturate(.85) sepia(.25)'];
function applyGrade() { if (gl) gl.style.filter = grades[grade]; }
const gear = document.createElement('button'); gear.textContent = '⚙';
gear.style.cssText = 'position:fixed;right:calc(10px + env(safe-area-inset-right,0px));top:calc(64px + env(safe-area-inset-top,0px));z-index:6;width:36px;height:36px;min-height:36px;min-width:36px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(8,19,27,.66);color:#fff4e6;font-size:19px';
document.body.appendChild(gear);
const panel = document.createElement('div');
panel.style.cssText = 'position:fixed;right:calc(10px + env(safe-area-inset-right,0px));top:calc(106px + env(safe-area-inset-top,0px));z-index:6;display:none;flex-direction:column;gap:5px;width:132px';
document.body.appendChild(panel);
let panelT = 0; function closePanel() { panel.style.display = 'none'; clearTimeout(panelT); }
gear.onclick = () => { const open = panel.style.display !== 'flex'; panel.style.display = open ? 'flex' : 'none';
  clearTimeout(panelT); if (open) panelT = setTimeout(closePanel, 5000); }; // 開了不選 5 秒自動收合，不擋畫面
function mkBtn(t) { const b = document.createElement('button'); b.textContent = t;
  b.style.cssText = 'width:100%;min-height:34px;padding:6px 10px;margin:0;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(8,19,27,.82);color:#fff4e6;font:700 13px sans-serif;text-align:left';
  panel.appendChild(b); return b; }
let rain = false, storm = false;
// 只留有意義的兩項：天氣、畫質。爆炸/慢動作/色調/加速按鈕移除（鍵盤 B/T/G/Shift 仍可用）
const bRain = mkBtn('🌧 雨天'), bQual = mkBtn('🎨 畫質：自動');
const credits = document.createElement('div');
credits.textContent = '人物素材：Microsoft Rocketbox（MIT）＋程序生成台灣臉孔；詳見 CREDITS.md';
credits.style.cssText = 'padding:5px 8px;border-radius:10px;background:rgba(8,19,27,.72);color:#cfe3ee;font:600 10px/1.4 sans-serif';
panel.appendChild(credits);
const mission = document.createElement('div');
mission.style.cssText = 'position:fixed;left:50%;bottom:calc(148px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:4;padding:5px 14px;border-radius:999px;background:rgba(8,19,27,.62);border:1px solid rgba(255,255,255,.14);color:#ffe2b3;font:700 13px sans-serif;pointer-events:none;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis';
document.body.appendChild(mission);
const toastEl = document.createElement('div');
toastEl.style.cssText = 'position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:6;padding:8px 18px;border-radius:999px;background:rgba(8,19,27,.8);color:#fff4e6;font:700 16px sans-serif;pointer-events:none;opacity:0;transition:opacity .3s;white-space:nowrap';
document.body.appendChild(toastEl);
let toastT = 0; function toast(t) { toastEl.textContent = t; toastEl.style.opacity = 1; toastT = performance.now(); }
const stealPrompt = document.createElement('div');
stealPrompt.style.cssText = 'position:fixed;left:50%;bottom:calc(186px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:5;padding:7px 16px;border-radius:999px;background:rgba(122,10,24,.88);border:1px solid rgba(255,210,63,.55);color:#fff4e6;font:800 15px sans-serif;pointer-events:none;white-space:nowrap;display:none';
document.body.appendChild(stealPrompt);
// ---------- 合成音效 ----------
const sfx = { ctx: null, rainNode: null,
  ac() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); return this.ctx; },
  tone(f, d, type, g, f2) { const c = this.ac(); if (!c) return; const o = c.createOscillator(), v = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, c.currentTime);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, c.currentTime + d);
    v.gain.setValueAtTime(g || .08, c.currentTime); v.gain.exponentialRampToValueAtTime(.0001, c.currentTime + d);
    o.connect(v).connect(c.destination); o.start(); o.stop(c.currentTime + d); },
  noise(d, g, fc) { const c = this.ac(); if (!c) return; const n = c.sampleRate * d, buf = c.createBuffer(1, n, c.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(); s.buffer = buf; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = fc || 800;
    const v = c.createGain(); v.gain.value = g || .2; s.connect(f).connect(v).connect(c.destination); s.start(); },
  boom() { this.noise(.7, .5, 300); this.tone(60, .6, 'sine', .4, 30); },
  thud() { this.noise(.12, .25, 220); this.tone(70, .15, 'sine', .25, 40); },
  whoosh() { this.noise(.5, .12, 1600); },
  thunder() { this.noise(1.4, .3, 160); },
  jingle() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, .25, 'triangle', .09), i * 90)); },
  rainStart() { const c = this.ac(); if (!c || this.rainNode) return; const n = c.sampleRate * 2, buf = c.createBuffer(1, n, c.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = buf; s.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400;
    const v = c.createGain(); v.gain.value = .035; s.connect(f).connect(v).connect(c.destination); s.start(); this.rainNode = s; },
  rainStop() { if (this.rainNode) { try { this.rainNode.stop(); } catch (e) {} this.rainNode = null; } },
  // 空間音效：PannerNode HRTF，依距離衰減＋左右聲道方位（機車/宣傳車/警報/陣頭）
  setListener(x, z, yaw) { const c = this.ctx; if (!c || c.state !== 'running') return; const L = c.listener, t = c.currentTime;
    const fx = Math.sin(yaw || 0), fz = Math.cos(yaw || 0);
    if (L.positionX) { L.positionX.setTargetAtTime(x, t, .05); L.positionY.setTargetAtTime(1.7, t, .05);
      L.positionZ.setTargetAtTime(z, t, .05); L.forwardX.setTargetAtTime(fx, t, .05);
      L.forwardY.setTargetAtTime(0, t, .05); L.forwardZ.setTargetAtTime(fz, t, .05);
      L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; }
    else if (L.setPosition) { L.setPosition(x, 1.7, z); L.setOrientation(fx, 0, fz, 0, 1, 0); } },
  pannerAt(x, z, y) { const c = this.ctx; if (!c || c.state !== 'running' || !c.createPanner) return null;
    const pn = c.createPanner(); pn.panningModel = 'HRTF'; pn.distanceModel = 'inverse';
    pn.refDistance = 9; pn.maxDistance = 260; pn.rolloffFactor = 1.15;
    if (pn.positionX) { pn.positionX.value = x; pn.positionY.value = y || 1.5; pn.positionZ.value = z; }
    else pn.setPosition(x, y || 1.5, z);
    pn.connect(c.destination); return pn; },
  toneAt(f, d, type, g, f2, x, z, y) { const c = this.ctx; if (!c || c.state !== 'running') return;
    const dest = this.pannerAt(x, z, y); if (!dest) return;
    const o = c.createOscillator(), v = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, c.currentTime);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, c.currentTime + d);
    v.gain.setValueAtTime(g || .1, c.currentTime); v.gain.exponentialRampToValueAtTime(.0001, c.currentTime + d);
    o.connect(v).connect(dest); o.start(); o.stop(c.currentTime + d); },
  noiseAt(d, g, fc, x, z, y) { const c = this.ctx; if (!c || c.state !== 'running') return;
    const dest = this.pannerAt(x, z, y); if (!dest) return;
    const n = Math.floor(c.sampleRate * d), buf = c.createBuffer(1, n, c.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(); s.buffer = buf; const fl = c.createBiquadFilter();
    fl.type = 'lowpass'; fl.frequency.value = fc || 900;
    const v = c.createGain(); v.gain.value = g || .25;
    s.connect(fl).connect(v).connect(dest); s.start(); } };
// ---------- 2D 特效（短暫粒子，不常駐文字） ----------
const parts = [], drops = [], splash = [];
for (let i = 0; i < 200; i++) drops.push({ x: Math.random(), y: Math.random(), s: .5 + Math.random() });
function burst(cx, cy, n, cols, spd, life, size, grav) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (.3 + Math.random()) * spd;
  parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * .35, life: life * (.5 + Math.random()), t: 0, c: cols[i % cols.length], s: size * (.5 + Math.random()), g: grav }); } }
let shakePx = 0, flash = 0, slowUntil = 0, boostUntil = 0, lightning = 0;
function explode() { const cx = W * (.35 + Math.random() * .3), cy = H * (.42 + Math.random() * .2);
  burst(cx, cy, 90, ['#ffd23f', '#ff7b39', '#ff4f4f', '#fff3c4'], 520, 1.1, 5, 500);
  burst(cx, cy, 40, ['rgba(90,90,100,.8)', 'rgba(60,60,70,.8)'], 160, 2.2, 14, -60);
  shakePx = 14; flash = .55; sfx.boom(); if (window.__KH) __KH.shake(.8); }
const doBoom = explode;
const doSlow = () => { slowUntil = performance.now() + 2600; sfx.whoosh(); };
const doBoost = () => { boostUntil = performance.now() + 3200; sfx.whoosh(); sfx.tone(220, 1.1, 'sawtooth', .06, 880);
  for (const k of ['ArrowUp', 'w']) dispatchEvent(new KeyboardEvent('keydown', { key: k }));
  setTimeout(() => { for (const k of ['ArrowUp', 'w']) dispatchEvent(new KeyboardEvent('keyup', { key: k })); }, 3000); };
const doGrade = () => { grade = (grade + 1) % grades.length; applyGrade(); };
const qualCycle = [['auto', '自動'], ['high', '高'], ['mid', '中'], ['low', '低']]; let qualI = 0;
bQual.onclick = () => { qualI = (qualI + 1) % qualCycle.length; const [v, nm] = qualCycle[qualI];
  const btn = document.querySelector('.seg[data-set="q"] button[data-v="' + v + '"]');
  if (btn) btn.click(); bQual.textContent = '🎨 畫質：' + nm; toast('畫質：' + nm); closePanel(); };
bRain.onclick = () => { rain = !rain; storm = rain && Math.random() < .7;
  bRain.textContent = rain ? (storm ? '⛈ 暴雨' : '☀️ 晴天') : '🌧 雨天';
  if (rain) sfx.rainStart(); else sfx.rainStop(); };
addEventListener('keydown', e => { const k = e.key.toLowerCase();
  if (k === 'r') bRain.onclick(); else if (k === 'b') explode();
  else if (k === 't') doSlow(); else if (k === 'g') doGrade();
  else if (e.key === 'Shift') doBoost(); });
function spd() { const e = $('spd'); const n = e ? parseFloat(e.textContent) : 0; return isNaN(n) ? 0 : n; }
function street() { const e = $('stZh'); return e ? e.textContent : ''; }
// ---------- 任務（四種輪替，只留一條小列） ----------
let mode = 0, dist = 0, stable = 0, chase = 0, leg = 0, legDist = 0, timer = 240;
let score = +(localStorage.getItem('kh_enh_score') || 0);
const legs = [['駁二取貨', '駁二'], ['三多商圈交貨', '三多'], ['高雄車站交貨', '建國']];
const modeNames = ['📦 三連送貨', '🏁 限時巡航', '🥚 平穩載運', '🚔 甩開追逐'];
function nextMode() { mode = (mode + 1) % 4; dist = 0; stable = 0; chase = 0; leg = 0; legDist = 0; timer = [240, 90, 60, 75][mode]; toast(modeNames[mode]); }
function reward(n) { score += n; localStorage.setItem('kh_enh_score', score); sfx.jingle(); toast('🎉 任務完成 +' + n);
  burst(W / 2, H * .4, 70, ['#ffd23f', '#2ef2ff', '#ff4f7b', '#b9ffd2'], 460, 1.3, 4, 420); nextMode(); }
let storyOn = localStorage.getItem('kh_story_off') !== '1';
function missionTick(dt, v) { if (storyOn && window.__KHStoryActive) return; // 劇情任務優先顯示
  timer -= dt; const left = Math.max(0, Math.ceil(timer));
  if (mode === 0) { legDist += v * dt / 3.6; const L = legs[leg];
    mission.textContent = `📦 三連送貨 ${leg + 1}/3・${L[0]}・已行 ${Math.floor(legDist)}m・剩 ${left}s・獎勵分 ${score}`;
    if ((street().includes(L[1]) && legDist > 60) || legDist > 900) { leg++; legDist = 0;
      if (leg >= 3) { reward(600 + Math.round(timer) * 9); return; } toast('✅ ' + L[0] + '完成'); sfx.jingle(); }
    else if (timer <= 0) nextMode();
  } else if (mode === 1) { dist += v * dt / 3.6;
    mission.textContent = `🏁 限時巡航 ${Math.floor(dist)}/800m・剩 ${left}s・獎勵分 ${score}`;
    if (dist >= 800) reward(500); else if (timer <= 0) nextMode();
  } else if (mode === 2) { if (v > 5 && v < 45) stable += dt;
    mission.textContent = `🥚 平穩載運易碎品 ${Math.floor(stable)}/45s（車速 5–45）・剩 ${left}s・獎勵分 ${score}`;
    if (stable >= 45) reward(400); else if (timer <= 0) nextMode();
  } else { if (v > 70) chase += dt;
    mission.textContent = `🚔 甩開追逐 高速維持 ${Math.floor(chase)}/30s・剩 ${left}s・獎勵分 ${score}`;
    if (chase >= 30) reward(700); else if (timer <= 0) nextMode(); }
}
// ============================================================
// 3D 場景內容（等遊戲核心暴露 __KH 與 THREE 後建置）
// ============================================================
let seed = 20271212;
function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
function pick(a) { return a[Math.floor(rnd() * a.length)]; }
const potholes = [];
let world = null;
function buildWorld() {
  const T = window.THREE, KH = window.__KH, scene = KH.scene();
  if (!T || !scene) return false;
  const LL = KH.LL, gH = KH.groundH;
  const root = new T.Group(); scene.add(root);
  // 核心人物（主角+路人蒙皮模型）材質精緻化：法線細節/貼圖銳利度/環境反射/投影
  scene.traverse(o => { if (o.isSkinnedMesh) { o.castShadow = true;
    const m = o.material; if (m && !m.userData.polished) { m.userData.polished = true;
      if (m.normalScale) m.normalScale.set(1.25, 1.25);
      m.envMapIntensity = 1.15;
      for (const tx of [m.map, m.normalMap]) if (tx) { tx.anisotropy = 16; tx.needsUpdate = true; } } }
    // 寫實材質光影：全場景材質環境反射/貼圖各向異性/陰影接收
    if (o.isMesh && o.material && o.material.isMeshStandardMaterial && !o.material.userData.real) {
      o.material.userData.real = true;
      if (o.material.envMapIntensity == null || o.material.envMapIntensity === 1)
        o.material.envMapIntensity = 1.05;
      if (o.material.map) { o.material.map.anisotropy = 16; }
      o.receiveShadow = true; } });
  const MAT = {};
  const mat = (c, rough, emissive, ei) => new T.MeshStandardMaterial({ color: c, roughness: rough == null ? .85 : rough, metalness: .05,
    emissive: emissive || 0x000000, emissiveIntensity: ei || 0 });
  const M = {
    white: mat(0xf2f2f2), black: mat(0x1c1c20), grey: mat(0x8a8f96), dark: mat(0x33363c),
    red: mat(0xc8102e), gold: mat(0xffc933, .5, 0xffaa00, .35), skin: mat(0xe8b48c),
    glass: new T.MeshStandardMaterial({ color: 0x7fd4ff, roughness: .15, metalness: .4, transparent: true, opacity: .75 }),
    leaf: mat(0x2e7d46), trunk: mat(0x6b4a2f), cream: mat(0xf5ead2), roof: mat(0x9c3b2e),
  };
  const boxG = new T.BoxGeometry(1, 1, 1), cylG = new T.CylinderGeometry(.5, .5, 1, 20),
    sphG = new T.SphereGeometry(.5, 18, 14), coneG = new T.ConeGeometry(.5, 1, 18);
  function B(parent, m, sx, sy, sz, px, py, pz, ry) { const o = new T.Mesh(boxG, m);
    o.scale.set(sx, sy, sz); o.position.set(px, py, pz); if (ry) o.rotation.y = ry; parent.add(o); return o; }
  function C(parent, m, r, h, px, py, pz, rz, rx) { const o = new T.Mesh(cylG, m);
    o.scale.set(r * 2, h, r * 2); o.position.set(px, py, pz); if (rz) o.rotation.z = rz; if (rx) o.rotation.x = rx; parent.add(o); return o; }
  function S(parent, m, r, px, py, pz, sy) { const o = new T.Mesh(sphG, m);
    o.scale.set(r * 2, r * 2 * (sy || 1), r * 2); o.position.set(px, py, pz); parent.add(o); return o; }
  function signTex(text, bg, fg, vertical) { const c = document.createElement('canvas');
    c.width = vertical ? 128 : 512; c.height = vertical ? 512 : 128; const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(6, 6, c.width - 12, c.height - 12);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (vertical) { g.font = '900 84px "Noto Sans TC",sans-serif';
      [...text].forEach((ch, i) => g.fillText(ch, 64, 70 + i * 96)); }
    else { g.font = '900 72px "Noto Sans TC",sans-serif'; g.fillText(text, 256, 68); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  function sign(parent, text, bg, fg, w, h, px, py, pz, ry, vertical) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: signTex(text, bg, fg, vertical), side: T.DoubleSide }));
    m.position.set(px, py, pz); if (ry) m.rotation.y = ry; parent.add(m); return m; }
  function at(lon, lat) { const [x, z] = LL(lon, lat); return { x, z, y: gH(x, z) }; }
  const anim = { scooters: [], trucks: [], specials: [], buses: [], campaign: [], crowd: null, crowdBase: [], ferry: null,
    procession: null, led: [], bobT: 0, chunkKey: '', chunk: null, waitBox: null };
  // ---------- 人物 / 機車 / 汽車模型 ----------
  const shirtCols = [0xff5a5a, 0x3a86ff, 0xffd23f, 0x2ec4b6, 0xff8fab, 0xf2f2f2, 0x222831, 0x7b5ea7];
  // ---------- 精緻人物：五官/髮型/衣服紋理/手腳比例/配件 ----------
  // 台灣在地膚色：白皙到南國曬黑都有；髮色以黑/深棕為主，少數染髮
  const skinTones = [0xf6d7b8, 0xf2c9a4, 0xecc39c, 0xe8b48c, 0xdfa878, 0xd99e73, 0xc98a5e, 0xb97e52];
  const hairCols = [0x14100e, 0x1a1512, 0x1a1512, 0x241a14, 0x2b1d16, 0x2b1d16, 0x3d2a1c, 0x4a3220, 0x6b4a2f, 0x8a6a42];
  const sphHi = new T.SphereGeometry(.5, 20, 16), capG = new T.CapsuleGeometry(.5, 1, 4, 12);
  function limb(parent, m, r, len, px, py, pz) { const o = new T.Mesh(capG, m);
    o.scale.set(r * 2, len / 2, r * 2); o.position.set(px, py, pz); parent.add(o); return o; }
  const shirtTexCache = {};
  function shirtMat(col) { const key = col; if (shirtTexCache[key]) return shirtTexCache[key];
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const hex = '#' + col.toString(16).padStart(6, '0'); g.fillStyle = hex; g.fillRect(0, 0, 128, 128);
    const style = Math.floor(rnd() * 7);
    g.fillStyle = 'rgba(255,255,255,.28)';
    if (style === 0) for (let i = 0; i < 4; i++) g.fillRect(0, 18 + i * 30, 128, 7);            // 條紋
    else if (style === 1) { g.beginPath(); g.arc(64, 58, 24, 0, 7); g.fill();                     // 圖案
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(64, 58, 13, 0, 7); g.fill(); }
    else if (style === 2) for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++)
      if ((i + j) % 2) g.fillRect(i * 26, j * 26, 26, 26);                                       // 格紋
    else if (style === 3) { for (let i = 0; i < 14; i++) { const fx = rnd() * 128, fy = rnd() * 128; // 花襯衫
        g.fillStyle = 'rgba(255,120,160,.75)';
        for (let k = 0; k < 5; k++) { g.beginPath();
          g.arc(fx + Math.cos(k * 1.257) * 6, fy + Math.sin(k * 1.257) * 6, 4.5, 0, 7); g.fill(); }
        g.fillStyle = 'rgba(255,220,90,.9)'; g.beginPath(); g.arc(fx, fy, 3, 0, 7); g.fill(); } }
    else if (style === 4) { g.fillStyle = 'rgba(255,255,255,.92)';                               // 極度乾燥風（無商標）
      g.font = '900 25px sans-serif'; g.textAlign = 'center';
      g.fillText('DRY', 64, 48); g.fillText('STATE', 64, 76);
      g.fillStyle = '#ff7b1e'; g.fillRect(88, 88, 30, 16);                                       // 橘色小標
      g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '700 13px sans-serif'; g.fillText('TOKYO', 64, 98); }
    else if (style === 5) { for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(20,40,80,.4)';     // AF風格紋襯衫（無商標）
        g.fillRect(i * 34, 0, 15, 128); g.fillRect(0, i * 34, 128, 15); }
      g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '900 15px sans-serif'; g.textAlign = 'center';
      g.fillText('HARBOR&CO', 64, 44); }
    else { g.fillRect(0, 96, 128, 12); g.fillRect(14, 30, 26, 30); }                             // 下擺+口袋
    g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(44, 0, 40, 12);                                  // 領口
    g.fillStyle = 'rgba(0,0,0,.14)'; for (let i = 0; i < 160; i++) g.fillRect(rnd() * 128, rnd() * 128, 2, 1); // 布紋
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    return shirtTexCache[key] = new T.MeshStandardMaterial({ map: t, roughness: .88 }); }
  function head(parent, opt) { opt = opt || {}; const g = new T.Group(); parent.add(g);
    const skin = mat(opt.skin || pick(skinTones), .62);
    // 台灣臉孔參數化：圓臉/長臉/方臉、眼距眼大小、眉粗細、鼻寬、嘴寬，每人不同（程序生成、非真人肖像）
    const fw = .285 + rnd() * .055, fh = .345 + rnd() * .05, jawW = .2 + rnd() * .07;
    const eyeGap = .055 + rnd() * .016, eyeS = .85 + rnd() * .35, browT = .011 + rnd() * .011;
    const noseW = .038 + rnd() * .02, mouthW = .068 + rnd() * .04;
    const skull = new T.Mesh(sphHi, skin); skull.scale.set(fw, fh, .33); skull.position.y = .02; g.add(skull);
    const jaw = new T.Mesh(sphHi, skin); jaw.scale.set(jawW, .2, .26); jaw.position.set(0, -.13, .03); g.add(jaw);
    for (const sx of [-1, 1]) { const ear = new T.Mesh(sphHi, skin);                             // 耳朵
      ear.scale.set(.05, .09, .07); ear.position.set(sx * (fw / 2 + .008), -.01, 0); g.add(ear);
      const white = new T.Mesh(sphHi, mat(0xffffff, .35)); white.scale.set(.052 * eyeS, .06 * eyeS, .03); // 眼白
      white.position.set(sx * eyeGap, .045, .148); g.add(white);
      const pupil = new T.Mesh(sphHi, mat(0x201612, .3)); pupil.scale.set(.026 * eyeS, .034 * eyeS, .02); // 瞳孔
      pupil.position.set(sx * eyeGap, .045, .168); g.add(pupil);
      const brow = B(g, mat(opt.greyHair ? 0xcccccc : 0x2b1d16), .075, browT, .02, sx * (eyeGap + .003), .115, .155);
      brow.rotation.z = sx * -.12; }                                                             // 眉毛
    const nose = new T.Mesh(sphHi, skin); nose.scale.set(noseW, .07, .06);                       // 鼻子
    nose.position.set(0, -.025, .165); g.add(nose);
    B(g, mat(pick([0xb5655a, 0xa34a42, 0xc47a6a]), .55), mouthW, .02, .02, 0, -.125, .145);      // 嘴唇
    for (const sx of [-1, 1]) { const cheek = new T.Mesh(sphHi, mat(0xf0a58e, .8));             // 腮紅/曬紅
      cheek.scale.set(.07, .045, .02); cheek.position.set(sx * (fw / 2 - .045), -.06, .13); g.add(cheek); }
    if (rnd() < .3) { const mole = new T.Mesh(sphHi, mat(0x2b1a12, .6));                        // 痣
      mole.scale.set(.014, .014, .01);
      mole.position.set((rnd() < .5 ? -1 : 1) * (.05 + rnd() * .06), -.04 - rnd() * .07, .15); g.add(mole); }
    if (!opt.mask && rnd() < .16) { const st = new T.Mesh(sphHi, mat(0x3a3230, .95));           // 鬍渣
      st.scale.set(jawW * .92, .13, .24); st.position.set(0, -.165, .045); g.add(st);
      B(g, mat(0x2b2422, .95), mouthW * 1.15, .026, .03, 0, -.098, .148); }                      // 鬍子
    if (opt.mask || rnd() < .3) { const mk = B(g, mat(pick([0xbfe3f2, 0xf2f2f2, 0xffd9e8, 0xd9f2e2, 0x333333]), .9),
        .24, .15, .05, 0, -.08, .14); mk.rotation.x = .12;                                       // 口罩
      for (const sx of [-1, 1]) { const strap = B(g, mat(0xf2f2f2, .9), .02, .012, .16, sx * .14, -.03, .06);
        strap.rotation.y = sx * .5; } }                                                          // 口罩耳繩
    if (opt.glasses || rnd() < .34) { const frameM = mat(pick([0x1c1c20, 0x5a4030, 0x8a8f96, 0xc8102e]), .4);
      for (const sx of [-1, 1]) { const ring = new T.Mesh(new T.TorusGeometry(.052 * eyeS, .008, 6, 18), frameM);
        ring.position.set(sx * eyeGap, .045, .168); g.add(ring); }                               // 眼鏡（台灣眼鏡族多）
      B(g, frameM, eyeGap * 2 - .06, .012, .012, 0, .062, .168); }                               // 鏡橋
    // 髮型：短髮/長髮/包頭/平頭/白髮/帽子
    const hairC = opt.greyHair ? 0xd9d9d9 : pick(hairCols), hairM = mat(hairC, .92);
    const style = opt.hair != null ? opt.hair : pick([0, 0, 1, 2, 3, 3, 3, 4]);                  // 寸頭常見
    const dent = !opt.hat && !opt.helmet && rnd() < .28;                                         // 剛脫安全帽
    if (!opt.hat && !opt.helmet) {
      const top = new T.Mesh(sphHi, hairM); top.scale.set(.335, dent ? .2 : .3, .355);
      top.position.set(0, dent ? .13 : .1, -.025); g.add(top);
      const fringe = B(g, hairM, .3, dent ? .05 : .09, .08, 0, .14, .13); fringe.rotation.x = .35; // 瀏海
      if (dent) B(g, mat(0xc98f66, .7), .24, .014, .015, 0, .095, .158);                         // 安全帽壓痕
      if (style === 1) { const back = B(g, hairM, .3, .52, .1, 0, -.22, -.16); back.rotation.x = -.06; // 長髮
        for (const sx of [-1, 1]) B(g, hairM, .07, .4, .12, sx * .16, -.18, -.02); }
      else if (style === 2) { const bun = new T.Mesh(sphHi, hairM); bun.scale.set(.15, .15, .15);
        bun.position.set(0, .27, -.1); g.add(bun); }                                             // 包頭
      else if (style === 3) { top.scale.set(.325, .13, .345); top.position.y = .16;              // 寸頭
        fringe.scale.y = .35; }
      else if (style === 4) { const tail = new T.Mesh(capG, hairM);                              // 馬尾
        tail.scale.set(.11, .26, .11); tail.position.set(0, -.08, -.22); tail.rotation.x = .28; g.add(tail);
        const tie = new T.Mesh(sphHi, mat(pick([0xff5a8a, 0x3a86ff, 0xffd23f]), .6));
        tie.scale.set(.07, .07, .07); tie.position.set(0, .16, -.17); g.add(tie); }
    }
    if (opt.hat) { C(g, mat(opt.hat, .7), .21, .13, 0, .19, 0);
      const brim = C(g, mat(opt.hat, .7), .27, .03, 0, .13, .1); brim.scale.z = .62; }           // 帽簷
    if (opt.helmet) { const helm = new T.Mesh(new T.SphereGeometry(.5, 20, 12, 0, Math.PI * 2, 0, 1.52),
        mat(opt.helmet, .28));                                                                     // 露臉安全帽（瓜皮帽）
      helm.scale.set(.42, .4, .46); helm.position.set(0, .1, -.02); g.add(helm);
      const visor = B(g, new T.MeshStandardMaterial({ color: 0x223344, roughness: .12, metalness: .5,
        transparent: true, opacity: .5 }), .3, .12, .03, 0, .24, .19); visor.rotation.x = -.7;      // 面罩掀起來，臉看得到
      for (const sx of [-1, 1]) { const earCov = new T.Mesh(sphHi, mat(opt.helmet, .35));
        earCov.scale.set(.07, .16, .2); earCov.position.set(sx * .19, .02, -.02); g.add(earCov); } // 耳罩
      B(g, mat(0x22242a, .6), .05, .16, .03, .1, -.16, .1); }                                      // 帽帶
    return g; }
  anim.people = [];
  function person(parent, px, py, pz, ry, opt) { opt = opt || {}; const g = new T.Group();
    g.position.set(px, py, pz); g.rotation.y = ry || 0; parent.add(g);
    const sc = opt.scale || (.96 + rnd() * .09); g.scale.setScalar(sc);
    const shirtC = opt.shirt || pick(shirtCols), shirt = shirtMat(shirtC);
    const pants = mat(opt.pants || pick([0x2b3a55, 0x444444, 0x6b7c8d, 0x1c1c20, 0x8a7a5f]), .9);
    const skin = mat(pick(skinTones), .62);
    const parts = {};
    const shorts = opt.shorts || rnd() < .42;                                                    // 南國短褲
    const tank = rnd() < .14, sunJacket = !tank && rnd() < .2;                                   // 吊嘎/防曬外套
    for (const sx of [-1, 1]) { const hip = new T.Group(); hip.position.set(sx * .1, .86, 0); g.add(hip);
      limb(hip, pants, .085, .42, 0, -.2, 0);                                                    // 大腿
      const knee = new T.Group(); knee.position.y = -.42; hip.add(knee);
      limb(knee, shorts ? skin : pants, .065, .4, 0, -.19, 0);                                   // 小腿
      if (opt.slippers || rnd() < .38) { const slipC = pick([0x2456a6, 0x2456a6, 0x2456a6, 0xff7b39, 0x222831]);
        B(knee, mat(slipC, .7), .1, .035, .27, 0, -.42, .07);                                    // 藍白拖鞋底
        B(knee, M.white, .1, .02, .1, 0, -.4, .14);                                              // 白色鞋面帶
        const thong = B(knee, mat(slipC, .7), .025, .02, .13, 0, -.385, .13); thong.rotation.x = -.35; // 夾腳拖人字帶
        B(knee, skin, .09, .05, .2, 0, -.39, .05); }                                            // 拖鞋+腳
      else { B(knee, mat(pick([0xf2f2f2, 0x222831, 0xc8102e, 0x3a86ff]), .55), .11, .09, .29, 0, -.4, .06);
        B(knee, M.white, .115, .035, .3, 0, -.445, .06); }                                       // 球鞋+鞋底
      parts[sx < 0 ? 'legL' : 'legR'] = hip; parts[sx < 0 ? 'kneeL' : 'kneeR'] = knee; }
    const torso = new T.Mesh(capG, shirt); torso.scale.set(.46, .34, .3);                        // 軀幹（膠囊）
    torso.position.y = 1.14; g.add(torso); parts.torso = torso;
    B(g, pants, .36, .14, .26, 0, .9, 0);                                                        // 腰頭
    C(g, skin, .07, .14, 0, 1.47, 0);                                                            // 脖子
    for (const sx of [-1, 1]) { const sh = new T.Group(); sh.position.set(sx * .26, 1.36, 0); g.add(sh);
      limb(sh, tank ? skin : shirt, .075, .3, 0, -.14, 0);                                       // 上臂（吊嘎露臂）
      const el = new T.Group(); el.position.y = -.3; sh.add(el);
      limb(el, sunJacket ? shirt : skin, .058, .27, 0, -.12, 0);                                 // 前臂（防曬外套長袖）
      const hand = new T.Mesh(sphHi, skin); hand.scale.set(.085, .11, .09);                      // 手
      hand.position.y = -.3; el.add(hand);
      if (opt.armF) { sh.rotation.x = -.85; el.rotation.x = -.35; }
      parts[sx < 0 ? 'armL' : 'armR'] = sh; parts[sx < 0 ? 'elbL' : 'elbR'] = el; }
    const hd = head(g, opt); hd.position.y = 1.68; parts.head = hd;
    if (rnd() < .22) { const chain = new T.Mesh(new T.TorusGeometry(.17, .028, 7, 22),          // 台客金項鍊
        mat(0xf2c14e, .25, 0xcc9922, .35));
      chain.position.set(0, 1.42, .1); chain.rotation.x = 1.15; g.add(chain);
      B(g, mat(0xf2c14e, .25, 0xcc9922, .35), .09, .12, .03, 0, 1.24, .27); }                   // 金牌墜子
    if (rnd() < .2) { const bulge = new T.Mesh(sphHi, skin);                                     // 檳榔鼓頰
      bulge.scale.set(.09, .09, .09); bulge.position.set(.13, -.07, .08); hd.add(bulge);
      B(hd, mat(0x8a1020, .5), .05, .018, .02, .03, -.128, .15); }                               // 檳榔紅唇角
    if (opt.backpack || rnd() < .3) { const bp = B(g, mat(pick(shirtCols), .8), .34, .44, .17, 0, 1.16, -.24);
      B(g, M.dark, .26, .2, .05, 0, 1.05, -.34); }                                               // 背包+前袋
    if (rnd() < .3) { const strap = B(g, M.dark, .07, .78, .03, .02, 1.18, .24);                 // 潮流側背包
      strap.rotation.z = .62; B(g, mat(pick(shirtCols), .75), .3, .22, .13, -.24, .94, .2); }
    if (rnd() < .2) { C(hd, mat(pick([0x1c1c20, 0xe8e3d8, 0x6b7c5a]), .85), .24, .16, 0, .2, 0); // 漁夫帽
      const br = C(hd, mat(0x33363c, .85), .31, .035, 0, .13, 0); br.scale.z = .95; }
    if (rnd() < .24) { parts.torso.scale.x = .56; parts.torso.scale.z = .36; }                   // 寬版落肩T
    if (opt.drink) { const d = new T.Group(); d.position.set(0, -.34, .1); parts.elbR.add(d);
      C(d, mat(0xf7e8c9, .4), .055, .17, 0, 0, 0); C(d, M.red, .012, .2, .02, .14, 0, .25);
      parts.armR.rotation.x = -.5; parts.elbR.rotation.x = -.7; }                                // 手持手搖飲
    if (opt.phone || rnd() < .25) { const ph = B(parts.elbL, M.black, .09, .17, .02, 0, -.36, .08);
      ph.rotation.x = -.5; parts.armL.rotation.x = -.45; parts.elbL.rotation.x = -.85; }         // 低頭滑手機
    g.userData.parts = parts; g.userData.ph = rnd() * 9;
    anim.people.push(g); if (anim.people.length > 240) anim.people.splice(0, 80);
    return g; }
  const scooterCols = [0xd8d8dc, 0x22242a, 0xc8102e, 0x2456a6, 0x2e8b8b, 0xf2c14e, 0x8a4b9e, 0xe8e3d8, 0x1f6f4a, 0xff7b39];
  // 帥氣機車：曲面車殼（高面數球體塑形）/燈具/輻條輪框碟煞/鍍鉻排氣管，新車老車都精緻
  function SP(parent, m, sx, sy, sz, px, py, pz, rx, ry, rz) { const o = new T.Mesh(sphHi, m);
    o.scale.set(sx, sy, sz); o.position.set(px, py, pz);
    if (rx) o.rotation.x = rx; if (ry) o.rotation.y = ry; if (rz) o.rotation.z = rz; parent.add(o); return o; }
  function tube(parent, m, r1, r2, len, px, py, pz, rx, rz) {
    const o = new T.Mesh(new T.CylinderGeometry(r1, r2, len, 16), m);
    o.position.set(px, py, pz); if (rx) o.rotation.x = rx; if (rz) o.rotation.z = rz; parent.add(o); return o; }
  function fender(parent, m, r, tubeR, px, py, pz) {
    const o = new T.Mesh(new T.TorusGeometry(r, tubeR, 10, 24, Math.PI * .95), m);
    o.position.set(px, py, pz); o.rotation.y = Math.PI / 2; o.scale.x = 1; parent.add(o); return o; }
  function motoWheel(parent, r, w, px, py, pz, spoked) { const g = new T.Group();
    g.position.set(px, py, pz); parent.add(g);
    const tire = new T.Mesh(new T.TorusGeometry(r - w / 2, w / 2, 12, 28), mat(0x16181c, .92));
    tire.rotation.y = Math.PI / 2; g.add(tire);                                                  // 輪胎（圓潤胎面）
    const rimM = mat(spoked ? 0xc8ccd4 : 0x2c2f34, .3, 0, 0); rimM.metalness = .8;
    const rim = new T.Mesh(new T.TorusGeometry(r * .62, .028, 8, 28), rimM);
    rim.rotation.y = Math.PI / 2; g.add(rim);                                                    // 輪框
    tube(g, rimM, r * .16, r * .16, w * .9, 0, 0, 0, 0, Math.PI / 2);                           // 輪轂
    const nSp = spoked ? 12 : 5;
    for (let i = 0; i < nSp; i++) { const sp = B(g, rimM, w * .45, r * 1.18, spoked ? .014 : r * .17, 0, 0, 0);
      sp.rotation.x = i * Math.PI / nSp; }                                                       // 輻條/鋼絲
    const disc = tube(g, mat(0xb9c2cc, .25), r * .42, r * .42, .022, w * .42, 0, 0, 0, Math.PI / 2);
    disc.material.metalness = .85;                                                               // 碟煞盤
    B(g, mat(0xc8102e, .4), .05, r * .34, r * .3, w * .5, r * .3, r * .28);                      // 紅色卡鉗
    g.userData.spin = true; return g; }
  function scooter(parent, opt) { opt = opt || {}; const g = new T.Group(); parent.add(g);
    // 車流大雜燴：新速克達流線/老偉士圓潤經典/新偉士/老BMW水平對臥/檔車
    const kind = opt.kind || pick(['scooter', 'scooter', 'scooter', 'vespa-old', 'vespa-new', 'bmw-old', 'gear', 'gear']);
    const vespaCols = [0xa8c8b8, 0xf2e3c9, 0x9fc4d8, 0xe8b8c4, 0xc8102e, 0xf2f2f2, 0x7fae9c];
    const bmwCols = [0x1c1c20, 0x22242a, 0x2c3e50, 0x4a2020];
    const body = new T.MeshStandardMaterial({ color: opt.color ||
      pick(kind.startsWith('vespa') ? vespaCols : kind === 'bmw-old' ? bmwCols : scooterCols),
      roughness: .22, metalness: .55, envMapIntensity: 1.35 });                                  // 烤漆亮面
    const chrome = mat(0xd8dee6, .16); chrome.metalness = .92; chrome.envMapIntensity = 1.5;
    const darkMetal = mat(0x2c2f34, .42); darkMetal.metalness = .7;
    const lens = mat(0xfff6d8, .18, 0xffedb5, 1.1), tailLens = mat(0xff2233, .25, 0xff2233, .95);
    const amber = mat(0xffa51e, .3, 0xff9500, .8);
    const seatM = mat(kind === 'vespa-old' || kind === 'bmw-old' ? 0x6b4a2f : 0x1c1c20, .68);
    const wheels = [];
    const mirrorPair = (y, z, spread) => { for (const sx of [-1, 1]) {
      tube(g, chrome, .014, .014, .34, sx * spread, y + .12, z, 0, sx * .35);                    // 後照鏡桿
      SP(g, darkMetal, .15, .11, .045, sx * (spread + .07), y + .3, z);
      SP(g, mat(0xcfe4f2, .1), .125, .09, .02, sx * (spread + .07), y + .3, z - .03); } };      // 鏡面
    const signals = (y, z, spread) => { for (const sx of [-1, 1])
      SP(g, amber, .09, .07, .07, sx * spread, y, z); };                                         // 方向燈
    if (kind === 'vespa-old' || kind === 'vespa-new') {
      const old = kind === 'vespa-old';
      SP(g, body, .52, .62, 1.05, 0, .6, -.42);                                                  // 圓潤胖車尾
      for (const sx of [-1, 1]) SP(g, body, .2, .44, .72, sx * .24, .58, -.48);                  // 側邊引擎蓋圓弧
      SP(g, body, .34, .34, .8, 0, .46, .14);                                                    // 中央龍骨踏板
      B(g, mat(0x22242a, .85), .36, .045, .62, 0, .6, .18);                                     // 踏板橡膠墊
      for (const sx of [-1, 1]) B(g, chrome, .035, .03, .6, sx * .17, .62, .18);                 // 踏板鍍鉻條
      const shield = SP(g, body, .5, 1.0, .3, 0, .86, .52, -.16);                                // 圓弧前擋（腿盾）
      SP(g, body, .3, .5, .18, 0, .62, .66, -.16);                                               // 前擋鼻尖
      B(g, chrome, .045, .62, .03, 0, .82, .7).rotation.x = -.16;                                // 前擋鍍鉻飾條
      SP(g, chrome, .09, .13, .05, 0, 1.02, .68);                                                // 喇叭蓋徽章
      fender(g, body, .3, .085, 0, .26, .64);                                                    // 前土除
      SP(g, seatM, .44, .2, .95, 0, .94, -.4);                                                   // 座墊（老車棕皮）
      SP(g, seatM, .4, .16, .4, 0, .97, -.78);                                                   // 後座墊
      B(g, mat(0xf2e3c9, .7), .3, .02, .03, 0, 1.03, -.62);                                      // 座墊縫線
      tube(g, chrome, .032, .038, .4, 0, 1.24, .46, .3);                                         // 龍頭柱
      SP(g, body, .3, .17, .34, 0, 1.38, .42);                                                   // 龍頭殼
      tube(g, chrome, .024, .024, .58, 0, 1.4, .38, 0, Math.PI / 2);                             // 把手
      for (const sx of [-1, 1]) tube(g, mat(0x1c1c20, .8), .034, .034, .15, sx * .3, 1.4, .38, 0, Math.PI / 2); // 握把
      const lampRing = new T.Mesh(new T.TorusGeometry(.105, .028, 10, 24), chrome);
      lampRing.position.set(0, 1.38, .58); g.add(lampRing);                                      // 圓頭燈鍍鉻框
      SP(g, lens, .19, .19, .1, 0, 1.38, .57);                                                   // 圓頭燈
      SP(g, chrome, .13, .06, .13, 0, 1.52, .44);                                                // 速度表
      mirrorPair(1.42, .36, .26); signals(.98, .62, .27);
      SP(g, tailLens, .16, .12, .07, 0, .78, -.96);                                              // 尾燈
      B(g, mat(0xf4f6f8, .5), .3, .17, .025, 0, .58, -.97);                                      // 車牌
      tube(g, chrome, .045, .06, .62, .26, .34, -.62, Math.PI / 2 - .1);                         // 排氣管
      if (old) { const spare = motoWheel(g, .23, .1, -.34, .58, -.52, true);                     // 側邊備胎
        spare.rotation.y = Math.PI / 2; wheels.push(spare);
        tube(g, chrome, .02, .02, .3, 0, 1.06, -.92, Math.PI / 2.6);                             // 後貨架
        B(g, chrome, .42, .03, .34, 0, 1.12, -.98); }
      wheels.push(motoWheel(g, .26, .13, 0, .26, .64, old), motoWheel(g, .26, .13, 0, .26, -.8, old));
    } else if (kind === 'bmw-old') {                                                             // 老BMW：水平對臥雙缸
      SP(g, body, .46, .5, .95, 0, .92, .02);                                                    // 淚滴油箱
      B(g, chrome, .47, .05, .5, 0, .98, .08);                                                   // 油箱鍍鉻飾條
      for (const sx of [-1, 1]) SP(g, mat(0xf2f2f2, .35), .03, .17, .17, sx * .235, .95, .22);   // 藍白圓徽（簡化）
      SP(g, seatM, .42, .18, .85, 0, .95, -.58);                                                  // 皮座墊
      tube(g, darkMetal, .05, .05, 1.15, 0, .62, -.1, Math.PI / 2 - .06);                        // 車架主樑
      SP(g, darkMetal, .42, .44, .55, 0, .48, .05);                                              // 引擎本體
      for (const sx of [-1, 1]) { for (let i = 0; i < 4; i++)                                    // 水平對臥汽缸散熱鰭片
          tube(g, darkMetal, .115 - i * .008, .115 - i * .008, .045, sx * (.26 + i * .055), .46, .18, 0, Math.PI / 2);
        SP(g, chrome, .1, .2, .24, sx * .47, .46, .18);                                          // 汽門蓋
        tube(g, chrome, .042, .05, 1.05, sx * .3, .3, -.45, Math.PI / 2 - .05);                   // 雙出鍍鉻排氣管
        tube(g, darkMetal, .055, .07, .34, sx * .3, .27, -.98, Math.PI / 2 - .05); }              // 魚雷尾管
      for (const sx of [-1, 1]) tube(g, chrome, .03, .03, 1.0, sx * .09, .72, .62, .42);         // 前叉雙管
      fender(g, body, .37, .07, 0, .34, .78); fender(g, body, .37, .07, 0, .34, -.85);            // 前後土除
      tube(g, chrome, .024, .024, .66, 0, 1.22, .42, 0, Math.PI / 2);                            // 把手
      for (const sx of [-1, 1]) tube(g, mat(0x1c1c20, .8), .036, .036, .16, sx * .34, 1.22, .42, 0, Math.PI / 2);
      const lampRing = new T.Mesh(new T.TorusGeometry(.13, .032, 10, 26), chrome);
      lampRing.position.set(0, 1.08, .68); g.add(lampRing);                                      // 大圓燈鍍鉻框
      SP(g, lens, .24, .24, .13, 0, 1.08, .66);                                                  // 大圓頭燈
      SP(g, chrome, .15, .07, .15, 0, 1.3, .46);                                                 // 儀表
      mirrorPair(1.24, .4, .3); signals(.92, .62, .3);
      SP(g, tailLens, .15, .11, .07, 0, .82, -1.06);
      B(g, mat(0xf4f6f8, .5), .32, .18, .025, 0, .62, -1.04);
      tube(g, darkMetal, .035, .035, .8, .16, .5, -.62, .5);                                     // 後避震
      tube(g, darkMetal, .035, .035, .8, -.16, .5, -.62, .5);
      wheels.push(motoWheel(g, .35, .13, 0, .35, .8, true), motoWheel(g, .35, .15, 0, .35, -.88, true));
    } else if (kind === 'gear') {                                                                // 檔車：街車/復古
      SP(g, body, .44, .46, .9, 0, .9, .06);                                                     // 油箱曲面
      SP(g, body, .4, .3, .5, 0, .82, .42, .3);                                                  // 油箱前緣
      B(g, mat(0x111318, .5), .2, .035, .55, 0, 1.1, .05);                                       // 油箱中線
      SP(g, seatM, .4, .17, .95, 0, .94, -.55);                                                  // 長座墊
      SP(g, body, .38, .26, .45, 0, .88, -.92, -.18);                                            // 翹尾殼
      SP(g, darkMetal, .4, .46, .6, 0, .48, -.02);                                               // 引擎
      for (let i = 0; i < 3; i++) B(g, darkMetal, .44, .035, .5, 0, .38 + i * .13, .02);         // 引擎散熱鰭
      tube(g, chrome, .04, .052, .95, .25, .36, -.5, Math.PI / 2 - .14);                         // 排氣管
      tube(g, darkMetal, .065, .08, .3, .25, .43, -.95, Math.PI / 2 - .14);                      // 尾段
      for (const sx of [-1, 1]) tube(g, chrome, .032, .032, 1.02, sx * .1, .74, .6, .4);         // 倒叉前叉
      fender(g, body, .36, .065, 0, .34, .76);
      tube(g, darkMetal, .024, .024, .64, 0, 1.2, .4, 0, Math.PI / 2);
      for (const sx of [-1, 1]) tube(g, mat(0x1c1c20, .8), .035, .035, .15, sx * .33, 1.2, .4, 0, Math.PI / 2);
      SP(g, darkMetal, .34, .3, .22, 0, 1.02, .62, .25);                                         // 頭燈罩
      SP(g, lens, .26, .17, .08, 0, 1.0, .72, .25);                                              // LED頭燈
      mirrorPair(1.22, .38, .29); signals(.88, .6, .29);
      SP(g, tailLens, .2, .09, .06, 0, .92, -1.12);
      B(g, mat(0xf4f6f8, .5), .3, .17, .025, 0, .7, -1.08).rotation.x = -.3;
      tube(g, mat(0xc8102e, .4), .04, .04, .62, 0, .62, -.55, .55);                              // 紅色後避震
      wheels.push(motoWheel(g, .34, .14, 0, .34, .78, false), motoWheel(g, .34, .17, 0, .34, -.86, false));
    } else {                                                                                     // 新速克達：流線運動風
      SP(g, body, .5, .58, 1.2, 0, .56, -.34);                                                   // 車身主殼曲面
      for (const sx of [-1, 1]) { SP(g, body, .18, .4, .85, sx * .23, .6, -.42);                 // 側殼
        const stripe = B(g, mat(0x111318, .4), .03, .09, .8, sx * .32, .66, -.4);                // 側殼拉線
        stripe.rotation.x = -.12; }
      SP(g, body, .42, .34, .62, 0, .5, .22);                                                    // 踏板龍骨
      B(g, mat(0x22242a, .85), .38, .045, .55, 0, .62, .24);                                     // 踏板墊
      const apron = SP(g, body, .54, 1.02, .34, 0, .88, .54, -.24);                              // 流線前斜板
      SP(g, mat(0x111318, .35), .3, .62, .16, 0, .82, .68, -.24);                                // 前斜板黑飾蓋
      for (const sx of [-1, 1]) { const led = B(g, lens, .17, .075, .05, sx * .16, 1.06, .7);    // 雙LED頭燈（銳利）
        led.rotation.set(-.24, sx * -.28, sx * .3);
        SP(g, amber, .08, .06, .06, sx * .27, .92, .66); }                                       // 方向燈
      const shieldGlass = SP(g, new T.MeshStandardMaterial({ color: 0x9fd4e8, roughness: .08,
        metalness: .3, transparent: true, opacity: .42 }), .44, .5, .05, 0, 1.42, .5, -.38);     // 風鏡
      SP(g, seatM, .46, .2, 1.0, 0, .92, -.42);                                                  // 階梯座墊
      SP(g, seatM, .42, .15, .42, 0, .99, -.82);
      B(g, mat(0xc8102e, .5), .34, .025, .03, 0, 1.0, -.6);                                      // 座墊紅縫線
      SP(g, body, .4, .3, .5, 0, .84, -.92, -.22);                                               // 翹尾
      const grab = new T.Mesh(new T.TorusGeometry(.17, .028, 8, 20, Math.PI), darkMetal);
      grab.position.set(0, .98, -1.02); grab.rotation.y = Math.PI / 2; g.add(grab);              // 後扶手
      SP(g, tailLens, .3, .1, .07, 0, .86, -1.13);                                               // LED尾燈
      B(g, mat(0xf4f6f8, .5), .3, .17, .025, 0, .64, -1.1).rotation.x = -.25;                    // 車牌
      tube(g, darkMetal, .035, .035, .42, 0, 1.26, .44, .28);                                    // 龍頭柱
      SP(g, body, .36, .18, .3, 0, 1.4, .42);                                                    // 龍頭殼
      B(g, mat(0x0e2a3a, .2, 0x1e90c8, .7), .2, .11, .03, 0, 1.46, .36).rotation.x = -.5;        // TFT儀表
      tube(g, darkMetal, .024, .024, .6, 0, 1.42, .38, 0, Math.PI / 2);
      for (const sx of [-1, 1]) tube(g, mat(0x1c1c20, .8), .035, .035, .15, sx * .31, 1.42, .38, 0, Math.PI / 2);
      mirrorPair(1.44, .36, .27);
      for (const sx of [-1, 1]) tube(g, chrome, .03, .03, .78, sx * .1, .62, .6, .38);           // 前叉
      fender(g, body, .33, .075, 0, .3, .66);                                                    // 前土除
      tube(g, chrome, .045, .06, .78, .27, .38, -.6, Math.PI / 2 - .18);                         // 上翹排氣管
      tube(g, darkMetal, .07, .085, .3, .27, .47, -.98, Math.PI / 2 - .18);                      // 尾段
      SP(g, darkMetal, .16, .3, .55, -.26, .42, -.62);                                           // 傳動蓋
      wheels.push(motoWheel(g, .3, .14, 0, .3, .68, false), motoWheel(g, .3, .16, 0, .3, -.84, false));
    }
    g.userData.kind = kind; g.userData.wheels = wheels;
    const eightyNine = rnd() < .2;                                                               // 八加九改車
    if (eightyNine) { tube(g, chrome, .07, .085, .78, .32, .36, -.66, Math.PI / 2 - .2);         // 大排氣管
      tube(g, mat(0x1c1c20, .5), .095, .11, .2, .32, .44, -1.04, Math.PI / 2 - .2);
      const pl = B(g, mat(0xf4f6f8, .5), .34, .18, .03, 0, .66, -1.0); pl.rotation.x = -.85;     // 翹牌
      g.userData.eightyNine = true; }
    if (opt.rider !== false) { const r = new T.Group(); r.position.set(0, .82, -.34); g.add(r);
      const shirt = shirtMat(eightyNine ? pick([0x1c1c20, 0xf2f2f2]) : pick(shirtCols)),
        pants = mat(pick([0x2b3a55, 0x333333, 0x6b7c8d]), .9);
      const skin = mat(pick(skinTones), .62);
      const tattoo = mat(0x2c3e50, .75);                                                         // 刺青袖套
      const torso = new T.Mesh(capG, shirt); torso.scale.set(.46, .32, .3);
      torso.position.set(0, .42, .02); torso.rotation.x = .14; r.add(torso);                     // 前傾騎姿
      for (const sx of [-1, 1]) { const sh = new T.Group(); sh.position.set(sx * .26, .62, .06); r.add(sh);
        limb(sh, eightyNine ? tattoo : shirt, .075, .3, 0, -.14, 0); sh.rotation.x = -.95; sh.rotation.z = sx * .18;
        const el = new T.Group(); el.position.y = -.3; sh.add(el);
        limb(el, eightyNine ? tattoo : skin, .058, .26, 0, -.11, 0); el.rotation.x = -.3;        // 刺青包手
        const hand = new T.Mesh(sphHi, skin); hand.scale.set(.085, .1, .09);
        hand.position.y = -.28; el.add(hand);
        const hip = new T.Group(); hip.position.set(sx * .13, .14, .05); r.add(hip);
        limb(hip, pants, .085, .42, 0, -.2, 0); hip.rotation.x = -1.25;                          // 大腿前伸
        const knee = new T.Group(); knee.position.y = -.42; hip.add(knee);
        limb(knee, pants, .065, .4, 0, -.19, 0); knee.rotation.x = 1.15;                         // 小腿下垂踏板
        if (opt.slippers) { B(knee, mat(0x2456a6, .7), .1, .035, .27, 0, -.42, .07);             // 藍白拖
          B(knee, M.white, .1, .02, .1, 0, -.4, .14); }
        else B(knee, mat(0xf2f2f2, .55), .11, .09, .29, 0, -.4, .06); }
      C(r, skin, .07, .13, 0, .78, .08);                                                         // 脖子
      const hd = head(r, { helmet: pick(scooterCols), mask: rnd() < .3 });
      hd.position.set(0, .98, .1); hd.rotation.x = .08;
      if (rnd() < .35) { const bp = B(r, mat(pick(shirtCols), .8), .34, .42, .17, 0, .44, -.24); // 背包
        bp.rotation.x = .14; }
      g.userData.rider = r; }
    if (opt.drink !== false && rnd() < .75) { const d = new T.Group(); d.position.set(.18, .72, .38); g.add(d); // 掛鉤手搖飲
      C(d, mat(pick([0xf7e8c9, 0xd9f2e2, 0xffe0ec]), .4), .06, .19, 0, 0, 0);
      C(d, M.red, .012, .22, .02, .16, 0, .3); }
    if (opt.bento) { const b = new T.Group(); b.position.set(0, 1.02, .18); g.add(b);
      B(b, mat(0xf5ead2), .34, .07, .26, 0, 0, 0); B(b, mat(0xd98e4a), .3, .05, .2, 0, .06, 0);
      B(b, M.cream, .02, .02, .3, .08, .14, .05).rotation.x = -.5;
      g.userData.bento = b; b.visible = false; }
    return g; }
  // 車輛精緻化：台灣常見車款氛圍（房車/掀背/SUV/計程車/小貨車），烤漆反射/車燈/輪圈/車牌/門線
  function plateTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d'); g.fillStyle = '#f4f6f8'; g.fillRect(0, 0, 256, 128);
    g.strokeStyle = '#2456a6'; g.lineWidth = 8; g.strokeRect(6, 6, 244, 116);
    g.fillStyle = '#16324f'; g.font = '900 62px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const L = 'ABCDEFGHJKLMNPRSTUVWXYZ';
    g.fillText(L[Math.floor(rnd() * 23)] + L[Math.floor(rnd() * 23)] + L[Math.floor(rnd() * 23)] + '-' +
      (1000 + Math.floor(rnd() * 9000)), 128, 68);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  function wheel(parent, r, w, px, py, pz) { const g = new T.Group(); g.position.set(px, py, pz); parent.add(g);
    C(g, M.black, r, w, 0, 0, 0, 0, Math.PI / 2);                                                // 輪胎
    C(g, mat(0xc8ccd4, .25), r * .58, w + .02, 0, 0, 0, 0, Math.PI / 2);                        // 輪圈
    C(g, mat(0x555b63, .35), r * .2, w + .05, 0, 0, 0, 0, Math.PI / 2);                         // 輪轂
    for (let i = 0; i < 5; i++) { const sp = B(g, mat(0x9aa1a9, .3), w + .04, r * .95, r * .16, 0, 0, 0);
      sp.rotation.x = i * Math.PI / 5; }                                                         // 輻條
    return g; }
  function car(parent, color, px, py, pz, ry) { const g = new T.Group();
    g.position.set(px, py, pz); g.rotation.y = ry || 0; parent.add(g);
    const kind = pick(['sedan', 'sedan', 'hatch', 'suv', 'taxi', 'pickup']);
    const paint = new T.MeshStandardMaterial({ color: kind === 'taxi' ? 0xf2c14e :
      (color || pick([0xd8d8dc, 0xf2f2f2, 0x22242a, 0x8a8f96, 0x2456a6, 0xc8102e, 0x3a4a63, 0x7a1f2b])),
      roughness: .22, metalness: .65, envMapIntensity: 1.3 });                                  // 烤漆反射
    const H = kind === 'suv' ? .78 : .62, L = kind === 'pickup' ? 4.9 : 4.4;
    B(g, paint, 1.82, H, L, 0, .34 + H / 2, 0);                                                  // 車身
    const hood = B(g, paint, 1.7, .16, 1.15, 0, .34 + H + .02, L / 2 - .62); hood.rotation.x = .1; // 引擎蓋線條
    B(g, paint, 1.84, .22, .3, 0, .42, L / 2 - .05); B(g, paint, 1.84, .22, .3, 0, .42, -L / 2 + .05); // 保險桿
    if (kind === 'pickup') { B(g, M.glass, 1.62, .58, 1.5, 0, 1.24, .95);
      B(g, paint, 1.7, .1, 1.6, 0, 1.58, .95);
      B(g, mat(0x2c2f34, .8), 1.66, .42, 2.1, 0, .82, -1.25); }                                 // 貨斗
    else { const cabL = kind === 'hatch' ? 2.5 : kind === 'suv' ? 2.7 : 2.2;
      B(g, M.glass, 1.62, .56, cabL, 0, .34 + H + .3, kind === 'sedan' || kind === 'taxi' ? -.18 : -.42);
      B(g, paint, 1.68, .09, cabL * .82, 0, .34 + H + .62, kind === 'sedan' || kind === 'taxi' ? -.18 : -.42); // 車頂
      for (const sx of [-1, 1]) for (const pz2 of [cabL / 2 - .1, -cabL / 2 + .1])
        B(g, paint, .07, .56, .09, sx * .8, .34 + H + .3, pz2 + (kind === 'sedan' || kind === 'taxi' ? -.18 : -.42)); } // ABC柱
    if (kind === 'taxi') { B(g, mat(0xfff3c4, .4, 0xffdd88, .8), .72, .2, .34, 0, 1.72, -.18);
      sign(g, 'TAXI', '#f2c14e', '#1c1c20', .68, .18, 0, 1.72, .0, 0); }
    B(g, mat(0x1c1e22, .5), 1.1, .22, .07, 0, .62, L / 2 + .1);                                 // 水箱護罩
    for (const sx of [-1, 1]) {
      B(g, mat(0xfff6d8, .18, 0xffe9a8, 1.1), .46, .17, .07, sx * .62, .76, L / 2 + .1);        // 頭燈
      B(g, mat(0xbfe8ff, .2, 0x9fd8ff, .9), .46, .05, .07, sx * .62, .88, L / 2 + .1);          // 日行燈
      B(g, mat(0xff2233, .25, 0xff2233, .9), .5, .15, .07, sx * .6, .78, -L / 2 - .1);          // 尾燈
      B(g, paint, .2, .13, .1, sx * .98, 1.08, .78);                                            // 後視鏡
      B(g, mat(0x14161a, .6), .03, .035, 2.5, sx * .92, .82, -.1);                              // 車門腰線
      B(g, mat(0x14161a, .6), .03, .5, .035, sx * .92, .68, .42);                               // 車門縫
      B(g, mat(0xc8ccd4, .35), .04, .045, .3, sx * .93, .92, .1);                               // 門把
      wheel(g, .34, .24, sx * .82, .34, L / 2 - .78); wheel(g, .34, .24, sx * .82, .34, -L / 2 + .78); }
    const plateM = new T.MeshBasicMaterial({ map: plateTex() });
    for (const [pz2, ry2] of [[L / 2 + .16, 0], [-L / 2 - .16, Math.PI]]) {
      const pl = new T.Mesh(new T.PlaneGeometry(.62, .31), plateM);
      pl.position.set(0, .5, pz2); pl.rotation.y = ry2; g.add(pl); }                             // 車牌
    C(g, mat(0x8a8f96, .35), .055, .3, .62, .28, -L / 2 - .08, 0, Math.PI / 2);                 // 排氣管
    return g; }
  function driverIn(g, px, py, pz, shirt) { const d = new T.Group(); d.position.set(px, py, pz); g.add(d);
    const torso = new T.Mesh(capG, shirtMat(shirt || pick(shirtCols)));
    torso.scale.set(.46, .32, .3); torso.position.y = .34; d.add(torso);                            // 駕駛軀幹
    for (const sx of [-1, 1]) { const arm = limb(d, mat(pick(skinTones), .62), .06, .34, sx * .26, .42, .18);
      arm.rotation.x = -1.05; }                                                                     // 手握方向盤
    const hd = head(d, {}); hd.position.y = .92; return d; }                                        // 駕駛有臉
  function truck(parent) { const g = new T.Group(); parent.add(g);
    const cab = new T.MeshStandardMaterial({ color: pick([0x2456a6, 0xd8d8dc, 0xc8102e, 0x2e7d46, 0xf2f2f2]),
      roughness: .28, metalness: .5, envMapIntensity: 1.15 });
    B(g, cab, 2.4, 2.2, 2.2, 0, 1.7, 4.6); driverIn(g, -.55, 1.05, 5.05); B(g, M.glass, 2.2, .9, .1, 0, 2.2, 5.72);
    B(g, mat(0x1c1e22, .5), 1.7, .5, .08, 0, 1.05, 5.72);                                       // 護罩
    for (const sx of [-1, 1]) { B(g, mat(0xfff6d8, .2, 0xffe9a8, 1), .42, .3, .08, sx * .88, 1.15, 5.72);
      B(g, cab, .14, .5, .08, sx * 1.32, 2.25, 5.3); }                                          // 頭燈+後視鏡
    const cont = mat(pick([0xb23a2e, 0x2a5d9c, 0x2f7d4a, 0xe08a1e, 0x1f8a8a]), .6);
    B(g, cont, 2.5, 2.6, 8.6, 0, 2.1, -.6);
    for (let i = 0; i < 9; i++) B(g, M.dark, 2.54, 2.62, .12, 0, 2.1, -4.4 + i * .95);
    for (const wz of [4.6, 2.2, -2.6, -4.2]) for (const wx of [-1.05, 1.05]) wheel(g, .52, .36, wx, .52, wz);
    const pl = new T.Mesh(new T.PlaneGeometry(.72, .36), new T.MeshBasicMaterial({ map: plateTex() }));
    pl.position.set(0, .62, 5.76); g.add(pl);
    return g; }
  // 公車滿版廣告：車身彩繪貼圖（虛構在地廣告）＋車窗帶/路線牌/車牌
  function busAdTex() { const ads = [
      ['珍奶半糖去冰', '這是信仰', '#ff8fab', '#7a0a3a'], ['鹽酥雞加九層塔', '夜市必吃', '#ffd23f', '#7a2a0a'],
      ['港都向前行', '高雄發大財', '#2ec4b6', '#063a36'], ['愛河之心', '夜遊港都', '#7fd4ff', '#0b2a4a'],
      ['旗津渡輪五分鐘', '海鮮吃到飽', '#a8e063', '#1d4a12']];
    const [t1, t2, bg, fg] = pick(ads);
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
    const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 1024, 256);
    g.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(90 + i * 150, 210, 62, 0, 7); g.fill(); }
    g.fillStyle = fg; g.textAlign = 'center';
    g.font = '900 92px "Noto Sans TC",sans-serif'; g.fillText(t1, 512, 118);
    g.font = '700 54px "Noto Sans TC",sans-serif'; g.fillText(t2, 512, 196);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  function bus(parent) { const g = new T.Group(); parent.add(g);
    const bodyM = new T.MeshStandardMaterial({ color: 0xe8ecef, roughness: .35, metalness: .35, envMapIntensity: 1.1 });
    B(g, bodyM, 2.55, 2.9, 10.6, 0, 1.95, 0);
    driverIn(g, -.72, 1.25, 4.55); B(g, M.glass, 2.3, 1.05, .1, 0, 2.45, 5.32);                  // 駕駛＋前擋
    sign(g, pick(['幹線', '紅線', '橘線', '港都幹線']), '#1c1c20', '#ffd23f', 1.7, .42, 0, 3.18, 5.36, 0); // 路線牌
    const adM = new T.MeshStandardMaterial({ map: busAdTex(), roughness: .42, metalness: .15 });
    for (const sx of [-1, 1]) { const ad = new T.Mesh(new T.PlaneGeometry(10.4, 2.2), adM);
      ad.position.set(sx * 1.29, 1.75, 0); ad.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(ad); // 滿版廣告
      B(g, M.glass, .06, .72, 9.6, sx * 1.3, 2.78, 0);                                          // 車窗帶
      B(g, mat(0xfff6d8, .2, 0xffe9a8, 1), .44, .3, .08, sx * .88, .95, 5.32);
      B(g, mat(0xff2233, .25, 0xff2233, .9), .4, .42, .08, sx * .92, 1.25, -5.32);
      wheel(g, .52, .34, sx * 1.08, .52, 3.6); wheel(g, .52, .34, sx * 1.08, .52, -3.4); }
    const pl = new T.Mesh(new T.PlaneGeometry(.72, .36), new T.MeshBasicMaterial({ map: plateTex() }));
    pl.position.set(0, .62, 5.36); g.add(pl);
    return g; }
  // ---------- 路面貼花材質（爛柏油/垃圾痕跡） ----------
  function decalTex(draw) { const c = document.createElement('canvas'); c.width = c.height = 256;
    draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  function blob(g, cx, cy, r, fill) { g.fillStyle = fill; g.beginPath();
    for (let i = 0; i <= 10; i++) { const a = i / 10 * 6.283, rr = r * (.65 + rnd() * .5);
      const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * .75;
      i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.fill(); }
  const texPothole = decalTex(g => { blob(g, 128, 128, 105, 'rgba(18,17,16,.92)');
    blob(g, 128, 128, 78, 'rgba(5,5,6,.95)'); blob(g, 112, 112, 42, 'rgba(40,36,32,.9)');
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${120 + rnd() * 80},${110 + rnd() * 70},${95 + rnd() * 60},.8)`;
      g.fillRect(40 + rnd() * 176, 55 + rnd() * 146, 3 + rnd() * 5, 3 + rnd() * 4); }
    g.strokeStyle = 'rgba(10,10,10,.85)'; g.lineWidth = 4;
    for (let i = 0; i < 7; i++) { g.beginPath(); let px = 128, py = 128; g.moveTo(px, py);
      const a = rnd() * 6.283; for (let k = 0; k < 4; k++) { px += Math.cos(a + (rnd() - .5)) * 34; py += Math.sin(a + (rnd() - .5)) * 26; g.lineTo(px, py); } g.stroke(); } });
  const texPatch = decalTex(g => { g.fillStyle = 'rgba(22,22,26,.94)'; g.fillRect(18, 48, 220, 160);
    g.strokeStyle = 'rgba(8,8,10,.95)'; g.lineWidth = 9; g.strokeRect(18, 48, 220, 160);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${70 + rnd() * 70},${70 + rnd() * 65},${75 + rnd() * 60},.55)`;
      g.fillRect(24 + rnd() * 208, 54 + rnd() * 148, 3, 3); }
    g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 3; g.beginPath();
    g.moveTo(30, 128); g.lineTo(110, 118); g.lineTo(180, 136); g.lineTo(232, 124); g.stroke(); });
  const texCrack = decalTex(g => { g.strokeStyle = 'rgba(12,12,13,.9)';
    for (let i = 0; i < 9; i++) { g.lineWidth = 2 + rnd() * 4; g.beginPath();
      let px = rnd() * 256, py = 0; g.moveTo(px, py);
      while (py < 256) { px += (rnd() - .5) * 46; py += 26 + rnd() * 30; g.lineTo(px, py); } g.stroke(); } });
  const texPuddle = decalTex(g => { const gr = g.createRadialGradient(110, 105, 12, 128, 128, 118);
    gr.addColorStop(0, 'rgba(190,225,255,.85)'); gr.addColorStop(.55, 'rgba(90,150,205,.72)');
    gr.addColorStop(1, 'rgba(50,90,140,0)'); blob(g, 128, 128, 112, gr);
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(96, 96, 42, 13, -.5, 0, 7); g.fill(); });
  const texWorn = decalTex(g => { g.fillStyle = 'rgba(240,240,235,.78)'; g.fillRect(104, 8, 48, 240);
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 420; i++) g.fillRect(96 + rnd() * 64, rnd() * 256, 3 + rnd() * 9, 2 + rnd() * 7);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'rgba(30,30,32,.55)'; g.fillRect(118, 0, 20, 256); });
  const texRut = decalTex(g => { for (const cx of [66, 190]) { const gr = g.createLinearGradient(cx - 34, 0, cx + 34, 0);
      gr.addColorStop(0, 'rgba(15,15,16,0)'); gr.addColorStop(.5, 'rgba(15,15,16,.82)'); gr.addColorStop(1, 'rgba(15,15,16,0)');
      g.fillStyle = gr; g.fillRect(cx - 34, 0, 68, 256); }
    g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = 3;
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(rnd() * 256, 0); g.lineTo(rnd() * 256, 256); g.stroke(); } });
  const texSpit = decalTex(g => { blob(g, 128, 128, 62, 'rgba(196,178,120,.55)');
    blob(g, 118, 118, 34, 'rgba(224,210,150,.65)'); blob(g, 150, 142, 22, 'rgba(170,150,95,.5)'); });
  const texOil = decalTex(g => { blob(g, 128, 128, 96, 'rgba(10,10,14,.8)');
    blob(g, 110, 110, 52, 'rgba(70,60,110,.45)'); blob(g, 152, 140, 36, 'rgba(40,90,90,.4)'); });
  const texBetel = decalTex(g => { blob(g, 128, 128, 58, 'rgba(122,10,24,.72)');                 // 檳榔汁紅痕
    blob(g, 116, 118, 32, 'rgba(160,18,36,.78)'); blob(g, 152, 146, 20, 'rgba(90,6,18,.7)');
    for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(140,14,30,.65)';
      g.beginPath(); g.arc(70 + rnd() * 120, 70 + rnd() * 120, 2 + rnd() * 5, 0, 7); g.fill(); } });
  // ---------- 沿真實路網散布貼花（港區/工業區更爛） ----------
  const edges = KH.edges().filter(e => e.L > 40 && !e.closed);
  function edgePoint(e, s, lat) { const q = KH.ePt(e, s, {}); const rx = -q.tz, rz = q.tx;
    return { x: q.x + rx * lat, z: q.z + rz * lat, tx: q.tx, tz: q.tz }; }
  function isPort(e) { const q = KH.ePt(e, e.L / 2, {}); const p = KH.player();
    return /港|漁|貨櫃|中山四|沿海|工業/.test(e.zh || '') || q.z < LL(120.3, 22.612)[1]; }
  const decalSets = { pothole: [], patch: [], crack: [], puddle: [], worn: [], rut: [], spit: [], oil: [], betel: [] };
  for (let i = 0; i < 900; i++) { const e = pick(edges); const port = isPort(e);
    const s = 8 + rnd() * (e.L - 16), lat = (rnd() - .5) * 9;
    const pt = edgePoint(e, s, lat); const yaw = Math.atan2(pt.tx, pt.tz);
    const r = rnd();
    if (port && r < .34) decalSets.rut.push([pt, yaw, 5.5, 13]);
    else if (r < (port ? .52 : .2)) { decalSets.pothole.push([pt, yaw, 1.6 + rnd() * 1.8, 1.4 + rnd() * 1.5]);
      potholes.push({ x: pt.x, z: pt.z, cool: 0 }); }
    else if (r < .42) decalSets.patch.push([pt, yaw, 3.4 + rnd() * 2.6, 4.5 + rnd() * 4]);
    else if (r < .6) decalSets.crack.push([pt, yaw, 2.6 + rnd() * 2, 4 + rnd() * 4]);
    else if (r < .72) decalSets.puddle.push([pt, yaw, 2.6 + rnd() * 3.4, 2 + rnd() * 2.6]);
    else if (r < .84) decalSets.worn.push([pt, yaw, 1.1, 5 + rnd() * 5]);
    else if (r < .9) decalSets.oil.push([pt, yaw, 2 + rnd() * 2, 2 + rnd() * 2]);
    else if (r < .96) decalSets.betel.push([edgePoint(e, s, (rnd() < .5 ? -1 : 1) * (4.8 + rnd() * 2.2)), yaw, .9 + rnd() * .9, .9 + rnd() * .9]);
    else decalSets.spit.push([edgePoint(e, s, (rnd() < .5 ? -1 : 1) * (5.6 + rnd() * 1.6)), yaw, .8 + rnd() * .7, .8 + rnd() * .7]); }
  const texMap = { pothole: texPothole, patch: texPatch, crack: texCrack, puddle: texPuddle,
    worn: texWorn, rut: texRut, spit: texSpit, oil: texOil, betel: texBetel };
  const planeG = new T.PlaneGeometry(1, 1); planeG.rotateX(-Math.PI / 2);
  const dummy = new T.Object3D();
  for (const k in decalSets) { const list = decalSets[k]; if (!list.length) continue;
    const im = new T.InstancedMesh(planeG, new T.MeshBasicMaterial({ map: texMap[k], transparent: true,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), list.length);
    list.forEach(([pt, yaw, sx, sz], i) => { dummy.position.set(pt.x, gH(pt.x, pt.z) + .07, pt.z);
      dummy.rotation.set(0, yaw + (k === 'spit' || k === 'puddle' ? rnd() * 6.28 : 0), 0);
      dummy.scale.set(sx, 1, sz); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
    im.renderOrder = 2; im.frustumCulled = false; root.add(im); }
  // ---------- 街頭垃圾實體：煙蒂/手搖飲杯/滿出垃圾桶/垃圾袋 ----------
  function scatterOnRoad(n, latMin, latMax) { const out = [];
    for (let i = 0; i < n; i++) { const e = pick(edges); const s = 6 + rnd() * (e.L - 12);
      const lat = (rnd() < .5 ? -1 : 1) * (latMin + rnd() * (latMax - latMin));
      out.push(edgePoint(e, s, lat)); } return out; }
  const buttIM = new T.InstancedMesh(new T.CylinderGeometry(.022, .022, .11, 5),
    mat(0xe8dcc0), 260);
  scatterOnRoad(260, 4.6, 7.4).forEach((pt, i) => { dummy.position.set(pt.x, gH(pt.x, pt.z) + .05, pt.z);
    dummy.rotation.set(Math.PI / 2, 0, rnd() * 6.28); dummy.scale.set(1, 1, 1);
    dummy.updateMatrix(); buttIM.setMatrixAt(i, dummy.matrix); });
  buttIM.frustumCulled = false; root.add(buttIM);
  const cupIM = new T.InstancedMesh(new T.CylinderGeometry(.075, .055, .2, 8),
    new T.MeshStandardMaterial({ roughness: .5 }), 150);
  const cupCols = [0xf7e8c9, 0xd9f2e2, 0xffe0ec, 0xcfe8ff, 0xfff3c4].map(c => new T.Color(c));
  scatterOnRoad(150, 4.8, 7.6).forEach((pt, i) => { const lying = rnd() < .6;
    dummy.position.set(pt.x, gH(pt.x, pt.z) + (lying ? .07 : .1), pt.z);
    dummy.rotation.set(lying ? Math.PI / 2 : 0, rnd() * 6.28, 0); dummy.scale.set(1, 1, 1);
    dummy.updateMatrix(); cupIM.setMatrixAt(i, dummy.matrix); cupIM.setColorAt(i, pick(cupCols)); });
  cupIM.frustumCulled = false; root.add(cupIM);
  const bagIM = new T.InstancedMesh(sphG, mat(0x17181c, .55), 170);
  let bagI = 0;
  scatterOnRoad(56, 6.2, 7.8).forEach(pt => { const y = gH(pt.x, pt.z);
    const bin = new T.Group(); bin.position.set(pt.x, y, pt.z); root.add(bin);
    C(bin, mat(0x2e6b4f), .34, .85, 0, .43, 0); C(bin, M.dark, .37, .1, 0, .88, 0);
    S(bin, mat(0x23242a, .6), .3, 0, .95, 0, .72);                       // 滿出來
    for (let k = 0; k < 3 && bagI < 170; k++) { const bx = pt.x + (rnd() - .5) * 1.7, bz = pt.z + (rnd() - .5) * 1.7;
      dummy.position.set(bx, gH(bx, bz) + .3, bz); dummy.rotation.set(0, rnd() * 6.28, 0);
      const sc = .75 + rnd() * .55; dummy.scale.set(sc, sc * .82, sc);
      dummy.updateMatrix(); bagIM.setMatrixAt(bagI++, dummy.matrix); } });
  bagIM.count = bagI; bagIM.frustumCulled = false; root.add(bagIM);
  // ---------- 燈串（夜市/市集） ----------
  function lanternString(cx, cz, yaw, len, h) { const g = new T.Group();
    g.position.set(cx, gH(cx, cz), cz); g.rotation.y = yaw; root.add(g);
    const cols = [0xff3b30, 0xffb020, 0xff5fa8, 0x2ef2ff, 0xffd23f];
    for (let sLine = -len / 2; sLine <= len / 2; sLine += 9) {
      for (let i = 0; i <= 8; i++) { const t = i / 8, lx = -5.4 + t * 10.8;
        const ly = h - Math.sin(t * Math.PI) * .85;
        S(g, mat(cols[(i + Math.round(sLine)) % cols.length < 0 ? 0 : (i + Math.abs(Math.round(sLine))) % cols.length],
          .4, cols[i % cols.length], 1.15), .21, lx, ly, sLine, 1.18); } }
    return g; }
  function marketStalls(cx, cz, yaw, rows, per, label, bg, fg) { const g = new T.Group();
    g.position.set(cx, gH(cx, cz), cz); g.rotation.y = yaw; root.add(g);
    const awn = [0xc8102e, 0x2456a6, 0x2e7d46, 0xe08a1e, 0x8a4b9e, 0x1f8a8a];
    for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) {
      const px = (i - (per - 1) / 2) * 3.4, pz = (r - (rows - 1) / 2) * 6.4;
      B(g, mat(0x6b4a2f), 2.7, 1.05, 1.7, px, .55, pz);
      const roof = B(g, mat(awn[(r * per + i) % awn.length], .7), 3.1, .12, 2.3, px, 2.45, pz);
      roof.rotation.x = (r % 2 ? -1 : 1) * .16;
      for (const sx of [-1.35, 1.35]) C(g, M.grey, .045, 2.4, px + sx, 1.2, pz + (r % 2 ? -1 : 1) * .95);
      B(g, mat(0xfff2b0, .3, 0xffcc55, 1.2), 2.2, .1, .1, px, 2.18, pz + (r % 2 ? -1 : 1) * 1.02);
      for (let k = 0; k < 4; k++) S(g, mat(pick([0xff8c42, 0xffd23f, 0x7ac74f, 0xff5a5a])), .17,
        px - .9 + k * .6, 1.22, pz + (rnd() - .5) * .8); }
    if (label) { sign(g, label, bg || '#7a0a18', fg || '#ffd200', Math.min(17, per * 1.7), 2.1, 0, 4.1, -(rows * 3.2 + 1.6), 0);
      for (const sx of [-6.5, 6.5]) C(g, M.red, .16, 4.2, sx, 2.1, -(rows * 3.2 + 1.6)); }
    return g; }
  function crowd(cx, cz, n, spread, yaw) { // 人潮（instanced 身體+頭+五官+手臂，上下彈跳；遠看也不能無臉）
    const bodyIM = new T.InstancedMesh(new T.CapsuleGeometry(.24, .78, 3, 8),
      new T.MeshStandardMaterial({ roughness: .85 }), n);
    const headIM = new T.InstancedMesh(sphHi, new T.MeshStandardMaterial({ roughness: .62 }), n);
    const hairIM = new T.InstancedMesh(sphHi, new T.MeshStandardMaterial({ roughness: .92 }), n);
    const legIM = new T.InstancedMesh(capG, new T.MeshStandardMaterial({ roughness: .9 }), n);
    const armIM = new T.InstancedMesh(capG, new T.MeshStandardMaterial({ roughness: .85 }), n * 2);
    const eyeIM = new T.InstancedMesh(sphHi, mat(0xffffff, .35), n * 2);
    const pupilIM = new T.InstancedMesh(sphHi, mat(0x1a120c, .3), n * 2);
    const browIM = new T.InstancedMesh(boxG, mat(0x2b1d16, .9), n * 2);
    const noseIM = new T.InstancedMesh(sphHi, mat(0xc98f66, .62), n);
    const mouthIM = new T.InstancedMesh(boxG, mat(0xa34a42, .55), n);
    const cheekIM = new T.InstancedMesh(sphHi, mat(0xe89a7e, .8), n * 2);
    const earIM = new T.InstancedMesh(sphHi, new T.MeshStandardMaterial({ roughness: .62 }), n * 2);
    const maskIM = new T.InstancedMesh(boxG, new T.MeshStandardMaterial({ roughness: .9 }), n);
    const glassesIM = new T.InstancedMesh(boxG, mat(0x1c1c20, .4), n);
    const base = [];
    for (let i = 0; i < n; i++) { const a = rnd() * 6.283, rr = Math.sqrt(rnd()) * spread;
      const px = cx + Math.cos(a) * rr * 1.5, pz = cz + Math.sin(a) * rr;
      const shirtC = pick(shirtCols), skinC = pick(skinTones);
      base.push({ x: px, z: pz, y: gH(px, pz), ph: rnd() * 6.28, drink: rnd() < .6, sc: .94 + rnd() * .1,
        mask: rnd() < .32, glasses: rnd() < .34 });
      maskIM.setColorAt(i, new T.Color(pick([0xbfe3f2, 0xf2f2f2, 0xffd9e8, 0xd9f2e2, 0x333333])));
      bodyIM.setColorAt(i, new T.Color(shirtC));
      armIM.setColorAt(i * 2, new T.Color(shirtC)); armIM.setColorAt(i * 2 + 1, new T.Color(shirtC));
      headIM.setColorAt(i, new T.Color(skinC));
      earIM.setColorAt(i * 2, new T.Color(skinC)); earIM.setColorAt(i * 2 + 1, new T.Color(skinC));
      hairIM.setColorAt(i, new T.Color(pick(hairCols)));
      legIM.setColorAt(i, new T.Color(pick([0x2b3a55, 0x444444, 0x6b7c8d, 0x1c1c20]))); }
    for (const im of [bodyIM, headIM, hairIM, legIM, armIM, eyeIM, pupilIM, browIM, noseIM, mouthIM, cheekIM, earIM, maskIM, glassesIM]) {
      im.frustumCulled = false; root.add(im); }
    anim.crowd = anim.crowd || [];
    anim.crowd.push({ bodyIM, headIM, hairIM, legIM, armIM, eyeIM, pupilIM, browIM, noseIM, mouthIM, cheekIM, earIM, maskIM, glassesIM, base });
    return base; }
  function tower(lon, lat, w, d, h, color, label, bg, fg, lit) { const p = at(lon, lat); const g = new T.Group();
    g.position.set(p.x, p.y, p.z); root.add(g);
    B(g, mat(color, .32), w, h, d, 0, h / 2, 0);
    B(g, M.glass, w * .92, h * .94, .3, 0, h / 2, d / 2 + .1);
    B(g, M.glass, w * .92, h * .94, .3, 0, h / 2, -d / 2 - .1);
    if (label) sign(g, label, bg || '#0b2a4a', fg || '#ffffff', Math.min(w * .9, 26), 4.2, 0, h - 4, d / 2 + .35, 0);
    if (lit) { const cols = Math.floor(w / 2.2), rows = Math.floor(h / 3.1);
      const im = new T.InstancedMesh(planeG, new T.MeshBasicMaterial({ color: 0xffd98a, side: T.DoubleSide }), cols * rows * 2);
      let idx = 0; const warm = [new T.Color(0xffd98a), new T.Color(0xfff3c4), new T.Color(0xbfe3ff)];
      for (const side of [1, -1]) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (rnd() < .22) continue;
        dummy.position.set(p.x - w / 2 + 1.4 + c * 2.2, p.y + 2.4 + r * 3.1, p.z + side * (d / 2 + .28));
        dummy.rotation.set(0, side > 0 ? 0 : Math.PI, 0); dummy.scale.set(1.25, 1, 1.7);
        // planeG 已 rotateX，改用直立面：以 scale.y 表高度需另行處理 → 用 rotation 補正
        dummy.rotation.set(Math.PI / 2, 0, 0); dummy.scale.set(1.25, 1.7, 1);
        dummy.updateMatrix(); if (idx < cols * rows * 2) { im.setMatrixAt(idx, dummy.matrix);
          im.setColorAt(idx, pick(warm)); idx++; } }
      im.count = idx; im.frustumCulled = false; root.add(im); }
    return g; }
  // ---------- 2027 地標與場景 ----------
  const P = {
    liuhe: at(120.3010, 22.6320), ruifeng: at(120.2996, 22.6660), pier2: at(120.2818, 22.6205),
    formosa: at(120.3021, 22.6314), arena: at(120.3023, 22.6697), hanshin: at(120.3018, 22.6690),
    esky: at(120.3052, 22.6572), costco: at(120.3068, 22.6538), fubon: at(120.3038, 22.6558),
    stadium: at(120.2925, 22.7043), grand: at(120.3480, 22.6520), guoling: at(120.3560, 22.6490),
    nong16: at(120.3042, 22.6562), renwu: at(120.3500, 22.6850), zuoying: at(120.2900, 22.6850),
    dragon: at(120.2925, 22.6852), tsmc: at(120.3100, 22.7050), asia: at(120.2840, 22.6185),
    station: at(120.3025, 22.6394), tower85: at(120.3005, 22.6116), love: at(120.2910, 22.6275),
  };
  lanternString(P.liuhe.x, P.liuhe.z, Math.PI / 2, 64, 6.4);
  lanternString(P.ruifeng.x, P.ruifeng.z, 0, 54, 6.2);
  marketStalls(P.arena.x + 26, P.arena.z + 20, .4, 2, 7, '巨蛋市集', '#123a6b', '#ffffff');
  marketStalls(P.pier2.x + 14, P.pier2.z - 10, -.3, 3, 8, '駁二文創市集', '#1c1c20', '#ffd23f');
  crowd(P.pier2.x + 14, P.pier2.z - 6, 90, 17); crowd(P.arena.x + 26, P.arena.z + 24, 55, 14);
  crowd(P.ruifeng.x, P.ruifeng.z, 70, 20); crowd(P.liuhe.x, P.liuhe.z, 60, 16);
  // 漢神巨蛋（蛋形）＋義享天地＋好市多＋富邦BOT 48層
  { const g = new T.Group(); g.position.set(P.arena.x, P.arena.y, P.arena.z); root.add(g);
    const egg = S(g, mat(0xdfe6ee, .28), 30, 0, 13, 0, .62); egg.scale.x = 78; egg.scale.z = 58;
    for (let i = 0; i < 5; i++) { const ring = new T.Mesh(new T.TorusGeometry(30 - i * 2.4, .32, 6, 40),
      mat(0x2ef2ff, .3, 0x18b7cc, .9)); ring.rotation.x = Math.PI / 2;
      ring.position.y = 6 + i * 5.2; ring.scale.set(1.3, .97, 1); g.add(ring); }
    sign(g, '漢神巨蛋', '#123a6b', '#ffffff', 30, 5.4, 0, 10, 30.4, 0); }
  tower(120.3052, 22.6572, 34, 26, 74, 0x3a4a63, '義享天地', '#101820', '#ffd23f', true);
  { const p = P.costco, g = new T.Group(); g.position.set(p.x, p.y, p.z); root.add(g);
    B(g, mat(0xe8e4da, .7), 52, 13, 38, 0, 6.5, 0); B(g, mat(0x2456a6, .6), 52.4, 2.6, 38.4, 0, 12.4, 0);
    sign(g, '好市多 COSTCO', '#ffffff', '#c8102e', 34, 5.6, 0, 8.6, 19.4, 0);
    for (let i = 0; i < 14; i++) car(g, null, -22 + (i % 7) * 7.2, 0, 27 + Math.floor(i / 7) * 7, Math.PI / 2); }
  tower(120.3038, 22.6558, 30, 24, 168, 0x5b7fa6, '富邦BOT', '#0b2a4a', '#7fd8ff', true);
  tower(120.3100, 22.7050, 66, 40, 26, 0xdfe3e8, '台積電', '#ffffff', '#c8102e', true);
  tower(120.2840, 22.6185, 44, 22, 34, 0x8a6f4d, '亞灣棧庫', '#1c1c20', '#ffd23f', true);
  // 世運主場館演唱會：螺旋屋頂＋散場人潮＋接駁車＋攤販
  { const p = P.stadium, g = new T.Group(); g.position.set(p.x, p.y, p.z); root.add(g);
    C(g, mat(0xe9edf2, .4), 62, 15, 0, 7.5, 0);
    const roof = new T.Mesh(new T.TorusGeometry(56, 7.5, 8, 44, Math.PI * 1.72), mat(0xc7d3e0, .35));
    roof.rotation.x = Math.PI / 2; roof.rotation.z = .6; roof.position.y = 19; roof.scale.z = .45; g.add(roof);
    sign(g, '世運主場館', '#123a6b', '#ffffff', 36, 6, 0, 12, 63, 0);
    for (let i = 0; i < 6; i++) { const bus = new T.Group(); bus.position.set(-52 + i * 20, 0, 84); bus.rotation.y = Math.PI / 2; g.add(bus);
      B(bus, mat(pick([0x2456a6, 0x2e7d46, 0xe08a1e]), .4), 2.5, 3, 10.5, 0, 1.9, 0);
      B(bus, M.glass, 2.3, 1, 9.6, 0, 2.7, 0); }
    marketStalls(p.x - 44, p.z + 74, 0, 1, 6, null); crowd(p.x, p.z + 76, 120, 26); }
  // 圓山飯店（紅柱金瓦）＋果嶺公園（綠丘）＋農十六（生態湖＋豪宅）
  { const p = P.grand, g = new T.Group(); g.position.set(p.x, p.y, p.z); root.add(g);
    B(g, mat(0xf3e2c2, .7), 54, 24, 20, 0, 12, 0);
    for (let i = 0; i < 11; i++) C(g, M.red, .55, 24, -25 + i * 5, 12, 10.6);
    for (const [w, y] of [[60, 25.5], [48, 29.5], [34, 33]]) { const r = B(g, mat(0xd9a441, .45), w, 1.6, 26, 0, y, 0); r.rotation.z = 0; }
    sign(g, '高雄圓山大飯店', '#7a0a18', '#ffd200', 30, 4.6, 0, 21, 11.2, 0); }
  { const p = P.guoling; for (let i = 0; i < 7; i++) { const hx = p.x + (rnd() - .5) * 130, hz = p.z + (rnd() - .5) * 90;
      S(root, mat(0x4da35a, .95), 22 + rnd() * 20, hx, gH(hx, hz) - 6, hz, .34); }
    for (let i = 0; i < 40; i++) { const tx = p.x + (rnd() - .5) * 150, tz = p.z + (rnd() - .5) * 110;
      C(root, M.trunk, .22, 2.6, tx, gH(tx, tz) + 1.3, tz); S(root, M.leaf, 1.7 + rnd(), tx, gH(tx, tz) + 3.6, tz); } }
  { const p = P.nong16; const lake = C(root, new T.MeshStandardMaterial({ color: 0x2e7fb8, roughness: .12, metalness: .35 }),
      21, .3, p.x - 24, p.y + .18, p.z + 18); lake.scale.z = 30;
    for (let i = 0; i < 26; i++) { const tx = p.x - 24 + (rnd() - .5) * 58, tz = p.z + 18 + (rnd() - .5) * 44;
      C(root, M.trunk, .2, 2.4, tx, gH(tx, tz) + 1.2, tz); S(root, M.leaf, 1.5 + rnd(), tx, gH(tx, tz) + 3.2, tz); } }
  tower(120.3075, 22.6578, 20, 16, 92, 0x9db4c8, null, null, null, true);
  tower(120.3008, 22.6548, 18, 15, 78, 0xb8c4d4, null, null, null, true);
  // 仁武釣蝦場
  { const p = P.renwu, g = new T.Group(); g.position.set(p.x, p.y, p.z); root.add(g);
    B(g, mat(0x3c4652, .8), 34, 7, 22, 0, 3.5, 0);
    const roof = B(g, mat(0x2456a6, .6), 37, .5, 25, 0, 7.6, 0); roof.rotation.z = .05;
    sign(g, '仁武釣蝦場', '#0b2a4a', '#2ef2ff', 22, 4.4, 0, 5.6, 11.4, 0);
    B(g, new T.MeshStandardMaterial({ color: 0x1d5f7a, roughness: .15 }), 26, .4, 6, 0, .5, 17);
    for (let i = 0; i < 8; i++) person(g, -12 + i * 3.4, 0, 21.5, Math.PI, { hat: 0xffd23f, drink: i % 2 === 0 }); }
  // 左營眷村活化：老屋新生彩繪牆＋文創小店
  { const p = P.zuoying; const wallCols = [0xf2c14e, 0xff8fab, 0x7fd4c1, 0xf5ead2, 0xa8c686, 0xf2a65a];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const hx = p.x + (i - 2.5) * 13, hz = p.z + (r - 1) * 17;
      const g = new T.Group(); g.position.set(hx, gH(hx, hz), hz); root.add(g);
      B(g, mat(wallCols[(r * 6 + i) % wallCols.length], .85), 10, 4.6, 8, 0, 2.3, 0);
      const rf = B(g, mat(0x5a4632, .9), 11, .4, 9.4, 0, 5.1, 0); rf.rotation.z = .1;
      B(g, M.glass, 3.4, 2.2, .15, -1.8, 1.7, 4.1); B(g, mat(0x6b4a2f), 1.3, 2.6, .15, 2.4, 1.3, 4.1); }
    sign(root, '左營眷村', '#7a4a21', '#fff3c4', 16, 3.4, p.x, p.y + 6.4, p.z - 27, 0);
    lanternString(p.x, p.z, 0, 40, 5.6); crowd(p.x, p.z - 20, 36, 15); }
  // 龍虎塔
  { const p = P.dragon; for (const s of [-1, 1]) { const g = new T.Group();
      g.position.set(p.x + s * 13, p.y, p.z); root.add(g);
      for (let i = 0; i < 7; i++) { C(g, mat(i % 2 ? 0xf5ead2 : 0xe8b48c, .8), 4.6 - i * .42, 3.1, 0, 1.6 + i * 3.1, 0);
        const eave = new T.Mesh(coneG, mat(0x2e7d6b, .7)); eave.scale.set(11 - i, 2.2, 11 - i);
        eave.position.y = 3.6 + i * 3.1; g.add(eave); }
      S(g, mat(s < 0 ? 0x2e9e5b : 0xe08a1e, .7), 2.6, 0, 1.8, 7.5, .8); }
    sign(root, '龍虎塔', '#7a0a18', '#ffd200', 14, 3.2, p.x, p.y + 7, p.z + 10, 0); }
  // 美麗島站光之穹頂（彩色玻璃穹頂＋出口）
  { const p = P.formosa, g = new T.Group(); g.position.set(p.x + 15, p.y, p.z + 13); root.add(g);
    const domeCols = [0xff5a5a, 0xffb020, 0x2ec4b6, 0x3a86ff, 0xff8fab, 0xffd23f];
    for (let i = 0; i < 12; i++) { const seg = new T.Mesh(
        new T.SphereGeometry(9, 6, 5, i / 12 * Math.PI * 2, Math.PI / 6, 0, Math.PI / 2.4),
        new T.MeshStandardMaterial({ color: domeCols[i % 6], roughness: .25, emissive: domeCols[i % 6], emissiveIntensity: .55, side: T.DoubleSide }));
      seg.position.y = .4; g.add(seg); }
    C(g, M.dark, 9.3, .8, 0, .4, 0);
    sign(g, '美麗島站', '#e07b1f', '#ffffff', 13, 3, 0, 3.4, 9.6, 0); }
  // 捷運站出口（紅橘線主要站）：站名牌＋出口亭＋人流
  const mrt = [
    ['高雄車站', 120.3025, 22.6394, '#c8102e'], ['美麗島', 120.3021, 22.6314, '#e07b1f'],
    ['中央公園', 120.3017, 22.6244, '#c8102e'], ['三多商圈', 120.3008, 22.6132, '#c8102e'],
    ['巨蛋', 120.3023, 22.6697, '#c8102e'], ['凹子底', 120.3035, 22.6565, '#c8102e'],
    ['左營', 120.3075, 22.6873, '#c8102e'], ['世運', 120.2925, 22.7043, '#c8102e'],
    ['鹽埕埔', 120.2873, 22.6255, '#e07b1f'], ['西子灣', 120.2755, 22.6245, '#e07b1f'],
    ['文化中心', 120.3173, 22.6308, '#e07b1f'], ['鳳山西站', 120.3440, 22.6285, '#e07b1f'],
    ['衛武營', 120.3420, 22.6255, '#e07b1f'], ['大東', 120.3560, 22.6250, '#e07b1f'],
    ['後驛', 120.3030, 22.6470, '#c8102e'], ['生態園區', 120.3042, 22.6630, '#c8102e'],
    ['獅甲', 120.3020, 22.6050, '#c8102e'], ['凱旋', 120.3010, 22.5960, '#c8102e'],
    ['前鎮高中', 120.3010, 22.5880, '#c8102e'], ['小港', 120.3400, 22.5650, '#c8102e'],
    ['信義國小', 120.3100, 22.6308, '#e07b1f'], ['市議會', 120.2960, 22.6308, '#e07b1f'],
  ];
  for (const [name, lon, lat, col] of mrt) { const p = at(lon, lat); const g = new T.Group();
    g.position.set(p.x + 9.5, p.y, p.z + 9.5); g.rotation.y = Math.PI / 4; root.add(g);
    B(g, M.dark, 5.4, .5, 3.4, 0, 3.1, 0);
    for (const sx of [-2.3, 2.3]) C(g, M.grey, .12, 3.1, sx, 1.55, 0);
    B(g, M.black, 4.6, 1.4, 2.6, 0, .2, 0);
    sign(g, name + '站', col, '#ffffff', 6.4, 1.7, 0, 4.15, 0, 0);
    C(g, mat(new T.Color(col).getHex(), .4, new T.Color(col).getHex(), .5), .34, .34, -3.4, 3.4, 0);
    for (let i = 0; i < 4; i++) person(g, -1.8 + i * 1.2, 0, 2.6 + (i % 2), Math.PI + (rnd() - .5), { drink: i % 2 === 0 }); }
  // 圓環：環島花圃＋噴泉＋環繞燈
  { const p = P.formosa; const cx = p.x - 4, cz = p.z - 6, cy = gH(cx, cz);
    C(root, mat(0x3f8f52, .95), 10.5, .7, cx, cy + .35, cz);
    C(root, new T.MeshStandardMaterial({ color: 0x3a9bd8, roughness: .15 }), 6.4, .5, cx, cy + .8, cz);
    C(root, M.cream, 1.1, 3.4, cx, cy + 2.2, cz);
    const jet = new T.Mesh(coneG, new T.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: .65, roughness: .1 }));
    jet.scale.set(4.6, 6.5, 4.6); jet.position.set(cx, cy + 6.4, cz); root.add(jet); anim.jet = jet;
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283;
      S(root, mat(0xffd98a, .3, 0xffbb44, 1.3), .3, cx + Math.cos(a) * 10.5, cy + 1.6, cz + Math.sin(a) * 10.5); } }
  // 85 大樓全亮（50 層窗燈）＋ LED 廣告牆
  { const p = P.tower85; const cols = 13, rows = 50;
    const im = new T.InstancedMesh(planeG, new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), cols * rows * 2);
    let idx = 0; const warm = [new T.Color(0xffd98a), new T.Color(0xfff3c4), new T.Color(0xbfe3ff), new T.Color(0xffc4d6)];
    for (const side of [1, -1]) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (rnd() < .14) continue;
      const wy = 8 + r * 3.05, spread = wy > 176 ? 13 : 26;
      dummy.position.set(p.x - spread + c * (spread * 2 / (cols - 1)), p.y + wy, p.z + side * (wy > 176 ? 15.4 : 14.4));
      dummy.rotation.set(Math.PI / 2, 0, 0); dummy.scale.set(1.7, 2.1, 1); dummy.updateMatrix();
      if (idx < cols * rows * 2) { im.setMatrixAt(idx, dummy.matrix); im.setColorAt(idx, pick(warm)); idx++; } }
    im.count = idx; im.frustumCulled = false; root.add(im);
    sign(root, '高雄發大財', '#7a0a18', '#ffd200', 30, 6.4, p.x, p.y + 96, p.z + 15.2, 0); }
  function ledWall(lon, lat, w, h, y, ry, texts) { const p = at(lon, lat);
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex }));
    m.position.set(p.x, p.y + y, p.z); m.rotation.y = ry; root.add(m);
    anim.led.push({ c, tex, texts, i: Math.floor(rnd() * texts.length), t: rnd() * 3 }); }
  ledWall(120.3008, 22.6132, 30, 15, 26, 0, ['高雄發大財', '貨出得去 人進得來', '演唱會之都', '亞灣2.0']);
  ledWall(120.3023, 22.6715, 28, 14, 24, 0, ['漢神巨蛋', '瑞豐夜市', '演唱會散場接駁', '高雄發大財']);
  ledWall(120.3025, 22.6412, 30, 15, 25, 0, ['高雄車站', '三鐵共構', '輕軌成圓', '捷運黃線']);
  // 港灣夜景：渡輪往返旗津＋水面倒影光條＋天際線燈點
  { const ferry = new T.Group(); root.add(ferry);
    B(ferry, mat(0xf2f2f2, .4), 5.4, 2.2, 15, 0, 1.4, 0);
    B(ferry, mat(0x2456a6, .4), 4.8, 1.9, 10, 0, 3.4, 0);
    B(ferry, mat(0xffd98a, .3, 0xffbb44, 1.1), 4.9, .8, 10.2, 0, 3.5, 0);
    B(ferry, M.red, 5.5, .7, 15.2, 0, .45, 0);
    anim.ferry = { g: ferry, a: at(120.2720, 22.6210), b: at(120.2685, 22.6128), t: rnd() };
    const refl = new T.InstancedMesh(planeG, new T.MeshBasicMaterial({ transparent: true, opacity: .5,
      blending: T.AdditiveBlending, depthWrite: false }), 340);
    const rc = [new T.Color(0xffb020), new T.Color(0x2ef2ff), new T.Color(0xff5fa8), new T.Color(0xffd98a)];
    for (let i = 0; i < 340; i++) { const lon = 120.262 + rnd() * .03, lat = 22.600 + rnd() * .032;
      const [hx, hz] = LL(lon, lat);
      dummy.position.set(hx, -.42, hz); dummy.rotation.set(0, rnd() * .5 - .25, 0);
      dummy.scale.set(.5 + rnd() * .8, 1, 4 + rnd() * 11); dummy.updateMatrix();
      refl.setMatrixAt(i, dummy.matrix); refl.setColorAt(i, pick(rc)); }
    refl.frustumCulled = false; refl.renderOrder = 3; root.add(refl); anim.refl = refl;
    const loveRefl = new T.InstancedMesh(planeG, refl.material.clone(), 130);
    for (let i = 0; i < 130; i++) { const lon = 120.2885 + rnd() * .006, lat = 22.612 + rnd() * .026;
      const [hx, hz] = LL(lon, lat);
      dummy.position.set(hx, -.42, hz); dummy.rotation.set(0, rnd() * .4 - .2, 0);
      dummy.scale.set(.45 + rnd() * .7, 1, 3 + rnd() * 8); dummy.updateMatrix();
      loveRefl.setMatrixAt(i, dummy.matrix); loveRefl.setColorAt(i, pick(rc)); }
    loveRefl.frustumCulled = false; loveRefl.renderOrder = 3; root.add(loveRefl); }
  // 愛河之心拱橋燈
  { const p = P.love; const arch = new T.Mesh(new T.TorusGeometry(13, .55, 8, 32, Math.PI),
      mat(0xff5fa8, .3, 0xff2e88, 1.1));
    arch.position.set(p.x, p.y + .5, p.z); arch.rotation.y = .5; root.add(arch); }
  // 廟會陣頭（實體隊伍＋神轎＋旗幟，沿六合路往返）
  { const g = new T.Group(); root.add(g); const members = [];
    const palanquin = new T.Group(); g.add(palanquin);
    B(palanquin, mat(0x7a0a18, .6), 1.7, 1.5, 2.4, 0, 1.75, 0);
    const pr = new T.Mesh(coneG, M.gold); pr.scale.set(3.4, 1.7, 4.4); pr.position.y = 3.3; palanquin.add(pr);
    for (const sx of [-.95, .95]) C(palanquin, mat(0x6b4a2f), .07, 5.4, sx, 1.25, 0, 0, Math.PI / 2);
    S(palanquin, mat(0xffd98a, .3, 0xffbb44, 1.2), .42, 0, 2.1, 1.25);
    for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1, row = Math.floor(i / 2);
      const m = person(g, side * 1.7, 0, 3.6 + row * 1.9, 0, { shirt: i % 3 ? 0xffd23f : 0xc8102e, hat: 0xc8102e });
      members.push(m);
      if (i % 3 === 0) { C(m, M.grey, .035, 3.6, .42, 2.4, 0);
        B(m, mat(pick([0xc8102e, 0xffd23f, 0x2456a6]), .8), .06, 1.5, .95, .42, 3.5, .5); } }
    for (let i = 0; i < 6; i++) person(g, (i % 2 ? 1 : -1) * 1.15, 0, -3.4 - Math.floor(i / 2) * 1.9, 0,
      { shirt: 0xf2f2f2, hat: 0xffd23f });
    anim.procession = { g, members, cx: P.liuhe.x, cz: P.liuhe.z + 26, t: rnd() * 10 }; }
  // 選舉氛圍：關東旗＋帆布看板（虛構標語、無真實候選人肖像姓名）
  { const slogans = [['高雄向前行', '#0b6e4f', '#ffffff'], ['拚經濟顧民生', '#123a6b', '#ffffff'],
      ['港都新希望', '#c8102e', '#ffffff'], ['青年返鄉', '#f2c14e', '#1c1c20'],
      ['路平燈亮水溝通', '#ffffff', '#123a6b'], ['懇請支持', '#7a0a18', '#ffd23f']];
    const spots = [P.station, P.liuhe, P.arena, P.formosa, P.tower85, P.ruifeng];
    for (const c of spots) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, rr = 26 + (i % 3) * 7;
      const px = c.x + Math.cos(a) * rr, pz = c.z + Math.sin(a) * rr, py = gH(px, pz);
      C(root, M.grey, .045, 4.6, px, py + 2.3, pz);                                              // 關東旗桿
      const [txt, bg, fg] = slogans[i % slogans.length];
      sign(root, txt, bg, fg, 1.05, 3.1, px + Math.cos(a) * .55, py + 2.85, pz + Math.sin(a) * .55,
        -a + Math.PI / 2, true); }                                                               // 直式關東旗
    for (const c of spots) { const [txt, bg, fg] = pick(slogans);
      const px = c.x + 34, pz = c.z - 30, py = gH(px, pz);
      for (const sx of [-6, 6]) C(root, M.dark, .18, 7.5, px + sx, py + 3.75, pz);               // 帆布看板架
      sign(root, txt, bg, fg, 15, 4.4, px, py + 6.4, pz, .5); } }                                // 大型帆布
  // 新台17線濱海公路：路牌/護欄/海側路燈（沿濱海與沿海路段實體設置）
  { const coast = edges.filter(e => /濱海|沿海|台17|17線|漁港|南星|洲際/.test(e.zh || ''));
    const use = coast.length ? coast : edges.filter(e => { const q = KH.ePt(e, e.L / 2, {});
      return q.x > LL(120.278, 22.62)[0]; }).slice(0, 40);
    let signs = 0;
    for (const e of use) { for (let sPos = 18; sPos < e.L - 10; sPos += 46) {
        const pt = edgePoint(e, sPos, 7.6); const yaw = Math.atan2(pt.tx, pt.tz);
        C(root, M.grey, .09, 3.4, pt.x, gH(pt.x, pt.z) + 1.7, pt.z);
        if (signs++ % 2 === 0) sign(root, '台17線', '#0b4a2a', '#ffffff', 3.4, 1.5,
          pt.x, gH(pt.x, pt.z) + 3.6, pt.z, yaw + Math.PI / 2);
        else sign(root, '濱海公路', '#0b2a4a', '#ffffff', 4.2, 1.5,
          pt.x, gH(pt.x, pt.z) + 3.6, pt.z, yaw + Math.PI / 2);
        S(root, mat(0xffd98a, .3, 0xffbb44, 1.2), .24, pt.x, gH(pt.x, pt.z) + 5.1, pt.z); }
      for (let sPos = 8; sPos < e.L - 6; sPos += 7) { const pt = edgePoint(e, sPos, 7.1);
        const rail = B(root, mat(0xb9c2cc, .45), .14, .5, 6.8, pt.x, gH(pt.x, pt.z) + .78, pt.z);
        rail.rotation.y = Math.atan2(pt.tx, pt.tz); } } }
  // ---------- 交通 NPC：機車海 / 卡車 / 代步車 / 電動輪椅 ----------
  function nearEdges(px, pz, rad) { return edges.filter(e => { const q = KH.ePt(e, e.L / 2, {});
    return Math.hypot(q.x - px, q.z - pz) < rad + e.L / 2; }); }
  function spawnAgent(a, px, pz) { const cand = nearEdges(px, pz, 240);
    const e = cand.length ? pick(cand) : pick(edges);
    a.e = e; a.s = 10 + rnd() * Math.max(10, e.L - 20);
    a.dir = rnd() < .5 ? 1 : -1;
    if (a.kind === 'truck') { const port = nearEdges(px, pz, 320).filter(isPort);
      if (port.length && rnd() < .75) a.e = pick(port); a.speed = 7 + rnd() * 4; }
    else if (a.kind === 'mobility' || a.kind === 'wheelchair') a.speed = 1.6 + rnd() * 1.2;
    else a.speed = 8.5 + rnd() * 6.5;
    a.lane = a.behavior === 'doublewhite' ? 0 : (a.behavior === 'wrongway' ? -3.4 : 3.4) * a.dir;
    a.stopT = 0; a.turnT = 0; }
  for (let i = 0; i < 34; i++) { const behavior = i < 5 ? 'kaohsiung-left' : i < 9 ? 'doublewhite'
      : i < 12 ? 'wrongway' : i < 16 ? 'bento' : 'normal';
    const g = scooter(root, { slippers: rnd() < .55, bento: behavior === 'bento' });
    const a = { kind: 'scooter', behavior, g, e: null, s: 0, dir: 1, lane: 3.4, speed: 10, stopT: 0, turnT: 0, ph: rnd() * 9 };
    spawnAgent(a, P.station.x, P.station.z); anim.scooters.push(a); }
  for (let i = 0; i < 7; i++) { const g = truck(root);
    const a = { kind: 'truck', behavior: 'normal', g, e: null, s: 0, dir: 1, lane: 3.2, speed: 8, stopT: 0, turnT: 0, ph: rnd() * 9 };
    spawnAgent(a, P.station.x, P.station.z); anim.trucks.push(a); }
  function mobility(parent) { const g = new T.Group(); parent.add(g);
    B(g, mat(0x8a4b9e, .5), .72, .5, 1.25, 0, .48, 0); B(g, M.black, .62, .14, .6, 0, .82, -.22);
    B(g, mat(0x8a4b9e, .5), .62, .62, .14, 0, 1.15, -.52);
    C(g, M.grey, .05, .85, 0, .95, .52, .5); B(g, M.black, .5, .06, .06, 0, 1.32, .38);
    for (const [wx, wz] of [[-.36, .48], [.36, .48], [-.36, -.48], [.36, -.48]])
      C(g, M.black, .19, .11, wx, .19, wz, 0, Math.PI / 2);
    const r = new T.Group(); r.position.set(0, .82, -.22); g.add(r);
    const mt = new T.Mesh(capG, shirtMat(pick([0x9db4c8, 0xc9b8a3, 0xa8c686])));
    mt.scale.set(.46, .3, .3); mt.position.y = .36; r.add(mt);
    for (const sx of [-1, 1]) { limb(r, mat(0x5a5a5a, .9), .08, .4, sx * .13, .02, .22).rotation.x = -1.2; }
    const mh = head(r, { greyHair: true, hat: 0xf2c14e, glasses: true }); mh.position.y = .88;
    B(r, mat(0xf7e8c9, .4), .11, .18, .11, .3, .18, .42); // 手搖飲
    return g; }
  function wheelchair(parent) { const g = new T.Group(); parent.add(g);
    B(g, M.black, .58, .12, .55, 0, .52, 0); B(g, M.black, .58, .62, .12, 0, .92, -.3);
    for (const sx of [-.36, .36]) { const w = new T.Mesh(new T.TorusGeometry(.31, .035, 6, 18), M.dark);
      w.position.set(sx, .31, -.12); w.rotation.y = Math.PI / 2; g.add(w);
      C(g, M.black, .09, .06, sx * .8, .09, .42, 0, Math.PI / 2); }
    B(g, mat(0x33363c), .5, .3, .5, 0, .22, .18);
    const r = new T.Group(); r.position.set(0, .55, -.05); g.add(r);
    const wt = new T.Mesh(capG, shirtMat(pick(shirtCols)));
    wt.scale.set(.46, .3, .3); wt.position.y = .36; r.add(wt);
    for (const sx of [-1, 1]) { limb(r, mat(0x2b3a55, .9), .08, .42, sx * .13, .02, .2).rotation.x = -1.25;
      limb(r, mat(pick(shirtCols), .85), .07, .34, sx * .3, .34, .1).rotation.x = -.7; }
    const wh = head(r, { mask: rnd() < .4 }); wh.position.y = .88;
    B(r, mat(0xf7e8c9, .4), .11, .18, .11, .3, .22, .3);
    return g; }
  for (let i = 0; i < 4; i++) { const a = { kind: 'mobility', behavior: 'wander', g: mobility(root),
      e: null, s: 0, dir: 1, lane: 5.6, speed: 2, stopT: 0, turnT: 0, ph: rnd() * 9 };
    spawnAgent(a, P.station.x, P.station.z); anim.specials.push(a); }
  for (let i = 0; i < 3; i++) { const a = { kind: 'wheelchair', behavior: 'wander', g: wheelchair(root),
      e: null, s: 0, dir: 1, lane: 6, speed: 1.8, stopT: 0, turnT: 0, ph: rnd() * 9 };
    spawnAgent(a, P.station.x, P.station.z); anim.specials.push(a); }
  for (let i = 0; i < 4; i++) { const a = { kind: 'bus', behavior: 'normal', g: bus(root),
      e: null, s: 0, dir: 1, lane: 3.4, speed: 8, stopT: 0, turnT: 0, ph: rnd() * 9 };
    spawnAgent(a, P.station.x, P.station.z); a.speed = 7 + rnd() * 3; anim.buses.push(a); }
  // 宣傳車：帆布＋喇叭＋車頂看板＋揮手的人（虛構標語），廣播空間音效
  { const g = new T.Group(); root.add(g);
    B(g, mat(0xf2f2f2, .35), 2.3, 1.5, 5.6, 0, 1.15, 0); driverIn(g, -.5, .78, 2.05); B(g, M.glass, 2.05, .75, .1, 0, 1.62, 2.82);
    for (const sx of [-1, 1]) { sign(g, '高雄向前行 懇請支持', '#0b6e4f', '#ffffff', 5.2, 1.35,
        sx * 1.17, 1.3, 0, sx > 0 ? Math.PI / 2 : -Math.PI / 2);                                  // 車身帆布
      wheel(g, .46, .3, sx * 1.02, .46, 1.85); wheel(g, .46, .3, sx * 1.02, .46, -1.85);
      const spk = new T.Mesh(coneG, mat(0xd8d8dc, .5)); spk.scale.set(.85, .8, .85);
      spk.position.set(sx * .75, 2.55, 1.4); spk.rotation.x = Math.PI / 2.3; g.add(spk); }       // 大聲公喇叭
    sign(g, '港都新希望', '#c8102e', '#ffffff', 3.6, 1.1, 0, 2.75, -.9, 0);                       // 車頂看板
    B(g, M.dark, .12, 1, .12, -1.5, 2.1, -.9); B(g, M.dark, .12, 1, .12, 1.5, 2.1, -.9);
    for (const sx of [-1, 1]) sign(g, '拚經濟', '#123a6b', '#ffffff', .8, 2.2, sx * 1.25, 1.9, -2.6, 0, true);
    const waver = person(g, 0, 1.92, -2.1, 0, { shirt: 0xffffff, hat: 0x0b6e4f });
    if (waver.userData.parts) { waver.userData.parts.armR.rotation.z = -2.6; }                    // 揮手
    const a = { kind: 'campaign', behavior: 'normal', g, e: null, s: 0, dir: 1, lane: 3.4,
      speed: 6.5, stopT: 0, turnT: 0, ph: 0, shoutT: 4 };
    spawnAgent(a, P.station.x, P.station.z); a.speed = 6.5; anim.campaign.push(a); }
  // ---------- 玩家周邊區塊：停滿機車/待轉區/人肉擋車（移動時重建） ----------
  const parkedBody = new T.InstancedMesh(sphHi, new T.MeshStandardMaterial({ roughness: .28, metalness: .5, envMapIntensity: 1.2 }), 220);
  const parkedSeat = new T.InstancedMesh(sphHi, M.black, 220);
  const parkedShield = new T.InstancedMesh(sphHi, new T.MeshStandardMaterial({ roughness: .28, metalness: .5, envMapIntensity: 1.2 }), 220);
  const parkedWheel = new T.InstancedMesh(new T.TorusGeometry(.2, .075, 10, 22), mat(0x16181c, .92), 440);
  const parkedHub = new T.InstancedMesh(new T.CylinderGeometry(.15, .15, .15, 18), mat(0x9aa1a9, .3), 440);
  const slotLine = new T.InstancedMesh(planeG, new T.MeshBasicMaterial({ color: 0xf2f2f2, transparent: true,
    opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), 260);
  for (const im of [parkedBody, parkedSeat, parkedShield, parkedWheel, parkedHub, slotLine]) {
    im.frustumCulled = false; root.add(im); }
  slotLine.renderOrder = 2;
  // 台灣街屋/透天/公寓元件（instanced）：牆面/鐵窗/冷氣室外機/水塔/違建鐵皮/騎樓柱/盆栽/三角錐
  const houseIM = {
    body: new T.InstancedMesh(boxG, new T.MeshStandardMaterial({ roughness: .88 }), 44),
    slab: new T.InstancedMesh(boxG, mat(0xb9b2a4, .9), 176),
    win: new T.InstancedMesh(boxG, new T.MeshStandardMaterial({ color: 0x2c4256, roughness: .18, metalness: .55, envMapIntensity: 1.2 }), 520),
    bar: new T.InstancedMesh(boxG, mat(0x6e767e, .55), 1100),
    ac: new T.InstancedMesh(boxG, mat(0xdfe3e6, .6), 260),
    tank: new T.InstancedMesh(new T.CylinderGeometry(.5, .5, 1, 14), mat(0xc9ced4, .45), 44),
    tin: new T.InstancedMesh(boxG, new T.MeshStandardMaterial({ roughness: .5, metalness: .55 }), 44),
    pillar: new T.InstancedMesh(boxG, new T.MeshStandardMaterial({ roughness: .88 }), 176),
    awning: new T.InstancedMesh(boxG, new T.MeshStandardMaterial({ roughness: .7 }), 88),
    signB: new T.InstancedMesh(boxG, new T.MeshStandardMaterial({ roughness: .5, emissive: 0x222222 }), 88),
    pot: new T.InstancedMesh(new T.CylinderGeometry(.5, .38, 1, 10), mat(0xa85a3a, .85), 160),
    leaf: new T.InstancedMesh(sphHi, mat(0x2e7d46, .9), 160),
    cone: new T.InstancedMesh(coneG, mat(0xe85a1e, .65), 90),
    coneBand: new T.InstancedMesh(coneG, mat(0xf2f2f2, .5), 90) };
  for (const im of Object.values(houseIM)) { im.frustumCulled = false; im.count = 0; root.add(im); }
  const houseCols = [0xe8ddc9, 0xdcc7a8, 0xc9d2d8, 0xe6d3c3, 0xd8c8b8, 0xbfc9c2, 0xe3e0d8, 0xcbb59a];
  const shopNames = [['鹽酥雞', '#c8102e', '#ffd23f'], ['珍珠奶茶', '#ff8fab', '#7a0a3a'],
    ['機車行', '#123a6b', '#ffffff'], ['自助餐', '#0b6e4f', '#ffffff'], ['檳榔', '#1d7a1d', '#ffd23f'],
    ['藥局', '#ffffff', '#0b6e4f'], ['五金行', '#f2c14e', '#1c1c20'], ['早餐店', '#ff7b39', '#ffffff'],
    ['理髮', '#2456a6', '#ffffff'], ['便當', '#7a0a18', '#ffffff']];
  function rebuildChunk(px, pz) { if (anim.chunk) { root.remove(anim.chunk); }
    const g = new T.Group(); root.add(g); anim.chunk = g;
    let bi = 0, wi = 0, li = 0;
    const cand = nearEdges(px, pz, 150);
    for (const e of cand) { if (bi >= 210) break;
      for (let s = 12; s < e.L - 12 && bi < 210; s += 7.5) { if (rnd() < .3) continue;
        for (const side of [-1, 1]) { if (rnd() < .38 || bi >= 210) continue;
          const pt = edgePoint(e, s, side * 6.4); const yaw = Math.atan2(pt.tx, pt.tz) + (side > 0 ? 0 : Math.PI);
          // 機車格線
          if (li < 258) { dummy.position.set(pt.x, gH(pt.x, pt.z) + .06, pt.z);
            dummy.rotation.set(0, yaw, 0); dummy.scale.set(2.5, 1, 2.6); dummy.updateMatrix();
            slotLine.setMatrixAt(li++, dummy.matrix); }
          const nInSlot = 2 + (rnd() < .55 ? 1 : 0);       // 一格塞兩三台
          for (let k = 0; k < nInSlot && bi < 220; k++) {
            const off = (k - (nInSlot - 1) / 2) * .78;
            const rx = -pt.tz, rz = pt.tx;
            const sx = pt.x + rx * off + pt.tx * (rnd() - .5) * .5;
            const sz = pt.z + rz * off + pt.tz * (rnd() - .5) * .5;
            const sy = gH(sx, sz), syaw = yaw + (rnd() - .5) * .3;
            const col = new T.Color(pick(scooterCols));
            const place = (im, i, lx, ly, lz, scx, scy, scz, extraRx) => {
              const c = Math.cos(syaw), sn = Math.sin(syaw);
              dummy.position.set(sx + lx * c + lz * sn, sy + ly, sz - lx * sn + lz * c);
              dummy.rotation.set(extraRx || 0, syaw + (extraRx === 9 ? Math.PI / 2 : 0), 0); dummy.scale.set(scx, scy, scz);
              dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); };
            place(parkedBody, bi, 0, .56, -.3, .5, .58, 1.2); parkedBody.setColorAt(bi, col);
            place(parkedShield, bi, 0, .88, .54, .54, 1.0, .32); parkedShield.setColorAt(bi, col);
            place(parkedSeat, bi, 0, .92, -.42, .46, .2, 1.0);
            if (wi < 438) { place(parkedWheel, wi, 0, .28, .66, 1, 1, 1, 9); place(parkedHub, wi++, 0, .28, .66, 1, 1, 1, Math.PI / 2);
              place(parkedWheel, wi, 0, .28, -.82, 1, 1, 1, 9); place(parkedHub, wi++, 0, .28, -.82, 1, 1, 1, Math.PI / 2); }
            bi++; } } } }
    parkedBody.count = parkedSeat.count = parkedShield.count = bi;
    parkedWheel.count = wi; parkedHub.count = wi; slotLine.count = li;
    for (const im of [parkedBody, parkedSeat, parkedShield, parkedWheel, parkedHub, slotLine])
      im.instanceMatrix.needsUpdate = true;
    if (parkedBody.instanceColor) parkedBody.instanceColor.needsUpdate = true;
    if (parkedShield.instanceColor) parkedShield.instanceColor.needsUpdate = true;
    // 台灣街屋排：透天/公寓＋騎樓＋招牌＋鐵窗＋冷氣室外機＋水塔＋違建鐵皮加蓋＋騎樓停車＋盆栽三角錐佔位
    { const idx = { body: 0, slab: 0, win: 0, bar: 0, ac: 0, tank: 0, tin: 0, pillar: 0, awning: 0,
        signB: 0, pot: 0, leaf: 0, cone: 0, coneBand: 0 };
      const caps = { body: 44, slab: 176, win: 520, bar: 1100, ac: 260, tank: 44, tin: 44, pillar: 176,
        awning: 88, signB: 88, pot: 160, leaf: 160, cone: 90, coneBand: 90 };
      const put = (key, cx, cy, cz, yaw, lx, ly, lz, sx, sy, sz, col, rx) => {
        if (idx[key] >= caps[key]) return; const i = idx[key]++;
        const c = Math.cos(yaw), sn = Math.sin(yaw);
        dummy.position.set(cx + lx * c + lz * sn, cy + ly, cz - lx * sn + lz * c);
        dummy.rotation.set(rx || 0, yaw, 0); dummy.scale.set(sx, sy, sz); dummy.updateMatrix();
        houseIM[key].setMatrixAt(i, dummy.matrix);
        if (col != null) houseIM[key].setColorAt(i, new T.Color(col)); };
      let signTexts = 0;
      for (const e of cand) { if (idx.body >= 40) break;
        for (let s = 16; s < e.L - 10 && idx.body < 40; s += 11) for (const side of [-1, 1]) {
          if (rnd() < .34 || idx.body >= 40) continue;
          const pt = edgePoint(e, s, side * 15.5);
          if (Math.hypot(pt.x - px, pt.z - pz) > 185) continue;
          const yaw = Math.atan2(pt.tx, pt.tz) + (side > 0 ? Math.PI : 0);   // 面向馬路
          const cx = pt.x, cz = pt.z, cy = gH(cx, cz);
          const floors = 2 + Math.floor(rnd() * 4), Wd = 7 + rnd() * 3.5, Dp = 8 + rnd() * 3, Hh = floors * 3.1;
          const wallC = pick(houseCols);
          put('body', cx, cy, cz, yaw, 0, Hh / 2, 0, Wd, Hh, Dp, wallC);
          for (let f = 1; f <= floors; f++) put('slab', cx, cy, cz, yaw, 0, f * 3.1, Dp / 2 + .12, Wd + .3, .22, .5); // 樓板線
          // 騎樓：柱＋雨遮，騎樓下停機車/汽車
          for (const pxo of [-Wd / 2 + .4, 0, Wd / 2 - .4])
            put('pillar', cx, cy, cz, yaw, pxo, 1.7, Dp / 2 + 2.1, .42, 3.4, .42, wallC);
          put('awning', cx, cy, cz, yaw, 0, 3.55, Dp / 2 + 1.1, Wd + .4, .18, 2.6, pick([0x8a4b3a, 0x5a6b72, 0x9c7a4a]));
          if (rnd() < .75) { const hg = new T.Group(); const c2 = Math.cos(yaw), s2 = Math.sin(yaw);
            hg.position.set(cx + (Wd / 4) * c2 + (Dp / 2 + 1.1) * s2, cy, cz - (Wd / 4) * s2 + (Dp / 2 + 1.1) * c2);
            hg.rotation.y = yaw + Math.PI / 2 + (rnd() - .5) * .2; g.add(hg);
            if (rnd() < .4) car(hg, null, 0, 0, 0, 0);                                            // 騎樓停汽車
            else for (let k = 0; k < 3; k++) { const sc = scooter(hg, { rider: false });
              sc.position.set(-1.4 + k * 1.3, 0, 0); sc.rotation.y = (rnd() - .5) * .3; } }      // 騎樓停機車
          // 招牌（橫式＋直式）
          put('signB', cx, cy, cz, yaw, 0, 4.15, Dp / 2 + .35, Wd * .92, 1.05, .28, pick(shirtCols));
          if (signTexts < 10) { const [nm, bg, fg] = pick(shopNames); const c2 = Math.cos(yaw), s2 = Math.sin(yaw);
            sign(g, nm, bg, fg, Math.min(Wd * .9, 7), 1, cx + (Dp / 2 + .52) * s2, cy + 4.15,
              cz + (Dp / 2 + .52) * c2, yaw); signTexts++; }
          put('signB', cx, cy, cz, yaw, Wd / 2 - .3, 5.6, Dp / 2 + .7, .85, 3.4, .24, pick(shirtCols)); // 直招牌
          // 窗＋鐵窗＋冷氣室外機＋陽台
          for (let f = 1; f < floors; f++) for (let wn = -1; wn <= 1; wn++) {
            const wx = wn * Wd / 3.2, wy = f * 3.1 + 1.75;
            put('win', cx, cy, cz, yaw, wx, wy, Dp / 2 + .06, 1.35, 1.5, .12);
            for (let bI = -2; bI <= 2; bI++)
              put('bar', cx, cy, cz, yaw, wx + bI * .27, wy, Dp / 2 + .22, .045, 1.56, .045);    // 鐵窗直條
            put('bar', cx, cy, cz, yaw, wx, wy + .78, Dp / 2 + .22, 1.45, .05, .05);
            put('bar', cx, cy, cz, yaw, wx, wy - .78, Dp / 2 + .22, 1.45, .05, .05);
            if (rnd() < .72) put('ac', cx, cy, cz, yaw, wx + .95, wy - .55, Dp / 2 + .38, .85, .62, .55); // 冷氣室外機
            if (f === 1 && rnd() < .5) put('slab', cx, cy, cz, yaw, wx, wy - 1.05, Dp / 2 + .75, 1.9, .16, 1.5); } // 陽台
          // 屋頂：水塔＋違建加蓋鐵皮屋頂棚架
          put('tank', cx, cy, cz, yaw, -Wd / 4, Hh + .85, -Dp / 5, 1.7, 1.7, 1.7);               // 水塔
          if (rnd() < .68) { put('tin', cx, cy, cz, yaw, Wd / 6, Hh + 1.15, 0, Wd * .72, 2.3, Dp * .8,
              pick([0x9db4c8, 0x7fa8b8, 0xb8c4c9, 0x8a9a8a]));                                   // 違建加蓋
            put('tin', cx, cy, cz, yaw, Wd / 6, Hh + 2.45, 0, Wd * .8, .14, Dp * .88,
              pick([0x6e8a9c, 0x87a8b8]), .1); }                                                 // 鐵皮斜屋頂
          // 私佔道路：家門口盆栽＋三角錐佔車位
          const nPot = 2 + Math.floor(rnd() * 3);
          for (let k = 0; k < nPot; k++) { const lx = -Wd / 2 + .8 + k * 1.5, lz = Dp / 2 + 3.6 + rnd() * .8;
            put('pot', cx, cy, cz, yaw, lx, .42, lz, .85, .85, .85);
            put('leaf', cx, cy, cz, yaw, lx, 1.15, lz, 1.15, 1.3, 1.15); }
          if (rnd() < .72) for (let k = 0; k < 2; k++) { const lx = Wd / 2 - 1 - k * 2.2, lz = Dp / 2 + 4.1;
            put('cone', cx, cy, cz, yaw, lx, .38, lz, .62, .76, .62);                            // 三角錐佔位
            put('coneBand', cx, cy, cz, yaw, lx, .44, lz, .4, .22, .4); }
        } }
      for (const k in houseIM) { houseIM[k].count = idx[k]; houseIM[k].instanceMatrix.needsUpdate = true;
        if (houseIM[k].instanceColor) houseIM[k].instanceColor.needsUpdate = true; } }
    // 待轉區（找最近路口端點）：白框＋機車群，偶爾汽車佔用/汽車待轉
    let best = null, bd = 1e9;
    for (const e of cand) for (const sEnd of [9, e.L - 9]) { const pt = edgePoint(e, sEnd, 4.6);
      const d = Math.hypot(pt.x - px, pt.z - pz); if (d > 26 && d < bd) { bd = d; best = { pt, e, sEnd }; } }
    if (best) { const { pt } = best; const yaw = Math.atan2(pt.tx, pt.tz);
      const wg = new T.Group(); wg.position.set(pt.x, gH(pt.x, pt.z), pt.z); wg.rotation.y = yaw; g.add(wg);
      const lineM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, depthWrite: false });
      for (const [lx, lz, sx, sz] of [[0, -2.2, 5.6, .28], [0, 2.2, 5.6, .28], [-2.7, 0, .28, 4.7], [2.7, 0, .28, 4.7]]) {
        const m = new T.Mesh(planeG, lineM); m.scale.set(sx, 1, sz); m.position.set(lx, .08, lz);
        m.renderOrder = 2; wg.add(m); }
      const carInBox = rnd() < .35;
      let waitCar = null;
      if (carInBox) waitCar = car(wg, null, 0, 0, 0, Math.PI / 2 + (rnd() - .5) * .2);  // 汽車停在待轉區（綠燈也會開走）
      const nWait = carInBox ? 3 : 7, riders = [];
      for (let i = 0; i < nWait; i++) { const sc = scooter(wg, { slippers: rnd() < .5, bento: i === 0 });
        const x0 = -2 + (i % 4) * 1.35, z0 = carInBox ? 3.4 : -1.2 + Math.floor(i / 4) * 2.2;
        sc.position.set(x0, 0, z0);
        const yaw0 = (rnd() - .5) * .18; sc.rotation.y = yaw0;
        if (sc.userData.bento) sc.userData.bento.visible = true;
        riders.push({ sc, x0, z0, yaw0, delay: i * .22, ph: rnd() * 9 }); }
      anim.waitBox = wg;
      // 待轉區接紅綠燈：紅燈一批騎進來停好（吃便當/腳放下），綠燈整群起步兩段式左轉離開，不再卡死
      anim.wait = { g: wg, riders, car: waitCar, carYaw: waitCar ? waitCar.rotation.y : 0,
        axis: Math.abs(pt.tx) > Math.abs(pt.tz) ? 1 : 0, state: 'wait', t: 0 }; }
    // 人肉擋車：人站在汽車格裡，旁邊一台車等著
    const e2 = cand.length ? pick(cand) : null;
    if (e2) { const pt = edgePoint(e2, 16 + rnd() * Math.max(8, e2.L - 32), 5.9);
      const yaw = Math.atan2(pt.tx, pt.tz); const hg = new T.Group();
      hg.position.set(pt.x, gH(pt.x, pt.z), pt.z); hg.rotation.y = yaw; g.add(hg);
      const lineM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, depthWrite: false });
      for (const [lx, lz, sx, sz] of [[0, -2.6, 2.6, .24], [0, 2.6, 2.6, .24], [-1.2, 0, .24, 5.4], [1.2, 0, .24, 5.4]]) {
        const m = new T.Mesh(planeG, lineM); m.scale.set(sx, 1, sz); m.position.set(lx, .08, lz);
        m.renderOrder = 2; hg.add(m); }
      person(hg, 0, 0, 0, Math.PI, { drink: true, slippers: true });
      car(hg, 0xd8d8dc, -3.4, 0, -1.5, .12); }
  }
  // ---------- 真物理破壞：可破壞牆/木箱/路障/招牌，碎塊重力彈跳翻滾 ----------
  anim.chunks = []; anim.breakSites = [];
  const chunkMats = { brick: mat(0xa8442e, .9), brick2: mat(0xbf5a38, .9), concrete: mat(0xb9bcbe, .95),
    wood: mat(0x9a6b3f, .85), wood2: mat(0x7d552f, .85), plastic: mat(0xe86a17, .6), sign: mat(0xffd23f, .55) };
  function addChunk(m, x, y, z, sx, sy, sz, yaw, hp) {
    const o = new T.Mesh(boxG, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.rotation.y = yaw;
    o.castShadow = true; o.receiveShadow = true; root.add(o);
    const c = { o, hx: x, hy: y, hz: z, yaw, hp, maxHp: hp, state: 0, vx: 0, vy: 0, vz: 0,
      ax: 0, az: 0, r: Math.max(sx, sz) * .55, sy, rest: 0 };
    anim.chunks.push(c); return c; }
  function breakableSite(px, pz, yaw, kind) {
    const py = gH(px, pz), fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const at2 = (lx, ly, lz) => [px + rx * lx + fx * lz, py + ly, pz + rz * lx + fz * lz];
    if (kind === 'wall') { // 磚牆 5x4 塊，逐塊可打碎
      for (let r2 = 0; r2 < 4; r2++) for (let c2 = 0; c2 < 5; c2++) {
        const [x, y, z] = at2((c2 - 2) * 1.22 + (r2 % 2) * .3, .42 + r2 * .84, 0);
        addChunk(rnd() < .5 ? chunkMats.brick : chunkMats.brick2, x, y, z, 1.18, .8, .42, yaw, 55); } }
    else if (kind === 'crates') { // 木箱堆
      const pos = [[-1.1, .55, 0], [0, .55, .2], [1.1, .55, 0], [-.55, 1.65, .1], [.55, 1.65, 0], [0, 2.75, .05]];
      for (const [lx, ly, lz] of pos) { const [x, y, z] = at2(lx, ly, lz);
        addChunk(rnd() < .5 ? chunkMats.wood : chunkMats.wood2, x, y, z, 1.08, 1.08, 1.08, yaw + (rnd() - .5) * .15, 38); } }
    else if (kind === 'barrier') { // 混凝土路障+三角錐塊
      for (let i = -1; i <= 1; i++) { const [x, y, z] = at2(i * 2.1, .5, 0);
        addChunk(chunkMats.concrete, x, y, z, 2.0, 1.0, .6, yaw, 90);
        const [x2, y2, z2] = at2(i * 2.1, 1.25, 0);
        addChunk(chunkMats.plastic, x2, y2, z2, .55, .5, .55, yaw, 22); } }
    else { // 招牌板+支柱
      for (const sx of [-1.6, 1.6]) { const [x, y, z] = at2(sx, 1.1, 0);
        addChunk(chunkMats.concrete, x, y, z, .34, 2.2, .34, yaw, 70); }
      for (let i = 0; i < 4; i++) { const [x, y, z] = at2((i - 1.5) * 1.15, 2.75, 0);
        addChunk(i % 2 ? chunkMats.sign : chunkMats.plastic, x, y, z, 1.1, 1.15, .22, yaw, 42); } }
    anim.breakSites.push({ x: px, z: pz, t: 0 }); }
  { const kinds = ['wall', 'crates', 'barrier', 'sign'];
    const anchors = [P.pier2, P.liuhe, P.station, P.formosa, P.tower85, P.ruifeng, P.arena, P.love];
    anchors.forEach((a, i) => breakableSite(a.x + 26 + (i % 3) * 7, a.z + 18 - (i % 2) * 9, i * .8, kinds[i % 4]));
    for (let i = 0; i < 18; i++) { const e = pick(edges);
      const pt = edgePoint(e, 18 + rnd() * Math.max(20, e.L - 36), (rnd() < .5 ? -1 : 1) * 9.5);
      breakableSite(pt.x, pt.z, Math.atan2(pt.tx, pt.tz), kinds[i % 4]); } }
  function launchChunk(c, dx, dz, power) {
    if (c.state === 2) return; c.state = 1; c.rest = 0;
    const d = Math.hypot(dx, dz) || 1;
    c.vx = dx / d * power * (.55 + rnd() * .7); c.vz = dz / d * power * (.55 + rnd() * .7);
    c.vy = power * (.42 + rnd() * .5); c.ax = (rnd() - .5) * 9; c.az = (rnd() - .5) * 9; }
  function breakAt(x, z, radius, power, dx, dz) { let n = 0;
    for (const c of anim.chunks) { if (c.state !== 0) continue;
      const d = Math.hypot(c.o.position.x - x, c.o.position.z - z);
      if (d < radius + c.r) { c.hp -= power * 9 * Math.max(.25, 1 - d / (radius + 2));
        if (c.hp <= 0) { launchChunk(c, (dx || c.o.position.x - x) + (rnd() - .5) * 2,
          (dz || c.o.position.z - z) + (rnd() - .5) * 2, 5 + power * .55); n++; }
        else { c.o.position.x += (dx || 0) * .02; c.o.rotation.z += (rnd() - .5) * .05; } } } // 受損傾斜
    if (n) { sfx.noise(.35, .3, 600); }
    return n; }
  window.__KHBreakAt = breakAt;
  window.__KHFlameNear = (x, z, dx, dz, R) => { // 噴火槍燒碎可破壞物
    for (const c of anim.chunks) { if (c.state !== 0) continue;
      const ox = c.o.position.x - x, oz = c.o.position.z - z, d = Math.hypot(ox, oz);
      if (d < R && (ox * dx + oz * dz) / (d || 1) > .7) { c.hp -= 30;
        if (c.hp <= 0) launchChunk(c, dx, dz, 4.5); } } };
  anim.tickChunks = dt => { for (const c of anim.chunks) { if (c.state !== 1) continue;
      const o = c.o; c.vy -= 19 * dt;
      o.position.x += c.vx * dt; o.position.y += c.vy * dt; o.position.z += c.vz * dt;
      o.rotation.x += c.ax * dt; o.rotation.z += c.az * dt;
      const gy = gH(o.position.x, o.position.z) + c.sy * .32;
      if (o.position.y < gy) { o.position.y = gy;
        if (Math.abs(c.vy) > 2.2) { c.vy = -c.vy * .36; c.vx *= .62; c.vz *= .62; c.ax *= .6; c.az *= .6; }
        else { c.vy = 0; c.vx *= Math.max(0, 1 - 6 * dt); c.vz *= Math.max(0, 1 - 6 * dt);
          c.ax *= Math.max(0, 1 - 5 * dt); c.az *= Math.max(0, 1 - 5 * dt);
          if ((c.rest += dt) > .6 && Math.hypot(c.vx, c.vz) < .4) c.state = 2; } } }
    // 破壞後 75 秒自動復原（保持世界可玩）
    for (const site of anim.breakSites) { /* site timer handled below via chunk rest */ }
    anim.chunkResetT = (anim.chunkResetT || 0) + dt;
    if (anim.chunkResetT > 75) { anim.chunkResetT = 0;
      for (const c of anim.chunks) if (c.state === 2) { c.state = 0; c.hp = c.maxHp;
        c.o.position.set(c.hx, c.hy, c.hz); c.o.rotation.set(0, c.yaw, 0); c.vx = c.vy = c.vz = 0; } } };
  // ---------- 水面真反射：平面反射 render target（港灣+愛河） ----------
  anim.reflWater = null;
  try { const renderer = KH.renderer && KH.renderer(), cam0 = KH.camera && KH.camera();
    if (renderer && cam0) {
      const rtSize = Math.min(innerWidth, innerHeight) < 500 ? 320 : 512;
      const rt = new T.WebGLRenderTarget(rtSize, rtSize);
      const vCam = new T.PerspectiveCamera();
      const texMat = new T.Matrix4();
      const uni = { tRefl: { value: rt.texture }, uTexMat: { value: texMat },
        uTime: { value: 0 }, uCam: { value: new T.Vector3() }, uNight: { value: 0 } };
      const reflMat = new T.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false,
        vertexShader: `uniform mat4 uTexMat; varying vec4 vUv4; varying vec3 vW;
          void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz;
            vUv4 = uTexMat * w; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: `uniform sampler2D tRefl; uniform float uTime, uNight; uniform vec3 uCam;
          varying vec4 vUv4; varying vec3 vW;
          void main(){ vec4 uv4 = vUv4;
            uv4.xy += (sin(vW.x*0.55+uTime*1.7)+sin(vW.z*0.8-uTime*2.3))*0.012*uv4.w; // 波紋扭曲
            vec3 refl = texture2DProj(tRefl, uv4).rgb;
            vec3 V = normalize(uCam - vW);
            float fres = 0.25 + 0.75*pow(1.0-max(V.y,0.0), 2.0);
            float a = clamp(fres, 0.0, 1.0) * (0.42 + uNight*0.4);
            gl_FragColor = vec4(refl, a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment> }` });
      const wy = (KH.waterY ? KH.waterY() : -0.6) + 0.06;
      const mkPlane = (lon, lat, w, h, yaw) => { const [x, z] = LL(lon, lat);
        const m = new T.Mesh(new T.PlaneGeometry(w, h).rotateX(-Math.PI / 2), reflMat);
        m.position.set(x, wy, z); m.rotation.y = yaw; m.renderOrder = 4; m.frustumCulled = false;
        root.add(m); return m; };
      const planes = [mkPlane(120.266, 22.614, 760, 780, 0),      // 高雄港（旗津對岸天際線倒影）
                      mkPlane(120.2915, 22.624, 62, 640, .12)];   // 愛河
      anim.reflWater = { rt, vCam, texMat, uni, planes, wy, frame: 0,
        render: () => { const cam = KH.camera(); if (!cam) return;
          const p = KH.player(); if (!p) return;
          const near = planes.some(pl => Math.hypot(pl.position.x - p.x, pl.position.z - p.z) < 620);
          if (!near) { planes.forEach(pl => { pl.visible = false; }); return; }
          planes.forEach(pl => { pl.visible = true; });
          if ((anim.reflWater.frame++ % 3) !== 0) return;        // 每 3 幀更新，顧效能
          const rw = anim.reflWater;
          rw.vCam.fov = cam.fov; rw.vCam.aspect = cam.aspect;
          rw.vCam.near = cam.near; rw.vCam.far = cam.far; rw.vCam.updateProjectionMatrix();
          const cp = new T.Vector3(); cam.getWorldPosition(cp);
          rw.vCam.position.set(cp.x, 2 * rw.wy - cp.y, cp.z);    // 鏡像相機
          const look = new T.Vector3(); cam.getWorldDirection(look);
          const tgt = cp.clone().add(look); tgt.y = 2 * rw.wy - tgt.y;
          rw.vCam.up.set(0, -1, 0); rw.vCam.lookAt(tgt);
          rw.vCam.updateMatrixWorld();
          rw.texMat.set(0.5,0,0,0.5, 0,0.5,0,0.5, 0,0,0.5,0.5, 0,0,0,1)
            .multiply(rw.vCam.projectionMatrix).multiply(rw.vCam.matrixWorldInverse);
          rw.uni.uCam.value.copy(cp); rw.uni.uNight.value = KH.night ? KH.night() : 0;
          rw.uni.uTime.value = performance.now() / 1000;
          planes.forEach(pl => { pl.visible = false; });
          const prevRT = renderer.getRenderTarget();
          const prevClip = renderer.clippingPlanes;
          renderer.localClippingEnabled = true;
          renderer.clippingPlanes = [new T.Plane(new T.Vector3(0, 1, 0), -(rw.wy - 0.1))]; // 只反射水面上方
          renderer.setRenderTarget(rw.rt);
          renderer.render(scene, rw.vCam);
          renderer.setRenderTarget(prevRT);
          renderer.clippingPlanes = prevClip;
          planes.forEach(pl => { pl.visible = true; }); } };
    } } catch (e) { console.warn('water reflection', e); }
  // ---------- 先進武器拾取：雷射槍/電漿砲散布地圖，發光浮空旋轉 ----------
  anim.pickups = [];
  const WPICK = { laser: ['雷射槍', 0x2ef2ff], plasma: ['電漿砲', 0xff3df0],
    t65: ['T65步槍', 0xffd23f], t65k2: ['T65K2步槍', 0xffb020], t86: ['T86步槍', 0x7ac74f],
    t91: ['T91步槍', 0x3a86ff], xt97: ['XT97步槍', 0x2ec4b6], t75p: ['T75手槍', 0xff8fab],
    t75mg: ['T75班用機槍', 0xff5a5a], grenade: ['手榴彈', 0xa8e063],
    rocketcannon: ['火箭炮', 0xff7b1e], flamethrower: ['噴火槍', 0xff4f2e], pan: ['平底鍋', 0xffd23f],
    slipper: ['藍白拖', 0x3a86ff], boba: ['珍奶炮', 0xff8fab], cone: ['三角錐', 0xe86a17], umbrella: ['愛心傘', 0xff5fa8],
    broom: ['掃把', 0xd8b25a], mop: ['拖把', 0xe8e4dc], bottle: ['酒瓶', 0x2ec46a], brick: ['磚頭', 0xa8442e],
    woodcrate: ['木箱', 0x9a6b3f], bat: ['棒球棍', 0xc9a06a], knife: ['西瓜刀', 0xb9c0c7],
    signboard: ['檳榔攤招牌', 0x1d9a5a], dart: ['夜市飛鏢', 0xffd23f] };
  function weaponPickup(kind, px, pz) { const [label, col] = WPICK[kind] || WPICK.laser;
    const g = new T.Group(); g.position.set(px, gH(px, pz), pz); root.add(g);
    const gun = new T.Group(); gun.position.y = 1.15; g.add(gun);
    if (kind === 'grenade') { const ball = new T.Mesh(sphHi, mat(0x4c5a33, .55));
      ball.scale.set(.42, .5, .42); gun.add(ball);
      B(gun, M.grey, .16, .16, .16, 0, .32, 0);
      const pin = new T.Mesh(new T.TorusGeometry(.14, .025, 6, 16), mat(col, .3, col, 1.2));
      pin.position.set(.18, .42, 0); gun.add(pin); }
    else if (kind === 't75p') { B(gun, mat(0x2a3242, .35), .15, .2, .62, 0, .08, .1);
      B(gun, M.dark, .13, .44, .18, 0, -.22, -.16).rotation.x = .2;
      B(gun, mat(col, .25, col, 1.4), .07, .08, .2, 0, .1, .48); }
    else if (kind === 'rocketcannon') { for (const oy of [-.16, .1]) for (const ox of [-.15, .15])
        C(gun, mat(0x4c5a33, .5), .11, 1.7, ox, oy, 0, 0, Math.PI / 2);
      B(gun, M.dark, .5, .16, .5, 0, -.34, 0); B(gun, mat(col, .25, col, 1.4), .12, .2, .4, 0, .34, .1); }
    else if (kind === 'flamethrower') { C(gun, mat(0xc8102e, .4), .2, .85, -.24, .05, -.25, 0, Math.PI / 2);
      C(gun, mat(0xe86a17, .4), .2, .85, .24, .05, -.25, 0, Math.PI / 2);
      B(gun, M.dark, .14, .18, 1.15, 0, -.05, .25);
      const noz = new T.Mesh(coneG, mat(col, .3, col, 1.2)); noz.scale.set(.34, .55, .34);
      noz.rotation.x = Math.PI / 2; noz.position.set(0, -.05, .95); gun.add(noz); }
    else if (kind === 'pan') { C(gun, mat(0x2b2f36, .35), .42, .09, 0, .18, 0);
      C(gun, mat(0x4a5058, .3), .36, .05, 0, .25, 0);
      B(gun, M.dark, .11, .06, .75, 0, .14, -.68); }
    else if (kind === 'slipper') { B(gun, mat(0xf2f2ee, .7), .34, .07, .92, 0, 0, 0);
      B(gun, mat(0x2f5fd0, .7), .36, .05, .94, 0, -.06, 0);
      B(gun, mat(0x2f5fd0, .7), .3, .12, .16, 0, .09, .18); }
    else if (kind === 'boba') { C(gun, mat(0xf5ead2, .5), .3, .85, 0, .05, 0);
      C(gun, mat(0xe8b48c, .5), .27, .55, 0, -.02, 0);
      for (let i = 0; i < 7; i++) { const b = new T.Mesh(sphHi, M.black);
        b.scale.set(.13, .13, .13); b.position.set((rnd() - .5) * .34, -.3, (rnd() - .5) * .34); gun.add(b); }
      C(gun, mat(0xff5fa8, .4), .045, .8, .12, .72, 0, .25); }
    else if (kind === 'cone') { const cn = new T.Mesh(coneG, mat(0xe86a17, .6));
      cn.scale.set(.72, 1.05, .72); cn.position.y = .12; gun.add(cn);
      C(gun, M.white, .24, .24, 0, .1, 0); B(gun, mat(0xc8551a, .65), .78, .08, .78, 0, -.42, 0); }
    else if (kind === 'umbrella') { const um = new T.Mesh(coneG, mat(0xff5fa8, .55));
      um.scale.set(1.15, .42, 1.15); um.position.y = .42; gun.add(um);
      C(gun, M.grey, .035, 1.25, 0, -.18, 0); }
    else if (kind === 'broom' || kind === 'mop') { C(gun, mat(kind === 'broom' ? 0x9a6b3f : 0xb9c0c7, .6), .045, 1.9, 0, 0, 0, 0, Math.PI / 2);
      const hd = new T.Mesh(coneG, mat(kind === 'broom' ? 0xd8b25a : 0xe8e4dc, .85));
      hd.scale.set(.5, .85, .5); hd.rotation.z = Math.PI / 2; hd.position.set(1.25, 0, 0); gun.add(hd); }
    else if (kind === 'bottle') { C(gun, mat(0x1d6a3a, .25), .17, .8, 0, -.05, 0);
      C(gun, mat(0x1d6a3a, .25), .07, .5, 0, .55, 0); C(gun, mat(0xf2e3c9, .6), .175, .3, 0, -.08, 0); }
    else if (kind === 'brick') { B(gun, mat(0xa8442e, .9), .72, .36, .36, 0, 0, 0);
      B(gun, mat(0xbf5a38, .9), .74, .1, .38, 0, .14, 0); }
    else if (kind === 'woodcrate') { B(gun, mat(0x9a6b3f, .85), .85, .85, .85, 0, 0, 0);
      B(gun, mat(0x7d552f, .85), .9, .16, .9, 0, .2, 0); B(gun, mat(0x7d552f, .85), .9, .16, .9, 0, -.25, 0); }
    else if (kind === 'bat') { C(gun, mat(0xc9a06a, .55), .09, 1.7, 0, 0, 0, 0, Math.PI / 2);
      C(gun, M.dark, .055, .45, -.95, 0, 0, 0, Math.PI / 2); }
    else if (kind === 'knife') { B(gun, mat(0xb9c0c7, .25), 1.15, .2, .045, .25, .08, 0);
      B(gun, mat(0x6a4428, .7), .5, .13, .09, -.55, 0, 0); }
    else if (kind === 'signboard') { B(gun, mat(0x1d9a5a, .5, 0x0d7a44, .5), 1.35, 1.5, .1, 0, .25, 0);
      B(gun, mat(0xff5fa8, .4, 0xff2e88, .9), 1.1, 1.15, .12, 0, .25, 0);
      C(gun, M.dark, .05, .8, 0, -.85, 0); }
    else if (kind === 'dart') { const dt2 = new T.Mesh(coneG, mat(0xb9c0c7, .25));
      dt2.scale.set(.09, .5, .09); dt2.rotation.z = -Math.PI / 2; dt2.position.set(.45, 0, 0); gun.add(dt2);
      C(gun, mat(0xc8102e, .5), .045, .55, 0, 0, 0, 0, Math.PI / 2);
      B(gun, mat(0xffd23f, .5), .3, .3, .04, -.42, 0, 0); }
    else { const bull = kind === 't86' || kind === 'xt97', mg = kind === 't75mg';
      B(gun, mat(0x2a3242, .35), .16, .24, mg ? 1.5 : 1.15, 0, 0, bull ? -.1 : 0);               // 槍身
      B(gun, mat(0x3a4038, .6), .14, .2, .5, 0, -.02, bull ? -.62 : -.78);                        // 槍托
      B(gun, M.dark, .07, .09, mg ? .7 : .5, 0, .04, mg ? 1.05 : .8);                             // 槍管
      B(gun, mat(col, .25, col, 1.5), .18, .18, .26, 0, 0, bull ? -.25 : .12);                    // 發光標記
      B(gun, M.dark, .13, .42, .2, 0, -.3, bull ? -.3 : -.28).rotation.x = .25;                   // 握把
      B(gun, M.dark, .12, .4, .18, 0, -.32, bull ? -.42 : .18).rotation.x = -.15;                 // 彈匣
      if (kind === 't65' || kind === 't65k2') B(gun, M.dark, .08, .18, .55, 0, .24, .05);         // 提把
      if (kind === 't91' || kind === 'xt97') { B(gun, M.dark, .09, .1, .7, 0, .2, .1);
        B(gun, mat(col, .3, col, 1), .12, .16, .3, 0, .3, .05); }                                 // 軌道+瞄具
      if (mg) { B(gun, mat(0x3a4038, .6), .3, .34, .42, 0, -.3, .15);                             // 彈箱
        B(gun, M.dark, .06, .5, .06, -.18, -.42, .85).rotation.z = .3;
        B(gun, M.dark, .06, .5, .06, .18, -.42, .85).rotation.z = -.3; } }                       // 腳架
    sign(g, label, '#0b1c26', '#ffffff', Math.min(2.6, .55 + label.length * .34), .52, 0, 2.35, 0); // 名稱標示
    const ring = new T.Mesh(new T.TorusGeometry(1.05, .07, 8, 36),
      new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .9 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = .12; g.add(ring);                          // 地面光圈
    const pillar = new T.Mesh(new T.CylinderGeometry(.55, .85, 7, 14, 1, true),
      new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .16, depthWrite: false,
        blending: T.AdditiveBlending, side: T.DoubleSide }));
    pillar.position.y = 3.5; g.add(pillar);                                                     // 光柱（遠處看得到）
    const pk = { kind, g, gun, ring, pillar, x: px, z: pz, ph: rnd() * 9, respawn: 0 };
    anim.pickups.push(pk); return pk; }
  { const spots = [[P.station, 14, 6], [P.formosa, 8, 8], [P.liuhe, -10, 12], [P.pier2, 18, -4],
      [P.arena, 20, 18], [P.ruifeng, 6, -12], [P.tower85, 12, 10], [P.love, -8, 6],
      [P.stadium, 16, 14], [P.tsmc, 10, 10], [P.asia, 12, -8], [P.dragon, 8, 8]];
    const kinds = ['rocketcannon', 'flamethrower', 'pan', 'broom', 'bottle', 'brick', 'signboard', 'dart', 'bat', 'knife', 'slipper', 'boba'];
    spots.forEach(([p, dx, dz], i) => weaponPickup(kinds[i % kinds.length], p.x + dx, p.z + dz));
    for (let i = 0; i < 26; i++) { const e = pick(edges);                                        // 路邊隨機散布
      const pt = edgePoint(e, 15 + rnd() * Math.max(20, e.L - 30), (rnd() < .5 ? -1 : 1) * 6.8);
      const allKinds = kinds.concat(['mop', 'woodcrate', 'cone', 'umbrella', 'laser', 't65k2', 't91', 'grenade', 't75mg', 'plasma']);
      weaponPickup(allKinds[Math.floor(rnd() * allKinds.length)], pt.x, pt.z); } }
  // ---------- 劇情任務線：《港都發大財》五章（進度存 localStorage） ----------
  anim.story = { ch: Math.min(4, +(localStorage.getItem('kh_story_ch') || 0)), t: 0, said: false,
    chapters: [
      { title: '第一章・駁二的包裹', npc: '阿嬤', at: P.pier2, dx: 18, dz: 2, reward: 500,
        go: '去駁二找阿嬤拿包裹', line: '阿嬤：少年仔，這包鹽酥雞幫我送去六合，九層塔不要掉！' },
      { title: '第二章・六合夜市', npc: '攤販大哥', at: P.liuhe, dx: 6, dz: 10, reward: 700,
        go: '把鹽酥雞送到六合夜市', line: '大哥：讚啦！再幫我把珍奶送去美麗島站，半糖去冰！' },
      { title: '第三章・美麗島之光', npc: '站務員', at: P.formosa, dx: 10, dz: 6, reward: 900,
        go: '珍奶送到美麗島站', line: '站務員：光之穹頂下等你很久了！演唱會散場缺接駁，先去瑞豐拿鑰匙。' },
      { title: '第四章・瑞豐夜市', npc: '夜市女王', at: P.ruifeng, dx: 4, dz: -8, reward: 1200,
        go: '去瑞豐夜市拿接駁車鑰匙', line: '夜市女王：鑰匙給你，世運散場人山人海，靠你了，港都車神！' },
      { title: '第五章・世運演唱會散場', npc: '歌迷', at: P.stadium, dx: 22, dz: 12, reward: 2000,
        go: '趕到世運主場館接散場歌迷', line: '歌迷：你就是傳說中的港都車神！高雄發大財！（劇情完成，可重玩）' },
    ] };
  window.__KHStoryActive = true;
  { const c0 = anim.story.chapters[anim.story.ch];
    sign(root, '劇情・' + c0.npc, '#7a0a18', '#ffd23f', 5.2, 1.15, c0.at.x + c0.dx, gH(c0.at.x + c0.dx, c0.at.z + c0.dz) + 3.1, c0.at.z + c0.dz, 0);
    const beam = C(root, new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .28,
      blending: T.AdditiveBlending, depthWrite: false }), 1.6, 26, c0.at.x + c0.dx, gH(c0.at.x + c0.dx, c0.at.z + c0.dz) + 13, c0.at.z + c0.dz);
    anim.story.beam = beam; anim.story.signAt = [c0.at.x + c0.dx, c0.at.z + c0.dz]; }
  // 劇情 NPC 用真人素材（Rocketbox 蒙皮，揮手待機）
  if (KH.humanAt && anim.story) { const ids = ['f02g', 'm03', 'f03', 'm08', 'f05'];
    anim.story.chapters.forEach((c, i) => { try {
      KH.humanAt(c.at.x + c.dx + 2.2, c.at.z + c.dz, ids[i % ids.length]); } catch (e) {} }); }
  // ---------- 陸軍偵察：偵察兵巡邏 / 悍馬偵察車 / 無人機 ----------
  anim.soldiers = []; anim.drones = [];
  function soldier(px, pz, yaw, range) { const g = person(root, px, gH(px, pz), pz, yaw,
      { shirt: 0x4c5a33, pants: 0x3d4a2c, hat: 0x3d4a2c, backpack: true });
    const rifle = new T.Group(); rifle.position.set(.3, 1.18, .22); rifle.rotation.x = .5; g.add(rifle);
    B(rifle, M.dark, .07, .12, .95, 0, 0, 0); B(rifle, M.dark, .05, .3, .12, 0, -.18, .05);
    B(rifle, mat(0x3d4a2c, .7), .08, .14, .3, 0, -.02, -.55);
    g.userData.walk = true;
    anim.soldiers.push({ g, x0: px, z0: pz, yaw, range, ph: rnd() * 9 }); return g; }
  soldier(P.station.x + 18, P.station.z + 10, 0, 26); soldier(P.station.x - 14, P.station.z - 8, Math.PI, 22);
  soldier(P.pier2.x + 24, P.pier2.z + 4, Math.PI / 2, 30); soldier(P.arena.x + 30, P.arena.z + 26, 0, 24);
  soldier(P.tower85.x + 16, P.tower85.z + 12, Math.PI / 2, 26); soldier(P.stadium.x + 20, P.stadium.z + 16, 0, 30);
  function humvee(parent) { const g = new T.Group(); parent.add(g);
    const camo = mat(0x4c5a33, .65), camo2 = mat(0x3d4a2c, .65);
    B(g, camo, 2.2, .75, 4.7, 0, .85, 0); B(g, camo2, 2.05, .8, 2.5, 0, 1.6, -.35); driverIn(g, -.5, .72, .35, 0x4c5a33);
    B(g, M.glass, 1.9, .55, .12, 0, 1.72, .92); B(g, M.glass, .12, .5, 1.6, -1.04, 1.68, -.3);
    B(g, M.glass, .12, .5, 1.6, 1.04, 1.68, -.3);
    B(g, camo2, 1.7, .18, 1.1, 0, 2.1, -.5);                                                    // 車頂偵察艙
    C(g, M.dark, .07, 1.5, .8, 2.6, -1.5);                                                      // 天線
    const dish = new T.Mesh(new T.SphereGeometry(.42, 12, 6, 0, Math.PI * 2, 0, 1.1), mat(0xd8d8dc, .4));
    dish.position.set(-.55, 2.35, -.5); dish.rotation.x = -.7; g.add(dish); g.userData.dish = dish; // 偵察雷達碟
    B(g, mat(0xff3344, .3, 0xff2233, 1.2), .3, .14, .08, -.7, 1.05, -2.38);
    B(g, mat(0xfff2b0, .3, 0xffdd66, 1), .34, .18, .08, -.72, .95, 2.38);
    B(g, mat(0xfff2b0, .3, 0xffdd66, 1), .34, .18, .08, .72, .95, 2.38);
    for (const [wx, wz] of [[-.95, 1.55], [.95, 1.55], [-.95, -1.55], [.95, -1.55]])
      C(g, M.black, .46, .34, wx, .46, wz, 0, Math.PI / 2);
    return g; }
  for (let i = 0; i < 3; i++) { const a = { kind: 'humvee', behavior: 'normal', g: humvee(root),
      e: null, s: 0, dir: 1, lane: 3.4, speed: 9, stopT: 0, turnT: 0, ph: rnd() * 9 };
    spawnAgent(a, P.station.x, P.station.z); anim.trucks.push(a); }
  function drone(cx, cz, rad, hgt) { const g = new T.Group(); root.add(g);
    B(g, mat(0x2b3038, .4), .62, .18, .62, 0, 0, 0);
    const rotors = [];
    for (const [rx, rz] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]) {
      B(g, M.dark, .5, .06, .08, rx * .6, .05, rz * .6).rotation.y = Math.atan2(rx, rz);
      const rot = B(g, new T.MeshBasicMaterial({ color: 0xcccccc, transparent: true, opacity: .45 }),
        .72, .02, .09, rx, .14, rz); rotors.push(rot);
      C(g, M.dark, .05, .14, rx, .06, rz); }
    const cam = new T.Mesh(sphHi, mat(0x11151c, .25)); cam.scale.set(.2, .2, .2);
    cam.position.set(0, -.18, .18); g.add(cam);
    B(g, mat(0xff3344, .3, 0xff2233, 2), .09, .09, .09, 0, .14, -.3);                          // 紅色信標
    const cone = new T.Mesh(new T.ConeGeometry(4.2, hgt, 18, 1, true),
      new T.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: .07, depthWrite: false,
        blending: T.AdditiveBlending, side: T.DoubleSide }));
    cone.position.y = -hgt / 2; g.add(cone);                                                    // 探照光錐
    anim.drones.push({ g, rotors, cx, cz, rad, hgt, ph: rnd() * 9, spd: .14 + rnd() * .08 }); }
  drone(P.station.x, P.station.z, 55, 34); drone(P.pier2.x, P.pier2.z, 70, 40);
  drone(P.arena.x, P.arena.z, 60, 36);
  // ---------- 侵擾事件：軍機繞台 / 軍艦海巡對峙 / 防空演習（遊戲化） ----------
  anim.jets = []; anim.ships = []; anim.event = { t: 38, active: 0 };
  function jet(col, accent) { const g = new T.Group(); root.add(g);
    const body = new T.Mesh(new T.CylinderGeometry(.55, .95, 13, 10).rotateX(Math.PI / 2), mat(col, .3));
    g.add(body);
    const nose = new T.Mesh(new T.ConeGeometry(.55, 3.4, 10).rotateX(Math.PI / 2), mat(col, .3));
    nose.position.z = 8.1; g.add(nose);
    B(g, M.glass, .8, .55, 2.2, 0, .62, 4.6);                                                   // 座艙
    for (const sx of [-1, 1]) { const wing = B(g, mat(col, .35), 5.6, .16, 2.6, sx * 3.1, -.1, -1.6);
      wing.rotation.y = sx * -.42;                                                              // 三角翼
      B(g, mat(accent, .4), .14, 1.7, 1.6, sx * 1.05, .85, -5.6);                              // 雙垂尾
      B(g, mat(0xffa040, .3, 0xff7722, 2.2), .62, .62, .5, sx * .55, 0, -6.7); }                // 引擎尾焰
    g.visible = false; return g; }
  for (let i = 0; i < 3; i++) anim.jets.push({ g: jet(0x8a939e, 0xc8102e), off: i * 26, side: (i - 1) * 22 });
  for (let i = 0; i < 2; i++) anim.jets.push({ g: jet(0x6b7c8d, 0x2456a6), off: 90 + i * 30, side: (i ? 34 : -34), roc: true }); // 國軍伴飛
  function ship(col, accent, px, pz, yaw, label) { const g = new T.Group();
    g.position.set(px, -.4, pz); g.rotation.y = yaw; root.add(g);
    B(g, mat(col, .5), 11, 4.5, 78, 0, 2.2, 0);
    const bow = new T.Mesh(new T.ConeGeometry(5.5, 20, 4).rotateX(Math.PI / 2), mat(col, .5));
    bow.scale.y = .42; bow.position.set(0, 2.2, 48); bow.rotation.y = Math.PI / 4; g.add(bow);
    B(g, mat(0xe8ecef, .5), 8.5, 5, 20, 0, 6.8, -2);                                            // 艦橋
    B(g, M.glass, 8.6, 1.4, 12, 0, 8.6, 2);
    C(g, M.dark, .35, 13, 0, 14, -4);                                                           // 桅杆
    const radar = B(g, mat(0xd8d8dc, .4), 4.6, .35, .8, 0, 19.5, -4); g.userData.radar = radar;
    B(g, mat(accent, .45), 6, 2.6, 9, 0, 5.6, 22);                                              // 炮塔/直升機庫
    C(g, M.dark, .28, 9, 0, 7, 30, 0, Math.PI / 2 - .12);                                       // 主炮
    sign(g, label, '#10222e', '#ffffff', 17, 3.4, 5.65, 3.4, -6, Math.PI / 2);
    anim.ships.push({ g, x0: px, z0: pz, ph: rnd() * 9 }); return g; }
  { const sea = at(120.2520, 22.6150), sea2 = at(120.2620, 22.6000);
    ship(0x5d6a72, 0x8a2a2a, sea.x, sea.z, .5, '解放軍艦');                                     // 外海軍艦
    ship(0xf0f2f4, 0x2456a6, sea2.x, sea2.z, .5, '海巡署'); }                                   // 海巡對峙
  // ---------- 搶車系統：所有路上載具都能搶（駕駛都是 NPC） ----------
  const STEAL = {
    scooter:    { tn: 'moto',   label: '機車',       wanted: 1, hp: 70, L: 1.95, W: .72,  line: '欸！我的機車！搶劫啊！' },
    mobility:   { tn: 'scooter', label: '代步車',    wanted: 1, hp: 45, L: 1.26, W: .62,  line: '我的代步車！來人啊！' },
    wheelchair: { tn: 'wheel',  label: '電動輪椅',   wanted: 1, hp: 40, L: 1.1,  W: .68,  line: '連輪椅都搶？！報警！' },
    truck:      { tn: 'truck',  label: '大卡車',     wanted: 2, hp: 240, L: 11.4, W: 2.5,  line: '我的車！貨還在上面！' },
    bus:        { tn: 'bus',    label: '公車',       wanted: 2, hp: 220, L: 10.6, W: 2.55, line: '乘客還沒下車啊！' },
    campaign:   { tn: 'van',    label: '宣傳車',     wanted: 2, hp: 130, L: 5.6,  W: 2.3,  line: '選舉車也搶？！' },
    humvee:     { tn: 'van',    label: '軍用悍馬',   wanted: 2, hp: 170, L: 4.7,  W: 2.2,  line: '站住！這是軍車！' },
  };
  const stealAgents = () => [...anim.scooters, ...anim.specials, ...anim.trucks, ...anim.buses, ...anim.campaign];
  function stealDist(a, p) { const cfg = STEAL[a.kind]; if (!cfg || a.stolen) return 1e9;
    const gp = a.g.position, yaw = a.g.rotation.y, fx = Math.sin(yaw), fz = Math.cos(yaw);
    const dx = p.x - gp.x, dz = p.z - gp.z, lz = dx * fx + dz * fz, lx = dx * -fz + dz * fx;
    return Math.hypot(Math.max(0, Math.abs(lx) - cfg.W / 2), Math.max(0, Math.abs(lz) - cfg.L / 2)); }
  function nearestSteal(p, maxD) { let best = null, bd = maxD;
    for (const a of stealAgents()) { const d = stealDist(a, p); if (d < bd) { bd = d; best = a; } }
    return best; }
  // 載具血量：冒煙 → 起火 → 爆炸 → 殘骸（槍打得到，連鎖爆炸）
  function agentFire(a) { if (a.fireG) return a.fireG;
    const g = new T.Group(); g.position.y = .75; a.g.add(g);
    const outer = new T.Mesh(coneG, new T.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: .75, depthWrite: false }));
    outer.scale.set(1.5, 2.4, 1.5); outer.position.y = .9; g.add(outer);
    const inner = new T.Mesh(coneG, new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .85, depthWrite: false }));
    inner.scale.set(.85, 1.6, .85); inner.position.y = .65; g.add(inner);
    const smoke = new T.Mesh(coneG, new T.MeshBasicMaterial({ color: 0x2a2a2e, transparent: true, opacity: .4, depthWrite: false }));
    smoke.scale.set(1.1, 3.2, 1.1); smoke.position.y = 2.1; g.add(smoke);
    g.visible = false; a.fireG = g; a.fireOuter = outer; a.fireInner = inner; a.smokeCone = smoke; return g; }
  function damageAgent(a, dmg) { const cfg = STEAL[a.kind]; if (!cfg || a.stolen || a.exploded) return;
    if (a.hp == null) a.hp = cfg.hp;
    a.hp = Math.max(0, a.hp - dmg);
    const frac = a.hp / cfg.hp, fg = agentFire(a);
    if (frac < .62) { fg.visible = true; a.smokeCone.visible = true;
      a.fireOuter.visible = a.fireInner.visible = frac < .35; }
    if (frac < .35 && !a.fire) { a.fire = true; toast('🔥 ' + cfg.label + '起火了！'); }
    else if (frac < .62 && !a.smoked) { a.smoked = true; toast(cfg.label + '冒煙了（血量 ' + Math.round(frac * 100) + '%）'); }
    if (a.hp <= 0 && !a.fuse) a.fuse = .55; }
  function explodeAgent(a) { if (a.exploded) return; const cfg = STEAL[a.kind], gp = a.g.position;
    a.exploded = true; a.fire = false; a.fuse = 0;
    if (KH.spawnWreck) KH.spawnWreck(cfg.tn, gp.x, gp.z, a.g.rotation.y);   // 燒焦殘骸留在原地
    a.stolen = true; a.respawnT = 26; a.g.visible = false;
    toast('💥 ' + cfg.label + '爆炸了！');
    if (KH.explodeAt) KH.explodeAt(gp.x, gp.z, 10, 150); }                  // 連鎖爆炸波及鄰車
  window.__KHShootNear = (x, z, dx, dz, R, dmg) => { let best = null, bt = R;
    let bestChunk = null, ct = R; // 可破壞物射線判定（整塊都打得到）
    for (const c of anim.chunks) { if (c.state !== 0) continue;
      const ox = c.o.position.x - x, oz = c.o.position.z - z;
      const t = ox * dx + oz * dz; if (t < 0 || t > ct) continue;
      const perp = Math.abs(ox * dz - oz * dx);
      if (perp < c.r + .35) { ct = t; bestChunk = c; } }
    for (const a of stealAgents()) { const cfg = STEAL[a.kind]; if (!cfg || a.stolen || a.exploded) continue;
      const gp = a.g.position, yaw = a.g.rotation.y, fx = Math.sin(yaw), fz = Math.cos(yaw), rx = -fz, rz = fx;
      const ox = x - gp.x, oz = z - gp.z;
      const lox = ox * rx + oz * rz, loz = ox * fx + oz * fz, ldx = dx * rx + dz * rz, ldz = dx * fx + dz * fz;
      let t0 = 0, t1 = bt, ok = true;
      for (const [lo, ld, half] of [[lox, ldx, cfg.W / 2 + .3], [loz, ldz, cfg.L / 2 + .3]]) {
        if (Math.abs(ld) < 1e-6) { if (Math.abs(lo) > half) { ok = false; break; } continue; }
        let ta = (-half - lo) / ld, tb = (half - lo) / ld; if (ta > tb) [ta, tb] = [tb, ta];
        t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) { ok = false; break; } }
      if (ok && t0 < bt) { bt = t0; best = a; } }
    if (bestChunk && ct <= bt) { bestChunk.hp -= dmg;
      if (bestChunk.hp <= 0) launchChunk(bestChunk, dx, dz, 6.5);
      else bestChunk.o.rotation.z += (rnd() - .5) * .08;
      sfx.noise(.14, .22, 700);
      const cp = bestChunk.o.position; return [cp.x, cp.y, cp.z]; }
    if (!best) return null;
    damageAgent(best, dmg); sfx.noise(.12, .18, 2400);
    const gp = best.g.position; return [gp.x, gp.y + .9, gp.z]; };
  window.__KHExplodeNear = (x, z, radius, dmg) => {
    breakAt(x, z, radius, Math.min(16, dmg / 11), 0, 0); // 爆炸碎裂牆壁木箱路障
    for (const a of stealAgents()) { const cfg = STEAL[a.kind]; if (!cfg || a.stolen || a.exploded) continue;
      const gp = a.g.position, d = Math.hypot(gp.x - x, gp.z - z);
      if (d > radius + cfg.L / 2) continue;
      damageAgent(a, dmg * Math.max(0, 1 - d / (radius + 2)));
      if (a.hp <= 0 && a.fuse) a.fuse = Math.max(a.fuse, .35 + d * .14); } };
  const tickAgents = dt => { for (const a of stealAgents()) { if (a.stolen || a.exploded) continue;
      if (a.fireG && a.fireG.visible) { const f = 1 + Math.sin(performance.now() / 90 + a.ph) * .22;
        a.fireOuter.scale.set(1.5 * f, 2.4 * f, 1.5 * f); a.fireInner.scale.set(.85 / f, 1.6 * f, .85 / f); }
      if (a.fuse > 0) { a.fuse -= dt; if (a.fuse <= 0) explodeAgent(a); continue; }
      if (a.fire) { damageAgent(a, 8 * dt); if (a.hp <= 0 && !a.fuse) a.fuse = .5; } } };
  window.__KHStealNear = () => { const p = KH.player(); if (!p || !KH.onFoot || !KH.onFoot()) return false;
    const a = nearestSteal(p, 3.1); if (!a) return false;
    const cfg = STEAL[a.kind], gp = a.g.position;
    if ((a.speed || 0) > 13 && a.stopT <= 0) { toast('太快了搶不到，等它慢下來！'); return true; }
    const ok = KH.steal && KH.steal(cfg.tn, gp.x, gp.z, a.g.rotation.y, cfg.label, cfg.wanted, cfg.line,
      a.stopT > 0 ? 0 : a.speed);
    if (!ok) toast('搶不到，換一台試試');
    if (ok) { a.stolen = true; a.respawnT = 18; a.g.visible = false;               // NPC 下車逃跑由核心處理
      sfx.noise(.25, .25, 900); }
    return true; };
  world = { root, anim, spawnAgent, rebuildChunk, edgePoint, KH, T, dummy, nearestSteal, STEAL, tickAgents };
  return true;
}
// ---------- 世界動畫 ----------
function updateWorld(dt, now) { if (!world) return; const { anim, KH, dummy, spawnAgent } = world;
  const p = KH.player(); if (!p) return;
  const v = spd();
  // 劇情任務推進：金色光柱指引，到點觸發對話＋獎勵，進度保存
  if (anim.story && storyOn) { const st = anim.story, c = st.chapters[st.ch];
    const tx = c.at.x + c.dx, tz = c.at.z + c.dz, d = Math.hypot(tx - p.x, tz - p.z);
    if (st.beam) { st.beam.position.set(tx, KH.groundH(tx, tz) + 13, tz);
      st.beam.material.opacity = .2 + Math.abs(Math.sin(now / 500)) * .22; }
    mission.textContent = `🎬 ${c.title}・${c.go}・距離 ${Math.round(d)}m・獎勵分 ${score}`;
    if (!st.said && d < 260) { st.said = true; toast('🎬 ' + c.title + '：' + c.go); }
    if (d < 9 && now - st.t > 2500) { st.t = now; toast(c.line); sfx.jingle();
      score += c.reward; localStorage.setItem('kh_enh_score', score);
      burst(W / 2, H * .38, 80, ['#ffd23f', '#ff5fa8', '#2ef2ff'], 480, 1.3, 4, 420);
      st.ch = (st.ch + 1) % st.chapters.length; st.said = false;
      localStorage.setItem('kh_story_ch', st.ch);
      setTimeout(() => toast('🎉 章節完成 +' + c.reward + '，下一章：' + st.chapters[st.ch].title), 2400); } }
  const moveAgent = a => { if (!a.e) return;
    if (a.stolen) { a.respawnT -= dt; if (a.respawnT <= 0) { a.stolen = false; a.exploded = false;
      a.hp = null; a.fire = false; a.smoked = false; a.fuse = 0; if (a.fireG) a.fireG.visible = false;
      a.g.visible = true; spawnAgent(a, p.x, p.z); } return; }   // 被搶走/炸掉的載具之後在別處重新出現（新 NPC）
    if (a.stopT > 0) { a.stopT -= dt;
      if (a.g.userData.bento) a.g.userData.bento.visible = true;
      return; }
    if (a.g.userData.bento) a.g.userData.bento.visible = false;
    let sp = a.speed;
    if (a.behavior === 'wander') { a.lane += Math.sin(now / 2400 + a.ph) * dt * 1.5;
      a.lane = Math.max(-6.2, Math.min(6.2, a.lane));
      if (rnd() < dt * .02) a.dir *= -1; }                    // 逆向/亂切
    a.s += a.dir * sp * dt;
    if (a.s < 6 || a.s > a.e.L - 6) {
      if (a.behavior === 'kaohsiung-left' && a.turnT <= 0) a.turnT = 1.6;  // 高雄式左轉：直接切過去
      if (a.turnT > 0) { a.turnT -= dt;
        const q = KH.ePt(a.e, Math.max(6, Math.min(a.e.L - 6, a.s)), {});
        const rx = -q.tz * a.dir, rz = q.tx * a.dir;
        const px2 = q.x + rx * (1.6 - a.turnT) * 7, pz2 = q.z + rz * (1.6 - a.turnT) * 7;
        a.g.position.set(px2, KH.groundH(px2, pz2), pz2);
        a.g.rotation.y = Math.atan2(q.tx * a.dir + rx * 1.4, q.tz * a.dir + rz * 1.4);
        if (a.turnT <= 0) spawnAgent(a, p.x, p.z);
        return; }
      spawnAgent(a, p.x, p.z); return; }
    if (a.behavior === 'bento' && rnd() < dt * .045) a.stopT = 5 + rnd() * 4; // 紅燈吃便當
    const wob = a.behavior === 'doublewhite' ? Math.sin(now / 380 + a.ph) * .22 : 0; // 騎雙白線
    const pt = world.edgePoint(a.e, a.s, a.lane + wob);
    const d = Math.hypot(pt.x - p.x, pt.z - p.z);
    if (d > 340) { spawnAgent(a, p.x, p.z); return; }
    a.g.position.set(pt.x, KH.groundH(pt.x, pt.z) + Math.abs(Math.sin(now / 90 + a.ph)) * .015, pt.z);
    a.g.rotation.y = Math.atan2(pt.tx * a.dir, pt.tz * a.dir) + (a.behavior === 'doublewhite' ? Math.sin(now / 380 + a.ph) * .06 : 0);
    a.g.rotation.z = a.behavior === 'doublewhite' ? Math.sin(now / 380 + a.ph) * .05 : 0; };
  if (anim.tickChunks) anim.tickChunks(dt);                       // 碎塊物理
  if (anim.reflWater) { try { anim.reflWater.render(); } catch (e) {} } // 水面反射
  if (v > 28 && anim.chunks) { // 開車撞碎牆/木箱/路障
    for (const c of anim.chunks) { if (c.state !== 0) continue;
      if (Math.hypot(c.o.position.x - p.x, c.o.position.z - p.z) < 2.6) {
        window.__KHBreakAt(p.x, p.z, 3.2, v / 6, Math.sin(p.yaw || 0), Math.cos(p.yaw || 0));
        KH.shake(Math.min(1, v / 70)); break; } } }
  anim.scooters.forEach(moveAgent); anim.trucks.forEach(moveAgent); anim.specials.forEach(moveAgent);
  if (world.tickAgents) world.tickAgents(dt);
  { const near = KH.onFoot && KH.onFoot() ? world.nearestSteal(p, 4.2) : null;   // 靠近提示：可以搶
    if (near) { const cfg = world.STEAL[near.kind];
      stealPrompt.textContent = ('ontouchstart' in window ? '按「上車」搶' : '按 F 搶') + cfg.label + '（駕駛是 NPC）';
      stealPrompt.style.display = 'block'; }
    else stealPrompt.style.display = 'none'; }
  if (anim.buses) anim.buses.forEach(moveAgent);
  if (anim.campaign) anim.campaign.forEach(moveAgent);
  // 空間音效：聽者跟玩家，機車/八加九排氣管/宣傳車廣播/陣頭鑼鼓依距離方位
  sfx.setListener(p.x, p.z, p.yaw || 0);
  if (sfx.ctx && sfx.ctx.state === 'running') {
    for (const a of anim.scooters) { const gp = a.g.position;
      const d2 = (gp.x - p.x) ** 2 + (gp.z - p.z) ** 2;
      if (d2 < 30 * 30 && now - (a.sndT || 0) > 2600) { a.sndT = now + Math.random() * 1800;
        if (a.g.userData.eightyNine) { sfx.toneAt(90, .55, 'sawtooth', .16, 210, gp.x, gp.z, .6); // 改車排氣管聲浪
          sfx.noiseAt(.4, .14, 700, gp.x, gp.z, .6); }
        else sfx.noiseAt(.45, .1, 1100, gp.x, gp.z, .7); } }                                     // 機車經過聲像
    for (const a of anim.campaign || []) { const gp = a.g.position;
      const d2 = (gp.x - p.x) ** 2 + (gp.z - p.z) ** 2;
      if (d2 < 170 * 170 && (a.shoutT -= dt) <= 0) { a.shoutT = 7;
        [392, 494, 587, 494].forEach((f, i) => setTimeout(() =>
          sfx.toneAt(f, .34, 'square', .07, null, gp.x, gp.z, 2.6), i * 300)); } }               // 宣傳車廣播
    if (anim.procession) { const gp = anim.procession.g.position;
      const d2 = (gp.x - p.x) ** 2 + (gp.z - p.z) ** 2;
      if (d2 < 120 * 120 && now - (anim.drumT || 0) > 900) { anim.drumT = now;
        sfx.toneAt(75, .3, 'sine', .22, 45, gp.x, gp.z, 1.4);                                    // 陣頭大鼓
        sfx.noiseAt(.12, .08, 3200, gp.x, gp.z, 1.6); } } }                                      // 鈸聲
  // 廟會陣頭往返
  if (anim.procession) { const pr = anim.procession; pr.t += dt;
    const off = Math.sin(pr.t * .07) * 34, dirS = Math.cos(pr.t * .07) >= 0 ? 1 : -1;
    pr.g.position.set(pr.cx + off, KH.groundH(pr.cx + off, pr.cz), pr.cz);
    pr.g.rotation.y = dirS > 0 ? Math.PI / 2 : -Math.PI / 2;
    pr.members.forEach((m, i) => { m.position.y = Math.abs(Math.sin(now / 260 + i)) * .09; }); }
  // 渡輪旗津往返
  if (anim.ferry) { const f = anim.ferry; f.t = (f.t + dt * .008) % 2;
    const k = f.t < 1 ? f.t : 2 - f.t;
    const fx = f.a.x + (f.b.x - f.a.x) * k, fz = f.a.z + (f.b.z - f.a.z) * k;
    f.g.position.set(fx, -.35 + Math.sin(now / 900) * .12, fz);
    f.g.rotation.y = Math.atan2((f.b.x - f.a.x) * (f.t < 1 ? 1 : -1), (f.b.z - f.a.z) * (f.t < 1 ? 1 : -1)); }
  // 人潮彈跳（五官跟著頭的方向走，任何距離都有臉）
  if (anim.crowd) for (const c of anim.crowd) { c.base.forEach((b, i) => {
      const bob = Math.abs(Math.sin(now / 420 + b.ph)) * .07, sway = Math.sin(now / 640 + b.ph) * .05;
      const yaw = b.ph + sway, fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
      dummy.rotation.set(0, yaw, sway * .6);
      dummy.position.set(b.x, b.y + .42 * b.sc, b.z); dummy.scale.set(.3 * b.sc, .24 * b.sc, .3 * b.sc);
      dummy.updateMatrix(); c.legIM.setMatrixAt(i, dummy.matrix);                                  // 腿
      dummy.position.y = b.y + (1.08 + bob) * b.sc; dummy.scale.set(.92 * b.sc, .72 * b.sc, .62 * b.sc);
      dummy.updateMatrix(); c.bodyIM.setMatrixAt(i, dummy.matrix);                                 // 軀幹
      for (const sx of [-1, 1]) { const k = i * 2 + (sx > 0 ? 1 : 0);                              // 手臂
        dummy.rotation.set(Math.sin(now / 420 + b.ph) * .18 * sx, yaw, sx * .22);
        dummy.position.set(b.x + rx * sx * .27 * b.sc, b.y + (1.08 + bob) * b.sc, b.z + rz * sx * .27 * b.sc);
        dummy.scale.set(.13 * b.sc, .3 * b.sc, .13 * b.sc);
        dummy.updateMatrix(); c.armIM.setMatrixAt(k, dummy.matrix); }
      dummy.rotation.set(0, yaw, sway * .6);
      const hy = b.y + (1.66 + bob) * b.sc;
      dummy.position.set(b.x, hy, b.z); dummy.scale.set(.31 * b.sc, .37 * b.sc, .33 * b.sc);
      dummy.updateMatrix(); c.headIM.setMatrixAt(i, dummy.matrix);                                 // 頭
      dummy.position.set(b.x - fx * .035 * b.sc, b.y + (1.78 + bob) * b.sc, b.z - fz * .035 * b.sc);
      dummy.scale.set(.335 * b.sc, .29 * b.sc, .345 * b.sc);
      dummy.updateMatrix(); c.hairIM.setMatrixAt(i, dummy.matrix);                                 // 頭髮（後挪不遮臉）
      const face = (im, k, lx, ly, lz, sx2, sy2, sz2) => {                                        // 五官定位
        dummy.position.set(b.x + (rx * lx + fx * lz) * b.sc, hy + ly * b.sc, b.z + (rz * lx + fz * lz) * b.sc);
        dummy.scale.set(sx2 * b.sc, sy2 * b.sc, sz2 * b.sc);
        dummy.updateMatrix(); im.setMatrixAt(k, dummy.matrix); };
      for (const sx of [-1, 1]) { const k = i * 2 + (sx > 0 ? 1 : 0);
        face(c.eyeIM, k, sx * .062, .045, .148, .056, .066, .034);                                 // 眼白
        face(c.pupilIM, k, sx * .062, .045, .17, .03, .038, .022);                                 // 瞳孔
        face(c.browIM, k, sx * .065, .118, .152, .08, .018, .022);                                 // 眉毛
        face(c.cheekIM, k, sx * .105, -.06, .128, .074, .048, .024);                               // 腮紅
        face(c.earIM, k, sx * .155, -.01, 0, .054, .094, .074); }                                  // 耳朵
      face(c.noseIM, i, 0, -.025, .168, .05, .076, .064);                                          // 鼻子
      face(c.mouthIM, i, 0, -.125, .146, .09, .024, .024);                                         // 嘴唇
      if (b.mask) face(c.maskIM, i, 0, -.08, .145, .25, .16, .06);                                 // 口罩
      else face(c.maskIM, i, 0, -10, 0, .001, .001, .001);
      if (b.glasses) face(c.glassesIM, i, 0, .05, .172, .27, .075, .02);                           // 眼鏡框
      else face(c.glassesIM, i, 0, -10, 0, .001, .001, .001); });
    for (const im of [c.bodyIM, c.headIM, c.hairIM, c.legIM, c.armIM, c.eyeIM, c.pupilIM,
      c.browIM, c.noseIM, c.mouthIM, c.cheekIM, c.earIM, c.maskIM, c.glassesIM]) im.instanceMatrix.needsUpdate = true; }
  // 精緻人物動畫：呼吸/左右張望/手臂微擺（陣頭成員加走路擺臂抬腿）
  if (anim.people) for (const g of anim.people) { const pt = g.userData.parts; if (!pt) continue;
    const t = now / 1000 + g.userData.ph, inProc = anim.procession && anim.procession.members.includes(g);
    if (inProc || g.userData.walk) { const sw = Math.sin(t * 7.5);
      pt.armL.rotation.x = sw * .75; pt.armR.rotation.x = -sw * .75;
      pt.legL.rotation.x = -sw * .55; pt.legR.rotation.x = sw * .55;
      pt.kneeL.rotation.x = Math.max(0, -sw) * .7; pt.kneeR.rotation.x = Math.max(0, sw) * .7;
      pt.head.rotation.y = Math.sin(t * 1.4) * .18; }
    else { pt.torso.scale.y = .34 + Math.sin(t * 1.9) * .008;                                      // 呼吸
      pt.head.rotation.y = Math.sin(t * .55) * .38; pt.head.rotation.x = Math.sin(t * .8) * .06;  // 張望
      if (!pt.armL.rotation.x) pt.armL.rotation.x = Math.sin(t * 1.9) * .05;
      if (!pt.armR.rotation.x) pt.armR.rotation.x = -Math.sin(t * 1.9) * .05; } }
  // LED 廣告牆輪播
  for (const led of anim.led) { led.t -= dt; if (led.t > 0) continue; led.t = 3.2;
    led.i = (led.i + 1) % led.texts.length; const g = led.c.getContext('2d');
    const hues = ['#7a0a18', '#0b2a4a', '#123a2a', '#3a1450'];
    g.fillStyle = hues[led.i % hues.length]; g.fillRect(0, 0, 512, 256);
    g.strokeStyle = '#ffd23f'; g.lineWidth = 8; g.strokeRect(10, 10, 492, 236);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 64px "Noto Sans TC",sans-serif'; g.fillText(led.texts[led.i], 256, 128);
    led.tex.needsUpdate = true; }
  if (anim.jet) anim.jet.scale.y = 6.5 + Math.sin(now / 300) * .8;
  if (anim.refl) anim.refl.material.opacity = .34 + KH.night() * .34;
  // 武器拾取：浮空旋轉/光圈脈動，靠近撿起，45 秒後在玩家附近路邊重生
  if (anim.pickups) for (const pk of anim.pickups) {
    if (pk.respawn > 0) { pk.respawn -= dt;
      if (pk.respawn <= 0) { const e = pick(world.KH.edges().filter(ed => ed.L > 40 && !ed.closed));
        const pt = world.edgePoint(e, 15 + Math.random() * Math.max(20, e.L - 30), (Math.random() < .5 ? -1 : 1) * 6.8);
        if (Math.hypot(pt.x - p.x, pt.z - p.z) < 420) { pk.x = pt.x; pk.z = pt.z;
          pk.g.position.set(pt.x, KH.groundH(pt.x, pt.z), pt.z); pk.g.visible = true; }
        else pk.respawn = 5; }
      continue; }
    pk.gun.rotation.y = now / 620 + pk.ph;
    pk.gun.position.y = 1.15 + Math.sin(now / 480 + pk.ph) * .16;
    const pulse = 1 + Math.sin(now / 300 + pk.ph) * .14;
    pk.ring.scale.set(pulse, pulse, 1); pk.pillar.material.opacity = .12 + Math.abs(Math.sin(now / 700 + pk.ph)) * .1;
    if (Math.hypot(pk.x - p.x, pk.z - p.z) < 2.8) {
      if (KH.giveWeapon && KH.giveWeapon(pk.kind)) { sfx.jingle(); flash = Math.max(flash, .22); }
      pk.g.visible = false; pk.respawn = 45; } }
  // 偵察兵巡邏往返
  if (anim.soldiers) for (const s of anim.soldiers) { const k = Math.sin(now / 5200 + s.ph);
    const dx = Math.sin(s.yaw), dz = Math.cos(s.yaw);
    s.g.position.set(s.x0 + dx * k * s.range, KH.groundH(s.x0 + dx * k * s.range, s.z0 + dz * k * s.range),
      s.z0 + dz * k * s.range);
    s.g.rotation.y = s.yaw + (Math.cos(now / 5200 + s.ph) >= 0 ? 0 : Math.PI); }
  // 無人機盤旋偵察（跟隨玩家附近空域）
  if (anim.drones) for (const d of anim.drones) { const a = now / 1000 * d.spd + d.ph;
    const cx = d.cx + (p.x - d.cx) * .12, cz = d.cz + (p.z - d.cz) * .12;
    d.g.position.set(cx + Math.cos(a) * d.rad, KH.groundH(cx, cz) + d.hgt + Math.sin(now / 900 + d.ph) * 1.6,
      cz + Math.sin(a) * d.rad);
    d.g.rotation.y = -a; d.g.rotation.z = .18;
    d.rotors.forEach((r, i) => { r.rotation.y = now / 12 * (i % 2 ? -1 : 1); }); }
  // 軍艦/海巡緩慢對峙巡航，雷達旋轉
  if (anim.ships) for (const s of anim.ships) { const k = Math.sin(now / 26000 + s.ph);
    s.g.position.x = s.x0 + k * 130; s.g.position.z = s.z0 + k * 60;
    s.g.position.y = -.4 + Math.sin(now / 1400 + s.ph) * .35;
    s.g.rotation.z = Math.sin(now / 1800 + s.ph) * .012;
    if (s.g.userData.radar) s.g.userData.radar.rotation.y = now / 700; }
  // 侵擾事件循環：防空演習警報+軍機繞台飛越，國軍伴飛應對
  if (anim.event) { const ev = anim.event;
    if (ev.active > 0) { ev.active -= dt; const prog = 1 - ev.active / 26;
      for (const j of anim.jets) { j.g.visible = true;
        const fx = p.x - 900 + prog * 1900 + j.off * 4, fz = p.z - 260 + j.side * 3 + prog * 320;
        j.g.position.set(fx, 118 + (j.roc ? 14 : 0) + Math.sin(now / 600 + j.off) * 2.5, fz);
        j.g.rotation.y = Math.atan2(1900, 320); j.g.rotation.z = -.12; }
      if (ev.active <= 0) { anim.jets.forEach(j => { j.g.visible = false; }); ev.t = 75 + Math.random() * 55; } }
    else if ((ev.t -= dt) <= 0) { ev.active = 26;
      toast('🚨 防空演習：軍機繞台，國軍偵察應對中');
      const ax = p.x - 260, az = p.z - 180;                                                      // 警報方位
      sfx.toneAt(660, 1.4, 'sine', .5, 990, ax, az, 30);
      setTimeout(() => sfx.toneAt(990, 1.4, 'sine', .5, 660, ax + 120, az + 60, 30), 1500);
      setTimeout(() => sfx.toneAt(660, 1.4, 'sine', .5, 990, ax + 240, az + 120, 30), 3000);
      sfx.noiseAt(3.5, .35, 500, p.x - 500, p.z - 200, 90); } }                                  // 軍機呼嘯聲像
  // 待轉區紅綠燈動畫：紅燈進場停等、綠燈整群起步左轉離開、下一紅燈新一批再進來
  if (anim.wait) { const W8 = anim.wait;
    const light = KH.light ? KH.light(W8.axis)
      : ((now / 1000) % 30 < 13 ? 'g' : (now / 1000) % 30 < 15 ? 'y' : 'r');
    W8.t += dt;
    if (light === 'g' && W8.state !== 'go' && W8.state !== 'gone') { W8.state = 'go'; W8.t = 0; }
    else if (light === 'r' && (W8.state === 'gone' || W8.state === 'go') && W8.t > 2.2) {
      W8.state = 'arrive'; W8.t = 0;
      for (const r of W8.riders) { r.sc.visible = true; }
      if (W8.car) W8.car.visible = true; }
    const easeOut = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
    for (const r of W8.riders) { const sc = r.sc;
      if (W8.state === 'arrive') { const k = easeOut((W8.t - r.delay) / 2.6);
        sc.position.set(r.x0, 0, r.z0 - (1 - k) * 17); sc.rotation.y = r.yaw0 * k;
        sc.rotation.z = Math.sin(now / 300 + r.ph) * .02 * k;
        if (sc.userData.bento) sc.userData.bento.visible = k > .92;
        if (k >= 1 && r === W8.riders[W8.riders.length - 1]) { W8.state = 'wait'; W8.t = 0; } }
      else if (W8.state === 'wait') {                                          // 停等：怠速抖動/左右張望/吃便當
        sc.position.set(r.x0, Math.abs(Math.sin(now / 130 + r.ph)) * .012, r.z0);
        sc.rotation.y = r.yaw0 + Math.sin(now / 1400 + r.ph) * .07;
        sc.rotation.z = Math.sin(now / 900 + r.ph) * .025; }
      else if (W8.state === 'go') { const lt = Math.max(0, W8.t - r.delay);    // 綠燈起步：先直行再左轉彎出
        const d = Math.min(1, lt / 3.4), acc = d * d * (3 - 2 * d);
        const bx = r.x0 + acc * acc * 19, bz = r.z0 + acc * 15 - acc * acc * 4;
        sc.position.set(bx, 0, bz);
        sc.rotation.y = r.yaw0 + acc * 1.35;                                   // 轉向橫向道路
        sc.rotation.z = -Math.sin(Math.min(1, acc * 1.4) * Math.PI) * .16;     // 壓車傾角
        if (sc.userData.bento) sc.userData.bento.visible = false;
        if (sc.userData.wheels) for (const w of sc.userData.wheels) w.rotation.x -= dt * (4 + acc * 22);
        if (lt > 4.6) sc.visible = false; } }
    if (W8.car) { const c = W8.car;
      if (W8.state === 'arrive') { const k = easeOut(W8.t / 2.8);
        c.position.set(0, 0, -(1 - k) * 16); c.rotation.y = W8.carYaw; }
      else if (W8.state === 'wait') { c.position.set(0, Math.abs(Math.sin(now / 160)) * .008, 0); }
      else if (W8.state === 'go') { const d = Math.min(1, Math.max(0, W8.t - .5) / 3.8), acc = d * d;
        c.position.set(acc * 22, 0, acc * 13); c.rotation.y = W8.carYaw - acc * .9;
        if (W8.t > 5) c.visible = false; } }
    if (W8.state === 'go' && W8.t > 5.4) { W8.state = 'gone'; W8.t = 0; } }
  // 機車海輪子轉動（速度感）
  for (const a of anim.scooters) { if (a.g.userData.wheels && a.stopT <= 0 && !a.stolen)
    for (const w of a.g.userData.wheels) w.rotation.x -= dt * a.speed * 2.6; }
  // 玩家周邊區塊重建（停車/待轉區/人肉擋車）
  const key = Math.round(p.x / 70) + ':' + Math.round(p.z / 70);
  if (key !== anim.chunkKey) { anim.chunkKey = key; world.rebuildChunk(p.x, p.z); }
  // 過坑洞震動
  if (v > 12) for (const h of potholes) { if (h.cool > now) continue;
    const dx = h.x - p.x, dz = h.z - p.z;
    if (dx * dx + dz * dz < 3.2) { h.cool = now + 4000; KH.shake(Math.min(1.1, v / 55));
      shakePx = Math.max(shakePx, Math.min(11, v / 7)); sfx.thud(); break; } }
}
// ---------- 主迴圈 ----------
let last = performance.now(), prevV = 0, worldTried = 0;
function tick(now) { let dt = Math.min(.05, (now - last) / 1000); last = now;
  const slow = now < slowUntil; if (slow) dt *= .32;
  const v = spd();
  if (!world && now - worldTried > 700) { worldTried = now; try { buildWorld(); } catch (e) { console.warn('enh world', e); } }
  try { updateWorld(dt, now); } catch (e) { /* 世界動畫不影響遊戲 */ }
  missionTick(dt, v);
  if (toastT && now - toastT > 2200) { toastEl.style.opacity = 0; toastT = 0; }
  // 碰撞碎片（車速驟降）
  if (prevV - v > 26 && v > 4) { burst(W / 2, H * .62, 46, ['#ffd23f', '#c8ccd4', '#8a8f96'], 380, .9, 4, 520);
    shakePx = Math.max(shakePx, 9); sfx.noise(.3, .3, 500); }
  prevV = v;
  x2.clearRect(0, 0, W, H);
  x2.save();
  if (shakePx > .3) { x2.translate((Math.random() - .5) * shakePx, (Math.random() - .5) * shakePx); shakePx *= .86; }
  if (slow) { x2.fillStyle = 'rgba(40,90,180,.13)'; x2.fillRect(0, 0, W, H); }
  if (now < boostUntil) { x2.strokeStyle = 'rgba(255,255,255,.4)'; x2.lineWidth = 2; x2.beginPath();
    for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, r0 = H * (.3 + Math.random() * .25);
      x2.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0);
      x2.lineTo(W / 2 + Math.cos(a) * (r0 + 70), H / 2 + Math.sin(a) * (r0 + 70)); } x2.stroke(); }
  if (v > 45) { const g = x2.createRadialGradient(W / 2, H / 2, H * .36, W / 2, H / 2, H * .88);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,10,20,${Math.min(.42, (v - 45) / 230)})`);
    x2.fillStyle = g; x2.fillRect(0, 0, W, H); }
  if (rain) { const g = x2.createLinearGradient(0, H * .55, 0, H);
    g.addColorStop(0, 'rgba(80,160,255,0)'); g.addColorStop(1, 'rgba(80,160,255,.15)');
    x2.fillStyle = g; x2.fillRect(0, H * .55, W, H * .45);
    x2.strokeStyle = 'rgba(180,220,255,.55)'; x2.lineWidth = 1; x2.beginPath();
    for (const d of drops) { d.y += dt * d.s * 1.5; d.x += dt * .09;
      if (d.y > 1) { d.y = 0; d.x = Math.random();
        if (splash.length < 55) splash.push({ x: d.x * W, y: H * (.72 + Math.random() * .26), r: 1, a: .7 }); }
      x2.moveTo(d.x * W, d.y * H); x2.lineTo(d.x * W - 4, d.y * H + 16 * d.s); }
    x2.stroke();
    for (let i = splash.length - 1; i >= 0; i--) { const s = splash[i]; s.r += dt * 38; s.a -= dt * 1.7;
      if (s.a <= 0) { splash.splice(i, 1); continue; }
      x2.strokeStyle = `rgba(190,225,255,${s.a})`; x2.beginPath();
      x2.ellipse(s.x, s.y, s.r, s.r * .32, 0, 0, 7); x2.stroke(); }
    if (storm && Math.random() < dt * .14) { lightning = .8; setTimeout(() => sfx.thunder(), 350); } }
  if (lightning > 0) { x2.fillStyle = `rgba(220,235,255,${lightning * .5})`; x2.fillRect(0, 0, W, H); lightning -= dt * 2.4; }
  if (flash > 0) { x2.fillStyle = `rgba(255,220,160,${flash * .45})`; x2.fillRect(0, 0, W, H); flash -= dt * 2.2; }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt;
    if (p.t > p.life) { parts.splice(i, 1); continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    x2.globalAlpha = 1 - p.t / p.life; x2.fillStyle = p.c;
    x2.beginPath(); x2.arc(p.x, p.y, p.s, 0, 7); x2.fill(); }
  x2.globalAlpha = 1; x2.restore();
  requestAnimationFrame(tick); }
applyGrade();
requestAnimationFrame(tick);
})();
