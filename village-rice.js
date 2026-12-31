'use strict';
/* Làng của Pony — chuỗi hạt lúa: Ruộng (cày → dẫn nước → cấy → chăm → gặt) → Sân (đập → phơi → giã) → Bếp (nấu cơm → dọn mâm).
   Lúa lớn theo NGÀY THẬT: mỗi ngày lớn 1 bậc nếu hôm trước được chăm (đủ nước, sạch cỏ, không chim) hoặc trời mưa.
   Bậc đầu tiên (ngày sau khi cấy) luôn lớn — anh Khoai đã hứa thì phải giữ lời. Không bao giờ chết / phạt. */

(() => {
  const V = VIL;
  const STAGES = 5; // 0 mạ, 1 đẻ nhánh, 2 cao xanh, 3 trổ bông, 4 chín vàng
  const VEG = ['cachua', 'bingo', 'carot', 'cai', 'dua'];
  const praise = () => KP.pick([
    L('Con làm cẩn thận quá!', 'You did that so carefully!'),
    L('Con chăm chỉ ghê!', 'You worked so hard!'),
    L('Con kiên nhẫn quá!', 'You were so patient!'),
  ]);
  /** gợi ý khi bé đứng yên ~9 giây (chơi có hướng dẫn: nói mục tiêu 1 lần, chỉ gợi ý khi cần) */
  function idleHint(K, box, text) {
    // chỉ màn hiện tại được gợi ý (gen), không chen khi đang có người nói, tắt bằng .stop() khi xong việc
    let t = null, on = true;
    const gen = box.__hintGen = (box.__hintGen || 0) + 1;
    const arm = () => { clearTimeout(t); if (!on) return; t = setTimeout(() => { if (on && box.isConnected && box.__hintGen === gen && !speechSynthesis.speaking) V.khoai(text); }, 9000); };
    box.addEventListener('pointerdown', arm);
    arm();
    K.onLeave(() => { on = false; clearTimeout(t); });
    arm.stop = () => { on = false; clearTimeout(t); };
    return arm;
  }

  /* ================= hình vẽ ================= */
  function riceClump(stage, thirsty) {
    const h = [34, 56, 90, 104, 104][stage], n = [3, 5, 7, 7, 7][stage];
    const c = stage === 4 ? '#c9a84a' : thirsty ? '#a9c45a' : stage === 3 ? '#4fa83c' : '#5fbf4a';
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = (i - (n - 1) / 2) / Math.max(1, (n - 1) / 2);
      const tx = a * h * 0.38, ty = -h * (0.78 + 0.22 * (1 - Math.abs(a)));
      s += `<path d="M0 0 Q${(tx * 0.25).toFixed(1)} ${(-h * 0.55).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}" stroke="${c}" stroke-width="${stage ? 5 : 4}" fill="none" stroke-linecap="round"/>`;
    }
    if (stage === 3) for (let i = -1; i <= 1; i++) s += `<path d="M0 ${-h * 0.7} Q${i * 10} ${-h * 1.02} ${i * 16} ${-h * 1.06}" stroke="#7cc45a" stroke-width="3" fill="none"/><circle cx="${i * 16}" cy="${-h * 1.06}" r="3.5" fill="#fff"/><circle cx="${i * 12}" cy="${-h * 0.98}" r="3" fill="#fff"/>`;
    if (stage === 4) for (let i = -1; i <= 1; i++) {
      const ex = i * 22 + 8, ey = -h * 0.66;
      s += `<path d="M0 ${-h * 0.8} Q${i * 14 + 6} ${-h * 1.08} ${ex} ${ey}" stroke="#d9a514" stroke-width="3" fill="none"/>`;
      for (let k = 0; k < 4; k++) { const tt = 0.45 + k * 0.17; s += `<ellipse cx="${(i * 14 + 6) * tt + ex * (tt - 0.45)}" cy="${-h * 0.8 - (h * 0.2) * Math.sin(Math.PI * tt)}" rx="3.5" ry="5.5" fill="#f2c53a"/>`; }
    }
    return s;
  }
  const weed = () => `<g><path d="M0 0 l-12 -22 l8 6 l2 -24 l6 18 l8 -20 l2 24 l8 -10 l-6 28 Z" fill="#3d7a2a"/><circle cx="2" cy="-26" r="4" fill="#ffe14a"/></g>`;
  const sparrow = () => `<g><ellipse cx="0" cy="-10" rx="16" ry="12" fill="#a8743f"/><circle cx="12" cy="-20" r="9" fill="#8a5a2e"/><circle cx="15" cy="-22" r="2" fill="#2b2238"/><path d="M20 -20 l8 2 l-8 3 Z" fill="#ffc63d"/><path d="M-6 -14 q-14 -2 -22 6 q12 2 22 0 Z" fill="#7a4e24"/><path d="M-2 0 v6 M4 0 v6" stroke="#e3a514" stroke-width="2"/></g>`;
  const frog = () => `<g><ellipse cx="0" cy="-10" rx="22" ry="14" fill="#62b84a"/><circle cx="-10" cy="-24" r="8" fill="#62b84a"/><circle cx="10" cy="-24" r="8" fill="#62b84a"/><circle cx="-10" cy="-25" r="4" fill="#fff"/><circle cx="10" cy="-25" r="4" fill="#fff"/><circle cx="-10" cy="-25" r="2.2" fill="#2b2238"/><circle cx="10" cy="-25" r="2.2" fill="#2b2238"/><path d="M-8 -10 q8 6 16 0" stroke="#2f6a22" stroke-width="2.5" fill="none"/></g>`;
  const dragonfly = () => `<g><path d="M0 0 h40" stroke="#3a7bd5" stroke-width="5" stroke-linecap="round"/><circle cx="44" cy="0" r="6" fill="#3a7bd5"/><g class="vr-wing"><ellipse cx="24" cy="-10" rx="16" ry="6" fill="#cfeaff" opacity=".85"/><ellipse cx="24" cy="10" rx="16" ry="6" fill="#cfeaff" opacity=".85"/></g></g>`;
  const scarecrow = () => `<g><path d="M0 0 V-120 M-40 -90 H40" stroke="#8a5a2e" stroke-width="8" stroke-linecap="round"/><path d="M-26 -96 h52 l-6 44 h-40 Z" fill="#e85d5d"/><circle cy="-120" r="18" fill="#f2d27a"/><circle cx="-6" cy="-122" r="2.5" fill="#2b2238"/><circle cx="6" cy="-122" r="2.5" fill="#2b2238"/><path d="M-6 -113 q6 4 12 0" stroke="#2b2238" stroke-width="2" fill="none"/><path d="M-34 -132 L0 -164 L34 -132 Q0 -126 -34 -132 Z" fill="#f2d27a" stroke="#c9a54a" stroke-width="2"/></g>`;
  const bundle = () => `<g><path d="M-14 0 L-6 -50 L6 -50 L14 0 Z" fill="#e8c35a"/><path d="M-10 -50 Q-20 -76 -26 -70 M0 -50 Q0 -80 4 -82 M8 -50 Q20 -74 26 -66" stroke="#d9a514" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="-12" y="-30" width="24" height="6" fill="#8a5a2e"/></g>`;
  const seedlingBundle = () => `<g><path d="M-16 0 Q0 8 16 0 L10 -14 L-10 -14 Z" fill="#8a5a2e"/>${[-10, -4, 2, 8].map(x => `<path d="M${x} -10 q${x / 3} -24 ${x / 2 + 2} -40" stroke="#6cc24a" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
  const buffalo = (s = 0.55) => ART.buffalo({ x: 0, y: 0, s, cls: 'still' });
  const plough = () => `<g><path d="M-30 -40 L-90 -10" stroke="#8a5a2e" stroke-width="7" stroke-linecap="round"/><path d="M-90 -10 L-110 6 L-84 4 Z" fill="#7d8796"/><path d="M-96 -40 L-88 -8" stroke="#8a5a2e" stroke-width="6" stroke-linecap="round"/></g>`;

  /** ô ruộng nhỏ (dùng cho bản đồ làng và trang ruộng) */
  function miniPlot(p, x, y, w, h) {
    const st = p.st;
    let fill = '#c9a06a', extra = '';
    if (st === 'ploughed') { fill = '#8a5a34'; for (let i = 1; i < 5; i++) extra += `<path d="M${x + 8} ${y + i * h / 5} H${x + w - 8}" stroke="#6b4426" stroke-width="3"/>`; }
    if (st === 'water' || st === 'grow') fill = st === 'grow' && !p.water ? '#b98d5a' : '#6cc4ee';
    if (st === 'grow') {
      const cols = 4, rows = 2, sc = Math.min(w / 260, h / 120);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) extra += `<g transform="translate(${x + (c + 0.5) * w / cols} ${y + (r + 0.85) * h / rows}) scale(${sc.toFixed(2)})">${riceClump(p.stage, !p.water)}</g>`;
      if (p.weeds) extra += `<circle cx="${x + w * 0.2}" cy="${y + h * 0.5}" r="5" fill="#3d7a2a"/><circle cx="${x + w * 0.7}" cy="${y + h * 0.4}" r="5" fill="#3d7a2a"/>`;
    }
    if (st === 'water') extra += `<path d="M${x + 20} ${y + h * 0.4} q10 -6 20 0 M${x + w - 60} ${y + h * 0.65} q10 -6 20 0" stroke="#bfe9ff" stroke-width="3" fill="none"/>`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="#d7b57a" stroke-width="7"/>${extra}`;
  }

  /* ================= RUỘNG ================= */
  const newPlot = () => ({ st: 'dirt', stage: 0, water: 0, weeds: 0, birds: 0, careDay: null, first: false });
  const careDone = p => p.water && !p.weeds && !p.birds;
  const HUBPLOTS = [[28, 405], [216, 405], [28, 498], [216, 498]];
  const BIG = [[50, 150, 430, 200], [520, 150, 430, 200], [50, 380, 430, 200], [520, 380, 430, 200]];

  V.zone({
    id: 'ruong', title: L('Ruộng lúa', 'Rice field'), emoji: '🌾', hub: { x: 20, y: 400, w: 380, h: 190, labelY: 18 },
    init: () => ({ plots: [newPlot(), newPlot(), newPlot(), newPlot()], scarecrow: false, askedWater: false, frogSeen: false }),
    hubArt: z => z.plots.map((p, i) => miniPlot(p, HUBPLOTS[i][0], HUBPLOTS[i][1], 176, 84)).join('') + (z.scarecrow ? `<g transform="translate(392 500) scale(.45)">${scarecrow()}</g>` : ''),
    needs(z) {
      const ps = z.plots;
      if (ps.some(p => p.st === 'grow' && p.stage === 4)) return { vi: 'Lúa chín vàng rồi! Mình ra ruộng gặt lúa nha.', en: 'The rice is golden! Let’s go harvest it.' };
      if (ps.some(p => p.st === 'grow' && p.stage < 4 && p.careDay !== V.today())) return { vi: 'Ruộng lúa đang chờ con chăm: thêm nước, nhổ cỏ.', en: 'The rice field needs you: add water and pull weeds.' };
      if (ps.some(p => p.st === 'ploughed' || p.st === 'water')) return { vi: 'Ruộng đã sẵn sàng. Mình cấy lúa tiếp nha!', en: 'The field is ready. Let’s keep planting!' };
      if (!ps.some(p => p.st === 'grow')) return { vi: 'Mình ra ruộng cày đất để trồng lúa nha!', en: 'Let’s go plough the field to grow rice!' };
      return null;
    },
    onNewDay(z, ctx) {
      const prev = V.st.lastDay;
      let grew = 0, waiting = 0, top = 0;
      z.plots.forEach((p, i) => {
        if (p.st !== 'grow' || p.stage >= 4) return;
        const cared = p.first || p.careDay === prev || p.careDay === ctx.today;
        const adv = Math.min(ctx.days, 4 - p.stage, (cared ? 1 : 0) + ctx.rainDays);
        if (adv > 0) { p.stage += adv; grew++; top = Math.max(top, p.stage); } else waiting++;
        p.first = false;
        // việc chăm của ngày mới
        p.water = ctx.weather === 'rain' ? 1 : 0;
        p.weeds = p.stage < 4 ? 1 + Math.floor(V.hash(ctx.today + 'w' + i) * 3) : 0;
        p.birds = p.stage === 3 && !z.scarecrow ? 2 : 0;
        p.careDay = null;
      });
      if (grew) return [{
        vi: ['', 'Mạ của con đã bén rễ và lớn thêm rồi!', 'Lúa của con đã cao lên, xanh mướt!', 'Lúa trổ bông rồi! Hoa lúa nhỏ xíu, màu trắng.', 'Lúa chín vàng rồi! Mình đi gặt nha!'][top],
        en: ['', 'Your rice seedlings grew roots and got bigger!', 'Your rice grew tall and green!', 'The rice is flowering! Tiny white rice flowers.', 'The rice is golden! Let’s go harvest!'][top],
      }];
      if (waiting) return [{ vi: 'Lúa đang chờ con cho uống nước để lớn tiếp đó.', en: 'The rice is waiting for some water so it can grow.' }];
      return null;
    },
    open(box, K) {
      const z = V.zs('ruong');
      overview();
      function overview() {
        box.innerHTML = '';
        let s = ART.sky(V.isNight() ? 'night' : V.weather() === 'rain' ? 'storm' : 'day') + ART.ground(120, '#9ad46f', '#86c45e');
        z.plots.forEach((p, i) => {
          const [x, y, w, h] = BIG[i];
          const tag = p.st === 'dirt' ? '🐃' : p.st === 'ploughed' ? '💧' : p.st === 'water' ? '🌱' : p.stage === 4 ? '🌾' : careDone(p) || p.careDay === V.today() ? '😊' : '💧';
          s += `<g class="vr-plot" data-i="${i}">${miniPlot(p, x, y, w, h)}<g transform="translate(${x + w - 30} ${y + 30})"><circle r="24" fill="#fff"/><text y="9" text-anchor="middle" font-size="26">${tag}</text></g></g>`;
        });
        if (z.scarecrow) s += `<g transform="translate(500 380) scale(.6)">${scarecrow()}</g>`;
        const svg = K.svg(box, s);
        K.$$('.vr-plot', svg).forEach(g => K.tap(g, () => { K.sfx.tap(); plot(+g.dataset.i); }));
        V.khoai(L('Con chọn một ô ruộng nhé.', 'Pick a rice plot.'));
      }

      function plot(i) {
        const p = z.plots[i];
        box.innerHTML = '';
        const back = K.el('button', 'chip vr-back', `◀ ${L('Các ô ruộng', 'All plots')}`);
        K.tap(back, () => { K.sfx.tap(); overview(); });
        const sky = ART.sky(V.isNight() ? 'night' : V.weather() === 'rain' ? 'storm' : 'day') + (V.isNight() || V.weather() === 'rain' ? '' : ART.sun(900, 70, 34)) + ART.ground(200, '#9ad46f', '#86c45e');
        const PX = 140, PY = 230, PW = 720, PH = 330;
        const base = (fill) => `<rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="18" fill="${fill}" stroke="#d7b57a" stroke-width="14"/>`;
        const gate = (pulse) => `<g id="vrGate" class="hit"><path d="M0 300 H${PX}" stroke="#6cc4ee" stroke-width="30"/><g class="${pulse ? 'pulse-g' : ''}"><rect x="84" y="262" width="44" height="76" rx="6" fill="#9a6a3e" stroke="#6b4426" stroke-width="4"/><path d="M92 280 h28 M92 300 h28 M92 320 h28" stroke="#6b4426" stroke-width="3"/></g></g>`;
        const SPOTS = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) SPOTS.push([230 + c * 180, 350 + r * 160]);
        const done = msg => { K.sfx.good(); V.khoai(msg); V.save(); };

        /* ---- 1. cày ---- */
        if (p.st === 'dirt') {
          const GX = 12, GY = 5, cw = PW / GX, ch = PH / GY;
          let cells = '';
          for (let r = 0; r < GY; r++) for (let c = 0; c < GX; c++) cells += `<rect class="vr-cell" data-k="${r * GX + c}" x="${PX + c * cw}" y="${PY + r * ch}" width="${cw + 0.5}" height="${ch + 0.5}" fill="#c9a06a"/>`;
          let furrows = ''; for (let k = 1; k < 8; k++) furrows += `<path d="M${PX + 10} ${PY + k * PH / 8} H${PX + PW - 10}" stroke="#6b4426" stroke-width="5"/>`;
          const svg = K.svg(box, sky + base('#8a5a34') + furrows + `<g clip-path="url(#vrclip)">${cells}</g><defs><clipPath id="vrclip"><rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="18"/></clipPath></defs>`
            + `<g id="vrPlough" transform="translate(300 330)"><g id="vrDir"><g transform="scale(1.4)">${plough()}${buffalo()}</g></g></g>`);
          box.prepend(back);
          const fed = (V.zs('baico') || {}).fedDay === V.today();
          V.khoai(fed ? L('Trâu ăn cỏ no rồi nên khoẻ lắm! Con kéo trâu đi qua lại để cày đất nhé.', 'The buffalo ate grass, so it’s strong! Drag the buffalo back and forth to plough.')
            : L('Con kéo trâu đi qua lại để cày cho đất tơi xốp nhé. Lát nữa nhớ cho trâu ăn cỏ nha.', 'Drag the buffalo back and forth to loosen the soil. Later, let’s give it some grass.'));
          const arm = idleHint(K, box, L('Con chạm vào con trâu rồi kéo đi khắp ruộng nhé.', 'Touch the buffalo and drag it all over the field.'));
          const cellEls = K.$$('.vr-cell', svg), left = new Set(cellEls.map(c => +c.dataset.k));
          let lastX = 300, finished = false;
          K.drag(K.$('#vrPlough', svg), svg, {
            onMove(x, y) {
              arm();
              K.$('#vrDir', svg).setAttribute('transform', x < lastX - 2 ? 'scale(-1 1)' : x > lastX + 2 ? '' : K.$('#vrDir', svg).getAttribute('transform') || '');
              const flip = (K.$('#vrDir', svg).getAttribute('transform') || '').includes('-1');
              const bx = x + (flip ? 150 : -150), by = y;
              lastX = x;
              cellEls.forEach(c => {
                const k = +c.dataset.k; if (!left.has(k)) return;
                const cx = PX + (k % GX + 0.5) * cw, cy = PY + (Math.floor(k / GX) + 0.5) * ch;
                if (Math.abs(cx - bx) < cw * 0.9 && Math.abs(cy - by) < ch * 1.1) { c.setAttribute('opacity', '0'); left.delete(k); if (left.size % 6 === 0) K.sfx.pop(); }
              });
              if (!finished && left.size <= GX * GY * 0.12) {
                finished = true; cellEls.forEach(c => c.setAttribute('opacity', '0'));
                p.st = 'ploughed'; V.log('rice-plant', 'cày ruộng cùng trâu', 'ploughed the field with the buffalo');
                done(L('Đất tơi xốp rồi! Rễ lúa sẽ dễ chui xuống đất. Con với trâu làm chăm chỉ quá!', 'The soil is soft now! Rice roots can grow down easily. You and the buffalo worked so hard!'));
                K.later(() => box.isConnected && plot(i), 2600);
              }
            },
          });
          return;
        }

        /* ---- 2. dẫn nước ---- */
        if (p.st === 'ploughed') {
          let furrows = ''; for (let k = 1; k < 8; k++) furrows += `<path d="M${PX + 10} ${PY + k * PH / 8} H${PX + PW - 10}" stroke="#6b4426" stroke-width="5"/>`;
          const svg = K.svg(box, sky + base('#8a5a34') + furrows + `<rect id="vrWater" x="${PX + 7}" y="${PY + PH - 7}" width="${PW - 14}" height="0" fill="#6cc4ee" opacity=".88"/>` + gate(true));
          box.prepend(back);
          const go = () => {
            V.khoai(L('Con mở cửa cống cho nước chảy vào ruộng nhé.', 'Open the water gate to let water into the field.'));
            const arm = idleHint(K, box, L('Chạm vào cửa cống bằng gỗ ở bên trái nha.', 'Tap the wooden gate on the left.'));
            let opened = false;
            K.tap(K.$('#vrGate', svg), () => {
              if (opened) return; opened = true; arm(); K.sfx.splash();
              const w = K.$('#vrWater', svg); let h = 0;
              const step = () => { if (!w.isConnected) return; h = Math.min(PH - 14, h + 9); w.setAttribute('height', h); w.setAttribute('y', PY + PH - 7 - h); if (h < PH - 14) requestAnimationFrame(step); else fin(); };
              requestAnimationFrame(step);
            });
            const fin = () => {
              p.st = 'water'; V.log('water', 'dẫn nước vào ruộng', 'let water into the field');
              done(L('Ruộng đầy nước rồi! Cây lúa thích sống trong ruộng có nước.', 'The field is full of water! Rice plants love living in wet fields.'));
              K.later(() => box.isConnected && plot(i), 2600);
            };
          };
          if (!z.askedWater) {
            z.askedWater = true; V.save();
            V.ask({ q: L('Con đoán xem: cây lúa thích đất khô hay ruộng có nước?', 'Guess: do rice plants like dry soil or a wet field?'), options: [{ emoji: '🏜️', label: L('Đất khô', 'Dry soil') }, { emoji: '💧', label: L('Ruộng có nước', 'Wet field') }], answer: 1, explain: L('Đúng rồi! Cây lúa thích ngâm chân trong nước.', 'Yes! Rice likes to keep its feet in water.') }).then(() => K.later(go, 2500));
          } else go();
          return;
        }

        /* ---- 3. cấy mạ ---- */
        if (p.st === 'water') {
          const svg = K.svg(box, sky + base('#6cc4ee') + `<path d="M200 300 q20 -8 40 0 M600 460 q20 -8 40 0" stroke="#bfe9ff" stroke-width="4" fill="none"/>`
            + SPOTS.map(([x, y], k) => `<g class="vr-spot hit" data-k="${k}"><ellipse cx="${x}" cy="${y}" rx="42" ry="16" fill="#ffffff55" stroke="#fff" stroke-width="3" stroke-dasharray="8 6"/><rect x="${x - 60}" y="${y - 110}" width="120" height="140" fill="transparent"/></g>`).join('')
            + `<g transform="translate(930 560) scale(1.4)">${seedlingBundle()}</g>`);
          box.prepend(back);
          V.khoai(L('Con chạm vào từng chấm trắng để cấy mạ nhé.', 'Tap each white circle to plant a rice seedling.'));
          const arm = idleHint(K, box, L('Chạm vào vòng tròn trắng trong ruộng nha.', 'Tap a white circle in the field.'));
          let n = 0;
          K.$$('.vr-spot', svg).forEach(g => K.tap(g, () => {
            if (g.dataset.on) return; g.dataset.on = 1; arm(); n++;
            const [x, y] = SPOTS[+g.dataset.k];
            g.innerHTML = `<g transform="translate(${x} ${y})"><g class="vr-perk">${riceClump(0)}</g></g><ellipse cx="${x}" cy="${y}" rx="30" ry="8" fill="#bfe9ff" opacity=".7"/>`;
            K.sfx.tick(n); K.say(V.num(n));
            if (n === SPOTS.length) {
              p.st = 'grow'; p.stage = 0; p.water = 1; p.weeds = 0; p.birds = 0; p.careDay = V.today(); p.first = true;
              V.log('rice-plant', 'cấy tám cây mạ', 'planted eight rice seedlings');
              K.later(() => done(L('Con cấy từng cây cẩn thận quá! Rễ mạ sẽ bám vào đất. Ngày mai con quay lại, mạ sẽ lớn thêm đó.', 'You planted each one so carefully! The roots will hold the soil. Come back tomorrow and the seedlings will be bigger.')), 700);
              K.later(() => box.isConnected && plot(i), 6000);
            }
          }));
          return;
        }

        /* ---- 4. chăm / 5. gặt ---- */
        if (p.st === 'grow' && p.stage < 4) {
          const thirsty = !p.water;
          let s = sky + base(thirsty ? '#b98d5a' : '#6cc4ee');
          if (thirsty) s += `<path d="M260 320 l30 20 l-10 30 M520 300 l-20 40 l30 20 M700 460 l30 -20 l20 30 M360 480 l-30 20" stroke="#8a6a3e" stroke-width="4" fill="none"/>`;
          else s += `<path d="M200 300 q20 -8 40 0 M600 460 q20 -8 40 0" stroke="#bfe9ff" stroke-width="4" fill="none"/>`;
          s += gate(thirsty);
          s += `<g id="vrPlants">${SPOTS.map(([x, y]) => `<g transform="translate(${x} ${y})"><g class="vr-plant">${riceClump(p.stage, thirsty)}</g></g>`).join('')}</g>`;
          const WP = [[320, 300], [500, 440], [680, 300], [860, 520], [180, 520]];
          for (let k = 0; k < p.weeds; k++) s += `<g class="vr-weed hit" data-k="${k}" transform="translate(${WP[k][0]} ${WP[k][1]})"><g>${weed()}</g><rect x="-40" y="-60" width="80" height="80" fill="transparent"/></g>`;
          const BP = [[410, 230], [590, 390]];
          for (let k = 0; k < p.birds; k++) s += `<g class="vr-bird hit" data-k="${k}" transform="translate(${BP[k][0]} ${BP[k][1]}) scale(1.5)"><g>${sparrow()}</g><rect x="-30" y="-40" width="60" height="50" fill="transparent"/></g>`;
          if (z.scarecrow) s += `<g transform="translate(900 360) scale(.9)">${scarecrow()}</g>`;
          else if (p.birds) s += `<g id="vrScare" class="hit" transform="translate(930 300)"><circle r="44" fill="#fff" stroke="#e85d5d" stroke-width="4"/><g transform="scale(.42) translate(0 60)">${scarecrow()}</g></g>`;
          // điều bất ngờ: ếch trong ruộng nước, chuồn chuồn bay qua
          if (!thirsty) s += `<g id="vrFrog" class="hit" transform="translate(${PX + 60} ${PY + PH - 30})"><g class="vr-hop">${frog()}</g></g>`;
          if (p.stage >= 2) s += `<g id="vrFly" class="hit" transform="translate(760 200) scale(1.7)"><g class="vr-hover">${dragonfly()}</g></g>`;
          const svg = K.svg(box, s);
          box.prepend(back);
          const stageName = [L('mạ non', 'young seedlings'), L('lúa đang đẻ nhánh', 'rice growing new shoots'), L('lúa con gái xanh mướt', 'tall green rice'), L('lúa đang trổ bông', 'flowering rice')][p.stage];
          const check = () => {
            if (p.careDay === V.today() || !careDone(p)) return;
            p.careDay = V.today(); V.save();
            K.$$('.vr-plant', svg).forEach(g => { g.classList.remove('vr-perk'); void g.getBoundingClientRect(); g.classList.add('vr-perk'); });
            K.sfx.good();
            V.khoai(L(`Lúa được chăm xong rồi, lúa vui lắm! Con giữ nước và nhổ cỏ như vậy thì ngày mai lúa lớn tiếp.`, `The rice is all cared for — it’s happy! When you keep the water in and pull the weeds, the rice grows again tomorrow.`));
          };
          if (p.careDay === V.today()) V.khoai(L(`Đây là ${stageName}. Hôm nay con chăm xong rồi. Mai mình xem lúa lớn nha!`, `This is ${stageName}. You already took care of it today. Let’s see it grow tomorrow!`));
          else {
            const jobs = [thirsty && L('thêm nước', 'add water'), p.weeds && L('nhổ cỏ dại', 'pull the weeds'), p.birds && L('đuổi chim sẻ', 'shoo the sparrows')].filter(Boolean);
            V.khoai(L(`Đây là ${stageName}. Hôm nay lúa cần con ${jobs.join(', ')}.`, `This is ${stageName}. Today the rice needs you to ${jobs.join(', ')}.`));
            idleHint(K, box, thirsty ? L('Chạm vào cửa cống để cho nước vào nha.', 'Tap the gate to let the water in.') : L('Chạm vào cỏ dại màu xanh đậm để nhổ nha.', 'Tap the dark green weeds to pull them.'));
          }
          K.tap(K.$('#vrGate', svg), () => {
            if (p.water) { V.khoai(L('Ruộng đủ nước rồi.', 'The field has enough water.')); return; }
            p.water = 1; K.sfx.splash(); V.log('water', 'cho lúa uống nước', 'watered the rice');
            V.khoai(L('Nước chảy vào rồi! Rễ lúa uống nước để lớn.', 'Here comes the water! Rice roots drink it to grow.'));
            K.later(() => { if (box.isConnected) { plot(i); check(); } }, 1600);
          });
          K.$$('.vr-weed', svg).forEach(g => K.tap(g, () => {
            if (g.dataset.gone) return; g.dataset.gone = 1; p.weeds = Math.max(0, p.weeds - 1); K.sfx.pop();
            g.firstElementChild.classList.add('vr-pull'); K.later(() => g.remove(), 600);
            if (!p.weeds) { V.log('weed', 'nhổ cỏ dại trong ruộng', 'pulled weeds from the field'); K.say(L('Hết cỏ rồi! Cỏ dại giành nước của lúa đó.', 'No more weeds! Weeds steal the rice’s water.')); }
            V.save(); check();
          }));
          K.$$('.vr-bird', svg).forEach(g => K.tap(g, () => {
            if (g.dataset.gone) return; g.dataset.gone = 1; p.birds = Math.max(0, p.birds - 1); K.sfx.whoosh();
            g.firstElementChild.classList.add('vr-flyaway'); K.later(() => g.remove(), 900);
            if (!p.birds) K.say(L('Chim bay đi rồi! Chim sẻ thích ăn hạt lúa non.', 'The birds flew away! Sparrows love to eat young rice grains.'));
            V.save(); check();
          }));
          const sc = K.$('#vrScare', svg);
          if (sc) K.tap(sc, () => {
            z.scarecrow = true; z.plots.forEach(q => { q.birds = 0; }); V.save(); K.sfx.good();
            V.khoai(L('Con dựng bù nhìn rồi! Chim sẻ tưởng là người nên sợ, không dám ăn lúa nữa.', 'You made a scarecrow! The sparrows think it’s a person, so they stay away.'));
            K.later(() => { if (box.isConnected) { plot(i); check(); } }, 2200);
          });
          const fr = K.$('#vrFrog', svg);
          if (fr) K.tap(fr, () => { K.wiggle(fr); K.sfx.boing(); K.say(L('Ộp ộp! Ếch sống trong ruộng lúa và ăn sâu bọ, giúp lúa khoẻ.', 'Ribbit! Frogs live in rice fields and eat bugs, which helps the rice.')); if (!z.frogSeen) { z.frogSeen = true; V.save(); } });
          const fl = K.$('#vrFly', svg);
          if (fl) K.tap(fl, () => { K.wiggle(fl); K.say(L('Chuồn chuồn bay thấp là sắp mưa đó. Chuồn chuồn cũng ăn muỗi nữa.', 'When dragonflies fly low, rain may be coming. Dragonflies eat mosquitoes too.')); });
          return;
        }

        if (p.st === 'grow' && p.stage === 4) {
          const svg = K.svg(box, sky + base('#b9a060') + SPOTS.map(([x, y], k) => `<g class="vr-clump" data-k="${k}" transform="translate(${x} ${y})"><g>${riceClump(4)}</g></g>`).join('')
            + `<g id="vrSickle" transform="translate(900 540)" pointer-events="none"><g><path d="M0 0 L0 40" stroke="#8a5a2e" stroke-width="10" stroke-linecap="round"/><path d="M0 0 Q-10 -50 30 -60 Q10 -40 6 0 Z" fill="#c4ccd8" stroke="#7d8796" stroke-width="3"/></g></g>`);
          box.prepend(back);
          V.khoai(L('Lúa chín vàng rồi! Con kéo cái liềm qua từng khóm lúa để gặt nhé.', 'The rice is golden! Drag the sickle across each clump to harvest.'));
          idleHint(K, box, L('Con đặt ngón tay lên ruộng rồi quét qua các khóm lúa nha.', 'Put your finger on the field and sweep across the rice.'));
          const sk = K.$('#vrSickle', svg), clumps = K.$$('.vr-clump', svg);
          let down = false, cut = 0;
          svg.style.touchAction = 'none';
          svg.addEventListener('pointerdown', e => { down = true; move(e); });
          svg.addEventListener('pointerup', () => { down = false; });
          svg.addEventListener('pointerleave', () => { down = false; });
          svg.addEventListener('pointermove', move);
          function move(e) {
            const q = K.pt(svg, e);
            sk.setAttribute('transform', `translate(${q.x} ${q.y})`);
            if (!down) return;
            clumps.forEach(c => {
              if (c.dataset.cut) return;
              const [x, y] = SPOTS[+c.dataset.k];
              if (Math.abs(q.x - x) < 60 && q.y > y - 120 && q.y < y + 20) {
                c.dataset.cut = 1; cut++; K.sfx.whoosh(); c.firstElementChild.classList.add('vr-fall');
                if (cut === SPOTS.length) fin();
              }
            });
          }
          function fin() {
            const n = 4;
            p.st = 'dirt'; p.stage = 0; p.water = 0; p.weeds = 0; p.birds = 0; p.careDay = null;
            V.gain('thoc', n); V.log('harvest', 'gặt lúa chín vàng', 'harvested golden rice');
            K.later(() => done(L(`Con gặt được ${V.num(n)} bó thóc! Mỗi hạt thóc là một hạt giống đó. Mình mang thóc ra sân đập nha.`, `You harvested ${V.num(n)} bundles of rice! Every rice grain is a seed. Let’s take it to the yard.`)), 600);
            K.later(() => box.isConnected && overview(), 7000);
          }
        }
      }
    },
  });

  /* ================= SÂN ================= */
  V.zone({
    id: 'san', title: L('Sân phơi', 'Yard'), emoji: '🧺', hub: { x: 610, y: 300, w: 170, h: 110 },
    init: () => ({ threshed: 0, dried: 0 }),
    hubArt: z => `<ellipse cx="680" cy="375" rx="58" ry="22" fill="#e9cf8a" stroke="#c9a54a" stroke-width="3"/>${z.threshed + z.dried ? `<ellipse cx="680" cy="370" rx="30" ry="10" fill="#f2c53a"/>` : ''}<g transform="translate(752 392)"><path d="M-16 0 L-12 -30 L12 -30 L16 0 Z" fill="#9a6a3e"/><path d="M0 -30 L0 -70" stroke="#8a5a2e" stroke-width="7" stroke-linecap="round"/></g>`,
    needs(z) {
      if (z.dried) return { vi: 'Thóc khô rồi, mình giã thành gạo nha!', en: 'The rice is dry. Let’s pound it into rice grains!' };
      if (z.threshed) return { vi: 'Ở sân có thóc cần phơi nắng đó.', en: 'There is rice in the yard to dry in the sun.' };
      if (V.inv.count('thoc')) return { vi: 'Có thóc rồi, mình ra sân đập lúa nha!', en: 'We have rice bundles. Let’s thresh them in the yard!' };
      return null;
    },
    open(box, K) {
      const z = V.zs('san');
      const rain = V.weather() === 'rain' && V.st.rainbowDay !== V.today();
      render(true);
      function render(first, force) {
        box.innerHTML = '';
        const thoc = V.inv.count('thoc');
        const mode = force || (z.dried ? 'pound' : z.threshed ? 'dry' : thoc ? 'thresh' : 'none');
        let s = ART.sky(V.isNight() ? 'night' : rain ? 'storm' : 'day') + (rain || V.isNight() ? '' : ART.sun(880, 80, 40)) + ART.ground(230, '#e3cf9a', '#d6bf86');
        // trạm 1: đá đập lúa
        s += `<g opacity="${mode === 'thresh' ? 1 : 0.55}"><rect x="120" y="380" width="130" height="70" rx="12" fill="#9aa3b0" stroke="#7d8796" stroke-width="4"/><text x="185" y="520" text-anchor="middle" font-size="24" font-weight="900" fill="#3a2d5f">${L('1. Đập lúa', '1. Thresh')}</text></g>`;
        for (let k = 0; k < Math.min(thoc, 6); k++) s += `<g class="vr-bundle hit" data-k="${k}" transform="translate(${60 + (k % 3) * 34} ${330 + Math.floor(k / 3) * 70}) scale(.9)"><g>${bundle()}</g></g>`;
        // trạm 2: nong phơi
        s += `<g opacity="${mode === 'dry' ? 1 : 0.55}">${rain ? '<path d="M330 260 L670 260 L640 230 L360 230 Z" fill="#b8543a"/><path d="M350 260 V420 M650 260 V420" stroke="#8a5a2e" stroke-width="8"/>' : ''}<ellipse cx="500" cy="420" rx="150" ry="56" fill="#e9cf8a" stroke="#c9a54a" stroke-width="5"/><text x="500" y="520" text-anchor="middle" font-size="24" font-weight="900" fill="#3a2d5f">${L('2. Phơi thóc', '2. Dry')}</text></g>`;
        // trạm 3: cối giã
        s += `<g opacity="${mode === 'pound' ? 1 : 0.55}"><path d="M770 450 L780 380 L880 380 L890 450 Z" fill="#9a6a3e" stroke="#6b4426" stroke-width="4"/><ellipse cx="830" cy="380" rx="50" ry="12" fill="#6b4426"/>${z.dried ? '<ellipse cx="830" cy="380" rx="38" ry="8" fill="#f2c53a"/>' : ''}<g id="vrPestle" class="hit" transform="translate(830 250)"><g><rect x="-9" y="0" width="18" height="130" rx="8" fill="#b77a45"/><rect x="-60" y="-10" width="120" height="120" fill="transparent"/></g></g><text x="830" y="520" text-anchor="middle" font-size="24" font-weight="900" fill="#3a2d5f">${L('3. Giã gạo', '3. Pound')}</text></g>`;
        if (mode === 'dry') {
          s += `<ellipse id="vrPile" cx="500" cy="412" rx="40" ry="14" fill="#f2c53a"/>`;
          for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) s += `<ellipse class="vr-spread" data-k="${r * 6 + c}" cx="${400 + c * 40}" cy="${398 + r * 16}" rx="16" ry="6" fill="#f2c53a" opacity="0"/>`;
          s += `<g id="vrRake" transform="translate(640 330)"><g><path d="M0 0 L60 -90" stroke="#8a5a2e" stroke-width="8" stroke-linecap="round"/><path d="M-30 4 H30" stroke="#6b4426" stroke-width="8" stroke-linecap="round"/><path d="M-26 4 v14 M-13 4 v14 M0 4 v14 M13 4 v14 M26 4 v14" stroke="#6b4426" stroke-width="4"/></g></g>`;
        }
        const PONY = { thresh: 330, dry: 690, pound: 940, none: 500 }[mode];
        s += V.ponyArt(PONY, 470, 0.62, { arms: mode === 'none' ? 'down' : 'hold' });
        const svg = K.svg(box, s);

        if (mode === 'none') { V.khoai(L('Hết thóc rồi. Khi lúa của con chín, mình gặt rồi mang ra đây nha.', 'No rice left. When your rice is ripe, we’ll harvest it and bring it here.')); return; }
        if (mode === 'thresh') {
          if (first) V.khoai(L(V.st.visits <= 1 && thoc === 6 ? 'Ông cho mình bao thóc này. Con chạm vào bó lúa để đập cho hạt thóc rơi ra nhé.' : 'Con chạm vào bó lúa để đập cho hạt thóc rơi ra nhé.', V.st.visits <= 1 && thoc === 6 ? 'Grandpa gave us these rice bundles. Tap a bundle to thresh the grains off.' : 'Tap a bundle to thresh the grains off.'));
          idleHint(K, box, L('Chạm vào bó lúa vàng bên trái nha.', 'Tap a golden bundle on the left.'));
          let active = null, hits = 0;
          K.$$('.vr-bundle', svg).forEach(g => K.tap(g, () => {
            if (!active) { active = g; g.setAttribute('transform', 'translate(185 390) scale(1.1)'); K.sfx.tap(); return; }
            if (active !== g) return;
            hits++; K.sfx.thump(); const inner = g.firstElementChild; inner.classList.remove('vr-whack'); void inner.getBoundingClientRect(); inner.classList.add('vr-whack');
            for (let k = 0; k < 6; k++) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse'); e.setAttribute('cx', 160 + Math.random() * 50); e.setAttribute('cy', 380); e.setAttribute('rx', 4); e.setAttribute('ry', 6); e.setAttribute('fill', '#f2c53a'); e.setAttribute('class', 'vr-grain'); svg.appendChild(e); setTimeout(() => e.remove(), 900); }
            if (hits >= 3) {
              V.inv.take('thoc'); z.threshed++; V.save(); hits = 0; active = null; g.remove();
              K.say(L('Hạt thóc rơi ra rồi!', 'The grains fell off!'));
              if (V.inv.count('thoc') && !K.$('.vr-bundle', svg)) K.later(() => box.isConnected && render(false, 'thresh'), 500);
              if (!V.inv.count('thoc')) { V.log('harvest', 'đập lúa lấy hạt thóc', 'threshed the rice'); K.later(() => { if (box.isConnected) { render(); V.khoai(L('Đập xong rồi! Giờ mình phơi thóc cho khô nha.', 'All threshed! Now let’s dry the grains.')); } }, 1200); }
            }
          }));
          return;
        }
        if (mode === 'dry') {
          V.khoai(rain ? L('Trời mưa nên mình phơi dưới mái hiên. Con kéo cái cào để rải thóc ra nhé.', 'It’s raining, so we dry it under the roof. Drag the rake to spread the grains.')
            : L('Con kéo cái cào để rải thóc ra cho nắng làm khô nhé.', 'Drag the rake to spread the grains so the sun can dry them.'));
          const arm = idleHint(K, box, L('Chạm vào cái cào rồi kéo qua cái nong nha.', 'Touch the rake and drag it across the mat.'));
          const spots = K.$$('.vr-spread', svg), left = new Set(spots.map(e => +e.dataset.k));
          let finished = false;
          K.drag(K.$('#vrRake', svg), svg, {
            onMove(x, y) {
              arm();
              spots.forEach(e => {
                const k = +e.dataset.k; if (!left.has(k)) return;
                if (Math.abs(+e.getAttribute('cx') - x) < 50 && Math.abs(+e.getAttribute('cy') - (y + 10)) < 44) { e.setAttribute('opacity', '1'); left.delete(k); }
              });
              const pile = K.$('#vrPile', svg); if (pile) pile.setAttribute('rx', 10 + 30 * left.size / spots.length);
              if (!finished && left.size <= 3) {
                finished = true; spots.forEach(e => e.setAttribute('opacity', '1'));
                z.dried += z.threshed; z.threshed = 0; V.save(); K.sfx.good();
                V.khoai(rain ? L('Thóc khô rồi! Gió thổi dưới mái hiên làm thóc khô dần.', 'The rice is dry! The breeze under the roof dried it.') : L('Nắng làm thóc khô rồi! Thóc khô mới giã thành gạo được.', 'The sun dried the rice! Dry rice can be pounded into grains.'));
                K.later(() => box.isConnected && render(), 2800);
              }
            },
          });
          return;
        }
        if (mode === 'pound') {
          V.khoai(L('Con chạm vào cái chày để giã thóc nhé.', 'Tap the pestle to pound the rice.'));
          idleHint(K, box, L('Chạm vào cây chày gỗ bên phải nha.', 'Tap the wooden pestle on the right.'));
          let n = 0;
          K.tap(K.$('#vrPestle', svg), () => {
            n++; K.sfx.thump(); const inner = K.$('#vrPestle', svg).firstElementChild; inner.classList.remove('vr-pound'); void inner.getBoundingClientRect(); inner.classList.add('vr-pound');
            for (let k = 0; k < 4; k++) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse'); e.setAttribute('cx', 800 + Math.random() * 60); e.setAttribute('cy', 372); e.setAttribute('rx', 5); e.setAttribute('ry', 3); e.setAttribute('fill', '#c9a24a'); e.setAttribute('class', 'vr-husk'); svg.appendChild(e); setTimeout(() => e.remove(), 900); }
            if (n === 3) K.say(L('Vỏ trấu bay ra kìa!', 'Look, the husks fly off!'));
            if (n >= 6) {
              const g = z.dried; z.dried = 0; V.save();
              V.gain('gao', g); V.log('harvest', 'giã thóc thành gạo', 'pounded rice into grains');
              V.khoai(L(`Vỏ trấu rời ra, còn lại hạt gạo trắng! Con được ${V.itemName('gao', g)}. Mình vào bếp nấu cơm nha!`, `The husks came off, and white rice is left! You got ${V.itemName('gao', g)}. Let’s cook in the kitchen!`));
              K.later(() => box.isConnected && render(), 3200);
            }
          });
        }
      }
    },
  });

  /* ================= BẾP ================= */
  const FAMILY = [
    { id: 'ong', vi: 'ông', en: 'Grandpa', art: (x, y) => ART.person({ x, y, s: 0.8, hair: 'bald', hc: '#eee', beard: 'long', bc: '#f4f4f4', style: 'robe', top: '#8a6a4a', mood: 'happy' }), thank: n => L(`Ông cảm ơn ${n}. Cơm cháu nấu thơm quá!`, `Thank you, ${n}. Your rice smells wonderful!`) },
    { id: 'ba', vi: 'bà', en: 'Grandma', art: (x, y) => ART.person({ x, y, s: 0.8, hair: 'bun', hc: '#d8d8d8', style: 'aodai', top: '#9a7bff', bottom: '#fff', mood: 'happy' }), thank: n => L(`Bà cảm ơn ${n}. Cháu bà chăm chỉ quá!`, `Thank you, ${n}. You worked so hard!`) },
    { id: 'bo', vi: 'ba', en: 'Dad', art: (x, y) => ART.person({ x, y, s: 0.85, hair: 'short', style: 'shirt', top: '#4fa3ff', mood: 'happy' }), thank: n => L(`Ba cảm ơn ${n}. Con tự trồng lúa, tự nấu cơm luôn!`, `Thank you, ${n}. You grew the rice and cooked it yourself!`) },
    { id: 'me', vi: 'mẹ', en: 'Mum', art: (x, y) => ART.person({ x, y, s: 0.85, hair: 'long', style: 'aodai', top: '#ff7a6b', bottom: '#fff', mood: 'happy' }), thank: n => L(`Mẹ cảm ơn ${n}. Mẹ thương con!`, `Thank you, ${n}. I love you!`) },
    { id: 'minh', vi: 'em Minh', en: 'little Minh', art: (x, y) => ART.person({ x, y, s: 0.55, hair: 'short', style: 'shirt', top: '#3fcf9e', mood: 'happy' }), thank: n => L(`Em cảm ơn chị ${n}! Cơm ngon!`, `Thank you, ${n}! Yummy rice!`) },
    { id: 'khoai', vi: 'anh Khoai', en: 'Khoai', art: (x, y) => V.khoaiArt(x, y, 0.75, 'happy', 'down'), thank: n => L(`Anh cảm ơn ${n}. Hạt gạo là mồ hôi của nhà nông đó, mình ăn hết không bỏ phí nha.`, `Thank you, ${n}. Every grain is farmers’ hard work, so we eat it all and waste nothing.`) },
  ];
  const SEATS = [[200, 330], [340, 320], [660, 320], [800, 330], [250, 575], [770, 585]];
  const BOWLS = [[250, 400], [370, 385], [630, 385], [750, 400], [330, 480], [680, 480]];

  V.zone({
    id: 'bep', title: L('Bếp', 'Kitchen'), emoji: '🍚', hub: { x: 410, y: 220, w: 180, h: 150, labelY: 160 },
    init: () => ({ cookDay: null, serveDay: null }),
    hubArt: z => `<rect x="540" y="232" width="16" height="30" fill="#a0543a"/>${z.cookDay === V.today() ? `<circle class="vr-smoke" cx="548" cy="222" r="9" fill="#fff" opacity=".8"/><circle class="vr-smoke s2" cx="552" cy="214" r="11" fill="#fff" opacity=".7"/><circle class="vr-smoke s3" cx="546" cy="206" r="13" fill="#fff" opacity=".6"/>` : ''}`,
    needs(z) {
      if (V.inv.count('com') && z.serveDay !== V.today()) return { vi: 'Cơm chín rồi, mình dọn mâm mời cả nhà nha!', en: 'The rice is ready. Let’s serve dinner to the family!' };
      if (V.inv.count('gao') && z.cookDay !== V.today()) return { vi: 'Có gạo rồi, mình vào bếp nấu cơm nha!', en: 'We have rice. Let’s cook it in the kitchen!' };
      return null;
    },
    open(box, K) {
      const z = V.zs('bep');
      menu();
      function room() {
        return `<rect width="1000" height="600" fill="#f6e2c0"/><rect y="0" width="1000" height="70" fill="#e8cfa4"/><rect y="440" width="1000" height="160" fill="#c9a06a"/><path d="M0 440 H1000" stroke="#a87e4a" stroke-width="6"/>
          <rect x="60" y="110" width="150" height="110" rx="8" fill="#bfe6ff" stroke="#8a5a34" stroke-width="8"/><path d="M135 110 V220 M60 165 H210" stroke="#8a5a34" stroke-width="6"/>`;
      }
      function menu() {
        box.innerHTML = '';
        const svg = K.svg(box, room() + `<g id="vrCook" class="hit"><rect x="230" y="230" width="230" height="200" rx="28" fill="#fff" stroke="#3fcf9e" stroke-width="6"/><text x="345" y="330" text-anchor="middle" font-size="76">🍚</text><text x="345" y="400" text-anchor="middle" font-size="30" font-weight="900" fill="#3a2d5f">${L('Nấu cơm', 'Cook rice')}</text></g>
          <g id="vrServe" class="hit" opacity="${V.inv.count('com') ? 1 : 0.45}"><rect x="540" y="230" width="230" height="200" rx="28" fill="#fff" stroke="#ff8fc0" stroke-width="6"/><text x="655" y="330" text-anchor="middle" font-size="76">🥢</text><text x="655" y="400" text-anchor="middle" font-size="30" font-weight="900" fill="#3a2d5f">${L('Dọn mâm', 'Serve dinner')}</text></g>`);
        K.tap(K.$('#vrCook', svg), () => { K.sfx.tap(); cook(); });
        K.tap(K.$('#vrServe', svg), () => {
          if (!V.inv.count('com')) { V.khoai(L('Mình chưa có cơm. Nấu cơm trước nha!', 'We don’t have cooked rice yet. Let’s cook first!')); return; }
          K.sfx.tap(); serve();
        });
        V.khoai(V.inv.count('com') ? L('Con muốn nấu thêm cơm hay dọn mâm?', 'Cook more rice, or serve dinner?') : L('Mình nấu cơm nha!', 'Let’s cook rice!'));
      }

      function cook() {
        box.innerHTML = '';
        const back = K.el('button', 'chip vr-back', `◀ ${L('Bếp', 'Kitchen')}`);
        K.tap(back, () => { K.sfx.tap(); menu(); });
        if (!V.inv.count('gao')) {
          K.svg(box, room() + `<g transform="translate(500 440)"><path d="M-60 0 L-50 -110 Q0 -130 50 -110 L60 0 Z" fill="#e8d3a0" stroke="#b8a070" stroke-width="4"/><text y="-50" text-anchor="middle" font-size="28" font-weight="900" fill="#8a6a3e">${L('trống', 'empty')}</text></g>`);
          box.prepend(back);
          const goSan = K.el('button', 'chip vr-go', `🧺 ${L('Ra sân giã gạo', 'Go to the yard')}`);
          K.tap(goSan, () => V.go('san')); box.appendChild(goSan);
          V.khoai(L('Bao gạo hết rồi. Mình cần giã thóc thành gạo ở sân trước nha.', 'The rice bag is empty. We need to pound rice in the yard first.'));
          return;
        }
        const svg = K.svg(box, room()
          + `<g id="vrBag" class="hit" transform="translate(150 440)"><g class="pulse-g"><path d="M-60 0 L-50 -120 Q0 -140 50 -120 L60 0 Z" fill="#fff4dc" stroke="#c9a54a" stroke-width="4"/><text y="-50" text-anchor="middle" font-size="34" font-weight="900" fill="#c9a54a">${L('GẠO', 'RICE')}</text></g></g>`
          + `<g id="vrBasin" transform="translate(420 440)"><ellipse cx="0" cy="-20" rx="100" ry="34" fill="#9aa3b0"/><ellipse id="vrBasinW" cx="0" cy="-30" rx="86" ry="24" fill="#cfe6ff"/><ellipse id="vrCloud" cx="0" cy="-30" rx="86" ry="24" fill="#fff" opacity="0"/><g id="vrGrains" opacity="0">${Array.from({ length: 14 }, (_, k) => `<ellipse cx="${-50 + (k % 7) * 16}" cy="${-36 + Math.floor(k / 7) * 12}" rx="5" ry="3" fill="#fffdf4" stroke="#e6dcc0"/>`).join('')}</g></g>`
          + `<g id="vrJug" class="hit" transform="translate(600 440)" opacity=".4"><path d="M-30 0 L-36 -80 Q0 -96 36 -80 L30 0 Z" fill="#6cc4ee" stroke="#3a8fc0" stroke-width="4"/><path d="M36 -70 q24 10 10 40" stroke="#3a8fc0" stroke-width="6" fill="none"/></g>`
          + `<g transform="translate(820 470)"><rect x="-110" y="-10" width="220" height="60" rx="10" fill="#a0543a"/><g id="vrFire" class="hit"><rect x="-110" y="-20" width="220" height="80" fill="transparent"/><path d="M-50 -6 L50 -18 M-50 -18 L50 -6" stroke="#6b4426" stroke-width="10" stroke-linecap="round"/><g id="vrFlames"></g></g>
             <g id="vrPot" transform="translate(0 -40)" pointer-events="none"><path d="M-80 0 Q-80 -90 0 -90 Q80 -90 80 0 Z" fill="#3a3346"/><ellipse id="vrPotW" cx="0" cy="-88" rx="0" ry="11" fill="#6cc4ee"/><g id="vrLid" transform="translate(0 -90)"><g><ellipse cx="0" cy="0" rx="82" ry="14" fill="#59616e"/><circle cy="-12" r="10" fill="#59616e"/></g></g><g id="vrSteam"></g></g></g>`);
        box.prepend(back);
        let step = 'scoop';
        V.khoai(L('Đầu tiên, con chạm vào bao gạo để đong gạo nhé.', 'First, tap the rice bag to scoop some rice.'));
        idleHint(K, box, L('Chạm vào bao gạo trắng bên trái nha.', 'Tap the white rice bag on the left.'));
        K.tap(K.$('#vrBag', svg), () => {
          if (step !== 'scoop') return;
          V.inv.take('gao'); step = 'wash'; K.sfx.pop();
          K.$('#vrBag', svg).firstElementChild.classList.remove('pulse-g');
          K.$('#vrGrains', svg).setAttribute('opacity', 1); K.$('#vrCloud', svg).setAttribute('opacity', .9);
          V.khoai(L('Gạo vào rổ rồi. Con lấy tay khuấy vòng vòng để vo gạo cho sạch nhé.', 'The rice is in the bowl. Stir it round and round to wash it clean.'));
        });
        // vo gạo: khuấy vòng tròn
        let ang = null, total = 0;
        const basinC = { x: 420, y: 410 };
        svg.addEventListener('pointermove', e => {
          if (step !== 'wash' || !(e.buttons || e.pointerType === 'touch')) return;
          const q = K.pt(svg, e);
          if (Math.hypot(q.x - basinC.x, (q.y - basinC.y) * 2.5) > 160) { ang = null; return; }
          const a = Math.atan2(q.y - basinC.y, q.x - basinC.x);
          if (ang != null) { let d = a - ang; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; total += Math.abs(d); }
          ang = a;
          const prog = Math.min(1, total / (Math.PI * 6));
          K.$('#vrCloud', svg).setAttribute('opacity', (0.9 * (1 - prog)).toFixed(2));
          if (prog >= 1) {
            step = 'askwater'; K.sfx.splash();
            V.khoai(L('Nước trong rồi! Vo gạo để rửa sạch bụi.', 'The water is clear! Washing rice cleans off the dust.'));
            K.later(() => {
              K.$('#vrGrains', svg).setAttribute('opacity', 0);
              V.ask({ q: L('Con đoán xem: nấu cơm cần cho thêm gì vào nồi?', 'Guess: what do we add to the pot to cook rice?'), options: [{ emoji: '💧', label: L('Nước', 'Water') }, { emoji: '🧂', label: L('Muối', 'Salt') }, { emoji: '🍬', label: L('Kẹo', 'Candy') }], answer: 0, explain: L('Đúng rồi! Hạt gạo uống nước, hơi nóng làm gạo mềm ra thành cơm. Con chạm vào bình nước nhé.', 'Yes! The rice drinks the water, and the heat makes it soft. Tap the water jug.') })
                .then(() => { step = 'water'; const j = K.$('#vrJug', svg); j.setAttribute('opacity', 1); j.firstElementChild && j.classList.add('hit'); });
            }, 2400);
          }
        });
        K.tap(K.$('#vrJug', svg), () => {
          if (step !== 'water') return;
          step = 'fire'; K.sfx.splash();
          K.$('#vrLid', svg).setAttribute('transform', 'translate(0 -150)'); { const w = K.$('#vrPotW', svg); let r = 0; const up = () => { if (!w.isConnected) return; r = Math.min(72, r + 4); w.setAttribute('rx', r); if (r < 72) requestAnimationFrame(up); }; requestAnimationFrame(up); } K.later(() => box.isConnected && K.$('#vrLid', svg).setAttribute('transform', 'translate(0 -90)'), 900);
          V.khoai(L('Gạo và nước vào nồi rồi. Con chạm vào củi để nhóm lửa nhé.', 'Rice and water are in the pot. Tap the firewood to light the fire.'));
        });
        let fire = 0;
        K.tap(K.$('#vrFire', svg), () => {
          if (step !== 'fire') return;
          fire++; K.sfx.whoosh();
          const sz = 0.5 + fire * 0.25;
          K.$('#vrFlames', svg).innerHTML = `<g transform="translate(0 -14) scale(${sz})"><g class="vr-flick"><path d="M-30 0 Q-34 -40 -10 -60 Q-8 -30 0 -36 Q4 -66 24 -74 Q20 -40 30 0 Z" fill="#ff8a3d"/><path d="M-14 0 Q-16 -24 0 -36 Q4 -18 14 0 Z" fill="#ffd24a"/></g></g>`;
          if (fire >= 3) {
            step = 'cooking';
            V.khoai(L('Lửa cháy rồi! Hơi nóng làm nước sôi lục bục. Mình chờ một chút nha.', 'The fire is lit! The heat makes the water bubble. Let’s wait a moment.'));
            K.$('#vrSteam', svg).innerHTML = `<circle class="vr-steam" cx="-20" cy="-110" r="10" fill="#fff"/><circle class="vr-steam s2" cx="10" cy="-110" r="12" fill="#fff"/><circle class="vr-steam s3" cx="30" cy="-110" r="9" fill="#fff"/>`;
            K.$('#vrLid', svg).firstElementChild.classList.add('vr-jiggle');
            let b = 0; const bub = K.every(() => K.sfx.pop(), 450);
            K.later(() => {
              clearInterval(bub);
              if (!box.isConnected) return;
              K.$('#vrLid', svg).setAttribute('transform', 'translate(120 -140)');
              K.$('#vrPotW', svg).setAttribute('fill', '#fffdf4'); K.$('#vrPot', svg).insertAdjacentHTML('beforeend', '<ellipse cx="0" cy="-92" rx="60" ry="14" fill="#fffdf4"/><circle cx="-20" cy="-94" r="5" fill="#f4f0e6"/><circle cx="18" cy="-92" r="5" fill="#f4f0e6"/>');
              step = 'done'; z.cookDay = V.today(); V.save();
              V.gain('com', 6); V.log('cook', 'tự nấu cơm', 'cooked rice');
              V.khoai(L('Cơm chín rồi, thơm quá! Con nấu được sáu chén cơm. Mình dọn mâm mời cả nhà nha!', 'The rice is cooked and smells so good! You made six bowls. Let’s serve the family!'));
              const sv = K.el('button', 'chip vr-go', `🥢 ${L('Dọn mâm', 'Serve dinner')}`);
              K.tap(sv, () => { K.sfx.tap(); serve(); }); box.appendChild(sv);
            }, 5200);
          }
        });
      }

      function serve() {
        box.innerHTML = '';
        const back = K.el('button', 'chip vr-back', `◀ ${L('Bếp', 'Kitchen')}`);
        K.tap(back, () => { K.sfx.tap(); menu(); });
        const name = KP.S.name;
        const egg = V.inv.count('trung') > 0, veg = VEG.find(k => V.inv.count(k) > 0);
        let s = room() + `<ellipse cx="500" cy="450" rx="330" ry="110" fill="#e9c98a" stroke="#c9a54a" stroke-width="6"/><path d="M200 450 H800 M240 410 H760 M240 490 H760" stroke="#d7b57a" stroke-width="3"/>`;
        FAMILY.forEach((f, k) => { const [x, y] = SEATS[k]; s += `<g class="vr-fam hit" data-k="${k}">${f.art(x, y)}<rect x="${x - 60}" y="${y - 190}" width="120" height="200" fill="transparent"/></g>`; });
        s += `<g transform="translate(500 450)"><path d="M-50 0 Q-50 -50 0 -50 Q50 -50 50 0 Z" fill="#3a3346"/><ellipse cy="-46" rx="40" ry="10" fill="#fffdf4"/></g>`;
        s += `<g id="vrBowls"></g>`;
        if (egg) s += `<g id="vrEgg" class="hit" transform="translate(420 540)"><circle r="40" fill="#fff" stroke="#ffc63d" stroke-width="4"/><text y="14" text-anchor="middle" font-size="40">🍳</text></g>`;
        if (veg) s += `<g id="vrVeg" class="hit" transform="translate(580 540)"><circle r="40" fill="#fff" stroke="#3fcf9e" stroke-width="4"/><text y="14" text-anchor="middle" font-size="40">🥬</text></g>`;
        const svg = K.svg(box, s);
        box.prepend(back);
        V.khoai(L('Con chạm vào từng người để mời cơm nhé.', 'Tap each person to give them a bowl of rice.'));
        const hint = idleHint(K, box, L('Chạm vào ông, bà, ba, mẹ, em Minh và anh Khoai nha.', 'Tap Grandpa, Grandma, Dad, Mum, little Minh and Khoai.'));
        const served = new Set();
        K.$$('.vr-fam', svg).forEach(g => K.tap(g, () => {
          const k = +g.dataset.k, f = FAMILY[k];
          if (served.has(k)) { K.wiggle(g); K.say(f.thank(name)); return; }
          if (!V.inv.take('com')) { V.khoai(L('Hết cơm rồi. Mình nấu thêm nha!', 'We’re out of rice. Let’s cook more!')); return; }
          served.add(k); K.sfx.pop(); K.wiggle(g);
          const [bx, by] = BOWLS[k];
          K.$('#vrBowls', svg).insertAdjacentHTML('beforeend', ART.bowl(bx, by + 30, 0.6) + `<path d="M${bx + 20} ${by + 4} l24 -26 M${bx + 26} ${by + 6} l24 -26" stroke="#8a5a34" stroke-width="3"/>`);
          K.say(L(`Mời ${f.vi}`, `For ${f.en}`));
          if (served.size === FAMILY.length) {
            hint.stop();
            const inv = K.el('button', 'chip vr-go big', `🙏 ${L('Mời cả nhà ăn cơm', 'Invite everyone to eat')}`);
            box.appendChild(inv);
            V.khoai(L('Trước khi ăn, con mời cả nhà nhé. Chạm vào nút mời nha.', 'Before eating, we invite everyone. Tap the button.'));
            K.tap(inv, () => {
              inv.remove();
              const lines = [{ k: -1, t: L(`Con mời ông bà, ba mẹ ăn cơm! Em Minh ăn cơm! Anh Khoai ăn cơm!`, `Please enjoy the meal, Grandpa, Grandma, Dad and Mum! Little Minh, let’s eat! Khoai, let’s eat!`) }]
                .concat(FAMILY.map((f, k) => ({ k, t: f.thank(name) })));
              const fams = K.$$('.vr-fam', svg);
              const next = i => {
                if (i >= lines.length || !box.isConnected) {
                  z.serveDay = V.today(); V.save(); K.sfx.win(); K.confetti(50);
                  V.log('cook', 'dọn mâm mời cả nhà ăn cơm', 'served dinner to the family');
                  V.khoai(L(`Cả nhà ăn cơm ngon quá! Từ hạt thóc ngoài ruộng đến chén cơm, ${name} tự làm hết đó.`, `The family loves dinner! From a grain in the field to a bowl of rice — ${name} did it all.`));
                  return;
                }
                if (lines[i].k >= 0) K.wiggle(fams[lines[i].k]);
                K.say(lines[i].t, { onend: () => K.later(() => next(i + 1), 250) });
              };
              next(0);
            });
          }
        }));
        const e = K.$('#vrEgg', svg);
        if (e) K.tap(e, () => { if (e.dataset.on || !V.inv.take('trung')) return; e.dataset.on = 1; K.sfx.good(); e.setAttribute('transform', 'translate(430 455)'); K.say(L('Thêm đĩa trứng chiên từ trứng gà nhà mình!', 'A plate of fried eggs from our own hens!')); });
        const vg = K.$('#vrVeg', svg);
        if (vg) K.tap(vg, () => { if (vg.dataset.on || !V.inv.take(veg)) return; vg.dataset.on = 1; K.sfx.good(); vg.setAttribute('transform', 'translate(570 455)'); K.say(L('Thêm bát canh rau từ vườn nhà mình!', 'A bowl of vegetable soup from our garden!')); });
      }
    },
  });

  document.head.insertAdjacentHTML('beforeend', `<style>
    .vr-back { position: absolute; top: 10px; left: 10px; z-index: 4; }
    .vr-go { position: absolute; bottom: 14px; right: 14px; z-index: 4; background: var(--mint); color: #fff; box-shadow: 0 4px 0 var(--mintD); animation: pulse 1.2s ease-in-out infinite; }
    .vr-go.big { font-size: 22px; padding: 14px 22px; }
    .vil-map { position: relative; }
    svg .vr-perk { animation: vrperk .7s ease-out; transform-box: fill-box; transform-origin: bottom center; }
    @keyframes vrperk { 0% { transform: scale(.6, .4); } 60% { transform: scale(1.1, 1.15); } 100% { transform: none; } }
    svg .vr-pull { animation: vrpull .6s ease-in forwards; transform-box: fill-box; }
    @keyframes vrpull { to { transform: translateY(-80px) rotate(30deg); opacity: 0; } }
    svg .vr-flyaway { animation: vrfly .9s ease-in forwards; transform-box: fill-box; }
    @keyframes vrfly { to { transform: translate(180px, -220px) scale(.6); opacity: 0; } }
    svg .vr-fall { animation: vrfall .5s ease-in forwards; transform-box: fill-box; transform-origin: bottom center; }
    @keyframes vrfall { to { transform: rotate(80deg) scale(.8); opacity: .25; } }
    svg .vr-whack { animation: vrwhack .3s; transform-box: fill-box; transform-origin: bottom center; }
    @keyframes vrwhack { 40% { transform: rotate(-35deg); } }
    svg .vr-pound { animation: vrpound .3s; transform-box: fill-box; }
    @keyframes vrpound { 50% { transform: translateY(50px); } }
    svg .vr-grain { animation: vrgrain .9s ease-in forwards; }
    @keyframes vrgrain { to { transform: translateY(70px); opacity: 0; } }
    svg .vr-husk { animation: vrhusk .9s ease-out forwards; }
    @keyframes vrhusk { to { transform: translate(40px, -70px); opacity: 0; } }
    svg .vr-smoke { animation: vrsmoke 2.4s ease-out infinite; }
    svg .vr-smoke.s2 { animation-delay: .8s; } svg .vr-smoke.s3 { animation-delay: 1.6s; }
    @keyframes vrsmoke { from { transform: translateY(10px); opacity: .9; } to { transform: translateY(-40px); opacity: 0; } }
    svg .vr-steam { animation: vrsmoke 1.6s ease-out infinite; }
    svg .vr-steam.s2 { animation-delay: .5s; } svg .vr-steam.s3 { animation-delay: 1s; }
    svg .vr-jiggle { animation: vrjig .25s infinite alternate; transform-box: fill-box; transform-origin: center; }
    @keyframes vrjig { to { transform: translateY(-5px) rotate(2deg); } }
    svg .vr-flick { animation: vrflick .25s infinite alternate; transform-box: fill-box; transform-origin: bottom center; }
    @keyframes vrflick { to { transform: scale(1.08, 1.15); } }
    svg .vr-hop { animation: vrhop 3s ease-in-out infinite; transform-box: fill-box; }
    @keyframes vrhop { 0%, 80%, 100% { transform: none; } 88% { transform: translateY(-16px); } }
    svg .vr-hover { animation: vrhover 2.2s ease-in-out infinite alternate; transform-box: fill-box; }
    @keyframes vrhover { to { transform: translate(-60px, 14px); } }
    svg .vr-wing { animation: vrwing .12s infinite alternate; transform-box: fill-box; transform-origin: center; }
    @keyframes vrwing { to { transform: scaleY(.5); } }
  </style>`);
})();
