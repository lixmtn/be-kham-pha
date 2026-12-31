'use strict';
/* Bé Khám Phá — Thế Giới Quanh Em: vòng đời, khủng long, đại dương, mây & mưa, nam châm, bóng tối & ánh sáng, cảm xúc.
   Nguyên tắc: cho bé đoán trước rồi mới cho xem, khen việc làm (không khen "giỏi"), gợi ý chỉ khi bé đứng yên. */
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
    .na-view { flex: 1; min-height: 0; display: flex; position: relative; }
    .na-ask .panel { text-align: center; width: min(760px, 94vw); }
    .na-q { font-size: clamp(20px, 2.8vw, 28px); font-weight: 900; }
    .na-opts { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-top: 10px; }
    .na-o { background: #f7f4ff; border-radius: 22px; padding: 14px 18px; font-size: 20px; font-weight: 900; min-width: 150px; display: flex; flex-direction: column; align-items: center; gap: 4px; border: 4px solid transparent; }
    .na-o span { font-size: 54px; line-height: 1.1; }
    .na-o svg { width: 110px; height: 110px; }
    .na-o:active { border-color: var(--grape); }
    .chip.done::after { content: ' ✓'; color: var(--mintD); }
    .na-hold { font-size: 24px; padding: 18px 30px; }
    .na-hold.on { background: var(--grapeL); border-color: var(--grapeD); }
    svg .na-flyoff { animation: naFly 3.2s ease-in forwards; }
    @keyframes naFly { 30% { transform: translate(120px, -80px); } 60% { transform: translate(60px, -200px); } 100% { transform: translate(380px, -520px); opacity: 0; } }
    svg .na-flap { animation: naFlap .35s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
    @keyframes naFlap { to { transform: scaleX(.45); } }
    svg .na-pulse { animation: naPulse 1.1s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes naPulse { 50% { transform: scale(1.12); } }
    svg .na-pop { animation: naPop .6s ease-out; transform-box: fill-box; transform-origin: center; }
    @keyframes naPop { 0% { transform: scale(1); } 40% { transform: scale(1.25); } 100% { transform: scale(1); } }
    svg .na-bob { animation: naBob 3s ease-in-out infinite; }
    @keyframes naBob { 50% { transform: translateY(-10px); } }
    svg .na-swim { animation: naSwim 7s ease-in-out infinite alternate; }
    @keyframes naSwim { to { transform: translateX(-60px); } }
    svg .na-rise { animation: naRise 1.8s ease-in forwards; }
    @keyframes naRise { to { transform: translateY(-230px); opacity: 0; } }
    svg .na-rain path { animation: naRain .5s linear infinite; }
    @keyframes naRain { to { transform: translate(-8px, 40px); } }
    svg .na-flow { stroke-dasharray: 14 12; animation: naFlow .8s linear infinite; }
    @keyframes naFlow { to { stroke-dashoffset: -26; } }
    svg .na-glow { animation: naGlow 1.6s ease-in-out infinite; }
    @keyframes naGlow { 50% { opacity: .45; } }
    svg .na-fade { animation: fade .8s; }
    svg .na-wag { animation: naWag .4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom center; }
    @keyframes naWag { from { transform: rotate(-8deg); } to { transform: rotate(8deg); } }
    svg .na-jaw { animation: naJaw .5s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: left top; }
    @keyframes naJaw { to { transform: rotate(14deg); } }
  </style>`);

  /* ---------------- tiện ích chung ---------------- */
  let U = 0;
  const uid = p => p + (++U);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);

  /** khung bài: vùng tranh + thanh nút + dòng chữ */
  function frame(stage, K) {
    stage.innerHTML = '';
    const view = K.el('div', 'na-view'), tb = K.el('div', 'toolbar'), cap = K.el('div', 'say-line');
    stage.append(view, tb, cap);
    return {
      view, tb, cap,
      talk(t, o) { cap.textContent = t; K.say(t, o); },
      draw(inner, vb) { view.innerHTML = ''; return K.svg(view, inner, vb); },
    };
  }
  /** "Con đoán xem…": bé chọn trước rồi mới cho xem (không có đáp án sai bị phạt) */
  function guess(K, q, opts, then) {
    const ov = K.el('div', 'overlay na-ask');
    ov.innerHTML = `<div class="panel"><div class="na-q">🤔 ${K.esc(q)}</div><div class="na-opts">${opts.map((o, i) => `<button class="na-o" data-i="${i}">${o.svg ? `<svg viewBox="-70 -70 140 140">${o.svg}</svg>` : `<span>${o.e}</span>`}${K.esc(o.t)}</button>`).join('')}</div></div>`;
    document.getElementById('fx').appendChild(ov);
    K.say(q);
    K.$$('.na-o', ov).forEach(b => K.tap(b, () => { ov.remove(); K.sfx.tap(); then(+b.dataset.i); }));
    K.onLeave(() => ov.remove());
  }
  /** gợi ý khi bé đứng yên ~10 giây (không chen lúc đang nói, tối đa 2 lần mỗi lần chạm) */
  function idle(K, box, getHint) {
    let t, n = 0;
    const arm = () => { clearTimeout(t); t = setTimeout(() => { if (box.isConnected && !speechSynthesis.speaking && n < 2) { const h = getHint(); if (h) { n++; K.say(h); } } arm(); }, 10000); };
    box.addEventListener('pointerdown', () => { n = 0; arm(); });
    arm();
    K.onLeave(() => clearTimeout(t));
  }
  /** vòng lặp hoạt hình, tự dừng khi rời màn */
  function loop(K, svg, fn) {
    let raf, last = performance.now();
    const step = now => { if (!svg.isConnected) return; fn(Math.min(50, now - last) / 1000, now); last = now; raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    K.onLeave(() => cancelAnimationFrame(raf));
  }
  const label = (x, y, t, o = {}) => `<g ${o.id ? `id="${o.id}"` : ''} class="${o.cls || ''}"><rect x="${x - (o.w || 110)}" y="${y - 22}" width="${(o.w || 110) * 2}" height="40" rx="20" fill="${o.bg || '#ffffffe6'}"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="${o.fs || 22}" font-weight="900" fill="${o.fg || '#3a2d5f'}">${t}</text></g>`;
  const pony = (x, y, s = 1, mood = 'happy', arms = 'down') => ART.person({ x, y, s, hair: 'pigtails', style: 'dress', top: '#ff8fc0', mood, arms });

  /* ================= 1) VÒNG ĐỜI ================= */
  const art = {
    leafEggs: `<path d="M-50 20 Q-10 -60 55 -30 Q20 40 -50 20 Z" fill="#6cc24a"/><path d="M-50 20 Q0 -10 55 -30" stroke="#4f9a36" stroke-width="3" fill="none"/>${[[-8, -6], [6, -12], [-2, 4], [12, -2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#fffbe6" stroke="#e6dca0" stroke-width="2"/>`).join('')}`,
    caterpillar: `${[-36, -18, 0, 18].map((x, i) => `<circle cx="${x}" cy="${6 - (i % 2) * 6}" r="14" fill="${i % 2 ? '#7ed35a' : '#5fbf4a'}"/>`).join('')}<circle cx="38" cy="-4" r="17" fill="#ffc63d"/><circle cx="44" cy="-8" r="3.5" fill="#2b2238"/><path d="M34 -18 l-4 -14 M44 -18 l4 -14" stroke="#2b2238" stroke-width="3" stroke-linecap="round"/><path d="M38 6 q6 4 10 0" stroke="#2b2238" stroke-width="2.5" fill="none"/>`,
    chrysalis: `<path d="M-40 -46 H40" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/><path d="M0 -44 Q-24 -20 -18 14 Q-8 44 0 48 Q8 44 18 14 Q24 -20 0 -44 Z" fill="#9fcf6a" stroke="#6f9a40" stroke-width="3"/><path d="M-14 -4 Q0 4 14 -4 M-14 14 Q0 22 14 14" stroke="#6f9a40" stroke-width="2.5" fill="none"/>`,
    butterfly: `<g><g class="na-flap"><path d="M0 0 Q-40 -60 -58 -24 Q-62 0 0 0 Z M0 0 Q-44 10 -40 40 Q-20 48 0 0 Z" fill="#ff8fc0" stroke="#e66aa1" stroke-width="3"/><path d="M0 0 Q40 -60 58 -24 Q62 0 0 0 Z M0 0 Q44 10 40 40 Q20 48 0 0 Z" fill="#ffc63d" stroke="#e3a514" stroke-width="3"/><circle cx="-30" cy="-22" r="7" fill="#fff"/><circle cx="30" cy="-22" r="7" fill="#fff"/></g><ellipse cx="0" cy="4" rx="6" ry="26" fill="#3a2d5f"/><path d="M-2 -20 l-8 -16 M2 -20 l8 -16" stroke="#3a2d5f" stroke-width="3" stroke-linecap="round"/></g>`,
    frogEggs: `<ellipse cx="0" cy="6" rx="58" ry="34" fill="#cfeef8" opacity=".9"/>${[[-30, 0], [-10, 10], [10, -2], [30, 8], [-20, 20], [20, 22], [0, -14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#e8f8ff" stroke="#9ad0e0" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4.5" fill="#2b2238"/>`).join('')}`,
    tadpole: `<path d="M10 0 Q-20 -18 -60 -2 Q-24 8 10 6 Z" fill="#5a6b3a"/><ellipse cx="18" cy="2" rx="26" ry="20" fill="#6b7d44"/><circle cx="30" cy="-4" r="5" fill="#fff"/><circle cx="31" cy="-4" r="2.8" fill="#2b2238"/>`,
    froglet: `<path d="M-8 6 Q-40 -6 -62 10 Q-34 16 -8 14 Z" fill="#6cc24a"/><ellipse cx="10" cy="8" rx="30" ry="20" fill="#7ed35a"/><path d="M-6 22 l-14 12 M24 22 l12 12" stroke="#6cc24a" stroke-width="7" stroke-linecap="round"/><circle cx="2" cy="-10" r="9" fill="#7ed35a"/><circle cx="24" cy="-10" r="9" fill="#7ed35a"/><circle cx="2" cy="-11" r="4" fill="#2b2238"/><circle cx="24" cy="-11" r="4" fill="#2b2238"/>`,
    frog: `<path d="M-40 30 q-20 4 -24 16 h30 M40 30 q20 4 24 16 h-30" stroke="#4f9a36" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="14" rx="44" ry="32" fill="#5fbf4a"/><ellipse cx="0" cy="22" rx="28" ry="18" fill="#c9eda0"/><circle cx="-20" cy="-18" r="15" fill="#5fbf4a"/><circle cx="20" cy="-18" r="15" fill="#5fbf4a"/><circle cx="-20" cy="-19" r="8" fill="#fff"/><circle cx="20" cy="-19" r="8" fill="#fff"/><circle cx="-19" cy="-19" r="4.5" fill="#2b2238"/><circle cx="21" cy="-19" r="4.5" fill="#2b2238"/><path d="M-14 2 Q0 12 14 2" stroke="#2b2238" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    egg: `<ellipse cx="0" cy="4" rx="34" ry="44" fill="#fff5d6" stroke="#e6d39a" stroke-width="3"/><ellipse cx="-12" cy="-14" rx="8" ry="12" fill="#fff" opacity=".7"/>`,
    chick: `<ellipse cx="0" cy="14" rx="36" ry="30" fill="#ffd84a"/><circle cx="6" cy="-22" r="22" fill="#ffd84a"/><circle cx="14" cy="-26" r="4" fill="#2b2238"/><path d="M26 -22 l14 4 l-14 4 Z" fill="#ff9a3d"/><path d="M-20 10 q-14 -4 -16 8 q10 6 16 0" fill="#f5c533"/><path d="M-6 42 v8 M10 42 v8" stroke="#ff9a3d" stroke-width="4" stroke-linecap="round"/>`,
    hen: ART.rooster({ y: 50, s: 1.05, c: '#f4e3c0' }),
  };
  const CYCLES = [
    {
      name: L('Con bướm', 'The butterfly'), fly: true,
      stages: [
        { t: L('Trứng', 'Egg'), a: art.leafEggs, s: L('Bướm mẹ đẻ những quả trứng nhỏ xíu trên lá cây.', 'A mother butterfly lays tiny eggs on a leaf.') },
        { t: L('Sâu', 'Caterpillar'), a: art.caterpillar, s: L('Trứng nở ra con sâu. Sâu ăn lá thật nhiều để lớn nhanh.', 'A caterpillar hatches. It eats lots of leaves to grow fast.') },
        { t: L('Kén', 'Chrysalis'), a: art.chrysalis, s: L('Sâu treo mình lên và cuộn trong cái kén.', 'The caterpillar hangs up and wraps itself in a chrysalis.') },
        { t: L('Bướm', 'Butterfly'), a: art.butterfly, s: L('Từ trong kén, một con bướm xinh đẹp chui ra!', 'Out of the chrysalis comes a beautiful butterfly!') },
      ], end: L('Rồi bướm lại đẻ trứng, và vòng đời bắt đầu lại từ đầu.', 'Then the butterfly lays eggs, and the life cycle starts again.'),
    },
    {
      name: L('Con ếch', 'The frog'),
      stages: [
        { t: L('Trứng', 'Eggs'), a: art.frogEggs, s: L('Ếch mẹ đẻ trứng dưới nước. Trứng ếch mềm như thạch.', 'A mother frog lays eggs in the water. Frog eggs are soft like jelly.') },
        { t: L('Nòng nọc', 'Tadpole'), a: art.tadpole, s: L('Trứng nở ra nòng nọc. Nòng nọc có đuôi và bơi dưới nước như cá.', 'Tadpoles hatch. They have tails and swim like little fish.') },
        { t: L('Ếch con', 'Froglet'), a: art.froglet, s: L('Nòng nọc mọc chân, thành ếch con vẫn còn cái đuôi.', 'The tadpole grows legs and becomes a froglet, still with a tail.') },
        { t: L('Ếch', 'Frog'), a: art.frog, s: L('Đuôi biến mất, ếch con lớn thành con ếch, nhảy lên bờ được rồi!', 'The tail disappears. Now it is a frog that can hop on land!') },
      ], end: L('Rồi ếch lại đẻ trứng dưới nước, vòng đời lặp lại.', 'Then the frog lays eggs in the water, and it all happens again.'),
    },
    {
      name: L('Con gà', 'The chicken'),
      stages: [
        { t: L('Trứng', 'Egg'), a: art.egg, s: L('Gà mái đẻ trứng và nằm ấp cho trứng ấm.', 'A hen lays an egg and sits on it to keep it warm.') },
        { t: L('Gà con', 'Chick'), a: art.chick, s: L('Sau khoảng ba tuần, gà con mổ vỏ chui ra. Chíp chíp!', 'After about three weeks, a chick pecks its way out. Cheep cheep!') },
        { t: L('Gà mái', 'Hen'), a: art.hen, s: L('Gà con ăn và lớn dần, thành con gà mái.', 'The chick eats and grows into a hen.') },
      ], end: L('Gà mái lớn rồi lại đẻ trứng. Vòng đời cứ thế tiếp tục!', 'The grown hen lays eggs too. And the cycle goes on!'),
    },
  ];
  function runLifecycles(stage, K) {
    const F = frame(stage, K);
    let ci = 0;
    function play() {
      const cy = CYCLES[ci], n = cy.stages.length, C = { x: 340, y: 310 }, R = n === 3 ? 160 : 175;
      const slots = cy.stages.map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return { x: C.x + Math.cos(a) * R, y: C.y + Math.sin(a) * R }; });
      const tray = n === 3 ? [[820, 140], [820, 310], [820, 480]] : [[740, 190], [900, 190], [740, 430], [900, 430]];
      const order = K.shuffle(cy.stages.map((_, i) => i));
      let s = `<rect width="1000" height="600" fill="#f4f0ff"/><rect x="640" y="40" width="345" height="540" rx="30" fill="#ebe4ff"/>`;
      s += `<circle cx="${C.x}" cy="${C.y}" r="${R}" fill="none" stroke="#d6cbf5" stroke-width="10" stroke-dasharray="4 18" stroke-linecap="round"/>`;
      slots.forEach((p, i) => {
        const q = slots[(i + 1) % n], a = Math.atan2(q.y - p.y, q.x - p.x), mx = (p.x + q.x) / 2 + Math.cos(a - Math.PI / 2) * -24, my = (p.y + q.y) / 2 + Math.sin(a - Math.PI / 2) * -24;
        s += `<g transform="translate(${mx} ${my}) rotate(${a * 180 / Math.PI})"><path d="M-14 -12 L10 0 L-14 12" stroke="#b9a8ee" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
        s += `<g id="slot${i}"><circle cx="${p.x}" cy="${p.y}" r="72" fill="#fff" stroke="#c9b8ff" stroke-width="5" stroke-dasharray="12 10"/><text x="${p.x}" y="${p.y + 16}" text-anchor="middle" font-size="48" font-weight="900" fill="#d9cef8">${i + 1}</text></g>`;
      });
      s += `<text x="${C.x}" y="${C.y + 10}" text-anchor="middle" font-size="28" font-weight="900" fill="#7656e0">${cy.name}</text>`;
      order.forEach((si, k) => {
        const [x, y] = tray[k];
        s += `<g class="na-card" data-s="${si}" transform="translate(${x} ${y})"><circle r="66" fill="#fff" stroke="#9a7bff" stroke-width="5"/><g transform="scale(.8) translate(0 -6)">${cy.stages[si].a}</g><rect x="-58" y="40" width="116" height="34" rx="17" fill="#9a7bff"/><text y="64" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">${cy.stages[si].t}</text></g>`;
      });
      const svg = F.draw(s);
      let next = 0, busy = false;
      F.talk(L(`${cy.name}. Con kéo các hình vào vòng tròn theo thứ tự nhé, bắt đầu từ số 1.`, `${cy.name}. Drag the pictures into the circle in order, starting at number 1.`));
      idle(K, svg, () => next === 0 ? L('Mọi thứ bắt đầu từ đâu nhỉ? Kéo một hình vào ô số 1.', 'Where does it all begin? Drag a picture to circle 1.') : L(`Sau ${cy.stages[next - 1].t.toLowerCase()} là gì nhỉ?`, `What comes after the ${cy.stages[next - 1].t.toLowerCase()}?`));
      K.$$('.na-card', svg).forEach(g => {
        const si = +g.dataset.s;
        const d = K.drag(g, svg, {
          onDrop(x, y) {
            if (busy) return false;
            const p = slots[next];
            if (dist(x, y, p.x, p.y) > 95) return false;
            if (si !== next) {
              K.sfx.oops();
              F.talk(next === 0 ? L('Hmm, chưa phải đâu. Mọi thứ bắt đầu từ cái gì nhỉ?', 'Hmm, not yet. What does it all start with?') : L(`Ồ, chưa phải. Sau ${cy.stages[next - 1].t.toLowerCase()} thì sao nhỉ?`, `Oh, not yet. What happens after the ${cy.stages[next - 1].t.toLowerCase()}?`));
              return false;
            }
            d.set(p.x, p.y); g.dataset.locked = 1; K.wiggle(g); K.sfx.good();
            next++;
            F.talk(cy.stages[si].s);
            if (next === n) finish();
            return true;
          },
        });
      });
      function finish() {
        busy = true;
        const seq = cy.stages.map((st, i) => () => { const g = K.$(`.na-card[data-s="${i}"]`, svg); K.wiggle(g); return st.t; });
        K.later(() => {
          const names = seq.map(f => f()).join(', ');
          F.talk(names + '. ' + cy.end, {
            onend: () => {
              if (!svg.isConnected) return;
              if (cy.fly) {
                const p = slots[n - 1];
                svg.insertAdjacentHTML('beforeend', `<g transform="translate(${p.x} ${p.y})"><g class="na-flyoff">${art.butterfly}</g></g>`);
                K.sfx.magic();
              }
              K.later(() => { if (!svg.isConnected) return; ci++; if (ci < CYCLES.length) play(); else K.win(L('Con đã xếp đủ ba vòng đời!', 'You put three life cycles in order!')); }, cy.fly ? 2600 : 900);
            },
          });
        }, 1800);
      }
    }
    play();
  }

  /* ================= 2) KHỦNG LONG ================= */
  const eye = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 1.5}" cy="${y}" r="${r * 0.58}" fill="#2b2238"/><circle cx="${x + 3}" cy="${y - 2}" r="${r * 0.2}" fill="#fff"/>`;
  const DART = {
    trex: (c = '#7cc36a', d = '#5fa04e') => `<path d="M-60 -125 Q-150 -120 -210 -70 Q-140 -92 -60 -88 Z" fill="${c}"/><path d="M-40 -95 L-52 -8 L-22 -8 L-10 -95 Z" fill="${d}"/><ellipse cx="-36" cy="-6" rx="22" ry="8" fill="${d}"/>
      <ellipse cx="-15" cy="-120" rx="72" ry="50" fill="${c}"/><ellipse cx="0" cy="-104" rx="44" ry="28" fill="#cde8a0"/><path d="M5 -95 L0 -6 L32 -6 L36 -95 Z" fill="${c}"/><ellipse cx="18" cy="-4" rx="24" ry="8" fill="${c}"/>
      <path d="M15 -150 Q35 -202 80 -208 L132 -204 Q152 -198 152 -176 L152 -160 L90 -152 Q60 -142 44 -120 Z" fill="${c}"/><path d="M88 -158 L150 -160 Q148 -138 120 -136 L84 -140 Z" fill="${d}"/>
      <path d="M100 -160 l5 9 l5 -9 M114 -160 l5 9 l5 -9 M128 -160 l5 9 l5 -9" fill="#fff"/>${eye(106, -186)}<path d="M40 -128 q18 6 20 22 M44 -118 q14 4 14 16" stroke="${d}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    brachio: (c = '#8fb3e8', d = '#6f93cc') => `<path d="M-85 -130 Q-170 -112 -222 -40 Q-160 -80 -85 -92 Z" fill="${c}"/>${[-72, -38, 30, 62].map((x, i) => `<rect x="${x}" y="-92" width="28" height="92" rx="12" fill="${i % 2 ? d : c}"/>`).join('')}
      <ellipse cx="0" cy="-112" rx="96" ry="56" fill="${c}"/><path d="M62 -140 Q112 -232 122 -300" stroke="${c}" stroke-width="36" fill="none" stroke-linecap="round"/><ellipse cx="136" cy="-305" rx="32" ry="19" fill="${c}"/>${eye(142, -311, 6)}<path d="M150 -296 q10 2 16 -2" stroke="#2b2238" stroke-width="2.5" fill="none"/>
      ${[[-30, -130], [10, -140], [-50, -100], [30, -110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${d}"/>`).join('')}`,
    tricera: (c = '#f0a35e', d = '#d4823c') => `<path d="M-90 -95 Q-160 -80 -190 -40 Q-140 -60 -90 -62 Z" fill="${c}"/>${[-70, -40, 30, 58].map((x, i) => `<rect x="${x}" y="-60" width="30" height="60" rx="12" fill="${i % 2 ? d : c}"/>`).join('')}
      <ellipse cx="-10" cy="-82" rx="92" ry="50" fill="${c}"/><circle cx="78" cy="-108" r="52" fill="${d}"/>${[0, 1, 2, 3, 4, 5, 6].map(i => { const a = -2.4 + i * 0.55; return `<circle cx="${78 + Math.cos(a) * 52}" cy="${-108 + Math.sin(a) * 52}" r="8" fill="#ffd0a0"/>`; }).join('')}
      <ellipse cx="116" cy="-80" rx="48" ry="36" fill="${c}"/><path d="M98 -110 L118 -176 L114 -104 Z M128 -108 L150 -170 L140 -102 Z" fill="#fff4dc" stroke="#e6cfa0" stroke-width="2"/><path d="M152 -92 L176 -112 L160 -80 Z" fill="#fff4dc"/><path d="M150 -70 Q168 -70 166 -56 Q152 -54 146 -62 Z" fill="${d}"/>${eye(128, -88)}`,
    stego: (c = '#c99ad8', d = '#ff9f5a') => { let p = ''; for (let i = 0; i < 6; i++) { const x = -78 + i * 30, y = -84 - 52 * Math.sqrt(Math.max(0, 1 - (x / 96) ** 2)); p += `<path d="M${x - 15} ${y + 14} L${x} ${y - 36} L${x + 15} ${y + 14} Z" fill="${d}" stroke="#e8823c" stroke-width="2"/>`; }
      return p + `<path d="M-88 -96 Q-150 -80 -190 -60 Q-150 -66 -88 -66 Z" fill="${c}"/><path d="M-168 -68 l-14 -28 M-150 -72 l-6 -30 M-176 -62 l-24 -10" stroke="#fff4dc" stroke-width="7" stroke-linecap="round"/>${[-70, -40, 32, 60].map((x, i) => `<rect x="${x}" y="-60" width="28" height="60" rx="12" fill="${i % 2 ? '#a97cba' : c}"/>`).join('')}
      <ellipse cx="0" cy="-84" rx="96" ry="52" fill="${c}"/><path d="M80 -84 Q110 -70 128 -56" stroke="${c}" stroke-width="30" stroke-linecap="round" fill="none"/><ellipse cx="132" cy="-52" rx="26" ry="17" fill="${c}"/>${eye(138, -58, 5)}`; },
    ptera: (c = '#e8c36a', d = '#c99a3a') => `<g><path d="M-6 -118 L-180 -158 Q-120 -120 -70 -96 Z" fill="${d}"/><path d="M6 -118 L180 -158 Q120 -120 70 -96 Z" fill="${d}"/></g><ellipse cx="0" cy="-112" rx="26" ry="16" fill="${c}"/>
      <path d="M14 -124 L78 -116 L16 -106 Z" fill="${c}"/><path d="M8 -128 L-36 -152 L4 -116 Z" fill="${d}"/>${eye(20, -120, 5)}<path d="M-8 -98 l-6 14 M8 -98 l6 14" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`,
    raptor: (c = '#b98a5a', d = '#e85d5d') => `<path d="M-30 -86 L-150 -96 L-30 -70 Z" fill="${c}"/><path d="M-120 -96 l-10 -10 M-100 -94 l-8 -12 M-80 -92 l-6 -12" stroke="${d}" stroke-width="5" stroke-linecap="round"/>
      <path d="M-10 -66 L-20 -6 L4 -6 L6 -66 Z" fill="${c}"/><path d="M4 -10 q10 -14 18 -4" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="-80" rx="44" ry="24" fill="${c}"/><path d="M28 -90 Q48 -122 74 -124 L104 -116 L76 -104 Q56 -98 42 -74 Z" fill="${c}"/>${eye(78, -114, 5)}
      <path d="M22 -78 q18 10 16 26" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M14 -84 q28 2 30 30 q-16 -6 -30 -30 Z" fill="${d}"/><path d="M-10 -100 q20 -16 40 -6" stroke="${d}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  };
  const dinoAt = (k, x, y, s = 1, o = {}) => `<g ${o.id ? `id="${o.id}"` : ''} class="${o.cls || ''}" ${o.data || ''} transform="translate(${x} ${y}) scale(${o.flip ? -s : s} ${s})"><ellipse cx="0" cy="${k === 'ptera' ? -120 : -95}" rx="${k === 'raptor' ? 110 : 150}" ry="${k === 'ptera' ? 50 : 95}" fill="transparent"/><ellipse cx="0" cy="0" rx="110" ry="10" fill="#0002"/>${DART[k]()}</g>`;
  const DINOS = [
    { k: 'trex', name: 'T-rex', diet: 'meat', facts: [L('T-rex là một trong những khủng long ăn thịt to nhất.', 'T-rex was one of the biggest meat-eating dinosaurs.'), L('Mỗi cái răng của T-rex to bằng quả chuối!', 'Each T-rex tooth was as big as a banana!'), L('Tay T-rex rất ngắn, mỗi tay chỉ có hai ngón.', 'T-rex had very short arms with only two fingers each.')] },
    { k: 'brachio', name: 'Brachiosaurus', diet: 'plant', facts: [L('Brachiosaurus có cái cổ rất dài để ăn lá trên ngọn cây.', 'Brachiosaurus had a very long neck to eat leaves from treetops.'), L('Nó cao khoảng mười hai mét, bằng một ngôi nhà bốn tầng.', 'It was about twelve metres tall, as tall as a four-storey house.'), L('Nó chỉ ăn cây lá, không ăn thịt.', 'It ate only plants, never meat.')] },
    { k: 'tricera', name: 'Triceratops', diet: 'plant', facts: [L('Triceratops có ba cái sừng trên mặt.', 'Triceratops had three horns on its face.'), L('Cái diềm to sau đầu giúp bảo vệ cổ.', 'The big frill behind its head helped protect its neck.'), L('Nó ăn cây lá bằng cái mỏ cứng như mỏ vẹt.', 'It ate plants with a hard beak, like a parrot.')] },
    { k: 'stego', name: 'Stegosaurus', diet: 'plant', facts: [L('Stegosaurus có những tấm xương to trên lưng.', 'Stegosaurus had big bony plates on its back.'), L('Đuôi nó có gai nhọn để tự vệ.', 'Its tail had sharp spikes to protect itself.'), L('Bộ não của nó chỉ nhỏ cỡ quả chanh!', 'Its brain was only about the size of a lemon!')] },
    { k: 'ptera', name: 'Pteranodon', diet: 'meat', facts: [L('Pteranodon bay lượn trên trời và bắt cá ăn.', 'Pteranodon glided through the sky and caught fish.'), L('Nó là bò sát biết bay, sống cùng thời với khủng long, nhưng không phải là khủng long.', 'It was a flying reptile that lived with the dinosaurs, but it was not a dinosaur.'), L('Sải cánh của nó dài hơn một chiếc ô tô.', 'Its wings were wider than a car is long.')] },
    { k: 'raptor', name: 'Velociraptor', diet: 'meat', facts: [L('Velociraptor nhỏ thôi, chỉ cỡ con gà tây.', 'Velociraptor was small, about the size of a turkey.'), L('Nó có lông vũ, giống như chim.', 'It had feathers, like a bird.'), L('Ngón chân nó có một cái móng cong rất sắc.', 'It had a big curved claw on each foot.')] },
  ];
  const prehistoric = () => `<defs><linearGradient id="naPre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd2a0"/><stop offset="1" stop-color="#fff1d6"/></linearGradient></defs><rect width="1000" height="600" fill="url(#naPre)"/>
    <path d="M700 330 L790 150 L830 150 L920 330 Z" fill="#9a7a6a"/><path d="M790 150 Q810 120 830 150 Z" fill="#ff7a3d"/><g class="na-glow"><circle cx="810" cy="110" r="22" fill="#ccc" opacity=".6"/><circle cx="830" cy="80" r="28" fill="#ddd" opacity=".5"/></g>
    ${ART.ground(400, '#a8cf6a', '#8fbf52')}${[[80, 430], [560, 420], [940, 440]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 0 Q-30 -60 -60 -70 M0 0 Q-10 -70 -20 -100 M0 0 Q20 -70 40 -90 M0 0 Q40 -50 70 -60" stroke="#4f9a36" stroke-width="9" fill="none" stroke-linecap="round"/></g>`).join('')}`;
  function runDinos(stage, K) {
    const F = frame(stage, K);
    const done = {};
    const ACTS = [
      { id: 'meet', t: L('🦖 Gặp khủng long', '🦖 Meet them'), run: meet },
      { id: 'size', t: L('📏 To cỡ nào?', '📏 How big?'), run: size },
      { id: 'dig', t: L('⛏️ Đào hoá thạch', '⛏️ Dig fossils'), run: dig },
      { id: 'teeth', t: L('🦷 Ăn gì?', '🦷 What do they eat?'), run: teeth },
    ];
    F.tb.innerHTML = ACTS.map(a => `<button class="chip" data-a="${a.id}">${a.t}</button>`).join('');
    K.$$('.chip', F.tb).forEach(b => K.tap(b, () => { K.sfx.tap(); open(b.dataset.a); }));
    function open(id) { K.closeCard(); K.$$('.chip', F.tb).forEach(b => b.classList.toggle('on', b.dataset.a === id)); ACTS.find(a => a.id === id).run(); }
    function complete(id) {
      if (done[id]) return; done[id] = 1;
      K.$(`.chip[data-a="${id}"]`, F.tb).classList.add('done');
      const left = ACTS.filter(a => !done[a.id]);
      K.later(() => {
        if (!stage.isConnected) return;
        if (!left.length) K.win(L('Con đã khám phá thế giới khủng long!', 'You explored the world of dinosaurs!'));
        else F.talk(L(`Con muốn thử gì tiếp? Còn: ${left.map(a => a.t.replace(/^\S+\s/, '')).join(', ')}.`, `What next? Still to try: ${left.map(a => a.t.replace(/^\S+\s/, '')).join(', ')}.`));
      }, 2600);
    }
    function meet() {
      let s = prehistoric();
      const P = { brachio: [180, 545, 0.72], stego: [440, 565, 0.6], trex: [760, 545, 0.62], raptor: [930, 560, 0.7], tricera: [600, 590, 0.55], ptera: [540, 250, 0.6] };
      DINOS.forEach((d, i) => { const [x, y, sc] = P[d.k]; s += `<g class="na-dino" data-i="${i}">${d.k === 'ptera' ? `<g class="na-bob">${dinoAt(d.k, x, y, sc)}</g>` : dinoAt(d.k, x, y, sc)}</g>`; });
      const svg = F.draw(s);
      const seen = new Set();
      F.talk(L('Ngày xưa xưa lắm, khi chưa có con người, khủng long sống trên Trái Đất. Con chạm vào từng con để làm quen nhé!', 'Long, long ago, before there were people, dinosaurs lived on Earth. Tap each one to say hello!'));
      idle(K, svg, () => L('Con chạm vào một con khủng long nhé.', 'Tap a dinosaur.'));
      K.$$('.na-dino', svg).forEach(g => K.tap(g, () => {
        const d = DINOS[+g.dataset.i]; K.sfx.tap(); K.wiggle(g); seen.add(d.k);
        const big = d.k === 'brachio';
        K.card({ title: d.name, col: 'grape', art: `<rect width="400" height="300" fill="#fff1d6"/>${dinoAt(d.k, big ? 170 : 200, d.k === 'ptera' ? 330 : 280, big ? 0.75 : d.k === 'raptor' ? 1.25 : 0.85)}`, facts: d.facts,
          onClose: () => { if (seen.size >= 4 && !done.meet) complete('meet'); else if (!done.meet) F.talk(L(`Con đã làm quen ${seen.size} con. Còn con nào nữa không?`, `You met ${seen.size}. Who else is there?`)); } });
      }));
    }
    function size() {
      const G = 560, M = 38; // 1 mét = 38 đơn vị
      let s = prehistoric() + `<g>${dinoAt('brachio', 290, G, 12 * M / 310)}</g>`;
      s += `<g transform="translate(820 ${G})"><rect x="-60" y="${-12 * M}" width="120" height="${12 * M}" fill="#f2d7b0" stroke="#c9a06a" stroke-width="4"/>${[0, 1, 2, 3].map(f => `<rect x="-40" y="${-12 * M + 20 + f * 3 * M}" width="30" height="40" fill="#bfe6ff"/><rect x="10" y="${-12 * M + 20 + f * 3 * M}" width="30" height="40" fill="#bfe6ff"/>`).join('')}<path d="M-70 ${-12 * M} H70" stroke="#b8543a" stroke-width="10"/></g>`;
      s += `<g id="naPony" class="hit">${pony(650, G, M / 200 * 1.05, 'happy', 'wave')}</g><g id="naStack"></g>`;
      s += label(820, G - 12 * M - 34, L('Nhà 4 tầng', '4-storey house'), { w: 90, fs: 18 });
      s += `<g id="naGo" class="hit">${label(500, 70, L('▶ Xếp chồng các bạn nhỏ', '▶ Stack up children'), { w: 190, bg: '#9a7bff', fg: '#fff' })}</g>`;
      const svg = F.draw(s);
      F.talk(L('Brachiosaurus cao bao nhiêu nhỉ? Con là bạn nhỏ đứng cạnh đó. Con cao khoảng một mét thôi.', 'How tall was Brachiosaurus? That little child next to it is you. You are about one metre tall.'));
      K.tap(K.$('#naPony', svg), () => { K.wiggle(K.$('#naPony', svg)); K.say(L('Đây là con, cao khoảng một mét.', 'This is you, about one metre tall.')); });
      let going = false;
      K.tap(K.$('#naGo', svg), () => {
        if (going) return; going = true; K.$('#naGo', svg).remove();
        const st = K.$('#naStack', svg); let i = 0;
        const add = () => {
          if (!svg.isConnected) return;
          i++; K.sfx.tick(i);
          st.insertAdjacentHTML('beforeend', `<g class="na-fade">${pony(560, G - (i - 1) * M, M / 200 * 1.0, 'happy', 'up')}</g>`);
          K.say(K.EN ? ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][i - 1] : ['một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai'][i - 1]);
          if (i < 12) K.later(add, 750);
          else K.later(() => { F.talk(L('Mười hai bạn nhỏ chồng lên nhau mới cao bằng Brachiosaurus! Bằng cả ngôi nhà bốn tầng.', 'Twelve children stacked up are as tall as Brachiosaurus! As tall as a four-storey house.')); complete('size'); }, 900);
        };
        add();
      });
    }
    function dig() {
      const A = { x: 140, y: 130, w: 720, h: 400 }, holes = [];
      const BONES = [
        { n: L('Hộp sọ', 'Skull'), pts: [[700, 250], [740, 270], [680, 290], [720, 300]], a: `<path d="M660 240 Q720 210 770 250 Q780 300 730 312 L680 305 Q650 280 660 240 Z" fill="#f4ecd8" stroke="#c9b892" stroke-width="4"/><circle cx="725" cy="262" r="12" fill="#c9b892"/><path d="M690 300 l6 12 l6 -12 l6 12 l6 -12" stroke="#c9b892" stroke-width="3" fill="none"/>` },
        { n: L('Xương sống', 'Backbone'), pts: [[460, 290], [540, 280], [600, 285], [400, 300]], a: [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<ellipse cx="${380 + i * 34}" cy="${300 - Math.sin(i / 7 * Math.PI) * 26}" rx="15" ry="11" fill="#f4ecd8" stroke="#c9b892" stroke-width="3"/>`).join('') },
        { n: L('Xương sườn', 'Ribs'), pts: [[450, 340], [500, 350], [550, 340]], a: [0, 1, 2, 3, 4].map(i => `<path d="M${430 + i * 30} 305 Q${420 + i * 30} 350 ${440 + i * 30} 385" stroke="#f4ecd8" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('') },
        { n: L('Xương chân', 'Leg bones'), pts: [[420, 400], [430, 460], [560, 400], [570, 460]], a: `<path d="M420 360 L410 470 M560 360 L572 470" stroke="#f4ecd8" stroke-width="16" stroke-linecap="round"/><path d="M392 478 h36 M556 478 h36" stroke="#f4ecd8" stroke-width="12" stroke-linecap="round"/>` },
        { n: L('Đuôi', 'Tail'), pts: [[300, 320], [240, 350], [190, 380]], a: [0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="${350 - i * 32}" cy="${310 + i * 16}" rx="${13 - i}" ry="${10 - i}" fill="#f4ecd8" stroke="#c9b892" stroke-width="3"/>`).join('') },
      ];
      const m = uid('dm');
      let s = `<rect width="1000" height="600" fill="#e9d2a8"/><defs><mask id="${m}"><rect width="1000" height="600" fill="#fff"/><g id="naHoles"></g></mask></defs>
        <rect x="${A.x}" y="${A.y}" width="${A.w}" height="${A.h}" rx="20" fill="#b98a5a"/><g id="naBones">${BONES.map((b, i) => `<g class="na-bone" data-i="${i}">${b.a}</g>`).join('')}</g>
        <g mask="url(#${m})"><rect x="${A.x - 10}" y="${A.y - 10}" width="${A.w + 20}" height="${A.h + 20}" rx="24" fill="#e8c88a"/>${Array.from({ length: 60 }, (_, i) => `<circle cx="${A.x + (i * 97) % A.w}" cy="${A.y + (i * 53) % A.h}" r="${3 + (i % 4)}" fill="#d4b070"/>`).join('')}</g>
        <g id="naBrush" pointer-events="none" opacity="0"><rect x="-8" y="-60" width="16" height="50" rx="6" fill="#8a5a34"/><path d="M-16 -12 h32 l-4 22 h-24 Z" fill="#ffc63d"/></g><g id="naFound"></g>`;
      const svg = F.draw(s);
      const found = new Set();
      F.talk(L('Hoá thạch là xương khủng long rất cũ đã hoá thành đá. Con lấy cọ quét cát để tìm xương nhé!', 'Fossils are very old dinosaur bones that turned into stone. Brush away the sand to find them!'));
      idle(K, svg, () => L('Con chà ngón tay lên cát để quét nhé.', 'Rub your finger over the sand to brush it away.'));
      let down = false, lastP = null;
      const brush = K.$('#naBrush', svg), H = K.$('#naHoles', svg);
      const at = e => {
        const p = K.pt(svg, e);
        brush.setAttribute('transform', `translate(${p.x} ${p.y})`); brush.setAttribute('opacity', 1);
        if (!down || p.x < A.x || p.x > A.x + A.w || p.y < A.y || p.y > A.y + A.h) return;
        if (lastP && dist(p.x, p.y, lastP.x, lastP.y) < 14) return;
        lastP = p; holes.push(p);
        H.insertAdjacentHTML('beforeend', `<circle cx="${p.x}" cy="${p.y}" r="36" fill="#000"/>`);
        if (holes.length % 3 === 0) K.sfx.pop();
        BONES.forEach((b, i) => {
          if (found.has(i)) return;
          const got = b.pts.filter(([x, y]) => holes.some(h => dist(h.x, h.y, x, y) < 40)).length;
          if (got >= Math.ceil(b.pts.length * 0.75)) {
            found.add(i); K.sfx.good();
            const g = K.$(`.na-bone[data-i="${i}"]`, svg); g.classList.add('hl');
            const [x, y] = b.pts[0];
            K.$('#naFound', svg).insertAdjacentHTML('beforeend', label(x, y - 50, b.n, { w: 80, fs: 20, bg: '#9a7bff', fg: '#fff' }));
            if (found.size === BONES.length) {
              down = false;
              H.insertAdjacentHTML('beforeend', `<rect width="1000" height="600" fill="#000" class="na-fade"/>`);
              F.talk(L('Con tìm đủ cả bộ xương rồi! Nhà khoa học tìm hoá thạch như vậy đó, nhờ đó mình biết khủng long trông thế nào.', 'You found the whole skeleton! Scientists dig up fossils just like this. That is how we know what dinosaurs looked like.'));
              complete('dig');
            } else K.say(b.n);
          }
        });
      };
      svg.addEventListener('pointerdown', e => { down = true; lastP = null; at(e); });
      svg.addEventListener('pointermove', at);
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => svg.addEventListener(ev, () => { down = false; }));
      svg.style.touchAction = 'none';
    }
    function teeth() {
      const order = K.shuffle(DINOS.map((_, i) => i));
      let k = 0;
      const jaws = diet => diet === 'meat'
        ? `<path d="M-120 -40 Q0 -90 120 -40 L120 -20 L-120 -20 Z" fill="#e87f8a"/>${[-100, -60, -20, 20, 60, 100].map(x => `<path d="M${x - 16} -24 L${x} 22 L${x + 16} -24 Z" fill="#fff" stroke="#ddd" stroke-width="2"/>`).join('')}<path d="M-120 40 Q0 90 120 40 L120 26 L-120 26 Z" fill="#e87f8a"/>${[-80, -40, 0, 40, 80].map(x => `<path d="M${x - 14} 30 L${x} -6 L${x + 14} 30 Z" fill="#fff" stroke="#ddd" stroke-width="2"/>`).join('')}`
        : `<path d="M-120 -40 Q0 -90 120 -40 L120 -20 L-120 -20 Z" fill="#e87f8a"/>${[-96, -64, -32, 0, 32, 64, 96].map(x => `<rect x="${x - 14}" y="-24" width="28" height="22" rx="5" fill="#fff" stroke="#ddd" stroke-width="2"/>`).join('')}<path d="M-120 40 Q0 90 120 40 L120 26 L-120 26 Z" fill="#e87f8a"/>${[-96, -64, -32, 0, 32, 64, 96].map(x => `<rect x="${x - 14}" y="4" width="28" height="22" rx="5" fill="#fff" stroke="#ddd" stroke-width="2"/>`).join('')}`;
      function show() {
        const d = DINOS[order[k]];
        let s = prehistoric() + `<rect x="40" y="40" width="560" height="520" rx="30" fill="#fff8" />`;
        s += dinoAt(d.k, d.k === 'brachio' ? 250 : 300, d.k === 'ptera' ? 420 : 300, d.k === 'brachio' ? 0.5 : d.k === 'raptor' ? 1.1 : 0.7);
        s += `<g transform="translate(320 450)"><circle r="130" fill="#fff" stroke="#9a7bff" stroke-width="6"/><g transform="scale(.9)">${jaws(d.diet)}</g></g>`;
        s += `<g id="naMeat" class="hit" transform="translate(800 200)"><rect x="-150" y="-110" width="300" height="200" rx="30" fill="#ffe1dc" stroke="#ff7a6b" stroke-width="6"/><text y="-20" text-anchor="middle" font-size="70">🍖</text><text y="56" text-anchor="middle" font-size="26" font-weight="900" fill="#e0584a">${L('Ăn thịt', 'Meat-eater')}</text></g>`;
        s += `<g id="naPlant" class="hit" transform="translate(800 440)"><rect x="-150" y="-110" width="300" height="200" rx="30" fill="#d6f6ea" stroke="#3fcf9e" stroke-width="6"/><text y="-20" text-anchor="middle" font-size="70">🌿</text><text y="56" text-anchor="middle" font-size="26" font-weight="900" fill="#25a77b">${L('Ăn cây lá', 'Plant-eater')}</text></g>`;
        const svg = F.draw(s);
        F.talk(L(`Nhìn răng của ${d.name} nè. Con đoán xem, nó ăn thịt hay ăn cây lá?`, `Look at ${d.name}'s teeth. Guess: does it eat meat or plants?`));
        let answered = false;
        const pickD = diet => {
          if (answered) return; answered = true;
          const right = diet === d.diet;
          K.wiggle(K.$(d.diet === 'meat' ? '#naMeat' : '#naPlant', svg));
          right ? K.sfx.good() : K.sfx.boing();
          const why = d.k === 'ptera' ? L('Pteranodon bắt cá ăn, nên nó ăn thịt.', 'Pteranodon caught fish, so it ate meat.')
            : d.diet === 'meat' ? L(`${d.name} có răng nhọn như dao để xé thịt.`, `${d.name} had sharp, pointy teeth for tearing meat.`)
              : L(`${d.name} có răng dẹt để nghiền lá cây.`, `${d.name} had flat teeth for mashing leaves.`);
          F.talk((right ? L('Con đoán đúng rồi! ', 'You guessed it! ') : L('Ồ, bất ngờ chưa! ', 'Oh, surprise! ')) + why, { onend: () => K.later(() => { if (!svg.isConnected) return; k++; if (k < order.length) show(); else { F.talk(L('Răng nhọn để ăn thịt, răng dẹt để ăn lá. Răng của con thì có cả hai loại đó!', 'Pointy teeth for meat, flat teeth for plants. Your teeth have both kinds!')); complete('teeth'); } }, 600) });
        };
        K.tap(K.$('#naMeat', svg), () => pickD('meat'));
        K.tap(K.$('#naPlant', svg), () => pickD('plant'));
      }
      show();
    }
    open('meet');
  }

  /* ================= 3) ĐẠI DƯƠNG ================= */
  const SEA = {
    dolphin: (s = 1) => `<g transform="scale(${s})"><path d="M-90 0 Q-40 -50 50 -30 Q90 -20 110 0 Q80 6 60 4 Q0 30 -60 16 L-110 30 L-96 4 L-120 -16 Z" fill="#7aa7d8"/><path d="M-10 -36 L10 -66 L22 -32 Z" fill="#6a93c4"/><path d="M-40 14 Q20 24 70 6" fill="#d6e8f8"/>${eye(70, -14, 5)}<path d="M96 0 q-10 6 -20 4" stroke="#2b2238" stroke-width="2.5" fill="none"/></g>`,
    turtle: (s = 1) => `<g transform="scale(${s})"><ellipse cx="-50" cy="-30" rx="40" ry="14" fill="#7bbf5a" transform="rotate(-30 -50 -30)"/><ellipse cx="-50" cy="30" rx="40" ry="14" fill="#7bbf5a" transform="rotate(30 -50 30)"/><ellipse cx="40" cy="-26" rx="24" ry="10" fill="#7bbf5a"/><ellipse cx="40" cy="26" rx="24" ry="10" fill="#7bbf5a"/><circle cx="80" cy="0" r="20" fill="#7bbf5a"/>${eye(88, -6, 4)}<ellipse cx="0" cy="0" rx="62" ry="48" fill="#c9a24a"/><path d="M-30 -10 l15 -18 h30 l15 18 l-15 18 h-30 Z" fill="none" stroke="#8a6a24" stroke-width="3"/></g>`,
    jelly: (s = 1) => `<g transform="scale(${s})"><path d="M-40 0 Q-40 -50 0 -50 Q40 -50 40 0 Q30 8 20 0 Q10 8 0 0 Q-10 8 -20 0 Q-30 8 -40 0 Z" fill="#ffb3e0" opacity=".85"/>${[-28, -12, 4, 20, 34].map((x, i) => `<path d="M${x} 4 q${i % 2 ? 8 : -8} 24 0 50 q${i % 2 ? -8 : 8} 20 0 36" stroke="#ff8fc0" stroke-width="4" fill="none" opacity=".8"/>`).join('')}${eye(-12, -22, 4)}${eye(12, -22, 4)}</g>`,
    coral: () => `<g><path d="M-80 0 Q-90 -60 -70 -90 M-80 0 Q-60 -50 -40 -70 M-80 0 Q-110 -40 -120 -60" stroke="#ff7a6b" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M20 0 Q10 -70 30 -110 M20 0 Q50 -60 70 -80" stroke="#ffb03d" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="110" cy="-30" r="30" fill="#c77bff"/><circle cx="100" cy="-40" r="6" fill="#e6c2ff"/><circle cx="118" cy="-22" r="6" fill="#e6c2ff"/>${ART.fish({ x: -10, y: -130, s: 0.5 })}</g>`,
    whale: (s = 1) => `<g transform="scale(${s})"><path d="M-260 -20 Q-200 -100 0 -90 Q180 -80 220 -10 Q200 40 60 50 Q-100 60 -200 20 L-300 -40 L-290 30 Z" fill="#4a6fb0"/><path d="M-140 30 Q0 56 160 20" stroke="#8fb0e0" stroke-width="16" fill="none"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${-60 + i * 30} 30 v18" stroke="#3a5a94" stroke-width="3"/>`).join('')}${eye(150, -30, 7)}<path d="M-20 30 Q20 80 70 70 Q40 50 30 30 Z" fill="#3d5f9e"/></g>`,
    octopus: (s = 1) => `<g transform="scale(${s})">${[-60, -40, -20, 0, 20, 40, 60, 75].map((x, i) => `<path d="M${x * 0.6} 10 q${x * 0.4} 30 ${x * 0.7} 60 q${i % 2 ? 14 : -14} 14 ${i % 2 ? 4 : -4} 24" stroke="#ff7a8a" stroke-width="12" fill="none" stroke-linecap="round"/>`).join('')}<ellipse cx="0" cy="-20" rx="50" ry="56" fill="#ff8a98"/>${eye(-16, -14, 8)}${eye(16, -14, 8)}<path d="M-8 10 q8 8 16 0" stroke="#2b2238" stroke-width="3" fill="none"/></g>`,
    angler: (s = 1) => `<g transform="scale(${s})"><path d="M-60 0 L-100 -30 L-96 30 Z" fill="#3a3a4a"/><ellipse cx="0" cy="0" rx="62" ry="46" fill="#4a4a5c"/><path d="M20 20 Q50 34 64 10" fill="#2a2a34"/><path d="M30 18 l6 -10 l6 10 l6 -10 l6 10" stroke="#fff" stroke-width="3" fill="none"/>${eye(30, -14, 7)}<path d="M10 -44 Q30 -100 70 -86" stroke="#6a6a7c" stroke-width="5" fill="none"/></g>`,
    bottle: () => `<g><rect x="-14" y="-40" width="28" height="70" rx="10" fill="#bfe6ff" opacity=".9" stroke="#7fbfe6" stroke-width="3"/><rect x="-8" y="-54" width="16" height="16" rx="3" fill="#4fa3ff"/><rect x="-14" y="-10" width="28" height="16" fill="#ff7a6b" opacity=".8"/></g>`,
  };
  function runOcean(stage, K) {
    const F = frame(stage, K);
    const MAXD = 1800;
    const ANIMALS = [
      { id: 'dolphin', x: 260, y: 250, a: SEA.dolphin(1), n: L('Cá heo', 'Dolphin'), f: L('Cá heo thở bằng phổi giống mình, nên phải ngoi lên mặt nước để thở.', 'Dolphins breathe air with lungs like us, so they swim up to the surface to breathe.') },
      { id: 'turtle', x: 760, y: 430, a: SEA.turtle(0.9), n: L('Rùa biển', 'Sea turtle'), f: L('Rùa biển bơi rất xa, rồi quay về đúng bãi biển nơi nó sinh ra để đẻ trứng.', 'Sea turtles swim very far, then return to the beach where they were born to lay eggs.') },
      { id: 'coral', x: 200, y: 640, a: SEA.coral(), n: L('San hô', 'Coral'), f: L('San hô trông như đá, nhưng thật ra là rất nhiều con vật nhỏ xíu sống cùng nhau.', 'Coral looks like rock, but it is really lots of tiny animals living together.') },
      { id: 'jelly', x: 720, y: 720, a: SEA.jelly(1.1), n: L('Con sứa', 'Jellyfish'), f: L('Sứa không có não và không có xương. Gặp sứa thì đừng chạm vào nhé, có con chích rất đau!', 'Jellyfish have no brain and no bones. Never touch one, some can sting!') },
      { id: 'whale', x: 520, y: 1000, a: SEA.whale(0.95), n: L('Cá voi xanh', 'Blue whale'), f: L('Cá voi xanh là con vật to nhất từ trước đến nay, to hơn cả khủng long!', 'The blue whale is the biggest animal that ever lived, even bigger than any dinosaur!') },
      { id: 'octopus', x: 230, y: 1300, a: SEA.octopus(0.9), n: L('Bạch tuộc', 'Octopus'), f: L('Bạch tuộc có tám xúc tu và có tới ba trái tim!', 'An octopus has eight arms and three hearts!') },
      { id: 'angler', x: 640, y: 1880, a: SEA.angler(1.1), n: L('Cá lồng đèn', 'Anglerfish'), f: L('Dưới sâu tối om, cá lồng đèn có một chiếc đèn nhỏ trên đầu để dụ cá nhỏ lại gần.', 'Deep down where it is dark, the anglerfish has a little light on its head to attract small fish.') },
    ];
    const BOTTLES = [[880, 160], [120, 420], [880, 860], [120, 1150], [880, 1600]];
    let s = `<defs><linearGradient id="naSeaG" x1="0" y1="0" x2="0" y2="2400" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7fd3ff"/><stop offset=".3" stop-color="#2a7fc8"/><stop offset=".6" stop-color="#0d2f66"/><stop offset="1" stop-color="#030816"/></linearGradient></defs>`;
    s += `<g id="naWorld"><rect x="0" y="-200" width="1000" height="260" fill="#bfe9ff"/><rect x="0" y="60" width="1000" height="2400" fill="url(#naSeaG)"/>${ART.sun(880, -60, 40)}
      <path d="M0 60 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" stroke="#e6f8ff" stroke-width="6" fill="none"/>
      <path d="M0 2300 Q250 2260 500 2300 T1000 2290 V2500 H0 Z" fill="#1a1a24"/>`;
    ANIMALS.forEach(a => { s += `<g class="na-an hit" data-id="${a.id}" transform="translate(${a.x} ${a.y})"><g class="${a.id === 'coral' ? '' : 'na-swim'}">${a.a}</g></g>`; });
    BOTTLES.forEach(([x, y], i) => { s += `<g class="na-bot hit" data-i="${i}" transform="translate(${x} ${y})"><g class="na-bob">${SEA.bottle()}<circle r="50" fill="transparent"/></g></g>`; });
    s += `</g>`;
    const mk = uid('lm');
    s += `<defs><mask id="${mk}"><rect width="1000" height="600" fill="#fff"/><path d="M560 270 L1000 120 L1000 470 Z" fill="#000" opacity=".85"/><circle cx="520" cy="270" r="110" fill="#000" opacity=".7"/></mask></defs>`;
    s += `<rect id="naDark" width="1000" height="600" fill="#000" opacity="0" mask="url(#${mk})" pointer-events="none"/>`;
    s += `<g id="naGlowL" pointer-events="none"><g class="na-glow"><circle cx="${640 + 77}" cy="${1880 - 95}" r="26" fill="#fff6a0" opacity=".5"/><circle cx="${640 + 77}" cy="${1880 - 95}" r="12" fill="#fffbd0"/></g></g>`;
    s += `<g id="naSub" transform="translate(470 270)" style="cursor:grab"><circle r="120" fill="transparent"/><ellipse cx="0" cy="0" rx="100" ry="52" fill="#ffc63d"/><rect x="-24" y="-82" width="48" height="40" rx="12" fill="#ffc63d"/><path d="M0 -82 v-26 h22" stroke="#8a6a24" stroke-width="6" fill="none"/>
      <circle cx="-30" cy="0" r="20" fill="#bfe6ff" stroke="#e3a514" stroke-width="6"/><circle cx="28" cy="0" r="20" fill="#bfe6ff" stroke="#e3a514" stroke-width="6"/><g transform="translate(-30 4) scale(.16)">${pony(0, 60, 1)}</g>
      <path d="M-100 0 l-30 -26 v52 Z" fill="#e3a514"/><circle cx="100" cy="0" r="10" fill="#fffbd0"/></g>`;
    s += `<g pointer-events="none"><rect x="958" y="40" width="20" height="520" rx="10" fill="#ffffff55"/><circle id="naDepthDot" cx="968" cy="40" r="14" fill="#ffc63d"/><text id="naDepthTxt" x="940" y="46" text-anchor="end" font-size="22" font-weight="900" fill="#fff">0 m</text></g>`;
    s += `<g pointer-events="none"><text id="naZone" x="24" y="44" font-size="24" font-weight="900" fill="#fff" stroke="#0005" stroke-width="4" paint-order="stroke">${L('Vùng có nắng', 'Sunlight zone')}</text><text id="naBotTxt" x="24" y="80" font-size="20" font-weight="900" fill="#fff" stroke="#0005" stroke-width="4" paint-order="stroke">🧴 0/5</text></g>`;
    const svg = F.draw(s);
    F.tb.innerHTML = `<button class="chip" id="naUp">⬆️ ${L('Lên', 'Up')}</button><button class="chip" id="naDown">⬇️ ${L('Lặn xuống', 'Dive')}</button>`;
    const world = K.$('#naWorld', svg), glowL = K.$('#naGlowL', svg), dark = K.$('#naDark', svg), sub = K.$('#naSub', svg);
    let d = 0, target = 0, zone = 0;
    const seen = new Set(); let bottles = 0, won = false;
    const zones = [L('Vùng có nắng', 'Sunlight zone'), L('Vùng chạng vạng', 'Twilight zone'), L('Vùng tối om', 'Midnight zone')];
    const zoneSay = [L('Ở gần mặt nước, ánh nắng chiếu xuống sáng trưng.', 'Near the surface, the sunlight shines down brightly.'), L('Xuống sâu hơn, nước tối dần vì ánh nắng không chiếu tới được.', 'Deeper down, it gets darker because sunlight cannot reach.'), L('Ở dưới rất sâu, tối om như ban đêm. Tàu ngầm phải bật đèn!', 'Very deep down, it is dark like night. The submarine turns on its light!')];
    F.talk(L('Mình đi tàu ngầm khám phá đại dương nhé! Con kéo tàu ngầm xuống để lặn sâu hơn, chạm vào các con vật để làm quen.', "Let's explore the ocean in a submarine! Drag the submarine down to dive deeper, and tap the animals to meet them."));
    idle(K, svg, () => L('Con kéo tàu ngầm xuống dưới nhé.', 'Drag the submarine down.'));
    let drag0 = null;
    sub.addEventListener('pointerdown', e => { e.preventDefault(); sub.setPointerCapture(e.pointerId); drag0 = { y: K.pt(svg, e).y, t: target }; });
    sub.addEventListener('pointermove', e => { if (!drag0) return; target = clamp(drag0.t + (K.pt(svg, e).y - drag0.y) * 3, 0, MAXD); });
    ['pointerup', 'pointercancel'].forEach(ev => sub.addEventListener(ev, () => { drag0 = null; }));
    sub.style.touchAction = 'none';
    K.tap(K.$('#naUp', F.tb), () => { target = clamp(target - 300, 0, MAXD); });
    K.tap(K.$('#naDown', F.tb), () => { target = clamp(target + 300, 0, MAXD); });
    const check = () => {
      if (won || seen.size < 5 || bottles < BOTTLES.length) return;
      won = true;
      K.later(() => K.win(L('Con đã khám phá đại dương và làm biển sạch hơn!', 'You explored the ocean and made the sea cleaner!')), 2500);
    };
    K.$$('.na-an', svg).forEach(g => K.tap(g, () => {
      const a = ANIMALS.find(a => a.id === g.dataset.id);
      K.wiggle(g); K.sfx.tap(); seen.add(a.id);
      F.talk(a.n + '! ' + a.f, { onend: check });
    }));
    K.$$('.na-bot', svg).forEach(g => K.tap(g, () => {
      if (g.dataset.got) return; g.dataset.got = 1; bottles++;
      g.remove(); K.sfx.good();
      K.$('#naBotTxt', svg).textContent = `🧴 ${bottles}/${BOTTLES.length}`;
      F.talk(bottles === BOTTLES.length ? L('Con nhặt hết chai nhựa rồi! Chai nhựa làm hại rùa và cá, nên mình không xả rác ra biển nhé.', 'You picked up all the bottles! Plastic hurts turtles and fish, so we never throw rubbish in the sea.') : L(`Nhặt được ${bottles} chai nhựa. Biển sạch hơn rồi!`, `${bottles} bottles picked up. The sea is cleaner!`), { onend: check });
    }));
    loop(K, svg, dt => {
      d += (target - d) * Math.min(1, dt * 4);
      world.setAttribute('transform', `translate(0 ${-d})`);
      glowL.setAttribute('transform', `translate(0 ${-d})`);
      const darkness = clamp((d - 500) / 1100, 0, 0.88);
      dark.setAttribute('opacity', darkness.toFixed(3));
      K.$('#naDepthDot', svg).setAttribute('cy', 40 + d / MAXD * 520);
      const m = Math.round(d / MAXD * 2000 / 10) * 10;
      K.$('#naDepthTxt', svg).setAttribute('y', 46 + d / MAXD * 520);
      K.$('#naDepthTxt', svg).textContent = `${m} m`;
      const z = d < 600 ? 0 : d < 1300 ? 1 : 2;
      if (z !== zone) { zone = z; K.$('#naZone', svg).textContent = zones[z]; if (!speechSynthesis.speaking) F.talk(zoneSay[z]); else F.cap.textContent = zoneSay[z]; }
    });
  }

  /* ================= 4) MÂY VÀ MƯA ================= */
  function runWater(stage, K) {
    const F = frame(stage, K);
    const CL = { x: 300, y: 190 };
    let s = ART.sky('day') + `<g id="naSun" class="hit"><circle cx="130" cy="110" r="80" fill="transparent"/>${ART.sun(130, 110, 55)}</g>`;
    s += ART.mountain(800, 470, 380, 280, '#86b871', '#6e9f5c', true) + `<path d="M560 470 L1000 470 L1000 600 L560 600 Z" fill="#9ad46f"/>`;
    s += `<path d="M0 450 Q260 430 560 470 L600 600 L0 600 Z" fill="#4fb3e8"/><path class="na-flow" d="M20 480 h500" stroke="#bfe9ff" stroke-width="5"/>`;
    s += `<path id="naRiver" d="M780 300 Q760 380 700 420 Q640 460 560 490" stroke="#8fd3f5" stroke-width="16" fill="none" stroke-linecap="round" opacity=".35"/><path id="naRiverF" d="M780 300 Q760 380 700 420 Q640 460 560 490" stroke="#4fb3e8" stroke-width="10" fill="none" stroke-linecap="round" opacity="0"/>`;
    s += `<g id="naVap"></g><g id="naCloud" transform="translate(${CL.x} ${CL.y}) scale(0.01)"><g id="naCloudC" fill="#fff"><ellipse cx="0" cy="0" rx="80" ry="34"/><circle cx="-36" cy="-18" r="34"/><circle cx="18" cy="-32" r="42"/><circle cx="56" cy="-10" r="28"/></g><circle r="110" fill="transparent"/></g>`;
    s += `<g id="naRain" class="na-rain" opacity="0">${Array.from({ length: 22 }, (_, i) => `<path d="M${680 + (i * 23) % 200} ${210 + (i * 37) % 100} l-6 22" stroke="#4fa3ff" stroke-width="4" stroke-linecap="round" style="animation-delay:${(i % 6) / 10}s"/>`).join('')}</g><g id="naLabels"></g>`;
    const svg = F.draw(s);
    const labels = K.$('#naLabels', svg), cloud = K.$('#naCloud', svg);
    const addLabel = (x, y, t) => labels.insertAdjacentHTML('beforeend', `<g class="na-fade">${label(x, y, t, { w: 95, fs: 20, bg: '#9a7bff', fg: '#fff' })}</g>`);
    let step = 'guess', heat = 0, cx = CL.x, cy = CL.y, sc = 0.01;
    const setCloud = () => cloud.setAttribute('transform', `translate(${cx} ${cy}) scale(${sc})`);
    guess(K, L('Con đoán xem: khi nắng chiếu xuống biển, nước đi đâu?', 'Guess: when the sun shines on the sea, where does the water go?'),
      [{ e: '☁️', t: L('Bay lên trời', 'Up into the sky') }, { e: '🕳️', t: L('Chui xuống đất', 'Down into the ground') }, { e: '✨', t: L('Biến mất luôn', 'It disappears') }], i => {
        step = 'heat';
        F.talk((i === 0 ? L('Con đoán đúng rồi! ', 'You guessed it! ') : L('Mình cùng xem nhé! ', "Let's find out! ")) + L('Con chạm vào Mặt Trời để sưởi ấm biển nào.', 'Tap the Sun to warm up the sea.'));
      });
    idle(K, svg, () => ({ heat: L('Chạm vào Mặt Trời nhé.', 'Tap the Sun.'), wind: L('Kéo đám mây sang phía ngọn núi nhé.', 'Drag the cloud over to the mountain.'), rain: L('Chạm vào đám mây xám xem.', 'Tap the grey cloud.') })[step]);
    K.tap(K.$('#naSun', svg), () => {
      if (step !== 'heat') return;
      heat++; K.wiggle(K.$('#naSun', svg)); K.sfx.whoosh();
      const v = K.$('#naVap', svg);
      for (let i = 0; i < 6; i++) v.insertAdjacentHTML('beforeend', `<g transform="translate(${80 + K.rnd(400)} ${460})"><path class="na-rise" style="animation-delay:${i * 0.15}s" d="M0 0 q-8 -10 0 -20 q8 -10 0 -20" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/></g>`);
      sc = [0.01, 0.45, 0.7, 0.95, 1.15][heat] || 1.15; setCloud();
      if (heat === 1) { addLabel(260, 420, L('Bốc hơi', 'Evaporation')); F.talk(L('Nắng làm nước ấm lên, biến thành hơi nước nhẹ tênh, bay lên trời. Gọi là bốc hơi.', 'The sun warms the water. It turns into light water vapour that floats up. That is evaporation.')); }
      if (heat === 4) {
        step = 'wind';
        addLabel(CL.x, CL.y - 90, L('Ngưng tụ', 'Condensation'));
        F.talk(L('Lên cao trời lạnh, hơi nước tụ lại thành những giọt nước nhỏ xíu, tạo thành đám mây. Gọi là ngưng tụ. Giờ con kéo đám mây sang ngọn núi nhé, như gió thổi vậy.', 'High up it is cold, so the vapour gathers into tiny drops and makes a cloud. That is condensation. Now drag the cloud to the mountain, like the wind.'));
      }
    });
    let dragC = null;
    cloud.addEventListener('pointerdown', e => { if (step !== 'wind') return; e.preventDefault(); cloud.setPointerCapture(e.pointerId); const p = K.pt(svg, e); dragC = { dx: cx - p.x, dy: cy - p.y }; });
    cloud.addEventListener('pointermove', e => {
      if (!dragC) return; const p = K.pt(svg, e); cx = clamp(p.x + dragC.dx, 150, 880); cy = clamp(p.y + dragC.dy, 110, 260);
      const t = clamp((cx - CL.x) / 420, 0, 1); sc = 1.15 + t * 0.35; setCloud();
      K.$('#naCloudC', svg).setAttribute('fill', t > 0.5 ? '#b9c0cc' : '#fff');
      if (cx > 700) {
        dragC = null; step = 'rain'; cx = 790; cy = 170; sc = 1.5; setCloud(); K.$('#naCloudC', svg).setAttribute('fill', '#9aa3b2');
        K.sfx.boing();
        F.talk(L('Đám mây gặp núi cao, lạnh hơn nữa, nặng trĩu nước và chuyển màu xám. Con chạm vào đám mây xem!', 'The cloud meets the cold mountain. It gets heavy with water and turns grey. Tap the cloud!'));
      }
    });
    ['pointerup', 'pointercancel'].forEach(ev => cloud.addEventListener(ev, () => { dragC = null; }));
    cloud.style.touchAction = 'none';
    K.tap(cloud, () => {
      if (step !== 'rain') return;
      step = 'flow'; K.sfx.splash();
      K.$('#naRain', svg).setAttribute('opacity', 1);
      addLabel(790, 330, L('Mưa', 'Rain'));
      F.talk(L('Những giọt nước to và nặng quá, rơi xuống thành mưa!', 'The drops get big and heavy, and fall down as rain!'));
      K.later(() => {
        if (!svg.isConnected) return;
        const r = K.$('#naRiverF', svg); r.setAttribute('opacity', 1); r.classList.add('na-flow');
        addLabel(660, 520, L('Sông chảy ra biển', 'River to the sea'));
        F.talk(L('Nước mưa chảy thành suối, thành sông, rồi chảy về biển. Rồi nắng lại chiếu, nước lại bốc hơi. Vòng tuần hoàn của nước cứ thế lặp lại mãi mãi!', 'Rainwater runs into streams and rivers, back to the sea. Then the sun shines again and the water rises again. The water cycle goes round and round forever!'), { onend: () => K.later(() => svg.isConnected && mirror(), 1500) });
      }, 3500);
    });
    function mirror() {
      F.tb.innerHTML = '';
      let m = `<rect width="1000" height="600" fill="#dff3f6"/><rect x="0" y="0" width="1000" height="600" fill="url(#naTile)"/><defs><pattern id="naTile" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="none" stroke="#c4e4ea" stroke-width="3"/></pattern></defs>`;
      m += `<rect x="300" y="60" width="400" height="420" rx="24" fill="#cfe9ff" stroke="#9aa3b0" stroke-width="12"/><path d="M340 100 l60 -20 M340 140 l100 -40" stroke="#fff" stroke-width="8" opacity=".7" stroke-linecap="round"/>`;
      m += `<g id="naFog" opacity="0"><ellipse cx="500" cy="300" rx="130" ry="100" fill="#fff" opacity=".85"/></g><g id="naDrops"></g>`;
      m += pony(500, 640, 1.3, 'happy');
      m += `<g id="naBreath" opacity="0"><path d="M500 430 q-20 -30 0 -60 q20 -30 0 -60" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
      const svg2 = F.draw(m);
      const btn = K.el('button', 'chip na-hold', `😮‍💨 ${L('Giữ để hà hơi vào gương', 'Hold to breathe on the mirror')}`);
      F.tb.appendChild(btn);
      F.talk(L('Thử nghiệm nhỏ nhé: cái gương lạnh. Con giữ nút để hà hơi vào gương xem chuyện gì xảy ra.', 'A little experiment: the mirror is cold. Hold the button to breathe on it and see what happens.'));
      let hold = 0, t = null, finished = false;
      const fog = K.$('#naFog', svg2), br = K.$('#naBreath', svg2);
      const start = () => { if (finished) return; btn.classList.add('on'); br.setAttribute('opacity', 1); K.sfx.whoosh(); t = setInterval(() => { hold += 0.1; fog.setAttribute('opacity', clamp(hold / 2, 0, 1).toFixed(2)); if (hold >= 2.2) done(); }, 100); };
      const stop = () => { btn.classList.remove('on'); br.setAttribute('opacity', 0); clearInterval(t); };
      const done = () => {
        stop(); finished = true;
        K.$('#naDrops', svg2).innerHTML = Array.from({ length: 12 }, (_, i) => `<ellipse class="na-fade" cx="${400 + (i * 47) % 200}" cy="${230 + (i * 31) % 140}" rx="6" ry="8" fill="#9fd3f5"/>`).join('');
        K.sfx.magic();
        F.talk(L('Gương mờ đi và có giọt nước! Hơi thở ấm có hơi nước, gặp gương lạnh liền biến thành giọt nước. Mây trên trời cũng được tạo ra giống y như vậy đó!', 'The mirror goes foggy, with little drops! Your warm breath has water vapour. On the cold mirror it turns into drops. Clouds in the sky form the very same way!'),
          { onend: () => K.later(() => svg2.isConnected && K.win(L('Con đã hiểu vòng tuần hoàn của nước!', 'You learned the water cycle!')), 600) });
      };
      btn.addEventListener('pointerdown', start);
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, stop));
      K.onLeave(() => clearInterval(t));
    }
  }

  /* ================= 5) NAM CHÂM ================= */
  const OBJ = {
    nail: `<path d="M-6 -50 h12 v76 l-6 18 l-6 -18 Z" fill="#9aa3b0" stroke="#6b7480" stroke-width="2"/><rect x="-18" y="-58" width="36" height="10" rx="4" fill="#8a93a0"/>`,
    clip: `<path d="M-10 40 V-30 Q-10 -46 4 -46 Q18 -46 18 -30 V30 Q18 40 10 40 Q2 40 2 30 V-20" stroke="#8fa0b8" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    screw: `<path d="M-8 -30 h16 v56 l-8 14 l-8 -14 Z" fill="#a8b0bc"/>${[-20, -8, 4, 16].map(y => `<path d="M-10 ${y} l20 6" stroke="#6b7480" stroke-width="3"/>`).join('')}<ellipse cx="0" cy="-34" rx="20" ry="8" fill="#8a93a0"/><path d="M-8 -34 h16" stroke="#555" stroke-width="3"/>`,
    pencil: `<g transform="rotate(-30)"><rect x="-10" y="-50" width="20" height="80" fill="#ffc63d"/><rect x="-10" y="-58" width="20" height="10" fill="#ff8fc0"/><path d="M-10 30 L0 52 L10 30 Z" fill="#f2d7b0"/><path d="M-3 46 L0 52 L3 46 Z" fill="#3a3346"/></g>`,
    eraser: `<rect x="-34" y="-20" width="68" height="40" rx="8" fill="#ff9fb8"/><rect x="-34" y="-20" width="26" height="40" rx="8" fill="#4fa3ff"/>`,
    cup: `<path d="M-30 -40 L30 -40 L22 40 L-22 40 Z" fill="#7fd3ff" opacity=".75" stroke="#4fa3ff" stroke-width="3"/><path d="M-26 -20 H26" stroke="#fff" stroke-width="4" opacity=".7"/>`,
    leaf: `<path d="M-40 20 Q-10 -50 40 -30 Q20 40 -40 20 Z" fill="#6cc24a"/><path d="M-40 20 Q0 -6 40 -30" stroke="#4f9a36" stroke-width="3" fill="none"/>`,
  };
  const ITEMS_M = [
    { k: 'nail', mag: true, n: L('cây đinh', 'a nail'), why: L('Đinh làm bằng sắt, nên nam châm hút.', 'A nail is made of iron, so the magnet pulls it.') },
    { k: 'pencil', mag: false, n: L('cây bút chì', 'a pencil'), why: L('Bút chì làm bằng gỗ, nam châm không hút.', 'A pencil is made of wood. Magnets do not pull wood.') },
    { k: 'clip', mag: true, n: L('cái kẹp giấy', 'a paper clip'), why: L('Kẹp giấy làm bằng thép, có sắt bên trong, nên bị hút.', 'A paper clip is made of steel, which has iron in it, so it sticks.') },
    { k: 'eraser', mag: false, n: L('cục tẩy', 'an eraser'), why: L('Cục tẩy làm bằng cao su, nam châm không hút.', 'An eraser is made of rubber. Magnets do not pull rubber.') },
    { k: 'screw', mag: true, n: L('con ốc vít', 'a screw'), why: L('Ốc vít bằng sắt, nên nam châm hút dính.', 'This screw is made of iron, so it sticks to the magnet.') },
    { k: 'cup', mag: false, n: L('cái cốc nhựa', 'a plastic cup'), why: L('Cốc làm bằng nhựa, nam châm không hút.', 'The cup is plastic. Magnets do not pull plastic.') },
    { k: 'leaf', mag: false, n: L('chiếc lá', 'a leaf'), why: L('Lá cây không có sắt, nam châm không hút.', 'A leaf has no iron, so the magnet does not pull it.') },
  ];
  const magnetArt = `<g><path d="M-50 -40 V10 A50 50 0 0 0 50 10 V-40 H22 V10 A22 22 0 0 1 -22 10 V-40 Z" fill="#e85d5d"/><rect x="-50" y="-62" width="28" height="22" fill="#d9d6ea"/><rect x="22" y="-62" width="28" height="22" fill="#d9d6ea"/><path d="M8 10 A8 8 0 0 1 -8 10" fill="none"/></g>`;
  function runMagnet(stage, K) {
    const F = frame(stage, K);
    const POS = ITEMS_M.map((_, i) => [120 + i * 127, 440]);
    let s = `<rect width="1000" height="600" fill="#fff6ec"/><rect x="0" y="390" width="1000" height="210" fill="#e9c08a"/><path d="M0 390 H1000" stroke="#c9a06a" stroke-width="8"/>`;
    s += `<g><rect x="30" y="30" width="300" height="150" rx="24" fill="#ffe1dc" stroke="#ff7a6b" stroke-width="5"/><text x="180" y="66" text-anchor="middle" font-size="24" font-weight="900" fill="#e0584a">🧲 ${L('Hút', 'Sticks')}</text></g>`;
    s += `<g><rect x="670" y="30" width="300" height="150" rx="24" fill="#ebe4ff" stroke="#9a7bff" stroke-width="5"/><text x="820" y="66" text-anchor="middle" font-size="24" font-weight="900" fill="#7656e0">🚫 ${L('Không hút', "Doesn't stick")}</text></g>`;
    ITEMS_M.forEach((it, i) => { s += `<g class="na-obj" data-i="${i}" transform="translate(${POS[i][0]} ${POS[i][1]})"><g>${OBJ[it.k]}</g></g>`; });
    s += `<g id="naMag" transform="translate(500 250)"><circle r="80" fill="transparent"/>${magnetArt}</g>`;
    const svg = F.draw(s);
    const mag = K.$('#naMag', svg);
    let cur = -1, phase = 'idle', nYes = 0, nNo = 0;
    const md = K.drag(mag, svg, {
      onMove(x, y) {
        if (phase !== 'test') return;
        const [ox, oy] = POS[cur];
        if (ITEMS_M[cur].mag && dist(x, y + 40, ox, oy) < 110) stick(x, y);
      },
      onDrop(x, y) {
        if (phase !== 'test') return false;
        const [ox, oy] = POS[cur];
        if (!ITEMS_M[cur].mag && dist(x, y + 40, ox, oy) < 130) { nope(); }
        return false;
      },
    });
    mag.dataset.locked = 1;
    F.talk(L('Nam châm có phép thuật hút đồ vật đó! Nhưng nó hút được những gì nhỉ? Mình thử từng món nhé.', 'Magnets can pull things! But which things? Let us test each one.'), { onend: () => K.later(() => svg.isConnected && nextObj(), 300) });
    idle(K, svg, () => phase === 'test' ? L(`Con kéo nam châm màu đỏ lại gần ${ITEMS_M[cur].n} nhé.`, `Drag the red magnet close to ${ITEMS_M[cur].n}.`) : null);
    let guessed = 0;
    function nextObj() {
      cur++;
      if (cur >= ITEMS_M.length) {
        phase = 'end';
        F.talk(L('Nam châm hút những đồ làm bằng sắt, như đinh, kẹp giấy, ốc vít. Gỗ, nhựa, cao su và lá cây thì không bị hút.', 'Magnets pull things made of iron, like nails, paper clips and screws. Wood, plastic, rubber and leaves do not stick.'),
          { onend: () => K.later(() => svg.isConnected && K.win(L('Con đã thử nam châm với bảy món đồ!', 'You tested the magnet on seven things!')), 500) });
        return;
      }
      const it = ITEMS_M[cur], g = K.$(`.na-obj[data-i="${cur}"]`, svg);
      g.firstElementChild.classList.add('na-pulse');
      guess(K, L(`Con đoán xem: nam châm có hút ${it.n} không?`, `Guess: will the magnet pull ${it.n}?`), [{ svg: `<g transform="scale(.9)">${OBJ[it.k]}</g>`, t: L('Có, hút!', 'Yes, it sticks!') }, { e: '🚫', t: L('Không hút', 'No') }], i => {
        guessed = i; phase = 'test'; delete mag.dataset.locked;
        F.talk(L(`Con kéo nam châm lại gần ${it.n} xem!`, `Drag the magnet close to ${it.n} and see!`));
      });
    }
    function result(yes) {
      const it = ITEMS_M[cur], right = (guessed === 0) === yes;
      F.talk((right ? L('Con đoán đúng rồi! ', 'You guessed it! ') : L('Ồ, bất ngờ chưa! ', 'Oh, surprise! ')) + it.why, { onend: () => K.later(() => svg.isConnected && nextObj(), 500) });
    }
    function stick(x, y) {
      phase = 'busy'; mag.dataset.locked = 1; K.sfx.boing();
      const g = K.$(`.na-obj[data-i="${cur}"]`, svg); g.firstElementChild.classList.remove('na-pulse');
      g.setAttribute('transform', `translate(${x} ${y + 70})`);
      K.later(() => {
        if (!svg.isConnected) return;
        const tx = 70 + (nYes % 4) * 70, ty = 130; nYes++;
        g.setAttribute('transform', `translate(${tx} ${ty}) scale(.55)`);
        md.reset(); K.sfx.good(); result(true);
      }, 900);
    }
    function nope() {
      phase = 'busy'; mag.dataset.locked = 1; K.sfx.oops();
      const g = K.$(`.na-obj[data-i="${cur}"]`, svg); g.firstElementChild.classList.remove('na-pulse'); K.wiggle(g);
      F.talk(L('Không nhúc nhích gì cả!', 'It does not move at all!'));
      K.later(() => {
        if (!svg.isConnected) return;
        const tx = 710 + (nNo % 4) * 70, ty = 130; nNo++;
        g.setAttribute('transform', `translate(${tx} ${ty}) scale(.55)`);
        result(false);
      }, 1200);
    }
  }

  /* ================= 6) BÓNG TỐI & ÁNH SÁNG ================= */
  const SIL = {
    bird: `<path d="M-20 0 Q-120 -90 -200 -60 Q-120 -40 -60 10 Z"/><path d="M20 0 Q120 -90 200 -60 Q120 -40 60 10 Z"/><ellipse cx="0" cy="10" rx="60" ry="26"/><circle cx="60" cy="-6" r="22"/><path d="M78 -6 L110 2 L78 10 Z"/><path d="M-50 20 L-110 40 L-60 30 Z"/>`,
    dog: `<path d="M-80 60 Q-100 -20 -40 -60 Q0 -80 40 -60 L120 -40 Q140 -30 130 -10 L60 0 L120 10 Q130 30 110 36 L40 34 Q0 60 -10 80 Z"/><path d="M-40 -60 Q-60 -110 -20 -120 Q0 -90 -10 -60 Z"/><circle cx="30" cy="-36" r="8" fill="#ffe9b0"/>`,
    rabbit: `<ellipse cx="0" cy="20" rx="70" ry="56"/><path d="M-30 -20 Q-60 -140 -30 -150 Q-6 -100 -10 -20 Z"/><path d="M20 -20 Q30 -150 60 -140 Q60 -80 30 -20 Z"/><circle cx="30" cy="10" r="8" fill="#ffe9b0"/><ellipse cx="66" cy="30" rx="10" ry="8"/>`,
  };
  function runShadow(stage, K) {
    const F = frame(stage, K);
    const G = 470, OBJS = [{ x: 380, h: 205, w: 34, art: ART.tree(380, G, 0.8) }, { x: 640, h: 155, w: 26, art: pony(640, G, 0.8) }];
    let s = `<rect width="1000" height="600" fill="#bfe6ff" id="naSky"/><rect y="${G - 70}" width="1000" height="${600 - G + 70}" fill="#a8d98a"/><path d="M0 ${G - 70} H1000" stroke="#8fc46f" stroke-width="4"/>`;
    s += `<g id="naShadows"></g>${OBJS.map(o => o.art).join('')}<path d="M120 ${G} A380 380 0 0 1 880 ${G}" stroke="#ffffff88" stroke-width="4" stroke-dasharray="10 12" fill="none"/>`;
    s += `<g id="naLight" transform="translate(500 ${G - 380})"><circle r="70" fill="transparent"/><circle r="46" fill="#ffd84a" opacity=".35"/><circle r="34" fill="#ffd84a"/><circle cx="-10" cy="-4" r="4" fill="#a86a14"/><circle cx="10" cy="-4" r="4" fill="#a86a14"/><path d="M-9 8 Q0 15 9 8" stroke="#a86a14" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
    const svg = F.draw(s);
    const light = K.$('#naLight', svg), sh = K.$('#naShadows', svg);
    const seen = { left: 0, right: 0, high: 0, low: 0 };
    let ang = Math.PI / 2, phase = 'guess', lastNote = '';
    const place = () => {
      const lx = 500 + Math.cos(ang) * 380, ly = G - Math.sin(ang) * 380;
      light.setAttribute('transform', `translate(${lx} ${ly})`);
      sh.innerHTML = OBJS.map(o => {
        const topY = G - o.h; let tipX;
        if (ly >= topY - 5) tipX = o.x + Math.sign(o.x - lx || 1) * 460;
        else tipX = lx + (o.x - lx) * (G - ly) / (topY - ly);
        tipX = clamp(tipX, o.x - 460, o.x + 460);
        const len = Math.abs(tipX - o.x), tw = o.w * (1.6 + len / 260);
        return `<path d="M${o.x - o.w} ${G - 4} L${o.x + o.w} ${G - 4} L${tipX + tw} ${G + 30} L${tipX - tw} ${G + 30} Z" fill="#1a2a10" opacity=".3"/><ellipse cx="${tipX}" cy="${G + 30}" rx="${tw}" ry="12" fill="#1a2a10" opacity=".3"/>`;
      }).join('');
      const elev = ang * 180 / Math.PI;
      K.$('#naSky', svg).setAttribute('fill', elev < 30 || elev > 150 ? '#ffc9a0' : '#bfe6ff');
      return { elev, lx };
    };
    place();
    const tryNote = () => {
      if (phase !== 'explore') return;
      const elev = ang * 180 / Math.PI, side = elev > 100 ? 'left' : elev < 80 ? 'right' : '';
      if (side && !seen[side]) { seen[side] = 1; note(side === 'left' ? L('Mặt Trời ở bên trái, bóng nằm sang bên phải.', 'Sun on the left, the shadows point right.') : L('Mặt Trời ở bên phải, bóng nằm sang bên trái.', 'Sun on the right, the shadows point left.')); }
      if ((elev < 30 || elev > 150) && !seen.low) { seen.low = 1; note(L('Mặt Trời xuống thấp, bóng dài ơi là dài! Giống buổi chiều vậy.', 'When the Sun is low, the shadows get really long! Like in the late afternoon.')); }
      if (elev > 75 && elev < 105 && !seen.high && (seen.left || seen.right)) { seen.high = 1; note(L('Mặt Trời lên cao trên đầu, bóng ngắn tũn! Giống buổi trưa.', 'When the Sun is high overhead, the shadows are short! Like at noon.')); }
      if (seen.left && seen.right && seen.low && seen.high) {
        phase = 'done';
        K.later(() => F.talk(L('Ánh sáng đi theo đường thẳng. Khi có vật chắn ánh sáng lại, phía sau tối đi, đó là cái bóng.', 'Light travels in straight lines. When something blocks the light, there is a dark patch behind it. That is a shadow.'), { onend: () => K.later(() => svg.isConnected && puppets(), 800) }), 2200);
      }
    };
    const note = t => { if (t === lastNote) return; lastNote = t; F.talk(t); };
    let drag = false;
    light.addEventListener('pointerdown', e => { if (phase !== 'explore') return; e.preventDefault(); light.setPointerCapture(e.pointerId); drag = true; });
    light.addEventListener('pointermove', e => { if (!drag) return; const p = K.pt(svg, e); ang = clamp(Math.atan2(G - p.y, p.x - 500), 0.2, Math.PI - 0.2); place(); tryNote(); });
    ['pointerup', 'pointercancel'].forEach(ev => light.addEventListener(ev, () => { drag = false; }));
    light.style.touchAction = 'none';
    idle(K, svg, () => phase === 'explore' ? L('Con kéo Mặt Trời sang trái, sang phải, lên cao, xuống thấp nhé.', 'Drag the Sun left, right, high and low.') : null);
    guess(K, L('Con đoán xem: nếu Mặt Trời ở bên trái, bóng cây sẽ nằm ở đâu?', 'Guess: if the Sun is on the left, where will the tree’s shadow be?'), [{ e: '⬅️', t: L('Bên trái', 'On the left') }, { e: '➡️', t: L('Bên phải', 'On the right') }], i => {
      ang = Math.PI * 0.8; place();
      phase = 'explore';
      F.talk((i === 1 ? L('Con đoán đúng rồi! ', 'You guessed it! ') : L('Ồ, bất ngờ chưa! ', 'Oh, surprise! ')) + L('Bóng luôn nằm phía ngược với Mặt Trời. Giờ con kéo Mặt Trời đi khắp bầu trời xem bóng thay đổi nhé!', 'The shadow is always on the opposite side from the Sun. Now drag the Sun across the sky and watch the shadows change!'));
      seen.left = 1;
    });
    function puppets() {
      let s2 = `<rect width="1000" height="600" fill="#2a2440"/><rect x="560" y="40" width="420" height="520" rx="10" fill="#f2e6c8"/><defs><radialGradient id="naLamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff6c8"/><stop offset="1" stop-color="#f2e6c8"/></radialGradient></defs><rect x="560" y="40" width="420" height="520" rx="10" fill="url(#naLamp)"/>`;
      s2 += `<path d="M110 300 L560 40 L560 560 Z" fill="#fff6c8" opacity=".18"/><g transform="translate(80 300)"><rect x="-30" y="40" width="60" height="140" fill="#8a5a34"/><path d="M-50 -40 L50 -40 L30 40 L-30 40 Z" fill="#ffc63d"/><circle cx="30" cy="0" r="16" fill="#fffbd0"/></g>`;
      s2 += `<g id="naHand" transform="translate(360 300) scale(.42)"></g><g id="naShad" transform="translate(770 300) scale(1.05)"></g>`;
      const svg3 = F.draw(s2);
      const tried = new Set();
      F.tb.innerHTML = [['bird', '🐦', L('Chim', 'Bird')], ['dog', '🐶', L('Chó', 'Dog')], ['rabbit', '🐰', L('Thỏ', 'Rabbit')]].map(([k, e, t]) => `<button class="chip" data-k="${k}">${e} ${t}</button>`).join('');
      F.talk(L('Giờ mình chơi bóng tay nhé! Đèn chiếu vào tay, bóng in lên tường. Con chọn một con vật.', "Now let's make hand shadows! The lamp shines on the hands and the shadow falls on the wall. Pick an animal."));
      const ANIM = { bird: 'na-flap', dog: 'na-jaw', rabbit: 'na-wag' };
      const SAY = { bird: L('Hai bàn tay móc ngón cái vào nhau, vẫy vẫy: con chim bay trên tường!', 'Hook your thumbs together and wiggle your fingers: a bird flies on the wall!'), dog: L('Bàn tay khép lại, ngón cái dựng lên làm tai: chú chó há miệng gâu gâu!', 'Close your hand and lift your thumb for an ear: a dog opens its mouth, woof woof!'), rabbit: L('Giơ hai ngón tay lên làm tai: chú thỏ vẫy tai!', 'Hold up two fingers for ears: a bunny wiggles its ears!') };
      K.$$('.chip', F.tb).forEach(b => K.tap(b, () => {
        const k = b.dataset.k; tried.add(k); b.classList.add('done');
        K.$$('.chip', F.tb).forEach(x => x.classList.toggle('on', x === b));
        K.$('#naHand', svg3).innerHTML = `<g fill="#f0c09a" stroke="#d9a27a" stroke-width="6">${SIL[k]}</g>`;
        K.$('#naShad', svg3).innerHTML = `<g class="${ANIM[k]}" fill="#2a2440" opacity=".88">${SIL[k]}</g>`;
        K.sfx.magic();
        F.talk(SAY[k] + (tried.size === 3 ? L(' Tay ở giữa đèn và tường, chắn ánh sáng, nên có bóng.', ' Your hands are between the lamp and the wall, blocking the light, so there is a shadow.') : ''), {
          onend: () => { if (tried.size === 3 && svg3.isConnected) K.later(() => K.win(L('Con đã làm được ba cái bóng tay!', 'You made three hand shadows!')), 500); },
        });
      }));
    }
  }

  /* ================= 7) CẢM XÚC ================= */
  const FEEL = {
    happy: { n: L('Vui', 'Happy'), e: '😊' }, sad: { n: L('Buồn', 'Sad'), e: '😢' }, angry: { n: L('Giận', 'Angry'), e: '😠' },
    scared: { n: L('Sợ', 'Scared'), e: '😨' }, surprised: { n: L('Ngạc nhiên', 'Surprised'), e: '😲' }, shy: { n: L('Ngại', 'Shy'), e: '😳' },
  };
  function face(kind, r = 60) {
    const k = r / 60;
    const eyes = {
      happy: `<path d="M-26 -8 q8 -10 16 0 M10 -8 q8 -10 16 0" stroke="#2b2238" stroke-width="5" fill="none" stroke-linecap="round"/>`,
      sad: `<circle cx="-18" cy="-6" r="6" fill="#2b2238"/><circle cx="18" cy="-6" r="6" fill="#2b2238"/><path d="M-30 -22 l16 -6 M30 -22 l-16 -6" stroke="#2b2238" stroke-width="4" stroke-linecap="round"/><path d="M-20 4 q-3 10 0 14 q3 -4 0 -14" fill="#7fc4ff"/>`,
      angry: `<circle cx="-18" cy="-4" r="6" fill="#2b2238"/><circle cx="18" cy="-4" r="6" fill="#2b2238"/><path d="M-30 -22 l18 8 M30 -22 l-18 8" stroke="#2b2238" stroke-width="5" stroke-linecap="round"/>`,
      scared: `<circle cx="-18" cy="-6" r="9" fill="#fff" stroke="#2b2238" stroke-width="3"/><circle cx="18" cy="-6" r="9" fill="#fff" stroke="#2b2238" stroke-width="3"/><circle cx="-18" cy="-6" r="3.5" fill="#2b2238"/><circle cx="18" cy="-6" r="3.5" fill="#2b2238"/><path d="M-30 -26 q10 -6 18 0 M30 -26 q-10 -6 -18 0" stroke="#2b2238" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
      surprised: `<circle cx="-18" cy="-8" r="8" fill="#2b2238"/><circle cx="18" cy="-8" r="8" fill="#2b2238"/><circle cx="-15" cy="-11" r="2.5" fill="#fff"/><circle cx="21" cy="-11" r="2.5" fill="#fff"/><path d="M-30 -28 q10 -8 20 0 M30 -28 q-10 -8 -20 0" stroke="#2b2238" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
      shy: `<path d="M-26 0 q8 6 16 0 M10 0 q8 6 16 0" stroke="#2b2238" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
      neutral: `<circle cx="-18" cy="-6" r="6" fill="#2b2238"/><circle cx="18" cy="-6" r="6" fill="#2b2238"/>`,
    }[kind];
    const mouth = {
      happy: `<path d="M-20 14 Q0 36 20 14 Z" fill="#c84a4a"/>`, sad: `<path d="M-16 28 Q0 16 16 28" stroke="#8a3b3b" stroke-width="5" fill="none" stroke-linecap="round"/>`,
      angry: `<path d="M-16 24 Q0 16 16 24" stroke="#8a3b3b" stroke-width="5" fill="none" stroke-linecap="round"/>`, scared: `<path d="M-16 22 q4 -6 8 0 q4 6 8 0 q4 -6 8 0" stroke="#8a3b3b" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      surprised: `<ellipse cx="0" cy="22" rx="10" ry="13" fill="#a83b3b"/>`, shy: `<path d="M-8 20 Q0 26 8 20" stroke="#8a3b3b" stroke-width="4" fill="none" stroke-linecap="round"/>`, neutral: `<path d="M-10 20 h20" stroke="#8a3b3b" stroke-width="4" stroke-linecap="round"/>`,
    }[kind];
    const blush = kind === 'shy' ? `<ellipse cx="-30" cy="12" rx="13" ry="8" fill="#ff7f8f" opacity=".7"/><ellipse cx="30" cy="12" rx="13" ry="8" fill="#ff7f8f" opacity=".7"/>` : `<circle cx="-32" cy="12" r="8" fill="#ff8f8f" opacity=".4"/><circle cx="32" cy="12" r="8" fill="#ff8f8f" opacity=".4"/>`;
    const red = kind === 'angry' ? `<circle r="60" fill="#ff5d5d" opacity=".18"/>` : '';
    return `<g transform="scale(${k})"><circle cx="-58" cy="-12" r="20" fill="#2b1d14"/><circle cx="58" cy="-12" r="20" fill="#2b1d14"/><circle cx="-58" cy="-12" r="6" fill="#ff6fa8"/><circle cx="58" cy="-12" r="6" fill="#ff6fa8"/><circle r="60" fill="#f8d5b8"/>${red}<path d="M-60 -10 Q-62 -68 0 -66 Q62 -68 60 -10 Q46 -44 0 -46 Q-46 -44 -60 -10 Z" fill="#2b1d14"/>${eyes}${mouth}${blush}</g>`;
  }
  const SIT = [
    { ok: ['happy', 'surprised'], main: 'happy', opts: ['happy', 'sad', 'angry'], t: L('Hôm nay sinh nhật, con được tặng một hộp quà to.', 'It is your birthday and you get a big present.'), prop: `<g transform="translate(720 420)"><rect x="-70" y="-80" width="140" height="110" rx="8" fill="#ff8fc0"/><rect x="-12" y="-80" width="24" height="110" fill="#ffc63d"/><rect x="-80" y="-100" width="160" height="30" rx="6" fill="#ff6fa8"/><path d="M0 -100 q-40 -40 -50 -10 q20 10 50 10 q40 -40 50 -10 q-20 10 -50 10" fill="#ffc63d"/></g>`, cope: L('Khi vui, mình chia sẻ niềm vui với mọi người.', 'When we are happy, we can share it with others.') },
    { ok: ['sad'], main: 'sad', opts: ['sad', 'happy', 'surprised'], t: L('Chú gấu bông yêu thích của con bị rách tay.', 'Your favourite teddy bear has a torn arm.'), prop: `<g transform="translate(720 430)"><circle cx="0" cy="-90" r="40" fill="#c98a5a"/><circle cx="-30" cy="-120" r="14" fill="#c98a5a"/><circle cx="30" cy="-120" r="14" fill="#c98a5a"/><ellipse cx="0" cy="-20" rx="50" ry="56" fill="#c98a5a"/><ellipse cx="-62" cy="10" rx="20" ry="14" fill="#c98a5a" transform="rotate(30 -62 10)"/><path d="M40 -40 l20 6 l-8 10 l20 6" stroke="#fff" stroke-width="4" fill="none"/>${eye(-14, -96, 5)}${eye(14, -96, 5)}</g>`, cope: L('Buồn cũng được. Con có thể ôm ba mẹ và nói "con buồn".', 'It is okay to be sad. You can hug mum or dad and say "I feel sad".') },
    { ok: ['angry', 'sad'], main: 'angry', opts: ['angry', 'happy', 'shy'], t: L('Bạn giành mất đồ chơi con đang chơi.', 'A friend grabs the toy you were playing with.'), prop: `${ART.person({ x: 760, y: 560, s: 0.8, hair: 'short', top: '#4fa3ff', mood: 'smile', arms: 'hold', hold: '<rect x="-10" y="-20" width="40" height="28" rx="6" fill="#ff7a6b"/><circle cx="0" cy="10" r="7" fill="#333"/><circle cx="24" cy="10" r="7" fill="#333"/>' })}`, cope: L('Giận cũng được. Mình hít thở thật sâu, rồi nói "Bạn trả lại cho mình nhé".', 'It is okay to feel angry. Take a deep breath, then say "Please give it back".') },
    { ok: ['scared', 'surprised'], main: 'scared', opts: ['scared', 'happy', 'shy'], t: L('Trời tối, có tiếng sấm nổ đùng đoàng rất to.', 'It is dark and there is a very loud BOOM of thunder.'), prop: `<g transform="translate(730 200)"><g fill="#7d8796"><ellipse cx="0" cy="0" rx="110" ry="44"/><circle cx="-50" cy="-24" r="44"/><circle cx="30" cy="-40" r="54"/></g><path d="M10 40 L-20 110 L10 104 L-10 170 L40 90 L10 96 L30 40 Z" fill="#ffd84a"/></g>`, cope: L('Sợ cũng được. Con lại gần ba mẹ, ba mẹ sẽ ôm con.', 'It is okay to feel scared. Go close to mum or dad for a hug.') },
    { ok: ['surprised', 'happy', 'scared'], main: 'surprised', opts: ['surprised', 'sad', 'angry'], t: L('Con mở cái hộp ra, một chú mèo con nhảy ra!', 'You open a box and a kitten jumps out!'), prop: `<g transform="translate(730 440)"><path d="M-80 -60 L80 -60 L70 40 L-70 40 Z" fill="#c9a06a"/><path d="M-80 -60 L-110 -100 M80 -60 L110 -100" stroke="#b08850" stroke-width="10"/><circle cx="0" cy="-100" r="40" fill="#ffb347"/><path d="M-34 -124 l6 -34 l20 24 Z M34 -124 l-6 -34 l-20 24 Z" fill="#ffb347"/>${eye(-14, -104, 6)}${eye(14, -104, 6)}<path d="M-6 -88 q6 6 12 0" stroke="#2b2238" stroke-width="3" fill="none"/></g>`, cope: L('Ngạc nhiên là khi có chuyện mình không ngờ tới!', 'Surprised is when something happens that we did not expect!') },
    { ok: ['shy', 'scared'], main: 'shy', opts: ['shy', 'angry', 'sad'], t: L('Lần đầu tiên con đứng hát trước cả lớp.', 'For the first time, you sing in front of the whole class.'), prop: `<g transform="translate(730 420)"><rect x="-6" y="-60" width="12" height="160" fill="#555"/><ellipse cx="0" cy="-74" rx="22" ry="28" fill="#333"/>${[-140, -70, 70, 140].map(x => `<circle cx="${x}" cy="120" r="26" fill="#f0c09a"/><circle cx="${x}" cy="108" r="26" fill="#3a2a20" opacity=".9"/>`).join('')}</g>`, cope: L('Ngại cũng được. Lần đầu ai cũng ngại. Thử từng chút một, sẽ quen thôi.', 'It is okay to feel shy. Everyone feels shy the first time. Try a little at a time.') },
  ];
  function runFeelings(stage, K) {
    const F = frame(stage, K);
    let i = 0;
    function show() {
      const st = SIT[i];
      const svg = F.draw(`<rect width="1000" height="600" fill="#fff4f8"/><rect y="460" width="1000" height="140" fill="#f6e2ef"/><g id="naFace" transform="translate(300 270)">${face('neutral', 130)}</g>${st.prop}`);
      F.tb.innerHTML = K.shuffle(st.opts).map(k => `<button class="chip na-feel" data-k="${k}" style="font-size:22px;padding:12px 22px">${FEEL[k].e} ${FEEL[k].n}</button>`).join('');
      F.talk(st.t + ' ' + L('Con thấy thế nào?', 'How do you feel?'));
      let answered = false;
      K.$$('.na-feel', F.tb).forEach(b => K.tap(b, () => {
        if (answered) return; answered = true;
        const k = b.dataset.k, ok = st.ok.includes(k), shown = ok ? k : st.main;
        K.$('#naFace', svg).innerHTML = face(shown, 130);
        K.wiggle(K.$('#naFace', svg)); K.sfx.good();
        b.classList.add('on');
        const lead = ok ? L(`Ừ, mình thấy ${FEEL[k].n.toLowerCase()}. `, `Yes, you might feel ${FEEL[k].n.toLowerCase()}. `)
          : L(`Mỗi người cảm thấy khác nhau đó. Nhiều bạn sẽ thấy ${FEEL[st.main].n.toLowerCase()}. `, `Everyone feels differently. Lots of children would feel ${FEEL[st.main].n.toLowerCase()}. `);
        F.talk(lead + st.cope, { onend: () => K.later(() => { if (!svg.isConnected) return; i++; if (i < SIT.length) show(); else balloon(); }, 700) });
      }));
    }
    function balloon() {
      F.tb.innerHTML = '';
      const svg = F.draw(`<rect width="1000" height="600" fill="#f0f8ff"/><g id="naFace" transform="translate(250 330)">${face('angry', 110)}</g>
        <g transform="translate(640 300)"><path id="naString" d="M0 120 q-10 60 10 140" stroke="#888" stroke-width="3" fill="none"/><g id="naBal" transform="scale(.4)"><ellipse cx="0" cy="0" rx="110" ry="130" fill="#ff8fc0"/><ellipse cx="-40" cy="-50" rx="22" ry="34" fill="#fff" opacity=".5"/><path d="M-12 128 L0 146 L12 128 Z" fill="#e66aa1"/></g></g>
        <text id="naCount" x="640" y="80" text-anchor="middle" font-size="44" font-weight="900" fill="#7656e0"></text>
        <g id="naDots">${[0, 1, 2].map(j => `<circle cx="${560 + j * 80}" cy="560" r="18" fill="#e6dff3"/>`).join('')}</g>`);
      const btn = K.el('button', 'chip na-hold', `🎈 ${L('Giữ để hít vào', 'Hold to breathe in')}`);
      F.tb.appendChild(btn);
      F.talk(L('Khi giận hay sợ, mình thở chậm với quả bóng nhé. Giữ nút và hít vào thật chậm, bóng to dần. Thả tay ra và thở ra từ từ.', 'When we feel angry or scared, we can breathe slowly with a balloon. Hold the button and breathe in slowly. The balloon grows. Let go and breathe out slowly.'));
      let sc = 0.4, holding = false, held = 0, rounds = 0, finished = false, counted = 0;
      const bal = K.$('#naBal', svg), cnt = K.$('#naCount', svg);
      const nums = ['1', '2', '3', '4'];
      btn.addEventListener('pointerdown', () => { if (finished) return; holding = true; held = 0; counted = 0; btn.classList.add('on'); btn.textContent = '🎈 ' + L('Hít vào…', 'Breathe in…'); });
      const up = () => {
        if (!holding) return; holding = false; btn.classList.remove('on');
        if (held >= 3) { rounds++; K.$$('#naDots circle', svg)[rounds - 1].setAttribute('fill', '#9a7bff'); K.sfx.good(); K.say(L('Thở ra… từ từ…', 'Breathe out… slowly…')); }
        else K.say(L('Giữ lâu hơn một chút nhé, đếm đến bốn.', 'Hold a little longer, count to four.'));
        btn.textContent = '🎈 ' + L('Giữ để hít vào', 'Hold to breathe in');
        cnt.textContent = '';
        if (rounds >= 3 && !finished) {
          finished = true;
          K.later(() => {
            if (!svg.isConnected) return;
            K.$('#naFace', svg).innerHTML = face('happy', 110);
            F.talk(L('Con thấy bình tĩnh hơn chưa? Cảm xúc nào cũng được hết: vui, buồn, giận hay sợ. Khi có cảm xúc to, con nói với ba mẹ nhé.', 'Do you feel calmer? Every feeling is okay: happy, sad, angry or scared. When you have a big feeling, tell mum or dad.'),
              { onend: () => K.later(() => svg.isConnected && K.win(L('Con đã biết gọi tên cảm xúc và thở chậm!', 'You named feelings and breathed slowly!')), 500) });
          }, 3500);
        }
      };
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, up));
      loop(K, svg, dt => {
        if (holding) {
          held += dt; sc = Math.min(1.25, sc + dt * 0.22);
          const c = Math.min(4, Math.floor(held) + 1);
          if (c !== counted && held < 4.2) { counted = c; cnt.textContent = nums[c - 1]; K.sfx.tick(c * 2); }
        } else sc = Math.max(0.4, sc - dt * 0.2);
        bal.setAttribute('transform', `scale(${sc.toFixed(3)})`);
        K.$('#naString', svg).setAttribute('d', `M0 ${130 * sc} q-10 60 10 ${260 - 130 * sc}`);
      });
    }
    show();
  }

  /* ================= đăng ký ================= */
  const th = inner => `<rect width="200" height="160" fill="#ebe4ff"/>${inner}`;
  KP.module({
    id: 'nature', title: L('Thế Giới Quanh Em', 'World Around Me'), emoji: '🦋', col: 'grape',
    desc: L('Vòng đời, khủng long, đại dương, nam châm…', 'Life cycles, dinosaurs, oceans, magnets…'),
    intro: L('Thế giới quanh em có biết bao điều kỳ diệu. Con muốn khám phá gì nào?', 'The world around us is full of wonders. What would you like to explore?'),
    cover: `<rect width="300" height="200" fill="#ebe4ff"/><path d="M0 150 Q75 130 150 150 T300 150 V200 H0 Z" fill="#7fd3ff"/>${ART.cloud(70, 50, 0.6)}<g transform="translate(110 150) scale(.42)">${DART.trex()}</g><g transform="translate(220 70) scale(.7)">${art.butterfly}</g><g transform="translate(240 175) scale(.35)">${SEA.dolphin()}</g>`,
    items: [
      { id: 'lifecycles', title: L('Vòng đời', 'Life Cycles'), emoji: '🐛', thumb: th(`<g transform="translate(60 80) scale(.55)">${art.caterpillar}</g><g transform="translate(140 70) scale(.7)">${art.butterfly}</g>`), run: runLifecycles },
      { id: 'dinos', title: L('Khủng long', 'Dinosaurs'), emoji: '🦖', thumb: th(`<g transform="translate(95 150) scale(.5)">${DART.trex()}</g>`), run: runDinos },
      { id: 'ocean', title: L('Đại dương', 'The Ocean'), emoji: '🐬', thumb: `<rect width="200" height="160" fill="#2a7fc8"/><g transform="translate(100 70) scale(.6)">${SEA.dolphin()}</g><g transform="translate(150 130) scale(.4)">${SEA.turtle()}</g>`, run: runOcean },
      { id: 'water', title: L('Mây và mưa', 'Clouds and Rain'), emoji: '🌧️', thumb: th(`<g fill="#9aa3b2"><ellipse cx="100" cy="60" rx="56" ry="24"/><circle cx="76" cy="46" r="24"/><circle cx="112" cy="38" r="30"/></g>${[70, 95, 120, 145].map((x, i) => `<path d="M${x} ${95 + (i % 2) * 10} l-6 18" stroke="#4fa3ff" stroke-width="5" stroke-linecap="round"/>`).join('')}`), run: runWater },
      { id: 'magnet', title: L('Nam châm', 'Magnets'), emoji: '🧲', thumb: th(`<g transform="translate(80 80) scale(.9)">${magnetArt}</g><g transform="translate(150 100) scale(.7)">${OBJ.clip}</g>`), run: runMagnet },
      { id: 'shadow', title: L('Bóng tối & ánh sáng', 'Light and Shadow'), emoji: '🔦', thumb: `<rect width="200" height="160" fill="#2a2440"/><g transform="translate(110 80) scale(.32)" fill="#f2e6c8">${SIL.rabbit}</g><circle cx="30" cy="40" r="16" fill="#ffd84a"/>`, run: runShadow },
      { id: 'feelings', title: L('Cảm xúc của em', 'My Feelings'), emoji: '😊', thumb: th(`<g transform="translate(60 82)">${face('happy', 38)}</g><g transform="translate(140 82)">${face('sad', 38)}</g>`), run: runFeelings },
    ],
  });
})();
