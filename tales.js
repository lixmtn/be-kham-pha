'use strict';
/* Bé Khám Phá — Cổ tích Việt Nam: truyện tranh tương tác, kể bằng giọng đọc.
   Mỗi truyện = KP.story(pages). Trang có act() là trò chơi nhỏ; chạm nhân vật (data-say) để nghe nhân vật nói. */
(() => {
  const K = KP, A = ART;

  document.head.insertAdjacentHTML('beforeend', `<style>
    .story svg .tt { font-family: ui-rounded, "SF Pro Rounded", system-ui, sans-serif; font-weight: 900; paint-order: stroke; stroke: #fff; stroke-width: 8px; stroke-linejoin: round; fill: #3a2d5f; }
    .story svg .bt { font-family: ui-rounded, "SF Pro Rounded", system-ui, sans-serif; font-weight: 900; fill: #fff; pointer-events: none; }
    .story svg .tbtn { cursor: pointer; transition: opacity .3s; }
    .story svg .off { opacity: 0; pointer-events: none; }
    .story svg .rain { animation: tlRain .45s linear infinite; }
    @keyframes tlRain { to { transform: translate(-24px, 70px); } }
    .story svg .emo { font-family: "Apple Color Emoji", "Segoe UI Emoji", sans-serif; pointer-events: none; }
    .story svg .sway { animation: tlSway 2.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center bottom; }
    @keyframes tlSway { from { transform: rotate(-2deg); } to { transform: rotate(2deg); } }
  </style>`);

  /* ---------------- tiện ích ---------------- */
  const NUM10 = ['không', 'mười', 'hai mươi', 'ba mươi', 'bốn mươi', 'năm mươi', 'sáu mươi', 'bảy mươi', 'tám mươi', 'chín mươi', 'một trăm'];
  const add = (parent, html) => { parent.insertAdjacentHTML('beforeend', html); return parent.lastElementChild; };
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  function tween(ms, fn, done, e = ease) {
    const t0 = performance.now(); let stop = false;
    const f = now => { if (stop) return; const t = Math.min(1, (now - t0) / ms); fn(e(t), t); if (t < 1) requestAnimationFrame(f); else if (done) done(); };
    f(t0);
    return () => { stop = true; };
  }
  /** vòng lặp rAF tự dừng khi tranh bị gỡ (sang trang / thoát) */
  function loop(svg, fn) {
    let last = performance.now(), stop = false;
    const f = now => { if (stop || !svg.isConnected) return; fn((now - last) / 1000, now); last = now; requestAnimationFrame(f); };
    requestAnimationFrame(f);
    const s = () => { stop = true; }; K.onLeave(s); return s;
  }
  const tr = (n, x, y, s = 1, r = 0) => n.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${s})`);
  const rng = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const btn = (id, x, y, label, c = '#ff7a6b', w = 300, off) => `<g id="${id}" class="tbtn${off ? ' off' : ''}"><rect x="${x - w / 2}" y="${y - 38}" width="${w}" height="76" rx="38" fill="${c}" stroke="#fff" stroke-width="6"/><rect x="${x - w / 2 + 16}" y="${y - 30}" width="${w - 32}" height="18" rx="9" fill="#fff" opacity=".3"/><text x="${x}" y="${y + 12}" text-anchor="middle" font-size="34" class="bt">${label}</text></g>`;
  const txt = (x, y, s, size = 36, id = '', fill = '#3a2d5f') => `<text ${id ? `id="${id}"` : ''} x="${x}" y="${y}" text-anchor="middle" font-size="${size}" class="tt" style="fill:${fill}">${s}</text>`;
  const heart = (x, y, s = 1, c = '#ff5d8f') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 10 C-26 -8 -14 -30 0 -16 C14 -30 26 -8 0 10 Z" fill="${c}"/>`;
  const hearts = (x, y) => `<g class="pulse-g">${heart(x - 40, y, 1.2)}${heart(x + 34, y - 26, 1.6)}${heart(x - 4, y - 50, 1)}</g>`;
  const sparkles = (x, y, r = 80, n = 6) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return A.star(x + Math.cos(a) * r, y + Math.sin(a) * r * .8, 12, '#ffe66b'); }).join('');
  const halo = (x, y, r = 90) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6b0" opacity=".55"/><circle cx="${x}" cy="${y}" r="${r * .7}" fill="#fffbe0" opacity=".7"/>`;
  const hitRect = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>`;
  const P = (o, line) => A.person(Object.assign({}, o, line ? { data: { say: line } } : {}));
  function burstAt(svg, x, y, emoji = '✨', n = 6) {
    const m = svg.getScreenCTM(); if (!m) return;
    const p = svg.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(m);
    K.burst(q.x, q.y, emoji, n);
  }
  /** chim sẻ nhỏ đang bay */
  const sparrow = (x, y, s = .32) => A.bird({ x, y, s, fly: true, c: '#b98a5a', wing: '#8a5a34', head: '#e8cfa6' });
  /** túi vải (bị) — gốc ở đáy túi */
  const sack = (c = '#c9a26a') => `<path d="M-38 0 Q-50 -40 -22 -66 L22 -66 Q50 -40 38 0 Z" fill="${c}" stroke="#9a7440" stroke-width="3"/><path d="M-24 -66 Q0 -76 24 -66" stroke="#8a5a34" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-14 -40 q14 8 28 0" stroke="#9a7440" stroke-width="3" fill="none"/>`;
  const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-14 -90 10 -180" stroke="#9a6a3e" stroke-width="18" fill="none" stroke-linecap="round"/><g fill="#4fae4a"><path d="M10 -180 q60 -30 100 10 q-50 -14 -100 -10Z"/><path d="M10 -180 q-60 -36 -100 6 q50 -16 100 -6Z"/><path d="M10 -180 q30 -60 80 -60 q-44 20 -80 60Z"/><path d="M10 -180 q-24 -64 -76 -66 q40 24 76 66Z"/></g><circle cx="4" cy="-174" r="9" fill="#8a5a34"/><circle cx="18" cy="-170" r="9" fill="#8a5a34"/></g>`;
  const island = (cx = 500, cy = 560, rx = 560, ry = 130) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#f3dc9a"/><ellipse cx="${cx}" cy="${cy + 10}" rx="${rx - 30}" ry="${ry - 24}" fill="#f7e6b4"/>`;
  const hut = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-80" width="140" height="80" fill="#d9b77a"/><path d="M-96 -76 L0 -150 L96 -76 Z" fill="#c9a24a"/><path d="M-96 -76 L0 -150 L96 -76" stroke="#a07a2a" stroke-width="6" fill="none"/><path d="M-60 -96 l20 -16 M-20 -120 l20 -16 M30 -110 l20 -16" stroke="#a07a2a" stroke-width="3"/><rect x="-18" y="-50" width="36" height="50" fill="#8a5a34"/></g>`;
  const shoe = (c = '#e8435a') => `<path d="M-22 0 Q-24 -16 -8 -16 L8 -14 Q22 -14 26 -2 Q26 4 18 4 L-18 4 Q-24 4 -22 0 Z" fill="${c}" stroke="#ffc63d" stroke-width="3"/><circle cx="2" cy="-8" r="3.5" fill="#ffc63d"/>`;
  const seaRect = (x0, y, w, h = 600) => `<rect x="${x0}" y="${y}" width="${w}" height="${h - y}" fill="#4fb3e8"/><path class="wave" d="M${x0 - 60} ${y + 14} ${Array.from({ length: Math.ceil(w / 60) + 3 }, () => 'q15 -12 30 0 t30 0').join(' ')}" stroke="#bfe9ff" stroke-width="6" fill="none"/>`;
  const COLS = ['#ff7a6b', '#4fa3ff', '#ffc63d', '#3fcf9e', '#9a7bff', '#ff8fc0', '#35c3d6'];
  const mini = (x, y, i, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-8" y="-24" width="16" height="20" rx="7" fill="${COLS[i % 7]}"/><circle cy="-33" r="10" fill="#f8d5b8"/><path d="M-10 -35 Q0 -48 10 -35 Z" fill="#2b1d14"/><circle cx="-3.5" cy="-33" r="1.6" fill="#2b2238"/><circle cx="3.5" cy="-33" r="1.6" fill="#2b2238"/><path d="M-3 -28 q3 2 6 0" stroke="#8a3b3b" stroke-width="1.5" fill="none"/><rect x="-7" y="-6" width="5" height="7" rx="2" fill="#3b4a7a"/><rect x="2" y="-6" width="5" height="7" rx="2" fill="#3b4a7a"/></g>`;
  /** bố cục 10 em bé (hoặc 10 quả trứng) theo hình kim tự tháp 4-3-2-1 */
  const PYR = [[-36, 0], [-12, 0], [12, 0], [36, 0], [-24, -22], [0, -22], [24, -22], [-12, -44], [12, -44], [0, -66]];

  /* ---- mảnh tre (Cây tre trăm đốt) ---- */
  const scatterPos = (n, x0, x1, y0, y1, seed = 5) => { const r = rng(seed); return Array.from({ length: n }, () => ({ x: x0 + r() * (x1 - x0), y: y0 + r() * (y1 - y0), w: 38, h: 11 })); };
  const stackPos = (n, x, base, seg, w = 24) => Array.from({ length: n }, (_, i) => ({ x: x - w / 2, y: base - (i + 1) * seg, w, h: seg - .4 }));
  const pieces = pos => pos.map((p, i) => `<rect class="pc" x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" width="${p.w}" height="${p.h}" rx="3" fill="${i % 2 ? '#6cc24a' : '#86db62'}" stroke="#4f9a36" stroke-width="1.2"/>`).join('');
  function morph(rs, to, ms, done) {
    const from = rs.map(r => ({ x: +r.getAttribute('x'), y: +r.getAttribute('y'), w: +r.getAttribute('width'), h: +r.getAttribute('height') }));
    return tween(ms, (_, raw) => rs.forEach((r, i) => {
      const d = i / rs.length * .5, t = ease(Math.max(0, Math.min(1, (raw - d) / .5))), f = from[i], g = to[i];
      r.setAttribute('x', f.x + (g.x - f.x) * t); r.setAttribute('y', f.y + (g.y - f.y) * t - Math.sin(t * Math.PI) * 60);
      r.setAttribute('width', f.w + (g.w - f.w) * t); r.setAttribute('height', f.h + (g.h - f.h) * t);
    }), done, t => t);
  }
  const bambooLeaves = (x, top, id = 'lv', off) => `<g id="${id}" style="transition:opacity .6s;opacity:${off ? 0 : 1}" fill="#5fbf4a"><path d="M${x} ${top} q40 -36 80 -24 q-40 8 -80 24 Z"/><path d="M${x} ${top + 12} q-44 -28 -84 -8 q44 0 84 8 Z"/><path d="M${x} ${top - 4} q6 -50 34 -70 q-14 32 -34 70 Z"/></g>`;
  const bundle = (x, y, on) => `<g transform="translate(${x} ${y})" opacity="${on ? 1 : .35}"><rect x="-24" y="-16" width="48" height="9" rx="4" fill="${on ? '#7ed35a' : '#cfc8df'}"/><rect x="-24" y="-5" width="48" height="9" rx="4" fill="${on ? '#6cc24a' : '#cfc8df'}"/><rect x="-24" y="6" width="48" height="9" rx="4" fill="${on ? '#7ed35a' : '#cfc8df'}"/><rect x="-4" y="-19" width="8" height="37" rx="3" fill="${on ? '#a0703a' : '#b8b0cc'}"/></g>`;

  /* ================= 1. CÂY TRE TRĂM ĐỐT ================= */
  const khoai = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'topknot', style: 'nau', top: '#8a5a34', bottom: '#5a4632', skin: 'tan' }, o), o.line || 'Tôi là anh Khoai. Tôi làm việc chăm chỉ lắm!');
  const phuong = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'short', hc: '#555', style: 'robe', top: '#b03a2e', trim: '#ffc63d', belt: '#ffc63d', hat: 'khan', stache: true, bc: '#333' }, o), o.nosay ? null : (o.line || 'Ta là phú ông, nhà ta giàu nhất làng!'));
  const cogai = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'long', style: 'aodai', top: '#ff8fc0', bottom: '#fff', hat: 'flower' }, o), o.line || 'Em là con gái phú ông. Anh Khoai hiền lành quá!');
  const but = (x, y, o = {}) => halo(x, y - 140 * (o.s || 1), 100 * (o.s || 1)) + P(Object.assign({ x, y, hair: 'bald', hc: '#fff', beard: 'long', bc: '#fff', style: 'robe', top: '#ff9a3d', trim: '#ffd84a', belt: '#ffd84a', mood: 'happy', arms: 'out' }, o), o.line || 'Ta là Bụt. Ai hiền lành, ta sẽ giúp.');
  const axe = `<path d="M0 30 L0 -46" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/><path d="M0 -46 l22 -8 l0 26 l-22 -4 Z" fill="#9aa3b0"/>`;
  const forest = () => [120, 260, 700, 860, 960].map((x, i) => A.bamboo(x, 470, 9 + (i % 3), { seg: 30, w: 20 })).join('');

  const treTramDot = () => [
    { scene: A.scene({ back: A.house(170, 470, 1.1) }) + `<g>${A.rice(380, 540, 1)}${A.rice(440, 560, .9)}${A.rice(330, 570, .8)}</g>` + A.buffalo({ x: 560, y: 545, s: .8, data: { say: 'Nghé ọ! Anh Khoai cày ruộng giỏi lắm!' } }) + khoai(720, 550, { arms: 'hold' }) + phuong(880, 540, { arms: 'hip' }),
      text: 'Ngày xửa ngày xưa, có anh Khoai hiền lành, chăm chỉ, đi làm thuê cho nhà phú ông.' },
    { scene: A.scene({ back: A.house(820, 470, 1.1) }) + phuong(300, 540, { arms: 'point', line: 'Con chịu khó làm cho ta ba năm, ta sẽ gả con gái cho!' }) + khoai(520, 545, { mood: 'happy' }) + cogai(700, 545),
      text: 'Phú ông hứa: con chịu khó làm ba năm, ta sẽ gả con gái cho. Anh Khoai làm việc chăm lắm.' },
    { scene: A.scene({ gc: '#7cc35a', gc2: '#5fae45', back: forest() }) + phuong(780, 545, { arms: 'point', line: 'Đi tìm cây tre trăm đốt về đây làm đám cưới!' }) + khoai(420, 550, { mood: 'sad', line: 'Hu hu, làm gì có cây tre nào trăm đốt!' }),
      text: 'Ba năm qua, phú ông lại bắt anh vào rừng tìm cây tre trăm đốt. Làm gì có cây tre nào trăm đốt! Anh Khoai buồn quá, ngồi khóc.' },
    { scene: A.scene({ gc: '#7cc35a', gc2: '#5fae45', back: forest() }) + khoai(330, 550, { mood: 'wow' }) + but(620, 545, { line: 'Con hãy chặt đủ một trăm đốt tre, rồi đọc: khắc nhập, khắc nhập!' }) + sparkles(620, 400, 130, 8),
      text: 'Bụt hiện lên và bảo: con hãy chặt đủ một trăm đốt tre, rồi đọc: khắc nhập, khắc nhập!' },
    { scene: () => {
        const R = [[250, 330], [400, 330], [550, 330], [700, 330], [850, 330], [320, 500], [470, 500], [620, 500], [770, 500], [920, 500]];
        return A.scene({ gc: '#7cc35a', gc2: '#5fae45', groundY: 450, clouds: false, sun: false })
          + `<rect x="150" y="8" width="700" height="72" rx="36" fill="#fff" opacity=".85"/><g id="slots">${Array.from({ length: 10 }, (_, i) => bundle(210 + i * 58, 44, false)).join('')}</g>`
          + txt(920, 56, '0 đốt', 34, 'cnt')
          + R.map(([x, y], i) => `<g class="clump" data-i="${i}" data-x="${x}" data-y="${y}"><g class="ci">${A.bamboo(x, y, 10, { seg: 21, w: 18 })}${hitRect(x - 45, y - 260, 90, 265)}</g></g>`).join('')
          + khoai(90, 570, { s: .9, arms: 'hold', hold: axe, holdAt: '30 -80', line: 'Một nhát, hai nhát, chặt tre nào!' });
      },
      text: 'Anh Khoai chặt tre. Mỗi bụi tre có mười đốt.', hint: 'Bé chạm vào từng bụi tre để chặt nhé! Đếm đủ một trăm đốt.',
      act(svg, done) {
        let n = 0;
        K.$$('.clump', svg).forEach(c => K.tap(c, () => {
          if (c.dataset.cut) return; c.dataset.cut = 1;
          const x = +c.dataset.x, y = +c.dataset.y, ci = c.querySelector('.ci');
          K.sfx.thump(); n++;
          const slots = svg.querySelector('#slots');
          tween(600, t => { ci.setAttribute('transform', `rotate(${t * 80} ${x} ${y})`); ci.style.opacity = 1 - t; }, () => c.remove());
          slots.children[n - 1].outerHTML = bundle(210 + (n - 1) * 58, 44, true);
          svg.querySelector('#cnt').textContent = n * 10 + ' đốt';
          K.sfx.tick(n);
          if (n < 10) K.say(NUM10[n] + ' đốt');
          else { K.say('Một trăm đốt tre rồi! Bé đếm giỏi quá!'); K.confetti(30); done(); }
        }));
      } },
    { scene: () => A.scene({ gc: '#7cc35a', gc2: '#5fae45', back: forest() }) + khoai(110, 560, { id: 'kh', mood: 'happy', arms: 'up' })
        + `<g id="pcs">${pieces(scatterPos(100, 260, 700, 470, 560))}</g>` + bambooLeaves(500, 120, 'lv', true)
        + btn('bIn', 830, 110, 'Khắc nhập! ✨', '#9a7bff', 290) + btn('bOut', 830, 210, 'Khắc xuất! 💨', '#ff7a6b', 290, true),
      text: 'Anh Khoai có đủ một trăm đốt tre rồi. Giờ đọc câu thần chú nào!', hint: 'Bé bấm nút Khắc nhập nhé!',
      act(svg, done) {
        const rs = K.$$('.pc', svg), bIn = svg.querySelector('#bIn'), bOut = svg.querySelector('#bOut'), lv = svg.querySelector('#lv');
        let state = 'loose', busy = false;
        bIn.classList.add('pulse-g');
        K.tap(bIn, () => {
          if (busy || state === 'stack') return; busy = true; bIn.classList.remove('pulse-g');
          K.sfx.magic(); K.say('Khắc nhập! Khắc nhập!', { pitch: 1.3 });
          morph(rs, stackPos(100, 500, 560, 4.4), 2200, () => {
            busy = false; state = 'stack'; lv.style.opacity = 1; bOut.classList.remove('off');
            burstAt(svg, 500, 140, '✨', 10); K.sfx.good();
            K.say('Ồ! Một trăm đốt tre dính lại thành một cây tre thật cao!'); done();
          });
        });
        K.tap(bOut, () => {
          if (busy || state === 'loose') return; busy = true; lv.style.opacity = 0;
          K.sfx.whoosh(); K.say('Khắc xuất! Khắc xuất!', { pitch: 1.3 });
          morph(rs, scatterPos(100, 260, 700, 470, 560, 9), 1600, () => { busy = false; state = 'loose'; K.say('Cây tre lại rời ra từng đốt!'); });
        });
      } },
    { scene: A.scene({ back: A.house(820, 470, 1.1) + `<g>${heart(820, 280, 1.4, '#ff8fc0')}</g>` }) + phuong(620, 540, { arms: 'hip', line: 'Hừm, ta định gả con gái cho nhà giàu khác cơ!' }) + cogai(760, 545, { mood: 'sad', line: 'Con chỉ muốn lấy anh Khoai thôi!' })
        + khoai(260, 550, { arms: 'up' }) + `<g transform="translate(260 380) rotate(-12)">${pieces(Array.from({ length: 12 }, (_, i) => ({ x: -70 + (i % 4) * 2, y: -30 + i * 6, w: 150, h: 6 })))}</g>`,
      text: 'Anh Khoai đọc khắc xuất, vác tre về. Về đến nhà thì thấy phú ông đang định gả con gái cho người khác!' },
    { scene: () => A.scene({ back: A.house(160, 470, .9) }) + `<g id="pcs">${pieces(stackPos(100, 520, 545, 4.2))}</g>` + bambooLeaves(520, 125)
        + khoai(330, 550, { line: 'Phú ông ơi, cây tre trăm đốt đây ạ!' }) + cogai(110, 545, { s: .85 })
        + `<g id="po" transform="translate(800 545)"><g id="poi">${phuong(0, 0, { nosay: true })}</g>${hitRect(-60, -240, 120, 250)}</g>`
        + btn('bOut', 830, 90, 'Khắc xuất! 💨', '#ff7a6b', 290, true),
      text: 'Phú ông không tin có cây tre trăm đốt. Ông chạy lại sờ thử…', hint: 'Bé chạm vào phú ông xem chuyện gì xảy ra!',
      act(svg, done) {
        const po = svg.querySelector('#po'), poi = svg.querySelector('#poi'), bOut = svg.querySelector('#bOut');
        let state = 0, wob;
        K.tap(po, () => {
          if (state !== 0) { if (state === 1) K.say('Cứu tôi với! Dính chặt rồi!'); return; }
          state = 1; K.say('Để ta sờ xem nào!');
          tween(900, t => tr(po, 800 - t * 190, 545), () => {
            poi.innerHTML = phuong(0, 0, { nosay: true, mood: 'wow', arms: ['point', 'up'] });
            K.sfx.boing(); K.say('Ối! Dính chặt rồi! Anh Khoai ơi, cứu tôi với!');
            wob = loop(svg, (dt, now) => poi.setAttribute('transform', `rotate(${Math.sin(now / 90) * 4} 0 0)`));
            bOut.classList.remove('off'); bOut.classList.add('pulse-g');
          });
        });
        K.tap(bOut, () => {
          if (state !== 1) return; state = 2; wob && wob(); poi.removeAttribute('transform');
          bOut.classList.add('off'); svg.querySelector('#lv').style.opacity = 0;
          K.sfx.whoosh();
          morph(K.$$('.pc', svg), scatterPos(100, 380, 680, 480, 560, 11), 1400);
          poi.innerHTML = phuong(0, 0, { nosay: true, mood: 'happy', arms: 'wave' });
          tween(800, t => tr(po, 610 + t * 200, 545));
          K.say('Khắc xuất! Phú ông được thả ra. Ông sợ quá, xin lỗi và giữ lời hứa gả con gái cho anh Khoai.', { onend: done });
        });
      } },
    { scene: A.scene({ sky: 'sunset', back: A.house(500, 470, 1.2) + `<path d="M330 300 Q500 260 670 300" stroke="#e85d5d" stroke-width="4" fill="none"/>${[360, 420, 480, 540, 600, 650].map((x, i) => `<circle cx="${x}" cy="${292 - Math.sin(i / 5 * Math.PI) * 26}" r="10" fill="${COLS[i]}"/>`).join('')}` })
        + khoai(430, 555, { mood: 'happy', top: '#c0392b', hat: 'khan' }) + cogai(560, 555, { mood: 'happy', top: '#e8435a', line: 'Em vui quá!' }) + hearts(500, 330)
        + phuong(780, 545, { mood: 'happy', line: 'Chúc mừng hai con!' }) + A.buffalo({ x: 180, y: 560, s: .6, data: { say: 'Nghé ọ, vui quá!' } }),
      text: 'Anh Khoai và cô gái làm đám cưới. Cả làng vui ơi là vui!' },
    { scene: A.scene({ back: forest() }) + `<g>${pieces(stackPos(100, 500, 545, 4.2))}</g>` + bambooLeaves(500, 125) + khoai(370, 550, { mood: 'happy', arms: 'wave' }) + cogai(630, 550, { mood: 'happy' }) + but(870, 545, { s: .8, line: 'Hiền lành, chăm chỉ thì sẽ được giúp đỡ.' }),
      text: 'Bài học: Chăm chỉ, thật thà thì sẽ được giúp đỡ. Đã hứa thì phải giữ lời nhé!' },
  ];

  /* ================= 2. THÁNH GIÓNG ================= */
  const meGiong = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'bun', hc: '#7a6a5a', style: 'nau', top: '#6b8f5a', bottom: '#4a3a2a', skin: 'mid' }, o), o.line || 'Con ơi, mẹ thương con lắm!');
  const giong = (k, o = {}) => k === 'baby' ? A.person(Object.assign({ style: 'baby', hair: 'baby', top: '#ffe49a', mood: 'smile' }, o))
    : k === 'kid' ? A.person(Object.assign({ hair: 'topknot', style: 'nau', top: '#ffd84a', bottom: '#c0392b', mood: 'happy', arms: 'up' }, o))
      : A.person(Object.assign({ style: 'armor', hat: 'helmet', top: '#e85d5d', mood: 'smile', arms: 'hip' }, o));
  const giac = (x, y, o = {}) => P(Object.assign({ x, y, s: .8, flip: true, style: 'shirt', top: '#4a4458', bottom: '#2b2a33', hair: 'short', hat: 'helmet', mood: 'angry', arms: 'hip' }, o), o.nosay ? null : 'Hừ! Bọn ta là giặc Ân đây!');
  const suGia = (x, y, o = {}) => P(Object.assign({ x, y, style: 'robe', top: '#2f6fb0', trim: '#ffc63d', hat: 'khan', stache: true, arms: 'out' }, o), 'Ai có tài đánh giặc, hãy giúp nhà vua!');
  const staff = `<path d="M0 70 L0 -60" stroke="#59616e" stroke-width="8" stroke-linecap="round"/>`;
  const rider = (s = .8, o = {}) => A.person(Object.assign({ x: -24 * s, y: -66 * s, s, style: 'armor', hat: 'helmet', top: '#e85d5d', mood: 'smile', arms: ['down', 'up'], hold: o.noStaff ? '' : staff, holdAt: '44 -186' }, o)) + A.horse({ x: 0, y: 0, s, iron: true, fire: true });
  const yellowBamboo = s => s.replace(/#6cc24a/g, '#f0c94a').replace(/#7ed35a/g, '#ffd84a').replace(/#4f9a36/g, '#d9a514');

  const thanhGiong = () => [
    { scene: A.scene({ back: A.house(250, 470, 1.2) + A.tree(820, 470, .9) }) + meGiong(450, 545, { arms: 'hug' }) + giong('baby', { x: 600, y: 545, mood: 'sleep', data: { say: '…' } }),
      text: 'Ngày xưa, ở làng Gióng có một cậu bé lên ba tuổi mà chưa biết nói, chưa biết cười, cứ nằm im một chỗ.' },
    { scene: A.scene({ sky: 'storm', sun: false, back: A.mountain(860, 470, 340, 180, '#8a8f9e', '#6f7484') }) + suGia(330, 545) + giac(760, 450, { s: .6 }) + giac(860, 440, { s: .55 }) + giac(950, 455, { s: .6 }),
      text: 'Bỗng giặc Ân kéo đến. Nhà vua sai sứ giả đi khắp nơi tìm người tài giỏi đánh giặc.' },
    { scene: A.scene({ back: A.house(160, 470, 1) }) + meGiong(380, 545, { mood: 'wow', line: 'Ơ kìa! Con tôi biết nói rồi!' }) + giong('baby', { x: 540, y: 545, mood: 'open', s: 1.1, data: { say: 'Mẹ ơi, mời sứ giả vào đây! Con sẽ đi đánh giặc!' } }) + suGia(780, 545, { mood: 'wow' }),
      text: 'Nghe tiếng sứ giả, cậu bé bỗng cất tiếng nói: Mẹ ơi, mời sứ giả vào đây! Con xin ngựa sắt, roi sắt, áo giáp sắt để đánh giặc!' },
    { scene: () => {
        const B = [[110, 570, 0], [230, 575, 1], [350, 570, 0], [650, 570, 1], [770, 575, 0], [890, 570, 1]];
        const ca = `<ellipse cx="-14" cy="-36" rx="14" ry="10" fill="#7a4fb0"/><ellipse cx="12" cy="-38" rx="14" ry="10" fill="#8a5fc0"/><path d="M-4 -46 l6 -6 M22 -48 l6 -6" stroke="#5fae3f" stroke-width="4"/>`;
        return A.scene({ back: A.house(120, 440, .8) + A.house(880, 440, .8) })
          + meGiong(250, 470, { s: .75, mood: 'happy', line: 'Cả làng góp gạo nuôi Gióng!' }) + P({ x: 750, y: 470, s: .75, hair: 'topknot', style: 'nau', top: '#3f7fb0', mood: 'happy', arms: 'out' }, 'Gióng ơi, ăn nhiều cho mau lớn nhé!')
          + `<g id="gi" transform="translate(500 545) scale(.8)">${giong('baby', { mood: 'open' })}</g>`
          + B.map(([x, y, k], i) => `<g class="bw" data-i="${i}" data-x="${x}" data-y="${y}"><g transform="translate(${x} ${y})">${A.bowl(0, 0, 1, true).replace('<ellipse cx="0" cy="-30" rx="40" ry="22" fill="#fff"/>', k ? `<ellipse cx="0" cy="-30" rx="40" ry="22" fill="#e9dcff"/>${ca}` : '<ellipse cx="0" cy="-30" rx="40" ry="22" fill="#fff"/>')}<circle cy="-24" r="56" fill="transparent"/></g></g>`).join('');
      },
      text: 'Từ hôm đó, Gióng ăn bao nhiêu cũng không no. Cả làng mang cơm và cà đến nuôi Gióng.', hint: 'Bé chạm vào bát cơm, bát cà để cho Gióng ăn nhé!',
      act(svg, done) {
        const ST = [['baby', .8], ['baby', 1.05], ['kid', .9], ['kid', 1.1], ['war', 1.05], ['war', 1.3], ['war', 1.5]];
        const LINES = ['Măm măm! Ngon quá!', 'Gióng lớn lên rồi!', 'Gióng lớn nhanh như thổi!', 'Lớn nữa nào!', 'Gióng cao lớn quá!', 'Gióng vươn vai, thành một tráng sĩ khổng lồ!'];
        const gi = svg.querySelector('#gi'); let n = 0, kind = 'baby';
        K.$$('.bw', svg).forEach(b => K.tap(b, () => {
          if (b.dataset.eaten) return; b.dataset.eaten = 1;
          const x = +b.dataset.x, y = +b.dataset.y, [, s0] = ST[n];
          K.sfx.pop();
          tween(500, t => b.setAttribute('transform', `translate(${(500 - x) * t} ${(545 - 150 * s0 - y) * t}) `) || (b.style.opacity = 1 - t * .9), () => {
            b.remove(); n++;
            const [k, s] = ST[n];
            if (k !== kind) { kind = k; gi.innerHTML = giong(k, { mood: 'happy' }); burstAt(svg, 500, 400, '✨', 10); K.sfx.magic(); } else K.sfx.boing();
            const sPrev = ST[n - 1][1];
            tween(500, t => tr(gi, 500, 545, sPrev + (s - sPrev) * t));
            K.say(LINES[n - 1]);
            if (n === 6) { K.confetti(30); done(); }
          });
        }));
      } },
    { scene: () => A.scene({ back: A.mountain(900, 470, 300, 160, '#8fbf7a', '#77a862') }) + `<g id="rd" transform="translate(170 540)">${rider(.85)}</g>`
        + [560, 690, 820, 940].map((x, i) => `<g class="gc" data-i="${i}" transform="translate(${x} 545)">${giac(0, 0, { nosay: true })}</g>`).join('')
        + btn('bGo', 500, 90, 'Phi ngựa! 🐎', '#e85d5d', 280),
      text: 'Gióng mặc áo giáp sắt, cầm roi sắt, nhảy lên ngựa sắt. Ngựa hí vang, phun ra lửa!', hint: 'Bé bấm nút Phi ngựa để Gióng đuổi giặc!',
      act(svg, done) {
        const rd = svg.querySelector('#rd'), gs = K.$$('.gc', svg), bGo = svg.querySelector('#bGo');
        let n = 0, x = 170, busy = false; bGo.classList.add('pulse-g');
        const go = () => {
          if (busy || n >= 4) return; busy = true;
          K.sfx.whoosh(); K.tone([300, 500, 800], .06, 'sawtooth', .06);
          const x0 = x; x += 110;
          tween(450, t => tr(rd, x0 + (x - x0) * t, 540 - Math.sin(t * Math.PI) * 30), () => { busy = false; });
          const g = gs[n], gx = [560, 690, 820, 940][n]; n++;
          g.innerHTML = giac(0, 0, { nosay: true, flip: false, mood: 'wow', arms: 'up' });
          tween(900, t => tr(g, gx + t * 500, 545 - Math.sin(t * Math.PI * 3) * 10));
          K.say(['Giặc sợ quá!', 'Chạy mau!', 'Ối, lửa nóng quá!', 'Giặc chạy hết rồi!'][n - 1]);
          if (n === 4) { bGo.classList.remove('pulse-g'); bGo.classList.add('off'); K.later(done, 900); }
        };
        K.tap(bGo, go); K.tap(rd, go);
      } },
    { scene: () => A.scene({ back: '' }) + `<g id="rd" transform="translate(240 545)">${rider(.85, { noStaff: true, arms: ['down', 'out'] })}</g>`
        + [470, 570, 670].map((x, i) => `<g class="bb" data-i="${i}" data-x="${x}"><g class="bi">${A.bamboo(x, 545, 9, { seg: 26, w: 20 })}${hitRect(x - 45, 290, 90, 260)}</g></g>`).join('')
        + [790, 880, 960].map((x, i) => `<g class="gc" transform="translate(${x} 545)">${giac(0, 0, { nosay: true, s: .75 })}</g>`).join(''),
      text: 'Đánh mãi, roi sắt gãy mất! Gióng liền nhổ những bụi tre bên đường quật vào giặc.', hint: 'Bé chạm vào bụi tre để Gióng nhổ tre đánh giặc!',
      act(svg, done) {
        const gs = K.$$('.gc', svg); let n = 0;
        K.$$('.bb', svg).forEach(b => K.tap(b, () => {
          if (b.dataset.used) return; b.dataset.used = 1;
          const x = +b.dataset.x, bi = b.querySelector('.bi'), g = gs[n], gx = [790, 880, 960][n]; n++;
          K.sfx.whoosh();
          tween(800, t => bi.setAttribute('transform', `translate(${t * 160} ${-t * 120}) rotate(${t * 70} ${x} 545)`), () => { tween(300, t => bi.style.opacity = 1 - t); });
          K.later(() => { g.innerHTML = giac(0, 0, { nosay: true, s: .75, flip: false, mood: 'wow', arms: 'up' }); K.sfx.boing(); tween(900, t => tr(g, gx + t * 400, 545)); }, 500);
          K.say(['Vù! Nhổ bụi tre thứ nhất!', 'Vù! Bụi tre thứ hai!', 'Giặc tan hết rồi!'][n - 1]);
          if (n === 3) K.later(done, 1200);
        }));
      } },
    { scene: () => A.scene({ sky: 'sunset', back: A.mountain(720, 520, 520, 330, '#7fb36a', '#5f9a4d') + A.cloud(800, 120, 1.2) }) + `<g id="rd" transform="translate(140 545)">${rider(.6)}</g>`,
      text: 'Đánh tan giặc, Gióng phi ngựa lên đỉnh núi Sóc, cởi áo giáp để lại, rồi cả người lẫn ngựa từ từ bay lên trời.',
      act(svg, done) {
        const rd = svg.querySelector('#rd');
        tween(2600, t => tr(rd, 140 + t * 580, 545 - t * 330, .6), () => {
          tween(3000, t => { tr(rd, 720 + t * 120, 215 - t * 260, .6 * (1 - t * .7)); rd.style.opacity = 1 - t * .6; }, () => { burstAt(svg, 840, 60, '✨', 12); K.sfx.magic(); });
        });
        done();
      } },
    { scene: A.scene({ back: A.palace(560, 470, .9) }) + yellowBamboo([140, 240, 860, 950].map((x, i) => A.bamboo(x, 560, 9 + (i % 2), { seg: 30, w: 22 })).join(''))
        + P({ x: 420, y: 560, style: 'nau', hair: 'pigtails', top: '#ff8fc0', mood: 'happy', arms: 'point' }, 'Tre đằng ngà vàng óng đẹp quá!') + P({ x: 640, y: 560, hair: 'topknot', style: 'nau', top: '#3f7fb0', mood: 'happy' }, 'Mình nhớ ơn Thánh Gióng!'),
      text: 'Những bụi tre bị lửa ngựa sắt đốt vàng, thành tre đằng ngà. Ngày nay vẫn có đền thờ Thánh Gióng để mọi người nhớ ơn.' },
    { scene: A.scene({ back: A.mountain(820, 470, 300, 180) }) + `<g transform="translate(260 545)">${rider(.8)}</g>` + giong('war', { x: 620, y: 545, mood: 'happy', arms: 'wave', data: { say: 'Bé ăn ngoan để mau lớn, khoẻ mạnh nhé!' } }) + meGiong(800, 545, { mood: 'happy' }),
      text: 'Bài học: Gióng yêu quê hương, dũng cảm bảo vệ mọi người. Bé cũng ăn ngoan để mau lớn, khoẻ mạnh như Gióng nhé!' },
  ];

  /* ================= 3. SƠN TINH THỦY TINH ================= */
  const vuaHung = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'short', hc: '#444', style: 'robe', top: '#c0392b', trim: '#ffc63d', belt: '#ffc63d', hat: 'crown', beard: true, bc: '#555' }, o), o.line || 'Ta là vua Hùng.');
  const myNuong = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'long', style: 'aodai', top: '#ff6fa8', bottom: '#fff', hat: 'flower' }, o), o.line || 'Em là công chúa Mỵ Nương.');
  const sonTinh = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'topknot', style: 'robe', top: '#3f9a5a', trim: '#ffc63d', belt: '#2c7a4b', beard: true, bc: '#2b1d14', skin: 'mid' }, o), o.nosay ? null : 'Ta là Sơn Tinh, thần núi. Ta vẫy tay là núi mọc lên!');
  const thuyTinh = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'wild', hc: '#1f6fb0', style: 'robe', top: '#2f80db', trim: '#bfe9ff', belt: '#1f5fa0', beard: true, bc: '#1f6fb0' }, o), o.nosay ? null : 'Ta là Thủy Tinh, thần nước. Ta gọi mưa, gọi gió!');
  const giftHorse = o => A.horse(Object.assign({ c: '#f4ecdf', mane: '#e8435a' }, o));
  const mtPath = h => `M40 600 L${270} ${600 - h} Q330 ${600 - h - 26} ${390} ${600 - h} L620 600 Z`;
  const wPath = wl => `M0 ${wl} ${Array.from({ length: 21 }, () => 'q12.5 -12 25 0 t25 0').join(' ')} V600 H0 Z`;
  const rain = () => `<g class="rain" stroke="#dbe8ff" stroke-width="3" opacity=".7">${Array.from({ length: 60 }, (_, i) => { const r = rng(i + 3); const x = r() * 1060, y = r() * 600 - 60; return `<path d="M${x} ${y} l-8 24"/>`; }).join('')}</g>`;

  const sonTinhThuyTinh = () => [
    { scene: A.scene({ back: A.palace(500, 470, 1.1) }) + vuaHung(330, 550, { line: 'Con gái ta xinh đẹp, hiền dịu nhất vùng.' }) + myNuong(670, 550, { mood: 'happy' }),
      text: 'Ngày xưa, vua Hùng thứ mười tám có một nàng công chúa xinh đẹp tên là Mỵ Nương.' },
    { scene: A.scene({ back: A.mountain(200, 470, 420, 300, '#7fb36a', '#5f9a4d') + A.mountain(330, 470, 280, 200, '#8fc77a', '#6fae5a') }) + seaRect(560, 430, 440) + sonTinh(260, 545, { arms: 'up' }) + myNuong(500, 545, { s: .9, mood: 'wow' }) + thuyTinh(800, 520, { arms: 'out' }),
      text: 'Có hai chàng trai đến cầu hôn: Sơn Tinh là thần núi, Thủy Tinh là thần nước. Ai cũng tài giỏi cả.' },
    { scene: A.scene({ back: A.palace(870, 470, .7) }) + vuaHung(870, 555, { s: .85, arms: 'point', line: 'Ai mang lễ vật đến trước, sẽ cưới được Mỵ Nương!' })
        + A.elephant({ x: 170, y: 480, s: .6, tusks: 9, saddle: true, data: { say: 'Voi chín ngà! Đếm xem có mấy cái ngà nào.' } }) + txt(170, 520, 'Voi chín ngà', 26)
        + A.rooster({ x: 370, y: 470, s: 1.3, spurs: 9, data: { say: 'Gà chín cựa! Ò ó o!' } }) + txt(370, 520, 'Gà chín cựa', 26)
        + giftHorse({ x: 590, y: 480, s: .6, data: { say: 'Ngựa chín hồng mao, bờm đỏ thật đẹp!' } }) + txt(600, 520, 'Ngựa chín hồng mao', 26),
      text: 'Vua ra điều kiện: ai mang lễ vật đến trước sẽ cưới được Mỵ Nương. Lễ vật là voi chín ngà, gà chín cựa, ngựa chín hồng mao.' },
    { scene: () => A.scene({ back: '' }) + `<rect x="640" y="250" width="350" height="250" rx="30" fill="#fff" opacity=".35" stroke="#fff" stroke-width="4" stroke-dasharray="14 10"/>` + A.palace(820, 470, .85)
        + sonTinh(110, 555, { s: .85, arms: 'point', line: 'Ta đến sớm nhất!' }) + txt(500, 70, 'Lễ vật: 0/3', 38, 'cnt')
        + A.elephant({ x: 320, y: 360, s: .5, tusks: 9, saddle: true, id: 'g0' }) + A.rooster({ x: 300, y: 560, s: 1.1, spurs: 9, id: 'g1' }) + giftHorse({ x: 500, y: 570, s: .5, id: 'g2' }),
      text: 'Sáng sớm hôm sau, Sơn Tinh mang lễ vật đến trước.', hint: 'Bé kéo voi, gà, ngựa vào cung vua nhé!',
      act(svg, done) {
        const NAMES = ['Voi chín ngà', 'Gà chín cựa', 'Ngựa chín hồng mao']; let n = 0;
        [0, 1, 2].forEach(i => {
          const g = svg.querySelector('#g' + i);
          const d = K.drag(g, svg, {
            onStart: () => { K.sfx.tap(); K.say(NAMES[i]); },
            onDrop: (x, y) => {
              if (x < 640) return false;
              g.dataset.locked = 1; n++; K.sfx.good();
              const tx = 700 + (n - 1) * 100, sc = i === 1 ? .7 : .32;
              const [x0, y0] = [x, y];
              tween(500, t => g.setAttribute('transform', `translate(${x0 + (tx - x0) * t} ${y0 + (470 - y0) * t}) scale(${(i === 1 ? 1.1 : .5) + (sc - (i === 1 ? 1.1 : .5)) * t})`));
              svg.querySelector('#cnt').textContent = `Lễ vật: ${n}/3`;
              burstAt(svg, tx, 400, '⭐', 6);
              if (n === 3) { K.say('Đủ ba lễ vật rồi! Sơn Tinh cưới được Mỵ Nương!'); K.confetti(30); done(); }
              else K.say('Giỏi quá!');
              return true;
            },
          });
        });
      } },
    { scene: A.scene({ sky: 'storm', sun: false, back: A.mountain(220, 470, 440, 320, '#7fb36a', '#5f9a4d') }) + seaRect(560, 420, 440) + sonTinh(180, 540, { s: .8, mood: 'happy' }) + myNuong(290, 540, { s: .75, mood: 'happy', line: 'Em theo chàng về núi.' })
        + thuyTinh(800, 520, { mood: 'angry', arms: 'up', line: 'Ta đến muộn! Ta tức lắm! Ta sẽ dâng nước lên!' }) + rain(),
      text: 'Sơn Tinh cưới Mỵ Nương, đưa nàng về núi. Thủy Tinh đến sau, tức giận lắm, hô mưa gọi gió đuổi theo.' },
    { scene: () => A.scene({ sky: 'storm', sun: false, ground: false, clouds: false })
        + `<path id="mt" d="${mtPath(200)}" fill="#7fb36a"/><g id="stg" transform="translate(0 ${600 - 200})">${sonTinh(300, 6, { s: .55, nosay: true, arms: 'up' })}${myNuong(365, 6, { s: .45, line: 'Chàng ơi cố lên!' })}</g>`
        + `<path id="wt" d="${wPath(560)}" fill="#3d8fd0" opacity=".9"/><g id="tt" transform="translate(830 560)">${thuyTinh(0, 0, { s: .8, nosay: true, mood: 'angry', arms: 'up' })}</g>` + rain()
        + btn('bUp', 820, 70, 'Nâng núi! ⛰️', '#3fbf6f', 280) + `<rect x="40" y="0" width="580" height="600" fill="transparent" id="mtHit"/>`,
      text: 'Thủy Tinh dâng nước lên cao, cao mãi. Sơn Tinh dời từng quả đồi, nâng núi lên cao hơn!', hint: 'Bé bấm thật nhanh để nâng núi cao hơn nước nhé!',
      act(svg, done) {
        const mt = svg.querySelector('#mt'), stg = svg.querySelector('#stg'), wt = svg.querySelector('#wt'), tt = svg.querySelector('#tt'), bUp = svg.querySelector('#bUp');
        let h = 200, wl = 560, won = false, nag = 0;
        const setH = v => { h = v; mt.setAttribute('d', mtPath(h)); tr(stg, 0, 600 - h); };
        const stop = loop(svg, (dt, now) => {
          if (won) return;
          wl = Math.max(600 - h + 60, wl - 26 * dt);
          wt.setAttribute('d', wPath(wl)); tr(tt, 830, wl + Math.sin(now / 300) * 6);
          if (wl <= 600 - h + 61 && now - nag > 4500) { nag = now; K.say('Nước lên cao rồi! Nâng núi nhanh lên!'); }
        });
        const up = () => {
          if (won) return;
          K.sfx.boing(); const h0 = h, h1 = Math.min(410, h + 22);
          tween(220, t => setH(h0 + (h1 - h0) * t));
          if (h1 >= 410) {
            won = true; stop();
            K.say('Núi cao quá! Thủy Tinh mệt rồi, đành rút nước về biển!');
            const w0 = wl;
            tween(2500, t => { wl = w0 + (580 - w0) * t; wt.setAttribute('d', wPath(wl)); tr(tt, 830 + t * 300, wl); }, () => { K.confetti(30); done(); });
          }
        };
        K.tap(bUp, up); K.tap(svg.querySelector('#mtHit'), up); bUp.classList.add('pulse-g');
      } },
    { scene: A.scene({ sky: 'storm', sun: false, back: A.mountain(820, 470, 360, 240) + A.house(200, 470, .7) }) + `<rect x="0" y="480" width="1000" height="120" fill="#5aa7e0" opacity=".8"/>` + rain()
        + P({ x: 430, y: 520, hair: 'pigtails', style: 'dress', top: '#ffc63d', mood: 'wow' }, 'Ôi, mưa to quá! Nước lên rồi!') + thuyTinh(650, 520, { s: .7, mood: 'angry' }),
      text: 'Nhưng năm nào Thủy Tinh cũng nhớ chuyện cũ, lại dâng nước đánh Sơn Tinh. Ông bà mình kể chuyện này để giải thích vì sao năm nào cũng có mùa mưa lũ.' },
    { scene: A.scene({ back: A.mountain(250, 470, 440, 300) }) + sonTinh(250, 545, { mood: 'happy', arms: 'wave' }) + myNuong(380, 545, { mood: 'happy' }) + A.tree(620, 520, .7) + A.tree(760, 530, .6) + P({ x: 880, y: 550, hair: 'topknot', style: 'nau', top: '#3f7fb0', mood: 'happy', arms: 'hold' }, 'Mình trồng cây, đắp đê để chống lũ!'),
      text: 'Bài học: Người Việt mình đoàn kết, trồng cây, đắp đê để chống lũ lụt, kiên cường như Sơn Tinh vậy.' },
  ];

  /* ================= 4. SỰ TÍCH DƯA HẤU ================= */
  const anTiem = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'topknot', style: 'nau', top: '#3f7fb0', bottom: '#2f3a5a', skin: 'mid' }, o), o.line || 'Ta là Mai An Tiêm. Có làm thì mới có ăn!');
  const voAT = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'bun', style: 'aodai', top: '#5fbf8a', bottom: '#fff', trim: '#fff' }, o), o.line || 'Mình cùng cố gắng nhé!');
  const conAT = (x, y, o = {}) => P(Object.assign({ x, y, s: .62, hair: 'pigtails', style: 'dress', top: '#ffc63d', mood: 'happy' }, o), o.line || 'Con cũng giúp bố mẹ!');
  const can = `<g><path d="M-30 -60 L30 -60 L36 0 L-36 0 Z" fill="#4fa3ff" stroke="#2f80db" stroke-width="4"/><path d="M-30 -40 L-80 -76" stroke="#2f80db" stroke-width="10" stroke-linecap="round"/><ellipse cx="-84" cy="-80" rx="10" ry="6" fill="#2f80db"/><path d="M20 -60 Q50 -90 34 -30" stroke="#2f80db" stroke-width="8" fill="none"/><circle cx="0" cy="-30" r="50" fill="transparent"/></g>`;
  const sprout = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0 v-22" stroke="#4f9a36" stroke-width="5"/><path d="M0 -20 q-18 -12 -24 4 q14 4 24 -4Z M0 -20 q18 -12 24 4 q-14 4 -24 -4Z" fill="#6cc24a"/></g>`;
  const SPOTS = [[220, 520], [360, 545], [500, 520], [640, 545], [780, 520]];

  const duaHau = () => [
    { scene: A.scene({ back: A.palace(500, 470, 1.1) }) + vuaHung(320, 550, { mood: 'angry', arms: 'point', line: 'An Tiêm nói thế, ta giận lắm!' }) + anTiem(660, 550, { mood: 'sad', arms: 'hug' }),
      text: 'Ngày xưa, Mai An Tiêm là con nuôi của vua Hùng. Một lần, An Tiêm nói một câu làm vua giận.' },
    { scene: A.scene({ sky: 'sea', sea: true, seaY: 420, back: `<g transform="translate(830 430)">${island(0, 30, 200, 60)}${palm(0, 10, .7)}</g>` })
        + `<g transform="translate(400 470)">${A.boat(0, 0, 1.6)}</g>` + anTiem(330, 455, { s: .55, mood: 'sad' }) + voAT(400, 455, { s: .55 }) + conAT(460, 455, { s: .4 }),
      text: 'Vua đày cả nhà An Tiêm ra một hòn đảo hoang giữa biển.' },
    { scene: A.scene({ sky: 'sea', sea: true, seaY: 380, ground: false }) + island(500, 590, 620, 200) + hut(220, 480, 1) + palm(850, 520, 1)
        + anTiem(440, 540, { arms: 'hold', hold: A.fish({ s: .4, x: 10, y: 0 }).replace('class="bob"', ''), line: 'Có làm thì mới có ăn! Ta bắt được cá rồi!' }) + voAT(580, 545, { mood: 'happy' }) + conAT(690, 550),
      text: 'Trên đảo, An Tiêm không buồn. Ông dựng nhà, bắt cá, chăm chỉ làm việc. Ông nói: có làm thì mới có ăn.' },
    { scene: () => A.scene({ sky: 'sea', sea: true, seaY: 380, ground: false }) + island(500, 590, 620, 200) + palm(900, 520, .9)
        + anTiem(110, 550, { s: .85, mood: 'wow', arms: 'point', line: 'Chim ơi, chim mang gì đến thế?' })
        + `<g id="bd" transform="translate(240 150)">${A.bird({ s: .8, fly: true, c: '#e85d5d', wing: '#c0392b', head: '#ffe49a' })}${hitRect(-120, -140, 240, 160)}</g>` + `<g id="seeds"></g>`,
      text: 'Một hôm, có con chim lạ bay qua đảo, ngậm theo những hạt màu đen.', hint: 'Bé chạm vào con chim, rồi chạm từng hạt để gieo xuống đất nhé!',
      act(svg, done) {
        const bd = svg.querySelector('#bd'), seeds = svg.querySelector('#seeds'); let dropped = false, planted = 0;
        K.tap(bd, () => {
          if (dropped) { K.say('Chíp chíp!'); return; } dropped = true;
          K.say('Chíp chíp! Tặng bạn những hạt giống nè!'); K.sfx.tick(3);
          tween(2600, t => tr(bd, 240 + t * 640, 150 - Math.sin(t * Math.PI) * 40), null, t => t);
          SPOTS.forEach(([x, y], i) => K.later(() => {
            const sd = add(seeds, `<g class="sd"><g transform="translate(${x} 150)"><ellipse rx="9" ry="13" fill="#2b2238"/><circle r="40" fill="transparent"/></g></g>`);
            const inner = sd.firstElementChild;
            tween(700, t => inner.setAttribute('transform', `translate(${x} ${150 + (y - 150) * t * t})`), () => {
              K.sfx.pop(); sd.classList.add('pulse-g');
              K.tap(sd, () => {
                if (sd.dataset.p) return; sd.dataset.p = 1; planted++; sd.classList.remove('pulse-g');
                sd.innerHTML = sprout(x, y); K.sfx.good(); burstAt(svg, x, y - 20, '🌱', 4);
                K.say(planted < 5 ? 'Gieo hạt nào!' : 'Gieo xong cả năm hạt rồi!');
                if (planted === 5) done();
              });
            }, t => t);
          }, 300 + i * 480));
        });
      } },
    { scene: () => A.scene({ sky: 'sea', sea: true, seaY: 380, ground: false }) + island(500, 590, 620, 200) + `<g id="beds">${SPOTS.map(([x, y], i) => `<g class="bed" data-i="${i}"><g class="spr">${sprout(x, y)}</g><g class="vine" style="opacity:0"><path d="M${x - 50} ${y} q20 -20 40 0 t40 0" stroke="#4f9a36" stroke-width="5" fill="none"/>${A.watermelon(x + 6, y + 4, .75)}</g></g>`).join('')}</g>`
        + voAT(110, 560, { s: .8, line: 'Tưới nước cho cây mau lớn nhé!' }) + `<g id="can" transform="translate(880 470)">${can}</g>`,
      text: 'Hạt nảy mầm thành cây xanh. Cây cần nước để lớn.', hint: 'Bé kéo bình tưới đến từng cây nhé!',
      act(svg, done) {
        const beds = K.$$('.bed', svg); let grown = 0;
        K.drag(svg.querySelector('#can'), svg, {
          onMove: (x, y) => {
            const sx = x - 84, sy = y - 80;
            beds.forEach((b, i) => {
              const [bx, by] = SPOTS[i];
              if (b.dataset.g || Math.abs(sx - bx) > 60 || sy > by || by - sy > 170) return;
              b.dataset.g = 1; grown++; K.noise(.5, .1, 2000);
              const v = b.querySelector('.vine'), spr = b.querySelector('.spr');
              tween(900, t => { v.style.opacity = t; v.setAttribute('transform', `translate(${bx} ${by}) scale(${.2 + .8 * t}) translate(${-bx} ${-by})`); spr.style.opacity = 1 - t; }, () => K.sfx.boing());
              burstAt(svg, bx, by - 60, '💧', 5);
              K.say(grown < 5 ? 'Dưa lớn lên rồi!' : 'Dưa chín cả rồi! Quả nào cũng to!');
              if (grown === 5) K.later(done, 600);
            });
          },
          onDrop: () => false,
        });
      } },
    { scene: A.scene({ sky: 'sea', sea: true, seaY: 380, ground: false }) + island(500, 590, 620, 200) + hut(150, 480, .8)
        + anTiem(360, 550, { mood: 'happy', arms: 'out', line: 'Ruột đỏ, hạt đen, ngọt quá!' }) + voAT(720, 550, { mood: 'happy', line: 'Mát lạnh, ngon tuyệt!' }) + conAT(830, 555, { mood: 'happy', line: 'Con thích dưa hấu lắm!' })
        + `<g data-say="Ngọt mát lắm đấy!">${A.watermelon(540, 520, 1.3, true)}${A.watermelon(470, 560, .9)}</g>`,
      text: 'An Tiêm bổ một quả: vỏ xanh, ruột đỏ, hạt đen, ăn ngọt mát! Ông đặt tên là dưa hấu.' },
    { scene: () => A.scene({ sky: 'sea', sea: true, seaY: 380, ground: false }) + island(170, 590, 440, 210) + palm(80, 470, .8)
        + anTiem(380, 520, { s: .85, arms: 'point', line: 'Dưa ơi, trôi đi thật xa nhé!' })
        + [[120, 540], [210, 555], [290, 530], [190, 500]].map(([x, y], i) => `<g class="ml" data-i="${i}" data-x="${x}" data-y="${y}"><g transform="translate(${x} ${y})">${A.watermelon(0, 0, .8)}<text y="-20" text-anchor="middle" font-size="15" font-weight="900" fill="#e8f7d8">An Tiêm</text><circle cy="-24" r="45" fill="transparent"/></g></g>`).join(''),
      text: 'An Tiêm khắc tên mình lên quả dưa, rồi thả xuống biển, mong có người nhìn thấy.', hint: 'Bé chạm vào từng quả dưa để thả xuống biển!',
      act(svg, done) {
        let n = 0;
        K.$$('.ml', svg).forEach(m => K.tap(m, () => {
          if (m.dataset.go) return; m.dataset.go = 1; n++;
          const x = +m.dataset.x, y = +m.dataset.y, g = m.firstElementChild;
          K.sfx.splash();
          tween(4000, (_, t) => g.setAttribute('transform', `translate(${x + t * (900 - x + 200)} ${y + (t < .2 ? t * 5 * (450 - y) : 450 - y + Math.sin(t * 20) * 8)})`), () => m.remove(), t => t);
          K.say(['Bõm! Trôi đi nào!', 'Thêm một quả!', 'Dưa trôi xa rồi!', 'Mong có người nhìn thấy!'][n - 1]);
          if (n === 4) K.later(done, 1500);
        }));
      } },
    { scene: A.scene({ sky: 'sea', sea: true, seaY: 380, ground: false }) + island(220, 590, 460, 210) + hut(150, 480, .8) + `<g transform="translate(720 470)">${A.boat(0, 0, 1.8)}</g>`
        + P({ x: 690, y: 450, s: .6, hair: 'short', style: 'shirt', top: '#e8873c', mood: 'happy', arms: 'wave' }, 'Dưa ngon quá! Cho tôi đổi gạo lấy dưa nhé!') + anTiem(340, 540, { mood: 'happy', arms: 'wave' }) + `<g data-say="Dưa hấu đây!">${A.watermelon(440, 560, .8)}${A.watermelon(500, 570, .7)}</g>`,
      text: 'Một chiếc thuyền vớt được dưa, thấy ngon quá, liền ghé đảo đổi gạo, đổi vải. Hòn đảo hoang trở nên đông vui.' },
    { scene: A.scene({ back: A.palace(500, 470, 1) }) + vuaHung(330, 555, { mood: 'happy', arms: 'out', line: 'Ta sai rồi. Con giỏi lắm, về nhà thôi!' }) + anTiem(600, 555, { mood: 'happy' }) + voAT(720, 555, { mood: 'happy' }) + conAT(820, 560)
        + `<g data-say="Ngày Tết nhà nào cũng có dưa hấu!">${A.watermelon(160, 560, .9)}${A.watermelon(230, 575, .8, true)}</g>`,
      text: 'Vua biết chuyện, hối hận, cho đón An Tiêm về. Từ đó dưa hấu được trồng khắp nơi. Tết đến, nhà nào cũng có dưa hấu.' },
    { scene: A.scene({ sky: 'sea', sea: true, seaY: 380, ground: false }) + island(500, 590, 620, 200) + anTiem(420, 550, { mood: 'happy', arms: 'wave', line: 'Đừng nản lòng nhé!' }) + conAT(560, 555, { arms: 'wave' }) + `<g data-say="Dưa hấu!">${A.watermelon(700, 560, 1)}${A.watermelon(300, 565, .8)}</g>`,
      text: 'Bài học: Chăm chỉ và không nản lòng, dù khó khăn thế nào mình cũng vượt qua được.' },
  ];

  /* ================= 5. TẤM CÁM ================= */
  const tam = (x, y, o = {}) => {
    const f = o.fancy || {};
    const p = P(Object.assign({ x, y, hair: 'long', style: f.ao ? 'aodai' : 'nau', top: f.ao ? '#ff6fa8' : '#8a6d4a', bottom: f.ao ? '#fff' : '#5a4632', trim: '#ffc63d', belt: '#6b5a3a', hat: f.hoa ? 'flower' : undefined }, o), o.nosay ? null : (o.line || 'Em là Tấm. Em chăm chỉ làm việc nhà.'));
    const s = o.s || 1;
    return f.hai ? p + `<g transform="translate(${x} ${y}) scale(${s})"><g transform="translate(-12 -2)">${shoe()}</g><g transform="translate(12 -2)">${shoe()}</g></g>` : p;
  };
  const cam = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'pigtails', style: 'dress', top: '#ffb03d' }, o), o.line || 'Em là Cám. Hì hì!');
  const diGhe = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'bun', hc: '#444', style: 'robe', top: '#7a4fb0', trim: '#ffc63d', mood: 'angry', arms: 'hip' }, o), o.line || 'Tấm! Làm xong việc đi rồi mới được chơi!');
  const vua = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'short', style: 'robe', top: '#ffc63d', trim: '#e85d5d', belt: '#e85d5d', hat: 'crown' }, o), o.line || 'Ta là nhà vua.');
  const baCu = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'bun', hc: '#e8e8e8', style: 'nau', top: '#6b5a8a', bottom: '#3a3346', mood: 'happy' }, o), o.line || 'Thị ơi thị rụng bị bà, bà để bà ngửi chứ bà không ăn.');
  const tray = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#d9b77a" stroke="#a07a3a" stroke-width="8"/>${Array.from({ length: 6 }, (_, i) => r - 22 - i * 30).filter(v => v > 4).map(v => `<circle cx="${cx}" cy="${cy}" r="${v}" fill="none" stroke="#c9a462" stroke-width="3"/>`).join('')}`;
  const thiFruit = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="26" fill="#ffc13d" stroke="#e39a14" stroke-width="3"/><path d="M-8 -24 q8 -10 16 0 q-8 4 -16 0Z" fill="#5fae3f"/><circle cx="-8" cy="-8" r="6" fill="#fff" opacity=".6"/></g>`;

  const tamCam = () => [
    { scene: A.scene({ back: A.house(780, 470, 1.2) }) + tam(300, 550, { arms: 'hold', hold: `<path d="M0 40 L0 -40" stroke="#8a5a34" stroke-width="6"/><path d="M-16 40 L16 40 L8 70 L-8 70 Z" fill="#c9a24a"/>`, holdAt: '30 -80' })
        + diGhe(620, 545) + cam(760, 550, { arms: 'hip' }),
      text: 'Ngày xưa có cô Tấm hiền lành, chăm chỉ. Tấm sống với dì ghẻ và em Cám. Tấm phải làm hết mọi việc trong nhà.' },
    { scene: A.scene({ back: A.house(160, 470, 1) }) + tam(420, 550, { mood: 'sad', line: 'Hu hu, nhiều thóc quá, làm sao em nhặt kịp!' }) + `<g>${tray(560, 560, 56)}</g>` + but(700, 545, { line: 'Sao con khóc? Để ta gọi đàn chim sẻ xuống giúp con.' })
        + `<g data-say="Chíp chíp! Chúng tôi đến giúp đây!">${sparrow(820, 180)}${sparrow(900, 240, .28)}${sparrow(760, 260, .26)}</g>`,
      text: 'Làng mở hội. Dì ghẻ trộn thóc vào gạo, bắt Tấm nhặt xong mới được đi. Tấm ngồi khóc. Bụt hiện lên, gọi đàn chim sẻ xuống giúp Tấm.' },
    { scene: () => {
        const r = rng(4); let grains = '', husks = '';
        for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 180; grains += `<ellipse cx="${(440 + Math.cos(a) * d).toFixed(0)}" cy="${(330 + Math.sin(a) * d).toFixed(0)}" rx="7" ry="3.5" fill="#fffdf4" stroke="#e6dcc4" stroke-width="1" transform="rotate(${(r() * 180).toFixed(0)} ${(440 + Math.cos(a) * d).toFixed(0)} ${(330 + Math.sin(a) * d).toFixed(0)})"/>`; }
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + r(), d = 50 + r() * 130, x = 440 + Math.cos(a) * d, y = 330 + Math.sin(a) * d; husks += `<g class="hk" data-x="${x.toFixed(0)}" data-y="${y.toFixed(0)}"><g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g transform="rotate(${(r() * 180).toFixed(0)})"><ellipse rx="13" ry="7" fill="#c98a2a" stroke="#8a5a14" stroke-width="2"/><path d="M-10 0 h20" stroke="#8a5a14" stroke-width="1.5"/></g><circle r="30" fill="transparent"/></g></g>`; }
        return A.scene({ clouds: false, groundY: 420 }) + tray(440, 330, 230) + grains + husks
          + `<g transform="translate(850 520)"><path d="M-80 -70 L80 -70 L64 0 L-64 0 Z" fill="#b8854a" stroke="#8a5a34" stroke-width="5"/><path d="M-72 -50 h144 M-68 -30 h136" stroke="#8a5a34" stroke-width="3"/></g>` + txt(850, 400, 'Thóc: 0/12', 34, 'cnt')
          + `<g data-say="Chíp chíp! Để chúng tôi giúp!">${sparrow(800, 330, .3)}${sparrow(900, 320, .3)}</g>` + tam(90, 570, { s: .8, mood: 'wow' });
      },
      text: 'Đàn chim sẻ bay xuống: gạo ra gạo, thóc ra thóc!', hint: 'Bé chạm vào hạt thóc màu vàng nâu để chim sẻ nhặt ra nhé!',
      act(svg, done) {
        let n = 0;
        K.$$('.hk', svg).forEach(h => K.tap(h, () => {
          if (h.dataset.t) return; h.dataset.t = 1; n++;
          const x = +h.dataset.x, y = +h.dataset.y, g = h.firstElementChild;
          g.insertAdjacentHTML('beforeend', sparrow(-6, -6, .26));
          K.tone([1500, 1900, 1700], .04, 'sine', .08);
          tween(800, t => g.setAttribute('transform', `translate(${x + (850 - x) * t} ${y + (470 - y) * t - Math.sin(t * Math.PI) * 120})`), () => h.remove());
          svg.querySelector('#cnt').textContent = `Thóc: ${n}/12`;
          if (n === 12) { K.say('Xong rồi! Gạo ra gạo, thóc ra thóc! Cảm ơn chim sẻ!'); K.confetti(30); done(); }
          else if (n % 3 === 0) K.say(pick(['Chíp chíp!', 'Nhặt nữa nào!', 'Giỏi quá!']));
        }));
      } },
    { scene: () => A.scene({ back: A.house(160, 470, .8) }) + but(250, 550, { s: .9, line: 'Ta tặng con quần áo đẹp để đi hội.' }) + `<g id="tm">${tam(520, 555, { s: 1.25, nosay: true })}</g>`
        + [['ao', '👗', 'Áo mới', 115], ['hoa', '🌸', 'Khăn hoa', 285], ['hai', '👡', 'Đôi hài', 455]].map(([k, e, l, y]) => `<g class="mg" data-k="${k}"><circle cx="840" cy="${y}" r="56" fill="#fff" stroke="#ffc63d" stroke-width="6"/><text x="840" y="${y + 20}" text-anchor="middle" font-size="56" class="emo">${e}</text><text x="840" y="${y + 84}" text-anchor="middle" font-size="24" class="tt">${l}</text></g>`).join(''),
      text: 'Bụt giúp Tấm có quần áo thật đẹp để đi xem hội.', hint: 'Bé chạm vào áo, khăn và hài để Bụt làm phép cho Tấm nhé!',
      act(svg, done) {
        const f = {}; let n = 0; const tm = svg.querySelector('#tm');
        const L = { ao: 'Một chiếc áo dài hồng thật xinh!', hoa: 'Thêm bông hoa cài tóc!', hai: 'Và một đôi hài thêu thật đẹp!' };
        K.$$('.mg', svg).forEach(m => { m.classList.add('pulse-g'); K.tap(m, () => {
          if (m.dataset.u) return; m.dataset.u = 1; n++; m.classList.remove('pulse-g'); m.style.opacity = .35;
          f[m.dataset.k] = 1; tm.innerHTML = tam(520, 555, { s: 1.25, fancy: f, mood: 'happy', line: 'Em cảm ơn Bụt!' });
          K.sfx.magic(); burstAt(svg, 520, 380, '✨', 10); K.say(L[m.dataset.k]);
          if (n === 3) K.later(() => { K.say('Tấm xinh quá! Tấm đi xem hội thôi!'); done(); }, 1800);
        }); });
      } },
    { scene: A.scene({ back: A.palace(830, 430, .6) }) + `<path d="M0 520 Q250 470 500 520 T1000 510 V560 Q750 520 500 565 T0 570 Z" fill="#6cc4f0"/>`
        + tam(250, 470, { s: .85, fancy: { ao: 1, hoa: 1 }, mood: 'wow', line: 'Ôi, em đánh rơi một chiếc hài rồi!' }) + `<g transform="translate(330 540) scale(1.4)">${shoe()}</g>`
        + vua(700, 555, { arms: 'hold', hold: shoe(), holdAt: '30 -86', mood: 'wow', line: 'Chiếc hài xinh quá! Ai là chủ của nó nhỉ?' }),
      text: 'Trên đường đi hội, Tấm lội qua suối, đánh rơi một chiếc hài. Nhà vua đi ngang qua nhặt được.' },
    { scene: () => A.scene({ back: A.palace(500, 420, .6) }) + vua(170, 555, { arms: 'point', line: 'Ai đi vừa chiếc hài này, ta sẽ cưới làm vợ!' })
        + tam(620, 555, { fancy: { ao: 1, hoa: 1 }, line: 'Để em thử xem ạ.' }) + cam(830, 555, { mood: 'sad', line: 'Chân em to quá, không vừa!' })
        + `<g id="hai" transform="translate(330 520) scale(1.6)">${shoe()}<circle r="34" fill="transparent"/></g>`,
      text: 'Nhà vua nói: ai đi vừa chiếc hài này, ta sẽ cưới làm vợ. Cám thử mãi không vừa.', hint: 'Bé kéo chiếc hài đến chân cô Tấm nhé!',
      act(svg, done) {
        const hai = svg.querySelector('#hai');
        K.drag(hai, svg, {
          onStart: () => K.sfx.tap(),
          onDrop: (x, y) => {
            if (Math.abs(x - 830) < 80 && y > 420) { K.sfx.oops(); K.say('Ối, không vừa chân Cám rồi!'); return false; }
            if (Math.abs(x - 620) < 90 && y > 420) {
              hai.dataset.locked = 1; hai.setAttribute('transform', 'translate(632 553) scale(1)');
              K.sfx.good(); K.confetti(40); add(svg, hearts(620, 360));
              K.say('Vừa khít! Tấm chính là người nhà vua tìm. Tấm trở thành hoàng hậu!'); done();
              return true;
            }
            return false;
          },
        });
      } },
    { scene: () => A.scene({}) + A.tree(380, 540, 1.3, { leaf: '#4fae4a', leaf2: '#63c25a' }) + `<g data-say="Thơm quá! Đây là quả thị.">${halo(415, 316, 44)}${thiFruit(415, 316, 1.2)}</g>` + A.house(820, 470, .8),
      text: 'Về sau Tấm gặp chuyện buồn và biến mất. Nhưng Tấm hiền lành nên hoá thành một quả thị thơm lừng trên cây.' },
    { scene: () => A.scene({}) + A.tree(380, 540, 1.3, { leaf: '#4fae4a', leaf2: '#63c25a' }) + `<g id="thi" class="hit"><g transform="translate(415 316)">${halo(0, 0, 44)}${thiFruit(0, 0, 1.2)}<circle r="54" fill="transparent"/></g></g>`
        + baCu(700, 555, { arms: ['down', 'hold'] }) + `<g transform="translate(610 555)">${sack('#d9b58a')}</g>`,
      text: 'Một bà cụ đi qua, ngửi thấy thơm, bèn nói: Thị ơi thị rụng bị bà, bà để bà ngửi chứ bà không ăn.', hint: 'Bé chạm vào quả thị để thị rụng vào bị bà nhé!',
      act(svg, done) {
        const thi = svg.querySelector('#thi'), g = thi.firstElementChild; thi.classList.add('pulse-g');
        K.tap(thi, () => {
          if (thi.dataset.d) return; thi.dataset.d = 1; thi.classList.remove('pulse-g');
          K.sfx.whoosh();
          tween(1100, t => g.setAttribute('transform', `translate(${415 + (610 - 415) * t} ${316 + (500 - 316) * t * t - Math.sin(t * Math.PI) * 60}) scale(${1 - t * .3})`), () => {
            K.sfx.pop(); burstAt(svg, 610, 490, '💛', 6);
            K.say('Quả thị rơi tõm vào bị bà! Bà cụ mang thị về nhà, quý lắm.', { onend: done });
          });
        });
      } },
    { scene: A.scene({ back: A.house(200, 470, 1) }) + baCu(380, 550, { line: 'Cháu ngoan quá, bà thương cháu lắm!' }) + tam(560, 550, { fancy: { ao: 1, hoa: 1 }, mood: 'happy', line: 'Con là Tấm đây ạ!' }) + vua(760, 550, { mood: 'happy', line: 'Ta nhận ra miếng trầu têm cánh phượng của Tấm!' }) + hearts(660, 330) + thiFruit(470, 470, .6),
      text: 'Từ quả thị, cô Tấm bước ra giúp bà dọn nhà, têm trầu. Nhà vua nhận ra miếng trầu Tấm têm, đón Tấm về cung. Hai người sống hạnh phúc mãi mãi.' },
    { scene: A.scene({ back: A.palace(500, 470, .9) }) + tam(380, 555, { fancy: { ao: 1, hoa: 1, hai: 1 }, mood: 'happy', arms: 'wave', line: 'Ở hiền thì gặp lành!' }) + vua(620, 555, { mood: 'happy' }) + `<g data-say="Chíp chíp!">${sparrow(200, 200)}${sparrow(820, 230, .28)}</g>`,
      text: 'Bài học: Ở hiền thì gặp lành. Bé hãy luôn tốt bụng và chăm chỉ như cô Tấm nhé!' },
  ];

  /* ================= 6. ĂN KHẾ TRẢ VÀNG ================= */
  const em = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'topknot', style: 'nau', top: '#6b8f5a', bottom: '#4a3a2a', skin: 'mid' }, o), o.nosay ? null : (o.line || 'Tôi là người em. Tôi chăm chỉ và tốt bụng.'));
  const anh = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'short', style: 'robe', top: '#8a3a26', trim: '#ffc63d', belt: '#ffc63d', stache: true }, o), o.nosay ? null : (o.line || 'Ta là người anh. Ta muốn thật nhiều vàng!'));
  const bigBird = (x, y, o = {}) => A.bird(Object.assign({ x, y, s: 1.3, c: '#e85d3d', wing: '#b8432a', head: '#ffd84a' }, o, o.nosay ? {} : { data: { say: o.line || 'Ăn một quả, trả cục vàng, may túi ba gang, mang đi mà đựng.' } }));
  const khe = (x, y, s, n = 6, id) => A.tree(x, y, s, { fruit: '#ffd84a', kind: 'khe', n, id, leaf: '#4fae4a', leaf2: '#63c25a' });
  const goldIsland = () => A.scene({ sky: 'sea', sea: true, seaY: 380, ground: false }) + island(500, 600, 620, 210) + palm(900, 520, .8);
  const GOLD = [[480, 470], [560, 500], [640, 470], [720, 510], [800, 470], [520, 545], [610, 560], [700, 560], [790, 545], [870, 520]];
  const goldPiles = () => GOLD.map(([x, y], i) => `<g class="au" data-x="${x}" data-y="${y}"><g transform="translate(${x} ${y})">${i % 3 === 2 ? A.gem(0, -6, 1.6, pick(['#5ad1ff', '#ff6fa8', '#7be07b'])) : A.gold(0, 0, 1)}<circle cy="-14" r="38" fill="transparent"/></g></g>`).join('');
  const sackAt = (id, x, y, s) => `<g id="${id}" transform="translate(${x} ${y}) scale(${s})">${sack('#e0b878')}</g>`;
  function goldAct(svg, opts) {
    const bag = svg.querySelector('#bag'); let n = 0, s = opts.s0;
    K.$$('.au', svg).forEach(a => K.tap(a, () => {
      if (a.dataset.t) return;
      if (n >= opts.cap) { K.sfx.oops(); K.say(opts.full); return; }
      a.dataset.t = 1; n++;
      const x = +a.dataset.x, y = +a.dataset.y, g = a.firstElementChild;
      K.tone([1200, 1600], .05, 'triangle', .1);
      tween(500, t => g.setAttribute('transform', `translate(${x + (opts.bx - x) * t} ${y + (opts.by - 60 * s - y) * t - Math.sin(t * Math.PI) * 80}) scale(${1 - t * .5})`), () => {
        a.remove(); const s0 = s; s += opts.grow;
        tween(300, t => tr(bag, opts.bx, opts.by, s0 + (s - s0) * t));
        opts.each && opts.each(n);
        if (n === opts.cap) opts.onFull();
      });
    }));
  }

  const anKhe = () => [
    { scene: A.scene({ back: A.house(250, 470, 1.4) }) + anh(420, 550, { arms: 'hip', line: 'Nhà cửa, ruộng vườn, trâu bò là của ta hết!' }) + hut(720, 480, .7) + khe(890, 520, .8, 6) + em(640, 555, { mood: 'smile', line: 'Em chỉ có túp lều và cây khế thôi. Không sao, em chăm cây khế.' }),
      text: 'Ngày xưa có hai anh em. Khi chia nhà, người anh tham lam lấy hết nhà cửa, ruộng vườn. Người em chỉ được một túp lều và một cây khế.' },
    { scene: () => A.scene({}) + hut(150, 480, .7) + khe(420, 540, 1.25, 6, 'kt') + bigBird(660, 545, { flip: true, nosay: true }) + em(860, 555, { mood: 'sad', line: 'Chim ơi, nhà tôi chỉ có cây khế này thôi.' }),
      text: 'Cây khế ra quả ngọt lịm. Một hôm, có con chim lạ, thật to, bay đến ăn khế.', hint: 'Bé chạm vào quả khế để chim ăn nhé!',
      act(svg, done) {
        const kt = svg.querySelector('#kt'); let n = 0;
        const bx = (660 - 76 * 1.3 - 420) / 1.25, by = (545 - 76 * 1.3 - 540) / 1.25;
        K.$$('.fruit', kt).forEach(f => {
          f.insertAdjacentHTML('beforeend', '<circle r="30" fill="transparent"/>');
          K.tap(f, () => {
            if (f.dataset.e || n >= 3) return; f.dataset.e = 1;
            const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(f.getAttribute('transform')), fx = +m[1], fy = +m[2];
            tween(600, t => f.setAttribute('transform', `translate(${fx + (bx - fx) * t} ${fy + (by - fy) * t})`), () => {
              f.remove(); K.sfx.pop(); K.tone([180, 140], .06, 'square', .06); n++;
              if (n < 3) K.say(n === 1 ? 'Chim ăn một quả khế!' : 'Chim ăn thêm quả nữa!');
              else { K.say('Chim nói: Ăn một quả, trả cục vàng, may túi ba gang, mang đi mà đựng.', { onend: done }); }
            });
          });
        });
      } },
    { scene: () => A.scene({ sky: 'sea', sea: true, seaY: 430, clouds: true }) + `<g id="fl" transform="translate(-200 280)">${em(-6, -54, { s: .5, nosay: true, mood: 'happy', arms: 'up' })}${A.bird({ s: 1.3, fly: true, c: '#e85d3d', wing: '#b8432a', head: '#ffd84a' })}</g>`,
      text: 'Người em may một cái túi nhỏ, ba gang tay. Chim chở em bay qua biển rộng, đến một hòn đảo đầy vàng bạc.',
      act(svg, done) { const fl = svg.querySelector('#fl'); loop(svg, (dt, now) => tr(fl, -200 + ((now / 6) % 1400), 260 + Math.sin(now / 400) * 20)); done(); } },
    { scene: () => goldIsland() + em(240, 560, { mood: 'happy', line: 'Mình chỉ lấy vừa đủ thôi.' }) + sackAt('bag', 360, 565, .7) + goldPiles(),
      text: 'Đảo có bao nhiêu là vàng bạc, châu báu. Người em chỉ lấy vừa đủ một túi nhỏ.', hint: 'Bé chạm vào vàng để bỏ vào túi nhỏ nhé!',
      act(svg, done) {
        goldAct(svg, { bx: 360, by: 565, s0: .7, grow: .08, cap: 4, full: 'Túi đầy rồi! Em không lấy thêm đâu.', each: n => K.say(['Một cục vàng!', 'Hai!', 'Ba!', 'Đủ rồi! Em không tham đâu.'][n - 1]), onFull: () => K.later(done, 900) });
      } },
    { scene: A.scene({}) + hut(160, 480, .7) + em(380, 555, { mood: 'happy', arms: 'out', line: 'Bà con ơi, tôi chia gạo cho mọi người nhé!' }) + A.bowl(470, 560, .8)
        + P({ x: 560, y: 555, s: .85, hair: 'bun', hc: '#ccc', style: 'nau', top: '#6b5a8a', mood: 'happy' }, 'Cảm ơn cháu, cháu tốt bụng quá!') + P({ x: 650, y: 560, s: .6, hair: 'pigtails', style: 'dress', top: '#ff8fc0', mood: 'happy' }, 'Cảm ơn chú!')
        + anh(860, 550, { mood: 'wow', line: 'Hả? Em giàu thế à? Đổi cây khế cho anh!' }),
      text: 'Người em trở nên giàu có, giúp đỡ bà con nghèo. Người anh biết chuyện, liền đòi đổi hết nhà cửa lấy cây khế.' },
    { scene: A.scene({}) + khe(260, 540, 1.1, 5) + bigBird(520, 545, { flip: true, line: 'Ăn một quả, trả cục vàng, may túi ba gang, mang đi mà đựng.' }) + anh(760, 555, { mood: 'happy', arms: 'out', line: 'Ta may túi mười hai gang, đựng thật nhiều vàng!' }) + `<g transform="translate(880 560) scale(1.8)">${sack('#e0b878')}</g>`,
      text: 'Chim lại đến ăn khế. Người anh may hẳn một cái túi to mười hai gang, rồi theo chim ra đảo.' },
    { scene: () => goldIsland() + anh(200, 560, { mood: 'happy', arms: 'out', line: 'Nữa! Nữa! Lấy hết!' }) + sackAt('bag', 420, 565, 1.2) + goldPiles() + bigBird(120, 380, { s: .7, line: 'Lấy ít thôi, kẻo nặng!' }),
      text: 'Đến đảo, người anh vơ vàng thật nhiều, nhét đầy túi.', hint: 'Bé chạm vào vàng xem túi của người anh to thế nào!',
      act(svg, done) {
        goldAct(svg, { bx: 420, by: 565, s0: 1.2, grow: .22, cap: 8, full: 'Túi to quá rồi!', each: n => K.say(['Nữa!', 'Thêm nữa!', 'Lấy hết!', 'Chưa đủ!', 'Nữa nào!', 'Nặng quá rồi!', 'Vẫn muốn thêm!', 'Chim nói: nặng quá, về thôi!'][n - 1]), onFull: () => K.later(done, 1200) });
      } },
    { scene: () => A.scene({ sky: 'sea', sea: true, seaY: 430 }) + `<g id="splash" style="opacity:0"><g fill="#fff">${[-40, -20, 0, 20, 40].map((dx, i) => `<circle cx="${520 + dx}" cy="${440 - (i % 2) * 20}" r="${12 + (i % 3) * 4}"/>`).join('')}</g></g>`
        + `<g id="boat" transform="translate(1200 470)">${A.boat(0, 0, 1.2)}${P({ x: -20, y: -6, s: .5, hair: 'short', style: 'shirt', top: '#e8873c', mood: 'happy', arms: 'wave' })}</g>`
        + `<g id="fl" transform="translate(-200 230)"><g id="bdr">${A.bird({ s: 1.3, fly: true, c: '#e85d3d', wing: '#b8432a', head: '#ffd84a' })}</g><g id="ah">${anh(-6, -54, { s: .5, nosay: true, mood: 'wow', arms: 'up' })}<path d="M10 -40 L30 30" stroke="#8a5a34" stroke-width="4"/><g transform="translate(30 150) scale(1.7)">${sack('#e0b878')}</g></g></g>`,
      text: 'Túi vàng nặng quá, chim mỏi cánh, nghiêng người. Người anh rơi tõm xuống biển cùng túi vàng! May có thuyền chài vớt lên, nhưng vàng thì chìm mất hết.',
      act(svg, done) {
        const fl = svg.querySelector('#fl'), ah = svg.querySelector('#ah'), bt = svg.querySelector('#boat'), sp = svg.querySelector('#splash');
        tween(2600, t => tr(fl, -200 + t * 720, 230 + Math.sin(t * 12) * 12, 1, t * 14), () => {
          K.sfx.whoosh();
          tween(900, t => ah.setAttribute('transform', `translate(${t * 20} ${t * 230}) rotate(${t * 40})`), () => {
            K.sfx.splash(); sp.style.opacity = 1; ah.style.opacity = 0;
            tween(2000, t => tr(fl, 520 + t * 700, 230 - t * 120));
            tween(1800, t => tr(bt, 1200 - t * 640, 470), () => { sp.style.opacity = 0; K.say('Người anh ướt sũng, hiểu ra rằng tham lam thì chẳng được gì.'); done(); });
          }, t => t * t);
        }, t => t);
      } },
    { scene: A.scene({}) + khe(820, 540, 1, 6) + em(380, 555, { mood: 'happy', arms: 'wave', line: 'Biết đủ là vui rồi!' }) + anh(560, 555, { mood: 'sad', line: 'Anh xin lỗi em. Anh không tham nữa.' }) + bigBird(160, 545, { s: .9, line: 'Tốt bụng thì được đền đáp!' }),
      text: 'Bài học: Không được tham lam. Sống tốt bụng và biết đủ thì sẽ hạnh phúc.' },
  ];

  /* ================= 7. CON RỒNG CHÁU TIÊN ================= */
  const lacLong = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'topknot', style: 'robe', top: '#1f9fb1', trim: '#ffc63d', belt: '#ffc63d', beard: true, bc: '#2b1d14', skin: 'mid' }, o), o.line || 'Ta là Lạc Long Quân, con của thần Rồng dưới biển.');
  const auCo = (x, y, o = {}) => P(Object.assign({ x, y, hair: 'long', style: 'aodai', top: '#fff0f6', bottom: '#ffd6e8', trim: '#ff8fc0', hat: 'flower' }, o), o.line || 'Ta là Âu Cơ, nàng tiên trên núi cao.');
  const NESTS = [[220, 320], [365, 320], [510, 320], [655, 320], [800, 320], [220, 500], [365, 500], [510, 500], [655, 500], [800, 500]];
  const flowers = (n, y0 = 480, seed = 2) => { const r = rng(seed); return Array.from({ length: n }, () => A.flower(r() * 1000, y0 + r() * 100, pick(['#ff8fc0', '#ffc63d', '#9a7bff', '#fff']))).join(''); };

  const rongTien = () => [
    { scene: A.scene({ sky: 'sea', sea: true, seaY: 360 }) + A.dragon({ x: 560, y: 520, s: 1.1, data: { say: 'Gừm! Ta là Rồng, ta giúp dân diệt yêu quái!' } }) + `<g>${island(150, 600, 260, 120)}</g>` + lacLong(150, 545, { arms: 'out' }),
      text: 'Ngày xửa ngày xưa, Lạc Long Quân là con thần Rồng, sống dưới biển. Chàng rất khoẻ, giúp dân diệt yêu quái, dạy dân trồng lúa.' },
    { scene: A.scene({ back: A.mountain(250, 470, 500, 330, '#7fb36a', '#5f9a4d', true) + A.mountain(720, 470, 440, 260, '#8fc77a', '#6fae5a') }) + flowers(14) + auCo(500, 555, { arms: 'wave', mood: 'happy' }) + sparkles(500, 380, 120, 7)
        + `<g data-say="Chíp chíp! Chào nàng tiên!">${sparrow(780, 200)}${sparrow(850, 250, .26)}</g>`,
      text: 'Ở vùng núi cao, có nàng Âu Cơ, một nàng tiên xinh đẹp, rất yêu hoa cỏ.' },
    { scene: A.scene({ sky: 'sunset', back: A.mountain(180, 470, 380, 260) }) + seaRect(700, 440, 300) + lacLong(420, 555, { mood: 'happy', line: 'Gặp nàng, ta vui lắm!' }) + auCo(580, 555, { mood: 'happy', line: 'Thiếp cũng vậy!' }) + hearts(500, 330),
      text: 'Lạc Long Quân và Âu Cơ gặp nhau, thương yêu nhau và nên vợ nên chồng.' },
    { scene: () => A.scene({ sky: 'dawn', clouds: false, groundY: 420 }) + txt(500, 70, '', 40, 'cnt')
        + `<g id="sac" class="pulse-g"><g transform="translate(500 330)"><ellipse cx="0" cy="0" rx="150" ry="115" fill="#ffd6e8" stroke="#ff8fc0" stroke-width="8"/><ellipse cx="-50" cy="-40" rx="36" ry="22" fill="#fff" opacity=".7"/>${Array.from({ length: 14 }, (_, i) => `<ellipse cx="${-90 + (i % 7) * 30}" cy="${-10 + Math.floor(i / 7) * 46}" rx="13" ry="17" fill="#fff5d6" opacity=".8"/>`).join('')}</g></g><g id="nests"></g>`
        + auCo(70, 590, { s: .75, mood: 'wow', line: 'Một bọc trăm trứng!' }) + lacLong(935, 590, { s: .75, mood: 'wow', line: 'Kỳ lạ quá!' }),
      text: 'Ít lâu sau, Âu Cơ sinh ra một cái bọc, trong bọc có một trăm quả trứng!', hint: 'Bé chạm vào cái bọc, rồi chạm vào từng ổ trứng cho trứng nở nhé!',
      act(svg, done) {
        const sac = svg.querySelector('#sac'), nests = svg.querySelector('#nests'), cnt = svg.querySelector('#cnt'); let opened = false, n = 0;
        K.tap(sac, () => {
          if (opened) return; opened = true; sac.classList.remove('pulse-g'); K.sfx.magic();
          tween(500, t => { sac.style.opacity = 1 - t; }, () => sac.remove());
          K.say('Bọc mở ra, có một trăm quả trứng! Chạm vào để trứng nở nào!');
          NESTS.forEach(([x, y], i) => {
            const g = add(nests, `<g class="ns" data-i="${i}"><g transform="translate(${x} ${y})"><ellipse cx="0" cy="6" rx="66" ry="16" fill="#b8854a"/>${PYR.map(([dx, dy]) => `<ellipse cx="${dx}" cy="${dy - 10}" rx="11" ry="14" fill="#fff5d6" stroke="#e6d39a" stroke-width="2"/>`).join('')}<rect x="-70" y="-100" width="140" height="120" fill="transparent"/></g></g>`);
            g.classList.add('fadein');
            K.tap(g, () => {
              if (g.dataset.h) return; g.dataset.h = 1; n++;
              g.firstElementChild.innerHTML = `<ellipse cx="0" cy="6" rx="66" ry="16" fill="#b8854a"/>` + PYR.map(([dx, dy], k) => mini(dx, dy + 4, i * 10 + k, .85)).join('');
              K.sfx.tick(n + 4); burstAt(svg, x, y - 40, '🐣', 5);
              cnt.textContent = n * 10 + ' người con';
              if (n < 10) K.say(NUM10[n] + ' người con!');
              else { K.say('Một trăm người con khoẻ mạnh, xinh đẹp!'); K.confetti(50); done(); }
            });
          });
        });
      } },
    { scene: () => A.scene({ back: A.mountain(150, 470, 340, 330, '#7fb36a', '#5f9a4d', true) }) + seaRect(780, 420, 220) + auCo(60, 560, { s: .8, arms: 'wave', line: 'Các con theo mẹ lên núi nhé!' }) + lacLong(920, 420, { s: .75, arms: 'wave', line: 'Các con theo cha xuống biển nhé!' })
        + txt(500, 70, '⛰️ Lên núi: 0    🌊 Xuống biển: 0', 34, 'cnt')
        + Array.from({ length: 10 }, (_, i) => { const x = 330 + (i % 5) * 85, y = 360 + Math.floor(i / 5) * 160; return `<g class="kg" data-i="${i}" data-x="${x}" data-y="${y}"><g transform="translate(${x} ${y})">${PYR.map(([dx, dy], k) => mini(dx * .9, dy * .9, i * 10 + k, .8)).join('')}<rect x="-44" y="-110" width="88" height="120" fill="transparent"/></g></g>`; }).join(''),
      text: 'Lạc Long Quân phải trở về biển. Năm mươi người con theo cha xuống biển, năm mươi người con theo mẹ lên núi.', hint: 'Bé chạm vào từng nhóm để các con đi theo cha mẹ nhé!',
      act(svg, done) {
        const UP = [[150, 250], [220, 300], [110, 320], [190, 370], [260, 420]], DN = [[810, 510], [900, 520], [800, 590], [890, 595], [960, 560]];
        let up = 0, dn = 0; const cnt = svg.querySelector('#cnt');
        K.$$('.kg', svg).forEach(g => K.tap(g, () => {
          if (g.dataset.m) return; g.dataset.m = 1;
          const toUp = up <= dn && up < 5 || dn >= 5;
          const [tx, ty] = toUp ? UP[up++] : DN[dn++];
          const x = +g.dataset.x, y = +g.dataset.y, inner = g.firstElementChild;
          K.sfx.whoosh();
          tween(800, t => inner.setAttribute('transform', `translate(${x + (tx - x) * t} ${y + (ty - y) * t - Math.sin(t * Math.PI) * 50}) scale(${1 - t * .25})`));
          cnt.textContent = `⛰️ Lên núi: ${up * 10}    🌊 Xuống biển: ${dn * 10}`;
          K.say(toUp ? `Lên núi với mẹ! ${NUM10[up]} người.` : `Xuống biển với cha! ${NUM10[dn]} người.`);
          if (up + dn === 10) K.later(() => { K.say('Năm mươi lên núi, năm mươi xuống biển. Ai cũng thương nhau!'); done(); }, 1200);
        }));
      } },
    { scene: A.scene({ back: A.palace(500, 470, 1.1) }) + vuaHung(500, 560, { mood: 'happy', arms: 'out', beard: false, line: 'Ta là vua Hùng đầu tiên. Nước ta tên là Văn Lang.' })
        + [[150, 560], [220, 575], [290, 560], [710, 560], [780, 575], [850, 560], [360, 585], [640, 585]].map(([x, y], i) => mini(x, y, i, 1.4)).join(''),
      text: 'Người con cả lên làm vua, gọi là vua Hùng, đặt tên nước là Văn Lang.' },
    { scene: A.scene({ back: A.mountain(200, 470, 360, 260) }) + seaRect(760, 440, 240) + auCo(380, 555, { mood: 'happy', line: 'Các con thương nhau nhé!' }) + lacLong(620, 555, { mood: 'happy', line: 'Người Việt Nam là con Rồng cháu Tiên!' })
        + Array.from({ length: 10 }, (_, i) => mini(160 + i * 75, 590, i, 1.1)).join('') + hearts(500, 320),
      text: 'Bài học: Người Việt Nam mình cùng sinh ra từ một bọc trứng, nên gọi nhau là đồng bào, là anh em một nhà. Phải thương yêu nhau nhé!' },
  ];

  /* ---------------- đăng ký ---------------- */
  const crop = (inner, vb = '150 60 700 560') => ({ thumb: inner, thumbVb: vb });
  const TALES = [
    { id: 'tretramdot', title: 'Cây tre trăm đốt', emoji: '🎋', end: 'Bé nghe xong truyện Cây tre trăm đốt rồi!', pages: treTramDot,
      ...crop(A.scene({ gc: '#7cc35a', gc2: '#5fae45' }) + `<g>${pieces(stackPos(60, 560, 545, 6.5))}</g>` + bambooLeaves(560, 155) + khoai(400, 560, { s: 1.1, mood: 'happy', arms: 'up' })) },
    { id: 'thanhgiong', title: 'Thánh Gióng', emoji: '🐎', end: 'Bé nghe xong truyện Thánh Gióng rồi!', pages: thanhGiong,
      ...crop(A.scene({ sky: 'sunset' }) + `<g transform="translate(470 520)">${rider(1.1)}</g>`) },
    { id: 'sontinh', title: 'Sơn Tinh Thủy Tinh', emoji: '⛰️', end: 'Bé nghe xong truyện Sơn Tinh Thủy Tinh rồi!', pages: sonTinhThuyTinh,
      ...crop(A.scene({ sky: 'storm', sun: false, back: A.mountain(330, 470, 420, 330) }) + seaRect(560, 430, 440) + sonTinh(330, 545, { s: 1.1, arms: 'up' }) + thuyTinh(690, 545, { s: 1.1, arms: 'up', mood: 'angry' })) },
    { id: 'duahau', title: 'Sự tích dưa hấu', emoji: '🍉', end: 'Bé nghe xong Sự tích dưa hấu rồi!', pages: duaHau,
      ...crop(A.scene({ sky: 'sea', sea: true, seaY: 380, ground: false }) + island(500, 600, 620, 200) + palm(780, 540, .9) + anTiem(380, 560, { s: 1.1, mood: 'happy' }) + A.watermelon(560, 560, 1.3, true) + A.watermelon(520, 590, 1)) },
    { id: 'tamcam', title: 'Tấm Cám', emoji: '👡', end: 'Bé nghe xong truyện Tấm Cám rồi!', pages: tamCam,
      ...crop(A.scene({}) + A.tree(330, 520, 1.1) + thiFruit(360, 330, 1.3) + tam(560, 560, { s: 1.2, fancy: { ao: 1, hoa: 1, hai: 1 }, mood: 'happy' })) },
    { id: 'ankhe', title: 'Ăn khế trả vàng', emoji: '⭐', end: 'Bé nghe xong truyện Ăn khế trả vàng rồi!', pages: anKhe,
      ...crop(A.scene({}) + khe(330, 540, 1.2, 7) + bigBird(600, 545, { flip: true, s: 1.4 }) + A.gold(720, 560, 1.4)) },
    { id: 'rongtien', title: 'Con Rồng cháu Tiên', emoji: '🐉', end: 'Bé nghe xong truyện Con Rồng cháu Tiên rồi!', pages: rongTien,
      ...crop(A.scene({ sky: 'sea' }) + A.dragon({ x: 480, y: 440, s: 1.1 }) + Array.from({ length: 6 }, (_, i) => mini(300 + i * 80, 590, i, 1.6)).join('')) },
  ];

  K.module({
    id: 'tales', title: 'Cổ Tích Việt Nam', emoji: '🎋', col: 'mint',
    desc: 'Cây tre trăm đốt, Thánh Gióng, Tấm Cám…',
    intro: 'Cổ tích Việt Nam! Bé muốn nghe truyện nào?',
    cover: `<svg width="300" height="200" viewBox="120 90 760 506" preserveAspectRatio="xMidYMid slice">${A.scene({ gc: '#8fd16a' })}${pieces(stackPos(70, 300, 545, 5.6))}${bambooLeaves(300, 150)}${khoai(420, 560, { mood: 'happy', arms: 'wave' })}${A.dragon({ x: 640, y: 300, s: .7 })}${A.watermelon(720, 570, 1.1, true)}</svg>`,
    items: TALES.map(t => ({
      id: t.id, title: t.title, emoji: t.emoji, thumb: t.thumb, thumbVb: t.thumbVb,
      run: stage => { K.story(stage, { pages: t.pages(), onEnd: () => K.win(t.end) }); },
    })),
  });
})();
