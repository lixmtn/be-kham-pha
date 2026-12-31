'use strict';
/* Xưởng Sáng Tạo — vẽ tự do, tô màu, pha màu, nhạc, xếp khối, làm truyện.
   Bài sáng tạo không có đúng/sai: bé tự bấm "✨ Xong rồi" khi muốn, lời khen nói về việc bé đã làm. */

(() => {
  const ST_GAL = 'be-kham-pha-gallery';

  /* ---------------- dùng chung ---------------- */
  /** nút "Xong rồi": ready() → true khi bé đã làm đủ một chút; praise() → câu khen việc đã làm */
  function doneBtn(tb, K, ready, praise) {
    const b = K.el('button', 'chip st-done', '✨ ' + L('Xong rồi', "I'm done"));
    tb.appendChild(b);
    K.tap(b, () => {
      if (!ready()) { K.sfx.oops(); K.wiggle(b); K.say(L('Con làm thêm một chút nữa rồi bấm Xong nhé!', 'Make a little more, then tap Done!')); return; }
      K.win(praise());
    });
    return b;
  }
  /** gợi ý khi bé đứng yên ~9 giây (không chen khi đang có giọng đọc) */
  function idle(K, root, text) {
    let t = null, on = true;
    const arm = () => { clearTimeout(t); if (!on) return; t = setTimeout(() => { if (on && root.isConnected && !speechSynthesis.speaking) K.say(typeof text === 'function' ? text() : text); }, 9000); };
    root.addEventListener('pointerdown', arm);
    arm();
    K.onLeave(() => { on = false; clearTimeout(t); });
    return arm;
  }
  const COLORS = [
    ['#ff5d5d', 'đỏ', 'red'], ['#ff9a3d', 'cam', 'orange'], ['#ffd84a', 'vàng', 'yellow'], ['#7ed35a', 'xanh lá non', 'light green'], ['#2fa35a', 'xanh lá', 'green'],
    ['#4fa3ff', 'xanh da trời', 'sky blue'], ['#2f4fc8', 'xanh dương', 'blue'], ['#9a6bff', 'tím', 'purple'], ['#ff8fc0', 'hồng', 'pink'], ['#9a6236', 'nâu', 'brown'],
    ['#ffffff', 'trắng', 'white'], ['#3a2d4f', 'đen', 'black'],
  ];
  const colName = hex => { const c = COLORS.find(c => c[0] === hex); return c ? L(c[1], c[2]) : ''; };
  function swatches(K, box, list, onPick, cur) {
    box.innerHTML = list.map(([hex, vi, en]) => `<button class="st-sw ${hex === cur ? 'on' : ''}" data-c="${hex}" style="background:${hex}" aria-label="${K.esc(L(vi, en))}"></button>`).join('');
    K.$$('.st-sw', box).forEach(b => K.tap(b, () => {
      K.$$('.st-sw', box).forEach(x => x.classList.remove('on')); b.classList.add('on');
      K.sfx.tap(); K.say(colName(b.dataset.c)); onPick(b.dataset.c);
    }));
  }

  /* =====================================================================
     1) VẼ TỰ DO
     ===================================================================== */
  function runDraw(stage, K) {
    stage.classList.add('st-stage');
    const wrap = K.el('div', 'st-canvas');
    const cv = document.createElement('canvas');
    wrap.appendChild(cv);
    const tools = K.el('div', 'toolbar st-tools');
    const cols = K.el('div', 'st-cols');
    const stamps = K.el('div', 'st-stamps');
    stage.append(wrap, cols, stamps, tools);
    const ctx = cv.getContext('2d');
    let dpr = 1, W = 0, H = 0;
    let color = '#ff5d5d', size = 14, mode = 'brush', stamp = '⭐', hue = 0;
    let strokes = 0; const used = new Set();
    const undo = [];
    function fit() {
      const r = wrap.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const old = W ? (() => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; })() : null;
      dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
      if (old) ctx.drawImage(old, 0, 0, old.width, old.height, 0, 0, W, H);
    }
    requestAnimationFrame(fit);
    const onRes = () => fit();
    window.addEventListener('resize', onRes);
    K.onLeave(() => window.removeEventListener('resize', onRes));

    const snap = () => { try { undo.push(ctx.getImageData(0, 0, cv.width, cv.height)); if (undo.length > 12) undo.shift(); } catch {} };
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    let last = null;
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', e => {
      e.preventDefault(); cv.setPointerCapture(e.pointerId);
      const p = pos(e); snap();
      if (mode === 'stamp') {
        const s = Math.max(56, size * 4);
        ctx.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(stamp, p.x, p.y);
        K.sfx.pop(); strokes++; used.add(stamp);
        return;
      }
      last = p;
      dot(p);
    });
    cv.addEventListener('pointermove', e => {
      if (!last) return;
      const p = pos(e);
      line(last, p); last = p;
    });
    const up = () => { if (last) { strokes++; if (mode === 'brush') used.add(color); if (mode === 'rainbow') used.add('rainbow'); } last = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    function ink() {
      if (mode === 'eraser') return '#ffffff';
      if (mode === 'rainbow') { hue = (hue + 5) % 360; return `hsl(${hue},90%,55%)`; }
      return color;
    }
    function dot(p) { ctx.fillStyle = ink(); ctx.beginPath(); ctx.arc(p.x, p.y, (mode === 'eraser' ? size * 2 : size) / 2, 0, Math.PI * 2); ctx.fill(); }
    function line(a, b) {
      ctx.strokeStyle = ink(); ctx.lineWidth = mode === 'eraser' ? size * 2 : size; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }

    swatches(K, cols, COLORS, c => { color = c; setMode('brush'); }, color);
    stamps.innerHTML = ['☀️', '⭐', '❤️', '🌸', '🐱', '🦋', '🌈', '🐟'].map(s => `<button class="st-stamp ${s === stamp ? 'on' : ''}" data-s="${s}">${s}</button>`).join('');
    K.$$('.st-stamp', stamps).forEach(b => K.tap(b, () => { stamp = b.dataset.s; K.$$('.st-stamp', stamps).forEach(x => x.classList.toggle('on', x === b)); K.sfx.tap(); setMode('stamp'); }));

    tools.innerHTML = `
      <button class="chip md on" data-m="brush">🖌️ ${L('Cọ', 'Brush')}</button>
      <button class="chip md" data-m="rainbow">🌈 ${L('Cầu vồng', 'Rainbow')}</button>
      <button class="chip md" data-m="stamp">⭐ ${L('Con dấu', 'Stamps')}</button>
      <button class="chip md" data-m="eraser">🧽 ${L('Tẩy', 'Eraser')}</button>
      <span class="st-sizes">${[8, 14, 28].map(s => `<button class="st-size ${s === size ? 'on' : ''}" data-z="${s}"><i style="width:${s}px;height:${s}px"></i></button>`).join('')}</span>
      <button class="chip" id="stUndo">↩️</button>
      <button class="chip" id="stClear">🗑️</button>
      <button class="chip" id="stSave">💾 ${L('Cất tranh', 'Save')}</button>
      <button class="chip" id="stGal">🖼️</button>`;
    function setMode(m) {
      mode = m;
      K.$$('.md', tools).forEach(b => b.classList.toggle('on', b.dataset.m === m));
      stamps.classList.toggle('show', m === 'stamp');
    }
    K.$$('.md', tools).forEach(b => K.tap(b, () => {
      K.sfx.tap(); setMode(b.dataset.m);
      K.say({ brush: L('Cọ vẽ', 'Paintbrush'), rainbow: L('Cọ cầu vồng! Vẽ ra nhiều màu.', 'Rainbow brush! It paints many colours.'), stamp: L('Con dấu. Chạm vào tranh để đóng dấu.', 'Stamps. Tap the picture to stamp.'), eraser: L('Cục tẩy', 'Eraser') }[b.dataset.m]);
    }));
    K.$$('.st-size', tools).forEach(b => K.tap(b, () => { size = +b.dataset.z; K.$$('.st-size', tools).forEach(x => x.classList.toggle('on', x === b)); K.sfx.tap(); }));
    K.tap(K.$('#stUndo', tools), () => { const d = undo.pop(); if (d) { ctx.putImageData(d, 0, 0); K.sfx.whoosh(); } });
    K.tap(K.$('#stClear', tools), () => { snap(); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); K.sfx.whoosh(); K.say(L('Tờ giấy mới!', 'A fresh page!')); });
    K.tap(K.$('#stSave', tools), () => {
      if (!strokes) { K.say(L('Con vẽ gì đó rồi cất tranh nhé!', 'Draw something first, then save it!')); return; }
      try {
        const sc = document.createElement('canvas'), sw = 320; sc.width = sw; sc.height = Math.round(sw * H / W);
        sc.getContext('2d').drawImage(cv, 0, 0, sc.width, sc.height);
        const url = sc.toDataURL('image/png');
        let g = []; try { g = JSON.parse(localStorage.getItem(ST_GAL) || '[]'); } catch {}
        g.unshift(url); g = g.slice(0, 12);
        try { localStorage.setItem(ST_GAL, JSON.stringify(g)); } catch { g = g.slice(0, 6); try { localStorage.setItem(ST_GAL, JSON.stringify(g)); } catch {} }
        K.sfx.good(); K.toast('🖼️ ' + L('Đã cất tranh!', 'Saved!'));
        K.say(L('Tranh của con đã vào phòng tranh rồi!', 'Your picture is in the gallery now!'));
      } catch { K.toast(L('Chưa cất được tranh', 'Could not save')); }
    });
    K.tap(K.$('#stGal', tools), () => {
      let g = []; try { g = JSON.parse(localStorage.getItem(ST_GAL) || '[]'); } catch {}
      const ov = K.el('div', 'overlay');
      ov.innerHTML = `<div class="winbox st-gal"><h2>🖼️ ${L('Phòng tranh của', 'Gallery of')} ${K.esc(K.S.name)}</h2>
        <div class="st-galgrid">${g.length ? g.map((u, i) => `<button class="st-gi" data-i="${i}"><img src="${u}" alt=""></button>`).join('') : `<p>${L('Chưa có tranh nào. Con vẽ rồi bấm 💾 nhé!', 'No pictures yet. Draw one and tap 💾!')}</p>`}</div>
        <p class="note">${g.length ? L('Chạm vào tranh để vẽ tiếp', 'Tap a picture to keep drawing') : ''}</p><div class="row"><button class="btn ok col-pink">👍</button></div></div>`;
      document.getElementById('fx').appendChild(ov);
      K.say(g.length ? L(`Phòng tranh có ${g.length} bức tranh của con.`, `Your gallery has ${g.length} pictures.`) : L('Phòng tranh còn trống.', 'The gallery is empty.'));
      K.tap(K.$('.ok', ov), () => ov.remove());
      K.$$('.st-gi', ov).forEach(b => K.tap(b, () => {
        const img = new Image();
        img.onload = () => { snap(); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.drawImage(img, 0, 0, W, H); };
        img.src = g[+b.dataset.i]; ov.remove();
      }));
    });
    doneBtn(tools, K, () => strokes >= 3, () => {
      const n = [...used].filter(c => c.startsWith('#')).length;
      return n >= 3 ? L(`Con dùng ${n} màu trong bức tranh!`, `You used ${n} colours in your picture!`) : used.has('rainbow') ? L('Con vẽ cả cầu vồng nữa!', 'You even painted a rainbow!') : L('Con đã vẽ xong một bức tranh!', 'You finished a picture!');
    });
    K.say(L('Đây là tờ giấy vẽ của con. Con chọn màu rồi vẽ bằng ngón tay nhé!', 'This is your drawing paper. Pick a colour and draw with your finger!'));
    idle(K, stage, () => strokes ? L('Con thử cọ cầu vồng hoặc con dấu xem!', 'Try the rainbow brush or the stamps!') : L('Con chạm ngón tay vào tờ giấy trắng rồi kéo đi để vẽ.', 'Put your finger on the white paper and move it to draw.'));
  }

  /* =====================================================================
     2) TÔ MÀU — 6 tranh chủ đề Việt Nam
     ===================================================================== */
  const R = (d, extra = '') => `<path class="rg" d="${d}" ${extra}/>`;
  const RC = (cx, cy, r) => `<circle class="rg" cx="${cx}" cy="${cy}" r="${r}"/>`;
  const RE = (cx, cy, rx, ry) => `<ellipse class="rg" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
  const RR = (x, y, w, h, rx = 0) => `<rect class="rg" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
  const PAGES = [
    { id: 'trau', vi: 'Con trâu', en: 'Buffalo', emoji: '🐃', art: () =>
      RR(0, 0, 600, 300) + R('M0 300 H600 V450 H0 Z') + RC(520, 70, 40)
      + R('M130 250 Q90 280 100 335 L114 332 Q108 288 140 264 Z')
      + RR(170, 290, 32, 110, 12) + RR(222, 300, 30, 100, 12) + RR(320, 300, 30, 100, 12) + RR(372, 290, 32, 110, 12)
      + RE(285, 255, 150, 78)
      + R('M418 186 Q372 126 428 108 Q408 142 444 178 Z') + R('M486 186 Q532 126 476 108 Q496 142 460 178 Z')
      + RE(400, 205, 20, 11) + RE(452, 222, 58, 50) + RE(476, 252, 28, 18)
      + `<circle cx="458" cy="210" r="7" fill="#3a2d4f"/><circle cx="470" cy="252" r="4" fill="#3a2d4f"/><circle cx="484" cy="252" r="4" fill="#3a2d4f"/>
         <path d="M40 360 q8 -24 16 0 M90 400 q8 -24 16 0 M480 380 q8 -24 16 0 M540 420 q8 -24 16 0" class="ln"/>` },
    { id: 'aodai', vi: 'Áo dài', en: 'Ao dai', emoji: '👘', art: () =>
      RR(0, 0, 600, 450)
      + R('M258 140 Q246 236 282 246 L318 246 Q354 236 342 140 Z')
      + RR(268, 380, 64, 62, 6)
      + R('M252 205 L198 330 L222 342 L264 244 Z') + R('M348 205 L402 330 L378 342 L336 244 Z')
      + R('M250 200 Q300 188 350 200 L372 400 L312 442 L300 300 L288 442 L228 400 Z')
      + RC(210, 344, 13) + RC(390, 344, 13)
      + RC(300, 150, 40)
      + R('M196 122 L300 38 L404 122 Q300 138 196 122 Z')
      + `<circle cx="286" cy="150" r="4.5" fill="#3a2d4f"/><circle cx="314" cy="150" r="4.5" fill="#3a2d4f"/><path d="M290 166 q10 8 20 0" class="ln"/><path d="M288 194 l12 14 l12 -14" class="ln"/>
         <path d="M80 450 v-60 M520 450 v-60" class="ln"/>`
      + RC(80, 380, 26) + RC(80, 380, 9) + RC(520, 380, 26) + RC(520, 380, 9) },
    { id: 'banhchung', vi: 'Bánh chưng', en: 'Chung cake', emoji: '🎍', art: () =>
      RR(0, 0, 600, 450) + R('M40 330 H560 L600 450 H0 Z') + RE(300, 338, 205, 42)
      + RR(170, 140, 260, 190, 12)
      + RR(230, 140, 18, 190) + RR(352, 140, 18, 190) + RR(170, 196, 260, 18) + RR(170, 270, 260, 18)
      + `<path d="M470 20 Q520 90 590 120 M520 70 Q560 50 590 60" class="ln" stroke-width="7"/>`
      + RC(470, 26, 18) + RC(512, 72, 18) + RC(552, 98, 18) + RC(586, 60, 16)
      + RR(56, 250, 72, 92, 6) + RC(92, 284, 14)
      + `<circle cx="470" cy="26" r="4" fill="#3a2d4f"/><circle cx="512" cy="72" r="4" fill="#3a2d4f"/><circle cx="552" cy="98" r="4" fill="#3a2d4f"/>` },
    { id: 'cachep', vi: 'Cá chép', en: 'Carp', emoji: '🐟', art: () =>
      RR(0, 0, 600, 450) + RE(470, 370, 115, 42)
      + R('M152 232 L58 160 Q92 232 58 304 Z')
      + R('M236 166 Q290 106 334 170 Z') + R('M258 290 Q290 336 324 282 Z')
      + R('M140 232 Q250 118 404 200 Q436 228 404 254 Q250 336 140 232 Z')
      + RE(372, 222, 34, 28) + R('M300 232 Q336 262 292 274 Z')
      + RC(452, 122, 14) + RC(484, 82, 10) + RC(506, 44, 8)
      + `<circle cx="386" cy="214" r="7" fill="#3a2d4f"/><path d="M410 236 q22 10 30 34" class="ln"/><path d="M200 214 q14 18 0 36 M240 204 q14 22 0 48" class="ln"/>` },
    { id: 'nhasan', vi: 'Nhà sàn', en: 'Stilt house', emoji: '🛖', art: () =>
      RR(0, 0, 600, 330) + R('M0 330 H600 V450 H0 Z') + R('M0 330 L120 190 L250 330 Z') + RC(80, 70, 34)
      + RR(172, 262, 16, 108) + RR(262, 262, 16, 108) + RR(342, 262, 16, 108) + RR(422, 262, 16, 108)
      + RR(150, 250, 300, 20, 4) + RR(165, 160, 270, 92)
      + R('M120 170 L200 70 L400 70 L480 170 Z')
      + RR(280, 190, 40, 62, 4) + RR(190, 186, 52, 36, 4) + RR(358, 186, 52, 36, 4)
      + RR(296, 270, 10, 110) + RR(326, 270, 10, 110)
      + RR(520, 250, 22, 92, 6) + RC(531, 214, 52)
      + `<path d="M300 296 h30 M300 322 h30 M300 348 h30" class="ln"/>` },
    { id: 'hoasen', vi: 'Hoa sen', en: 'Lotus', emoji: '🪷', art: () =>
      RR(0, 0, 600, 450) + RE(170, 370, 145, 52) + RE(476, 396, 110, 40)
      + RR(292, 248, 16, 170, 6) + RR(466, 286, 8, 100, 4)
      + R('M300 256 Q188 242 188 170 Q262 200 300 256 Z') + R('M300 256 Q412 242 412 170 Q338 200 300 256 Z')
      + R('M300 252 Q228 200 250 116 Q300 168 300 252 Z') + R('M300 252 Q372 200 350 116 Q300 168 300 252 Z')
      + R('M300 252 Q258 158 300 84 Q342 158 300 252 Z')
      + RE(470, 258, 22, 34)
      + RR(86, 96, 60, 10, 5) + RE(104, 86, 20, 9) + RE(128, 86, 20, 9)
      + `<path d="M170 370 L120 340 M170 370 L230 345 M170 370 L170 330" class="ln"/>` },
  ];
  const fills = {}; // tranh đang tô (giữ trong phiên)
  function runColor(stage, K) {
    stage.classList.add('st-stage');
    let pi = 0, color = '#ff5d5d', count = 0; const used = new Set();
    const picker = K.el('div', 'toolbar st-pages');
    picker.innerHTML = PAGES.map((p, i) => `<button class="chip pg ${i ? '' : 'on'}" data-i="${i}">${p.emoji} ${K.esc(L(p.vi, p.en))}</button>`).join('');
    const area = K.el('div', 'st-colorarea');
    const cols = K.el('div', 'st-cols');
    const tools = K.el('div', 'toolbar');
    stage.append(picker, area, cols, tools);
    function draw() {
      area.innerHTML = '';
      const p = PAGES[pi];
      const svg = K.svg(area, `<g class="st-lineart">${p.art()}</g>`, '0 0 600 450');
      const f = fills[p.id] || (fills[p.id] = {});
      K.$$('.rg', svg).forEach((r, i) => { r.dataset.i = i; if (f[i]) r.style.fill = f[i]; });
      let down = null;
      svg.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
      svg.addEventListener('pointerup', e => {
        if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 14) return;
        const r = e.target.closest && e.target.closest('.rg'); if (!r) return;
        r.style.fill = color; f[r.dataset.i] = color;
        count++; used.add(color); K.sfx.pop();
        r.classList.remove('st-flash'); void r.getBoundingClientRect(); r.classList.add('st-flash');
      });
    }
    K.$$('.pg', picker).forEach(b => K.tap(b, () => {
      pi = +b.dataset.i; K.$$('.pg', picker).forEach(x => x.classList.toggle('on', x === b)); K.sfx.tap(); draw();
      K.say(L(PAGES[pi].vi, PAGES[pi].en));
    }));
    swatches(K, cols, COLORS, c => { color = c; }, color);
    const clear = K.el('button', 'chip', '🧽 ' + L('Tô lại', 'Start over'));
    tools.appendChild(clear);
    K.tap(clear, () => { fills[PAGES[pi].id] = {}; draw(); K.sfx.whoosh(); });
    doneBtn(tools, K, () => count >= 5, () => used.size >= 4 ? L(`Con tô bằng ${used.size} màu khác nhau!`, `You coloured with ${used.size} different colours!`) : L('Con tô xong bức tranh rồi!', 'You finished colouring the picture!'));
    draw();
    K.say(L('Con chọn một màu, rồi chạm vào ô trong tranh để tô nhé. Muốn tô màu gì cũng được!', 'Pick a colour, then tap a part of the picture to fill it. Any colour you like!'));
    idle(K, stage, () => count ? L('Con thử đổi tranh khác ở hàng trên xem!', 'Try another picture from the top row!') : L('Chạm vào màu ở dưới, rồi chạm vào tranh.', 'Tap a colour below, then tap the picture.'));
  }

  /* =====================================================================
     3) PHA MÀU
     ===================================================================== */
  const BASE = { r: ['#ff3b3b', 'đỏ', 'red'], y: ['#ffd31f', 'vàng', 'yellow'], b: ['#2f6bff', 'xanh dương', 'blue'], w: ['#ffffff', 'trắng', 'white'] };
  const MIX = {
    ry: ['#ff8a1f', 'cam', 'orange'], yb: ['#35b54a', 'xanh lá', 'green'], rb: ['#8a3fd8', 'tím', 'purple'],
    rw: ['#ff9fb6', 'hồng', 'pink'], yw: ['#fff09a', 'vàng nhạt', 'light yellow'], bw: ['#8fc8ff', 'xanh da trời', 'light blue'],
  };
  const ALLC = [...Object.values(BASE), ...Object.values(MIX)];
  function runMix(stage, K) {
    stage.classList.add('st-stage');
    const POTS = { r: [140, 470], y: [300, 500], b: [700, 500], w: [860, 470] };
    const PAL = { x: 500, y: 260, r: 120 };
    let inPal = [], made = new Set(), busy = false;
    const potArt = (k) => `<g class="st-pot" data-k="${k}" transform="translate(${POTS[k][0]} ${POTS[k][1]})"><g>
      <ellipse cx="0" cy="34" rx="62" ry="12" fill="#0002"/><path d="M-52 -20 L-44 34 Q0 46 44 34 L52 -20 Z" fill="#e9e3f5" stroke="#b8aed2" stroke-width="4"/>
      <ellipse cx="0" cy="-20" rx="52" ry="16" fill="${BASE[k][0]}" stroke="#b8aed2" stroke-width="4"/>
      <text y="22" text-anchor="middle" font-size="22" font-weight="900" fill="#5a4f7a">${K.esc(L(BASE[k][1], BASE[k][2]))}</text></g></g>`;
    const svg = K.svg(stage, `<rect width="1000" height="600" fill="#fff6ea"/><rect y="420" width="1000" height="180" fill="#f1dcc0"/>
      <g id="pal"><ellipse cx="${PAL.x}" cy="${PAL.y + 18}" rx="${PAL.r + 40}" ry="${PAL.r * 0.7}" fill="#e2c49a" stroke="#c9a06a" stroke-width="6"/>
      <ellipse id="palIn" cx="${PAL.x}" cy="${PAL.y + 10}" rx="${PAL.r}" ry="${PAL.r * 0.52}" fill="#fff" stroke="#d8c3a0" stroke-width="4"/><g id="blobs"></g>
      <text x="${PAL.x}" y="${PAL.y - 70}" text-anchor="middle" font-size="24" font-weight="900" fill="#9a7a50">${L('Bảng pha màu', 'Mixing palette')}</text></g>
      <g id="madeRow"></g>
      ${Object.keys(POTS).map(potArt).join('')}`);
    const tools = K.el('div', 'toolbar');
    stage.appendChild(tools);
    const again = K.el('button', 'chip', '🔄 ' + L('Pha lại', 'Mix again'));
    tools.appendChild(again);
    K.tap(again, () => { if (busy) return; inPal = []; drawBlobs(); K.sfx.whoosh(); });
    doneBtn(tools, K, () => made.size >= 2, () => L(`Con đã pha ra ${made.size} màu mới!`, `You mixed ${made.size} new colours!`));
    function drawBlobs(result) {
      const g = K.$('#blobs', svg);
      if (result) { g.innerHTML = `<ellipse class="st-swirl" cx="${PAL.x}" cy="${PAL.y + 10}" rx="${PAL.r - 16}" ry="${PAL.r * 0.42}" fill="${result}"/>`; return; }
      g.innerHTML = inPal.map((k, i) => `<circle cx="${PAL.x + (inPal.length === 1 ? 0 : i ? 40 : -40)}" cy="${PAL.y + 10}" r="40" fill="${BASE[k][0]}" stroke="#0001" stroke-width="2"/>`).join('');
    }
    function drawMade() {
      K.$('#madeRow', svg).innerHTML = [...made].map((key, i) => { const m = MIX[key]; return `<g transform="translate(${80 + i * 80} 70)"><circle r="30" fill="${m[0]}" stroke="#fff" stroke-width="5"/></g>`; }).join('');
    }
    function add(k) {
      if (busy || inPal.length >= 2) return;
      inPal.push(k); K.sfx.splash(); drawBlobs();
      K.say(L(BASE[k][1], BASE[k][2]));
      if (inPal.length === 2) predict();
    }
    function predict() {
      busy = true;
      const [a, b] = inPal;
      const key = ['r', 'y', 'b', 'w'].filter(x => x === a || x === b).join('');
      const same = a === b;
      const res = same ? BASE[a] : MIX[key];
      const wrong = K.shuffle(ALLC.filter(c => c !== res && c !== BASE[a] && c !== BASE[b])).slice(0, 2);
      const opts = K.shuffle([res, ...wrong]);
      const q = L(`Màu ${BASE[a][1]} trộn với màu ${BASE[b][1]}. Con đoán xem ra màu gì?`, `${BASE[a][2]} mixed with ${BASE[b][2]}. Guess what colour we get!`);
      const ov = K.el('div', 'overlay st-ask');
      ov.innerHTML = `<div class="panel"><div class="ask-q">🤔 ${K.esc(q)}</div><div class="st-opts">${opts.map((c, i) => `<button class="st-opt" data-i="${i}"><i style="background:${c[0]}"></i>${K.esc(L(c[1], c[2]))}</button>`).join('')}</div></div>`;
      document.getElementById('fx').appendChild(ov);
      K.say(q);
      K.$$('.st-opt', ov).forEach(btn => K.tap(btn, () => {
        const pickC = opts[+btn.dataset.i];
        ov.remove();
        drawBlobs(res[0]); K.sfx.magic();
        const name = L(res[1], res[2]);
        const msg = same ? L(`Hai màu giống nhau thì vẫn là màu ${name}!`, `Two of the same colour stay ${name}!`)
          : (pickC === res ? L(`Con đoán đúng! Ra màu ${name}!`, `You guessed it! It makes ${name}!`) : L(`Ồ, bất ngờ chưa! Ra màu ${name}!`, `Oh, surprise! It makes ${name}!`))
            + (b === 'w' || a === 'w' ? L(' Thêm màu trắng thì màu nhạt đi.', ' Adding white makes a colour lighter.') : '');
        if (!same) { made.add(key); drawMade(); }
        K.say(msg, { onend: () => K.later(() => { inPal = []; drawBlobs(); busy = false; }, 800) });
      }));
    }
    K.$$('.st-pot', svg).forEach(g => {
      const k = g.dataset.k;
      K.drag(g, svg, { onDrop: (x, y) => { if (Math.hypot(x - PAL.x, (y - PAL.y) * 1.4) < PAL.r + 40) add(k); return false; } });
      K.tap(g, () => add(k));
    });
    K.say(L('Con kéo hai hũ màu vào bảng pha màu, hoặc chạm vào hũ màu nhé. Mình xem ra màu gì!', "Drag two paint pots onto the palette, or tap them. Let's see what colour we make!"));
    idle(K, stage, () => made.size ? L('Con thử thêm màu trắng xem sao!', 'Try adding white!') : L('Chạm vào hũ màu đỏ, rồi chạm hũ màu vàng.', 'Tap the red pot, then the yellow pot.'));
  }

  /* =====================================================================
     4) NHẠC — đàn gõ, trống, thu giai điệu, bài hát theo đèn
     ===================================================================== */
  const NOTES = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
  const NNAME = () => L('Đô Rê Mi Fa Son La Si Đố', 'Do Re Mi Fa Sol La Ti Do').split(' ');
  const BARC = ['#ff5d5d', '#ff9a3d', '#ffd84a', '#7ed35a', '#35c3d6', '#4fa3ff', '#9a6bff', '#ff8fc0'];
  const SONGS = [
    { id: 'bv', vi: 'Kìa con bướm vàng', en: 'Are You Sleeping', n: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4, 4, 5, 4, 3, 2, 0, 4, 5, 4, 3, 2, 0, 0, 4, 0, 0, 4, 0] },
    { id: 'tw', vi: 'Ngôi sao lấp lánh', en: 'Twinkle Twinkle', n: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 4, 4, 3, 3, 2, 2, 1, 4, 4, 3, 3, 2, 2, 1, 0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
    { id: 'ma', vi: 'Cô bé có chú cừu non', en: 'Mary Had a Little Lamb', n: [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4, 2, 1, 0, 1, 2, 2, 2, 2, 1, 1, 2, 1, 0] },
  ];
  function runMusic(stage, K) {
    stage.classList.add('st-stage');
    const xylo = K.el('div', 'st-xylo');
    xylo.innerHTML = NOTES.map((f, i) => `<button class="st-bar" data-i="${i}" style="--bc:${BARC[i]};--h:${100 - i * 6}%"><span>${NNAME()[i]}</span></button>`).join('');
    const drums = K.el('div', 'st-drums');
    drums.innerHTML = [['kick', '🥁', L('Trống to', 'Big drum')], ['snare', '🪘', L('Trống nhỏ', 'Snare')], ['hat', '🔔', L('Chuông', 'Bell')], ['clap', '👏', L('Vỗ tay', 'Clap')]]
      .map(([k, e, t]) => `<button class="st-drum" data-k="${k}"><span>${e}</span><small>${t}</small></button>`).join('');
    const tools = K.el('div', 'toolbar');
    tools.innerHTML = `<button class="chip" id="mRec">⏺️ ${L('Thu', 'Record')}</button><button class="chip" id="mPlay">▶️ ${L('Nghe lại', 'Play back')}</button>
      ${SONGS.map((s, i) => `<button class="chip song" data-i="${i}">🎵 ${K.esc(L(s.vi, s.en))}</button>`).join('')}`;
    stage.append(xylo, drums, tools);
    let notes = 0, songsDone = 0, rec = null, recording = false, song = null, si = 0;
    const play = i => { K.tone([NOTES[i]], 0.28, 'triangle', 0.28); const b = xylo.children[i]; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); };
    const drum = k => {
      if (k === 'kick') K.tone([110, 60], 0.07, 'sine', 0.5);
      else if (k === 'snare') K.noise(0.18, 0.3, 2600);
      else if (k === 'hat') K.tone([1760, 2637], 0.06, 'sine', 0.12);
      else K.noise(0.08, 0.35, 5000);
      const b = K.$(`[data-k="${k}"]`, drums); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
    };
    const showSong = () => {
      K.$$('.st-bar', xylo).forEach(b => b.classList.remove('next'));
      if (song) xylo.children[song.n[si]].classList.add('next');
    };
    function onNote(i) {
      play(i); notes++;
      if (recording) rec.push({ t: performance.now() - rec.t0, i });
      if (song) {
        if (i === song.n[si]) {
          si++;
          if (si >= song.n.length) {
            songsDone++; const name = L(song.vi, song.en); song = null; showSong();
            K.$$('.song', tools).forEach(b => b.classList.remove('on'));
            K.later(() => { K.sfx.win(); K.say(L(`Con chơi hết bài ${name} rồi! Con nhìn theo đèn chăm chú quá.`, `You played all of ${name}! You followed the lights so carefully.`)); }, 400);
          } else showSong();
        }
      }
    }
    xylo.addEventListener('pointerdown', e => { const b = e.target.closest('.st-bar'); if (!b) return; e.preventDefault(); onNote(+b.dataset.i); });
    drums.addEventListener('pointerdown', e => { const b = e.target.closest('.st-drum'); if (!b) return; e.preventDefault(); drum(b.dataset.k); notes++; if (recording) rec.push({ t: performance.now() - rec.t0, k: b.dataset.k }); });
    K.tap(K.$('#mRec', tools), () => toggleRec());
    function toggleRec() {
      const b = K.$('#mRec', tools);
      if (!recording) { rec = []; rec.t0 = performance.now(); recording = true; b.classList.add('on'); b.innerHTML = '⏹️ ' + L('Dừng', 'Stop'); K.say(L('Đang thu! Con chơi nhạc đi.', 'Recording! Play some music.')); }
      else { recording = false; b.classList.remove('on'); b.innerHTML = '⏺️ ' + L('Thu', 'Record'); K.say(rec.length ? L(`Con đã thu ${rec.length} nốt nhạc. Bấm Nghe lại nhé!`, `You recorded ${rec.length} notes. Tap Play back!`) : L('Chưa có nốt nào.', 'No notes yet.')); }
    }
    K.tap(K.$('#mPlay', tools), () => {
      if (recording) toggleRec();
      if (!rec || !rec.length) { K.say(L('Con bấm Thu rồi chơi nhạc trước nhé.', 'Tap Record and play something first.')); return; }
      K.stopVoice();
      const t0 = rec[0].t;
      rec.forEach(n => K.later(() => n.k ? drum(n.k) : play(n.i), Math.min(20000, n.t - t0)));
    });
    K.$$('.song', tools).forEach(b => K.tap(b, () => {
      song = SONGS[+b.dataset.i]; si = 0;
      K.$$('.song', tools).forEach(x => x.classList.toggle('on', x === b));
      showSong();
      K.say(L(`Bài ${song.vi}. Con gõ vào thanh đang sáng nhé!`, `${song.en}. Tap the bar that lights up!`));
    }));
    doneBtn(tools, K, () => notes >= 8, () => songsDone ? L('Con chơi được cả một bài hát!', 'You played a whole song!') : L(`Con đã chơi ${notes} nốt nhạc!`, `You played ${notes} notes!`));
    K.say(L('Con gõ vào các thanh màu để chơi nhạc. Thanh dài kêu trầm, thanh ngắn kêu cao!', 'Tap the coloured bars to make music. Long bars sound low, short bars sound high!'));
    idle(K, stage, () => notes ? L('Con thử chơi theo một bài hát ở dưới xem!', 'Try playing along with a song below!') : L('Chạm vào thanh màu đỏ dài nhất.', 'Tap the long red bar.'));
  }

  /* =====================================================================
     5) XẾP KHỐI — vật lý đơn giản: rơi, chồng, đổ khi trọng tâm ra ngoài chỗ đỡ
     ===================================================================== */
  const BK = {
    rect: { w: 170, h: 40, c: '#ff7a6b', vi: 'Thanh dài', en: 'Long block', ic: '▬' },
    square: { w: 80, h: 80, c: '#4fa3ff', vi: 'Khối vuông', en: 'Square', ic: '■' },
    pillar: { w: 40, h: 130, c: '#ffc63d', vi: 'Cột', en: 'Pillar', ic: '▮' },
    roof: { w: 180, h: 80, c: '#9a7bff', vi: 'Mái nhà', en: 'Roof', ic: '▲' },
    arch: { w: 170, h: 80, c: '#3fcf9e', vi: 'Cổng vòm', en: 'Arch', ic: '∩' },
    ball: { w: 64, h: 64, c: '#ff8fc0', vi: 'Quả bóng', en: 'Ball', ic: '●' },
  };
  function blockShape(b) {
    const { w, h } = b, c = BK[b.kind].c, st = `stroke="#0003" stroke-width="3"`;
    switch (b.kind) {
      case 'roof': return `<path d="M0 ${h} L${w / 2} 0 L${w} ${h} Z" fill="${c}" ${st}/><path d="M${w * 0.3} ${h - 8} h${w * 0.4}" stroke="#fff6" stroke-width="5"/>`;
      case 'arch': return `<path d="M0 ${h} V0 H${w} V${h} H${w - 40} V${h - 20} A${w / 2 - 40} ${h - 30} 0 0 0 40 ${h - 20} V${h} Z" fill="${c}" ${st}/>`;
      case 'ball': return `<circle cx="${w / 2}" cy="${h / 2}" r="${w / 2}" fill="${c}" ${st}/><path d="M${w * 0.25} ${h * 0.3} q${w * 0.2} -${h * 0.15} ${w * 0.35} 0" stroke="#fff8" stroke-width="5" fill="none"/>`;
      default: return `<rect width="${w}" height="${h}" rx="6" fill="${c}" ${st}/><rect x="6" y="6" width="${Math.max(4, w - 12)}" height="6" rx="3" fill="#fff5"/>`;
    }
  }
  function runBlocks(stage, K) {
    stage.classList.add('st-stage');
    const GROUND = 540, TRASH = { x: 930, y: 70 };
    const svg = K.svg(stage, `<rect width="1000" height="600" fill="#dff3ff"/>${ART.cloud(200, 90, 0.9)}${ART.cloud(640, 70, 0.7, 'drift d2')}
      <g id="world"><rect y="${GROUND}" width="1000" height="60" fill="#a8d878"/><rect y="${GROUND}" width="1000" height="8" fill="#86c45e"/><g id="blocks"></g></g>
      <g id="trash" transform="translate(${TRASH.x} ${TRASH.y})"><circle r="40" fill="#fff" opacity=".85"/><text y="14" text-anchor="middle" font-size="40">🗑️</text></g>`);
    const world = K.$('#world', svg), layer = K.$('#blocks', svg);
    const tools = K.el('div', 'toolbar st-btools');
    tools.innerHTML = Object.entries(BK).map(([k, v]) => `<button class="chip bk" data-k="${k}"><b style="color:${v.c}">${v.ic}</b> ${K.esc(L(v.vi, v.en))}</button>`).join('')
      + `<button class="chip" id="bQuake">🌋 ${L('Lắc đất', 'Earthquake')}</button><button class="chip" id="bClear">🧹</button>`;
    stage.appendChild(tools);
    let blocks = [], nid = 1, placed = 0, toppled = 0, quaked = false, said = {};
    const overlapX = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    function add(kind) {
      const d = BK[kind];
      const b = { id: nid++, kind, w: d.w, h: d.h, x: 500 - d.w / 2 + (K.rnd(80) - 40), y: 60 + d.h, vy: 0, st: 'drop', rot: 0 };
      b.g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); b.g.setAttribute('class', 'st-block'); b.g.innerHTML = blockShape(b);
      layer.appendChild(b.g); blocks.push(b); bindDrag(b);
      placed++; K.sfx.tap(); K.say(L(d.vi, d.en));
    }
    function rebuild(b) { b.g.innerHTML = blockShape(b); }
    function settleTargets() {
      // xử lý từ dưới lên: khối nào thấp hơn tính trước
      const order = blocks.filter(b => b.st === 'rest' || b.st === 'drop').sort((a, b) => b.y - a.y);
      const done = [];
      order.forEach(b => {
        let top = GROUND, sup = [];
        done.forEach(o => {
          if (overlapX(b, o) <= 4) return;
          const t = o.ty - o.h;
          if (t < top - 0.5) { top = t; sup = [o]; } else if (Math.abs(t - top) < 0.5) sup.push(o);
        });
        b.ty = top; b.sup = sup; done.push(b);
      });
    }
    function stableInfo(b) {
      if (!b.sup || !b.sup.length) return { ok: true };
      if (b.kind === 'ball') { const s = b.sup[0]; return { ok: false, dir: (b.x + b.w / 2) >= (s.x + s.w / 2) ? 1 : -1, roll: true }; }
      const cx = b.x + b.w / 2;
      let l = Infinity, r = -Infinity;
      b.sup.forEach(s => {
        let sl = s.x, sr = s.x + s.w;
        if (s.kind === 'roof' || s.kind === 'ball') { sl = s.x + s.w / 2 - 8; sr = s.x + s.w / 2 + 8; }
        l = Math.min(l, sl); r = Math.max(r, sr);
      });
      if (cx >= l - 1 && cx <= r + 1) {
        if (b.sup.length === 1 && (b.sup[0].kind === 'roof') ) return { ok: false, dir: cx >= l + 8 ? 1 : -1, slide: true };
        return { ok: true };
      }
      return { ok: false, dir: cx > r ? 1 : -1, pivot: cx > r ? r : l };
    }
    function startTopple(b, info) {
      if (info.roll || info.slide) { b.st = 'roll'; b.dir = info.dir; b.rollSup = b.sup.slice(); return; }
      b.st = 'topple'; b.dir = info.dir; b.pivot = info.pivot; b.p = 0;
      toppled++;
      if (!said.topple) { said.topple = 1; K.later(() => K.say(L('Ối, đổ rồi! Khối nằm lệch ra ngoài chỗ đỡ thì bị đổ. Đặt vào giữa thì vững hơn.', 'Oops, it fell! A block that sticks out past its support tips over. Put it in the middle to make it steady.')), 300); }
    }
    function finishTopple(b) {
      const flat = b.kind === 'rect' || b.kind === 'square' || b.kind === 'pillar';
      if (flat) { const nw = b.h, nh = b.w; b.x = b.dir > 0 ? b.pivot : b.pivot - nw; b.w = nw; b.h = nh; rebuild(b); }
      else b.x = b.dir > 0 ? b.pivot : b.pivot - b.w;
      b.x = Math.max(0, Math.min(1000 - b.w, b.x));
      b.rot = 0; b.st = 'drop'; b.vy = 2;
    }
    function render(b) {
      let tr = `translate(${b.x.toFixed(1)} ${(b.y - b.h).toFixed(1)})`;
      if (b.st === 'topple') { const px = (b.dir > 0 ? b.pivot - b.x : b.pivot - b.x); tr += ` rotate(${(b.dir * 90 * b.p).toFixed(1)} ${px} ${b.h})`; }
      if (b.kind === 'ball' && b.st === 'roll') { b.spin = (b.spin || 0) + b.dir * 8; tr += ` rotate(${b.spin} ${b.w / 2} ${b.h / 2})`; }
      b.g.setAttribute('transform', tr);
    }
    let shake = 0;
    function frame() {
      if (!svg.isConnected) return;
      settleTargets();
      blocks.forEach(b => {
        if (b.st === 'drop') {
          b.vy = Math.min(26, b.vy + 1.3); b.y += b.vy;
          if (b.y >= b.ty) { const hard = b.vy > 7; b.y = b.ty; b.vy = 0; b.st = 'rest'; if (hard) K.tone([150 + K.rnd(60)], 0.05, 'triangle', 0.16); }
        } else if (b.st === 'rest' && Math.abs(b.y - b.ty) > 0.5) { b.st = 'drop'; b.vy = 0; }
        else if (b.st === 'topple') { b.p = Math.min(1, b.p + 0.06 + b.p * 0.05); if (b.p >= 1) finishTopple(b); }
        else if (b.st === 'roll') {
          b.x += b.dir * 6; b.x = Math.max(0, Math.min(1000 - b.w, b.x));
          const cx = b.x + b.w / 2;
          const still = b.rollSup.some(s => blocks.includes(s) && cx > s.x && cx < s.x + s.w);
          if (!still || b.x <= 0 || b.x >= 1000 - b.w) { b.st = 'drop'; b.vy = 1; }
        }
      });
      // kiểm tra vững: khối thấp nhất bị lệch đổ trước
      const resting = blocks.filter(b => b.st === 'rest').sort((a, b) => b.y - a.y);
      for (const b of resting) { const inf = stableInfo(b); if (!inf.ok) { startTopple(b, inf); break; } }
      blocks.forEach(render);
      if (shake > 0) { shake--; world.setAttribute('transform', `translate(${(Math.sin(shake * 1.7) * 10).toFixed(1)} 0)`); if (!shake) world.removeAttribute('transform'); }
      raf = requestAnimationFrame(frame);
    }
    let raf = requestAnimationFrame(frame);
    K.onLeave(() => cancelAnimationFrame(raf));
    function bindDrag(b) {
      let off = null;
      b.g.style.touchAction = 'none'; b.g.style.cursor = 'grab';
      b.g.addEventListener('pointerdown', e => {
        if (b.st === 'topple') return;
        e.preventDefault(); b.g.setPointerCapture(e.pointerId);
        const p = K.pt(svg, e); off = { x: p.x - b.x, y: p.y - b.y }; b.st = 'drag'; b.g.classList.add('dragging');
        layer.appendChild(b.g);
      });
      b.g.addEventListener('pointermove', e => {
        if (!off) return;
        const p = K.pt(svg, e);
        b.x = Math.max(0, Math.min(1000 - b.w, p.x - off.x)); b.y = Math.min(GROUND, Math.max(b.h, p.y - off.y));
      });
      const up = e => {
        if (!off) return; off = null; b.g.classList.remove('dragging');
        const p = K.pt(svg, e);
        if (Math.hypot(p.x - TRASH.x, p.y - TRASH.y) < 70) { b.g.remove(); blocks = blocks.filter(x => x !== b); K.sfx.whoosh(); return; }
        b.st = 'drop'; b.vy = 0;
        // nếu thả "bên trong" khối khác thì nhấc lên trên nó
        blocks.forEach(o => { if (o !== b && o.st === 'rest' && overlapX(b, o) > 4 && b.y > o.y - o.h && b.y - b.h < o.y) b.y = Math.min(b.y, o.y - o.h); });
      };
      b.g.addEventListener('pointerup', up); b.g.addEventListener('pointercancel', up);
    }
    K.$$('.bk', tools).forEach(btn => K.tap(btn, () => { if (blocks.length >= 24) { K.say(L('Nhiều khối quá rồi! Kéo bớt vào thùng rác nhé.', 'That is a lot of blocks! Drag some to the bin.')); return; } add(btn.dataset.k); }));
    K.tap(K.$('#bClear', tools), () => { blocks.forEach(b => b.g.remove()); blocks = []; K.sfx.whoosh(); });
    K.tap(K.$('#bQuake', tools), () => {
      if (!blocks.length) { K.say(L('Con xây gì đó trước rồi mình lắc thử nhé!', 'Build something first, then we can shake it!')); return; }
      quaked = true; shake = 50; K.noise(1.2, 0.25, 300);
      const before = toppled;
      // khối càng cao càng bị xô lệch nhiều; cột cao mảnh đứng trên đất dễ ngã
      const sorted = blocks.filter(b => b.st === 'rest').sort((a, b) => b.y - a.y);
      sorted.forEach(b => {
        const level = Math.round((GROUND - b.y) / 60);
        if (level > 0) b.x = Math.max(0, Math.min(1000 - b.w, b.x + (Math.random() * 2 - 1) * (6 + level * 9)));
        else if (b.h / b.w >= 2.5 && Math.random() < 0.6) startTopple(b, { dir: Math.random() < 0.5 ? -1 : 1, pivot: Math.random() < 0.5 ? b.x : b.x + b.w });
      });
      K.later(() => {
        const fell = toppled - before;
        K.say(fell ? L('Nhà cao mà đáy hẹp thì dễ đổ. Đáy rộng, khối nặng ở dưới thì vững hơn! Con xây lại thử xem.', 'Tall buildings with a narrow bottom fall easily. A wide bottom with big blocks underneath is steadier! Try building again.')
          : L('Nhà của con vẫn đứng vững! Vì đáy rộng và các khối đặt ngay ngắn.', 'Your building is still standing! Because the bottom is wide and the blocks sit straight.'));
      }, 1800);
    });
    doneBtn(tools, K, () => blocks.length >= 4 || placed >= 6, () => quaked ? L('Con xây xong rồi còn thử lắc đất nữa!', 'You built it and even tested it with an earthquake!') : L(`Con đã xếp ${blocks.length} khối thành công trình của con!`, `You stacked ${blocks.length} blocks into your own building!`));
    K.say(L('Con chạm vào khối ở dưới để thả xuống, rồi kéo khối để xây nhà nhé. Kéo khối vào thùng rác để bỏ đi.', 'Tap a block below to drop it in, then drag blocks to build a house. Drag a block to the bin to remove it.'));
    idle(K, stage, () => blocks.length ? L('Con thử bấm Lắc đất xem nhà có vững không!', 'Try the earthquake button to test your building!') : L('Chạm vào Khối vuông ở dưới nhé.', 'Tap the square block below.'));
  }

  /* =====================================================================
     6) LÀM TRUYỆN — 3 trang, kéo nhân vật, ghi âm giọng bé (chỉ giữ trong bộ nhớ)
     ===================================================================== */
  const BGS = {
    village: { e: '🏡', vi: 'Làng quê', en: 'Village', art: () => ART.scene({ sky: 'day' }) + ART.house(820, 470, 0.8) + ART.tree(130, 470, 0.7) },
    sea: { e: '🌊', vi: 'Biển', en: 'Sea', art: () => ART.scene({ sky: 'sea', sea: true, seaY: 380 }) + `<rect y="520" width="1000" height="80" fill="#f4dca0"/>` },
    forest: { e: '🌳', vi: 'Khu rừng', en: 'Forest', art: () => ART.scene({ sky: 'day', gc: '#6fbf5a', gc2: '#58a948' }) + ART.tree(120, 460, 0.9, { kind: 'pine' }) + ART.tree(300, 440, 0.7) + ART.tree(760, 450, 0.8, { kind: 'pine' }) + ART.tree(900, 470, 0.9) },
    night: { e: '🌙', vi: 'Ban đêm', en: 'Night', art: () => ART.scene({ sky: 'night', gc: '#3f6b4a', gc2: '#2f5a3c' }) },
    space: { e: '🚀', vi: 'Vũ trụ', en: 'Space', art: () => ART.sky('space') + `<circle cx="820" cy="140" r="70" fill="#ffb86b"/><ellipse cx="820" cy="140" rx="110" ry="22" fill="none" stroke="#ffe0b0" stroke-width="8"/><circle cx="160" cy="470" r="200" fill="#9aa3b8"/><circle cx="120" cy="420" r="26" fill="#828aa0"/>` },
  };
  const PROPS = {
    girl: { e: '👧', art: () => ART.person({ hair: 'pigtails', style: 'dress', top: '#ff8fc0', mood: 'happy' }), s: 0.9 },
    boy: { e: '👦', art: () => ART.person({ hair: 'short', style: 'shirt', top: '#4fa3ff', mood: 'happy' }), s: 0.9 },
    grandma: { e: '👵', art: () => ART.person({ hair: 'bun', hc: '#ddd', style: 'aodai', top: '#9a7bff', bottom: '#fff', mood: 'happy' }), s: 0.9 },
    king: { e: '🤴', art: () => ART.person({ hair: 'short', style: 'robe', top: '#e0483b', hat: 'crown', mood: 'smile', beard: 1 }), s: 0.9 },
    fairy: { e: '🧚', art: () => ART.person({ hair: 'long', hc: '#ffd84a', style: 'dress', top: '#bfa6ff', hat: 'flower', mood: 'happy', arms: 'up' }), s: 0.9 },
    astronaut: { e: '🧑‍🚀', art: () => ART.person({ hair: 'short', style: 'labcoat', top: '#4fa3ff', hat: 'helmet', mood: 'happy', arms: 'wave' }), s: 0.9 },
    rooster: { e: '🐓', art: () => ART.rooster({}), s: 1.1 },
    fish: { e: '🐟', art: () => ART.fish({}), s: 1.1 },
    turtle: { e: '🐢', art: () => ART.turtle({}), s: 0.9 },
    bird: { e: '🦅', art: () => ART.bird({}), s: 0.9 },
    horse: { e: '🐴', art: () => ART.horse({}), s: 0.6 },
    elephant: { e: '🐘', art: () => ART.elephant({}), s: 0.6 },
    dragon: { e: '🐉', art: () => ART.dragon({}), s: 0.5 },
    tree: { e: '🌳', art: () => ART.tree(0, 0, 1), s: 0.7 },
    star: { e: '⭐', art: () => ART.star(0, -40, 40), s: 1 },
  };
  function runStory(stage, K) {
    stage.classList.add('st-stage');
    const pages = [0, 1, 2].map(i => ({ bg: ['village', 'forest', 'night'][i], items: [], audio: null }));
    let pi = 0, recState = null; const urls = [];
    const pageBar = K.el('div', 'toolbar st-ptabs');
    const area = K.el('div', 'st-storyarea');
    const bgBar = K.el('div', 'toolbar st-bgbar');
    const propBar = K.el('div', 'st-props');
    const tools = K.el('div', 'toolbar');
    stage.append(pageBar, area, bgBar, propBar, tools);
    const canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    function sceneSvg(p, editable) {
      return BGS[p.bg].art() + p.items.map((it, k) => `<g class="st-prop" data-k="${k}" transform="translate(${it.x} ${it.y}) scale(${(PROPS[it.kind].s * (it.flip ? -1 : 1)).toFixed(2)} ${PROPS[it.kind].s})">${PROPS[it.kind].art()}</g>`).join('');
    }
    function tabs() {
      pageBar.innerHTML = pages.map((p, i) => `<button class="chip pt ${i === pi ? 'on' : ''}" data-i="${i}">📄 ${L('Trang', 'Page')} ${i + 1}${p.audio ? ' 🎙️' : ''}</button>`).join('')
        + `<button class="chip col-pink st-playall">▶️ ${L('Kể truyện', 'Play story')}</button>`;
      K.$$('.pt', pageBar).forEach(b => K.tap(b, () => { stopRec(); pi = +b.dataset.i; K.sfx.tap(); draw(); tabs(); K.say(L(`Trang ${pi + 1}`, `Page ${pi + 1}`)); }));
      K.tap(K.$('.st-playall', pageBar), playAll);
    }
    function draw() {
      area.innerHTML = '';
      const p = pages[pi];
      const svg = K.svg(area, sceneSvg(p, true));
      K.$$('.st-prop', svg).forEach(g => {
        const k = +g.dataset.k;
        K.drag(g, svg, { onDrop: (x, y) => { const it = p.items[k]; if (!it) return true; if (x > 900 && y < 140) { p.items.splice(k, 1); K.sfx.whoosh(); draw(); return true; } it.x = Math.round(x); it.y = Math.round(y); return true; } });
        K.tap(g, () => { const it = p.items[k]; it.flip = !it.flip; K.sfx.pop(); draw(); });
      });
      svg.insertAdjacentHTML('beforeend', `<g transform="translate(950 70)" pointer-events="none"><circle r="36" fill="#fff" opacity=".8"/><text y="13" text-anchor="middle" font-size="36">🗑️</text></g>`);
      bgBar.innerHTML = Object.entries(BGS).map(([k, b]) => `<button class="chip bgc ${p.bg === k ? 'on' : ''}" data-k="${k}">${b.e} ${K.esc(L(b.vi, b.en))}</button>`).join('');
      K.$$('.bgc', bgBar).forEach(b => K.tap(b, () => { p.bg = b.dataset.k; K.sfx.tap(); draw(); K.say(L(BGS[p.bg].vi, BGS[p.bg].en)); }));
      recBtn();
    }
    propBar.innerHTML = Object.entries(PROPS).map(([k, v]) => `<button class="st-pb" data-k="${k}">${v.e}</button>`).join('');
    K.$$('.st-pb', propBar).forEach(b => K.tap(b, () => {
      const p = pages[pi];
      if (p.items.length >= 10) { K.say(L('Trang này đông vui quá rồi!', 'This page is very full!')); return; }
      p.items.push({ kind: b.dataset.k, x: 380 + K.rnd(240), y: 500 + K.rnd(40), flip: false }); K.sfx.pop(); draw();
    }));
    const recB = K.el('button', 'chip st-rec');
    tools.appendChild(recB);
    function recBtn() {
      const p = pages[pi];
      recB.classList.toggle('on', !!recState);
      recB.innerHTML = recState ? '⏹️ ' + L('Dừng ghi', 'Stop') : p.audio ? '🎙️ ' + L('Ghi lại', 'Re-record') : '🎙️ ' + L('Ghi giọng con kể', 'Record your voice');
    }
    async function startRec() {
      if (!canRec) { K.toast('🎙️ ' + L('Máy chưa ghi âm được', 'Recording not available')); K.say(L('Máy này chưa ghi âm được. Con kể to cho ba mẹ nghe nhé!', "This device can't record. Tell your story out loud to mum and dad!")); return; }
      try {
        K.stopVoice();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mr = new MediaRecorder(stream), chunks = [], page = pages[pi];
        mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
        mr.onstop = () => {
          stream.getTracks().forEach(t => t.stop());
          if (chunks.length) { if (page.audio) URL.revokeObjectURL(page.audio); page.audio = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })); urls.push(page.audio); }
          recState = null; recBtn(); tabs();
          if (page.audio) { K.sfx.good(); K.toast('🎙️ ' + L('Đã ghi giọng con!', 'Voice saved!')); }
        };
        mr.start(); recState = { mr, stream }; recBtn();
        K.later(() => { if (recState && recState.mr === mr) stopRec(); }, 30000);
      } catch (e) {
        recState = null; recBtn();
        K.toast('🎙️ ' + L('Chưa được phép ghi âm', 'Microphone not allowed'));
        K.say(L('Chưa ghi âm được. Con kể to cho ba mẹ nghe nhé!', "Can't record right now. Tell your story out loud!"));
      }
    }
    function stopRec() { if (recState) { try { recState.mr.stop(); } catch { recState.stream.getTracks().forEach(t => t.stop()); recState = null; } } }
    K.tap(recB, () => { K.sfx.tap(); recState ? stopRec() : startRec(); });
    let playing = null;
    function playAll() {
      stopRec();
      if (!pages.some(p => p.items.length)) { K.say(L('Con thêm nhân vật vào trang truyện trước nhé!', 'Add some characters to your pages first!')); return; }
      K.stopVoice();
      const ov = K.el('div', 'overlay st-show');
      ov.innerHTML = `<div class="st-showbox"><button class="x">✕</button><div class="st-showsvg"></div><div class="st-showcap"></div></div>`;
      document.getElementById('fx').appendChild(ov);
      let i = 0, audio = null, stopped = false;
      const close = () => { stopped = true; if (audio) { audio.pause(); audio = null; } K.stopVoice(); ov.remove(); playing = null; };
      playing = close;
      K.tap(K.$('.x', ov), close);
      const next = () => {
        if (stopped) return;
        if (i >= pages.length) {
          close();
          const withVoice = pages.filter(p => p.audio).length;
          K.win(withVoice ? L('Con đã tự làm và tự kể một câu chuyện ba trang!', 'You made and told your own three-page story!') : L('Con đã tự làm một câu chuyện ba trang!', 'You made your own three-page story!'));
          return;
        }
        const p = pages[i];
        K.$('.st-showsvg', ov).innerHTML = `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet">${sceneSvg(p)}</svg>`;
        K.$('.st-showcap', ov).textContent = L(`Trang ${i + 1}`, `Page ${i + 1}`);
        i++;
        if (p.audio) {
          audio = new Audio(p.audio);
          let moved = false; const go = () => { if (moved) return; moved = true; K.later(next, 700); };
          audio.onended = go; audio.onerror = go;
          audio.play().catch(go);
          K.later(go, 32000);
        } else K.say(L(`Trang ${i}.`, `Page ${i}.`), { onend: () => K.later(next, 2600) });
      };
      next();
    }
    K.onLeave(() => { stopRec(); if (playing) playing(); urls.forEach(u => URL.revokeObjectURL(u)); });
    tabs(); draw();
    K.say(L('Mình cùng làm truyện nhé! Con chọn cảnh, chạm vào nhân vật để thêm vào, kéo để đặt chỗ. Mỗi trang con có thể ghi giọng con kể.', "Let's make a story! Pick a place, tap characters to add them and drag them around. You can record your voice for each page."));
    idle(K, stage, () => pages[pi].items.length ? L('Con bấm nút ghi âm rồi kể chuyện trang này nhé!', 'Tap record and tell what happens on this page!') : L('Chạm vào một nhân vật ở hàng dưới nhé.', 'Tap a character in the row below.'));
  }

  /* ---------------- đăng ký module ---------------- */
  const pal = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70 0 Q-80 -60 -10 -66 Q60 -70 72 -20 Q80 14 40 10 Q20 8 22 30 Q24 56 -20 50 Q-64 44 -70 0 Z" fill="#f2d9b0" stroke="#c9a06a" stroke-width="4"/>
    <circle cx="-38" cy="-30" r="11" fill="#ff5d5d"/><circle cx="-6" cy="-44" r="11" fill="#ffd84a"/><circle cx="28" cy="-38" r="11" fill="#4fa3ff"/><circle cx="46" cy="-12" r="10" fill="#7ed35a"/><circle cx="-44" cy="8" r="10" fill="#9a6bff"/></g>`;
  const thumbs = {
    draw: `<rect width="200" height="160" fill="#fff"/><path d="M30 120 Q60 40 100 90 T170 60" stroke="#ff5d5d" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M30 140 Q80 100 120 130 T180 110" stroke="#4fa3ff" stroke-width="10" fill="none" stroke-linecap="round"/><text x="150" y="44" font-size="34">⭐</text>`,
    color: `<rect width="200" height="160" fill="#fff"/><g stroke="#3a2d4f" stroke-width="4"><ellipse cx="95" cy="90" rx="60" ry="34" fill="#ff9a3d"/><path d="M38 90 L10 60 Q20 90 10 120 Z" fill="#ffd84a"/><circle cx="160" cy="40" r="14" fill="#fff"/></g><circle cx="130" cy="84" r="5" fill="#3a2d4f"/>`,
    mix: `<rect width="200" height="160" fill="#fff6ea"/><circle cx="70" cy="80" r="36" fill="#ff3b3b" opacity=".9"/><circle cx="120" cy="80" r="36" fill="#ffd31f" opacity=".85"/><path d="M95 56 A36 36 0 0 1 95 104 A36 36 0 0 1 95 56" fill="#ff8a1f"/>`,
    music: `<rect width="200" height="160" fill="#fff"/>${BARC.map((c, i) => `<rect x="${18 + i * 21}" y="${30 + i * 5}" width="16" height="${110 - i * 10}" rx="5" fill="${c}"/>`).join('')}`,
    blocks: `<rect width="200" height="160" fill="#dff3ff"/><rect y="140" width="200" height="20" fill="#a8d878"/><rect x="50" y="100" width="100" height="40" rx="4" fill="#4fa3ff"/><rect x="60" y="80" width="80" height="20" rx="4" fill="#ff7a6b"/><path d="M50 80 L100 40 L150 80 Z" fill="#9a7bff"/>`,
    story: `${ART.sky('day', 200, 160)}<rect y="120" width="200" height="40" fill="#8fd16a"/><g transform="translate(60 150) scale(.45)">${ART.person({ hair: 'pigtails', style: 'dress', top: '#ff8fc0', mood: 'happy' })}</g><g transform="translate(140 150) scale(.5)">${ART.rooster({})}</g><text x="150" y="40" font-size="30">🎙️</text>`,
  };
  KP.module({
    id: 'studio', title: L('Xưởng Sáng Tạo', 'Creative Studio'), emoji: '🎨', col: 'pink',
    desc: L('Vẽ, tô màu, pha màu, chơi nhạc, xếp khối, làm truyện', 'Draw, colour, mix paints, make music, build, make stories'),
    intro: L('Xưởng sáng tạo! Ở đây không có đúng hay sai. Con muốn làm gì cũng được!', 'The Creative Studio! There is no right or wrong here. Make anything you like!'),
    cover: `<rect width="300" height="200" fill="#ffe3f0"/>${pal(90, 110, 1)}<path d="M180 150 L250 50" stroke="#9a6236" stroke-width="10" stroke-linecap="round"/><path d="M250 50 l10 -16 l6 6 Z" fill="#ff5d5d"/>${BARC.slice(0, 5).map((c, i) => `<rect x="${170 + i * 22}" y="${150 - i * 4}" width="18" height="${44 + i * 4}" rx="5" fill="${c}" opacity=".9"/>`).join('')}<text x="232" y="44" font-size="34">🎵</text>`,
    items: [
      { id: 'draw', title: L('Vẽ tự do', 'Free drawing'), emoji: '🖍️', thumb: thumbs.draw, run: runDraw },
      { id: 'color', title: L('Tô màu', 'Colouring'), emoji: '🖌️', thumb: thumbs.color, run: runColor },
      { id: 'mix', title: L('Pha màu', 'Mixing colours'), emoji: '🎨', thumb: thumbs.mix, run: runMix },
      { id: 'music', title: L('Chơi nhạc', 'Make music'), emoji: '🎵', thumb: thumbs.music, run: runMusic },
      { id: 'blocks', title: L('Xếp khối', 'Building blocks'), emoji: '🧱', thumb: thumbs.blocks, run: runBlocks },
      { id: 'story', title: L('Làm truyện', 'Make a story'), emoji: '📖', thumb: thumbs.story, run: runStory },
    ],
  });

  document.head.insertAdjacentHTML('beforeend', `<style>
    .st-stage { gap: 8px; }
    .st-canvas { flex: 1; min-height: 0; position: relative; border-radius: 24px; overflow: hidden; background: #fff; box-shadow: 0 10px 30px #3a2d5f22; }
    .st-canvas canvas { position: absolute; inset: 0; display: block; cursor: crosshair; }
    .st-cols { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; flex: none; }
    .st-sw { width: 46px; height: 46px; border-radius: 50%; border: 4px solid #fff; box-shadow: 0 3px 0 #e6dff3, 0 0 0 2px #e6dff3; }
    .st-sw.on { transform: scale(1.18); box-shadow: 0 0 0 4px var(--pinkD); }
    .st-tools .chip, .st-btools .chip { padding: 8px 14px; font-size: 17px; }
    .st-tools .chip.md.on, .chip.on { border-color: var(--cd); background: var(--cl); }
    .st-sizes { display: inline-flex; gap: 6px; align-items: center; background: #fff; border-radius: 999px; padding: 4px 8px; box-shadow: 0 4px 0 #e6dff3; }
    .st-size { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; border: 3px solid transparent; }
    .st-size i { background: #3a2d4f; border-radius: 50%; display: block; }
    .st-size.on { border-color: var(--pinkD); background: var(--pinkL); }
    .st-stamps { display: none; gap: 8px; justify-content: center; flex: none; }
    .st-stamps.show { display: flex; }
    .st-stamp { font-size: 34px; width: 56px; height: 56px; border-radius: 16px; background: #fff; box-shadow: 0 3px 0 #e6dff3; border: 3px solid transparent; }
    .st-stamp.on { border-color: var(--pinkD); background: var(--pinkL); }
    .st-done { background: var(--mint) !important; color: #fff; box-shadow: 0 4px 0 var(--mintD) !important; }
    .st-gal { max-width: min(860px, 94vw); }
    .st-galgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; max-height: 56dvh; overflow-y: auto; margin: 10px 0; }
    .st-gi { border-radius: 14px; overflow: hidden; box-shadow: 0 4px 0 #e6dff3; background: #fff; }
    .st-gi img { width: 100%; display: block; }
    .st-pages .chip, .st-bgbar .chip, .st-ptabs .chip { padding: 8px 14px; font-size: 17px; }
    .st-colorarea, .st-storyarea { flex: 1; min-height: 0; display: flex; }
    svg .st-lineart .rg { fill: #fff; stroke: #3a2d4f; stroke-width: 4; stroke-linejoin: round; cursor: pointer; transition: fill .15s; }
    svg .st-lineart .ln { fill: none; stroke: #3a2d4f; stroke-width: 4; stroke-linecap: round; pointer-events: none; }
    svg .st-flash { animation: stflash .35s; }
    @keyframes stflash { 50% { opacity: .55; } }
    svg .st-swirl { animation: stswirl .9s ease-out; transform-box: fill-box; transform-origin: center; }
    @keyframes stswirl { from { transform: rotate(-200deg) scale(.4); opacity: .3; } }
    .st-ask .panel { text-align: center; width: min(720px, 94vw); }
    .st-ask .ask-q { font-size: clamp(20px, 2.8vw, 28px); font-weight: 900; }
    .st-opts { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-top: 10px; }
    .st-opt { background: #f7f4ff; border-radius: 22px; padding: 12px 16px; font-size: 20px; font-weight: 900; min-width: 140px; display: flex; flex-direction: column; align-items: center; gap: 6px; }
    .st-opt i { width: 72px; height: 72px; border-radius: 50%; display: block; border: 4px solid #fff; box-shadow: 0 0 0 2px #e6dff3; }
    .st-xylo { flex: 1; min-height: 0; display: flex; gap: 10px; align-items: center; justify-content: center; padding: 8px; background: #fff7ee; border-radius: 24px; box-shadow: 0 10px 30px #3a2d5f18; }
    .st-bar { flex: 1; max-width: 110px; height: var(--h); background: var(--bc); border-radius: 16px; box-shadow: 0 6px 0 #0002, inset 0 -8px 0 #0001; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 12px; touch-action: none; }
    .st-bar span { color: #fff; font-weight: 900; font-size: clamp(14px, 2vw, 20px); text-shadow: 0 2px 0 #0003; }
    .st-bar.hit { animation: sthit .25s; }
    @keyframes sthit { 50% { transform: translateY(6px) scaleY(.97); filter: brightness(1.25); } }
    .st-bar.next { outline: 6px solid #fff; box-shadow: 0 0 0 10px var(--bc), 0 0 30px var(--bc); animation: pulse 1s ease-in-out infinite; }
    .st-drums { display: flex; gap: 12px; justify-content: center; flex: none; }
    .st-drum { width: 110px; height: 86px; border-radius: 24px; background: #fff; box-shadow: 0 5px 0 #e6dff3; display: flex; flex-direction: column; align-items: center; justify-content: center; touch-action: none; }
    .st-drum span { font-size: 36px; } .st-drum small { font-weight: 800; font-size: 13px; }
    .st-drum.hit { animation: sthit .2s; background: var(--pinkL); }
    svg .st-block { cursor: grab; }
    .st-props { display: flex; gap: 8px; overflow-x: auto; flex: none; padding: 2px 4px 6px; -webkit-overflow-scrolling: touch; }
    .st-pb { flex: none; font-size: 34px; width: 60px; height: 60px; border-radius: 18px; background: #fff; box-shadow: 0 4px 0 #e6dff3; }
    .st-rec.on { background: #ffe1dc; border-color: var(--coralD); animation: pulse 1s infinite; }
    .st-show { background: #1c1f4add; }
    .st-showbox { position: relative; width: min(1100px, 96vw); background: #fff; border-radius: 28px; overflow: hidden; box-shadow: 0 20px 60px #0006; }
    .st-showsvg svg { width: 100%; display: block; max-height: 78dvh; }
    .st-showcap { text-align: center; font-size: 24px; font-weight: 900; padding: 10px; }
    @media (max-width: 700px) { .st-sw { width: 38px; height: 38px; } .st-drum { width: 80px; height: 70px; } }
  </style>`);
})();
