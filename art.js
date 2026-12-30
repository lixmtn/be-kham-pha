'use strict';
/* Bé Khám Phá — thư viện hình vẽ SVG (nhân vật, con vật, cảnh vật).
   Mọi hàm trả về chuỗi SVG. Nhân vật đứng tại gốc toạ độ (chân ở y=0), cao ~200 khi s=1.
   Dùng chung: ART.person(), ART.bird(), ART.sky()... ghép vào <svg viewBox="0 0 1000 600">. */

const ART = (() => {
  const T = (x = 0, y = 0, s = 1, flip = false) => `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`;
  const attrs = o => (o.id ? ` id="${o.id}"` : '') + (o.cls ? ` class="${o.cls}"` : '') + (o.data ? Object.entries(o.data).map(([k, v]) => ` data-${k}="${String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`).join('') : '');
  const wrap = (o, inner) => `<g${attrs(o)} transform="${T(o.x, o.y, o.s ?? 1, o.flip)}"><g class="bob">${inner}</g></g>`;
  const SKIN = { light: '#f8d5b8', mid: '#f0c09a', tan: '#d9a27a', dark: '#a8714f' };

  /* ---------------- người ---------------- */
  function hairBack(h, c) {
    switch (h) {
      case 'long': return `<path d="M-42 -160 Q-46 -90 -30 -86 L30 -86 Q46 -90 42 -160 Z" fill="${c}"/>`;
      case 'pigtails': return `<circle cx="-46" cy="-140" r="15" fill="${c}"/><circle cx="46" cy="-140" r="15" fill="${c}"/><path d="M-50 -128 q-10 20 -2 34" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M50 -128 q10 20 2 34" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
      case 'wig': return `<g fill="${c}"><circle cx="-44" cy="-140" r="17"/><circle cx="-46" cy="-116" r="16"/><circle cx="-40" cy="-94" r="14"/><circle cx="44" cy="-140" r="17"/><circle cx="46" cy="-116" r="16"/><circle cx="40" cy="-94" r="14"/></g>`;
      case 'braid': return `<path d="M34 -150 Q60 -110 44 -70" stroke="${c}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
      default: return '';
    }
  }
  function hairFront(h, c) {
    switch (h) {
      case 'short': return `<path d="M-41 -152 Q-42 -196 0 -194 Q42 -196 41 -152 Q30 -170 0 -172 Q-24 -172 -41 -152 Z" fill="${c}"/>`;
      case 'long': case 'braid': return `<path d="M-42 -146 Q-44 -198 0 -196 Q44 -198 42 -146 Q36 -170 10 -174 Q-2 -160 -26 -166 Q-36 -160 -42 -146 Z" fill="${c}"/>`;
      case 'pigtails': return `<path d="M-41 -150 Q-42 -196 0 -195 Q42 -196 41 -150 Q28 -176 0 -174 Q-28 -176 -41 -150 Z" fill="${c}"/><circle cx="-46" cy="-140" r="6" fill="#ff6fa8"/><circle cx="46" cy="-140" r="6" fill="#ff6fa8"/>`;
      case 'bun': return `<circle cx="0" cy="-196" r="16" fill="${c}"/><path d="M-41 -150 Q-42 -194 0 -193 Q42 -194 41 -150 Q30 -172 0 -174 Q-30 -172 -41 -150 Z" fill="${c}"/>`;
      case 'topknot': return `<circle cx="0" cy="-196" r="11" fill="${c}"/><path d="M-41 -150 Q-42 -194 0 -193 Q42 -194 41 -150 Q30 -168 0 -170 Q-30 -168 -41 -150 Z" fill="${c}"/>`;
      case 'wig': return `<path d="M-42 -150 Q-44 -198 0 -197 Q44 -198 42 -150 Q30 -176 0 -178 Q-30 -176 -42 -150 Z" fill="${c}"/>`;
      case 'wild': return `<g fill="${c}"><path d="M-40 -150 l-18 -10 l12 -6 l-16 -16 l18 2 l-6 -20 l20 10 l6 -18 l14 16 l12 -18 l8 20 l18 -12 l-2 20 l20 -4 l-12 16 l18 8 l-20 6 Q24 -178 0 -178 Q-26 -176 -40 -150 Z"/></g>`;
      case 'bald': return `<path d="M-41 -146 Q-46 -164 -36 -170 L-32 -146 Z M41 -146 Q46 -164 36 -170 L32 -146 Z" fill="${c}"/>`;
      case 'curly': return `<g fill="${c}"><circle cx="-30" cy="-180" r="14"/><circle cx="-10" cy="-192" r="15"/><circle cx="12" cy="-192" r="15"/><circle cx="32" cy="-180" r="14"/><circle cx="-40" cy="-160" r="11"/><circle cx="40" cy="-160" r="11"/></g>`;
      case 'side': return `<path d="M-41 -150 Q-44 -196 4 -194 Q44 -192 41 -150 Q40 -170 18 -176 Q-10 -164 -41 -150 Z" fill="${c}"/>`;
      case 'baby': return `<path d="M-4 -190 q6 -16 14 -6 q-8 -2 -6 8 Z" fill="${c}"/>`;
      default: return '';
    }
  }
  function hat(h) {
    switch (h) {
      case 'nonla': return `<path d="M-70 -168 L0 -226 L70 -168 Q0 -156 -70 -168 Z" fill="#f2d27a" stroke="#c9a54a" stroke-width="3"/><path d="M-30 -186 L0 -212 M30 -186 L0 -212" stroke="#d8b65a" stroke-width="2"/>`;
      case 'khan': return `<path d="M-42 -168 Q-44 -200 0 -202 Q44 -200 42 -168 Q0 -178 -42 -168 Z" fill="#2f3a74"/><path d="M-40 -186 Q0 -194 40 -186" stroke="#4b58a0" stroke-width="4" fill="none"/>`;
      case 'crown': return `<path d="M-30 -186 L-30 -214 L-15 -200 L0 -222 L15 -200 L30 -214 L30 -186 Z" fill="#ffc63d" stroke="#e3a514" stroke-width="3"/><circle cx="0" cy="-200" r="4" fill="#ff5d73"/>`;
      case 'laurel': return `<path d="M-40 -170 Q-44 -196 -18 -200" stroke="#5fae4f" stroke-width="8" fill="none" stroke-dasharray="7 4" stroke-linecap="round"/><path d="M40 -170 Q44 -196 18 -200" stroke="#5fae4f" stroke-width="8" fill="none" stroke-dasharray="7 4" stroke-linecap="round"/>`;
      case 'helmet': return `<path d="M-44 -160 Q-46 -204 0 -206 Q46 -204 44 -160 Z" fill="#7d8796" stroke="#59616e" stroke-width="3"/><path d="M0 -206 L0 -228" stroke="#e85d5d" stroke-width="8" stroke-linecap="round"/>`;
      case 'flower': return `<g transform="translate(28 -186)"><circle r="6" fill="#ffc63d"/><circle cx="-8" r="6" fill="#ff8fc0"/><circle cx="8" r="6" fill="#ff8fc0"/><circle cy="-8" r="6" fill="#ff8fc0"/><circle cy="8" r="6" fill="#ff8fc0"/></g>`;
      case 'scarf': return `<path d="M-44 -156 Q-44 -204 0 -204 Q44 -204 44 -156 Q30 -180 0 -182 Q-30 -180 -44 -156 Z" fill="#9a7bff"/>`;
      case 'top': return `<rect x="-26" y="-236" width="52" height="44" rx="4" fill="#3a3346"/><rect x="-40" y="-196" width="80" height="8" rx="4" fill="#3a3346"/>`;
      default: return '';
    }
  }
  function face(mood, o) {
    const ey = -150;
    let eyes = `<ellipse cx="-14" cy="${ey}" rx="4.5" ry="6" fill="#2b2238"/><ellipse cx="14" cy="${ey}" rx="4.5" ry="6" fill="#2b2238"/><circle cx="-12.5" cy="${ey - 2}" r="1.6" fill="#fff"/><circle cx="15.5" cy="${ey - 2}" r="1.6" fill="#fff"/>`;
    if (mood === 'sleep') eyes = `<path d="M-19 ${ey} q5 4 10 0 M9 ${ey} q5 4 10 0" stroke="#2b2238" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (mood === 'happy') eyes = `<path d="M-19 ${ey + 2} q5 -7 10 0 M9 ${ey + 2} q5 -7 10 0" stroke="#2b2238" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    const brows = mood === 'angry' ? `<path d="M-22 -164 l14 5 M22 -164 l-14 5" stroke="#2b2238" stroke-width="3.5" stroke-linecap="round"/>`
      : mood === 'sad' ? `<path d="M-22 -160 l12 -4 M22 -160 l-12 -4" stroke="#2b2238" stroke-width="3" stroke-linecap="round"/>` : '';
    const mouth = {
      smile: `<path d="M-10 -132 Q0 -122 10 -132" stroke="#8a3b3b" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
      happy: `<path d="M-12 -134 Q0 -116 12 -134 Z" fill="#c84a4a"/>`,
      open: `<ellipse cx="0" cy="-128" rx="8" ry="9" fill="#a83b3b"/>`,
      wow: `<ellipse cx="0" cy="-127" rx="6" ry="8" fill="#a83b3b"/>`,
      sad: `<path d="M-9 -126 Q0 -134 9 -126" stroke="#8a3b3b" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
      angry: `<path d="M-10 -126 Q0 -132 10 -126" stroke="#8a3b3b" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
      sleep: `<path d="M-6 -130 h12" stroke="#8a3b3b" stroke-width="3" stroke-linecap="round"/>`,
    }[mood] || '';
    const cheeks = o.cheeks === false ? '' : `<circle cx="-24" cy="-136" r="7" fill="#ff8f8f" opacity=".45"/><circle cx="24" cy="-136" r="7" fill="#ff8f8f" opacity=".45"/>`;
    const glasses = o.glasses ? `<g stroke="#3a2d5f" stroke-width="3" fill="#ffffff40"><circle cx="-15" cy="${ey}" r="11"/><circle cx="15" cy="${ey}" r="11"/><path d="M-4 ${ey} h8" /></g>` : '';
    const stache = o.stache ? `<path d="M-16 -136 Q-8 -144 0 -138 Q8 -144 16 -136 Q8 -134 0 -136 Q-8 -134 -16 -136 Z" fill="${o.bc || o.hc || '#3a2a20'}"/>` : '';
    return eyes + brows + cheeks + mouth + stache + glasses;
  }
  function beard(o) {
    if (!o.beard) return '';
    const c = o.bc || o.hc || '#3a2a20';
    if (o.beard === 'long') return `<path d="M-30 -140 Q-30 -84 0 -74 Q30 -84 30 -140 Q20 -118 0 -118 Q-20 -118 -30 -140 Z" fill="${c}"/>`;
    return `<path d="M-34 -146 Q-34 -104 0 -100 Q34 -104 34 -146 Q24 -122 0 -122 Q-24 -122 -34 -146 Z" fill="${c}"/>`;
  }
  function arm(side, pose, c, skin) {
    const sx = side * 26, sy = -102;
    const P = {
      down: [side * 36, -62], up: [side * 44, -186], wave: [side * 54, -160], out: [side * 70, -100],
      hold: [side * 30, -80], hip: [side * 44, -74], point: [side * 78, -120], hug: [side * -8, -84],
    };
    const p = typeof pose === 'object' ? pose[side < 0 ? 0 : 1] : pose;
    const [hx, hy] = P[p] || P.down;
    const mx = (sx + hx) / 2 + side * 8, my = (sy + hy) / 2;
    return `<path d="M${sx} ${sy} Q${mx} ${my} ${hx} ${hy}" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="9" fill="${skin}"/>`;
  }
  function body(o) {
    const t = o.top, b = o.bottom, st = o.style;
    const legs = `<rect x="-17" y="-44" width="13" height="40" rx="6" fill="${b}"/><rect x="4" y="-44" width="13" height="40" rx="6" fill="${b}"/><ellipse cx="-12" cy="-3" rx="12" ry="6" fill="#4a3a33"/><ellipse cx="12" cy="-3" rx="12" ry="6" fill="#4a3a33"/>`;
    switch (st) {
      case 'dress': return legs + `<path d="M-26 -112 Q0 -120 26 -112 L44 -36 Q0 -28 -44 -36 Z" fill="${t}"/><path d="M-26 -112 Q0 -104 26 -112" stroke="#fff6" stroke-width="4" fill="none"/>`;
      case 'aodai': return legs + `<path d="M-24 -112 Q0 -120 24 -112 L30 -40 L6 -16 L0 -60 L-6 -16 L-30 -40 Z" fill="${t}"/><path d="M-8 -116 L0 -104 L8 -116" stroke="${o.trim || '#ffc63d'}" stroke-width="3" fill="none"/>`;
      case 'robe': return `<path d="M-26 -112 Q0 -120 26 -112 L40 -4 Q0 4 -40 -4 Z" fill="${t}"/><path d="M0 -114 L-8 -60" stroke="${o.trim || '#0002'}" stroke-width="4"/><rect x="-28" y="-72" width="56" height="8" rx="4" fill="${o.belt || '#0003'}"/>`;
      case 'coat': return legs + `<path d="M-27 -112 Q0 -120 27 -112 L32 -34 L-32 -34 Z" fill="${t}"/><path d="M-10 -114 L0 -86 L10 -114 Z" fill="#fff"/><path d="M0 -86 L0 -36" stroke="#0002" stroke-width="3"/><circle cx="6" cy="-74" r="3" fill="#0003"/><circle cx="6" cy="-56" r="3" fill="#0003"/>`;
      case 'labcoat': return legs + `<path d="M-28 -112 Q0 -120 28 -112 L34 -26 L-34 -26 Z" fill="#fbfbff" stroke="#d9d6ea" stroke-width="2"/><path d="M-10 -114 L0 -90 L10 -114 Z" fill="${t}"/><path d="M0 -90 L0 -28" stroke="#d9d6ea" stroke-width="3"/><rect x="10" y="-82" width="14" height="10" rx="2" fill="none" stroke="#d9d6ea" stroke-width="2"/>`;
      case 'nau': return legs + `<path d="M-26 -112 Q0 -120 26 -112 L30 -44 L-30 -44 Z" fill="${t}"/><path d="M-26 -112 Q0 -104 26 -112" stroke="#0002" stroke-width="3" fill="none"/><rect x="-30" y="-52" width="60" height="8" rx="4" fill="${o.belt || '#c9a54a'}"/>`;
      case 'armor': return legs + `<path d="M-28 -112 Q0 -122 28 -112 L32 -40 L-32 -40 Z" fill="#7d8796"/><path d="M-20 -100 h40 M-22 -84 h44 M-24 -68 h48 M-26 -52 h52" stroke="#59616e" stroke-width="3"/><path d="M-28 -110 L-50 -40 L-30 -44 Z" fill="${t}"/>`;
      case 'baby': return `<ellipse cx="0" cy="-70" rx="34" ry="44" fill="${t}"/><ellipse cx="-12" cy="-22" rx="12" ry="10" fill="${o.skin}"/><ellipse cx="12" cy="-22" rx="12" ry="10" fill="${o.skin}"/>`;
      default: return legs + `<path d="M-26 -112 Q0 -120 26 -112 L28 -42 L-28 -42 Z" fill="${t}"/><path d="M-12 -114 Q0 -104 12 -114" stroke="#0002" stroke-width="3" fill="none"/>`;
    }
  }
  /** person({ skin, hair, hc, top, bottom, style, hat, beard, stache, glasses, mood, arms, hold, x, y, s, flip, cls, id })
      style: shirt|dress|aodai|robe|coat|labcoat|nau|armor|baby; hair: short|long|pigtails|bun|topknot|wig|wild|bald|curly|side|braid|baby
      hat: nonla|khan|crown|laurel|helmet|flower|scarf|top; mood: smile|happy|open|wow|sad|angry|sleep
      arms: down|up|wave|out|hold|hip|point|hug hoặc [trái, phải]; hold = chuỗi SVG cầm ở tay phải */
  function person(o = {}) {
    o = Object.assign({ skin: SKIN.light, hair: 'short', hc: '#2b1d14', top: '#e85d5d', bottom: '#3b4a7a', style: 'shirt', mood: 'smile', arms: 'down' }, o);
    if (SKIN[o.skin]) o.skin = SKIN[o.skin];
    const armC = o.style === 'labcoat' ? '#fbfbff' : o.style === 'armor' ? '#7d8796' : o.top;
    const arms = o.style === 'baby' ? '' : arm(-1, o.arms, armC, o.skin) + arm(1, o.arms, armC, o.skin);
    const held = o.hold ? `<g transform="translate(${o.holdAt || '36 -66'})">${o.hold}</g>` : '';
    const inner = `<ellipse cx="0" cy="0" rx="${o.style === 'robe' ? 44 : 34}" ry="7" fill="#0002"/>`
      + hairBack(o.hair, o.hc) + body(o) + arms
      + `<rect x="-9" y="-122" width="18" height="14" fill="${o.skin}"/>`
      + `<circle cx="-40" cy="-148" r="8" fill="${o.skin}"/><circle cx="40" cy="-148" r="8" fill="${o.skin}"/>`
      + `<circle cx="0" cy="-150" r="40" fill="${o.skin}"/>`
      + beard(o) + face(o.mood, o) + hairFront(o.hair, o.hc) + hat(o.hat) + held;
    return wrap(o, inner);
  }

  /* ---------------- con vật ---------------- */
  function bird(o = {}) { // chim to (đại bàng / chim thần), đứng hoặc bay (o.fly)
    const c = o.c || '#c98a3a', w = o.wing || '#a96a24';
    const wing = o.fly
      ? `<path class="flap" d="M-10 -60 Q-80 -150 -140 -110 Q-90 -90 -60 -50 Z" fill="${w}"/><path class="flap r" d="M10 -60 Q80 -150 140 -110 Q90 -90 60 -50 Z" fill="${w}"/>`
      : `<path d="M-6 -70 Q-50 -60 -40 -20 Q-10 -30 -6 -70 Z" fill="${w}"/>`;
    return wrap(o, `<ellipse cx="0" cy="0" rx="40" ry="6" fill="#0002"/>${o.fly ? '' : '<path d="M-10 -14 v14 M10 -14 v14" stroke="#e3a514" stroke-width="5" stroke-linecap="round"/>'}
      <path d="M-40 -40 L-80 -20 L-44 -26 Z" fill="${w}"/>
      <ellipse cx="0" cy="-44" rx="42" ry="32" fill="${c}"/>${wing}
      <circle cx="34" cy="-80" r="24" fill="${o.head || '#f4f0e6'}"/><circle cx="42" cy="-84" r="4.5" fill="#2b2238"/><circle cx="43.5" cy="-86" r="1.5" fill="#fff"/>
      <path d="M54 -80 L76 -72 L54 -66 Z" fill="#ffc63d"/>`);
  }
  function horse(o = {}) { // ngựa (o.iron = ngựa sắt phun lửa)
    const c = o.c || (o.iron ? '#6f7887' : '#b77a45'), m = o.mane || (o.iron ? '#3d4450' : '#6b3e1e');
    const fire = o.fire ? `<g class="fire"><path d="M150 -150 Q200 -170 230 -140 Q200 -150 210 -120 Q180 -140 150 -134 Z" fill="#ff8a3d"/><path d="M152 -146 Q185 -156 200 -138 Q182 -142 186 -128 Q168 -140 152 -138 Z" fill="#ffd24a"/></g>` : '';
    return wrap(o, `<ellipse cx="0" cy="0" rx="90" ry="9" fill="#0002"/>
      <g fill="${c}"><rect x="-64" y="-70" width="16" height="68" rx="7"/><rect x="-36" y="-70" width="16" height="68" rx="7"/><rect x="34" y="-70" width="16" height="68" rx="7"/><rect x="60" y="-70" width="16" height="68" rx="7"/>
      <ellipse cx="4" cy="-86" rx="84" ry="38"/><path d="M60 -110 L104 -176 L140 -170 L150 -138 L120 -130 L96 -84 Z"/></g>
      <path d="M62 -112 Q90 -170 112 -182 L100 -150 L84 -104 Z" fill="${m}"/><path d="M-80 -96 Q-120 -80 -110 -30 Q-96 -70 -76 -76 Z" fill="${m}"/>
      <circle cx="126" cy="-160" r="4.5" fill="#2b2238"/><path d="M112 -180 l4 -16 l8 14 Z" fill="${c}"/>
      <path d="M-66 -2 h20 M-38 -2 h20 M32 -2 h20 M58 -2 h20" stroke="#3a2d2a" stroke-width="6"/>${fire}`);
  }
  function elephant(o = {}) {
    const c = o.c || '#a3a9b8';
    return wrap(o, `<ellipse cx="0" cy="0" rx="90" ry="9" fill="#0002"/>
      <g fill="${c}"><rect x="-60" y="-70" width="24" height="68" rx="10"/><rect x="-26" y="-70" width="24" height="68" rx="10"/><rect x="26" y="-70" width="24" height="68" rx="10"/><rect x="56" y="-70" width="24" height="68" rx="10"/>
      <ellipse cx="0" cy="-90" rx="86" ry="52"/><circle cx="84" cy="-118" r="44"/><path d="M110 -100 Q132 -40 112 -14 Q104 -10 100 -18 Q112 -50 92 -92 Z"/></g>
      <ellipse cx="62" cy="-114" rx="30" ry="38" fill="${o.ear || '#8d93a3'}"/><circle cx="98" cy="-128" r="5" fill="#2b2238"/>
      ${o.tusks ? Array.from({ length: o.tusks }, (_, i) => `<path d="M${100 + i * 2} ${-92 + i * 2} q14 14 30 ${4 - i * 3}" stroke="#fff8e6" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('') : '<path d="M104 -90 q16 14 28 4" stroke="#fff8e6" stroke-width="8" fill="none" stroke-linecap="round"/>'}
      ${o.saddle ? '<path d="M-30 -140 Q0 -160 30 -140 L24 -110 L-24 -110 Z" fill="#e85d5d"/>' : ''}`);
  }
  function rooster(o = {}) {
    return wrap(o, `<ellipse cx="0" cy="0" rx="34" ry="5" fill="#0002"/><path d="M-6 -16 v16 M8 -16 v16" stroke="#e3a514" stroke-width="5" stroke-linecap="round"/>
      ${o.spurs ? Array.from({ length: o.spurs }, (_, i) => `<path d="M${-6 + (i % 2) * 14} ${-6 - Math.floor(i / 2) * 3} l-6 2" stroke="#e3a514" stroke-width="2.5"/>`).join('') : ''}
      <path d="M-30 -50 Q-70 -90 -56 -30 Q-46 -20 -30 -30 Z" fill="#2c7a4b"/><path d="M-30 -50 Q-60 -100 -40 -26" stroke="#e8573c" stroke-width="7" fill="none"/>
      <ellipse cx="0" cy="-36" rx="32" ry="24" fill="${o.c || '#e8873c'}"/><circle cx="22" cy="-64" r="16" fill="${o.c || '#e8873c'}"/>
      <path d="M14 -78 q4 -14 10 -2 q4 -12 10 0 q4 -10 8 2 Z" fill="#e3263c"/><path d="M36 -64 l12 4 l-12 4 Z" fill="#ffc63d"/><circle cx="26" cy="-66" r="3" fill="#2b2238"/><path d="M34 -56 q2 10 -4 10" fill="#e3263c"/>`);
  }
  function fish(o = {}) {
    const c = o.c || '#ffa94d';
    return wrap(o, `<path d="M-40 0 L-70 -24 L-66 24 Z" fill="${o.fin || '#ff7a3d'}"/><ellipse cx="0" cy="0" rx="44" ry="28" fill="${c}"/><path d="M-4 -26 Q8 -46 20 -24" fill="${o.fin || '#ff7a3d'}"/><circle cx="24" cy="-6" r="6" fill="#fff"/><circle cx="26" cy="-6" r="3.5" fill="#2b2238"/><path d="M38 6 q4 4 0 8" stroke="#a84a2a" stroke-width="2.5" fill="none"/><path d="M-10 -14 q8 14 0 28 M4 -16 q8 16 0 32" stroke="#0001" stroke-width="3" fill="none"/>`);
  }
  function turtle(o = {}) {
    return wrap(o, `<ellipse cx="0" cy="0" rx="70" ry="8" fill="#0002"/><g fill="#7bbf5a"><ellipse cx="-44" cy="-8" rx="14" ry="9"/><ellipse cx="44" cy="-8" rx="14" ry="9"/><circle cx="78" cy="-34" r="20"/></g>
      <path d="M-64 -14 Q-60 -80 0 -82 Q60 -80 64 -14 Z" fill="${o.c || '#c9a24a'}"/><path d="M-30 -40 l15 -18 h30 l15 18 l-15 18 h-30 Z" fill="#0001" stroke="#8a6a24" stroke-width="3"/><circle cx="84" cy="-40" r="4" fill="#2b2238"/><path d="M84 -28 q6 2 10 -4" stroke="#2b2238" stroke-width="2.5" fill="none"/>`);
  }
  function dragon(o = {}) { // rồng tiên dễ thương, dáng uốn lượn
    const c = o.c || '#3fbf7f', d = o.d || '#2a9d64';
    return wrap(o, `<path d="M-160 -40 Q-120 -110 -60 -60 Q0 -10 50 -70 Q90 -120 130 -90" stroke="${c}" stroke-width="38" fill="none" stroke-linecap="round"/>
      <path d="M-160 -40 Q-120 -110 -60 -60 Q0 -10 50 -70 Q90 -120 130 -90" stroke="${o.belly || '#ffe49a'}" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="2 14" transform="translate(0 10)"/>
      <path d="M-150 -60 l10 -24 l10 18 l12 -26 l8 22 M-60 -84 l10 -22 l10 20 M40 -96 l10 -22 l10 20" stroke="${d}" stroke-width="7" fill="none" stroke-linejoin="round"/>
      <path d="M-176 -36 l-26 -10 l10 20 Z" fill="${d}"/>
      <ellipse cx="156" cy="-104" rx="42" ry="32" fill="${c}"/><path d="M180 -96 q22 0 24 14 q-14 6 -30 -2" fill="${c}"/>
      <path d="M140 -132 l-10 -30 l18 22 M162 -134 l2 -32 l10 28" stroke="#ffc63d" stroke-width="6" stroke-linecap="round" fill="none"/>
      <circle cx="166" cy="-112" r="6" fill="#2b2238"/><circle cx="168" cy="-114" r="2" fill="#fff"/>
      <path d="M196 -84 q20 10 30 34 M190 -82 q10 18 6 40" stroke="${d}" stroke-width="3" fill="none"/>`);
  }
  function egg(o = {}) {
    const crack = o.crack ? `<path d="M-22 -40 l10 8 l8 -10 l10 10 l8 -8 l8 6" stroke="#8a6a24" stroke-width="3" fill="none"/>` : '';
    return wrap(o, `<ellipse cx="0" cy="-36" rx="28" ry="36" fill="${o.c || '#fff5d6'}" stroke="#e6d39a" stroke-width="3"/><ellipse cx="-10" cy="-52" rx="7" ry="10" fill="#fff" opacity=".7"/>${crack}`);
  }
  function buffalo(o = {}) {
    return wrap(o, `<ellipse cx="0" cy="0" rx="86" ry="8" fill="#0002"/><g fill="#5d5a66"><rect x="-56" y="-60" width="18" height="58" rx="8"/><rect x="-26" y="-60" width="18" height="58" rx="8"/><rect x="28" y="-60" width="18" height="58" rx="8"/><rect x="54" y="-60" width="18" height="58" rx="8"/><ellipse cx="0" cy="-80" rx="80" ry="40"/><ellipse cx="94" cy="-90" rx="30" ry="26"/></g>
      <path d="M78 -110 Q60 -150 96 -150 M108 -110 Q130 -150 96 -152" stroke="#d9d0bf" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="102" cy="-96" r="4" fill="#fff"/><ellipse cx="112" cy="-78" rx="12" ry="8" fill="#7a7684"/>`);
  }

  /* ---------------- cảnh vật ---------------- */
  function sky(kind = 'day', w = 1000, h = 600) {
    const g = { day: ['#9fd8ff', '#dff3ff'], sunset: ['#ffb38a', '#ffe7b8'], night: ['#1c1f4a', '#3a3f7a'], dawn: ['#c7b8ff', '#ffe3ef'], sea: ['#8fd6ff', '#e6f8ff'], storm: ['#6b7898', '#aab4c8'], space: ['#0b0d2a', '#1f2457'] }[kind] || ['#9fd8ff', '#dff3ff'];
    const id = 'sk' + kind;
    let stars = '';
    if (kind === 'night' || kind === 'space') {
      let seed = 7; const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      for (let i = 0; i < (kind === 'space' ? 90 : 50); i++) stars += `<circle class="tw" style="animation-delay:${(r() * 3).toFixed(2)}s" cx="${(r() * w).toFixed(0)}" cy="${(r() * h * (kind === 'space' ? 1 : 0.7)).toFixed(0)}" r="${(r() * 2 + 0.8).toFixed(1)}" fill="#fff"/>`;
    }
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset="1" stop-color="${g[1]}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${id})"/>${stars}`;
  }
  const ground = (y = 470, c = '#8fd16a', c2 = '#6fb84d', w = 1000, h = 600) =>
    `<path d="M0 ${y} Q${w * 0.25} ${y - 26} ${w * 0.5} ${y} T${w} ${y} V${h} H0 Z" fill="${c}"/><path d="M0 ${y + 40} Q${w * 0.3} ${y + 20} ${w * 0.6} ${y + 44} T${w} ${y + 36} V${h} H0 Z" fill="${c2}"/>`;
  const sea = (y = 440, w = 1000, h = 600) =>
    `<rect x="0" y="${y}" width="${w}" height="${h - y}" fill="#4fb3e8"/><path class="wave" d="M-60 ${y + 10} q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" stroke="#bfe9ff" stroke-width="6" fill="none"/><path class="wave w2" d="M-60 ${y + 50} q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" stroke="#8fd3f5" stroke-width="5" fill="none"/>`;
  const sun = (x = 860, y = 100, r = 50) => `<g class="spin-slow" style="transform-origin:${x}px ${y}px"><g stroke="#ffc63d" stroke-width="7" stroke-linecap="round">${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<path d="M${x + Math.cos(a) * (r + 12)} ${y + Math.sin(a) * (r + 12)} L${x + Math.cos(a) * (r + 30)} ${y + Math.sin(a) * (r + 30)}"/>`; }).join('')}</g></g><circle cx="${x}" cy="${y}" r="${r}" fill="#ffd84a"/><circle cx="${x - 16}" cy="${y - 6}" r="5" fill="#a86a14"/><circle cx="${x + 16}" cy="${y - 6}" r="5" fill="#a86a14"/><path d="M${x - 14} ${y + 14} Q${x} ${y + 26} ${x + 14} ${y + 14}" stroke="#a86a14" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const moon = (x = 860, y = 100, r = 44) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff4c2"/><circle cx="${x + r * 0.45}" cy="${y - r * 0.2}" r="${r * 0.9}" fill="#2c3168" opacity=".0"/><circle cx="${x - 12}" cy="${y - 10}" r="7" fill="#efe0a0"/><circle cx="${x + 14}" cy="${y + 12}" r="9" fill="#efe0a0"/>`;
  const cloud = (x, y, s = 1, cls = 'drift') => `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".95"><ellipse cx="0" cy="0" rx="60" ry="26"/><circle cx="-26" cy="-14" r="26"/><circle cx="14" cy="-24" r="32"/><circle cx="42" cy="-8" r="22"/></g></g>`;
  const mountain = (x, y, w = 300, h = 220, c = '#7fb36a', c2 = '#5f9a4d', snow) =>
    `<path d="M${x - w / 2} ${y} L${x - w * 0.1} ${y - h} Q${x} ${y - h - 12} ${x + w * 0.1} ${y - h} L${x + w / 2} ${y} Z" fill="${c}"/><path d="M${x} ${y - h - 6} L${x + w / 2} ${y} L${x + w * 0.1} ${y} Z" fill="${c2}"/>${snow ? `<path d="M${x - w * 0.1} ${y - h} Q${x} ${y - h - 12} ${x + w * 0.1} ${y - h} L${x + w * 0.16} ${y - h * 0.8} L${x + w * 0.04} ${y - h * 0.86} L${x - w * 0.06} ${y - h * 0.78} Z" fill="#fff"/>` : ''}`;
  function tree(x, y, s = 1, o = {}) { // cây (o.fruit: màu quả, o.n: số quả, o.kind: 'round'|'khe'|'pine')
    let fruit = '';
    if (o.fruit) {
      const pts = [[-40, -170], [10, -200], [44, -160], [-10, -150], [30, -120], [-50, -125], [60, -190], [-20, -210]];
      fruit = pts.slice(0, o.n ?? 6).map(([fx, fy], i) => o.kind === 'khe'
        ? `<g class="fruit" data-i="${i}" transform="translate(${fx} ${fy})"><path d="M0 -14 L5 -4 L14 -2 L6 4 L8 14 L0 8 L-8 14 L-6 4 L-14 -2 L-5 -4 Z" fill="${o.fruit}" stroke="#d9a514" stroke-width="2"/></g>`
        : `<g class="fruit" data-i="${i}" transform="translate(${fx} ${fy})"><circle r="13" fill="${o.fruit}"/><path d="M0 -12 q4 -8 8 -8" stroke="#5a3a1a" stroke-width="3" fill="none"/><circle cx="-4" cy="-4" r="3.5" fill="#fff" opacity=".6"/></g>`).join('');
    }
    const crown = o.kind === 'pine' ? `<path d="M0 -260 L70 -80 L-70 -80 Z" fill="#3f9a5a"/>`
      : `<circle cx="-46" cy="-150" r="54" fill="${o.leaf || '#5fbf5a'}"/><circle cx="40" cy="-160" r="60" fill="${o.leaf || '#5fbf5a'}"/><circle cx="0" cy="-200" r="58" fill="${o.leaf2 || '#73cf6a'}"/><circle cx="-10" cy="-130" r="50" fill="${o.leaf2 || '#73cf6a'}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})" ${o.id ? `id="${o.id}"` : ''}><ellipse cx="0" cy="0" rx="60" ry="8" fill="#0002"/><path d="M-14 0 L-10 -110 L10 -110 L14 0 Z" fill="#9a6a3e"/><path d="M-6 -90 L-36 -130 M6 -100 L34 -140" stroke="#9a6a3e" stroke-width="10" stroke-linecap="round"/>${crown}${fruit}</g>`;
  }
  /** bamboo(x, y, n đốt, {seg: chiều cao đốt, w, cls, loose}) — cây tre có n đốt chồng lên nhau từ y lên trên */
  function bamboo(x, y, n = 8, o = {}) {
    const seg = o.seg || 34, w = o.w || 22;
    let s = '';
    for (let i = 0; i < n; i++) {
      const yy = y - (i + 1) * seg;
      s += `<g class="dot" data-i="${i}"><rect x="${x - w / 2}" y="${yy}" width="${w}" height="${seg - 2}" rx="5" fill="${i % 2 ? '#6cc24a' : '#7ed35a'}"/><rect x="${x - w / 2 - 2}" y="${yy + seg - 6}" width="${w + 4}" height="6" rx="3" fill="#4f9a36"/></g>`;
    }
    const leaves = o.leaves === false ? '' : `<g fill="#5fbf4a"><path d="M${x} ${y - n * seg} q30 -30 60 -20 q-30 6 -60 20 Z"/><path d="M${x} ${y - n * seg + 10} q-34 -24 -64 -8 q34 0 64 8 Z"/><path d="M${x} ${y - n * seg - 4} q4 -40 26 -56 q-10 26 -26 56 Z"/></g>`;
    return `<g ${o.id ? `id="${o.id}"` : ''} class="${o.cls || ''}">${s}${leaves}</g>`;
  }
  const house = (x, y, s = 1, c = '#e9b97a') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-80" y="-90" width="160" height="90" fill="${c}"/><path d="M-100 -86 L0 -160 L100 -86 Z" fill="#b8543a"/><path d="M-100 -86 L0 -160 L100 -86" stroke="#8a3a26" stroke-width="5" fill="none"/><rect x="-20" y="-56" width="40" height="56" rx="4" fill="#8a5a34"/><rect x="-66" y="-66" width="30" height="26" fill="#bfe6ff" stroke="#8a5a34" stroke-width="4"/><rect x="36" y="-66" width="30" height="26" fill="#bfe6ff" stroke="#8a5a34" stroke-width="4"/></g>`;
  const palace = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-130" y="-110" width="260" height="110" fill="#ffe2b0"/><path d="M-170 -100 Q-150 -120 -130 -150 L130 -150 Q150 -120 170 -100 Z" fill="#d9483b"/><path d="M-170 -100 q-10 -10 -14 -24 M170 -100 q10 -10 14 -24" stroke="#d9483b" stroke-width="8" stroke-linecap="round"/><path d="M-110 -150 Q-96 -170 -80 -190 L80 -190 Q96 -170 110 -150 Z" fill="#e85d4d"/>${[-90, -30, 30, 90].map(cx => `<rect x="${cx - 8}" y="-110" width="16" height="110" fill="#c0392b"/>`).join('')}<rect x="-24" y="-70" width="48" height="70" fill="#8a3a26"/><circle cx="0" cy="-198" r="10" fill="#ffc63d"/></g>`;
  const watermelon = (x, y, s = 1, cut) => `<g transform="translate(${x} ${y}) scale(${s})">${cut
    ? `<path d="M-40 0 A40 40 0 0 0 40 0 Z" fill="#3a9a4a"/><path d="M-34 0 A34 34 0 0 0 34 0 Z" fill="#ff5d6a"/>${[-18, -6, 6, 18].map((sx, i) => `<ellipse cx="${sx}" cy="${10 + (i % 2) * 8}" rx="2.5" ry="4" fill="#2b2238"/>`).join('')}`
    : `<ellipse cx="0" cy="-30" rx="44" ry="32" fill="#3fa34d"/><path d="M-30 -52 q-6 22 0 44 M-10 -60 q-6 30 0 60 M12 -60 q-6 30 0 60 M32 -50 q-4 20 0 40" stroke="#2a7a36" stroke-width="5" fill="none"/>`}</g>`;
  const coin = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="18" ry="16" fill="#ffc63d" stroke="#e3a514" stroke-width="3"/><path d="M-6 -6 h12 v12 h-12 Z" fill="none" stroke="#e3a514" stroke-width="2.5"/></g>`;
  const gold = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0 L-22 -18 L22 -18 L30 0 Z" fill="#ffc63d" stroke="#d9a514" stroke-width="2"/><path d="M-16 -18 L-10 -32 L10 -32 L16 -18 Z" fill="#ffd84a" stroke="#d9a514" stroke-width="2"/><circle cx="-8" cy="-10" r="3" fill="#fff8"/></g>`;
  const gem = (x, y, s = 1, c = '#5ad1ff') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 -10 L-6 -20 L6 -20 L14 -10 L0 12 Z" fill="${c}" stroke="#fff8" stroke-width="2"/></g>`;
  const boat = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80 -20 Q0 20 80 -20 L60 0 Q0 24 -60 0 Z" fill="#9a5a2a"/><path d="M0 -20 L0 -130" stroke="#6b3e1e" stroke-width="6"/><path d="M4 -126 Q60 -80 4 -30 Z" fill="#fff4dc"/></g>`;
  const rice = (x, y, s = 1, grain = true) => `<g transform="translate(${x} ${y}) scale(${s})"><g stroke="#5fae3f" stroke-width="5" fill="none" stroke-linecap="round"><path d="M0 0 Q-6 -50 -30 -80"/><path d="M0 0 Q2 -60 10 -96"/><path d="M0 0 Q8 -40 32 -70"/></g>${grain ? '<g fill="#f0c94a"><ellipse cx="12" cy="-96" rx="5" ry="8"/><ellipse cx="18" cy="-84" rx="5" ry="8"/><ellipse cx="22" cy="-72" rx="5" ry="8"/><ellipse cx="-30" cy="-82" rx="5" ry="8"/><ellipse cx="-36" cy="-70" rx="5" ry="8"/></g>' : ''}</g>`;
  const bowl = (x, y, s = 1, full = true) => `<g transform="translate(${x} ${y}) scale(${s})">${full ? '<ellipse cx="0" cy="-30" rx="40" ry="22" fill="#fff"/><circle cx="-14" cy="-40" r="4" fill="#f4f0e6"/><circle cx="10" cy="-44" r="4" fill="#f4f0e6"/>' : ''}<path d="M-46 -30 Q-40 4 0 6 Q40 4 46 -30 Z" fill="#4fa3ff"/><path d="M-30 -14 h60" stroke="#fff" stroke-width="3" opacity=".6"/></g>`;
  const star = (x, y, r = 10, c = '#ffd84a') => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1); } return `<path d="${d}Z" fill="${c}"/>`; };
  const flower = (x, y, c = '#ff8fc0') => `<g transform="translate(${x} ${y})"><path d="M0 0 v-24" stroke="#5fae3f" stroke-width="4"/><g transform="translate(0 -28)"><circle cx="-6" r="6" fill="${c}"/><circle cx="6" r="6" fill="${c}"/><circle cy="-6" r="6" fill="${c}"/><circle cy="6" r="6" fill="${c}"/><circle r="5" fill="#ffc63d"/></g></g>`;
  const grassTufts = (y = 500, n = 12, w = 1000) => Array.from({ length: n }, (_, i) => { const x = (i + 0.5) * w / n + ((i * 37) % 30 - 15); return `<path d="M${x - 10} ${y + (i % 3) * 18} q4 -18 10 -22 q4 14 10 22" fill="#4f9a36"/>`; }).join('');
  /** Khung cảnh chuẩn: scene({sky:'day', ground:true, sea:false, sun:true, clouds:true, extra:''}) */
  function scene(o = {}) {
    const k = o.sky || 'day';
    return sky(k) + (o.sun !== false && (k === 'day' || k === 'sea') ? sun(o.sunX || 880, o.sunY || 96) : '') + (k === 'night' ? moon(o.sunX || 860, 96) : '')
      + (o.clouds !== false && k !== 'night' && k !== 'space' ? cloud(180, 110, 1) + cloud(560, 80, 0.8, 'drift d2') : '')
      + (o.back || '') + (o.sea ? sea(o.seaY ?? 440) : '') + (o.ground !== false && !o.sea ? ground(o.groundY ?? 470, o.gc, o.gc2) + grassTufts((o.groundY ?? 470) + 34) : '') + (o.extra || '');
  }

  return { T, SKIN, person, bird, horse, elephant, rooster, fish, turtle, dragon, egg, buffalo, sky, ground, sea, sun, moon, cloud, mountain, tree, bamboo, house, palace, watermelon, coin, gold, gem, boat, rice, bowl, star, flower, grassTufts, scene };
})();
