'use strict';
/* Bé Khám Phá — Cổ tích thế giới: 7 truyện cổ tích nổi tiếng (Aesop, Andersen, truyện dân gian Anh/Âu).
   Hình vẽ tự vẽ theo phong cách ART của app (không bắt chước hãng phim nào). Kể nhẹ nhàng: không ai bị ăn, không ai chết.
   Trò chơi trong truyện = hành động của chính câu chuyện (đi, thổi, gieo hạt, gặm dây…). */
(() => {
  const K = KP, A = ART;

  document.head.insertAdjacentHTML('beforeend', `<style>
    .story svg .wt { font-family: ui-rounded, "SF Pro Rounded", system-ui, sans-serif; font-weight: 900; paint-order: stroke; stroke: #fff; stroke-width: 8px; stroke-linejoin: round; fill: #3a2d5f; }
    .story svg .wtb { cursor: pointer; transition: opacity .3s; }
    .story svg .wt-off { opacity: 0; pointer-events: none; }
    .story svg .wt-fade { transition: opacity .8s; }
    .story svg .wt-steam { animation: wtSteam 1.6s ease-in-out infinite; }
    @keyframes wtSteam { 0% { transform: translateY(6px); opacity: 0; } 50% { opacity: .9; } 100% { transform: translateY(-22px); opacity: 0; } }
    .story svg .wt-fall { animation: wtFall 4s linear infinite; }
    @keyframes wtFall { from { transform: translate(0, -80px) rotate(0deg); } to { transform: translate(-40px, 640px) rotate(300deg); } }
    .story svg .wt-z { animation: wtZ 2.2s ease-in-out infinite; }
    @keyframes wtZ { 0% { transform: translate(0, 0); opacity: 0; } 30% { opacity: 1; } 100% { transform: translate(20px, -40px); opacity: 0; } }
    .story svg .wt-wind { animation: wtWind .5s ease-out forwards; }
    @keyframes wtWind { from { transform: translateX(-20px); opacity: 1; } to { transform: translateX(90px); opacity: 0; } }
    .story svg .wt-shake { animation: wtShake .4s; transform-box: fill-box; transform-origin: bottom center; }
    @keyframes wtShake { 25% { transform: rotate(-3deg); } 75% { transform: rotate(3deg); } }
    .story svg .wt-swim { animation: wtSwim 5s ease-in-out infinite alternate; }
    @keyframes wtSwim { to { transform: translateX(-60px); } }
  </style>`);

  /* ---------------- tiện ích ---------------- */
  const add = (parent, html) => { parent.insertAdjacentHTML('beforeend', html); return parent.lastElementChild; };
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  function tween(ms, fn, done, e = ease) {
    const t0 = performance.now(); let stop = false;
    const f = now => { if (stop) return; const t = Math.min(1, (now - t0) / ms); fn(e(t), t); if (t < 1) requestAnimationFrame(f); else if (done) done(); };
    f(t0);
    K.onLeave(() => { stop = true; });
    return () => { stop = true; };
  }
  const at = (n, x, y, s = 1, flip) => n.setAttribute('transform', `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`);
  const pos = n => { const m = /translate\(\s*([-\d.]+)[ ,]+([-\d.]+)\)\s*scale\(\s*([-\d.]+)/.exec(n.getAttribute('transform') || ''); return m ? { x: +m[1], y: +m[2], s: Math.abs(+m[3]), flip: +m[3] < 0 } : { x: 0, y: 0, s: 1, flip: false }; };
  const moveTo = (n, x, y, ms = 600, done) => { const p = pos(n); return tween(ms, t => at(n, p.x + (x - p.x) * t, p.y + (y - p.y) * t - Math.sin(t * Math.PI) * 10, p.s, p.flip), done); };
  const txt = (x, y, s, size = 36, id = '', fill = '#3a2d5f') => `<text ${id ? `id="${id}"` : ''} x="${x}" y="${y}" text-anchor="middle" font-size="${size}" class="wt" style="fill:${fill}">${s}</text>`;
  const btn = (id, x, y, label, c = '#4fa3ff', w = 300, off) => `<g id="${id}" class="wtb${off ? ' wt-off' : ''}"><rect x="${x - w / 2}" y="${y - 38}" width="${w}" height="76" rx="38" fill="${c}" stroke="#fff" stroke-width="5"/><text x="${x}" y="${y + 12}" text-anchor="middle" font-size="32" font-weight="900" fill="#fff" style="pointer-events:none">${label}</text></g>`;
  const hit = (x, y, w, h, cls = '', extra = '') => `<rect class="${cls}" ${extra} x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>`;
  const zzz = (x, y) => `<g style="pointer-events:none"><text x="${x}" y="${y}" font-size="30" class="wt wt-z">z</text><text x="${x + 22}" y="${y - 22}" font-size="38" class="wt wt-z" style="animation-delay:.7s">Z</text></g>`;
  function burstAt(svg, x, y, emoji = '✨', n = 6) {
    const m = svg.getScreenCTM(); if (!m) return;
    const p = svg.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(m);
    K.burst(q.x, q.y, emoji, n);
  }
  /** nhóm con vật: chân ở gốc toạ độ, có data-say (chạm để nghe), lớp .bob để nhún nhẹ */
  const an = (o, inner) => `<g${o.id ? ` id="${o.id}"` : ''}${o.cls ? ` class="${o.cls}"` : ''}${o.say ? ` data-say="${K.esc(o.say)}"` : ''} transform="translate(${o.x || 0} ${o.y || 0}) scale(${(o.flip ? -1 : 1) * (o.s || 1)} ${o.s || 1})"><g class="${o.still ? '' : 'bob'}">${inner}</g></g>`;
  const P = (o, line) => { line = line || o.say; return A.person(Object.assign({}, o, line ? { data: { say: line } } : {})); };
  const forestBack = (seed = 0) => [80, 230, 760, 900].map((x, i) => A.tree(x, 430 + (i % 2) * 10, 0.8 + ((i + seed) % 3) * 0.12, { leaf: '#4fae55', leaf2: '#62c068' })).join('');

  /* ---------------- con vật ---------------- */
  function hare(o = {}) { // thỏ trắng, nhìn sang phải; o.sleep = nằm ngủ
    const c = '#f1edf6', e = '#d9d0e6';
    if (o.sleep) return an(o, `<ellipse cx="0" cy="0" rx="70" ry="8" fill="#0002"/><ellipse cx="-10" cy="-26" rx="58" ry="26" fill="${c}"/><circle cx="-66" cy="-30" r="12" fill="#fff"/>
      <g transform="translate(46 -30)"><ellipse cx="-30" cy="-6" rx="34" ry="9" fill="${c}" transform="rotate(-8)"/><ellipse cx="-30" cy="-6" rx="24" ry="4" fill="#ffc2d6" transform="rotate(-8)"/><ellipse cx="-24" cy="6" rx="34" ry="9" fill="${e}" transform="rotate(6)"/>
      <circle r="26" fill="${c}"/><path d="M2 -4 q6 5 12 0" stroke="#2b2238" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="24" cy="4" rx="5" ry="4" fill="#ff8fb0"/><circle cx="8" cy="10" r="6" fill="#ffb3c8" opacity=".6"/></g>` + zzz(80, -70));
    return an(o, `<ellipse cx="0" cy="0" rx="50" ry="7" fill="#0002"/><ellipse cx="-24" cy="-10" rx="20" ry="9" fill="${e}"/><ellipse cx="24" cy="-10" rx="16" ry="8" fill="${e}"/>
      <ellipse cx="-4" cy="-42" rx="42" ry="32" fill="${c}"/><circle cx="-46" cy="-50" r="12" fill="#fff"/>
      <g transform="translate(34 -82)"><ellipse cx="-12" cy="-44" rx="10" ry="34" fill="${c}" transform="rotate(-12 -12 -44)"/><ellipse cx="-12" cy="-44" rx="5" ry="24" fill="#ffc2d6" transform="rotate(-12 -12 -44)"/><ellipse cx="10" cy="-46" rx="10" ry="34" fill="${c}" transform="rotate(10 10 -46)"/><ellipse cx="10" cy="-46" rx="5" ry="24" fill="#ffc2d6" transform="rotate(10 10 -46)"/>
      <circle r="30" fill="${c}"/><ellipse cx="8" cy="-4" rx="4.5" ry="6" fill="#2b2238"/><circle cx="9.5" cy="-6" r="1.6" fill="#fff"/><ellipse cx="28" cy="4" rx="5" ry="4" fill="#ff8fb0"/>
      ${o.laugh ? '<path d="M14 10 q8 10 16 0 Z" fill="#c84a4a"/>' : '<path d="M26 9 q-4 7 -11 5" stroke="#8a3b3b" stroke-width="2.5" fill="none"/>'}<circle cx="10" cy="12" r="6" fill="#ffb3c8" opacity=".6"/></g>`);
  }
  const tortoise = (o = {}) => A.turtle(Object.assign({ c: '#7bbf5a' }, o, o.say ? { data: { say: o.say } } : {}));
  function pig(o = {}) { // heo con đứng, mặt nhìn thẳng; o.k = màu khăn
    const c = '#ffc0d3', d = '#ff98b8', k = o.k || '#ff7a6b';
    const mouth = o.scared ? '<ellipse cx="0" cy="-78" rx="6" ry="7" fill="#a83b3b"/>' : '<path d="M-9 -80 q9 7 18 0" stroke="#8a3b3b" stroke-width="3" fill="none" stroke-linecap="round"/>';
    return an(o, `<ellipse cx="0" cy="0" rx="40" ry="6" fill="#0002"/><rect x="-26" y="-32" width="15" height="32" rx="7" fill="${d}"/><rect x="11" y="-32" width="15" height="32" rx="7" fill="${d}"/>
      <ellipse cx="0" cy="-50" rx="36" ry="32" fill="${c}"/><path d="M34 -56 q16 -4 12 -16 q-8 2 -2 10" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M-30 -126 l-8 -28 l26 14 Z M30 -126 l8 -28 l-26 14 Z" fill="${d}"/><circle cx="0" cy="-102" r="34" fill="${c}"/>
      <ellipse cx="-13" cy="-110" rx="4.5" ry="6" fill="#2b2238"/><ellipse cx="13" cy="-110" rx="4.5" ry="6" fill="#2b2238"/><circle cx="-11.5" cy="-112" r="1.6" fill="#fff"/><circle cx="14.5" cy="-112" r="1.6" fill="#fff"/>
      <ellipse cx="0" cy="-94" rx="14" ry="10" fill="${d}"/><circle cx="-5" cy="-94" r="3" fill="#c25a7a"/><circle cx="5" cy="-94" r="3" fill="#c25a7a"/>${mouth}
      <path d="M-28 -72 q28 12 56 0 l-4 12 q-24 8 -48 0 Z" fill="${k}"/>${o.hat ? `<path d="M-22 -130 h44 l-6 -22 h-32 Z" fill="${k}"/>` : ''}`);
  }
  function wolf(o = {}) { // chó sói hoạt hình, nhìn sang phải; o.huff = phồng má thổi; o.tired; o.wet
    const c = '#8d93a3', d = '#6b7180', l = '#e3e5ec';
    const cheek = o.huff ? `<circle cx="44" cy="-112" r="22" fill="${c}"/><circle cx="44" cy="-112" r="12" fill="#ffb3b3" opacity=".6"/>` : '';
    const eye = o.tired ? '<path d="M28 -136 q7 6 14 0" stroke="#2b2238" stroke-width="3.5" fill="none" stroke-linecap="round"/>' : '<ellipse cx="34" cy="-136" rx="5" ry="6.5" fill="#2b2238"/><circle cx="36" cy="-138" r="1.8" fill="#fff"/>';
    const mouth = o.huff ? '<circle cx="96" cy="-114" r="6" fill="#5a3b3b"/>' : o.tired ? '<path d="M70 -108 q10 6 20 -2" stroke="#2b2238" stroke-width="3" fill="none"/><path d="M80 -104 v10" stroke="#ff8fb0" stroke-width="7" stroke-linecap="round"/>' : '<path d="M66 -110 q14 8 26 -4" stroke="#2b2238" stroke-width="3" fill="none" stroke-linecap="round"/>';
    const drops = o.wet ? `<g fill="#6cc4ee">${[[-40, -150], [10, -180], [60, -170], [-70, -100], [100, -150]].map(([x, y]) => `<path d="M${x} ${y} q-6 10 0 14 q6 -4 0 -14 Z"/>`).join('')}</g>` : '';
    return an(o, `<ellipse cx="0" cy="0" rx="70" ry="8" fill="#0002"/>
      <path d="M-58 -66 Q-120 -80 -112 -132 Q-90 -100 -60 -92 Z" fill="${d}"/><path d="M-108 -126 q6 -6 4 -14" stroke="${l}" stroke-width="8" stroke-linecap="round"/>
      <rect x="-48" y="-50" width="16" height="50" rx="7" fill="${d}"/><rect x="-20" y="-50" width="16" height="50" rx="7" fill="${c}"/><rect x="18" y="-50" width="16" height="50" rx="7" fill="${d}"/><rect x="40" y="-50" width="16" height="50" rx="7" fill="${c}"/>
      <ellipse cx="0" cy="-74" rx="62" ry="36" fill="${c}"/><ellipse cx="8" cy="-62" rx="40" ry="18" fill="${l}"/>
      <path d="M8 -150 l-4 -36 l26 24 Z M44 -156 l10 -34 l14 32 Z" fill="${d}"/><path d="M12 -152 l-2 -22 l14 14 Z" fill="#ffc2d6"/>
      <circle cx="36" cy="-128" r="36" fill="${c}"/>${cheek}<path d="M52 -134 Q96 -132 100 -116 Q96 -100 58 -100 Z" fill="${l}"/><ellipse cx="100" cy="-122" rx="9" ry="7" fill="#2b2238"/>
      ${eye}<path d="M22 -148 l18 4" stroke="#2b2238" stroke-width="3" stroke-linecap="round"/>${mouth}${o.cap ? '<path d="M6 -158 Q36 -190 70 -152 Q40 -164 6 -158 Z" fill="#fff"/><circle cx="72" cy="-150" r="7" fill="#fff"/>' : ''}${drops}`);
  }
  function bear(o = {}) { // gấu đứng thẳng; o.acc: 'hat' (gấu bố) | 'bow' (gấu mẹ) | 'baby'
    const c = o.c || '#a8703f', l = '#e3b98a';
    const acc = o.acc === 'hat' ? '<rect x="-28" y="-206" width="56" height="34" rx="5" fill="#3a3346"/><rect x="-40" y="-176" width="80" height="8" rx="4" fill="#3a3346"/>' : o.acc === 'bow' ? '<path d="M18 -196 l22 -12 v24 Z M18 -196 l-6 -14 l-6 14 l6 14 Z" fill="#ff6fa8"/><circle cx="18" cy="-196" r="5" fill="#ff9ac2"/><path d="M-30 -90 h60 v40 q-30 14 -60 0 Z" fill="#fff" opacity=".9"/>' : o.acc === 'baby' ? '<path d="M-22 -104 q22 14 44 0 l-6 10 q-16 8 -32 0 Z" fill="#4fa3ff"/>' : '';
    const mouth = o.sad ? '<path d="M-7 -122 q7 -6 14 0" stroke="#3a2422" stroke-width="3" fill="none" stroke-linecap="round"/>' : o.wow ? '<ellipse cx="0" cy="-122" rx="5" ry="6" fill="#3a2422"/>' : '<path d="M-8 -124 q8 7 16 0" stroke="#3a2422" stroke-width="3" fill="none" stroke-linecap="round"/>';
    return an(o, `<ellipse cx="0" cy="0" rx="46" ry="7" fill="#0002"/><ellipse cx="-18" cy="-14" rx="16" ry="14" fill="${c}"/><ellipse cx="18" cy="-14" rx="16" ry="14" fill="${c}"/>
      <ellipse cx="0" cy="-62" rx="42" ry="50" fill="${c}"/><ellipse cx="0" cy="-54" rx="26" ry="32" fill="${l}"/>
      <path d="M-38 -86 q-22 18 -14 44" stroke="${c}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M38 -86 q22 18 14 44" stroke="${c}" stroke-width="18" fill="none" stroke-linecap="round"/>
      <circle cx="-30" cy="-172" r="14" fill="${c}"/><circle cx="30" cy="-172" r="14" fill="${c}"/><circle cx="-30" cy="-172" r="7" fill="${l}"/><circle cx="30" cy="-172" r="7" fill="${l}"/>
      <circle cx="0" cy="-140" r="40" fill="${c}"/><ellipse cx="0" cy="-128" rx="18" ry="14" fill="${l}"/><ellipse cx="0" cy="-134" rx="7" ry="5" fill="#3a2422"/>${mouth}
      <ellipse cx="-14" cy="-150" rx="4.5" ry="6" fill="#2b2238"/><ellipse cx="14" cy="-150" rx="4.5" ry="6" fill="#2b2238"/><circle cx="-12.5" cy="-152" r="1.6" fill="#fff"/><circle cx="15.5" cy="-152" r="1.6" fill="#fff"/>${acc}`);
  }
  function duck(o = {}) { // vịt con vàng (o.grey = vịt con xám to), vịt mẹ trắng (o.mom)
    const c = o.mom ? '#fbfbff' : o.grey ? '#9aa0ac' : '#ffd84a', w = o.mom ? '#e3e3ee' : o.grey ? '#80868f' : '#f3c23a';
    const eye = o.sad ? '<path d="M18 -62 q5 -4 10 0" stroke="#2b2238" stroke-width="3" fill="none"/>' : '<circle cx="23" cy="-62" r="4" fill="#2b2238"/><circle cx="24.5" cy="-63.5" r="1.4" fill="#fff"/>';
    return an(o, `<ellipse cx="0" cy="0" rx="34" ry="5" fill="#0002"/><path d="M-6 -10 v10 M8 -10 v10" stroke="#ff9a3d" stroke-width="5" stroke-linecap="round"/>
      <path d="M-34 -30 l-14 -12 l4 18 Z" fill="${w}"/><ellipse cx="0" cy="-26" rx="34" ry="22" fill="${c}"/><path d="M-14 -30 q14 -14 28 0 q-14 10 -28 0 Z" fill="${w}"/>
      <circle cx="18" cy="-58" r="20" fill="${c}"/>${eye}<path d="M34 -58 q16 2 18 6 q-8 6 -18 2 Z" fill="#ff9a3d"/>${o.grey ? '<path d="M12 -78 l4 -10 l4 9" stroke="#80868f" stroke-width="3" fill="none"/>' : ''}`);
  }
  function swan(o = {}) { // thiên nga trắng đang bơi (gốc = mặt nước)
    return an(o, `<path d="M-60 -10 Q-70 -50 -30 -46 Q10 -60 50 -30 Q60 -6 30 0 L-50 0 Q-62 -2 -60 -10 Z" fill="#fff" stroke="#e3e3ee" stroke-width="2"/><path d="M-36 -34 q20 -18 46 -4 q-20 10 -46 4 Z" fill="#eef0f8"/>
      <path d="M34 -30 Q40 -70 26 -96 Q16 -116 32 -122 Q50 -126 52 -110" stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M50 -116 l18 6 l-16 8 Z" fill="#ff9a3d"/><path d="M46 -118 l6 6 l-4 6" fill="#2b2238"/><circle cx="40" cy="-116" r="3" fill="#2b2238"/>`);
  }
  function lion(o = {}) { // sư tử ngồi, mặt nhìn thẳng; o.sleep, o.roar
    const c = '#f2c25a', m = '#d9822b';
    const mane = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return `<circle cx="${Math.cos(a) * 52}" cy="${-150 + Math.sin(a) * 52}" r="24" fill="${m}"/>`; }).join('');
    const eyes = o.sleep ? '<path d="M-24 -156 q8 6 16 0 M8 -156 q8 6 16 0" stroke="#2b2238" stroke-width="3.5" fill="none" stroke-linecap="round"/>' : '<ellipse cx="-16" cy="-158" rx="5" ry="6.5" fill="#2b2238"/><ellipse cx="16" cy="-158" rx="5" ry="6.5" fill="#2b2238"/><circle cx="-14.5" cy="-160" r="1.8" fill="#fff"/><circle cx="17.5" cy="-160" r="1.8" fill="#fff"/>';
    const mouth = o.roar ? '<ellipse cx="0" cy="-122" rx="14" ry="12" fill="#8a2b2b"/>' : o.happy ? '<path d="M-12 -128 q12 14 24 0 Z" fill="#c84a4a"/>' : '<path d="M-10 -126 q10 8 20 0" stroke="#5a3a1a" stroke-width="3" fill="none" stroke-linecap="round"/>';
    return an(o, `<ellipse cx="0" cy="0" rx="80" ry="9" fill="#0002"/><path d="M50 -20 q60 0 56 -50" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="106" cy="-74" r="10" fill="${m}"/>
      <ellipse cx="0" cy="-50" rx="60" ry="52" fill="${c}"/><ellipse cx="-30" cy="-8" rx="22" ry="12" fill="${c}"/><ellipse cx="30" cy="-8" rx="22" ry="12" fill="${c}"/>
      ${mane}<circle cx="0" cy="-150" r="46" fill="${c}"/><circle cx="-34" cy="-186" r="11" fill="${c}"/><circle cx="34" cy="-186" r="11" fill="${c}"/>
      ${eyes}<ellipse cx="0" cy="-138" rx="9" ry="6" fill="#7a4a2a"/><ellipse cx="0" cy="-126" rx="18" ry="10" fill="#f7dc9a" opacity=".6"/>${mouth}${o.sleep ? zzz(50, -200) : ''}`);
  }
  function mouse(o = {}) { // chuột nhắt xám, nhìn sang phải
    return an(o, `<ellipse cx="0" cy="0" rx="30" ry="4" fill="#0002"/><path d="M-26 -12 Q-60 -10 -64 -34" stroke="#c9a0b0" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="-16" rx="28" ry="16" fill="#a3a9b8"/><circle cx="18" cy="-38" r="9" fill="#a3a9b8"/><circle cx="18" cy="-38" r="5" fill="#ffc2d6"/>
      <path d="M14 -24 Q36 -30 40 -20 Q36 -10 16 -12 Z" fill="#a3a9b8"/><circle cx="40" cy="-20" r="4" fill="#ff8fb0"/><circle cx="26" cy="-24" r="3" fill="#2b2238"/>
      <path d="M38 -18 l14 -4 M38 -18 l14 4" stroke="#7a7f8c" stroke-width="1.5"/>`);
  }
  const hen = (o = {}) => A.rooster(Object.assign({ c: '#d9944a' }, o, o.say ? { data: { say: o.say } } : {}));
  const goldEgg = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-14" rx="11" ry="14" fill="#ffd84a" stroke="#e3a514" stroke-width="2.5"/><ellipse cx="-4" cy="-20" rx="3" ry="5" fill="#fff8c0"/></g>`;

  /* ---------------- người ---------------- */
  const redHood = (x, y, o = {}, line) => { const s = o.s || 1;
    return `<g transform="translate(${x} ${y}) scale(${s})" style="pointer-events:none"><path d="M-54 -146 Q-58 -210 0 -212 Q58 -210 54 -146 L64 -56 Q0 -40 -64 -56 Z" fill="#d9363e"/></g>`
      + P(Object.assign({ x, y, hair: 'short', hc: '#6a3b20', style: 'dress', top: '#d9363e', mood: 'smile' }, o), line)
      + `<g transform="translate(${x} ${y}) scale(${s})" style="pointer-events:none"><path d="M-44 -168 Q0 -214 44 -168 Q30 -196 0 -198 Q-30 -196 -44 -168 Z" fill="#c22a32"/></g>`; };
  const basket = `<path d="M-20 -6 h40 l-6 22 h-28 Z" fill="#c9a26a" stroke="#8a6a3a" stroke-width="2"/><path d="M-16 -6 q16 -24 32 0" stroke="#8a6a3a" stroke-width="3" fill="none"/>`;
  const axe = `<path d="M0 34 L0 -40" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/><path d="M0 -40 l22 -8 l0 26 l-22 -4 Z" fill="#9aa3b0"/>`;
  const grandma = (x, y, o = {}, line) => P(Object.assign({ x, y, hair: 'bun', hc: '#e0e0e0', style: 'dress', top: '#9a7bff', glasses: true, mood: 'happy' }, o), line);
  const woodcutter = (x, y, o = {}, line) => P(Object.assign({ x, y, hair: 'short', hc: '#5a3a20', beard: true, bc: '#5a3a20', style: 'shirt', top: '#c0392b', bottom: '#3b4a7a', arms: 'hold', hold: axe, holdAt: '34 -70' }, o), line);
  const jack = (x, y, o = {}, line) => P(Object.assign({ x, y, hair: 'side', hc: '#8a5a2a', style: 'shirt', top: '#3fae5a', bottom: '#6b4a2a' }, o), line);
  const jackMum = (x, y, o = {}, line) => P(Object.assign({ x, y, hair: 'bun', hc: '#6a3b20', style: 'dress', top: '#c98a5a' }, o), line);
  const goldi = (x, y, o = {}, line) => P(Object.assign({ x, y, hair: 'long', hc: '#ffd34d', style: 'dress', top: '#4fa3ff', mood: 'smile' }, o), line);
  const giant = (x, y, o = {}, line) => P(Object.assign({ x, y, s: 1.7, hair: 'curly', hc: '#7a4a2a', beard: true, bc: '#7a4a2a', style: 'robe', top: '#5a6aa0', belt: '#c9a54a', mood: 'sleep' }, o), line);

  /* ---------------- nhà cửa ---------------- */
  function strawHouse(x, y, id = 'hStraw') {
    let s = `<g id="${id}">`;
    for (let i = 0; i < 12; i++) s += `<path class="pc" d="M${x - 78 + i * 14} ${y} l${(i % 3) - 1} -100" stroke="${i % 2 ? '#e8c14a' : '#f2d36a'}" stroke-width="15" stroke-linecap="round"/>`;
    for (let i = 0; i < 9; i++) s += `<path class="pc" d="M${x - 96 + i * 4} ${y - 96 - i * 9} L${x + 96 - i * 4} ${y - 96 - i * 9}" stroke="${i % 2 ? '#d9a93a' : '#e8c14a'}" stroke-width="12" stroke-linecap="round"/>`;
    return s + `<rect class="pc" x="${x - 16}" y="${y - 50}" width="32" height="50" rx="14" fill="#a8742a"/></g>`;
  }
  function stickHouse(x, y, id = 'hStick') {
    let s = `<g id="${id}">`;
    for (let i = 0; i < 7; i++) s += `<rect class="pc" x="${x - 84}" y="${y - 16 - i * 15}" width="168" height="12" rx="6" fill="${i % 2 ? '#9a6a3e' : '#b07c4a'}"/>`;
    for (let i = 0; i < 7; i++) s += `<path class="pc" d="M${x - 100 + i * 2} ${y - 112 - i * 9} L${x + 100 - i * 2} ${y - 112 - i * 9 - (i % 2 ? 4 : -4)}" stroke="#8a5a2e" stroke-width="9" stroke-linecap="round"/>`;
    return s + `<rect class="pc" x="${x - 16}" y="${y - 52}" width="32" height="52" rx="6" fill="#5a3a20"/></g>`;
  }
  function brickHouse(x, y, id = 'hBrick') {
    let s = `<g id="${id}"><rect x="${x + 40}" y="${y - 210}" width="30" height="60" fill="#a33a2a"/><path d="M${x - 108} ${y - 120} L${x} ${y - 196} L${x + 108} ${y - 120} Z" fill="#7a3a3a"/>`;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) s += `<rect x="${x - 90 + c * 30 + (r % 2 ? 15 : 0)}" y="${y - 20 - r * 20}" width="${r % 2 && c === 5 ? 15 : 28}" height="18" rx="2" fill="${(r + c) % 3 ? '#d9583b' : '#c84a32'}"/>`;
    return s + `<rect x="${x - 18}" y="${y - 58}" width="36" height="58" rx="6" fill="#5a3a20"/><circle cx="${x + 10}" cy="${y - 28}" r="3" fill="#ffc63d"/><rect x="${x + 36}" y="${y - 96}" width="34" height="30" fill="#bfe6ff" stroke="#fff" stroke-width="4"/></g>`;
  }
  const cottage = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-110" y="-120" width="220" height="120" fill="#c98a5a"/><path d="M-130 -116 L0 -210 L130 -116 Z" fill="#7a5a3a"/>${[-100, -60, -20, 20, 60].map(dx => `<path d="M${dx} -120 v120" stroke="#a8703f" stroke-width="3"/>`).join('')}<rect x="-24" y="-70" width="48" height="70" rx="20" fill="#5a3a20"/><rect x="40" y="-90" width="40" height="34" fill="#fff4b0" stroke="#5a3a20" stroke-width="4"/><path d="M60 -90 v34" stroke="#5a3a20" stroke-width="3"/></g>`;
  const castle = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-200" width="300" height="200" fill="#b8bfd0"/>${[-150, -90, -30, 30, 90].map(dx => `<rect x="${dx}" y="-222" width="30" height="24" fill="#b8bfd0"/>`).join('')}<rect x="-190" y="-280" width="70" height="280" fill="#a3abbe"/><rect x="120" y="-280" width="70" height="280" fill="#a3abbe"/><path d="M-200 -280 L-155 -340 L-110 -280 Z M110 -280 L155 -340 L200 -280 Z" fill="#8a7bd0"/><rect x="-40" y="-110" width="80" height="110" rx="40" fill="#6b5a4a"/><rect x="-170" y="-220" width="30" height="40" rx="15" fill="#4a5070"/><rect x="140" y="-220" width="30" height="40" rx="15" fill="#4a5070"/></g>`;
  const cloudFloor = (y = 480) => `<path d="M0 ${y} q60 -40 120 0 q60 -50 130 -4 q70 -44 140 0 q60 -40 130 0 q70 -46 140 0 q60 -40 120 0 q60 -36 120 0 q60 -40 140 0 V600 H0 Z" fill="#fff"/><path d="M0 ${y + 50} q80 -24 160 0 q80 -26 170 0 q90 -24 180 0 q80 -26 170 0 q90 -24 170 0 q80 -24 170 0 V600 H0 Z" fill="#eef4ff"/>`;
  const flag = (x, y) => `<g><path d="M${x} ${y} V${y - 140}" stroke="#6b4a2a" stroke-width="6"/><path d="M${x} ${y - 140} h70 l-14 22 l14 22 h-70 Z" fill="#ff7a6b"/><text x="${x + 30}" y="${y - 112}" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">🏁</text></g>`;
  const pond = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#5fb8e8"/><ellipse cx="${cx}" cy="${cy - 4}" rx="${rx - 20}" ry="${ry - 12}" fill="#7fcaf0"/><path d="M${cx - rx * .5} ${cy} q20 -8 40 0 M${cx + rx * .1} ${cy + ry * .4} q20 -8 40 0" stroke="#bfe9ff" stroke-width="4" fill="none"/>`;
  const reeds = (x, y) => `<g stroke="#5f9a3d" stroke-width="5" stroke-linecap="round">${[0, 14, 28, 42].map((d, i) => `<path d="M${x + d} ${y} q${4 - i * 3} -60 ${-6 + i * 4} -${90 + (i % 2) * 24}"/>`).join('')}</g><g fill="#8a5a2a">${[0, 28].map(d => `<rect x="${x + d - 5}" y="${y - 110}" width="10" height="26" rx="5"/>`).join('')}</g>`;
  const bowlArt = (x, y, s, steam, cold) => `<g transform="translate(${x} ${y}) scale(${s})">${steam ? `<g stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"><path class="wt-steam" d="M-14 -40 q-8 -12 0 -24 q8 -12 0 -24"/><path class="wt-steam" style="animation-delay:.5s" d="M12 -40 q-8 -12 0 -24 q8 -12 0 -24"/></g>` : ''}${cold ? `<g fill="#bfe6ff">${[-20, 0, 20].map(dx => `<path d="M${dx} -46 l4 6 l-4 6 l-4 -6 Z"/>`).join('')}</g>` : ''}<ellipse cx="0" cy="-26" rx="44" ry="12" fill="#f7e6b4"/><path d="M-48 -28 Q-44 8 0 10 Q44 8 48 -28 Z" fill="#4fa3ff"/><path d="M-36 -10 h72" stroke="#fff" stroke-width="3" opacity=".6"/></g>`;
  const chairArt = (x, y, s, broken) => `<g transform="translate(${x} ${y}) scale(${s})">${broken
    ? '<path d="M-40 -4 L-62 -2 M40 -4 L64 0" stroke="#8a5a2a" stroke-width="10" stroke-linecap="round"/><rect x="-44" y="-20" width="88" height="14" rx="6" fill="#b07c4a" transform="rotate(8)"/><rect x="-40" y="-90" width="12" height="60" rx="5" fill="#8a5a2a" transform="rotate(-30 -34 -30)"/>'
    : '<rect x="-40" y="-90" width="12" height="90" rx="5" fill="#8a5a2a"/><rect x="28" y="-40" width="12" height="40" rx="5" fill="#8a5a2a"/><rect x="-40" y="-40" width="12" height="40" rx="5" fill="#8a5a2a"/><rect x="-46" y="-50" width="92" height="14" rx="6" fill="#b07c4a"/><rect x="-40" y="-100" width="12" height="20" rx="5" fill="#b07c4a"/>'}</g>`;
  const bedArt = (x, y, s, c = '#ff8fc0') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-90" y="-80" width="16" height="80" rx="6" fill="#8a5a2a"/><rect x="74" y="-50" width="16" height="50" rx="6" fill="#8a5a2a"/><rect x="-80" y="-46" width="160" height="26" rx="8" fill="#fff"/><rect x="-30" y="-50" width="110" height="30" rx="10" fill="${c}"/><ellipse cx="-54" cy="-54" rx="22" ry="12" fill="#fff"/></g>`;

  /* ================= 1. RÙA VÀ THỎ ================= */
  const tortoiseHare = () => [
    { scene: A.scene({ back: forestBack() }) + hare({ x: 380, y: 520, s: 1.1, laugh: true, say: L('Ta là Thỏ, ta chạy nhanh nhất khu rừng! Ha ha!', 'I am Hare, the fastest runner in the forest! Ha ha!') }) + tortoise({ x: 640, y: 525, s: 1.1, say: L('Tôi là Rùa. Tôi đi chậm, nhưng tôi không bỏ cuộc.', 'I am Tortoise. I am slow, but I never give up.') }),
      text: L('Chuyện này đến từ Hy Lạp, do ông Aesop kể. Ngày xưa, có một chú Thỏ chạy rất nhanh, và rất hay khoe.', 'This story comes from Greece, told by a man called Aesop. Long ago, there was a Hare who could run very fast, and he loved to show off.') },
    { scene: A.scene({ back: forestBack(1) }) + hare({ x: 330, y: 520, s: 1.1, laugh: true, say: L('Rùa ơi, chân bạn chậm như ốc sên! Ha ha!', 'Tortoise, you are as slow as a snail! Ha ha!') }) + tortoise({ x: 640, y: 525, s: 1.1, say: L('Vậy mình thi chạy đi! Xem ai về đích trước.', 'Then let us have a race! Let us see who wins.') }),
      text: L('Thỏ chê Rùa đi chậm. Rùa bình tĩnh nói: "Vậy mình thi chạy nhé!"', 'Hare laughed at Tortoise for being slow. Tortoise calmly said: "Then let us have a race!"') },
    { scene: () => A.scene({ back: A.tree(560, 440, 1) }) + flag(900, 500) + `<path d="M60 520 H880" stroke="#fff" stroke-width="5" stroke-dasharray="14 12" opacity=".8"/>`
        + `<g id="hareSleep">${hare({ sleep: true, x: 560, y: 470, s: .9, still: true })}${hit(480, 380, 170, 100, '')}</g>`
        + `<g id="tort">${tortoise({ x: 90, y: 535, s: .8 })}</g>` + txt(500, 70, L('Rùa: 0 bước', 'Tortoise: 0 steps'), 34, 'steps'),
      text: L('Thỏ chạy vụt đi thật xa. Thấy Rùa còn ở xa lắm, Thỏ nằm dưới gốc cây ngủ một giấc.', 'Hare zoomed far ahead. Seeing Tortoise so far behind, he lay down under a tree for a nap.'),
      hint: L('Bé chạm vào Rùa để Rùa đi từng bước nhé!', 'Tap Tortoise to help him walk, step by step!'),
      act(svg, done) {
        const t = svg.querySelector('#tort').firstElementChild, h = svg.querySelector('#hareSleep');
        let x = 90, n = 0, busy = false;
        K.tap(t, () => {
          if (busy || x >= 840) return; busy = true;
          const x0 = x; x = Math.min(840, x + 75); n++;
          K.sfx.tick(n); svg.querySelector('#steps').textContent = L(`Rùa: ${n} bước`, `Tortoise: ${n} steps`);
          tween(500, k => at(t, x0 + (x - x0) * k, 535 - Math.sin(k * Math.PI) * 6, .8), () => {
            busy = false;
            if (x >= 840) { K.sfx.win(); burstAt(svg, 880, 420, '🏁', 8); K.say(L('Rùa về đích rồi! Từng bước, từng bước một!', 'Tortoise reached the finish! Step by step by step!')); done(); }
            else if (n % 3 === 0) K.say(K.pick([L('Chậm mà chắc!', 'Slow and steady!'), L('Một bước nữa nào!', 'One more step!'), L('Rùa không dừng lại.', 'Tortoise keeps going.')]));
          });
        });
        K.tap(h, () => { K.wiggle(h); K.sfx.pop(); K.say(L('Khò khò… Còn sớm mà, ta ngủ thêm chút nữa…', 'Zzz… It is still early. I will sleep a little longer…')); });
      } },
    { scene: A.scene({ back: A.tree(300, 440, .9) }) + flag(820, 500) + tortoise({ x: 760, y: 535, s: 1, say: L('Tôi về đích rồi! Cảm ơn các bạn!', 'I made it! Thank you, friends!') })
        + hare({ x: 360, y: 520, s: 1, say: L('Ôi! Mình ngủ quên mất rồi!', 'Oh no! I overslept!') }) + A.bird({ x: 600, y: 200, s: .4, fly: true, c: '#4fa3ff', wing: '#2f80db' }) + A.flower(650, 560) + A.flower(900, 560, '#ffc63d'),
      text: L('Thỏ thức dậy, chạy thật nhanh, nhưng Rùa đã về đích trước rồi! Các bạn trong rừng vỗ tay hoan hô Rùa.', 'Hare woke up and ran as fast as he could, but Tortoise had already crossed the finish line! All the forest animals cheered for Tortoise.') },
    { scene: A.scene({}) + tortoise({ x: 360, y: 525, s: 1.1, say: L('Chậm mà chắc!', 'Slow and steady!') }) + hare({ x: 640, y: 520, s: 1.1, say: L('Mình sẽ không khoe nữa. Mình xin lỗi Rùa.', 'I will not show off anymore. Sorry, Tortoise.') }) + txt(500, 120, L('⭐ Bài học', '⭐ The lesson'), 44),
      text: L('Bài học: Chậm mà chắc. Cố gắng từng chút một, không bỏ cuộc, sẽ đến đích.', 'The lesson: Slow and steady wins the race. Keep trying, little by little, and never give up.') },
  ];

  /* ================= 2. BA CHÚ HEO CON ================= */
  const PIGK = ['#ffc63d', '#3fcf9e', '#4fa3ff'];
  const MATS = [{ m: 'straw', vi: 'rơm', en: 'straw' }, { m: 'stick', vi: 'cành cây', en: 'sticks' }, { m: 'brick', vi: 'gạch', en: 'bricks' }];
  const matPile = m => m === 'straw' ? `<g>${Array.from({ length: 9 }, (_, i) => `<path d="M${-40 + i * 10} 0 l${i % 3 - 1} -50" stroke="#e8c14a" stroke-width="9" stroke-linecap="round"/>`).join('')}</g>`
    : m === 'stick' ? `<g>${Array.from({ length: 5 }, (_, i) => `<rect x="-48" y="${-12 - i * 11}" width="96" height="9" rx="4" fill="${i % 2 ? '#9a6a3e' : '#b07c4a'}" transform="rotate(${i % 2 ? 4 : -4})"/>`).join('')}</g>`
    : `<g>${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${-46 + c * 31 + (r % 2 ? 8 : 0)}" y="${-20 - r * 20}" width="28" height="17" rx="2" fill="#d9583b"/>`).join('')).join('')}</g>`;
  const matIcon = m => `<g transform="scale(.55)">${matPile(m)}</g>`;
  const threePigs = () => [
    { scene: A.scene({ back: A.house(800, 470, 1) }) + pig({ x: 300, y: 540, k: PIGK[0], say: L('Em là heo anh cả. Em thích chơi hơn làm!', 'I am the oldest pig. I like playing more than working!') }) + pig({ x: 440, y: 545, k: PIGK[1], say: L('Em là heo anh hai. Em làm nhanh cho xong!', 'I am the middle pig. I like to finish quickly!') }) + pig({ x: 580, y: 548, k: PIGK[2], say: L('Em là heo út. Em làm cẩn thận!', 'I am the youngest pig. I work carefully!') })
        + P({ x: 720, y: 540, hair: 'bun', hc: '#ff98b8', skin: '#ffc0d3', style: 'dress', top: '#ff8fc0', mood: 'happy', arms: 'wave' }, L('Các con lớn rồi, hãy tự xây nhà cho mình nhé!', 'You are all grown up now. Build your own houses!')),
      text: L('Chuyện này đến từ nước Anh. Ngày xưa có ba chú heo con. Heo mẹ bảo: các con lớn rồi, hãy tự xây nhà nhé.', 'This story comes from England. Once upon a time, there were three little pigs. Mother Pig said: you are grown up now, go and build your own houses.') },
    { scene: () => {
        const X = [200, 500, 800], piles = [2, 0, 1];
        let s = A.scene({ groundY: 440, clouds: false, sun: false });
        X.forEach((x, i) => { s += `<g id="slot${i}"><rect x="${x - 105}" y="${270}" width="210" height="170" rx="16" fill="#ffffff55" stroke="#fff" stroke-width="5" stroke-dasharray="14 10"/><g transform="translate(${x} 330)">${matIcon(MATS[i].m)}</g></g>`
          + pig({ x: x + 70, y: 560, s: .62, k: PIGK[i], say: L(`Em muốn xây nhà bằng ${MATS[i].vi}!`, `I want to build my house with ${MATS[i].en}!`) }); });
        piles.forEach((mi, k) => { s += `<g class="pile" data-m="${mi}" transform="translate(${X[k]} 160)"><rect x="-70" y="-90" width="140" height="110" rx="20" fill="#fff" opacity=".85"/>${matPile(MATS[mi].m)}</g>`; });
        return s;
      },
      text: L('Heo anh cả xây nhà bằng rơm. Heo anh hai xây bằng cành cây. Heo út xây bằng gạch.', 'The oldest pig built a house of straw. The middle pig used sticks. The youngest pig used bricks.'),
      hint: L('Bé kéo vật liệu vào đúng chỗ của từng chú heo nhé! Nhìn hình nhỏ trong khung.', 'Drag each material to the right pig\'s spot! Look at the little picture in the frame.'),
      act(svg, done) {
        const X = [200, 500, 800]; let built = 0;
        K.$$('.pile', svg).forEach(node => K.drag(node, svg, {
          onDrop: (x, y, p) => {
            const mi = +node.dataset.m, si = X.findIndex(sx => Math.abs(p.x - sx) < 115 && p.y > 230 && p.y < 470);
            if (si < 0) return false;
            if (si !== mi) { K.sfx.oops(); K.say(L(`Chú heo này muốn xây bằng ${MATS[si].vi} cơ.`, `This pig wants to build with ${MATS[si].en}.`)); return false; }
            node.remove(); K.sfx.good();
            const slot = svg.querySelector('#slot' + si); slot.innerHTML = '';
            add(slot, [strawHouse, stickHouse, brickHouse][si](X[si], 440, 'b' + si));
            built++;
            K.say([L('Nhà rơm xong rồi, nhanh ghê!', 'The straw house is done. So quick!'), L('Nhà cành cây xong rồi!', 'The stick house is done!'), L('Nhà gạch xong rồi! Xếp từng viên một, cẩn thận quá!', 'The brick house is done! Brick by brick, so carefully!')][si]);
            if (built === 3) done();
            return true;
          },
        }));
      } },
    { scene: A.scene({ groundY: 440 }) + strawHouse(620, 470) + pig({ x: 800, y: 560, s: .8, k: PIGK[0], scared: true, say: L('Không! Không đời nào! Không cho vào đâu!', 'No! Not by the hair on my chinny chin chin!') })
        + wolf({ x: 300, y: 540, s: 1, say: L('Heo con ơi, cho ta vào nhà nào!', 'Little pig, little pig, let me come in!') }),
      text: L('Một hôm, chó sói đến gõ cửa: "Heo con ơi, cho ta vào!" Heo anh cả sợ quá: "Không cho vào đâu!"', 'One day, a wolf knocked at the door: "Little pig, let me come in!" The oldest pig was scared: "No, you cannot come in!"') },
    { scene: () => A.scene({ groundY: 440, clouds: false }) + strawHouse(280, 470, 'h0') + stickHouse(560, 470, 'h1') + brickHouse(840, 470, 'h2')
        + pig({ id: 'pg0', x: 360, y: 560, s: .55, k: PIGK[0] }) + pig({ id: 'pg1', x: 640, y: 560, s: .55, k: PIGK[1] }) + pig({ id: 'pg2', x: 920, y: 560, s: .55, k: PIGK[2] })
        + `<g id="wolfBox">${wolf({ id: 'wf', x: 110, y: 560, s: .7, flip: false })}</g><g id="wind"></g>` + btn('bBlow', 500, 80, L('Thổi! 💨', 'Huff! 💨'), '#9a7bff', 240),
      text: L('Sói hít một hơi thật sâu, rồi thổi phù phù!', 'The wolf took a deep breath, and he huffed and he puffed!'),
      hint: L('Bé bấm nút Thổi để sói thổi nhé!', 'Press Huff to make the wolf blow!'),
      act(svg, done) {
        const HX = [280, 560, 840], NEED = [2, 3, 3];
        let target = 0, taps = 0, busy = false;
        const bBlow = svg.querySelector('#bBlow'); bBlow.classList.add('pulse-g');
        const wolfAt = (huff, tired) => { svg.querySelector('#wolfBox').innerHTML = wolf({ id: 'wf', x: HX[Math.min(target, 2)] - 170, y: 560, s: .7, huff, tired }); };
        K.tap(bBlow, () => {
          if (busy || target > 2) return;
          busy = true; taps++; K.sfx.whoosh(); wolfAt(true);
          add(svg.querySelector('#wind'), `<g class="wt-wind"><path d="M${HX[target] - 110} 410 q30 -10 60 0 M${HX[target] - 120} 440 q40 -10 80 0 M${HX[target] - 110} 470 q30 -10 60 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/></g>`);
          const house = svg.querySelector('#h' + target);
          house.classList.remove('wt-shake'); void house.getBoundingClientRect(); house.classList.add('wt-shake');
          K.later(() => {
            busy = false; wolfAt(false);
            if (taps < NEED[target]) return;
            if (target < 2) {
              const pcs = K.$$('.pc', house);
              pcs.forEach((pc, i) => { const dx = 200 + Math.random() * 300, dy = -150 - Math.random() * 250, r = Math.random() * 400 - 200; tween(900 + i * 20, t => { pc.setAttribute('transform', `translate(${dx * t} ${dy * t + 300 * t * t}) rotate(${r * t} ${HX[target]} 420)`); pc.style.opacity = 1 - t; }); });
              K.sfx.splash();
              const runners = Array.from({ length: target + 1 }, (_, k) => svg.querySelector('#pg' + k));
              runners.forEach((pg, k) => moveTo(pg, HX[target + 1] + 30 + k * 26, 560, 900));
              K.say(target === 0 ? L('Phù! Nhà rơm bay mất! Heo anh cả chạy sang nhà heo anh hai.', 'Whoosh! The straw house blew away! The oldest pig ran to the stick house.') : L('Phù! Nhà cành cây cũng đổ! Hai chú heo chạy sang nhà gạch của heo út.', 'Whoosh! The stick house fell down too! The two pigs ran to the brick house.'));
              target++; taps = 0;
              K.later(() => { if (svg.isConnected) { wolfAt(false); } }, 900);
            } else {
              target = 3; bBlow.classList.remove('pulse-g'); bBlow.classList.add('wt-off'); wolfAt(false, true);
              K.say(L('Sói thổi mãi, thổi mãi, mà nhà gạch vẫn đứng vững! Sói mệt quá rồi.', 'The wolf huffed and puffed and puffed, but the brick house did not move! The wolf was so tired.'));
              done();
            }
          }, 550);
        });
      } },
    { scene: A.scene({ groundY: 440 }) + brickHouse(560, 470) + pig({ x: 520, y: 560, s: .6, k: PIGK[0], say: L('Ha ha, sói chạy mất rồi!', 'Ha ha, the wolf ran away!') }) + pig({ x: 600, y: 562, s: .6, k: PIGK[1], say: L('Nhà gạch chắc thật!', 'The brick house is so strong!') }) + pig({ x: 680, y: 564, s: .6, k: PIGK[2], say: L('Các anh ở đây với em nhé!', 'Stay here with me, brothers!') })
        + wolf({ x: 210, y: 560, s: .8, flip: true, wet: true, say: L('Ối lạnh quá! Ta đi đây, không bao giờ quay lại nữa!', 'Brrr, so cold! I am leaving and never coming back!') }),
      text: L('Sói trèo lên mái, chui xuống ống khói… Tõm! Rơi vào nồi nước lạnh. Sói ướt sũng, nhảy ra và chạy mất, không bao giờ quay lại.', 'The wolf climbed on the roof and slid down the chimney… Splash! Into a big pot of cold water. Soaking wet, he jumped out and ran away, never to come back.') },
    { scene: A.scene({ groundY: 440 }) + brickHouse(500, 470) + pig({ x: 300, y: 560, s: .8, k: PIGK[0], say: L('Lần sau anh sẽ làm cẩn thận hơn!', 'Next time I will work more carefully!') }) + pig({ x: 700, y: 560, s: .8, k: PIGK[2], say: L('Gạch được nung trong lò nên rất cứng.', 'Bricks are baked in a hot oven, so they are very hard.') }) + txt(500, 110, L('⭐ Bài học', '⭐ The lesson'), 44),
      text: L('Bài học: Làm việc cẩn thận, không vội vàng. Nhà gạch vững vì gạch cứng và được xếp thật chặt.', 'The lesson: Work carefully, do not rush. The brick house was strong because bricks are hard and stacked tightly together.') },
  ];

  /* ================= 3. JACK VÀ CÂY ĐẬU THẦN ================= */
  const beanstalkPath = 'M500 480 C470 400 540 340 500 270 C460 200 540 140 500 70 C470 20 520 -20 500 -60';
  const beanLeaves = (on) => [[480, 420], [530, 360], [470, 300], [535, 230], [465, 170], [530, 110], [475, 50]].map(([x, y], i) => `<path class="wt-leaf" data-i="${i}" style="opacity:${on ? 1 : 0};transition:opacity .4s" d="M${x} ${y} q${x < 500 ? -40 : 40} -20 ${x < 500 ? -50 : 50} 6 q${x < 500 ? 30 : -30} 14 ${x < 500 ? 50 : -50} -6 Z" fill="#4fae4a"/>`).join('');
  const jackTale = () => [
    { scene: A.scene({ back: A.house(780, 470, 1, '#d9b77a') }) + jack(340, 545, { say: L('Cháu là Jack. Nhà cháu nghèo lắm.', 'I am Jack. My family is very poor.') }) + jackMum(480, 545, { mood: 'sad', say: L('Jack ơi, con dắt bò ra chợ bán nhé.', 'Jack, please take our cow to the market to sell.') }) + A.buffalo({ x: 620, y: 550, s: .7, data: { say: L('Ụm bò! Tôi không còn sữa nữa…', 'Moo! I have no more milk…') } }),
      text: L('Chuyện này đến từ nước Anh. Ngày xưa có cậu bé Jack sống với mẹ. Nhà nghèo quá, mẹ bảo Jack dắt bò ra chợ bán.', 'This story comes from England. Long ago, a boy named Jack lived with his mother. They were so poor that Mother asked Jack to sell their cow at the market.') },
    { scene: A.scene({}) + jack(330, 545, { mood: 'wow', arms: 'hold', say: L('Năm hạt đậu thần ư? Cháu đổi!', 'Five magic beans? I will trade!') }) + P({ x: 560, y: 545, hair: 'bald', hc: '#ddd', beard: 'long', bc: '#eee', style: 'robe', top: '#7a5ab0', mood: 'happy', arms: 'out' }, L('Đổi bò lấy năm hạt đậu thần nhé!', 'Trade your cow for five magic beans!'))
        + `<g transform="translate(610 440)">${[0, 1, 2, 3, 4].map(i => `<ellipse cx="${i * 12 - 24}" cy="${(i % 2) * 6}" rx="6" ry="8" fill="#7a3ab0"/>`).join('')}</g>`,
      text: L('Trên đường, một ông lão đổi cho Jack năm hạt đậu thần. Mẹ Jack buồn quá, ném hạt đậu ra vườn.', 'On the way, an old man traded Jack five magic beans for the cow. Jack\'s mother was upset and threw the beans into the garden.') },
    { scene: () => A.scene({ groundY: 470 }) + A.house(830, 470, .9, '#d9b77a')
        + `<path id="stalk" d="${beanstalkPath}" stroke="#3f9a3a" stroke-width="22" fill="none" stroke-linecap="round" style="opacity:0"/>${beanLeaves(false)}`
        + [380, 500, 620].map((x, i) => `<g class="hole" data-i="${i}"><ellipse cx="${x}" cy="510" rx="42" ry="16" fill="#7a4a2a"/>${hit(x - 55, 470, 110, 70)}</g>`).join('')
        + `<g id="can" transform="translate(180 360)" class="wt-off"><rect x="-50" y="-40" width="100" height="90" fill="transparent"/><path d="M-26 -20 h44 v42 q0 10 -10 10 h-24 q-10 0 -10 -10 Z" fill="#4fa3ff"/><path d="M18 -10 L46 -30" stroke="#4fa3ff" stroke-width="7" stroke-linecap="round"/><path d="M-26 -10 q-18 6 -10 24" stroke="#2f80db" stroke-width="5" fill="none"/></g>`
        + jack(120, 560, { s: .8, mood: 'happy' }),
      text: L('Đêm đó, hạt đậu thần nảy mầm. Mình cùng gieo hạt và tưới nước nhé!', 'That night, the magic beans began to sprout. Let us plant them and water them!'),
      hint: L('Bé chạm vào từng lỗ đất để gieo hạt, rồi kéo bình tưới qua nhé!', 'Tap each hole to plant a bean, then drag the watering can over them!'),
      act(svg, done) {
        let planted = 0, water = 0, grown = false;
        const can = svg.querySelector('#can');
        K.$$('.hole', svg).forEach(h => K.tap(h, () => {
          if (h.dataset.p) return; h.dataset.p = 1; planted++; K.sfx.pop();
          const x = [380, 500, 620][+h.dataset.i];
          add(h, `<ellipse cx="${x}" cy="506" rx="8" ry="10" fill="#7a3ab0"/>`);
          if (planted === 3) { can.classList.remove('wt-off'); K.say(L('Gieo xong rồi! Giờ mình tưới nước cho hạt nhé.', 'All planted! Now let us water the beans.')); }
        }));
        const grow = () => {
          grown = true; K.sfx.magic();
          const st = svg.querySelector('#stalk'), len = st.getTotalLength();
          st.style.opacity = 1; st.style.strokeDasharray = len; st.style.strokeDashoffset = len;
          tween(3000, t => { st.style.strokeDashoffset = len * (1 - t); K.$$('.wt-leaf', svg).forEach((lf, i) => { if (t > (i + 1) / 8) lf.style.opacity = 1; }); }, () => {
            K.say(L('Ồ! Cây đậu thần mọc cao vút lên tận mây! Cây đậu thật thì lớn chậm hơn nhiều, mỗi ngày một chút thôi.', 'Wow! The magic beanstalk grew all the way up to the clouds! Real beans grow much slower, just a little every day.'));
            done();
          }, t => t);
        };
        K.drag(can, svg, {
          onMove: (x, y, p) => { if (grown || planted < 3) return; if (p.y > 380 && p.y < 520 && p.x > 320 && p.x < 680) { water++; if (water % 6 === 0) K.sfx.pop(); if (water > 30) grow(); } },
          onDrop: () => false,
        });
      } },
    { scene: () => `<g id="world">${A.sky('day', 1000, 1400).replace('height="1400"', 'height="1400" y="-800"')}${A.cloud(200, -560, 1.2, '')}${A.cloud(760, -480, 1, '')}${A.cloud(300, -120, .9, '')}${cloudFloor(-700).replace(/V600 H0 Z/g, 'V-800 H0 Z')}`
        + `${A.ground(470)}<path d="M500 480 C470 400 540 340 500 270 C460 200 540 140 500 70 C470 0 540 -60 500 -140 C460 -220 540 -300 500 -380 C470 -460 530 -540 500 -640" stroke="#3f9a3a" stroke-width="24" fill="none" stroke-linecap="round"/>`
        + Array.from({ length: 16 }, (_, i) => { const y = 440 - i * 70, l = i % 2; return `<path d="M500 ${y} q${l ? -46 : 46} -22 ${l ? -56 : 56} 6 q${l ? 32 : -32} 14 ${l ? 56 : -56} -6 Z" fill="#4fae4a"/>`; }).join('')
        + `</g><g id="climber">${jack(470, 520, { s: .7, arms: 'up', mood: 'happy' })}</g>` + txt(500, 60, L('Trèo lên nào!', 'Climb up!'), 36, 'climbT'),
      text: L('Jack trèo lên cây đậu thần, cao mãi, cao mãi…', 'Jack climbed up the beanstalk, higher and higher…'),
      hint: L('Bé chạm vào Jack để cậu trèo lên nhé!', 'Tap Jack to help him climb!'),
      act(svg, done) {
        const world = svg.querySelector('#world'), cl = svg.querySelector('#climber');
        let n = 0, busy = false;
        K.tap(cl, () => {
          if (busy || n >= 6) return; busy = true; n++; K.sfx.tick(n * 2);
          const y0 = (n - 1) * 130, y1 = n * 130;
          tween(500, t => world.setAttribute('transform', `translate(0 ${y0 + (y1 - y0) * t})`), () => {
            busy = false;
            if (n === 3) K.say(L('Qua đám mây rồi!', 'Through the clouds!'));
            if (n >= 6) { svg.querySelector('#climbT').textContent = L('Tới nơi rồi!', 'We made it!'); K.sfx.good(); K.say(L('Trên mây có một toà lâu đài to thật to!', 'Up in the clouds there is a great big castle!')); done(); }
          });
        });
      } },
    { scene: () => A.sky('dawn') + castle(560, 470, .9) + cloudFloor(470)
        + giant(800, 560, { s: 1.5, id: 'giant' }) + zzz(840, 250)
        + `<g id="henBox">${hen({ x: 600, y: 520, s: .8 })}${goldEgg(650, 528, 1.2)}</g>`
        + [250, 360, 470].map((x, i) => `<g class="step" data-i="${i}"><ellipse cx="${x}" cy="540" rx="34" ry="14" fill="#c9d6ff" stroke="#fff" stroke-width="4"/><text x="${x}" y="548" text-anchor="middle" font-size="22" class="emo">👣</text>${hit(x - 50, 505, 100, 70)}</g>`).join('')
        + `<g id="jk">${jack(120, 560, { s: .75, mood: 'wow' })}</g>`,
      text: L('Trong lâu đài, gã khổng lồ đang ngủ say. Bên cạnh là con gà mái đẻ trứng vàng mà gã đã lấy của làng.', 'Inside the castle, a giant was fast asleep. Next to him was the hen that lays golden eggs — he had taken it from the village.'),
      hint: L('Bé chạm nhẹ từng dấu chân để Jack đi rón rén, rồi chạm vào gà mái nhé!', 'Tap each footprint gently so Jack can tiptoe, then tap the hen!'),
      act(svg, done) {
        const jk = svg.querySelector('#jk').firstElementChild, henBox = svg.querySelector('#henBox');
        let next = 0, got = false;
        K.$$('.step', svg).forEach(st => K.tap(st, () => {
          const i = +st.dataset.i;
          if (i !== next) { K.say(L('Suỵt… nhẹ nhàng, từng bước một nhé.', 'Shh… gently, one step at a time.')); return; }
          next++; K.sfx.pop(); st.style.opacity = .3;
          moveTo(jk, [250, 360, 470][i], 560, 700);
          K.say([L('Rón rén…', 'Tiptoe…'), L('Suỵt…', 'Shh…'), L('Khổng lồ vẫn ngủ say!', 'The giant is still asleep!')][i]);
          if (next === 3) henBox.classList.add('pulse-g');
        }));
        K.tap(henBox, () => {
          if (next < 3) { K.say(L('Đi rón rén theo dấu chân trước đã nhé.', 'First tiptoe along the footprints.')); return; }
          if (got) return; got = true; henBox.classList.remove('pulse-g'); K.sfx.good();
          tween(700, t => henBox.setAttribute('transform', `translate(${-90 * t} ${-60 * t})`));
          K.say(L('Jack ôm gà mái thật nhẹ nhàng. Mình mang gà về cho làng nhé!', 'Jack gently picked up the hen. Let us take her back to the village!'));
          done();
        });
      } },
    { scene: A.scene({ groundY: 470, back: A.house(820, 470, .9, '#d9b77a') }) + `<path d="${beanstalkPath}" stroke="#3f9a3a" stroke-width="22" fill="none" stroke-linecap="round"/>` + beanLeaves(true)
        + jack(330, 545, { s: .9, mood: 'happy', say: L('Mẹ ơi, con mang gà mái về rồi!', 'Mum, I brought the hen home!') }) + hen({ x: 250, y: 560, s: .6, say: L('Cục tác! Tôi đẻ trứng vàng cho cả làng!', 'Cluck cluck! I lay golden eggs for the whole village!') })
        + jackMum(640, 545, { arms: 'hold', hold: axe, holdAt: '34 -70', say: L('Mẹ chặt cây đậu để khổng lồ không xuống được.', 'I will cut the beanstalk so the giant cannot come down.') })
        + `<g transform="translate(560 90)">${A.cloud(0, 0, .7, '')}</g>` + txt(560, 70, L('Oáp… buồn ngủ quá…', 'Yawn… so sleepy…'), 26),
      text: L('Jack trèo xuống. Mẹ chặt cây đậu thần, khổng lồ trên mây ngáp một cái rồi ngủ tiếp. Từ đó, cả làng có trứng vàng.', 'Jack climbed down. Mother cut the beanstalk, and the giant up in the clouds just yawned and went back to sleep. From then on, the whole village had golden eggs.') },
    { scene: A.scene({}) + jack(400, 545, { mood: 'happy', arms: 'wave', say: L('Hạt nhỏ xíu mà mọc thành cây to!', 'A tiny seed can grow into a huge plant!') }) + hen({ x: 560, y: 560, s: .7 }) + goldEgg(610, 566, 1.4) + txt(500, 110, L('⭐ Bài học', '⭐ The lesson'), 44),
      text: L('Bài học: Hạt giống nhỏ có thể lớn thành cây to. Hãy dũng cảm, nhẹ nhàng, và chia sẻ với mọi người.', 'The lesson: A small seed can grow into something big. Be brave, be gentle, and share with everyone.') },
  ];

  /* ================= 4. CÔ BÉ QUÀNG KHĂN ĐỎ ================= */
  const wolfInBed = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-170" y="-110" width="20" height="110" rx="8" fill="#8a5a2a"/><rect x="150" y="-70" width="20" height="70" rx="8" fill="#8a5a2a"/><rect x="-160" y="-60" width="320" height="34" rx="10" fill="#fff"/><ellipse cx="-110" cy="-74" rx="44" ry="20" fill="#fff"/>
    <g id="wolfHead" transform="translate(-110 -120)"><path d="M-24 -40 l-6 -40 l26 26 Z M14 -48 l12 -36 l12 34 Z" fill="#6b7180"/><circle cx="0" cy="0" r="42" fill="#8d93a3"/><path d="M14 -6 Q70 -4 74 12 Q70 28 20 28 Z" fill="#e3e5ec"/><ellipse cx="74" cy="6" rx="10" ry="8" fill="#2b2238"/>
      <ellipse cx="-2" cy="-12" rx="6" ry="7.5" fill="#2b2238"/><circle cx="0" cy="-14" r="2" fill="#fff"/><path d="M32 22 q14 6 30 -4" stroke="#2b2238" stroke-width="3" fill="none"/><path d="M-40 -30 Q0 -84 44 -30 Q0 -50 -40 -30 Z" fill="#fff"/><circle cx="48" cy="-30" r="8" fill="#fff"/></g>
    <path d="M-150 -70 Q0 -110 150 -70 L150 -30 L-150 -30 Z" fill="#9a7bff"/><path d="M-150 -70 Q0 -110 150 -70" stroke="#fff" stroke-width="4" fill="none"/></g>`;
  const redHoodTale = () => [
    { scene: A.scene({ back: A.house(800, 470, 1) }) + redHood(380, 545, { arms: 'hold', hold: basket, holdAt: '34 -60' }, L('Con là Khăn Đỏ. Con mang bánh cho bà nè!', 'I am Little Red Riding Hood. I am bringing cakes to Grandma!'))
        + P({ x: 560, y: 545, hair: 'long', hc: '#6a3b20', style: 'dress', top: '#ff8fc0', mood: 'smile', arms: 'point' }, L('Con đi thẳng đường, đừng nói chuyện với người lạ nhé!', 'Go straight there, and do not talk to strangers!')),
      text: L('Chuyện này đến từ châu Âu, do anh em nhà Grimm ở nước Đức kể. Cô bé Khăn Đỏ mang bánh đến thăm bà. Mẹ dặn: đi thẳng đường, đừng nói chuyện với người lạ.', 'This story comes from Europe, told by the Brothers Grimm in Germany. Little Red Riding Hood was taking cakes to Grandma. Mother said: go straight there, and do not talk to strangers.') },
    { scene: () => A.scene({ back: forestBack(), groundY: 430 }) + `<path d="M0 540 Q300 480 500 520 T1000 500" stroke="#e8d3a0" stroke-width="50" fill="none"/>`
        + `<g id="rh">${redHood(110, 560, { s: .8, arms: 'hold', hold: basket, holdAt: '34 -60' })}</g>`
        + [[300, 460], [420, 590], [560, 450], [700, 590], [850, 470]].map(([x, y], i) => `<g class="fl" data-i="${i}" data-x="${x}" data-y="${y}"><g transform="translate(${x} ${y}) scale(2)">${A.flower(0, 0, ['#ff8fc0', '#ffc63d', '#ff7a6b', '#9a7bff', '#fff'][i])}</g>${hit(x - 30, y - 80, 60, 90)}</g>`).join('')
        + txt(500, 70, L('Hoa: 0', 'Flowers: 0'), 34, 'flc'),
      text: L('Trên đường đi, Khăn Đỏ hái hoa tặng bà.', 'On the way, Little Red Riding Hood picked flowers for Grandma.'),
      hint: L('Bé chạm vào từng bông hoa để hái nhé!', 'Tap each flower to pick it!'),
      act(svg, done) {
        let n = 0;
        K.$$('.fl', svg).forEach(f => K.tap(f, () => {
          if (f.dataset.p) return; f.dataset.p = 1; n++; K.sfx.pop(); K.sfx.tick(n);
          const x = +f.dataset.x, y = +f.dataset.y, g = f.firstElementChild;
          tween(600, t => { g.setAttribute('transform', `translate(${x + (150 - x) * t} ${y + (480 - y) * t}) scale(${2 - 1.6 * t})`); g.style.opacity = 1 - t * .9; }, () => f.remove());
          svg.querySelector('#flc').textContent = L(`Hoa: ${n}`, `Flowers: ${n}`);
          K.say(L(['', 'Một bông hoa!', 'Hai bông hoa!', 'Ba bông hoa!', 'Bốn bông hoa!', 'Năm bông hoa! Bà sẽ vui lắm!'][n], ['', 'One flower!', 'Two flowers!', 'Three flowers!', 'Four flowers!', 'Five flowers! Grandma will be so happy!'][n]));
          if (n === 5) done();
        }));
      } },
    { scene: A.scene({ back: forestBack(2), groundY: 430 }) + redHood(330, 550, { arms: 'hold', hold: basket, holdAt: '34 -60', mood: 'wow' }, L('Con đến nhà bà ở cuối đường ạ.', 'I am going to Grandma\'s house at the end of the path.'))
        + wolf({ x: 660, y: 550, s: .9, flip: true, say: L('Chào cô bé! Cháu đi đâu đấy?', 'Hello, little girl! Where are you going?') }),
      text: L('Một con sói hỏi: "Cháu đi đâu đấy?" Khăn Đỏ quên lời mẹ dặn, kể hết cho sói nghe. Sói chạy vội đến nhà bà trước.', 'A wolf asked: "Where are you going?" Red Riding Hood forgot what Mother said and told the wolf everything. The wolf hurried to Grandma\'s house first.') },
    { scene: `<rect width="1000" height="600" fill="#f6e2c0"/><rect y="450" width="1000" height="150" fill="#c9a06a"/>` + `<g transform="translate(160 450)"><rect x="-80" y="-280" width="160" height="280" rx="8" fill="#a8703f"/><rect x="-70" y="-270" width="68" height="260" fill="#b88050"/><rect x="2" y="-270" width="40" height="260" fill="#8a5a2a"/></g>`
        + grandma(220, 440, { s: .75, mood: 'wow' }, L('Bà trốn trong tủ rồi, an toàn rồi!', 'I am hiding in the wardrobe. I am safe!'))
        + `<g data-say="${K.esc(L('Hì hì, ta đội mũ của bà, nằm vào giường của bà!', 'Hee hee, I will wear Grandma\'s cap and lie in her bed!'))}">${wolfInBed(660, 460, 1.4)}</g>`,
      text: L('Bà nghe tiếng sói, vội trốn vào tủ quần áo. Sói đội mũ của bà, nằm vào giường đợi Khăn Đỏ.', 'Grandma heard the wolf and quickly hid in the wardrobe. The wolf put on Grandma\'s cap and lay in her bed, waiting.') },
    { scene: () => `<rect width="1000" height="600" fill="#f6e2c0"/><rect y="450" width="1000" height="150" fill="#c9a06a"/>` + wolfInBed(620, 470, 1.6)
        + `<circle class="qa" data-q="ears" cx="436" cy="178" r="46" fill="#ffffff01" stroke="#fff" stroke-width="5" stroke-dasharray="10 8"/>`
        + `<circle class="qa" data-q="eyes" cx="440" cy="262" r="32" fill="#ffffff01" stroke="#fff" stroke-width="5" stroke-dasharray="10 8"/>`
        + `<circle class="qa" data-q="mouth" cx="522" cy="318" r="38" fill="#ffffff01" stroke="#fff" stroke-width="5" stroke-dasharray="10 8"/>`
        + redHood(200, 560, { arms: 'hold', hold: basket, holdAt: '34 -60', mood: 'wow' }),
      text: L('Khăn Đỏ vào nhà, thấy bà trông lạ quá…', 'Red Riding Hood came in. Grandma looked very strange…'),
      hint: L('Bé chạm vào tai, mắt, miệng của "bà" để hỏi nhé!', 'Tap the ears, eyes and mouth of "Grandma" to ask!'),
      act(svg, done) {
        const QA = {
          ears: [L('Bà ơi, sao tai bà to thế?', 'Grandma, what big ears you have!'), L('Tai bà to để nghe cháu rõ hơn!', 'All the better to hear you with!')],
          eyes: [L('Bà ơi, sao mắt bà to thế?', 'Grandma, what big eyes you have!'), L('Mắt bà to để nhìn cháu rõ hơn!', 'All the better to see you with!')],
          mouth: [L('Bà ơi, sao miệng bà to thế?', 'Grandma, what a big mouth you have!'), L('Miệng bà to để… ăn hết bánh của cháu!', 'All the better to… eat all your cakes!')],
        };
        const asked = new Set();
        K.$$('.qa', svg).forEach(c => K.tap(c, () => {
          const q = c.dataset.q; c.setAttribute('stroke', '#ffc63d'); K.sfx.tap();
          K.wiggle(svg.querySelector('#wolfHead'));
          K.sayQ(QA[q], () => { asked.add(q); if (asked.size === 3) { K.say(L('Ồ! Đó không phải bà, đó là chó sói!', 'Oh! That is not Grandma — it is the wolf!')); done(); } });
        }));
      } },
    { scene: `<rect width="1000" height="600" fill="#f6e2c0"/><rect y="450" width="1000" height="150" fill="#c9a06a"/><rect x="760" y="140" width="180" height="150" fill="#bfe6ff" stroke="#8a5a34" stroke-width="10"/>`
        + wolf({ x: 860, y: 300, s: .6, flip: false, say: L('Ối! Có bác tiều phu! Ta chạy đây!', 'Oh no! A woodcutter! I am running away!') })
        + woodcutter(560, 550, {}, L('Sói kia, đi ngay! Không được doạ ai nữa!', 'Go away, wolf! Do not scare anyone again!'))
        + redHood(320, 555, { mood: 'happy', arms: 'hug' }, L('Bà ơi! Bà không sao chứ?', 'Grandma! Are you all right?')) + grandma(200, 555, { arms: 'hug' }, L('Bà không sao! Bà trốn trong tủ mà.', 'I am fine! I was hiding in the wardrobe.')),
      text: L('Khăn Đỏ kêu to. Bác tiều phu đi ngang nghe thấy, chạy vào. Sói sợ quá nhảy qua cửa sổ chạy mất. Bà bước ra khỏi tủ, ôm Khăn Đỏ thật chặt.', 'Red Riding Hood shouted. A woodcutter passing by heard her and rushed in. The scared wolf jumped out the window and ran away. Grandma came out of the wardrobe and gave Red Riding Hood a big hug.') },
    { scene: A.scene({ back: A.house(800, 470, 1) }) + redHood(400, 545, { mood: 'happy', arms: 'wave' }, L('Lần sau con sẽ nhớ lời mẹ dặn!', 'Next time I will remember what Mother said!')) + grandma(560, 548, {}, L('Ăn bánh với bà nào!', 'Let us eat cakes together!')) + txt(500, 110, L('⭐ Bài học', '⭐ The lesson'), 44),
      text: L('Bài học: Không nói chuyện với người lạ. Đi thẳng đường ba mẹ dặn. Gặp chuyện sợ thì kêu người lớn giúp.', 'The lesson: Do not talk to strangers. Go the way your parents tell you. If something scares you, call a grown-up for help.') },
  ];

  /* ================= 5. VỊT CON XẤU XÍ ================= */
  const nest = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="230" ry="44" fill="#a8743a"/><path d="M${x - 220} ${y - 6} q40 -20 80 0 q40 -20 80 0 q40 -20 80 0 q40 -20 80 0 q40 -20 80 0" stroke="#c9944a" stroke-width="8" fill="none"/>`;
  const SEASONS = [
    { sky: '#9fd8ff', g: '#8fd16a', vi: 'Mùa hè', en: 'Summer' },
    { sky: '#ffd6a8', g: '#d9b24a', vi: 'Mùa thu: lá vàng rơi, vịt con lạnh và buồn.', en: 'Autumn: yellow leaves fall. The duckling is cold and sad.' },
    { sky: '#c9d6ea', g: '#f4f8ff', vi: 'Mùa đông: tuyết rơi trắng xoá, vịt con trốn trong bụi lau cho ấm.', en: 'Winter: white snow falls. The duckling hides in the reeds to keep warm.' },
    { sky: '#bfe8ff', g: '#9ade70', vi: 'Mùa xuân: hoa nở, nắng ấm, vịt con đã lớn lên rồi!', en: 'Spring: flowers bloom, the sun is warm, and the duckling has grown up!' },
  ];
  const ducklingTale = () => [
    { scene: () => A.scene({ groundY: 440 }) + reeds(820, 470) + duck({ mom: true, x: 200, y: 520, s: 1.3, say: L('Các con ơi, nở ra đi nào!', 'Come out, my little ones!') }) + nest(560, 520)
        + [400, 480, 560, 640].map((x, i) => `<g class="egg" data-i="${i}" data-x="${x}">${A.egg({ x, y: 520, s: .9 })}${hit(x - 34, 440, 68, 84)}</g>`).join('')
        + `<g class="egg" data-i="4" data-x="740">${A.egg({ x: 740, y: 524, s: 1.3, c: '#e6e9ef' })}${hit(700, 420, 80, 110)}</g>`,
      text: L('Chuyện này đến từ Đan Mạch, do ông Andersen viết. Vịt mẹ ấp một ổ trứng. Đến ngày trứng nở rồi!', 'This story comes from Denmark, written by Hans Christian Andersen. Mother Duck sat on her eggs. Today they are hatching!'),
      hint: L('Bé chạm vào từng quả trứng để trứng nở nhé!', 'Tap each egg to help it hatch!'),
      act(svg, done) {
        let n = 0;
        K.$$('.egg', svg).forEach(e => K.tap(e, () => {
          if (e.dataset.h) return; e.dataset.h = 1; n++;
          const x = +e.dataset.x, big = e.dataset.i === '4';
          K.sfx.pop();
          e.innerHTML = A.egg({ x, y: big ? 524 : 520, s: big ? 1.3 : .9, crack: true, c: big ? '#e6e9ef' : undefined });
          K.later(() => { if (!svg.isConnected) return; e.innerHTML = duck({ x, y: 520, s: big ? .9 : .6, grey: big }); K.sfx.good(); K.say(big ? L('Ồ, chú vịt con này to và xám, không giống các anh chị.', 'Oh, this duckling is big and grey. He does not look like the others.') : L('Chíp chíp! Một chú vịt con vàng!', 'Peep peep! A little yellow duckling!')); if (n === 5) K.later(done, 1200); }, 500);
        }));
      } },
    { scene: A.scene({ groundY: 440 }) + pond(560, 520, 320, 60) + duck({ x: 380, y: 500, s: .6, say: L('Bạn xấu quá, không chơi với bạn đâu!', 'You are ugly, we will not play with you!') }) + duck({ x: 470, y: 505, s: .6 }) + duck({ x: 560, y: 502, s: .6 }) + duck({ x: 850, y: 540, s: .9, grey: true, sad: true, say: L('Sao mọi người không chơi với mình…', 'Why will nobody play with me…') }),
      text: L('Các bạn chê vịt con xám xấu xí, không cho chơi cùng. Vịt con buồn lắm, bỏ đi một mình.', 'The others said the grey duckling was ugly and would not play with him. He felt very sad and walked away all alone.') },
    { scene: () => `<rect id="sky" width="1000" height="600" fill="${SEASONS[0].sky}" style="transition:fill 1s"/><path id="gnd" d="M0 440 Q250 414 500 440 T1000 440 V600 H0 Z" fill="${SEASONS[0].g}" style="transition:fill 1s"/>`
        + pond(560, 520, 300, 56) + reeds(720, 470) + reeds(300, 470)
        + `<g id="sz1" class="wt-fade" style="opacity:0">${Array.from({ length: 10 }, (_, i) => `<g transform="translate(${60 + i * 95} 0)"><path class="wt-fall" style="animation-delay:${i * .4}s" d="M0 0 q10 -10 20 0 q-10 12 -20 0 Z" fill="${i % 2 ? '#e8873c' : '#ffc63d'}"/></g>`).join('')}</g>`
        + `<g id="sz2" class="wt-fade" style="opacity:0">${Array.from({ length: 24 }, (_, i) => `<g transform="translate(${20 + i * 41} 0)"><circle class="wt-fall" style="animation-delay:${(i % 8) * .5}s" r="${4 + (i % 3)}" fill="#fff"/></g>`).join('')}</g>`
        + `<g id="sz3" class="wt-fade" style="opacity:0">${[120, 220, 820, 900, 380, 640].map((x, i) => A.flower(x, 470 + (i % 2) * 20, ['#ff8fc0', '#ffc63d', '#ff7a6b'][i % 3])).join('')}${A.sun(880, 100, 40)}</g>`
        + `<g id="dk">${duck({ x: 500, y: 500, s: .8, grey: true, sad: true })}</g>` + btn('bSeason', 500, 80, L('Mùa tiếp theo ▶', 'Next season ▶'), '#4fa3ff', 320) + txt(500, 170, L('Mùa hè', 'Summer'), 34, 'sname'),
      text: L('Vịt con sống một mình bên hồ. Thời gian trôi qua…', 'The duckling lived alone by the lake. Time went by…'),
      hint: L('Bé bấm nút để chuyển sang mùa tiếp theo nhé!', 'Press the button to go to the next season!'),
      act(svg, done) {
        let k = 0;
        K.tap(svg.querySelector('#bSeason'), () => {
          if (k >= 3) return; k++; K.sfx.whoosh();
          svg.querySelector('#sky').setAttribute('fill', SEASONS[k].sky); svg.querySelector('#gnd').setAttribute('fill', SEASONS[k].g);
          [1, 2, 3].forEach(i => svg.querySelector('#sz' + i).style.opacity = i === k ? 1 : 0);
          svg.querySelector('#sname').textContent = L(SEASONS[k].vi.split(':')[0], SEASONS[k].en.split(':')[0]);
          if (k === 3) { svg.querySelector('#dk').innerHTML = duck({ x: 500, y: 500, s: 1, grey: true }); svg.querySelector('#bSeason').classList.add('wt-off'); }
          K.say(L(SEASONS[k].vi, SEASONS[k].en));
          if (k === 3) done();
        });
      } },
    { scene: () => A.scene({ groundY: 380, clouds: true }) + `<rect x="0" y="400" width="1000" height="200" fill="#5fb8e8"/><path d="M0 400 H1000" stroke="#bfe9ff" stroke-width="6"/>`
        + `<g class="wt-swim">${swan({ x: 760, y: 470, s: .9 })}${swan({ x: 900, y: 500, s: .8 })}</g>`
        + `<g id="me" class="wt-fade">${duck({ x: 300, y: 395, s: 1.1, grey: true, still: true })}</g><g id="meSwan" class="wt-fade" style="opacity:0">${swan({ x: 300, y: 400, s: 1, still: true })}</g>`
        + `<g id="refl" class="wt-fade" opacity=".45"><g transform="translate(0 800) scale(1 -1)">${duck({ x: 300, y: 395, s: 1.1, grey: true, still: true })}</g></g>`
        + `<g id="reflSwan" class="wt-fade" style="opacity:0"><g transform="translate(0 800) scale(1 -1)" opacity=".45">${swan({ x: 300, y: 400, s: 1, still: true })}</g></g>`
        + `<g id="lake">${hit(120, 410, 380, 180)}</g>` + txt(300, 580, L('👆 Chạm mặt hồ', '👆 Tap the lake'), 28, 'lakeT'),
      text: L('Mùa xuân, vịt con thấy những con chim trắng tuyệt đẹp bơi trên hồ. Vịt con cúi xuống nhìn mặt nước…', 'In spring, the duckling saw beautiful white birds swimming on the lake. He bent down to look at the water…'),
      hint: L('Bé chạm vào mặt hồ để xem bóng của vịt con nhé!', 'Tap the lake to see the duckling\'s reflection!'),
      act(svg, done) {
        let seen = false;
        K.tap(svg.querySelector('#lake'), () => {
          if (seen) return; seen = true; K.sfx.magic();
          svg.querySelector('#refl').style.opacity = 0; svg.querySelector('#reflSwan').style.opacity = 1;
          svg.querySelector('#lakeT').style.opacity = 0;
          K.later(() => { if (!svg.isConnected) return; svg.querySelector('#me').style.opacity = 0; svg.querySelector('#meSwan').style.opacity = 1; burstAt(svg, 300, 300, '✨', 8); }, 900);
          K.say(L('Ồ! Trong nước là một con thiên nga trắng! Vịt con xám chính là một chú thiên nga con!', 'Oh! In the water there is a white swan! The grey duckling was a baby swan all along!'));
          done();
        });
      } },
    { scene: A.scene({ groundY: 380 }) + `<rect x="0" y="400" width="1000" height="200" fill="#5fb8e8"/>` + swan({ x: 420, y: 480, s: 1.1, say: L('Mình là thiên nga! Mình có những người bạn mới!', 'I am a swan! I have new friends!') }) + swan({ x: 620, y: 470, s: 1, say: L('Chào em! Bơi cùng bọn chị nhé!', 'Hello! Come swim with us!') }) + swan({ x: 800, y: 495, s: .9 }),
      text: L('Các bạn thiên nga chào đón chú. Chim thiên nga con có lông xám, lớn lên lông mới trắng muốt đó!', 'The swans welcomed him. Did you know? Baby swans have grey feathers. Their feathers turn snowy white when they grow up!') },
    { scene: A.scene({ groundY: 380 }) + `<rect x="0" y="400" width="1000" height="200" fill="#5fb8e8"/>` + swan({ x: 500, y: 480, s: 1.2, say: L('Mỗi người đẹp theo một cách riêng.', 'Everyone is beautiful in their own way.') }) + duck({ x: 260, y: 395, s: .7, say: L('Xin lỗi bạn nhé! Mình chơi cùng nhau đi!', 'Sorry! Let us play together!') }) + txt(500, 110, L('⭐ Bài học', '⭐ The lesson'), 44),
      text: L('Bài học: Mỗi người đẹp theo cách riêng. Đừng chê ai khác mình, và hãy tử tế với mọi người.', 'The lesson: Everyone is beautiful in their own way. Do not tease others for being different, and always be kind.') },
  ];

  /* ================= 6. SƯ TỬ VÀ CHUỘT ================= */
  const savanna = (o = {}) => A.scene(Object.assign({ gc: '#e0c46a', gc2: '#cfae4f', groundY: 450 }, o)) + `<g transform="translate(820 460)"><path d="M-8 0 L-6 -110 L6 -110 L8 0 Z" fill="#8a5a34"/><ellipse cx="0" cy="-120" rx="110" ry="26" fill="#6fae4a"/><ellipse cx="0" cy="-134" rx="80" ry="18" fill="#82c25a"/></g>`;
  const ROPES = [[380, 230, 380, 520], [470, 210, 470, 520], [560, 210, 560, 520], [650, 230, 650, 520], [340, 300, 690, 300], [340, 410, 690, 410]];
  const lionMouse = () => [
    { scene: savanna() + lion({ x: 460, y: 540, s: 1.1, sleep: true, say: L('Khò… khò… Ta là vua của rừng xanh…', 'Zzz… zzz… I am the king of the jungle…') }) + mouse({ x: 640, y: 540, s: 1.1, say: L('Ôi, mình chạy nhầm lên mũi ông Sư Tử rồi!', 'Oops, I ran right over Lion\'s nose!') }),
      text: L('Chuyện này đến từ Hy Lạp, do ông Aesop kể. Một hôm, Sư Tử đang ngủ thì một chú Chuột nhỏ chạy ngang qua mũi.', 'This story comes from Greece, told by Aesop. One day, Lion was sleeping when a little Mouse ran right across his nose.') },
    { scene: savanna() + lion({ x: 460, y: 540, s: 1.1, happy: true, say: L('Ha ha! Một con chuột bé tí mà giúp được ta ư? Thôi, ta tha cho.', 'Ha ha! A tiny mouse could help me? All right, I will let you go.') }) + mouse({ x: 580, y: 420, s: 1, say: L('Ông tha cho cháu, mai này cháu sẽ giúp lại ông!', 'Please let me go, and one day I will help you!') }),
      text: L('Sư Tử tóm được Chuột. Chuột xin: "Ông tha cho cháu, mai này cháu sẽ giúp ông." Sư Tử cười, rồi thả Chuột đi.', 'Lion caught Mouse. Mouse said: "Please let me go, and one day I will help you." Lion laughed, and let Mouse go.') },
    { scene: savanna({ sky: 'sunset' }) + lion({ x: 515, y: 540, s: 1.1, roar: true, say: L('Gừm! Ai cứu ta với!', 'Roar! Somebody help me!') }) + `<g stroke="#8a6a3a" stroke-width="7" stroke-linecap="round">${ROPES.map(r => `<path d="M${r[0]} ${r[1]} L${r[2]} ${r[3]}"/>`).join('')}</g>`,
      text: L('Mấy hôm sau, Sư Tử bị mắc vào một tấm lưới. Sư Tử gầm vang, nhưng không thoát ra được.', 'A few days later, Lion got caught in a big net. He roared and roared, but he could not get out.') },
    { scene: () => savanna({ sky: 'sunset' }) + lion({ x: 515, y: 540, s: 1.1, id: 'ln' })
        + ROPES.map((r, i) => `<g class="rope" data-i="${i}"><path d="M${r[0]} ${r[1]} L${r[2]} ${r[3]}" stroke="#8a6a3a" stroke-width="7" stroke-linecap="round"/><circle cx="${(r[0] + r[2]) / 2}" cy="${(r[1] + r[3]) / 2}" r="24" fill="#c9a26a" stroke="#fff" stroke-width="4"/><text x="${(r[0] + r[2]) / 2}" y="${(r[1] + r[3]) / 2 + 8}" text-anchor="middle" font-size="22" class="emo">🪢</text></g>`).join('')
        + `<g id="ms">${mouse({ x: 200, y: 560, s: 1 })}</g>` + txt(500, 80, L('Dây còn: 6', 'Ropes left: 6'), 34, 'rc'),
      text: L('Chuột nghe tiếng gầm, chạy đến ngay. Chuột gặm từng sợi dây bằng hàm răng nhỏ xíu.', 'Mouse heard the roar and came running. She nibbled the ropes one by one with her tiny teeth.'),
      hint: L('Bé chạm vào từng nút dây để Chuột gặm nhé!', 'Tap each knot so Mouse can nibble the rope!'),
      act(svg, done) {
        const ms = svg.querySelector('#ms').firstElementChild;
        let left = ROPES.length, busy = false;
        K.$$('.rope', svg).forEach(rp => K.tap(rp, () => {
          if (busy || rp.dataset.cut) return; busy = true;
          const r = ROPES[+rp.dataset.i], cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2;
          moveTo(ms, cx - 30, cy + 26, 450, () => {
            K.sfx.pop(); K.later(() => K.sfx.pop(), 150);
            rp.dataset.cut = 1; left--;
            tween(400, t => { rp.style.opacity = 1 - t; });
            svg.querySelector('#rc').textContent = L(`Dây còn: ${left}`, `Ropes left: ${left}`);
            busy = false;
            if (left === 0) {
              moveTo(ms, 700, 560, 500);
              svg.querySelector('#ln').outerHTML = lion({ x: 515, y: 540, s: 1.1, happy: true, id: 'ln' });
              K.sfx.win(); K.say(L('Đứt hết dây rồi! Sư Tử được tự do!', 'All the ropes are cut! Lion is free!')); done();
            } else if (left === 3) K.say(L('Còn ba sợi nữa thôi!', 'Only three more!'));
          });
        }));
      } },
    { scene: savanna() + lion({ x: 440, y: 540, s: 1.1, happy: true, say: L('Cảm ơn cháu! Bé nhỏ mà giúp được ta thật!', 'Thank you! You are small, but you really helped me!') }) + mouse({ x: 600, y: 540, s: 1.1, say: L('Cháu đã hứa mà! Mình là bạn nhé!', 'I promised! Let us be friends!') }),
      text: L('Sư Tử cảm ơn Chuột. Từ đó, Sư Tử và Chuột là đôi bạn thân.', 'Lion thanked Mouse. From that day on, Lion and Mouse were best friends.') },
    { scene: savanna() + lion({ x: 420, y: 540, s: 1, happy: true }) + mouse({ x: 560, y: 540, s: 1 }) + txt(500, 110, L('⭐ Bài học', '⭐ The lesson'), 44),
      text: L('Bài học: Hãy tử tế với cả những người nhỏ bé. Ai cũng có thể giúp mình, dù nhỏ hay lớn.', 'The lesson: Be kind to everyone, even the smallest. Anyone can help you, big or small.') },
  ];

  /* ================= 7. CÔ BÉ TÓC VÀNG VÀ BA CHÚ GẤU ================= */
  const room = () => `<rect width="1000" height="600" fill="#f8e6c8"/><rect y="460" width="1000" height="140" fill="#c9a06a"/><path d="M0 460 H1000" stroke="#a87e4a" stroke-width="6"/><rect x="780" y="90" width="150" height="120" rx="8" fill="#bfe6ff" stroke="#8a5a34" stroke-width="8"/>`;
  const bearFamily = (y = 540, o = {}) => bear(Object.assign({ x: 560, y, s: 1.15, acc: 'hat' }, o.papa || {})) + bear(Object.assign({ x: 720, y, s: 1, acc: 'bow' }, o.mama || {})) + bear(Object.assign({ x: 850, y, s: .7, acc: 'baby' }, o.baby || {}));
  /** trang thử 3 món: items = [{x,s,art(broken?)}], lines = 3 câu (to/vừa/nhỏ), câu cuối khi thử món nhỏ */
  function tryThree(svg, done, lines, onSmall) {
    const tried = new Set();
    K.$$('.try3', svg).forEach(g => K.tap(g, () => {
      const i = +g.dataset.i; K.sfx.tap(); K.wiggle(g);
      moveTo(svg.querySelector('#gl').firstElementChild, [300, 500, 700][i] - 110, 560, 500);
      K.say(lines[i], { onend: () => { if (i === 2 && onSmall) onSmall(g); } });
      tried.add(i);
      if (tried.size === 3) K.later(done, 400);
    }));
  }
  const goldilocksTale = () => [
    { scene: A.scene({ back: forestBack() }) + cottage(500, 470, 1) + bearFamily(560, { papa: { say: L('Cháo nóng quá, mình đi dạo một vòng cho cháo nguội nhé.', 'The porridge is too hot. Let us go for a walk while it cools.') }, mama: { say: L('Đi dạo vui quá!', 'A walk will be lovely!') }, baby: { say: L('Con muốn đi!', 'I want to go!') } }).replace(/translate\(560 /, 'translate(200 ').replace(/translate\(720 /, 'translate(320 ').replace(/translate\(850 /, 'translate(420 '),
      text: L('Chuyện này đến từ nước Anh. Trong rừng có nhà của ba chú gấu: gấu bố to, gấu mẹ vừa, và gấu con nhỏ. Cháo nóng quá, cả nhà đi dạo cho cháo nguội.', 'This story comes from England. In the forest lived three bears: big Papa Bear, middle-sized Mama Bear, and little Baby Bear. Their porridge was too hot, so they went for a walk.') },
    { scene: A.scene({ back: forestBack(1) }) + cottage(600, 470, 1) + goldi(300, 545, { mood: 'wow' }, L('Ồ, ngôi nhà xinh quá! Mình vào xem…', 'Oh, what a pretty house! I will take a look…')),
      text: L('Một cô bé tóc vàng đi lạc vào rừng, thấy ngôi nhà. Cô bé quên xin phép, tự mở cửa đi vào.', 'A girl with golden hair got lost in the forest and found the house. She forgot to ask, and walked right in.') },
    { scene: () => room() + `<rect x="160" y="400" width="680" height="24" rx="10" fill="#a8703f"/><rect x="200" y="424" width="20" height="100" fill="#8a5a2a"/><rect x="780" y="424" width="20" height="100" fill="#8a5a2a"/>`
        + [[300, 1.3, true, false], [500, 1, false, true], [700, .75, true, false]].map(([x, s, st, cold], i) => `<g class="try3" data-i="${i}">${bowlArt(x, 400, s, st, cold)}${hit(x - 70, 300, 140, 110)}</g>`).join('')
        + `<g id="gl">${goldi(150, 560, { s: .9 })}</g>`,
      text: L('Trên bàn có ba bát cháo: bát to, bát vừa, bát nhỏ.', 'On the table were three bowls of porridge: a big one, a middle-sized one, and a small one.'),
      hint: L('Bé chạm vào từng bát cháo để nếm thử nhé!', 'Tap each bowl to taste it!'),
      act(svg, done) { tryThree(svg, done, [L('Bát to: ối, nóng quá!', 'The big bowl: ouch, too hot!'), L('Bát vừa: nguội quá!', 'The middle bowl: too cold!'), L('Bát nhỏ: vừa ăn! Cô bé ăn hết sạch.', 'The small bowl: just right! She ate it all up.')], g => { const b = g.querySelector('ellipse'); if (b) b.setAttribute('fill', '#e6eef8'); }); } },
    { scene: () => room() + [[300, 1.4], [500, 1], [700, .7]].map(([x, s], i) => `<g class="try3" data-i="${i}"><g class="chair">${chairArt(x, 470, s)}</g>${hit(x - 70, 470 - 150 * s, 140, 150 * s + 10)}</g>`).join('') + `<g id="gl">${goldi(150, 560, { s: .9 })}</g>`,
      text: L('Cô bé thấy ba cái ghế: ghế to, ghế vừa, ghế nhỏ.', 'Then she saw three chairs: a big chair, a middle-sized chair, and a small chair.'),
      hint: L('Bé chạm vào từng cái ghế để ngồi thử nhé!', 'Tap each chair to try sitting on it!'),
      act(svg, done) { tryThree(svg, done, [L('Ghế to: cao quá, trèo không lên!', 'The big chair: too high to climb!'), L('Ghế vừa: mềm quá, lún mất!', 'The middle chair: too soft, she sank right in!'), L('Ghế nhỏ: vừa quá!… Rắc! Ối, ghế gãy mất rồi!', 'The small chair: just right!… Crack! Oops, the chair broke!')], g => { g.querySelector('.chair').innerHTML = chairArt(700, 470, .7, true); K.sfx.thump(); }); } },
    { scene: () => room() + [[300, 1.2, '#4fa3ff'], [520, .95, '#ff8fc0'], [760, .7, '#ffc63d']].map(([x, s, c], i) => `<g class="try3" data-i="${i}">${bedArt(x, 470, s, c)}${hit(x - 100 * s, 470 - 90 * s, 200 * s, 100 * s)}</g>`).join('') + `<g id="gl">${goldi(150, 560, { s: .9 })}</g><g id="zz"></g>`,
      text: L('Cô bé buồn ngủ, đi vào phòng ngủ có ba cái giường.', 'She felt sleepy and went into the bedroom with three beds.'),
      hint: L('Bé chạm vào từng cái giường để nằm thử nhé!', 'Tap each bed to try it!'),
      act(svg, done) { tryThree(svg, done, [L('Giường to: cứng quá!', 'The big bed: too hard!'), L('Giường vừa: mềm quá!', 'The middle bed: too soft!'), L('Giường nhỏ: vừa quá! Cô bé ngủ say.', 'The small bed: just right! She fell fast asleep.')], () => { svg.querySelector('#zz').innerHTML = zzz(760, 360); }); } },
    { scene: room() + bedArt(300, 470, .8, '#ffc63d') + goldi(300, 430, { s: .55, mood: 'wow' }, L('Ối! Ba chú gấu!', 'Oh! Three bears!'))
        + bearFamily(560, { papa: { wow: true, say: L('Ai đã ăn cháo của ta?', 'Who has been eating my porridge?') }, mama: { wow: true, say: L('Ai đã ngồi ghế của ta?', 'Who has been sitting in my chair?') }, baby: { sad: true, say: L('Ai làm gãy ghế của con, còn ngủ trên giường của con nữa!', 'Who broke my chair, and is sleeping in my bed!') } }),
      text: L('Ba chú gấu về nhà. "Ai đã ăn cháo? Ai đã ngồi ghế? Ai đang ngủ trên giường của con?" Cô bé tỉnh dậy, giật mình.', 'The three bears came home. "Who ate the porridge? Who sat in the chairs? Who is sleeping in my bed?" The girl woke up with a start.') },
    { scene: room() + goldi(300, 560, { arms: 'hug' }, L('Cháu xin lỗi! Cháu đã vào nhà mà không xin phép.', 'I am sorry! I came into your house without asking.'))
        + bearFamily(560, { papa: { say: L('Không sao, lần sau cháu nhớ gõ cửa nhé!', 'That is all right. Next time, please knock first!') }, mama: { say: L('Mình cùng nấu cháo mới nào!', 'Let us make some new porridge together!') }, baby: { say: L('Bạn giúp mình sửa ghế nhé!', 'Will you help me fix my chair?') } }) + chairArt(450, 560, .6),
      text: L('Cô bé xin lỗi ba chú gấu, rồi giúp gấu con sửa ghế. Từ đó, cô bé và ba chú gấu trở thành bạn.', 'The girl said sorry to the bears, and helped Baby Bear fix his chair. From then on, they were all friends.') },
    { scene: A.scene({ back: forestBack() }) + cottage(720, 470, .8) + goldi(330, 545, { mood: 'happy', arms: 'wave' }, L('Gõ cửa, xin phép trước nhé!', 'Knock and ask first!')) + bear({ x: 480, y: 545, s: .7, acc: 'baby', say: L('Hẹn gặp lại bạn!', 'See you soon!') }) + txt(500, 110, L('⭐ Bài học', '⭐ The lesson'), 44),
      text: L('Bài học: Xin phép trước khi vào nhà hay dùng đồ của người khác. Làm sai thì nói lời xin lỗi.', 'The lesson: Ask first before going into someone\'s home or using their things. If you make a mistake, say sorry.') },
  ];

  /* ================= đăng ký chủ đề ================= */
  const crop = (inner, vb) => ({ thumb: inner, thumbVb: vb });
  const TALES = [
    { id: 'tortoise', emoji: '🐢', title: L('Rùa và Thỏ', 'The Tortoise and the Hare'), pages: tortoiseHare, win: L('Rùa chậm mà chắc đã về đích!', 'Slow and steady wins the race!'),
      ...crop(A.scene({}) + hare({ x: 380, y: 520, s: 1.2, laugh: true }) + tortoise({ x: 620, y: 525, s: 1.2 }), '200 250 600 380') },
    { id: 'pigs', emoji: '🐷', title: L('Ba chú heo con', 'The Three Little Pigs'), pages: threePigs, win: L('Nhà gạch vững chắc, ba chú heo an toàn!', 'The brick house stood strong, and the pigs were safe!'),
      ...crop(A.scene({ groundY: 440 }) + brickHouse(640, 470) + pig({ x: 360, y: 560, k: PIGK[0] }) + pig({ x: 470, y: 560, k: PIGK[2] }), '220 230 600 380') },
    { id: 'jack', emoji: '🫘', title: L('Jack và cây đậu thần', 'Jack and the Beanstalk'), pages: jackTale, win: L('Cây đậu thần cao tận mây xanh!', 'The magic beanstalk reached the clouds!'),
      ...crop(A.scene({ groundY: 470 }) + `<path d="${beanstalkPath}" stroke="#3f9a3a" stroke-width="22" fill="none" stroke-linecap="round"/>` + beanLeaves(true) + jack(380, 545), '200 60 600 520') },
    { id: 'redhood', emoji: '🧺', title: L('Cô bé quàng khăn đỏ', 'Little Red Riding Hood'), pages: redHoodTale, win: L('Khăn Đỏ và bà an toàn rồi!', 'Red Riding Hood and Grandma are safe!'),
      ...crop(A.scene({ back: forestBack() }) + redHood(420, 545, { arms: 'hold', hold: basket, holdAt: '34 -60' }) + wolf({ x: 640, y: 550, s: .9, flip: true }), '220 230 600 380') },
    { id: 'duckling', emoji: '🦢', title: L('Vịt con xấu xí', 'The Ugly Duckling'), pages: ducklingTale, win: L('Vịt con xám hoá ra là thiên nga!', 'The grey duckling was a swan all along!'),
      ...crop(A.scene({ groundY: 380 }) + `<rect x="0" y="400" width="1000" height="200" fill="#5fb8e8"/>` + duck({ x: 380, y: 395, s: 1.2, grey: true }) + swan({ x: 620, y: 480, s: 1.2 }), '220 220 600 380') },
    { id: 'lionmouse', emoji: '🦁', title: L('Sư tử và chuột', 'The Lion and the Mouse'), pages: lionMouse, win: L('Chuột nhỏ đã cứu Sư Tử!', 'The little mouse saved the lion!'),
      ...crop(savanna() + lion({ x: 440, y: 540, s: 1.1, happy: true }) + mouse({ x: 610, y: 540, s: 1.4 }), '220 230 600 380') },
    { id: 'goldilocks', emoji: '🐻', title: L('Cô bé tóc vàng và ba chú gấu', 'Goldilocks and the Three Bears'), pages: goldilocksTale, win: L('Cô bé và ba chú gấu thành bạn rồi!', 'Goldilocks and the bears became friends!'),
      ...crop(room() + goldi(300, 545) + bearFamily(545).replace(/translate\(560 /, 'translate(470 ').replace(/translate\(720 /, 'translate(610 ').replace(/translate\(850 /, 'translate(720 '), '200 240 620 380') },
  ];

  const cover = (() => {
    const globe = `<g transform="translate(150 105)"><circle r="78" fill="#4fa3ff"/><path d="M-50 -40 q20 -20 40 -6 q10 20 -10 30 q-20 6 -30 24 q-14 -16 0 -48 Z M10 -60 q30 0 44 20 q-10 14 -30 8 q-16 -6 -14 -28 Z M20 10 q26 -6 40 14 q-6 30 -30 34 q-16 -20 -10 -48 Z M-40 30 q16 4 18 24 q-14 8 -24 -6 Z" fill="#6fce6a"/><ellipse cx="-24" cy="-40" rx="24" ry="12" fill="#fff" opacity=".25"/></g>`;
    return `<rect width="300" height="200" fill="#cfe8ff"/><rect y="150" width="300" height="50" fill="#9ad46f"/>${globe}`
      + `<g transform="translate(0 0)">${tortoise({ x: 54, y: 190, s: .42, still: true })}${pig({ x: 250, y: 192, s: .5, k: '#ffc63d', still: true })}${redHood(205, 194, { s: .38, mood: 'happy' })}${duck({ x: 110, y: 192, s: .5, still: true })}</g>`;
  })();

  K.module({
    id: 'world', title: L('Cổ Tích Thế Giới', 'World Fairy Tales'), emoji: '🌍', col: 'blue',
    desc: L('Rùa và Thỏ, Ba chú heo con, Vịt con xấu xí…', 'Tortoise and Hare, Three Little Pigs, Ugly Duckling…'),
    intro: L('Cổ tích thế giới! Những câu chuyện từ khắp nơi trên Trái Đất. Bé muốn nghe chuyện nào?', 'World fairy tales! Stories from all around the Earth. Which one would you like to hear?'),
    cover,
    items: TALES.map(t => ({
      id: t.id, title: t.title, emoji: t.emoji, thumb: t.thumb, thumbVb: t.thumbVb,
      run(stage) { K.story(stage, { pages: t.pages(), onEnd: () => K.win(t.win) }); },
    })),
  });
})();
