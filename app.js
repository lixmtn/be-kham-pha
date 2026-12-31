'use strict';
/* Bé Khám Phá — khoa học + nhà khoa học + cổ tích Việt Nam cho bé 4–5 tuổi.
   Vanilla JS, offline, giọng đọc = speechSynthesis tiếng Việt của iPad.
   Mỗi chủ đề (space.js, body.js, scientists.js, tales.js) gọi KP.module({...}) để đăng ký. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

const KP = (() => {
  const app = $('#app'), fx = $('#fx');

  /* ---------------- state ---------------- */
  const KEY = 'be-kham-pha-v1';
  const DEFAULT = { name: 'Pony', done: {}, rate: 1, voice: '', voiceEn: '', lang: 'vi', limit: 20, play: { ms: 0, last: 0 }, hidden: ['sci', 'studio', 'world', 'nature'] };
  let S;
  try { S = Object.assign(structuredClone(DEFAULT), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = structuredClone(DEFAULT); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  const EN = S.lang === 'en';
  document.documentElement.lang = EN ? 'en' : 'vi';
  document.title = EN ? 'Little Explorer' : 'Bé Khám Phá';
  /** L(tiếng Việt, English) — chọn chuỗi theo ngôn ngữ đang dùng (đổi ngôn ngữ = tải lại trang) */
  const L = (vi, en) => (EN && en != null ? en : vi);
  function setLang(lang) { S.lang = lang; save(); stopVoice(); location.reload(); }

  /* ---------------- timers (dọn khi đổi màn) ---------------- */
  let timers = [], cleanups = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const every = (fn, ms) => { const t = setInterval(fn, ms); timers.push(t); return t; };
  const onLeave = fn => cleanups.push(fn);
  function clearScreen() {
    timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = [];
    cleanups.forEach(f => { try { f(); } catch {} }); cleanups = [];
    stopVoice();
  }

  /* ---------------- giọng đọc ---------------- */
  let viVoice = null, viVoices = [], lastSaid = '', qToken = 0;
  const voiceScore = v => (/premium/i.test(v.voiceURI + v.name) ? 100 : /enhanced|natural|neural/i.test(v.voiceURI + v.name) ? 60 : 0) + (/Linh/i.test(v.name) ? 5 : 0);
  function loadVoice() {
    const want = EN ? /^en/i : /^vi/i, pref = EN ? /^en[-_]US/i : /^vi/i;
    viVoices = speechSynthesis.getVoices().filter(v => want.test(v.lang))
      .sort((a, b) => voiceScore(b) - voiceScore(a) + (pref.test(b.lang) ? 3 : 0) - (pref.test(a.lang) ? 3 : 0) + (EN ? (/Samantha|Ava|Allison/i.test(b.name) ? 2 : 0) - (/Samantha|Ava|Allison/i.test(a.name) ? 2 : 0) : 0));
    const saved = EN ? S.voiceEn : S.voice;
    viVoice = viVoices.find(v => v.voiceURI === saved) || viVoices[0] || null;
  }
  if ('speechSynthesis' in window) { loadVoice(); speechSynthesis.onvoiceschanged = loadVoice; }
  function stopVoice() { qToken++; if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  /** say(text, {rate, pitch, onend}) — đọc 1 câu (ngắt câu đang đọc) */
  function say(text, o = {}) {
    if (!text) return;
    lastSaid = text;
    const tok = ++qToken;
    if (!('speechSynthesis' in window)) { if (o.onend) later(o.onend, 400 + text.length * 55); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (viVoice) u.voice = viVoice;
    u.lang = EN ? 'en-US' : 'vi-VN';
    u.rate = (o.rate || (EN ? 0.9 : 0.92)) * S.rate;
    u.pitch = o.pitch || 1.12;
    let fired = false;
    const end = () => { if (fired || tok !== qToken) return; fired = true; o.onend && o.onend(); };
    u.onend = end; u.onerror = end;
    // iPad đôi khi không bắn onend → dự phòng theo độ dài câu
    if (o.onend) {
      later(() => { if (!speechSynthesis.speaking) end(); }, 1500 + text.length * 90);
      later(end, 3000 + text.length * 150); // mốc cứng: trình duyệt kẹt "speaking" cũng không làm đứng trò chơi
    }
    speechSynthesis.speak(u);
  }
  /** sayQ([câu1, câu2], onend) — đọc lần lượt nhiều câu */
  function sayQ(list, onend) {
    list = list.filter(Boolean);
    const step = i => i >= list.length ? (onend && onend()) : say(list[i], { onend: () => step(i + 1) });
    step(0);
  }

  /* ---------------- âm thanh ---------------- */
  let actx;
  function tone(freqs, dur = 0.12, type = 'sine', vol = 0.18) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      let t = actx.currentTime;
      freqs.forEach(f => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur * 1.8);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur * 2);
        t += dur;
      });
    } catch {}
  }
  function noise(dur = 0.4, vol = 0.12, freq = 800) { // tiếng nước / gió
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const n = actx.sampleRate * dur, buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
      f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
      src.buffer = buf; src.connect(f).connect(g).connect(actx.destination); src.start();
    } catch {}
  }
  const sfx = {
    tap: () => tone([620 + rnd(160)], 0.05, 'triangle', 0.12),
    good: () => tone([660, 880, 1175], 0.09),
    oops: () => tone([300, 240], 0.1, 'sine', 0.1),
    whoosh: () => noise(0.35, 0.1, 1400),
    splash: () => noise(0.6, 0.18, 900),
    boing: () => tone([200, 320, 480], 0.06, 'sine', 0.16),
    thump: () => tone([70, 55], 0.08, 'sine', 0.4),
    magic: () => tone([784, 988, 1175, 1568, 1976], 0.07, 'sine', 0.12),
    pop: () => tone([440 + rnd(300)], 0.04, 'square', 0.06),
    win: () => tone([523, 659, 784, 1047, 1319], 0.1, 'triangle', 0.16),
    tick: n => tone([392 * Math.pow(2, (n % 12) / 12)], 0.07, 'triangle', 0.13),
  };

  /* ---------------- hiệu ứng ---------------- */
  function confetti(n = 40) {
    const box = el('div', 'conf');
    const cols = ['#ff7a6b', '#ffc63d', '#3fcf9e', '#4fa3ff', '#9a7bff', '#ff8fc0'];
    for (let i = 0; i < n; i++) {
      const p = el('i'); p.style.left = rnd(100) + '%'; p.style.background = pick(cols);
      p.style.animationDelay = (Math.random() * 0.5) + 's'; p.style.animationDuration = (1.6 + Math.random()) + 's';
      p.style.transform = `rotate(${rnd(360)}deg)`; box.appendChild(p);
    }
    fx.appendChild(box); setTimeout(() => box.remove(), 3200);
  }
  function toast(text, ms = 1600) { const t = el('div', 'toast', esc(text)); fx.appendChild(t); setTimeout(() => t.remove(), ms); }
  function burst(x, y, emoji = '⭐', n = 6) { // bắn emoji tại toạ độ màn hình
    for (let i = 0; i < n; i++) {
      const e = el('div', 'burst', emoji); e.style.left = x + 'px'; e.style.top = y + 'px';
      const a = Math.random() * Math.PI * 2, d = 50 + rnd(60);
      e.style.setProperty('--dx', Math.cos(a) * d + 'px'); e.style.setProperty('--dy', Math.sin(a) * d + 'px');
      fx.appendChild(e); setTimeout(() => e.remove(), 900);
    }
  }
  /** lắc nhẹ 1 phần tử. Phần tử SVG có thuộc tính transform thì lắc lớp <g> bên trong (CSS transform sẽ đè thuộc tính transform) */
  function wiggle(node) {
    if (!node) return;
    let t = node;
    if (node instanceof SVGElement && node.hasAttribute('transform')) {
      t = node.querySelector(':scope > g.wigwrap');
      if (!t) { t = document.createElementNS('http://www.w3.org/2000/svg', 'g'); t.setAttribute('class', 'wigwrap'); while (node.firstChild) t.appendChild(node.firstChild); node.appendChild(t); }
    }
    t.classList.remove('wig'); void t.getBoundingClientRect(); t.classList.add('wig');
  }

  /* ---------------- SVG helpers ---------------- */
  /** svg(stage, inner, viewBox='0 0 1000 600') → phần tử <svg> đã gắn vào stage */
  function svg(parent, inner, vb = '0 0 1000 600', cls = 'scene') {
    const wrap = el('div', 'svgwrap ' + cls);
    wrap.innerHTML = `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    parent.appendChild(wrap);
    return wrap.firstElementChild;
  }
  /** toạ độ con trỏ trong hệ toạ độ SVG */
  function pt(svgEl, e) { const p = svgEl.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svgEl.getScreenCTM().inverse()); }
  /** drag(node, svgEl, {onStart, onMove(x,y,dx,dy), onDrop(x,y) → true để giữ chỗ, false để bật về}) — node là <g>, di chuyển bằng transform */
  function drag(node, svgEl, o = {}) {
    let start = null, base = { x: 0, y: 0 };
    node.style.cursor = 'grab'; node.style.touchAction = 'none';
    const read = () => { const m = /translate\(\s*([-\d.]+)[ ,]+([-\d.]+)/.exec(node.getAttribute('transform') || ''); return m ? { x: +m[1], y: +m[2] } : { x: 0, y: 0 }; };
    const rest = (node.getAttribute('transform') || '').replace(/translate\([^)]*\)/, '').trim();
    const set = (x, y) => node.setAttribute('transform', `translate(${x} ${y}) ${rest}`);
    const home = read();
    node.addEventListener('pointerdown', e => {
      if (node.dataset.locked) return;
      e.preventDefault(); node.setPointerCapture(e.pointerId);
      start = pt(svgEl, e); base = read(); node.classList.add('dragging'); o.onStart && o.onStart();
    });
    node.addEventListener('pointermove', e => {
      if (!start) return;
      const p = pt(svgEl, e), x = base.x + p.x - start.x, y = base.y + p.y - start.y;
      set(x, y); o.onMove && o.onMove(x, y, p);
    });
    const up = e => {
      if (!start) return;
      start = null; node.classList.remove('dragging');
      const cur = read(), keep = o.onDrop ? o.onDrop(cur.x, cur.y, pt(svgEl, e)) : true;
      if (keep === false) { node.classList.add('snap'); set(home.x, home.y); setTimeout(() => node.classList.remove('snap'), 350); }
    };
    node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
    return { set, home, reset: () => set(home.x, home.y) };
  }
  /** tap(node, fn) — chạm nhanh, chống chạm đúp */
  function tap(node, fn) {
    if (!node) return;
    node.style.cursor = 'pointer';
    let t = 0, down = null;
    node.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
    node.addEventListener('pointerup', e => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) { down = null; return; } // kéo thì không tính là chạm
      down = null;
      const n = Date.now(); if (n - t < 250) return; t = n; e.stopPropagation(); fn(e);
    });
  }
  /** chạm vào bất kỳ phần tử nào có data-say="…" trong root → đọc + lắc */
  function sayables(root) {
    $$('[data-say]', root).forEach(n => tap(n, () => { sfx.tap(); wiggle(n); say(n.dataset.say); }));
  }

  /* ---------------- thẻ thông tin ---------------- */
  /** card({title, art: chuỗi SVG (viewBox 0 0 400 300), vb, facts:[...], col, onClose}) — thẻ to giữa màn hình, đọc lần lượt các câu */
  function card(o) {
    closeCard();
    const ov = el('div', 'overlay');
    const c = el('div', 'card ' + (o.col ? 'col-' + o.col : ''));
    c.innerHTML = `<button class="x" aria-label="Đóng">✕</button>
      <div class="card-art"><svg viewBox="${o.vb || '0 0 400 300'}" preserveAspectRatio="xMidYMid meet">${o.art || ''}</svg></div>
      <div class="card-body"><h2>${esc(o.title)}</h2>${(o.facts || []).map((f, i) => `<button class="fact" data-i="${i}">🔊 ${esc(f)}</button>`).join('')}</div>`;
    ov.appendChild(c); fx.appendChild(ov);
    const close = () => { stopVoice(); ov.remove(); o.onClose && o.onClose(); };
    tap($('.x', c), close);
    ov.addEventListener('pointerup', e => { if (e.target === ov) close(); });
    $$('.fact', c).forEach(b => tap(b, () => { $$('.fact', c).forEach(x => x.classList.remove('on')); b.classList.add('on'); say(o.facts[+b.dataset.i]); }));
    const facts = $$('.fact', c);
    const read = i => { if (i >= facts.length || !ov.isConnected) return; facts.forEach(x => x.classList.remove('on')); facts[i].classList.add('on'); say(o.facts[i], { onend: () => later(() => read(i + 1), 250) }); };
    say(o.title, { onend: () => read(0) });
    sayables(c);
    return { el: c, close };
  }
  function closeCard() { $$('.overlay', fx).forEach(o => o.remove()); }

  /* ---------------- trình kể chuyện ---------------- */
  /** story(stage, {pages:[{scene: chuỗi SVG hoặc fn()→chuỗi, text, say?, hint?, act?(svgEl, done, page)}], onEnd})
      - text hiện dưới tranh và được đọc; say (nếu có) thay cho text khi đọc
      - phần tử có data-say trong tranh: chạm để nghe
      - act: trang có trò chơi — nút ▶ bị khoá đến khi gọi done() */
  function story(stage, o) {
    stage.classList.add('story');
    const view = el('div', 'story-view'), bar = el('div', 'story-bar');
    bar.innerHTML = `<button class="sbtn prev" aria-label="Trang trước">◀</button>
      <div class="cap"><div class="cap-text"></div><div class="cap-hint"></div></div>
      <button class="sbtn again" aria-label="Nghe lại">🔊</button><button class="sbtn next" aria-label="Trang sau">▶</button>
      <div class="dots"></div>`;
    stage.append(view, bar);
    const pages = o.pages; let i = 0;
    $('.dots', bar).innerHTML = pages.map(() => '<i></i>').join('');
    function show(n) {
      timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; // timer của trang cũ không chạy sang trang mới
      stopVoice(); closeCard();
      i = Math.max(0, Math.min(pages.length - 1, n));
      const p = pages[i];
      view.innerHTML = '';
      const s = svg(view, typeof p.scene === 'function' ? p.scene() : p.scene, p.vb);
      s.classList.add('enter');
      $('.cap-text', bar).textContent = p.text;
      $('.cap-hint', bar).textContent = p.hint ? '👆 ' + p.hint : '';
      $$('.dots i', bar).forEach((d, k) => d.className = k < i ? 'seen' : k === i ? 'cur' : '');
      $('.prev', bar).style.visibility = i ? 'visible' : 'hidden';
      const nx = $('.next', bar);
      nx.classList.toggle('locked', !!p.act);
      nx.classList.remove('pulse');
      sayables(s);
      const done = () => { if (pages[i] !== p) return; nx.classList.remove('locked'); nx.classList.add('pulse'); $('.cap-hint', bar).textContent = ''; };
      const spoken = p.say || p.text;
      say(spoken, { onend: () => { if (p.hint && pages[i] === p && !nx.classList.contains('pulse')) later(() => pages[i] === p && say(p.hint), 300); else if (!p.act && pages[i] === p) nx.classList.add('pulse'); } });
      if (p.act) p.act(s, done, p);
    }
    tap($('.prev', bar), () => { sfx.tap(); show(i - 1); });
    tap($('.again', bar), () => { const p = pages[i]; say(p.say || p.text); });
    tap($('.next', bar), () => {
      const nx = $('.next', bar);
      if (nx.classList.contains('locked')) { sfx.oops(); wiggle(nx); pages[i].hint && say(pages[i].hint); return; }
      sfx.whoosh();
      if (i === pages.length - 1) { o.onEnd ? o.onEnd() : win(); return; }
      show(i + 1);
    });
    show(0);
    return { show, get i() { return i; } };
  }

  /* ---------------- sticker / hoàn thành ---------------- */
  let cur = null; // {mod, item}
  /** win(text?) — bé hoàn thành bài đang mở: pháo giấy + sticker */
  function win(text) {
    if (!cur) return;
    const key = cur.mod.id + '/' + cur.item.id, first = !S.done[key];
    S.done[key] = Date.now(); save();
    sfx.win(); confetti(60);
    const ov = el('div', 'overlay');
    ov.innerHTML = `<div class="winbox"><div class="sticker">${cur.item.emoji}</div><h2>${esc(text || L('Con làm được rồi!', 'You did it!'))}</h2><p>${first ? L('Bé nhận được hình dán mới!', 'You got a new sticker!') : L('Bé đã có hình dán này rồi nè.', 'You already have this sticker.')}</p>
      <div class="row"><button class="btn again">🔁 ${L('Chơi lại', 'Again')}</button><button class="btn go col-mint">✨ ${L('Bài khác', 'More')}</button></div></div>`;
    fx.appendChild(ov);
    say((text || L('Con làm được rồi!', 'You did it!')) + (first ? L(' Bé nhận được một hình dán mới!', ' You got a new sticker!') : ''));
    tap($('.again', ov), () => { ov.remove(); openItem(cur.mod, cur.item); });
    tap($('.go', ov), () => { ov.remove(); openModule(cur.mod); });
  }

  /* ---------------- màn hình ---------------- */
  const MODS = [];
  function module(m) { MODS.push(m); }
  function chrome(title, onBack, col) {
    app.innerHTML = '';
    const top = el('div', 'top ' + (col ? 'col-' + col : ''));
    top.innerHTML = `${onBack ? '<button class="back" aria-label="Back">◀</button>' : `<button class="lang" aria-label="Language">${EN ? '🇬🇧' : '🇻🇳'}</button>`}<h1>${title}</h1><button class="gear" aria-label="Parents (hold 1s)">⚙️</button>`;
    app.appendChild(top);
    if (onBack) tap($('.back', top), () => { sfx.tap(); onBack(); });
    else tap($('.lang', top), () => { sfx.tap(); setLang(EN ? 'vi' : 'en'); });
    holdGear($('.gear', top));
    return top;
  }
  const visibleMods = () => MODS.filter(m => !(S.hidden || []).includes(m.id));
  const doneCount = m => m.items.filter(it => S.done[m.id + '/' + it.id]).length;
  function home() {
    clearScreen(); closeCard(); cur = null;
    document.body.dataset.mod = '';
    chrome(L(`Bé Khám Phá <span class="sub">của ${esc(S.name)}</span>`, `Little Explorer <span class="sub">· ${esc(S.name)}</span>`));
    const VIS = visibleMods(), SM = VIS.filter(m => !m.noStickers);
    const total = SM.reduce((a, m) => a + m.items.length, 0), got = SM.reduce((a, m) => a + doneCount(m), 0);
    const hero = VIS.some(m => m.hero), many = VIS.filter(m => !m.hero).length > 4;
    const g = el('div', 'home' + (hero ? ' has-hero' : '') + (many ? ' many' : ''));
    g.innerHTML = VIS.map(m => [m, MODS.indexOf(m)]).map(([m, k]) => `<button class="mod col-${m.col} ${m.hero ? 'hero' : ''}" data-k="${k}"><div class="mod-art">${m.cover ? `<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">${m.cover}</svg>` : `<span>${m.emoji}</span>`}</div>
      <div class="mod-name">${m.emoji} ${esc(m.title)}</div><div class="mod-desc">${esc(m.desc || '')}</div>${m.noStickers ? (m.badge ? `<div class="mod-prog">${m.badge()}</div>` : '') : `<div class="mod-prog">⭐ ${doneCount(m)}/${m.items.length}</div>`}</button>`).join('')
      + `<button class="book" data-k="book"><span>📒</span> ${L('Hình dán của bé', 'My stickers')} <b>${got}/${total}</b></button>`;
    app.appendChild(g);
    $$('.mod', g).forEach(b => tap(b, () => { sfx.tap(); openModule(MODS[+b.dataset.k]); }));
    tap($('.book', g), () => { sfx.tap(); stickerBook(); });
    say(L(`Chào ${S.name}! Hôm nay mình khám phá gì nào?`, `Hi ${S.name}! What shall we explore today?`));
  }
  function openModule(m) {
    if (m.direct) return openItem(m, m.items[0]);
    clearScreen(); closeCard(); cur = null;
    document.body.dataset.mod = m.id;
    chrome(`${m.emoji} ${esc(m.title)}`, home, m.col);
    const g = el('div', 'items');
    g.innerHTML = m.items.map((it, k) => `<button class="item col-${it.col || m.col} ${S.done[m.id + '/' + it.id] ? 'done' : ''}" data-k="${k}">
      <div class="item-art">${it.thumb ? `<svg viewBox="${it.thumbVb || '0 0 200 160'}">${it.thumb}</svg>` : `<span>${it.emoji}</span>`}</div>
      <div class="item-name">${esc(it.title)}</div>${S.done[m.id + '/' + it.id] ? '<i class="tick">⭐</i>' : ''}</button>`).join('');
    app.appendChild(g);
    $$('.item', g).forEach(b => tap(b, () => { sfx.tap(); openItem(m, m.items[+b.dataset.k]); }));
    say(m.intro || m.title);
  }
  function openItem(m, it) {
    clearScreen(); closeCard();
    cur = { mod: m, item: it };
    document.body.dataset.mod = m.id;
    chrome(`${it.emoji} ${esc(it.title)}`, m.direct ? home : () => openModule(m), it.col || m.col);
    const stage = el('div', 'stage');
    app.appendChild(stage);
    try { const c = it.run(stage, API); if (typeof c === 'function') onLeave(c); }
    catch (err) { console.error(err); stage.innerHTML = `<p class="err">${L('Ối, bài này bị lỗi', 'Oops, something went wrong')}: ${esc(err.message)}</p>`; }
  }
  function stickerBook() {
    clearScreen();
    chrome('📒 ' + L('Hình dán của bé', 'My stickers'), home);
    const g = el('div', 'stickers');
    g.innerHTML = visibleMods().filter(m => !m.noStickers).map(m => `<section class="col-${m.col}"><h3>${m.emoji} ${esc(m.title)}</h3><div class="srow">${m.items.map(it => {
      const has = S.done[m.id + '/' + it.id];
      return `<div class="st ${has ? 'has' : ''}"><span>${has ? it.emoji : '❔'}</span><small>${esc(it.title)}</small></div>`;
    }).join('')}</div></section>`).join('');
    app.appendChild(g);
    document.body.classList.add('scroll'); onLeave(() => document.body.classList.remove('scroll'));
    const n = Object.keys(S.done).length;
    say(n ? L(`Bé đã có ${n} hình dán rồi! Mỗi hình là một bài con đã làm xong.`, `You have ${n} stickers! Each one is a lesson you finished.`) : L('Bé chơi các bài để nhận hình dán nhé!', 'Play the games to collect stickers!'));
  }

  /* ---------------- phụ huynh ---------------- */
  function holdGear(btn) {
    let t;
    btn.addEventListener('pointerdown', () => { btn.classList.add('holding'); t = setTimeout(() => { btn.classList.remove('holding'); parent(); }, 900); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, () => { clearTimeout(t); btn.classList.remove('holding'); }));
  }
  const parentHooks = []; // các chủ đề thêm mục riêng vào bảng phụ huynh: fn(container, close)
  function parent() {
    const ov = el('div', 'overlay');
    ov.style.overflowY = 'auto';
    ov.innerHTML = EN ? `<div class="panel"><button class="x">✕</button><h2>⚙️ Parents</h2>
      <label>Language <select id="pLang"><option value="vi">Tiếng Việt 🇻🇳</option><option value="en" selected>English 🇬🇧</option></select></label>
      <label>Child's name <input id="pName" value="${esc(S.name)}"></label>
      <label>Voice <select id="pVoice"></select></label>
      <label>Speech speed <input id="pRate" type="range" min="0.6" max="1.3" step="0.05" value="${S.rate}"> <button class="btn sm" id="pTest">🔊 Test</button></label>
      <p class="note" id="pNote"></p>
      <div class="pmods"><b>Topics on the home screen</b><div class="pm-row"></div></div>
      <label>Play time per session <select id="pLimit">${[10, 15, 20, 30, 45, 0].map(n => `<option value="${n}" ${S.limit === n ? 'selected' : ''}>${n ? n + ' minutes' : 'No limit'}</option>`).join('')}</select></label>
      <div id="pHooks"></div>
      <button class="btn sm col-coral" id="pReset">Remove stickers</button>
      <p class="note">Tip: sit together and ask "Why do you think so?" after each lesson. Tap characters and body parts to hear them. On iPad: Settings → Accessibility → Spoken Content → Voices → English → download an "Enhanced" voice (e.g. Ava or Samantha) for a nicer voice.</p></div>`
    : `<div class="panel"><button class="x">✕</button><h2>⚙️ Phụ huynh</h2>
      <label>Ngôn ngữ <select id="pLang"><option value="vi" selected>Tiếng Việt 🇻🇳</option><option value="en">English 🇬🇧</option></select></label>
      <label>Tên bé <input id="pName" value="${esc(S.name)}"></label>
      <label>Giọng đọc <select id="pVoice"></select></label>
      <label>Tốc độ đọc <input id="pRate" type="range" min="0.6" max="1.3" step="0.05" value="${S.rate}"> <button class="btn sm" id="pTest">🔊 Thử</button></label>
      <p class="note" id="pNote"></p>
      <div class="pmods"><b>Chủ đề hiện trên trang chủ</b><div class="pm-row"></div><small>Mở dần từng chủ đề khi con chơi quen để màn hình đỡ rối.</small></div>
      <label>Thời gian chơi mỗi lần <select id="pLimit">${[10, 15, 20, 30, 45, 0].map(n => `<option value="${n}" ${S.limit === n ? 'selected' : ''}>${n ? n + ' phút' : 'Không giới hạn'}</option>`).join('')}</select></label>
      <div id="pHooks"></div>
      <button class="btn sm col-coral" id="pReset">Xoá hình dán</button>
      <p class="note">Mẹo: ngồi cùng con, hỏi lại "Vì sao vậy con?" sau mỗi bài. Chạm vào nhân vật / bộ phận để nghe tên. Trên iPad: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Việt → tải giọng "Linh (Nâng cao)" cho giọng hay hơn.</p></div>`;
    fx.appendChild(ov);
    const fill = () => {
      const tag = v => voiceScore(v) >= 100 ? ' ⭐' : voiceScore(v) >= 60 ? ' ✨' : '';
      $('#pVoice', ov).innerHTML = viVoices.map(v => `<option value="${esc(v.voiceURI)}" ${viVoice === v ? 'selected' : ''}>${esc(v.name)}${tag(v)}</option>`).join('') || `<option>${L('(chưa có giọng tiếng Việt)', '(no English voice)')}</option>`;
      $('#pNote', ov).textContent = viVoices.length ? L(`${viVoices.length} giọng tiếng Việt trên máy.`, `${viVoices.length} English voices on this device.`) : L('Máy chưa có giọng tiếng Việt.', 'No English voice found.');
    };
    fill();
    $('#pVoice', ov).onchange = e => { if (EN) S.voiceEn = e.target.value; else S.voice = e.target.value; save(); loadVoice(); say(L('Xin chào bé!', 'Hello there!')); };
    $('#pLang', ov).onchange = e => setLang(e.target.value);
    $('#pRate', ov).oninput = e => { S.rate = +e.target.value; save(); };
    $('#pLimit', ov).onchange = e => { S.limit = +e.target.value; save(); };
    const pmRow = $('.pm-row', ov);
    const drawMods = () => {
      pmRow.innerHTML = MODS.map(m => `<button class="chip pm ${(S.hidden || []).includes(m.id) ? '' : 'on'}" data-id="${m.id}">${(S.hidden || []).includes(m.id) ? '◻️' : '✅'} ${m.emoji} ${esc(m.title)}</button>`).join('');
      $$('.pm', pmRow).forEach(b => tap(b, () => {
        const id = b.dataset.id, h = new Set(S.hidden || []);
        if (h.has(id)) h.delete(id); else if (visibleMods().length > 1) h.add(id);
        S.hidden = [...h]; save(); drawMods();
      }));
    };
    drawMods();
    parentHooks.forEach(h => { try { h($('#pHooks', ov), () => ov.remove()); } catch (err) { console.error(err); } });
    $('#pName', ov).onchange = e => { S.name = e.target.value.trim() || L('Bé', 'Kiddo'); save(); };
    tap($('#pTest', ov), () => say(L('Ngày xửa ngày xưa, có một cây tre trăm đốt.', 'Once upon a time, there was a bamboo tree with one hundred knots.')));
    tap($('#pReset', ov), () => { if (confirm(L('Xoá hết hình dán?', 'Remove all stickers?'))) { S.done = {}; save(); ov.remove(); home(); } });
    tap($('.x', ov), () => { ov.remove(); if (!cur) home(); });
    let downOnBg = false; // chỉ đóng khi chạm XUỐNG và nhấc lên đều ở nền (cú buông tay sau khi giữ ⚙️ không tính)
    ov.addEventListener('pointerdown', e => { downOnBg = e.target === ov; });
    ov.addEventListener('pointerup', e => { if (downOnBg && e.target === ov) { ov.remove(); if (!cur) home(); } downOnBg = false; });
  }

  const API = { S, save, L, EN, setLang, say, sayQ, stopVoice, sfx, tone, noise, later, every, onLeave, confetti, toast, burst, wiggle, svg, pt, drag, tap, sayables, card, closeCard, story, win, $, $$, el, esc, rnd, pick, shuffle };
  /* ---------------- giới hạn giờ chơi (nghỉ mắt) ---------------- */
  // Đếm thời gian app đang mở & hiển thị. Nghỉ quá 30 phút thì tính lại từ đầu.
  let restShown = false;
  function playTick() {
    if (document.hidden) return;
    const now = Date.now();
    if (!S.play || now - (S.play.last || 0) > 30 * 60e3) S.play = { ms: 0, last: now };
    S.play.ms += Math.min(now - S.play.last, 20e3); S.play.last = now; save();
    if (S.limit && S.play.ms > S.limit * 60e3 && !restShown) rest();
  }
  function rest() {
    restShown = true; stopVoice(); closeCard();
    const ov = el('div', 'overlay rest');
    ov.innerHTML = `<div class="winbox"><svg viewBox="0 0 300 180" width="300" height="180">${ART.sky('night', 300, 180)}${ART.moon(230, 50, 28)}${ART.person({ x: 150, y: 170, s: 0.7, hair: 'topknot', style: 'nau', top: '#8a5a34', skin: 'tan', mood: 'sleep' })}</svg>
      <h2>${L('Mắt con cần nghỉ rồi', 'Time to rest your eyes')}</h2><p>${L('Mình đi chơi ngoài đời, mai chơi tiếp nha!', "Let's go play for real now — see you tomorrow!")}</p>
      <button class="btn sm more">${L('Ba mẹ: giữ để chơi thêm 10 phút', 'Parents: hold for 10 more minutes')}</button></div>`;
    fx.appendChild(ov);
    say(L(`${S.name} ơi, mình chơi đủ rồi. Mắt con cần nghỉ ngơi. Con đi chơi với ba mẹ nhé, mai mình chơi tiếp!`, `${S.name}, we played a lot today. Your eyes need a rest. Go play with mum and dad, and we'll play again tomorrow!`));
    const b = $('.more', ov); let t;
    b.addEventListener('pointerdown', () => { b.classList.add('holding'); t = setTimeout(() => { S.play.ms = Math.max(0, S.limit * 60e3 - 10 * 60e3); save(); restShown = false; ov.remove(); }, 1500); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { clearTimeout(t); b.classList.remove('holding'); }));
  }
  setInterval(playTick, 15e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (S.play) S.play.last = Math.max(S.play.last, Date.now() - 20e3); playTick(); } });

  return Object.assign(API, { module, home, MODS, openModule, openItem, parentHooks });
})();

window.addEventListener('load', () => {
  KP.home();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
});
// iOS cần một lần chạm để mở khoá âm thanh
document.addEventListener('pointerdown', function unlock() {
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch {}
  document.removeEventListener('pointerdown', unlock);
}, { once: true });

const L = KP.L; // dùng trong các file chủ đề: L('tiếng Việt', 'English')
