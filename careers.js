'use strict';
/* Bé Làm Nghề — nhập vai 8 nghề, tự tay làm từng bước (bác sĩ, cứu hoả, làm bánh, thú y, phi công, kỹ sư cầu, bán hàng, nông dân).
   Nguyên tắc: một mục tiêu ngắn mỗi bước, gợi ý khi bé đứng yên ~9 giây (không chen khi đang đọc),
   khen việc làm (không khen "giỏi"), không có thua. */

(() => {
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const NV = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'];
  const NE = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const num = n => L(NV[n] ?? String(n), NE[n] ?? String(n));

  /* ================= hình vẽ ================= */
  const HATS = {
    doctor: `<rect x="-40" y="-192" width="80" height="12" rx="6" fill="#fff" stroke="#d9d6ea" stroke-width="2"/><circle cx="0" cy="-186" r="13" fill="#cfe6ff" stroke="#8fa8c0" stroke-width="3"/>`,
    fire: `<g transform="translate(0 -16)"><path d="M-48 -164 Q-46 -216 0 -218 Q46 -216 48 -164 Z" fill="#e8402e"/><path d="M-64 -166 Q0 -150 64 -166 Q62 -154 0 -144 Q-62 -154 -64 -166 Z" fill="#b52a1b"/><rect x="-11" y="-208" width="22" height="28" rx="5" fill="#ffc63d"/></g>`,
    chef: `<g fill="#fff" stroke="#e6dff3" stroke-width="2"><rect x="-34" y="-198" width="68" height="24" rx="4"/><circle cx="-24" cy="-208" r="18"/><circle cx="0" cy="-220" r="22"/><circle cx="24" cy="-208" r="18"/></g>`,
    pilot: `<path d="M-42 -174 Q-42 -208 0 -210 Q42 -208 42 -174 Z" fill="#2f3a74"/><path d="M-52 -174 h104 q-6 12 -52 14 q-46 -2 -52 -14 Z" fill="#1f2754"/><circle cx="0" cy="-192" r="7" fill="#ffc63d"/>`,
    hard: `<path d="M-46 -166 Q-44 -214 0 -216 Q44 -214 46 -166 Z" fill="#ffc63d"/><rect x="-58" y="-172" width="116" height="11" rx="5" fill="#e3a514"/><rect x="-6" y="-214" width="12" height="46" fill="#e3a514"/>`,
    vet: `<rect x="-40" y="-192" width="80" height="12" rx="6" fill="#3fcf9e"/><circle cx="0" cy="-186" r="9" fill="#fff"/><circle cx="0" cy="-186" r="4" fill="#3fcf9e"/>`,
  };
  /** Pony mặc đồ nghề: pony(x, y, s, {style, top, hat, arms, mood}) */
  function pony(x, y, s, o = {}) {
    const hat = o.jobHat; const p = Object.assign({ hair: 'pigtails', style: 'dress', top: '#ff8fc0', mood: 'happy' }, o); delete p.jobHat;
    return `<g transform="translate(${x} ${y}) scale(${s})">${ART.person(p)}${hat ? HATS[hat] : ''}</g>`;
  }
  function bear(x, y, s, o = {}) {
    const c = '#c98a52', d = '#a96a34';
    const eyes = o.happy ? `<path d="M-26 -180 q8 -9 16 0 M10 -180 q8 -9 16 0" stroke="#2b2238" stroke-width="4" fill="none" stroke-linecap="round"/>`
      : o.sick ? `<path d="M-28 -186 l14 -5 M28 -186 l-14 -5" stroke="#2b2238" stroke-width="3" stroke-linecap="round"/><circle cx="-18" cy="-176" r="5" fill="#2b2238"/><circle cx="18" cy="-176" r="5" fill="#2b2238"/>`
        : `<circle cx="-18" cy="-178" r="6" fill="#2b2238"/><circle cx="18" cy="-178" r="6" fill="#2b2238"/>`;
    const mouth = o.open ? `<ellipse cx="0" cy="-138" rx="14" ry="16" fill="#7a2a2a"/><ellipse cx="0" cy="-132" rx="8" ry="6" fill="#e25a5a"/>`
      : o.happy ? `<path d="M-12 -142 Q0 -128 12 -142" stroke="#5a2a1a" stroke-width="4" fill="none" stroke-linecap="round"/>`
        : `<path d="M-10 -134 Q0 -142 10 -134" stroke="#5a2a1a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    const cheeks = o.sick && !o.happy ? `<circle cx="-34" cy="-156" r="10" fill="#ff5d5d" opacity=".55"/><circle cx="34" cy="-156" r="10" fill="#ff5d5d" opacity=".55"/>` : `<circle cx="-34" cy="-156" r="8" fill="#ff9a9a" opacity=".4"/><circle cx="34" cy="-156" r="8" fill="#ff9a9a" opacity=".4"/>`;
    const knee = o.plaster ? `<rect x="-58" y="-30" width="40" height="18" rx="7" fill="#f6d7b0" stroke="#d9b48a" stroke-width="2" transform="rotate(-12 -38 -21)"/>`
      : o.scratch ? `<path d="M-50 -26 l20 -6 M-50 -18 l20 -6" stroke="#d33" stroke-width="3" stroke-linecap="round"/>` : '';
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="80" ry="10" fill="#0002"/>
      <ellipse cx="-38" cy="-18" rx="30" ry="20" fill="${c}"/><ellipse cx="38" cy="-18" rx="30" ry="20" fill="${c}"/>
      <ellipse cx="0" cy="-74" rx="62" ry="68" fill="${c}"/><ellipse cx="0" cy="-64" rx="38" ry="44" fill="#e8c09a"/>
      <ellipse cx="-62" cy="-90" rx="18" ry="34" fill="${d}" transform="rotate(20 -62 -90)"/><ellipse cx="62" cy="-90" rx="18" ry="34" fill="${d}" transform="rotate(-20 62 -90)"/>
      <circle cx="-40" cy="-212" r="18" fill="${c}"/><circle cx="40" cy="-212" r="18" fill="${c}"/><circle cx="-40" cy="-212" r="9" fill="#e8c09a"/><circle cx="40" cy="-212" r="9" fill="#e8c09a"/>
      <circle cx="0" cy="-168" r="52" fill="${c}"/><ellipse cx="0" cy="-146" rx="24" ry="18" fill="#e8c09a"/><ellipse cx="0" cy="-154" rx="9" ry="7" fill="#3a2a20"/>
      ${eyes}${mouth}${cheeks}${knee}</g>`;
  }
  function puppy(x, y, s, o = {}) {
    const c = '#f0d2a0', d = '#b07a40';
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="70" ry="9" fill="#0002"/>
      <path d="M60 -70 q30 -20 20 -50" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round" class="${o.happy ? 'jb-wag' : ''}"/>
      <ellipse cx="10" cy="-60" rx="62" ry="40" fill="${c}"/><rect x="-36" y="-40" width="18" height="40" rx="8" fill="${c}"/><rect x="34" y="-40" width="18" height="40" rx="8" fill="${c}"/>
      <ellipse cx="-27" cy="-2" rx="16" ry="9" fill="${c}" stroke="#e0b880" stroke-width="2"/>
      ${o.thorn ? `<path d="M-30 -2 l-14 -20" stroke="#5a3a1a" stroke-width="5" stroke-linecap="round"/>` : ''}
      <circle cx="-50" cy="-110" r="40" fill="${c}"/><ellipse cx="-86" cy="-110" rx="14" ry="28" fill="${d}"/><ellipse cx="-14" cy="-110" rx="14" ry="28" fill="${d}"/>
      ${o.happy ? `<path d="M-66 -116 q6 -7 12 0 M-46 -116 q6 -7 12 0" stroke="#2b2238" stroke-width="3.5" fill="none" stroke-linecap="round"/>` : `<circle cx="-62" cy="-114" r="5" fill="#2b2238"/><circle cx="-38" cy="-114" r="5" fill="#2b2238"/>`}
      <ellipse cx="-50" cy="-96" rx="8" ry="6" fill="#3a2a20"/>${o.happy ? `<path d="M-58 -86 q8 10 16 0" fill="#e25a7a"/>` : `<path d="M-58 -84 q8 -6 16 0" stroke="#5a2a1a" stroke-width="3" fill="none"/>`}</g>`;
  }
  function cat(x, y, s, o = {}) {
    const c = '#ffb36b';
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="66" ry="9" fill="#0002"/>
      <path d="M50 -30 q50 -10 40 -70" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="-50" rx="56" ry="48" fill="${c}"/><path d="M-30 -80 q10 30 0 60 M0 -94 q10 40 0 80 M30 -84 q10 30 0 60" stroke="#e8893a" stroke-width="6" fill="none"/>
      <circle cx="-20" cy="-120" r="40" fill="${c}"/><path d="M-56 -140 l6 -40 l24 26 Z M16 -140 l-6 -40 l-24 26 Z" fill="${c}"/>
      ${o.happy ? `<path d="M-38 -124 q6 -7 12 0 M-14 -124 q6 -7 12 0" stroke="#2b2238" stroke-width="3.5" fill="none" stroke-linecap="round"/>` : `<ellipse cx="-32" cy="-124" rx="5" ry="7" fill="#2b2238"/><ellipse cx="-8" cy="-124" rx="5" ry="7" fill="#2b2238"/>`}
      <path d="M-24 -108 l4 4 l4 -4" stroke="#c05a5a" stroke-width="3" fill="none"/><path d="M-60 -110 h-26 M-60 -104 h-24 M20 -110 h26 M20 -104 h24" stroke="#fff" stroke-width="2"/></g>`;
  }
  function birdie(x, y, s, o = {}) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="40" ry="6" fill="#0002"/><path d="M-6 -14 v14 M8 -14 v14" stroke="#e3a514" stroke-width="4"/>
      <ellipse cx="0" cy="-44" rx="40" ry="32" fill="#5ab4ff"/><path d="M-40 -44 l-26 10 l24 4 Z" fill="#3a8fe0"/>
      ${o.splint ? `<g><path d="M-6 -60 Q-44 -40 -30 -16 Q0 -26 -6 -60 Z" fill="#3a8fe0"/><path d="M-30 -48 l24 -6 M-32 -36 l26 -6 M-30 -24 l24 -6" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`
        : `<path d="M-6 -60 Q-50 -30 -46 -6 Q-10 -20 -6 -60 Z" fill="#3a8fe0" transform="${o.hurt ? 'rotate(24 -6 -60)' : ''}"/>`}
      <circle cx="26" cy="-78" r="22" fill="#5ab4ff"/>${o.happy ? `<path d="M24 -82 q6 -7 12 0" stroke="#2b2238" stroke-width="3.5" fill="none"/>` : `<circle cx="32" cy="-80" r="4.5" fill="#2b2238"/>`}<path d="M46 -78 l18 6 l-18 6 Z" fill="#ffc63d"/></g>`;
  }
  const flame = (sz = 1) => `<g transform="scale(${sz.toFixed(2)})"><g class="jb-flick"><path d="M-34 0 Q-40 -46 -12 -70 Q-10 -36 0 -42 Q4 -78 28 -88 Q22 -46 34 0 Z" fill="#ff7a2e"/><path d="M-18 0 Q-20 -28 0 -42 Q6 -22 18 0 Z" fill="#ffd24a"/></g></g>`;
  const orange = () => `<circle r="22" fill="#ff9a3d"/><path d="M0 -20 q8 -12 16 -8 q-8 6 -16 8" fill="#5fbf4a"/><circle cx="-7" cy="-6" r="4" fill="#fff" opacity=".5"/>`;
  const apple = () => `<circle r="22" fill="#e8403e"/><path d="M0 -20 q2 -10 6 -14" stroke="#5a3a1a" stroke-width="4" fill="none"/><path d="M4 -22 q12 -8 16 2 q-10 2 -16 -2" fill="#5fbf4a"/><circle cx="-8" cy="-6" r="4" fill="#fff" opacity=".5"/>`;
  const banana = () => `<path d="M-24 -10 Q-6 26 26 -8 Q20 -4 18 0 Q-4 14 -18 -12 Z" fill="#ffd84a" stroke="#d9a514" stroke-width="2"/><path d="M24 -10 l6 -6" stroke="#6b4426" stroke-width="4"/>`;
  const mango = () => `<ellipse rx="18" ry="24" fill="#ffc63d" transform="rotate(30)"/><ellipse cx="6" cy="-4" rx="8" ry="14" fill="#ff9a3d" opacity=".6" transform="rotate(30)"/><path d="M-6 -22 q-2 -8 4 -12" stroke="#5a3a1a" stroke-width="3" fill="none"/>`;
  const FRUIT = { cam: { art: orange, vi: 'cam', en: 'oranges', one: 'orange' }, tao: { art: apple, vi: 'táo', en: 'apples', one: 'apple' }, chuoi: { art: banana, vi: 'chuối', en: 'bananas', one: 'banana' }, xoai: { art: mango, vi: 'xoài', en: 'mangoes', one: 'mango' } };
  const coinArt = () => `<circle r="26" fill="#ffd84a" stroke="#e3a514" stroke-width="4"/><text y="7" text-anchor="middle" font-size="16" font-weight="900" fill="#a8740a">1000đ</text>`;
  const room = (wall = '#e4f4ff', floor = '#cfe3f0') => `<rect width="1000" height="600" fill="${wall}"/><rect y="470" width="1000" height="130" fill="${floor}"/><path d="M0 470 H1000" stroke="#0001" stroke-width="6"/>`;

  /* ================= khung chung ================= */
  /** coach: dòng mục tiêu dưới tranh + gợi ý 1 lần khi bé đứng yên ~9 giây (không chen khi đang đọc) */
  function coach(stage, K) {
    const line = K.el('div', 'say-line jb-line'); stage.appendChild(line);
    let t = null, cur = '', hinted = false, on = true;
    const arm = () => { clearTimeout(t); if (!on || !cur || hinted) return; t = setTimeout(() => { if (on && stage.isConnected && !speechSynthesis.speaking) { hinted = true; K.say(cur); } else arm(); }, 9000); };
    stage.addEventListener('pointerdown', arm);
    K.onLeave(() => { on = false; clearTimeout(t); });
    return {
      goal(text, hint) { cur = hint || text; hinted = false; line.textContent = text; K.say(text); arm(); },
      say(text, o) { line.textContent = text; K.say(text, o); },
      stop() { cur = ''; clearTimeout(t); },
    };
  }
  /** màn mở đầu: "Hôm nay con làm …" */
  function intro(stage, K, o, start) {
    stage.innerHTML = '';
    const svg = K.svg(stage, o.scene);
    const bar = K.el('div', 'jb-introbar', `<div class="jb-itext"><b>${K.esc(o.text)}</b><small>💡 ${K.esc(o.fact)}</small></div><button class="btn col-teal jb-go">▶ ${L('Bắt đầu', 'Start')}</button>`);
    stage.appendChild(bar);
    K.sayables(svg);
    K.sayQ([o.text, o.fact]);
    K.tap(K.$('.jb-go', bar), () => { K.sfx.tap(); K.stopVoice(); stage.innerHTML = ''; start(); });
  }
  /** đoán trước: chọn gì cũng được, rồi cùng xem */
  function ask(K, q, opts, answer) {
    return new Promise(res => {
      const ov = K.el('div', 'overlay jb-ask');
      ov.innerHTML = `<div class="panel"><div class="jb-q">🤔 ${K.esc(q)}</div><div class="jb-opts">${opts.map((o, i) => `<button class="jb-o" data-i="${i}"><span>${o[0]}</span>${K.esc(o[1])}</button>`).join('')}</div></div>`;
      document.getElementById('fx').appendChild(ov);
      K.onLeave(() => ov.remove());
      K.say(q);
      let picked = false;
      K.$$('.jb-o', ov).forEach(b => K.tap(b, () => {
        if (picked) return; picked = true;
        const i = +b.dataset.i; b.classList.add('pick'); K.sfx.tap();
        const t = i === answer ? L('Con đoán vậy à! Mình cùng xem nhé.', "That's your guess! Let's see.") : L('Con đoán vậy à! Mình cùng xem điều gì xảy ra nhé.', "That's your guess! Let's see what happens.");
        K.later(() => { ov.remove(); K.say(t); res(i); }, 500);
      }));
    });
  }
  /** vòng lặp requestAnimationFrame tự dừng khi rời màn */
  function loop(K, stage, fn) {
    let id, on = true;
    const f = ts => { if (!on || !stage.isConnected) return; if (fn(ts) === false) return; id = requestAnimationFrame(f); };
    id = requestAnimationFrame(f);
    K.onLeave(() => { on = false; cancelAnimationFrame(id); });
    return () => { on = false; cancelAnimationFrame(id); };
  }
  /** chuyển động mượt trong ms (t: 0→1) */
  function tween(K, stage, ms, fn, done) {
    const t0 = performance.now();
    loop(K, stage, ts => { const t = Math.min(1, (ts - t0) / ms); fn(t); if (t >= 1) { done && done(); return false; } });
  }
  /** chuỗi bước dùng dụng cụ: steps = [{tool, at:{x,y}, r, goal, hint, wrong, mode:'drop'|'scrub', scrub(p)→true khi xong, effect(node, next)}] */
  function toolSteps(K, stage, svg, C, steps, onDone) {
    let i = 0;
    const ring = K.$('#jbRing', svg);
    const show = () => {
      const st = steps[i];
      K.$$('.jb-tool', svg).forEach(n => n.firstElementChild.classList.toggle('pulse-g', n.dataset.tool === st.tool));
      if (ring) { ring.setAttribute('cx', st.at.x); ring.setAttribute('cy', st.at.y); ring.setAttribute('r', st.r * 0.8); ring.style.display = st.noRing ? 'none' : ''; }
      C.goal(st.goal, st.hint);
    };
    K.$$('.jb-tool', svg).forEach(node => {
      const id = node.dataset.tool;
      const d = K.drag(node, svg, {
        onMove(x, y, p) { const st = steps[i]; if (st && st.mode === 'scrub' && st.tool === id && st.scrub(p)) { node.dataset.locked = 1; finish(node); } },
        onDrop(x, y, p) {
          const st = steps[i];
          if (!st || st.tool !== id) { K.sfx.oops(); C.say(st ? st.wrong || st.goal : ''); return false; }
          if (st.mode === 'scrub') return false;
          if (dist(p, st.at) > st.r) return false;
          node.dataset.locked = 1; finish(node); return true;
        },
      });
      node._drag = d;
    });
    function finish(node) {
      const st = steps[i];
      node.firstElementChild.classList.remove('pulse-g');
      if (ring) ring.style.display = 'none';
      C.stop(); K.sfx.good();
      st.effect(node, () => { i++; if (i < steps.length) show(); else onDone(); });
    }
    show();
  }
  const toolG = (id, x, y, inner) => `<g class="jb-tool" data-tool="${id}" transform="translate(${x} ${y})"><g>${inner}<circle r="58" fill="transparent"/></g></g>`;
  const ringEl = `<circle id="jbRing" r="40" fill="none" stroke="#ffc63d" stroke-width="6" stroke-dasharray="12 10" class="jb-spin"/>`;

  /* ================= 1. BÁC SĨ ================= */
  function runDoctor(stage, K) {
    intro(stage, K, {
      scene: room() + `<rect x="80" y="90" width="160" height="120" rx="10" fill="#fff" stroke="#9ad" stroke-width="5"/><path d="M160 115 v70 M125 150 h70" stroke="#ff6b6b" stroke-width="18"/>` + pony(330, 540, 1.15, { style: 'labcoat', top: '#ff8fc0', jobHat: 'doctor', arms: 'wave' }) + bear(680, 540, 1.1, { sick: true, scratch: true }),
      text: L('Hôm nay con làm bác sĩ! Bạn gấu bông bị ốm rồi. Mình khám cho gấu nhé.', "Today you're a doctor! Teddy feels sick. Let's take care of Teddy."),
      fact: L('Bác sĩ giúp mọi người khoẻ lại.', 'Doctors help people get well.'),
    }, play);
    function play() {
      const B = { x: 560, y: 500, s: 1.2 };
      const P = { chest: { x: 560, y: 410 }, mouth: { x: 560, y: 332 }, knee: { x: 514, y: 478 } };
      let bst = { sick: true, scratch: true };
      const tools = toolG('steth', 110, 120, `<path d="M-20 -30 Q-24 10 0 20 Q24 10 20 -30" stroke="#3a3346" stroke-width="7" fill="none"/><path d="M0 20 Q0 50 30 50" stroke="#3a3346" stroke-width="7" fill="none"/><circle cx="34" cy="50" r="14" fill="#9aa3b0" stroke="#59616e" stroke-width="4"/>`)
        + toolG('thermo', 110, 225, `<rect x="-9" y="-44" width="18" height="78" rx="9" fill="#fff" stroke="#9aa3b0" stroke-width="4"/><circle cy="40" r="14" fill="#ff5d5d"/><rect id="thBar" x="-4" y="22" width="8" height="12" fill="#ff5d5d"/>`)
        + toolG('light', 110, 330, `<rect x="-14" y="-40" width="28" height="64" rx="8" fill="#4fa3ff"/><path d="M-20 24 h40 l-6 18 h-28 Z" fill="#ffd84a"/>`)
        + toolG('plaster', 110, 430, `<rect x="-42" y="-16" width="84" height="32" rx="12" fill="#f6d7b0" stroke="#d9b48a" stroke-width="3"/><rect x="-14" y="-12" width="28" height="24" fill="#fff4e0"/>`)
        + toolG('spoon', 110, 530, `<ellipse cx="-18" cy="0" rx="20" ry="13" fill="#d9d6ea"/><ellipse cx="-18" cy="-2" rx="14" ry="8" fill="#ff8fc0"/><rect x="0" y="-5" width="54" height="10" rx="5" fill="#d9d6ea"/>`);
      const svg = K.svg(stage, room() + `<rect x="380" y="430" width="360" height="90" rx="20" fill="#fff" stroke="#cfe0ef" stroke-width="6"/><rect x="380" y="510" width="20" height="70" fill="#b8c8d8"/><rect x="720" y="510" width="20" height="70" fill="#b8c8d8"/>`
        + `<g id="bearG">${bear(B.x, B.y, B.s, bst)}</g><g id="fxG"></g>` + pony(870, 560, 0.85, { style: 'labcoat', top: '#ff8fc0', jobHat: 'doctor', arms: 'hip' }) + ringEl + tools);
      const C = coach(stage, K);
      const bearG = K.$('#bearG', svg), fxG = K.$('#fxG', svg);
      const redraw = o => { bst = Object.assign(bst, o); bearG.innerHTML = bear(B.x, B.y, B.s, bst); };
      toolSteps(K, stage, svg, C, [
        { tool: 'steth', at: P.chest, r: 80, goal: L('Kéo ống nghe đặt lên ngực gấu để nghe tim nhé.', "Drag the stethoscope onto Teddy's chest to listen to the heart."), wrong: L('Mình nghe tim trước nha. Con lấy ống nghe nhé.', "Let's listen to the heart first. Use the stethoscope."),
          effect(n, next) {
            fxG.innerHTML = `<g transform="translate(640 360)"><g class="pulse-g"><path d="M0 12 C-26 -8 -14 -30 0 -16 C14 -30 26 -8 0 12 Z" fill="#ff5d73"/></g></g>`;
            [0, 600, 1200, 1800].forEach(t => K.later(() => K.sfx.thump(), t));
            C.say(L('Thình thịch, thình thịch! Tim của gấu đập đều. Tim bơm máu đi khắp cơ thể.', "Thump-thump, thump-thump! Teddy's heart is beating well. The heart pumps blood all around the body."));
            K.later(() => { fxG.innerHTML = ''; n.style.display = 'none'; next(); }, 3600);
          } },
        { tool: 'thermo', at: P.mouth, r: 80, goal: L('Kéo nhiệt kế vào miệng gấu để đo nhiệt độ.', "Drag the thermometer to Teddy's mouth to check the temperature."), wrong: L('Bây giờ mình đo nhiệt độ. Con lấy nhiệt kế nha.', "Now let's check the temperature. Use the thermometer."),
          effect(n, next) {
            const bar = K.$('#thBar', n);
            tween(K, stage, 1800, t => { const h = 12 + t * 58; bar.setAttribute('height', h); bar.setAttribute('y', 34 - h); });
            C.say(L('Nhiệt kế lên cao rồi. Gấu hơi sốt. Cơ thể nóng lên để chống lại vi khuẩn.', "The thermometer is going up. Teddy has a little fever. The body warms up to fight germs."));
            K.later(() => { n.style.display = 'none'; next(); }, 4200);
          } },
        { tool: 'light', at: P.mouth, r: 90, goal: L('Kéo đèn pin lại gần miệng gấu để xem họng.', "Drag the flashlight near Teddy's mouth to look at the throat."), wrong: L('Mình xem họng gấu nha. Con lấy đèn pin.', "Let's look at the throat. Use the flashlight."),
          effect(n, next) {
            redraw({ open: true });
            fxG.innerHTML = `<path d="M${P.mouth.x - 120} ${P.mouth.y + 30} L${P.mouth.x - 14} ${P.mouth.y - 8} L${P.mouth.x - 14} ${P.mouth.y + 22} Z" fill="#fff6a0" opacity=".6"/>`;
            C.say(L('Gấu nói "Aaa". Họng gấu hơi đỏ.', 'Teddy says "Aaah". The throat is a little red.'));
            K.later(() => { fxG.innerHTML = ''; redraw({ open: false }); n.style.display = 'none'; next(); }, 3200);
          } },
        { tool: 'plaster', at: P.knee, r: 80, goal: L('Đầu gối gấu bị xước. Con dán băng cá nhân lên nhé.', "Teddy scraped a knee. Put a plaster on it."), wrong: L('Mình dán băng cho đầu gối nha.', "Let's put a plaster on the knee."),
          effect(n, next) { n.style.display = 'none'; redraw({ scratch: false, plaster: true }); C.say(L('Dán băng lại cho sạch, vết xước sẽ mau lành.', 'A clean plaster helps the scrape heal faster.')); K.later(next, 2800); } },
        { tool: 'spoon', at: P.mouth, r: 80, goal: L('Cuối cùng, con cho gấu uống một thìa thuốc.', 'Last, give Teddy a spoon of medicine.'), wrong: L('Bây giờ cho gấu uống thuốc nha.', "Now give Teddy the medicine."),
          effect(n, next) { n.style.display = 'none'; K.sfx.pop(); C.say(L('Ực! Gấu uống thuốc rồi. Uống thuốc và nghỉ ngơi là sẽ khoẻ.', 'Gulp! Teddy took the medicine. Medicine and rest help us get better.')); K.later(next, 3000); } },
      ], () => {
        redraw({ sick: false, happy: true });
        K.sfx.magic();
        C.say(L('Gấu khoẻ rồi! Gấu nói: Cảm ơn bác sĩ!', 'Teddy feels better! Teddy says: Thank you, doctor!'), { onend: () => K.later(() => K.win(L('Con khám cho gấu thật nhẹ nhàng!', 'You took such gentle care of Teddy!')), 400) });
      });
    }
  }

  /* ================= 2. LÍNH CỨU HOẢ ================= */
  function truck(x, y) {
    return `<g transform="translate(${x} ${y})"><rect x="-150" y="-110" width="210" height="90" rx="10" fill="#e8402e"/><path d="M60 -90 h50 l30 40 v30 h-80 Z" fill="#e8402e"/><path d="M70 -82 h36 l20 28 h-56 Z" fill="#bfe6ff"/>
      <rect x="-140" y="-60" width="190" height="8" fill="#fff"/><circle cx="-100" cy="-16" r="24" fill="#3a3346"/><circle cx="-100" cy="-16" r="10" fill="#9aa3b0"/><circle cx="90" cy="-16" r="24" fill="#3a3346"/><circle cx="90" cy="-16" r="10" fill="#9aa3b0"/>
      <g id="siren"><rect x="74" y="-104" width="30" height="16" rx="6" fill="#4fa3ff"/><circle cx="89" cy="-104" r="16" fill="#4fa3ff" opacity="0" id="sirenGlow"/></g>
      <rect x="-30" y="-48" width="40" height="24" rx="4" fill="#ffc63d"/></g>`;
  }
  function runFire(stage, K) {
    intro(stage, K, {
      scene: ART.scene({ sky: 'day' }) + truck(300, 520) + pony(560, 540, 1.1, { style: 'coat', top: '#e8402e', bottom: '#3b3b4a', jobHat: 'fire', arms: 'wave' }) + ART.house(820, 470, 1),
      text: L('Hôm nay con làm lính cứu hoả! Có đám cháy, mình đi dập lửa và cứu một bạn mèo nhé.', "Today you're a firefighter! There's a fire. Let's put it out and rescue a kitten."),
      fact: L('Ở Việt Nam, khi có cháy thì gọi số 114.', 'In Vietnam, call 114 when there is a fire.'),
    }, play);
    function play() {
      const H = { x: 740, y: 480, s: 1.25 };
      const FL = [{ x: H.x - 64, y: H.y - 46 }, { x: H.x + 64, y: H.y - 46 }, { x: H.x, y: H.y - 150 }].map(f => Object.assign(f, { sz: 1 }));
      const KIT = { x: 128, y: 250 };
      let s = ART.sky('day') + ART.cloud(520, 90, 0.8) + ART.ground(470) + ART.tree(120, 480, 1.05) + ART.house(H.x, H.y, H.s)
        + `<g id="kitten" transform="translate(${KIT.x} ${KIT.y})"><g>${cat(0, 0, 0.4)}</g></g>`
        + `<g id="ladder" style="display:none"></g>`
        + `<g id="flames">${FL.map((f, i) => `<g class="fl" data-i="${i}" transform="translate(${f.x} ${f.y})">${flame(1)}</g>`).join('')}</g><g id="steam"></g>`
        + `<g id="truckG" transform="translate(-320 0)">${truck(380, 560)}</g>`
        + `<path id="hose" d="" stroke="#c22f1f" stroke-width="10" fill="none" stroke-linecap="round" style="display:none"/>`
        + `<g id="spray" style="display:none"></g>`
        + `<g id="nozzle" transform="translate(520 470)" style="display:none"><g><rect x="-10" y="-30" width="20" height="44" rx="6" fill="#59616e"/><rect x="-14" y="-40" width="28" height="14" rx="4" fill="#ffc63d"/><circle r="56" fill="transparent"/></g></g>`
        + pony(600, 580, 0.75, { style: 'coat', top: '#e8402e', bottom: '#3b3b4a', jobHat: 'fire', arms: 'point' });
      const svg = K.svg(stage, s);
      const C = coach(stage, K);
      const tb = K.el('div', 'toolbar'); stage.appendChild(tb);
      const truckG = K.$('#truckG', svg), hose = K.$('#hose', svg), nozzle = K.$('#nozzle', svg), spray = K.$('#spray', svg);
      const sirenBtn = K.el('button', 'chip jb-big', `🚨 ${L('Bật còi', 'Siren')}`); tb.appendChild(sirenBtn);
      C.goal(L('Có đám cháy! Con bật còi xe cứu hoả nhé.', "There's a fire! Turn on the fire truck siren."));
      let phase = 'siren';
      K.tap(sirenBtn, () => {
        if (phase !== 'siren') return; phase = 'drive'; sirenBtn.remove();
        [0, 1, 2, 3, 4, 5].forEach(k => K.later(() => K.tone([k % 2 ? 560 : 760], 0.28, 'triangle', 0.12), k * 330));
        const glow = K.$('#sirenGlow', svg); let on = 0; const blink = K.every(() => glow.setAttribute('opacity', (on ^= 1) ? 0.6 : 0), 200);
        C.say(L('U ò, u ò! Xe cứu hoả đang tới!', 'Nee-naw, nee-naw! The fire truck is coming!'));
        tween(K, stage, 2200, t => truckG.setAttribute('transform', `translate(${-320 + 320 * (1 - Math.pow(1 - t, 3))} 0)`), () => {
          clearInterval(blink); glow.setAttribute('opacity', 0);
          phase = 'spray'; hose.style.display = ''; nozzle.style.display = ''; updHose(520, 470);
          C.goal(L('Con kéo vòi phun nước vào từng ngọn lửa nhé.', 'Drag the hose and spray water on each flame.'));
        });
      });
      function updHose(x, y) { hose.setAttribute('d', `M420 500 Q${(420 + x) / 2} ${Math.max(y, 520) + 40} ${x} ${y + 10}`); }
      let lastSplash = 0;
      K.drag(nozzle, svg, {
        onMove(x, y) {
          updHose(x, y);
          const tip = { x: x + 70, y: y - 90 };
          spray.style.display = '';
          spray.innerHTML = `<path d="M${x} ${y - 40} Q${x + 30} ${y - 90} ${tip.x} ${tip.y}" stroke="#7fd0ff" stroke-width="12" fill="none" stroke-linecap="round" opacity=".8"/><circle cx="${tip.x}" cy="${tip.y}" r="16" fill="#bfe9ff" opacity=".8"/>`;
          if (performance.now() - lastSplash > 260) { K.noise(0.2, 0.05, 1800); lastSplash = performance.now(); }
          FL.forEach((f, i) => {
            if (f.sz <= 0 || Math.hypot(tip.x - f.x, tip.y - (f.y - 40)) > 90) return;
            f.sz -= 0.035;
            const g = K.$(`.fl[data-i="${i}"]`, svg);
            if (f.sz <= 0) { g.remove(); K.$('#steam', svg).insertAdjacentHTML('beforeend', `<g transform="translate(${f.x} ${f.y - 30})"><g class="jb-steam"><circle r="20" fill="#fff" opacity=".8"/><circle cx="16" cy="-14" r="14" fill="#fff" opacity=".7"/></g></g>`); K.sfx.whoosh(); checkOut(); }
            else g.innerHTML = flame(f.sz);
          });
        },
        onDrop() { spray.style.display = 'none'; return true; },
      });
      function checkOut() {
        if (phase !== 'spray' || FL.some(f => f.sz > 0)) return;
        phase = 'ladder'; spray.style.display = 'none'; nozzle.style.display = 'none'; hose.style.display = 'none';
        C.say(L('Lửa tắt rồi! Nước làm lửa nguội đi.', 'The fire is out! Water cools the fire down.'), { onend: () => K.later(startLadder, 300) });
      }
      let seg = 0;
      function startLadder() {
        const lb = K.el('button', 'chip jb-big', `🪜 ${L('Nâng thang', 'Raise ladder')}`); tb.appendChild(lb);
        C.goal(L('Bạn mèo bị kẹt trên cây! Con chạm nút để nâng thang lên nhé.', 'A kitten is stuck in the tree! Tap the button to raise the ladder.'));
        const ladder = K.$('#ladder', svg); ladder.style.display = '';
        const base = { x: 300, y: 450 };
        const draw = len => { const a = Math.atan2(KIT.y + 30 - base.y, KIT.x + 20 - base.x); const ex = base.x + Math.cos(a) * len, ey = base.y + Math.sin(a) * len;
          let rungs = ''; for (let k = 20; k < len; k += 26) { const rx = base.x + Math.cos(a) * k, ry = base.y + Math.sin(a) * k; rungs += `<path d="M${rx - Math.sin(a) * 12} ${ry + Math.cos(a) * 12} L${rx + Math.sin(a) * 12} ${ry - Math.cos(a) * 12}" stroke="#d9d6ea" stroke-width="5"/>`; }
          ladder.innerHTML = `<path d="M${base.x - Math.sin(a) * 12} ${base.y + Math.cos(a) * 12} L${ex - Math.sin(a) * 12} ${ey + Math.cos(a) * 12} M${base.x + Math.sin(a) * 12} ${base.y - Math.cos(a) * 12} L${ex + Math.sin(a) * 12} ${ey - Math.cos(a) * 12}" stroke="#bfc6d2" stroke-width="7"/>${rungs}`; };
        draw(30);
        const full = Math.hypot(KIT.x + 20 - base.x, KIT.y + 30 - base.y);
        K.tap(lb, () => {
          if (seg >= 3) return; seg++; K.sfx.tick(seg * 3);
          const from = 30 + (full - 30) * (seg - 1) / 3, to = 30 + (full - 30) * seg / 3;
          tween(K, stage, 500, t => draw(from + (to - from) * t));
          if (seg === 3) { lb.remove(); K.later(() => { C.goal(L('Thang tới rồi! Con chạm vào bạn mèo để đưa mèo xuống.', 'The ladder reached it! Tap the kitten to bring it down.')); phase = 'kitten'; }, 600); }
        });
      }
      K.tap(K.$('#kitten', svg), () => {
        if (phase !== 'kitten') return; phase = 'done'; C.stop();
        const kit = K.$('#kitten', svg);
        tween(K, stage, 1600, t => kit.setAttribute('transform', `translate(${KIT.x + (520 - KIT.x) * t} ${KIT.y + (575 - KIT.y) * t})`), () => {
          kit.innerHTML = `<g>${cat(0, 0, 0.4, { happy: true })}</g>`; K.sfx.magic();
          C.say(L('Meo meo! Bạn mèo an toàn rồi. Nhớ nhé: khi có cháy, mình ra ngoài thật nhanh và gọi 114.', "Meow! The kitten is safe. Remember: if there's a fire, get outside fast and call 114."), { onend: () => K.later(() => K.win(L('Con bình tĩnh dập lửa và cứu bạn mèo!', 'You stayed calm, put out the fire and saved the kitten!')), 400) });
        });
      });
    }
  }

  /* ================= 3. THỢ LÀM BÁNH ================= */
  function runBaker(stage, K) {
    intro(stage, K, {
      scene: room('#fff1e0', '#e8cfa4') + pony(330, 540, 1.15, { style: 'labcoat', top: '#ffc63d', jobHat: 'chef', arms: 'wave' }) + `<g transform="translate(680 470)"><rect x="-90" y="-20" width="180" height="20" rx="8" fill="#fff"/><path d="M-70 -20 v-60 q70 -40 140 0 v60 Z" fill="#f6c27a"/><path d="M-70 -80 q70 -40 140 0" stroke="#fff" stroke-width="14" fill="none"/><circle cx="-30" cy="-96" r="9" fill="#e8403e"/><circle cx="20" cy="-104" r="9" fill="#e8403e"/></g>`,
      text: L('Hôm nay con làm thợ làm bánh! Mình cùng làm một chiếc bánh bông lan nhé.', "Today you're a baker! Let's make a sponge cake together."),
      fact: L('Thợ làm bánh dậy rất sớm để mọi người có bánh mới vào buổi sáng.', 'Bakers get up very early so everyone has fresh bread in the morning.'),
    }, play);
    function play() {
      const BOWL = { x: 430, y: 400 };
      const ING = [
        { id: 'flour', x: 110, y: 200, vi: 'bột mì', en: 'flour', art: `<path d="M-34 30 L-28 -34 Q0 -46 28 -34 L34 30 Z" fill="#fff4dc" stroke="#d9c39a" stroke-width="3"/><text y="6" text-anchor="middle" font-size="18" font-weight="900" fill="#b8a070">${L('BỘT', 'FLOUR')}</text>` },
        { id: 'egg', x: 110, y: 330, vi: 'trứng', en: 'eggs', art: `<ellipse cx="-12" cy="0" rx="18" ry="24" fill="#fff5d6" stroke="#e6d39a" stroke-width="3"/><ellipse cx="14" cy="4" rx="18" ry="24" fill="#fff5d6" stroke="#e6d39a" stroke-width="3"/>` },
        { id: 'milk', x: 110, y: 460, vi: 'sữa', en: 'milk', art: `<path d="M-20 34 V-14 L-10 -34 H10 L20 -14 V34 Z" fill="#fff" stroke="#9ad" stroke-width="3"/><rect x="-20" y="0" width="40" height="18" fill="#4fa3ff"/>` },
        { id: 'sugar', x: 240, y: 520, vi: 'đường', en: 'sugar', art: `<rect x="-26" y="-26" width="52" height="56" rx="10" fill="#f7f4ff" stroke="#c9c2e0" stroke-width="3"/><path d="M-14 -6 h8 v8 h-8 Z M4 4 h8 v8 h-8 Z M-6 14 h8 v8 h-8 Z" fill="#fff" stroke="#c9c2e0"/>` },
      ];
      const svg = K.svg(stage, room('#fff1e0', '#e8cfa4') + `<rect x="0" y="440" width="1000" height="30" fill="#c9a06a"/>`
        + `<g id="oven" transform="translate(840 420)"><rect x="-110" y="-200" width="220" height="210" rx="16" fill="#8a8f9c"/><rect x="-86" y="-150" width="172" height="120" rx="10" fill="#3a3346" id="ovWin"/><g id="ovCake"></g><circle cx="-60" cy="-178" r="9" fill="#ffc63d"/><circle cx="-30" cy="-178" r="9" fill="#ffc63d"/><rect x="40" y="-186" width="50" height="16" rx="6" fill="#3a3346"/></g>`
        + `<g id="tray" transform="translate(640 440)" style="display:none"><rect x="-80" y="-34" width="160" height="34" rx="6" fill="#9aa3b0"/><rect id="trayFill" x="-72" y="-28" width="144" height="0" fill="#f3d9a0"/></g>`
        + `<g id="bowl"><ellipse cx="${BOWL.x}" cy="${BOWL.y + 10}" rx="110" ry="30" fill="#4fa3ff"/><path d="M${BOWL.x - 110} ${BOWL.y + 10} Q${BOWL.x - 100} ${BOWL.y + 100} ${BOWL.x} ${BOWL.y + 100} Q${BOWL.x + 100} ${BOWL.y + 100} ${BOWL.x + 110} ${BOWL.y + 10} Z" fill="#4fa3ff"/><ellipse id="batter" cx="${BOWL.x}" cy="${BOWL.y + 12}" rx="96" ry="22" fill="#e6f2ff"/><g id="lumps"></g></g>`
        + `<g id="cakeArea"></g>` + ringEl
        + ING.map(g => toolG(g.id, g.x, g.y, g.art)).join(''));
      const C = coach(stage, K);
      const tb = K.el('div', 'toolbar'); stage.appendChild(tb);
      const ring = K.$('#jbRing', svg); ring.setAttribute('cx', BOWL.x); ring.setAttribute('cy', BOWL.y); ring.setAttribute('r', 90);
      const added = new Set(), lumps = K.$('#lumps', svg);
      const LC = { flour: '#fff', egg: '#ffd84a', milk: '#e6f2ff', sugar: '#fffdf4' };
      C.goal(L('Con kéo bột mì, trứng, sữa và đường vào tô nhé.', 'Drag the flour, eggs, milk and sugar into the bowl.'));
      ING.forEach(g => {
        const node = K.$(`.jb-tool[data-tool="${g.id}"]`, svg);
        K.drag(node, svg, {
          onDrop(x, y, p) {
            if (Math.hypot(p.x - BOWL.x, p.y - BOWL.y) > 130) return false;
            node.style.display = 'none'; added.add(g.id); K.sfx.pop();
            for (let k = 0; k < 4; k++) lumps.insertAdjacentHTML('beforeend', `<circle cx="${BOWL.x - 60 + K.rnd(120)}" cy="${BOWL.y + 4 + K.rnd(16)}" r="${8 + K.rnd(8)}" fill="${LC[g.id]}" stroke="#0001"/>`);
            C.say(L(`Thêm ${g.vi}!`, `Add the ${g.en}!`));
            if (added.size === 4) K.later(stir, 1000);
            return true;
          },
        });
      });
      let phase = 'add';
      function stir() {
        phase = 'stir';
        C.goal(L('Con lấy tay khuấy vòng vòng trong tô để trộn bột nhé.', 'Stir round and round in the bowl to mix.'));
        let ang = null, total = 0;
        svg.addEventListener('pointermove', e => {
          if (phase !== 'stir' || !(e.buttons || e.pointerType === 'touch')) return;
          const q = K.pt(svg, e);
          if (Math.hypot(q.x - BOWL.x, (q.y - BOWL.y) * 2) > 200) { ang = null; return; }
          const a = Math.atan2(q.y - BOWL.y, q.x - BOWL.x);
          if (ang != null) { let d = a - ang; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; total += Math.abs(d); }
          ang = a;
          const prog = Math.min(1, total / (Math.PI * 6));
          lumps.setAttribute('opacity', (1 - prog).toFixed(2));
          K.$('#batter', svg).setAttribute('fill', prog > 0.5 ? '#f3d9a0' : '#f5e7c8');
          if (prog >= 1) { phase = 'pour'; ring.style.display = 'none'; K.sfx.good(); pour(); }
        });
      }
      function pour() {
        K.$('#tray', svg).style.display = '';
        C.goal(L('Bột mịn rồi! Con chạm vào tô để đổ bột vào khuôn.', 'Smooth batter! Tap the bowl to pour it into the tin.'));
      }
      K.tap(K.$('#bowl', svg), () => {
        if (phase !== 'pour') return; phase = 'predict'; C.stop(); K.sfx.splash();
        const f = K.$('#trayFill', svg);
        tween(K, stage, 900, t => { f.setAttribute('height', 20 * t); f.setAttribute('y', -8 - 20 * t); });
        K.$('#batter', svg).setAttribute('ry', 8);
        K.later(() => ask(K, L('Con đoán xem: khi nướng trong lò nóng, bánh sẽ thế nào?', 'Guess: what will happen to the cake in the hot oven?'),
          [['⬆️', L('Phồng to lên', 'It gets bigger')], ['⬇️', L('Bé lại', 'It gets smaller')], ['💨', L('Biến mất', 'It disappears')]], 0)
          .then(() => K.later(() => { phase = 'oven'; C.goal(L('Con chạm vào lò nướng để nướng bánh nhé.', 'Tap the oven to bake the cake.')); }, 1800)), 1200);
      });
      K.tap(K.$('#oven', svg), () => {
        if (phase !== 'oven') return; phase = 'baking'; C.stop();
        K.$('#tray', svg).style.display = 'none';
        K.$('#ovWin', svg).setAttribute('fill', '#ff9a3d');
        const oc = K.$('#ovCake', svg);
        tween(K, stage, 3200, t => { const h = 14 + 40 * t; oc.innerHTML = `<rect x="-60" y="${-44 - h}" width="120" height="${h}" rx="10" fill="${t > 0.7 ? '#e8b060' : '#f3d9a0'}"/><rect x="-66" y="-44" width="132" height="10" fill="#9aa3b0"/>`; }, () => {
          K.tone([1319, 1568], 0.15, 'sine', 0.2);
          K.$('#ovWin', svg).setAttribute('fill', '#3a3346'); oc.innerHTML = '';
          C.say(L('Ding! Bánh phồng to rồi! Hơi nóng làm những bọt khí nhỏ trong bột nở ra.', 'Ding! The cake got bigger! Heat makes tiny air bubbles in the batter grow.'), { onend: () => K.later(decorate, 300) });
        });
      });
      function decorate() {
        phase = 'deco';
        K.$('#bowl', svg).style.display = 'none'; K.$$('.jb-tool', svg).forEach(n => n.remove());
        const area = K.$('#cakeArea', svg);
        area.innerHTML = `<g id="cake"><ellipse cx="430" cy="440" rx="190" ry="26" fill="#fff"/><rect x="290" y="310" width="280" height="130" rx="20" fill="#e8b060"/><ellipse cx="430" cy="312" rx="140" ry="24" fill="#fff4e0"/><rect x="290" y="300" width="280" height="30" rx="14" fill="#fff4e0"/></g><g id="tops"></g>`;
        const TOPS = { dau: ['🍓', L('dâu', 'strawberry')], kem: ['🍦', L('kem', 'cream')], nen: ['🕯️', L('nến', 'candle')], keo: ['🍬', L('kẹo', 'candy')] };
        let cur = 'dau', count = 0;
        tb.innerHTML = Object.entries(TOPS).map(([k, v]) => `<button class="chip jb-top ${k === cur ? 'on' : ''}" data-k="${k}">${v[0]} ${K.esc(v[1])}</button>`).join('');
        K.$$('.jb-top', tb).forEach(b => K.tap(b, () => { cur = b.dataset.k; K.$$('.jb-top', tb).forEach(x => x.classList.toggle('on', x === b)); K.say(TOPS[cur][1]); }));
        C.goal(L('Con chọn đồ trang trí rồi chạm lên bánh để trang trí nhé.', 'Pick a topping, then tap the cake to decorate it.'));
        K.tap(K.$('#cake', svg), e => {
          const p = K.pt(svg, e);
          K.$('#tops', svg).insertAdjacentHTML('beforeend', `<text x="${Math.max(300, Math.min(560, p.x))}" y="${Math.max(300, Math.min(430, p.y)) + 12}" text-anchor="middle" font-size="40" class="fadein">${TOPS[cur][0]}</text>`);
          K.sfx.pop(); count++;
          if (count === 5) {
            const done = K.el('button', 'btn col-teal', `✅ ${L('Xong rồi!', 'All done!')}`); tb.appendChild(done);
            K.tap(done, serve);
          }
        });
      }
      function serve() {
        phase = 'serve'; tb.innerHTML = ''; C.stop();
        const area = K.$('#cakeArea', svg);
        area.insertAdjacentHTML('beforeend', ART.person({ x: 700, y: 560, s: 0.9, hair: 'long', style: 'aodai', top: '#9a7bff', bottom: '#fff', mood: 'happy', arms: 'wave' }) + ART.person({ x: 860, y: 560, s: 0.6, hair: 'short', top: '#3fcf9e', mood: 'happy', arms: 'up' }));
        K.sfx.magic();
        C.say(L('Khách tới rồi! Cô nói: Bánh đẹp và thơm quá! Cảm ơn cô thợ làm bánh!', 'Customers are here! They say: What a beautiful, yummy cake! Thank you, baker!'), { onend: () => K.later(() => K.win(L('Con tự tay làm và trang trí bánh!', 'You made and decorated the cake yourself!')), 400) });
      }
    }
  }

  /* ================= 4. BÁC SĨ THÚ Y ================= */
  function runVet(stage, K) {
    intro(stage, K, {
      scene: room('#e6fff4', '#c8ecd9') + pony(300, 540, 1.15, { style: 'labcoat', top: '#3fcf9e', jobHat: 'vet', arms: 'wave' }) + puppy(600, 540, 0.9, {}) + cat(760, 540, 0.75, {}) + birdie(880, 540, 0.8, {}),
      text: L('Hôm nay con làm bác sĩ thú y! Ba bạn thú đang chờ con chữa.', "Today you're a vet! Three animal friends are waiting for you."),
      fact: L('Bác sĩ thú y chữa bệnh cho các con vật.', 'Vets help animals when they are sick or hurt.'),
    }, play);
    function play() {
      const svg = K.svg(stage, room('#e6fff4', '#c8ecd9') + `<rect x="330" y="440" width="420" height="70" rx="18" fill="#fff" stroke="#bfe6d6" stroke-width="6"/><rect x="360" y="500" width="20" height="80" fill="#b8d8c8"/><rect x="700" y="500" width="20" height="80" fill="#b8d8c8"/>`
        + `<g id="pet"></g><g id="mud"></g><g id="bub"></g>` + pony(880, 560, 0.85, { style: 'labcoat', top: '#3fcf9e', jobHat: 'vet', arms: 'hip' }) + ringEl
        + toolG('tweez', 110, 160, `<path d="M-6 -44 L-4 34 M6 -44 L4 34" stroke="#9aa3b0" stroke-width="8" stroke-linecap="round"/><path d="M-6 -44 Q0 -54 6 -44" stroke="#9aa3b0" stroke-width="8" fill="none"/>`)
        + toolG('sponge', 110, 320, `<rect x="-36" y="-24" width="72" height="48" rx="14" fill="#ffd84a"/><circle cx="-14" cy="-6" r="5" fill="#e3a514"/><circle cx="12" cy="8" r="6" fill="#e3a514"/><circle cx="20" cy="-10" r="4" fill="#e3a514"/>`)
        + toolG('splint', 110, 480, `<rect x="-40" y="-14" width="80" height="28" rx="10" fill="#fff" stroke="#d9d6ea" stroke-width="3"/><path d="M-26 -14 v28 M0 -14 v28 M26 -14 v28" stroke="#ff8fc0" stroke-width="4"/>`));
      const C = coach(stage, K);
      const pet = K.$('#pet', svg), mud = K.$('#mud', svg), bub = K.$('#bub', svg);
      const PX = 540, PY = 470;
      pet.innerHTML = puppy(PX, PY, 1.1, { thorn: true });
      const MUD = Array.from({ length: 7 }, (_, i) => ({ x: PX - 50 + (i % 4) * 34 + (i > 3 ? 16 : 0), y: PY - 70 - (i > 3 ? 50 : 0) - (i % 2) * 14, on: true }));
      toolSteps(K, stage, svg, C, [
        { tool: 'tweez', at: { x: PX - 38, y: PY - 10 }, r: 80, goal: L('Bạn cún bị dằm đâm vào chân. Con kéo cái nhíp lại gắp dằm ra nhé.', 'The puppy has a thorn in its paw. Drag the tweezers to pull it out.'), wrong: L('Mình gắp dằm cho cún trước nha. Con lấy cái nhíp.', "Let's help the puppy first. Use the tweezers."),
          effect(n, next) {
            n._drag.reset(); n.dataset.locked = '';
            pet.innerHTML = puppy(PX, PY, 1.1, { happy: true }); K.sfx.magic();
            C.say(L('Gâu gâu! Hết đau rồi, cảm ơn bác sĩ!', 'Woof woof! It does not hurt anymore. Thank you, doctor!'));
            K.later(() => {
              pet.innerHTML = cat(PX, PY, 1.1);
              mud.innerHTML = MUD.map((m, i) => `<ellipse data-i="${i}" cx="${m.x}" cy="${m.y}" rx="18" ry="13" fill="#8a5a34" opacity=".85"/>`).join('');
              next();
            }, 3000);
          } },
        { tool: 'sponge', mode: 'scrub', noRing: true, at: { x: PX, y: PY - 80 }, r: 120, goal: L('Bạn mèo bị lấm bùn. Con kéo miếng bọt biển chà cho mèo sạch nhé.', 'The cat is muddy. Scrub it clean with the sponge.'), wrong: L('Bây giờ tắm cho mèo nha. Con lấy miếng bọt biển.', "Now let's wash the cat. Use the sponge."),
          scrub(p) {
            MUD.forEach((m, i) => { if (m.on && Math.hypot(p.x - m.x, p.y - m.y) < 50) { m.on = false; const e = K.$(`ellipse[data-i="${i}"]`, mud); e && e.remove(); bub.insertAdjacentHTML('beforeend', `<g class="jb-bubble"><circle cx="${m.x}" cy="${m.y}" r="10" fill="#fff" opacity=".8" stroke="#bfe6ff"/></g>`); K.sfx.pop(); } });
            return MUD.every(m => !m.on);
          },
          effect(n, next) {
            n._drag.reset();
            pet.innerHTML = cat(PX, PY, 1.1, { happy: true }); K.sfx.magic();
            C.say(L('Meo meo! Sạch sẽ thơm tho rồi!', 'Meow! All clean and fresh!'));
            K.later(() => { bub.innerHTML = ''; pet.innerHTML = birdie(PX, PY, 1.5, { hurt: true }); next(); }, 3000);
          } },
        { tool: 'splint', at: { x: PX - 30, y: PY - 60 }, r: 80, goal: L('Bạn chim bị đau cánh. Con kéo băng quấn vào cánh chim nhé.', "The bird hurt its wing. Drag the bandage onto the wing."), wrong: L('Mình băng cánh cho chim nha.', "Let's bandage the bird's wing."),
          effect(n, next) { n.style.display = 'none'; pet.innerHTML = birdie(PX, PY, 1.5, { splint: true, happy: true }); C.say(L('Chíp chíp! Băng lại vài ngày, cánh lành là chim bay được.', 'Tweet tweet! After a few days with the bandage, the wing will heal and the bird can fly.')); K.later(next, 3200); } },
      ], () => {
        pet.innerHTML = puppy(PX - 150, PY, 0.8, { happy: true }) + cat(PX + 20, PY, 0.75, { happy: true }) + birdie(PX + 160, PY, 0.9, { splint: true, happy: true });
        K.sfx.win();
        C.say(L('Ba bạn thú đều vui rồi!', 'All three animals are happy now!'), { onend: () => K.later(() => K.win(L('Con chăm sóc các bạn thú thật dịu dàng!', 'You cared for the animals so gently!')), 400) });
      });
    }
  }

  /* ================= 5. PHI CÔNG ================= */
  function plane(s = 1) {
    return `<g transform="scale(${s})"><path d="M-120 -10 Q-130 -34 -90 -34 L90 -34 Q140 -30 150 -6 Q140 14 90 14 L-90 14 Q-124 14 -120 -10 Z" fill="#fff" stroke="#c9d3e0" stroke-width="3"/>
      <path d="M-100 -34 L-130 -90 L-96 -90 L-60 -34 Z" fill="#4fa3ff"/><path d="M-20 0 L-70 60 L-30 60 L30 0 Z" fill="#4fa3ff"/><path d="M-20 -20 L-60 -70 L-36 -70 L20 -20 Z" fill="#3a8fe0" opacity=".8"/>
      ${[-60, -30, 0, 30, 60].map(x => `<circle cx="${x}" cy="-16" r="7" fill="#bfe6ff"/>`).join('')}<path d="M110 -26 Q132 -20 138 -8 L108 -8 Z" fill="#bfe6ff"/></g>`;
  }
  function runPilot(stage, K) {
    intro(stage, K, {
      scene: ART.sky('day') + ART.cloud(200, 120, 1) + ART.cloud(700, 90, 0.8) + `<rect y="480" width="1000" height="120" fill="#8a8f9c"/><path d="M0 540 H1000" stroke="#fff" stroke-width="8" stroke-dasharray="40 30"/>` + `<g transform="translate(640 470)">${plane(1.4)}</g>` + pony(250, 560, 1.1, { style: 'coat', top: '#2f3a74', jobHat: 'pilot', arms: 'wave' }),
      text: L('Hôm nay con làm phi công! Mình lái máy bay từ Hà Nội vào Thành phố Hồ Chí Minh nhé.', "Today you're a pilot! Let's fly from Hanoi to Ho Chi Minh City."),
      fact: L('Cánh máy bay đẩy không khí, và không khí nâng máy bay lên.', 'Plane wings push on the air, and the air lifts the plane up.'),
    }, ground);
    function ground() {
      const svg = K.svg(stage, ART.sky('day') + ART.cloud(200, 120, 1) + `<rect y="430" width="1000" height="170" fill="#8a8f9c"/><path d="M0 500 H1000" stroke="#fff" stroke-width="8" stroke-dasharray="40 30"/>`
        + `<g id="pl" transform="translate(260 420)">${plane(1.3)}</g>`
        + `<g class="hit jb-chk" data-k="wheel"><circle cx="230" cy="460" r="34" fill="#3a3346"/><circle cx="230" cy="460" r="14" fill="#9aa3b0"/><rect x="190" y="420" width="80" height="80" fill="transparent"/></g>`
        + `<g class="hit jb-chk" data-k="wing"><rect x="176" y="318" width="116" height="84" fill="transparent"/></g>`
        + `<g class="hit jb-chk" data-k="fuel" transform="translate(760 430)"><rect x="-60" y="-80" width="140" height="80" rx="10" fill="#ffc63d"/><circle cx="-30" cy="0" r="20" fill="#3a3346"/><circle cx="50" cy="0" r="20" fill="#3a3346"/><text x="10" y="-32" text-anchor="middle" font-size="22" font-weight="900" fill="#8a5a14">${L('XĂNG', 'FUEL')}</text></g>`
        + `<g id="checks"></g><g id="gauge" transform="translate(880 120)"><circle r="60" fill="#fff" stroke="#3a3346" stroke-width="6"/><path id="needle" d="M0 0 L-40 0" stroke="#e8403e" stroke-width="6" stroke-linecap="round"/><circle r="8" fill="#3a3346"/></g>`);
      const C = coach(stage, K);
      const tb = K.el('div', 'toolbar'); stage.appendChild(tb);
      const done = new Set();
      const SPOT = { wheel: [230, 410], wing: [234, 300], fuel: [770, 330] };
      const SAY = { wheel: L('Bánh xe tốt rồi!', 'Wheels are OK!'), wing: L('Cánh máy bay tốt rồi!', 'Wings are OK!'), fuel: L('Đã đổ đầy xăng!', 'Fuel tank is full!') };
      C.goal(L('Trước khi bay, phi công kiểm tra máy bay. Con chạm vào bánh xe, cánh và xe xăng nhé.', 'Before flying, pilots check the plane. Tap the wheels, the wing and the fuel truck.'));
      K.$$('.jb-chk', svg).forEach(g => K.tap(g, () => {
        const k = g.dataset.k; if (done.has(k)) return; done.add(k); K.sfx.good();
        K.$('#checks', svg).insertAdjacentHTML('beforeend', `<g transform="translate(${SPOT[k][0]} ${SPOT[k][1]})"><circle r="22" fill="#3fcf9e"/><path d="M-10 0 l7 8 l13 -15" stroke="#fff" stroke-width="5" fill="none"/></g>`);
        C.say(SAY[k]);
        if (done.size === 3) K.later(takeoff, 1300);
      }));
      function takeoff() {
        C.goal(L('Sẵn sàng! Con giữ nút để máy bay chạy nhanh rồi cất cánh.', 'Ready! Hold the button to speed up and take off.'));
        const b = K.el('button', 'btn col-blue jb-hold', `✈️ ${L('Giữ để chạy', 'Hold to go')}`); tb.appendChild(b);
        let hold = false, speed = 0, x = 260, lifted = false;
        b.addEventListener('pointerdown', e => { e.preventDefault(); hold = true; });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { hold = false; }));
        const pl = K.$('#pl', svg), needle = K.$('#needle', svg);
        let tick = 0;
        loop(K, stage, () => {
          if (!lifted) { speed = Math.max(0, Math.min(100, speed + (hold ? 1.1 : -0.6))); x += speed * 0.05; if (x > 700) x = 700; }
          const a = Math.PI + speed / 100 * Math.PI;
          needle.setAttribute('d', `M0 0 L${Math.cos(a) * 40} ${Math.sin(a) * 40}`);
          if (hold && ++tick % 8 === 0) K.tone([120 + speed * 3], 0.06, 'sawtooth', 0.03);
          if (speed >= 100 && !lifted) { lifted = true; b.remove(); C.stop(); K.sfx.whoosh(); C.say(L('Cất cánh! Không khí nâng cánh máy bay lên.', 'Take off! The air lifts the wings.')); tween(K, stage, 2200, t => pl.setAttribute('transform', `translate(${700 + 300 * t} ${420 - 300 * t}) rotate(${-12 * t})`), () => K.later(fly, 600)); return false; }
          pl.setAttribute('transform', `translate(${x} 420)`);
        });
      }
    }
    function fly() {
      stage.innerHTML = '';
      const svg = K.svg(stage, ART.sky('day') + `<g id="clouds"></g><g id="rings"></g><g id="pl" transform="translate(220 300)">${plane(0.8)}</g>`
        + `<g transform="translate(880 300)"><rect x="-90" y="-250" width="180" height="500" rx="20" fill="#f4fbff" stroke="#cfe6ff" stroke-width="4"/><path id="vn" d="M-20 -210 Q30 -170 0 -120 Q-30 -70 10 -20 Q50 30 30 90 Q10 150 -20 200" stroke="#3fcf9e" stroke-width="22" fill="none" stroke-linecap="round"/>
           <circle cx="-20" cy="-210" r="10" fill="#e8403e"/><text x="-4" y="-224" font-size="17" font-weight="900" fill="#3a2d5f">Hà Nội</text>
           <circle cx="14" cy="-20" r="10" fill="#ffc63d"/><text x="-80" y="-30" font-size="17" font-weight="900" fill="#3a2d5f">Đà Nẵng</text>
           <circle cx="-20" cy="200" r="10" fill="#4fa3ff"/><text x="-80" y="235" font-size="17" font-weight="900" fill="#3a2d5f">TP.HCM</text><text id="mapPl" font-size="30" text-anchor="middle">✈️</text></g>`);
      const C = coach(stage, K);
      const vn = K.$('#vn', svg), mapPl = K.$('#mapPl', svg), pl = K.$('#pl', svg), ringsG = K.$('#rings', svg), cloudsG = K.$('#clouds', svg);
      const total = vn.getTotalLength();
      const setMap = f => { const p = vn.getPointAtLength(total * f); mapPl.setAttribute('x', p.x); mapPl.setAttribute('y', p.y + 10); };
      setMap(0);
      let py = 300, ty = 300, got = 0, said = false;
      const NEED = 6;
      const clouds = Array.from({ length: 5 }, (_, i) => ({ x: i * 220, y: 80 + K.rnd(400), s: 0.6 + Math.random() * 0.6 }));
      const rings = [{ x: 900, y: 200 + K.rnd(260), hit: false }];
      svg.addEventListener('pointerdown', e => { ty = Math.max(80, Math.min(540, K.pt(svg, e).y)); });
      svg.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') ty = Math.max(80, Math.min(540, K.pt(svg, e).y)); });
      C.goal(L('Con chạm lên hoặc xuống để lái máy bay bay qua những vòng tròn nhé.', 'Touch up or down to steer the plane through the rings.'));
      loop(K, stage, () => {
        py += (ty - py) * 0.08;
        pl.setAttribute('transform', `translate(220 ${py.toFixed(1)}) rotate(${((ty - py) * 0.06).toFixed(1)})`);
        clouds.forEach(c => { c.x -= 1.5; if (c.x < -150) { c.x = 900; c.y = 80 + K.rnd(400); } });
        cloudsG.innerHTML = clouds.map(c => ART.cloud(c.x, c.y, c.s, '')).join('');
        rings.forEach(r => {
          r.x -= 3.2;
          if (!r.hit && Math.abs(r.x - 220) < 26 && Math.abs(r.y - py) < 60) {
            r.hit = true; got++; K.sfx.good(); setMap(got / NEED);
            if (got === 3 && !said) { said = true; C.say(L('Mình đang bay ngang Đà Nẵng rồi!', "We're flying past Da Nang!")); }
          }
          if (r.x < -60) { r.x = 900; r.y = 120 + K.rnd(380); r.hit = false; }
        });
        if (rings.length < 2 && rings[0].x < 520) rings.push({ x: 900, y: 120 + K.rnd(380), hit: false });
        ringsG.innerHTML = rings.map(r => `<ellipse cx="${r.x.toFixed(0)}" cy="${r.y}" rx="22" ry="62" fill="none" stroke="${r.hit ? '#3fcf9e' : '#ffc63d'}" stroke-width="10" opacity="${r.hit ? 0.5 : 1}"/>`).join('');
        if (got >= NEED) { land(); return false; }
      });
      function land() {
        C.stop();
        const tb = K.el('div', 'toolbar'); stage.appendChild(tb);
        const b = K.el('button', 'btn col-blue', `🛬 ${L('Hạ cánh', 'Land')}`); tb.appendChild(b);
        C.goal(L('Tới Thành phố Hồ Chí Minh rồi! Con chạm nút để hạ cánh.', "We're at Ho Chi Minh City! Tap the button to land."));
        K.tap(b, () => {
          b.remove(); C.stop();
          ringsG.innerHTML = '';
          svg.insertAdjacentHTML('beforeend', `<rect y="500" width="1000" height="100" fill="#8a8f9c"/><path d="M0 550 H1000" stroke="#fff" stroke-width="8" stroke-dasharray="40 30"/>`);
          const y0 = py;
          tween(K, stage, 2400, t => pl.setAttribute('transform', `translate(${220 + 260 * t} ${y0 + (470 - y0) * t})`), () => {
            K.sfx.win();
            C.say(L('Hạ cánh an toàn! Chào mừng hành khách tới Thành phố Hồ Chí Minh!', 'Safe landing! Welcome to Ho Chi Minh City, everyone!'), { onend: () => K.later(() => K.win(L('Con lái máy bay thật cẩn thận!', 'You flew the plane so carefully!')), 400) });
          });
        });
      }
    }
  }

  /* ================= 6. KỸ SƯ XÂY CẦU ================= */
  function runBuilder(stage, K) {
    intro(stage, K, {
      scene: ART.sky('day') + ART.ground(440) + `<rect x="300" y="440" width="400" height="160" fill="#4fb3e8"/>` + pony(200, 540, 1.1, { style: 'shirt', top: '#ff9a3d', jobHat: 'hard', arms: 'wave' }) + `<g transform="translate(500 420)"><path d="M-200 0 H200" stroke="#9a6a3e" stroke-width="20"/><path d="M-200 0 L-100 -80 L0 0 L100 -80 L200 0 M-100 -80 H100" stroke="#e85d5d" stroke-width="10" fill="none"/></g>`,
      text: L('Hôm nay con làm kỹ sư xây cầu! Mình xây cầu qua sông cho xe đi nhé.', "Today you're a bridge engineer! Let's build a bridge over the river for the cars."),
      fact: L('Kỹ sư tính toán để cầu thật chắc, ai đi qua cũng an toàn.', 'Engineers plan carefully so bridges are strong and safe.'),
    }, play);
    function play() {
      const SLOTS = [{ x: 220, w: 187 }, { x: 407, w: 186 }, { x: 593, w: 187 }];
      const DY = 380;
      const svg = K.svg(stage, ART.sky('day') + ART.cloud(500, 90, 0.8)
        + `<path d="M0 380 H220 V600 H0 Z" fill="#8fd16a"/><path d="M780 380 H1000 V600 H780 Z" fill="#8fd16a"/><rect x="220" y="430" width="560" height="170" fill="#4fb3e8"/>`
        + `<rect x="395" y="398" width="24" height="200" fill="#9aa3b0"/><rect x="581" y="398" width="24" height="200" fill="#9aa3b0"/>`
        + SLOTS.map((s, i) => `<rect class="slot" data-i="${i}" x="${s.x + 4}" y="${DY}" width="${s.w - 8}" height="20" rx="4" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="10 8"/>`).join('')
        + `<g id="deck"></g><g id="truss"></g><g id="car" transform="translate(110 ${DY})"></g>`
        + [0, 1, 2].map(i => `<g class="jb-plank" data-i="${i}" transform="translate(${260 + i * 230} 150)"><g><rect x="-80" y="-12" width="160" height="24" rx="5" fill="#b07a45" stroke="#8a5a34" stroke-width="3"/><circle r="60" fill="transparent"/></g></g>`).join('')
        + pony(900, 380, 0.75, { style: 'shirt', top: '#ff9a3d', jobHat: 'hard', arms: 'point' }));
      const C = coach(stage, K);
      const tb = K.el('div', 'toolbar'); stage.appendChild(tb);
      const deck = K.$('#deck', svg), car = K.$('#car', svg);
      const carArt = `<g transform="translate(0 -4)"><rect x="-44" y="-40" width="88" height="30" rx="10" fill="#ff7a6b"/><path d="M-26 -40 Q-20 -62 0 -62 Q20 -62 26 -40 Z" fill="#ff7a6b"/><path d="M-18 -42 Q-14 -56 0 -56 Q14 -56 18 -42 Z" fill="#bfe6ff"/><circle cx="-26" cy="-8" r="10" fill="#3a3346"/><circle cx="26" cy="-8" r="10" fill="#3a3346"/></g>`;
      car.innerHTML = carArt;
      const placed = [false, false, false];
      let sag = 0, strong = false;
      const drawDeck = () => { deck.innerHTML = SLOTS.map((s, i) => placed[i] ? `<path d="M${s.x} ${DY} Q${s.x + s.w / 2} ${DY + (i === 1 ? sag : sag * 0.3)} ${s.x + s.w} ${DY}" stroke="#b07a45" stroke-width="22" fill="none"/>` : '').join(''); };
      C.goal(L('Con kéo từng tấm ván đặt lên chỗ có viền trắng để làm mặt cầu nhé.', 'Drag each plank onto the white outlines to make the bridge.'));
      K.$$('.jb-plank', svg).forEach(n => {
        n.firstElementChild.classList.add('pulse-g');
        K.drag(n, svg, {
          onDrop(x, y, p) {
            const i = SLOTS.findIndex((s, k) => !placed[k] && Math.abs(p.x - (s.x + s.w / 2)) < 100 && Math.abs(p.y - DY) < 90);
            if (i < 0) return false;
            placed[i] = true; n.remove(); K.$(`.slot[data-i="${i}"]`, svg).remove(); K.sfx.thump(); drawDeck();
            if (placed.every(Boolean)) K.later(test1, 800);
            return true;
          },
        });
      });
      function driveBtn(cb) {
        const b = K.el('button', 'btn col-coral', `🚗 ${L('Cho xe chạy thử', 'Test with the car')}`); tb.appendChild(b);
        K.tap(b, () => { b.remove(); C.stop(); cb(); });
      }
      function test1() {
        C.goal(L('Cầu xong rồi! Mình cho xe chạy thử nhé.', "The bridge is done! Let's test it with the car."));
        driveBtn(() => {
          tween(K, stage, 2600, t => {
            const x = 110 + 390 * t; car.setAttribute('transform', `translate(${x} ${DY + (x > 407 && x < 593 ? sag : 0)})`);
            sag = x > 380 ? Math.min(34, (x - 380) * 0.3) : 0; drawDeck();
          }, () => {
            K.sfx.boing();
            C.say(L('Ối, cầu bị võng xuống và rung rinh. Xe lùi lại cho an toàn. Mình thêm khung chống cho cầu nhé!', 'Whoa, the bridge bends and wobbles. The car backs up to stay safe. Let’s add supports!'));
            K.later(() => tween(K, stage, 1800, t => { const x = 500 - 390 * t; car.setAttribute('transform', `translate(${x} ${DY})`); sag = 34 * (1 - t); drawDeck(); }, predict), 3400);
          });
        });
      }
      function predict() {
        ask(K, L('Con đoán xem: hình nào làm khung chống vững nhất?', 'Guess: which shape makes the strongest support?'),
          [['🔺', L('Hình tam giác', 'Triangle')], ['🟦', L('Hình vuông', 'Square')], ['⚪', L('Hình tròn', 'Circle')]], 0)
          .then(() => K.later(() => { C.say(L('Hình tam giác rất vững! Ấn vào nó không bị méo. Cầu thật cũng dùng nhiều hình tam giác.', "Triangles are very strong! Push on one and it won't bend out of shape. Real bridges use lots of triangles."), { onend: () => K.later(addTruss, 300) }); }, 1800));
      }
      function addTruss() {
        const tz = [0, 1, 2].map(i => `<g class="jb-tri" data-i="${i}" transform="translate(${260 + i * 230} 150)"><g class="pulse-g"><path d="M-70 30 L0 -40 L70 30 Z" fill="none" stroke="#e85d5d" stroke-width="10" stroke-linejoin="round"/><circle r="60" fill="transparent"/></g></g>`).join('');
        svg.insertAdjacentHTML('beforeend', tz + SLOTS.map((s, i) => `<path class="tslot" data-i="${i}" d="M${s.x + 10} ${DY - 4} L${s.x + s.w / 2} ${DY - 80} L${s.x + s.w - 10} ${DY - 4}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="10 8"/>`).join(''));
        const done = [false, false, false];
        C.goal(L('Con kéo các khung tam giác đặt lên trên mặt cầu nhé.', 'Drag the triangle frames onto the bridge.'));
        K.$$('.jb-tri', svg).forEach(n => K.drag(n, svg, {
          onDrop(x, y, p) {
            const i = SLOTS.findIndex((s, k) => !done[k] && Math.abs(p.x - (s.x + s.w / 2)) < 100 && Math.abs(p.y - (DY - 40)) < 100);
            if (i < 0) return false;
            done[i] = true; n.remove(); K.$(`.tslot[data-i="${i}"]`, svg).remove(); K.sfx.thump();
            const s = SLOTS[i];
            K.$('#truss', svg).insertAdjacentHTML('beforeend', `<path d="M${s.x + 6} ${DY - 2} L${s.x + s.w / 2} ${DY - 80} L${s.x + s.w - 6} ${DY - 2} M${s.x + s.w / 2} ${DY - 80} V${DY}" fill="none" stroke="#e85d5d" stroke-width="10" stroke-linejoin="round"/>`);
            if (done.every(Boolean)) { strong = true; K.later(test2, 700); }
            return true;
          },
        }));
      }
      function test2() {
        C.goal(L('Cầu có khung tam giác rồi! Cho xe chạy thử lại nào.', 'Now the bridge has triangles! Test it again.'));
        driveBtn(() => {
          tween(K, stage, 3400, t => car.setAttribute('transform', `translate(${110 + 790 * t} ${DY})`), () => {
            K.tone([523, 659], 0.15, 'square', 0.08); K.sfx.win();
            C.say(L('Xe đi qua cầu êm ru! Cầu chắc chắn rồi.', 'The car crossed smoothly! The bridge is strong.'), { onend: () => K.later(() => K.win(L('Con thử, sửa, rồi xây được cầu thật chắc!', 'You tested, fixed it, and built a strong bridge!')), 400) });
          });
        });
      }
    }
  }

  /* ================= 7. NGƯỜI BÁN HÀNG ================= */
  function runMarket(stage, K) {
    intro(stage, K, {
      scene: ART.sky('day') + `<rect y="440" width="1000" height="160" fill="#e8d3a0"/>` + `<g transform="translate(620 470)"><rect x="-200" y="-90" width="400" height="90" fill="#c98a52"/><path d="M-220 -210 L220 -210 L240 -150 L-240 -150 Z" fill="#ff7a6b"/><path d="M-160 -210 L-170 -150 M-80 -210 L-85 -150 M0 -210 V-150 M80 -210 L85 -150 M160 -210 L170 -150" stroke="#fff" stroke-width="16"/><rect x="-196" y="-150" width="10" height="60" fill="#8a5a34"/><rect x="186" y="-150" width="10" height="60" fill="#8a5a34"/></g>` + pony(260, 560, 1.1, { style: 'dress', top: '#ff8fc0', hat: 'nonla', arms: 'wave' }),
      text: L('Hôm nay con bán trái cây ở chợ! Khách mua bao nhiêu, con đếm cho đúng nhé.', "Today you sell fruit at the market! Count out exactly what each customer asks for."),
      fact: L('Người bán hàng giúp mọi người mua được thứ mình cần.', 'Shopkeepers help people get the things they need.'),
    }, play);
    function play() {
      const ORDERS = [{ f: 'cam', n: 3 }, { f: 'tao', n: 5 }, { f: 'xoai', n: 2 }];
      const CUST = [
        o => ART.person(Object.assign({ hair: 'long', style: 'aodai', top: '#9a7bff', bottom: '#fff', mood: 'happy' }, o)),
        o => ART.person(Object.assign({ hair: 'bald', hc: '#ddd', style: 'shirt', top: '#4fa3ff', beard: 1, bc: '#ddd', mood: 'happy' }, o)),
        o => ART.person(Object.assign({ hair: 'short', style: 'shirt', top: '#3fcf9e', mood: 'happy', s: 0.7 }, o)),
      ];
      const BINS = { cam: { x: 470 }, tao: { x: 610 }, chuoi: { x: 750 }, xoai: { x: 890 } };
      let s = ART.sky('day') + `<rect y="440" width="1000" height="160" fill="#e8d3a0"/>`
        + `<g transform="translate(680 330)"><path d="M-300 -230 L300 -230 L320 -170 L-320 -170 Z" fill="#ff7a6b"/><path d="M-220 -230 L-230 -170 M-110 -230 L-115 -170 M0 -230 V-170 M110 -230 L115 -170 M220 -230 L230 -170" stroke="#fff" stroke-width="18"/><rect x="-292" y="-170" width="12" height="300" fill="#8a5a34"/><rect x="280" y="-170" width="12" height="300" fill="#8a5a34"/></g>`
        + `<rect x="380" y="330" width="600" height="160" fill="#c98a52"/><rect x="380" y="320" width="600" height="20" rx="6" fill="#a96a34"/>`;
      Object.entries(BINS).forEach(([k, b]) => {
        s += `<g class="hit jb-bin" data-k="${k}"><rect x="${b.x - 62}" y="230" width="124" height="96" rx="14" fill="#8a5a34"/><rect x="${b.x - 56}" y="236" width="112" height="84" rx="10" fill="#a96a34"/>`
          + [[-30, 290], [0, 300], [30, 290], [-15, 262], [15, 262]].map(([dx, dy]) => `<g transform="translate(${b.x + dx} ${dy}) scale(.8)">${FRUIT[k].art()}</g>`).join('')
          + `<text x="${b.x}" y="226" text-anchor="middle" font-size="20" font-weight="900" fill="#3a2d5f">${K.esc(L(FRUIT[k].vi, FRUIT[k].en))}</text></g>`;
      });
      s += `<g transform="translate(560 420)"><path d="M-90 -40 Q-90 40 0 40 Q90 40 90 -40 Z" fill="#d9a55a" stroke="#a87a3a" stroke-width="4"/><path d="M-80 -40 Q0 -110 80 -40" stroke="#a87a3a" stroke-width="8" fill="none"/></g><g id="basket"></g>`
        + `<g transform="translate(912 420)"><rect x="-66" y="-30" width="132" height="70" rx="10" fill="#59616e"/><text y="16" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">${L('HỘP TIỀN', 'CASH BOX')}</text></g><g id="cash"></g>`
        + `<g id="cust"></g><g id="talk"></g>` + pony(480, 560, 0.8, { style: 'dress', top: '#ff8fc0', hat: 'nonla', arms: 'hold' }) + `<g id="coins"></g>`
        + `<text id="cnt" x="560" y="350" text-anchor="middle" font-size="40" font-weight="900" fill="#3a2d5f"></text>`;
      const svg = K.svg(stage, s);
      const C = coach(stage, K);
      const tb = K.el('div', 'toolbar'); stage.appendChild(tb);
      const custG = K.$('#cust', svg), basket = K.$('#basket', svg), coinsG = K.$('#coins', svg), cashG = K.$('#cash', svg), talk = K.$('#talk', svg), cnt = K.$('#cnt', svg);
      let oi = 0, inB = 0, phase = 'pick';
      const bubble = t => { talk.innerHTML = `<g transform="translate(200 120)"><rect x="-150" y="-50" width="300" height="80" rx="24" fill="#fff" stroke="#e6dff3" stroke-width="3"/><path d="M-60 30 l-20 40 l50 -40 Z" fill="#fff"/><text y="-4" text-anchor="middle" font-size="22" font-weight="900" fill="#3a2d5f">${K.esc(t)}</text></g>`; };
      const drawBasket = () => { const o = ORDERS[oi]; basket.innerHTML = Array.from({ length: inB }, (_, k) => `<g class="hit jb-inb" transform="translate(${500 + (k % 5) * 30} ${400 - Math.floor(k / 5) * 30}) scale(.75)">${FRUIT[o.f].art()}</g>`).join(''); cnt.textContent = inB ? inB : ''; K.$$('.jb-inb', basket).forEach(g => K.tap(g, () => { if (phase !== 'pick') return; inB--; K.sfx.pop(); drawBasket(); K.say(num(inB)); })); };
      function next() {
        if (oi >= ORDERS.length) return finish();
        const o = ORDERS[oi]; inB = 0; phase = 'pick'; drawBasket(); coinsG.innerHTML = ''; cashG.innerHTML = '';
        custG.innerHTML = CUST[oi]({ x: 160, y: 570, s: oi === 2 ? 0.7 : 1, arms: 'wave' });
        const line = L(`Cho ${oi === 1 ? 'ông' : oi === 2 ? 'em' : 'cô'} ${NV[o.n]} quả ${FRUIT[o.f].vi} nhé!`, `${o.n === 1 ? 'One' : NE[o.n][0].toUpperCase() + NE[o.n].slice(1)} ${FRUIT[o.f].en}, please!`);
        bubble(line);
        C.goal(line + ' ' + L('Con chạm vào thùng trái cây để bỏ vào giỏ.', 'Tap the fruit box to put fruit in the basket.'), line);
      }
      K.$$('.jb-bin', svg).forEach(g => K.tap(g, () => {
        if (phase !== 'pick') return;
        const o = ORDERS[oi], k = g.dataset.k;
        if (k !== o.f) { K.sfx.oops(); C.say(L(`Khách mua ${FRUIT[o.f].vi} cơ.`, `The customer wants ${FRUIT[o.f].en}.`)); return; }
        if (inB >= 10) return;
        inB++; K.sfx.tick(inB); drawBasket(); K.say(num(inB));
        if (inB > o.n) K.later(() => phase === 'pick' && inB > o.n && C.say(L('Hơi nhiều rồi. Con chạm vào quả trong giỏ để bớt ra nhé.', 'That’s a few too many. Tap fruit in the basket to take some out.')), 900);
        if (inB === o.n) K.later(() => { if (inB === o.n && phase === 'pick') pay(); }, 1200);
      }));
      function pay() {
        const o = ORDERS[oi]; phase = 'pay'; C.stop(); K.sfx.good();
        bubble(L(`Đúng ${NV[o.n]} quả rồi! Tiền đây.`, `Exactly ${NE[o.n]}! Here's the money.`));
        coinsG.innerHTML = Array.from({ length: o.n }, (_, k) => `<g class="hit jb-coin" transform="translate(${644 + k * 46} 462)">${coinArt()}</g>`).join('');
        let counted = 0;
        C.goal(L('Con chạm vào từng đồng xu để đếm tiền nhé.', 'Tap each coin to count the money.'));
        K.$$('.jb-coin', coinsG).forEach(c => K.tap(c, () => {
          if (c.dataset.done) return; c.dataset.done = 1; counted++;
          c.remove(); cashG.insertAdjacentHTML('beforeend', `<g transform="translate(${876 + (counted % 4) * 22} ${400 - Math.floor(counted / 4) * 14}) scale(.6)">${coinArt()}</g>`);
          K.sfx.tick(counted + 4); K.say(L(`${NV[counted]} nghìn`, `${NE[counted]} thousand`));
          if (counted === o.n) K.later(thank, 900);
        }));
      }
      function thank() {
        const o = ORDERS[oi]; phase = 'thank';
        C.goal(L(`${NV[o.n][0].toUpperCase() + NV[o.n].slice(1)} nghìn đồng! Con nói cảm ơn khách nhé.`, `${NE[o.n][0].toUpperCase() + NE[o.n].slice(1)} thousand dong! Now say thank you.`));
        const b = K.el('button', 'btn col-teal', `🙏 ${L('Cảm ơn', 'Thank you')}`); tb.appendChild(b);
        K.tap(b, () => {
          b.remove(); C.stop();
          const t = L(`Con cảm ơn ${oi === 1 ? 'ông' : oi === 2 ? 'bạn' : 'cô'} ạ!`, 'Thank you very much!');
          bubble(L('Cảm ơn con!', 'Thank you!'));
          K.say(t, { onend: () => K.later(() => { oi++; next(); }, 500) });
        });
      }
      function finish() {
        custG.innerHTML = ''; talk.innerHTML = ''; basket.innerHTML = ''; cnt.textContent = '';
        K.sfx.win();
        C.say(L('Bán hết hàng rồi! Con đếm hàng và đếm tiền rất cẩn thận.', 'All sold! You counted the fruit and the money so carefully.'), { onend: () => K.later(() => K.win(L('Con đếm đúng từng quả, từng đồng!', 'You counted every fruit and every coin!')), 400) });
      }
      next();
    }
  }

  /* ================= 8. NÔNG DÂN ================= */
  function runFarmer(stage, K) {
    intro(stage, K, {
      scene: ART.scene({ sky: 'day' }) + [0, 1, 2, 3, 4, 5].map(i => ART.rice(560 + i * 60, 520, 1)).join('') + pony(300, 540, 1.1, { style: 'nau', top: '#8a5a34', hat: 'nonla', arms: 'wave' }) + ART.buffalo({ x: 820, y: 470, s: 0.6 }),
      text: L('Hôm nay con làm nông dân! Nông dân trồng lúa, trồng rau để mọi người có cơm ăn.', "Today you're a farmer! Farmers grow rice and vegetables so everyone has food to eat."),
      fact: L('Hạt gạo mình ăn mỗi ngày là công sức của nhà nông.', 'Every grain of rice we eat comes from a farmer’s hard work.'),
    }, play);
    function play() {
      const VEG = [{ x: 220, k: 'carot' }, { x: 340, k: 'cai' }, { x: 460, k: 'carot' }, { x: 580, k: 'cai' }, { x: 700, k: 'carot' }];
      const veg = (k, up) => k === 'carot'
        ? `<path d="M-14 ${up ? -60 : 0} L0 ${up ? 10 : 70} L14 ${up ? -60 : 0} Z" fill="#ff8a3d"/><path d="M0 ${up ? -60 : 0} l-14 -40 M0 ${up ? -60 : 0} l0 -46 M0 ${up ? -60 : 0} l14 -40" stroke="#4f9a36" stroke-width="7" stroke-linecap="round"/>`
        : `<g transform="translate(0 ${up ? -50 : 0})"><circle cx="0" cy="-20" r="30" fill="#8fd16a"/><circle cx="-18" cy="-14" r="20" fill="#6fb84d"/><circle cx="18" cy="-14" r="20" fill="#6fb84d"/><circle cx="0" cy="-30" r="16" fill="#b5e48c"/></g>`;
      const svg = K.svg(stage, ART.sky('day') + ART.sun(880, 90) + ART.ground(380) + `<rect x="150" y="430" width="620" height="110" rx="20" fill="#8a5a34"/>`
        + VEG.map((v, i) => `<g class="hit jb-veg" data-i="${i}" transform="translate(${v.x} 470)"><g>${veg(v.k, false)}<rect x="-50" y="-80" width="100" height="120" fill="transparent"/></g></g>`).join('')
        + `<g transform="translate(880 520)"><path d="M-70 -40 Q-70 40 0 40 Q70 40 70 -40 Z" fill="#d9a55a" stroke="#a87a3a" stroke-width="4"/><path d="M-60 -40 Q0 -110 60 -40" stroke="#a87a3a" stroke-width="8" fill="none"/></g><g id="inbask"></g>`
        + pony(80, 560, 0.7, { style: 'nau', top: '#8a5a34', hat: 'nonla', arms: 'up' }));
      const C = coach(stage, K);
      let got = 0;
      C.goal(L('Rau chín rồi! Con chạm vào từng cây để thu hoạch nhé.', 'The vegetables are ready! Tap each one to harvest it.'));
      K.$$('.jb-veg', svg).forEach(g => K.tap(g, () => {
        if (g.dataset.done) return; g.dataset.done = 1; got++;
        const v = VEG[+g.dataset.i];
        g.firstElementChild.innerHTML = veg(v.k, true); K.sfx.pop();
        K.later(() => { g.remove(); K.$('#inbask', svg).insertAdjacentHTML('beforeend', `<g transform="translate(${850 + (got % 3) * 26} ${500 - Math.floor(got / 3) * 20}) scale(.5)">${veg(v.k, false)}</g>`); }, 500);
        K.say(num(got));
        if (got === VEG.length) K.later(() => {
          C.say(L('Con thu hoạch được năm cây rau! Ngoài ruộng còn nhiều việc lắm.', 'You harvested five vegetables! There is lots more to do on the farm.'), {
            onend: () => {
              K.win(L('Con chăm chỉ thu hoạch từng cây rau!', 'You harvested every vegetable with care!'));
              const row = document.querySelector('#fx .winbox .row');
              if (row) {
                const b = K.el('button', 'btn col-mint', `🌾 ${L('Về Làng của bé', 'Go to my Village')}`);
                row.appendChild(b);
                K.tap(b, () => { const ov = b.closest('.overlay'); ov && ov.remove(); const m = KP.MODS.find(m => m.id === 'village'); if (m) KP.openModule(m); });
              }
            },
          });
        }, 1000);
      }));
    }
  }

  /* ================= đăng ký ================= */
  const thumbBg = c => `<rect width="200" height="160" fill="${c}"/>`;
  KP.module({
    id: 'jobs', title: L('Bé Làm Nghề', 'Jobs I Can Do'), emoji: '👩‍⚕️', col: 'teal',
    desc: L('Bác sĩ, cứu hoả, phi công, làm bánh…', 'Doctor, firefighter, pilot, baker…'),
    intro: L('Hôm nay con muốn làm nghề gì? Con chọn đi!', 'What job would you like to try today? You choose!'),
    cover: `<rect width="300" height="200" fill="#d5f4f8"/>` + pony(70, 190, 0.62, { style: 'labcoat', top: '#ff8fc0', jobHat: 'doctor', arms: 'wave' }) + pony(150, 190, 0.62, { style: 'coat', top: '#e8402e', bottom: '#3b3b4a', jobHat: 'fire', arms: 'up' }) + pony(230, 190, 0.62, { style: 'coat', top: '#2f3a74', jobHat: 'pilot', arms: 'wave' }),
    items: [
      { id: 'doctor', title: L('Bác sĩ', 'Doctor'), emoji: '🩺', thumb: thumbBg('#e4f4ff') + pony(70, 150, 0.55, { style: 'labcoat', top: '#ff8fc0', jobHat: 'doctor' }) + bear(145, 150, 0.5, { sick: true }), run: runDoctor },
      { id: 'firefighter', title: L('Lính cứu hoả', 'Firefighter'), emoji: '🚒', thumb: thumbBg('#ffe1dc') + `<g transform="translate(150 110)">${flame(0.9)}</g>` + pony(70, 150, 0.55, { style: 'coat', top: '#e8402e', bottom: '#3b3b4a', jobHat: 'fire' }), run: runFire },
      { id: 'baker', title: L('Thợ làm bánh', 'Baker'), emoji: '🎂', thumb: thumbBg('#fff1e0') + pony(70, 150, 0.55, { style: 'labcoat', top: '#ffc63d', jobHat: 'chef' }) + `<g transform="translate(145 130)"><rect x="-40" y="-40" width="80" height="40" rx="8" fill="#e8b060"/><ellipse cy="-40" rx="40" ry="8" fill="#fff4e0"/><circle cx="-12" cy="-50" r="6" fill="#e8403e"/><circle cx="12" cy="-50" r="6" fill="#e8403e"/></g>`, run: runBaker },
      { id: 'vet', title: L('Bác sĩ thú y', 'Vet'), emoji: '🐶', thumb: thumbBg('#e6fff4') + pony(60, 150, 0.55, { style: 'labcoat', top: '#3fcf9e', jobHat: 'vet' }) + puppy(150, 150, 0.6, { happy: true }), run: runVet },
      { id: 'pilot', title: L('Phi công', 'Pilot'), emoji: '✈️', thumb: thumbBg('#dff3ff') + `<g transform="translate(120 70)">${plane(0.55)}</g>` + pony(50, 155, 0.5, { style: 'coat', top: '#2f3a74', jobHat: 'pilot' }), run: runPilot },
      { id: 'builder', title: L('Kỹ sư xây cầu', 'Bridge engineer'), emoji: '🌉', thumb: thumbBg('#dff3ff') + `<rect x="0" y="110" width="200" height="50" fill="#4fb3e8"/><path d="M20 100 H180 M20 100 L60 60 L100 100 L140 60 L180 100 M60 60 H140" stroke="#e85d5d" stroke-width="7" fill="none"/>` + pony(40, 150, 0.45, { style: 'shirt', top: '#ff9a3d', jobHat: 'hard' }), run: runBuilder },
      { id: 'market', title: L('Người bán hàng', 'Shopkeeper'), emoji: '🍊', thumb: thumbBg('#fff1c7') + `<g transform="translate(140 120)">${orange()}</g><g transform="translate(170 130)">${apple()}</g><g transform="translate(150 95)">${mango()}</g>` + pony(60, 150, 0.55, { style: 'dress', top: '#ff8fc0', hat: 'nonla' }), run: runMarket },
      { id: 'farmer', title: L('Nông dân', 'Farmer'), emoji: '👩‍🌾', thumb: thumbBg('#e6f6d8') + ART.rice(130, 150, 0.6) + ART.rice(160, 150, 0.6) + pony(60, 150, 0.55, { style: 'nau', top: '#8a5a34', hat: 'nonla' }), run: runFarmer },
    ],
  });

  document.head.insertAdjacentHTML('beforeend', `<style>
    .jb-introbar { flex: none; display: flex; gap: 14px; align-items: center; background: #fff; border-radius: 22px; padding: 10px 14px 10px 20px; box-shadow: 0 4px 0 var(--line); }
    .jb-itext { flex: 1; display: flex; flex-direction: column; gap: 2px; }
    .jb-itext b { font-size: clamp(17px, 2.2vw, 22px); line-height: 1.3; } .jb-itext small { font-size: 16px; font-weight: 800; color: var(--tealD); }
    .jb-go { font-size: 22px; padding: 14px 26px; flex: none; }
    .jb-line { color: var(--ink); }
    .jb-big { font-size: 22px; padding: 14px 24px; }
    .jb-hold { font-size: 22px; padding: 16px 32px; touch-action: none; -webkit-user-select: none; }
    .jb-hold:active { transform: scale(.96); background: var(--blueD); }
    .jb-ask .panel { text-align: center; width: min(720px, 94vw); }
    .jb-q { font-size: clamp(20px, 2.8vw, 28px); font-weight: 900; }
    .jb-opts { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-top: 8px; }
    .jb-o { background: #f7f4ff; border-radius: 22px; padding: 14px 20px; font-size: 20px; font-weight: 900; min-width: 150px; display: flex; flex-direction: column; align-items: center; gap: 4px; border: 4px solid transparent; }
    .jb-o span { font-size: 54px; } .jb-o.pick { border-color: var(--teal); background: var(--tealL); }
    svg .jb-spin { animation: jbspin 6s linear infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes jbspin { to { transform: rotate(360deg); } }
    svg .jb-flick { animation: jbflick .3s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom center; }
    @keyframes jbflick { to { transform: scale(1.08, 1.14); } }
    svg .jb-steam { animation: jbsteam 2s ease-out forwards; }
    @keyframes jbsteam { to { transform: translateY(-80px); opacity: 0; } }
    svg .jb-bubble { animation: jbsteam 1.6s ease-out forwards; }
    svg .jb-wag { animation: jbwag .3s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: left bottom; }
    @keyframes jbwag { to { transform: rotate(18deg); } }
  </style>`);
})();
