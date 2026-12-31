'use strict';
/* Làng của Pony — 3 khu: Bãi cỏ & trâu, Chuồng gà, Vườn rau.
   Cây/gà lớn theo ngày thật. Không bao giờ chết/héo hẳn: không tưới thì cây chỉ đứng chờ.
   Lời hứa của anh Khoai phải được giữ đúng (ngày đầu sau khi gieo luôn nảy mầm; trứng ấp đúng 2 ngày thì nở). */

(() => {
  const V = VIL, K = KP;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);

  V.item('cachua', '🍅', 'cà chua', 'tomatoes');
  V.item('bingo', '🎃', 'bí ngô', 'pumpkins');
  V.item('carot', '🥕', 'cà rốt', 'carrots', ['củ', '']);
  V.item('cai', '🥬', 'rau cải', 'greens', ['bó', 'bunches']);
  V.item('dua', '🍉', 'dưa hấu', 'watermelons');
  V.item('khe', '🌟', 'khế', 'starfruit');

  /* ---------- tiện ích chung ---------- */
  function zoneSky() {
    const night = V.isNight(), rain = V.weather() === 'rain' && V.st.rainbowDay !== V.today();
    let s = ART.sky(night ? 'night' : rain ? 'storm' : V.isEvening() ? 'sunset' : 'day');
    if (night) s += ART.moon(880, 80, 34);
    else if (!rain) s += ART.sun(890, 80, 40) + ART.cloud(200, 80, 0.9);
    else s += ART.cloud(220, 80, 1.1) + ART.cloud(620, 70, 1);
    return s;
  }
  function rainOver() {
    if (V.weather() !== 'rain' || V.st.rainbowDay === V.today() || V.isNight()) return '';
    let r = '<g class="vil-rain" pointer-events="none">';
    for (let i = 0; i < 50; i++) r += `<path d="M${(i * 61) % 1000} ${(i * 43) % 600} l-6 18" stroke="#cfe6ff" stroke-width="3" stroke-linecap="round"/>`;
    return r + '</g>';
  }
  const nightShade = () => V.isNight() ? '<rect width="1000" height="600" fill="#0b1040" opacity=".35" pointer-events="none"/>' : '';
  /** gợi ý khi bé ngồi yên ~9 giây (guided play: không kể từng bước) */
  function idleHint(box, getHint) {
    let t;
    const arm = () => { clearTimeout(t); t = setTimeout(() => { if (box.isConnected && !speechSynthesis.speaking) { const h = getHint(); if (h) V.khoai(h); } }, 9000); };
    box.addEventListener('pointerdown', arm);
    arm();
    K.onLeave(() => clearTimeout(t));
  }
  const say = (vi, en) => V.khoai(L(vi, en));
  const once = (zs, key) => { zs.seen = zs.seen || {}; if (zs.seen[key]) return false; zs.seen[key] = 1; V.save(); return true; };

  /* =====================================================================
     1) BÃI CỎ & TRÂU
     ===================================================================== */
  const TUFTS = (() => { const a = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) a.push([90 + c * 100 + (r % 2) * 40, 400 + r * 70]); return a; })();
  const tuft = (x, y, h, i) => h > 0
    ? `<g class="vf-tuft" data-i="${i}"><path d="M${x - 30} ${y} q6 ${-46 * h} 14 ${-62 * h} q2 ${30 * h} 4 ${62 * h} q6 ${-56 * h} 14 ${-74 * h} q2 ${40 * h} 4 ${74 * h} q6 ${-48 * h} 16 ${-60 * h} q-2 ${30 * h} 2 ${60 * h} Z" fill="#4fae3a"/><path d="M${x - 22} ${y} q4 ${-30 * h} 10 ${-40 * h} q0 ${20 * h} 2 ${40 * h} q6 ${-34 * h} 12 ${-44 * h} q0 ${24 * h} 2 ${44 * h} Z" fill="#6fcf4a"/></g>`
    : `<g class="vf-tuft" data-i="${i}"><path d="M${x - 26} ${y} h52 l-4 -8 l-6 6 l-6 -8 l-6 7 l-6 -8 l-6 7 l-6 -8 l-6 6 Z" fill="#7fb85a"/></g>`;
  const scythe = `<g id="scy" transform="translate(-200 -200)" pointer-events="none"><path d="M0 0 L40 -70" stroke="#9a6a3e" stroke-width="9" stroke-linecap="round"/><path d="M38 -66 Q0 -96 -40 -74 Q-4 -80 30 -56 Z" fill="#cfd6e0" stroke="#8a93a3" stroke-width="2"/></g>`;
  V.zone({
    id: 'baico', title: L('Bãi cỏ', 'Meadow'), emoji: '🐃', hub: { x: 30, y: 300, w: 330, h: 95 },
    init: () => ({ grass: TUFTS.map(() => 1), fedDay: null, fedCnt: 0, fedCntDay: null, bathDay: null }),
    hubArt: zs => {
      let s = '';
      for (let i = 0; i < 9; i++) { const h = zs.grass[i] || 0; const x = 50 + i * 22, y = 392 - (i % 3) * 22; s += h ? `<path d="M${x - 8} ${y} q3 -18 6 -24 q1 12 2 24 q3 -20 6 -28 q1 14 2 28 Z" fill="#4fae3a"/>` : `<path d="M${x - 8} ${y} h16 l-2 -4 l-4 3 l-4 -4 l-4 4 Z" fill="#7fb85a"/>`; }
      return s + `<g transform="translate(290 392) scale(-.42 .42)">${ART.buffalo({})}</g>`;
    },
    onNewDay(zs, ctx) {
      const cut = zs.grass.some(h => h < 1);
      zs.grass = zs.grass.map(() => ctx.rainDays ? 1.3 : 1);
      if (cut) return [ctx.rainDays ? { vi: 'Trời mưa nên cỏ ngoài bãi mọc lại cao hơn nữa!', en: 'It rained, so the meadow grass grew back even taller!' } : { vi: 'Cỏ ngoài bãi đã mọc lại rồi, nhờ rễ còn ở dưới đất.', en: 'The meadow grass grew back, because its roots stayed in the ground.' }];
    },
    needs(zs) {
      if (V.isNight()) return null;
      if (zs.fedDay !== V.today()) return V.inv.count('co') ? { vi: 'Trâu đang đói, con mang cỏ cho trâu ăn nha!', en: 'The buffalo is hungry. Bring it some grass!' } : { vi: 'Mình ra bãi cắt cỏ cho trâu ăn nha!', en: "Let's cut grass for the buffalo!" };
      return null;
    },
    open(box, K, Vv) {
      const zs = V.zs('baico');
      let cuts = 0, svg, mouth = { x: 590, y: 392 };
      const draw = () => {
        box.innerHTML = '';
        const co = V.inv.count('co'), fed = zs.fedDay === V.today();
        let s = zoneSky() + ART.mountain(700, 330, 500, 150, '#8fc07a', '#77a964') + ART.ground(330, '#9ad46f', '#86c45e');
        s += `<ellipse cx="880" cy="545" rx="115" ry="42" fill="#5cb8e6"/><ellipse cx="860" cy="535" rx="40" ry="8" fill="#bfe9ff"/>`; // ao
        TUFTS.forEach(([x, y], i) => { s += tuft(x, y, zs.grass[i], i); });
        s += `<g id="buf" transform="translate(700 470) scale(-1 1)"><g id="bufIn" class="${fed ? 'vf-happy' : ''}">${ART.buffalo({})}</g></g>`;
        if (fed) s += `<text x="620" y="300" font-size="30">💚</text>`;
        s += co ? `<g id="bundle" transform="translate(500 560)"><g transform="scale(1.6)"><path d="M-30 0 q10 -40 30 -50 q20 10 30 50 Z" fill="#6fcf4a"/><path d="M-20 0 q6 -30 20 -40 M0 0 v-46 M20 0 q-6 -30 -20 -40" stroke="#4fae3a" stroke-width="4" fill="none"/><rect x="-26" y="-22" width="52" height="8" rx="4" fill="#c9a24a"/><circle cx="30" cy="-48" r="16" fill="#fff"/><text x="30" y="-42" text-anchor="middle" font-size="18" font-weight="900" fill="#25a77b">${co}</text></g></g>` : '';
        s += `<g id="bath" class="hit"><rect x="800" y="560" width="160" height="34" rx="17" fill="#fff" opacity=".9"/><text x="880" y="583" text-anchor="middle" font-size="18" font-weight="900" fill="#1f9fb1">🛁 ${L('Tắm trâu', 'Bath time')}</text></g>`;
        s += rainOver() + nightShade() + scythe;
        svg = K.svg(box, s);
        bind();
      };
      const cutAt = (p, ev) => {
        TUFTS.forEach(([x, y], i) => {
          if (zs.grass[i] > 0 && dist(p.x, p.y, x, y - 30) < 55) {
            zs.grass[i] = 0; cuts++;
            const g = K.$(`.vf-tuft[data-i="${i}"]`, svg);
            if (g) g.outerHTML = tuft(x, y, 0, i);
            K.noise(0.12, 0.08, 2600);
            if (cuts % 3 === 0) {
              V.gain('co', 1, ev);
              if (cuts === 3) { V.log('grass', 'cắt cỏ cho trâu', 'cut grass for the buffalo'); say('Con cắt được một bó cỏ rồi! Mang cho trâu ăn nha.', 'You cut a bundle of grass! Take it to the buffalo.'); }
              V.save(); pending = true;
            }
            if (zs.grass.every(h => h === 0)) say('Cắt hết cỏ rồi! Cỏ còn rễ dưới đất, nên ngày mai cỏ sẽ mọc lại.', "All cut! The roots are still underground, so the grass will grow back tomorrow.");
          }
        });
      };
      let dragging = false, pending = false;
      const bind = () => {
        const scy = K.$('#scy', svg);
        let on = false;
        svg.addEventListener('pointerdown', e => {
          const p = K.pt(svg, e);
          if (p.x < 470 && p.y > 330 && !e.target.closest('#bundle')) { on = true; scy.setAttribute('transform', `translate(${p.x} ${p.y})`); cutAt(p, e); }
        });
        svg.addEventListener('pointermove', e => { if (!on) return; const p = K.pt(svg, e); scy.setAttribute('transform', `translate(${p.x} ${p.y})`); cutAt(p, e); });
        const off = () => { if (!on) return; on = false; scy.setAttribute('transform', 'translate(-200 -200)'); if (pending) { pending = false; K.later(() => { if (svg.isConnected && !dragging) draw(); }, 250); } };
        svg.addEventListener('pointerup', off); svg.addEventListener('pointercancel', off);
        const b = K.$('#bundle', svg);
        if (b) K.drag(b, svg, {
          onStart: () => { dragging = true; },
          onDrop: (x, y, p) => {
            dragging = false;
            if (dist(p.x, p.y, mouth.x, mouth.y) < 90 && V.inv.take('co', 1)) { feed(); return false; }
            return false;
          },
        });
        const buf = K.$('#buf', svg);
        const facts = [L('Trâu ăn cỏ. Trâu nhai đi nhai lại rất lâu.', 'Buffaloes eat grass. They chew it again and again.'), L('Trâu khoẻ lắm, trâu giúp nhà nông cày ruộng.', 'Buffaloes are very strong. They help farmers plough the fields.'), L('Ông bà mình nói: con trâu là đầu cơ nghiệp.', 'Grandparents say: the buffalo is the start of a farmer\'s fortune.'), L('Trâu thích ngâm mình trong nước cho mát.', 'Buffaloes love soaking in water to stay cool.')];
        let fi = 0;
        K.tap(buf, () => { K.wiggle(K.$('#bufIn', svg)); K.tone([110, 90], 0.25, 'sawtooth', 0.08); V.khoai(facts[fi++ % facts.length]); });
        K.tap(K.$('#bath', svg), bath);
      };
      const feed = () => {
        const bi = K.$('#bufIn', svg);
        bi.classList.remove('vf-chew'); void bi.getBoundingClientRect(); bi.classList.add('vf-chew');
        K.tone([180, 140, 180, 140], 0.08, 'square', 0.05);
        if (zs.fedCntDay !== V.today()) { zs.fedCntDay = V.today(); zs.fedCnt = 0; }
        zs.fedCnt++;
        if (zs.fedCnt >= 2 && zs.fedDay !== V.today()) {
          zs.fedDay = V.today(); V.save();
          V.log('grass', 'cho trâu ăn cỏ', 'fed the buffalo');
          say('Trâu ăn no rồi! Con mang cỏ đến tận miệng trâu, chu đáo quá. Trâu no thì có sức cày ruộng.', 'The buffalo is full! You brought the grass right to its mouth. A full buffalo is strong enough to plough.');
        } else if (zs.fedDay !== V.today()) say('Trâu nhai rau ráu! Trâu còn muốn ăn thêm một bó nữa.', 'Munch munch! The buffalo wants one more bundle.');
        else say('Trâu no căng bụng rồi, nhưng vẫn thích ăn thêm.', 'The buffalo is very full, but still likes a nibble.');
        V.save();
        K.later(() => { if (svg.isConnected) draw(); }, 900);
      };
      const bath = () => {
        const buf = K.$('#buf', svg); if (!buf || buf.dataset.busy) return;
        buf.dataset.busy = 1; K.sfx.tap();
        let t0 = null; const from = [700, 470], to = [860, 545];
        const step = ts => {
          if (!svg.isConnected) return;
          t0 = t0 || ts; const k = Math.min(1, (ts - t0) / 1800), e = k * k * (3 - 2 * k);
          buf.setAttribute('transform', `translate(${from[0] + (to[0] - from[0]) * e} ${from[1] + (to[1] - from[1]) * e}) scale(${-0.9} 0.9)`);
          if (k < 1) requestAnimationFrame(step);
          else {
            K.sfx.splash();
            svg.insertAdjacentHTML('beforeend', `<g class="vf-splash" pointer-events="none">${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${790 + i * 24}" cy="520" r="7" fill="#bfe9ff" style="animation-delay:${i * 0.05}s"/>`).join('')}<ellipse cx="860" cy="560" rx="120" ry="26" fill="#5cb8e6" opacity=".85"/></g>`);
            zs.bathDay = V.today(); V.save();
            V.log('grass', 'tắm cho trâu', 'gave the buffalo a bath');
            say('Trâu ngâm mình trong ao mát quá! Trời nóng, trâu thích tắm lắm.', 'The buffalo soaks in the cool pond! Buffaloes love a bath on hot days.');
            K.later(() => { if (svg.isConnected) draw(); }, 4500);
          }
        };
        requestAnimationFrame(step);
      };
      draw();
      idleHint(box, () => {
        if (zs.grass.some(h => h > 0) && !V.inv.count('co')) return L('Con kéo cái liềm qua đám cỏ để cắt nha.', 'Drag across the grass to cut it.');
        if (V.inv.count('co') && zs.fedDay !== V.today()) return L('Con kéo bó cỏ đến miệng trâu nha.', "Drag the grass bundle to the buffalo's mouth.");
        return null;
      });
      if (once(zs, 'intro')) say('Đây là bãi cỏ. Con kéo ngón tay qua đám cỏ để cắt cỏ cho trâu nhé.', 'This is the meadow. Drag your finger across the grass to cut some for the buffalo.');
      else if (zs.fedDay !== V.today()) say('Trâu đang chờ cỏ đó.', 'The buffalo is waiting for grass.');
    },
  });

  /* =====================================================================
     2) CHUỒNG GÀ
     ===================================================================== */
  const NESTS = [[120, 340], [205, 340], [290, 340]];
  const chickArt = (x, y, s = 1, sleep) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="bob"><ellipse cx="0" cy="-14" rx="16" ry="14" fill="#ffe14a"/><circle cx="10" cy="-30" r="10" fill="#ffe14a"/>${sleep ? '<path d="M8 -31 h6" stroke="#2b2238" stroke-width="2"/>' : '<circle cx="13" cy="-32" r="2.2" fill="#2b2238"/>'}<path d="M19 -30 l7 2 l-7 3 Z" fill="#ff9a3d"/><path d="M-4 0 v4 M4 0 v4" stroke="#ff9a3d" stroke-width="3"/><path d="M-12 -16 q-6 -6 -2 -12" stroke="#f2c81e" stroke-width="4" fill="none"/></g></g>`;
  const henArt = (sleep, c = '#f6efe0') => ART.rooster({ c }) + (sleep ? `<path d="M14 -68 h14" stroke="#2b2238" stroke-width="3"/>` : '');
  const eggSvg = (x, y, s = 1, crack) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-16" rx="13" ry="17" fill="#fff3d6" stroke="#e6cf96" stroke-width="2"/><ellipse cx="-4" cy="-23" rx="3" ry="5" fill="#fff"/>${crack ? '<path d="M-11 -18 l5 4 l4 -6 l5 6 l5 -5" stroke="#8a6a24" stroke-width="2" fill="none"/>' : ''}</g>`;
  const nest = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="38" ry="15" fill="#d9b25a"/><path d="M${x - 36} ${y - 2} q36 -14 72 0" stroke="#c49a3e" stroke-width="4" fill="none"/>`;
  V.zone({
    id: 'chuong', title: L('Chuồng gà', 'Coop'), emoji: '🐔', hub: { x: 800, y: 290, w: 180, h: 120 },
    init: () => ({ hens: 3, chicks: [], eggs: 2, fedDay: null, waterDay: null, incub: [], hatchShow: 0 }),
    hubArt: zs => `<g><rect x="870" y="335" width="100" height="65" fill="#c98a4a"/><path d="M860 338 L920 300 L980 338 Z" fill="#a0522d"/><rect x="905" y="360" width="30" height="40" fill="#5a3a1a"/></g>`
      + `<g transform="translate(838 404) scale(.42)">${henArt(V.isNight())}</g>` + (zs.eggs ? eggSvg(880, 404, 0.8) : '') + (zs.chicks.length ? chickArt(820, 404, 0.6) : ''),
    onNewDay(zs, ctx) {
      const news = [];
      const fedPrev = zs.fedDay && V.daysBetween(zs.fedDay, ctx.dates[0]) === 1;
      const lay = fedPrev ? 1 + Math.floor(V.hash('egg' + ctx.today) * 3) : 1;
      zs.eggs = Math.min(6, zs.eggs + lay + (ctx.days - 1));
      news.push(fedPrev ? { vi: 'Gà được ăn no nên đẻ nhiều trứng trong ổ!', en: 'The hens ate well, so there are lots of eggs in the nests!' } : { vi: 'Gà mái vừa đẻ trứng trong ổ.', en: 'The hens laid an egg in the nest.' });
      zs.incub = zs.incub.filter(e => {
        const age = V.daysBetween(e.d, ctx.today);
        if (age >= 2) { zs.chicks.push({ b: ctx.today }); zs.hatchShow++; news.push({ vi: 'Trứng gà mẹ ấp đã nở thành gà con rồi! Vào chuồng xem nha!', en: 'The egg the mother hen sat on has hatched into a chick! Come and see!' }); return false; }
        if (age === 1) news.push({ vi: 'Quả trứng gà mẹ đang ấp có tiếng lích chích. Ngày mai sẽ nở đó!', en: "The egg under the mother hen is going peep peep. It will hatch tomorrow!" });
        return true;
      });
      const grown = zs.chicks.filter(c => V.daysBetween(c.b, ctx.today) >= 3);
      if (grown.length) { zs.chicks = zs.chicks.filter(c => !grown.includes(c)); zs.hens = Math.min(8, zs.hens + grown.length); news.push({ vi: 'Gà con đã lớn thành gà mái rồi!', en: 'A chick has grown into a hen!' }); }
      return news;
    },
    needs(zs) {
      if (V.isNight()) return null;
      if (zs.hatchShow) return { vi: 'Có chuyện vui trong chuồng gà, mình vào xem nha!', en: 'Something exciting happened in the coop. Let\'s look!' };
      if (zs.eggs > 0) return { vi: 'Có trứng trong ổ gà kìa! Mình đi nhặt trứng nha.', en: "There are eggs in the nest! Let's collect them." };
      if (zs.fedDay !== V.today()) return { vi: 'Gà đang chờ con cho ăn đó.', en: 'The chickens are waiting for food.' };
      return null;
    },
    open(box, K) {
      const zs = V.zs('chuong'), night = V.isNight();
      let svg, hens = [], chicks = [], grains = [], collected = 0, raf = 0;
      const total = () => zs.hens + zs.chicks.length + zs.incub.length;
      const draw = () => {
        box.innerHTML = ''; cancelAnimationFrame(raf);
        let s = zoneSky() + ART.ground(330, '#c9d97a', '#b6c868');
        s += `<rect x="40" y="150" width="320" height="220" fill="#c98a4a"/><path d="M20 160 L200 60 L380 160 Z" fill="#a0522d"/><path d="M20 160 L200 60 L380 160" stroke="#7a3a1d" stroke-width="6" fill="none"/>`;
        s += `<rect x="70" y="180" width="260" height="110" rx="8" fill="#6b4226"/><path d="M80 250 h240" stroke="#a0763a" stroke-width="8" stroke-linecap="round"/>`; // cửa + sào
        if (night) {
          for (let i = 0; i < Math.min(zs.hens, 4); i++) s += `<g transform="translate(${110 + i * 60} 252) scale(.5)">${henArt(true)}</g>`;
          s += `<text x="300" y="200" font-size="26" fill="#fff" class="tw">z z</text>`;
        }
        NESTS.forEach(([x, y]) => { s += nest(x, y); });
        for (let i = 0; i < zs.eggs; i++) { const [x, y] = NESTS[i % 3]; s += `<g class="vf-egg hit" data-i="${i}">${eggSvg(x - 14 + Math.floor(i / 3) * 28, y + 2)}</g>`; }
        // ổ gà mẹ ấp
        s += nest(470, 430);
        if (zs.incub.length || zs.hatchShow) s += `<g id="mother">${zs.incub.map((e, i) => eggSvg(450 + i * 30, 440, 0.9, V.daysBetween(e.d, V.today()) >= 1)).join('')}<g transform="translate(470 428) scale(.8)">${henArt(night, '#d98a3a')}</g></g>`;
        else s += `<g id="incub" class="hit"><rect x="410" y="440" width="120" height="34" rx="17" fill="#fff" opacity=".92"/><text x="470" y="463" text-anchor="middle" font-size="17" font-weight="900" fill="#e66aa1">🐣 ${L('Ấp trứng', 'Hatch')}</text></g>`;
        // máng nước + bao thóc
        const wet = zs.waterDay === V.today();
        s += `<g id="trough" class="hit"><rect x="840" y="500" width="130" height="40" rx="10" fill="#8a93a3"/><rect x="848" y="${wet ? 506 : 528}" width="114" height="${wet ? 28 : 6}" rx="6" fill="#5cb8e6"/><text x="905" y="570" text-anchor="middle" font-size="16" font-weight="900" fill="#3a2d5f">💧 ${L('Nước', 'Water')}</text></g>`;
        s += `<g id="sack" class="hit"><path d="M850 440 q-20 -70 10 -100 h50 q30 30 10 100 Z" fill="#e8d3a0" stroke="#c9a24a" stroke-width="3"/><text x="885" y="410" text-anchor="middle" font-size="30">${V.inv.count('thoc') ? '🌾' : '🌽'}</text></g>`;
        s += '<g id="grains"></g><g id="flock"></g>';
        s += rainOver() + nightShade();
        svg = K.svg(box, s);
        if (!night) spawnFlock();
        bind();
      };
      const spawnFlock = () => {
        const f = K.$('#flock', svg);
        hens = []; chicks = [];
        for (let i = 0; i < zs.hens; i++) hens.push({ x: 520 + K.rnd(260), y: 470 + K.rnd(100), tx: 0, ty: 0, dir: 1, s: 1 });
        zs.chicks.forEach(() => chicks.push({ x: 560 + K.rnd(200), y: 500 + K.rnd(80), tx: 0, ty: 0, dir: 1, s: 1.1 }));
        f.innerHTML = hens.map((h, i) => `<g class="vf-hen hit" data-i="${i}">${henArt(false)}</g>`).join('') + chicks.map((c, i) => `<g class="vf-chick hit" data-i="${i}">${chickArt(0, 0, 1)}</g>`).join('');
        [...hens, ...chicks].forEach(a => { a.tx = a.x; a.ty = a.y; });
        const els = [...K.$$('.vf-hen', f), ...K.$$('.vf-chick', f)], all = [...hens, ...chicks];
        let last = 0;
        const loop = ts => {
          if (!svg.isConnected) return;
          const dt = Math.min(50, ts - (last || ts)); last = ts;
          all.forEach((a, i) => {
            const g = grains.find(gr => !gr.gone && dist(a.x, a.y, gr.x, gr.y) < 260);
            if (g) { a.tx = g.x; a.ty = g.y; }
            else if (dist(a.x, a.y, a.tx, a.ty) < 4 && Math.random() < 0.01) { a.tx = 500 + K.rnd(300); a.ty = 460 + K.rnd(110); }
            const d = dist(a.x, a.y, a.tx, a.ty), sp = (g ? 0.16 : 0.05) * dt;
            if (d > 2) { a.dir = a.tx < a.x ? -1 : 1; a.x += (a.tx - a.x) / d * Math.min(sp, d); a.y += (a.ty - a.y) / d * Math.min(sp, d); }
            if (g && d < 8) { g.gone = true; const ge = K.$(`#gr${g.id}`, svg); if (ge) ge.remove(); if (i < hens.length) K.sfx.pop(); }
            els[i].setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) scale(${a.dir * a.s} ${a.s})`);
          });
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        K.onLeave(() => cancelAnimationFrame(raf));
      };
      const scatter = () => {
        if (night) return say('Suỵt… gà đang ngủ rồi. Sáng mai mình cho gà ăn nha.', 'Shh… the chickens are asleep. We can feed them tomorrow morning.');
        const thoc = V.inv.count('thoc') > 0;
        if (thoc) V.inv.take('thoc', 1);
        const gEl = K.$('#grains', svg);
        let id = grains.length;
        for (let i = 0; i < 14; i++) { const gr = { id: id++, x: 540 + K.rnd(260), y: 470 + K.rnd(100) }; grains.push(gr); gEl.insertAdjacentHTML('beforeend', `<ellipse id="gr${gr.id}" cx="${gr.x}" cy="${gr.y}" rx="5" ry="3.5" fill="${thoc ? '#e8c45a' : '#ffcf3d'}"/>`); }
        K.noise(0.4, 0.06, 3000);
        const first = zs.fedDay !== V.today();
        zs.fedDay = V.today(); V.save();
        if (first) {
          V.log('egg', 'cho gà ăn', 'fed the chickens');
          say(thoc ? 'Con rắc thóc đều tay quá! Gà chạy lại mổ thóc kìa. Gà ăn no thì mai đẻ nhiều trứng.' : 'Mình rắc ngô cho gà nha. Gà chạy lại mổ kìa! Gà ăn no thì mai đẻ nhiều trứng.',
            thoc ? 'You spread the rice so evenly! The chickens run to peck. Well-fed hens lay more eggs tomorrow.' : "Let's sprinkle corn. Look, they run to peck! Well-fed hens lay more eggs tomorrow.");
        }
      };
      const bind = () => {
        K.$$('.vf-egg', svg).forEach(g => K.tap(g, ev => {
          if (night) return say('Suỵt… gà đang ngủ. Mình nhẹ nhàng nhặt trứng thôi.', 'Shh… the chickens are sleeping. Collect eggs quietly.');
          g.remove(); zs.eggs = Math.max(0, zs.eggs - 1); collected++; V.save();
          V.gain('trung', 1, ev);
          if (collected === 1) V.log('egg', 'nhặt trứng gà', 'collected eggs');
          K.say(L(`${V.num(collected)[0].toUpperCase() + V.num(collected).slice(1)} quả trứng!`, `${V.num(collected)[0].toUpperCase() + V.num(collected).slice(1)} egg${collected > 1 ? 's' : ''}!`));
          if (!zs.eggs && once(zs, 'eggfact')) K.later(() => say('Gà mái đẻ trứng trong ổ rơm ấm. Gà được ăn no thì đẻ nhiều trứng hơn.', 'Hens lay eggs in warm straw nests. Hens that eat well lay more eggs.'), 1200);
        }));
        K.tap(K.$('#sack', svg), scatter);
        K.tap(K.$('#trough', svg), () => {
          if (zs.waterDay === V.today()) return say('Máng nước đầy rồi.', 'The water trough is full.');
          zs.waterDay = V.today(); V.save(); K.noise(0.8, 0.1, 700);
          say('Con đổ nước đầy máng rồi. Gà cũng cần uống nước giống mình đó!', 'You filled the trough. Chickens need to drink water, just like us!');
          K.later(() => svg.isConnected && draw(), 600);
        });
        const inc = K.$('#incub', svg);
        if (inc) K.tap(inc, incubate);
        const mom = K.$('#mother', svg);
        if (mom) K.tap(mom, () => {
          const e = zs.incub[0]; if (!e) return;
          const left = 2 - V.daysBetween(e.d, V.today());
          say(left >= 2 ? 'Gà mẹ đang nằm ấp cho trứng ấm. 2 ngày nữa gà con sẽ nở.' : 'Nghe kìa, lích chích! Ngày mai gà con sẽ nở.', left >= 2 ? 'The mother hen keeps the egg warm. The chick will hatch in 2 days.' : 'Listen: peep peep! The chick will hatch tomorrow.');
        });
        K.$$('.vf-hen', svg).forEach(g => K.tap(g, () => { K.tone([520, 440], 0.08, 'triangle', 0.08); K.say(L('Cục tác cục tác!', 'Cluck cluck!')); }));
        K.$$('.vf-chick', svg).forEach(g => K.tap(g, () => { K.tone([1400, 1600, 1400], 0.05, 'sine', 0.1); K.say(L('Chíp chíp!', 'Peep peep!')); }));
      };
      const incubate = async () => {
        if (night) return say('Gà mẹ đang ngủ. Sáng mai mình ấp trứng nha.', 'The mother hen is asleep. We can do it tomorrow morning.');
        if (total() >= 8) return say('Chuồng gà đã đông lắm rồi. Mình để trứng ăn thôi nha.', "The coop is full now. Let's keep the eggs for eating.");
        if (!V.inv.count('trung')) return say('Mình cần một quả trứng. Con nhặt trứng trong ổ trước nha.', 'We need an egg. Collect one from the nest first.');
        if (once(zs, 'askHatch')) await V.ask({ q: L('Con đoán xem, gà con ở trong trứng ra bằng cách nào?', 'Guess: how does a chick get out of its egg?'), options: [{ emoji: '🐣', label: L('Tự mổ vỏ chui ra', 'Pecks the shell') }, { emoji: '🚪', label: L('Gà mẹ mở cửa', 'Mum opens a door') }], answer: 0 });
        V.inv.take('trung', 1);
        zs.incub.push({ d: V.today() }); V.save();
        V.log('hatch', 'cho gà mẹ ấp trứng', 'gave an egg to the mother hen');
        draw();
        say('Gà con dùng cái mỏ nhỏ xíu mổ vỏ để chui ra. Gà mẹ nằm ấp cho trứng ấm, gà con lớn dần bên trong. Ở làng mình, 2 ngày nữa trứng sẽ nở. Ngoài đời, gà mẹ phải ấp tới 21 ngày lận!',
          'The chick pecks the shell with its tiny beak. The mother hen keeps the egg warm while the chick grows inside. In our village it will hatch in 2 days. In real life, it takes 21 days!');
      };
      const showHatch = () => {
        const n = zs.hatchShow; zs.hatchShow = 0; V.save();
        V.log('hatch', 'thấy gà con nở', 'saw a chick hatch');
        svg.insertAdjacentHTML('beforeend', `<g id="hatchFx" pointer-events="none"><rect width="1000" height="600" fill="#fff" opacity=".35"/><g class="vf-crack">${eggSvg(500, 360, 3, true)}</g></g>`);
        K.tone([1300, 1500], 0.06, 'sine', 0.1);
        K.later(() => { if (!svg.isConnected) return; K.$('#hatchFx', svg).innerHTML = `<rect width="1000" height="600" fill="#fff" opacity=".35"/>${chickArt(500, 380, 3)}<path d="M440 390 l20 -10 l10 14 l14 -12 l16 10 l14 -10 v20 h-74 Z" fill="#fff3d6" stroke="#e6cf96" stroke-width="3"/>`; K.tone([1400, 1600, 1400, 1700], 0.06, 'sine', 0.12); }, 1600);
        K.later(() => say(n > 1 ? `Có ${V.num(n)} chú gà con vừa nở! Chíp chíp! Gà con mổ vỏ trứng chui ra đó.` : 'Gà con nở rồi! Chíp chíp! Gà con tự mổ vỏ trứng chui ra đó.', n > 1 ? `${V.num(n)} chicks just hatched! Peep peep! They pecked their way out.` : 'A chick hatched! Peep peep! It pecked its way out of the shell.'), 1700);
        K.later(() => { if (svg.isConnected) draw(); }, 6500);
      };
      draw();
      if (night) say('Suỵt… tối rồi, gà lên sào ngủ hết rồi. Mình nhìn nhẹ nhàng thôi nha.', 'Shh… it is night, the chickens are asleep on their perch. Let\'s just look quietly.');
      else if (zs.hatchShow) showHatch();
      else if (once(zs, 'intro')) say('Đây là chuồng gà. Con nhặt trứng trong ổ, rồi chạm bao thóc để cho gà ăn nha.', 'This is the coop. Collect the eggs, then tap the sack to feed the chickens.');
      else if (zs.eggs) say('Có trứng mới trong ổ kìa!', 'There are new eggs in the nest!');
      idleHint(box, () => night ? null : zs.eggs ? L('Con chạm vào quả trứng để nhặt nha.', 'Tap an egg to collect it.') : zs.fedDay !== V.today() ? L('Con chạm bao thóc để cho gà ăn nha.', 'Tap the sack to feed the chickens.') : null);
    },
  });

  /* =====================================================================
     3) VƯỜN RAU
     ===================================================================== */
  const CROPS = {
    cai: { vi: 'rau cải', en: 'greens', pk: '#6fcf5a', stages: ['seed', 'sprout', 'ready'], n: 2 },
    carot: { vi: 'cà rốt', en: 'carrot', pk: '#ff8a1f', stages: ['seed', 'sprout', 'leaves', 'ready'], n: 3 },
    cachua: { vi: 'cà chua', en: 'tomato', pk: '#ff4d4d', stages: ['seed', 'sprout', 'leaves', 'flower', 'ready'], n: 3 },
    bingo: { vi: 'bí ngô', en: 'pumpkin', pk: '#ff9a3d', stages: ['seed', 'sprout', 'leaves', 'flower', 'ready'], n: 1 },
    dua: { vi: 'dưa hấu', en: 'watermelon', pk: '#3fa34d', stages: ['seed', 'sprout', 'leaves', 'vine', 'flower', 'ready'], n: 1 },
  };
  const cn = c => L(CROPS[c].vi, CROPS[c].en);
  const BEDS = [[150, 380], [390, 380], [630, 380], [150, 540], [390, 540], [630, 540]];
  const LEAF = [880, 548];
  const stageOf = b => CROPS[b.crop].stages[b.stage];
  const isReady = b => b.crop && stageOf(b) === 'ready';
  const thirsty = b => b.crop && !isReady(b) && b.wateredDay !== V.today() && V.weather() !== 'rain';

  function leaf(c, rot, len = 26) { return `<path d="M0 0 q${-len * 0.6} ${-len * 0.4} ${-len} 0 q${len * 0.5} ${len * 0.3} ${len} 0 Z" fill="${c}" transform="rotate(${rot})"/>`; }
  function plant(c, stg, dry) {
    const lc = dry ? '#a7c25e' : '#4fae3a', lc2 = dry ? '#bcd27a' : '#6fcf4a';
    const generic = (h = 60) => `<path d="M0 0 Q${dry ? 8 : 0} ${-h / 2} ${dry ? 12 : 0} ${-h}" stroke="${lc}" stroke-width="5" fill="none"/>`
      + [[-h * 0.3, -30], [-h * 0.55, 210], [-h * 0.75, -20], [-h * 0.9, 200]].map(([y, r]) => `<g transform="translate(${dry ? 6 : 0} ${y})">${leaf(r < 90 ? lc : lc2, r)}</g>`).join('');
    const vine = () => `<path d="M-50 -4 q25 -20 50 -6 q25 14 50 -4" stroke="${lc}" stroke-width="5" fill="none"/>` + [-40, -10, 22, 46].map((x, i) => `<g transform="translate(${x} ${-10 - (i % 2) * 8})">${leaf(i % 2 ? lc2 : lc, -60 + i * 40, 24)}</g>`).join('');
    const flowers = (pts) => pts.map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="5" ry="8" fill="#ffd84a" transform="rotate(${a}) translate(0 -7)"/>`).join('')}<circle r="4" fill="#ff9a3d"/></g>`).join('');
    const bee = (x, y) => `<g class="vf-bee"><ellipse cx="${x - 3}" cy="${y - 8}" rx="6" ry="4" fill="#fff" opacity=".85"/><ellipse cx="${x + 3}" cy="${y - 8}" rx="6" ry="4" fill="#fff" opacity=".85"/><ellipse cx="${x}" cy="${y}" rx="9" ry="6.5" fill="#ffd84a"/><path d="M${x - 2} ${y - 6} v12 M${x + 3} ${y - 6} v12" stroke="#2b2238" stroke-width="2.5"/><circle cx="${x + 8}" cy="${y - 1}" r="1.8" fill="#2b2238"/></g>`;
    switch (stg) {
      case 'seed': return `<ellipse cx="0" cy="-3" rx="18" ry="7" fill="#6b4226"/><ellipse cx="0" cy="-7" rx="3.5" ry="2.5" fill="#e9d39a"/>`;
      case 'sprout': return `<path d="M0 0 q-6 10 -12 18 M0 0 q2 12 -1 22 M0 0 q6 9 12 15" stroke="#f2e2b8" stroke-width="2.5" fill="none"/>`
        + `<path d="M0 0 q0 -14 0 -26" stroke="${lc}" stroke-width="4" fill="none"/><path d="M0 -24 q-16 -12 -22 2 q12 4 22 -2 Z" fill="${lc2}"/><path d="M0 -24 q16 -12 22 2 q-12 4 -22 -2 Z" fill="${lc2}"/>`;
      case 'leaves':
        if (c === 'carot') return [-30, -15, 0, 15, 30].map(dx => `<path d="M0 0 Q${dx / 2} -30 ${dx} -56" stroke="${lc}" stroke-width="3" fill="none"/><circle cx="${dx}" cy="-56" r="6" fill="${lc2}"/><circle cx="${dx * 0.8}" cy="-44" r="5" fill="${lc2}"/>`).join('');
        if (c === 'cai') return [-40, -20, 0, 20, 40].map(r => `<ellipse cx="0" cy="-20" rx="10" ry="22" fill="${lc2}" stroke="${lc}" stroke-width="2" transform="rotate(${r})"/>`).join('');
        if (c === 'dua' || c === 'bingo') return vine();
        return generic(56);
      case 'vine': return vine() + `<g transform="translate(-60 0) scale(.8)">${vine()}</g>`;
      case 'flower':
        if (c === 'cachua') return generic(70) + flowers([[-14, -46], [12, -62]]) + bee(26, -78);
        return vine() + flowers([[-24, -24], [30, -20]]) + bee(10, -50);
      case 'ready':
        if (c === 'cai') return [-50, -30, -10, 10, 30, 50].map(r => `<ellipse cx="0" cy="-26" rx="13" ry="30" fill="${lc2}" stroke="${lc}" stroke-width="2.5" transform="rotate(${r})"/>`).join('') + `<path d="M0 0 v-40" stroke="#e9f7d9" stroke-width="5"/>`;
        if (c === 'carot') return [-30, -15, 0, 15, 30].map(dx => `<path d="M0 0 Q${dx / 2} -36 ${dx} -66" stroke="${lc}" stroke-width="3" fill="none"/><circle cx="${dx}" cy="-66" r="7" fill="${lc2}"/><circle cx="${dx * 0.8}" cy="-50" r="6" fill="${lc2}"/>`).join('') + `<path d="M-12 2 Q0 -10 12 2 L0 14 Z" fill="#ff8a1f"/>`;
        if (c === 'cachua') return generic(74) + [[-16, -40], [14, -56], [-6, -66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#ff4d4d"/><path d="M${x - 5} ${y - 10} l5 3 l5 -3" stroke="#3a8a2a" stroke-width="2.5" fill="none"/><circle cx="${x - 4}" cy="${y - 3}" r="3" fill="#fff" opacity=".6"/>`).join('');
        if (c === 'bingo') return vine() + `<ellipse cx="8" cy="-22" rx="34" ry="24" fill="#ff9a3d"/><path d="M-10 -44 q-6 22 0 44 M8 -46 v48 M26 -44 q6 22 0 44" stroke="#e0782a" stroke-width="3" fill="none"/><path d="M8 -46 q4 -12 12 -12" stroke="#5a8a2a" stroke-width="5" fill="none"/>`;
        if (c === 'dua') return vine() + ART.watermelon(10, 2, 0.7);
    }
    return '';
  }
  const caterpillar = () => `<g class="bob">${[0, 1, 2, 3, 4].map(i => `<circle cx="${-i * 11}" cy="${-8 - (i % 2) * 3}" r="8" fill="${i ? '#8fd14a' : '#6fb83a'}"/>`).join('')}<circle cx="3" cy="-11" r="2" fill="#2b2238"/><path d="M0 -17 l-2 -7 M5 -16 l3 -7" stroke="#2b2238" stroke-width="1.5"/></g>`;
  const weed = (x, y) => `<path d="M${x - 10} ${y} l-4 -20 l8 10 l4 -24 l5 22 l7 -16 l-2 28 Z" fill="#3f7a2e"/>`;
  const butterfly = (x, y, i) => `<g class="vf-fly" style="animation-delay:${i * 0.7}s"><g transform="translate(${x} ${y})"><g class="vf-wings"><ellipse cx="-10" cy="-6" rx="11" ry="9" fill="${['#ff8fc0', '#9a7bff', '#ffc63d', '#4fa3ff', '#ff7a6b'][i % 5]}"/><ellipse cx="10" cy="-6" rx="11" ry="9" fill="${['#ff8fc0', '#9a7bff', '#ffc63d', '#4fa3ff', '#ff7a6b'][i % 5]}"/><ellipse cx="-7" cy="6" rx="7" ry="6" fill="#fff6"/><ellipse cx="7" cy="6" rx="7" ry="6" fill="#fff6"/></g><rect x="-2" y="-10" width="4" height="20" rx="2" fill="#3a2d5f"/></g></g>`;

  V.zone({
    id: 'vuon', title: L('Vườn rau', 'Garden'), emoji: '🥕', hub: { x: 620, y: 430, w: 360, h: 160 },
    init: () => ({ beds: BEDS.map(() => ({ crop: null, stage: 0, hole: 0, wateredDay: null, first: false, weeds: 0, cat: false })), tree: { fruits: 3, day: null }, bugs: [], butterflies: 0, ladyDay: null }),
    hubArt: zs => {
      let s = ART.tree(950, 520, 0.42, { fruit: '#ffd84a', kind: 'khe', n: Math.min(zs.tree.fruits, 6) });
      zs.beds.forEach((b, i) => {
        const x = 660 + (i % 3) * 96, y = 490 + Math.floor(i / 3) * 62;
        s += `<rect x="${x - 40}" y="${y - 8}" width="80" height="22" rx="10" fill="#8a5a34"/>`;
        if (b.crop) { const st = stageOf(b); s += st === 'seed' ? `<circle cx="${x}" cy="${y - 2}" r="4" fill="#6b4226"/>` : st === 'ready' ? `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="24">${V.ITEMS[b.crop].e}</text>` : `<g transform="translate(${x} ${y}) scale(.4)">${plant(b.crop, st, false)}</g>`; }
      });
      return s;
    },
    onNewDay(zs, ctx) {
      const news = [];
      zs.beds.forEach((b, i) => {
        if (!b.crop || isReady(b)) return;
        const watered = b.wateredDay && V.daysBetween(b.wateredDay, ctx.dates[0]) === 1;
        let adv = (b.first || watered) ? 1 : 0;
        adv += Math.min(ctx.rainDays, ctx.days - adv);
        b.first = false;
        const before = stageOf(b);
        b.stage = Math.min(CROPS[b.crop].stages.length - 1, b.stage + adv);
        const after = stageOf(b);
        if (after !== before) {
          const c = CROPS[b.crop];
          news.push(after === 'sprout' ? { vi: `Hạt ${c.vi} của con nảy mầm rồi!`, en: `Your ${c.en} seeds have sprouted!` }
            : after === 'flower' ? { vi: `Cây ${c.vi} ra hoa rồi! Ong đến thăm đó.`, en: `The ${c.en} plant has flowers! Bees are visiting.` }
            : after === 'ready' ? { vi: `${c.vi[0].toUpperCase() + c.vi.slice(1)} đã chín rồi, mình đi hái nha!`, en: `The ${c.en} is ready to pick!` }
            : { vi: `Cây ${c.vi} có thêm lá mới!`, en: `The ${c.en} plant grew new leaves!` });
        }
        if (stageOf(b) !== 'seed' && !isReady(b)) {
          if (V.hash('wd' + i + ctx.today) < 0.45) b.weeds = Math.min(3, b.weeds + 1);
          if (b.stage >= 2 && V.hash('ct' + i + ctx.today) < 0.3) b.cat = true;
        }
      });
      // sâu đưa ra lá → kén → bướm
      let fly = 0;
      zs.bugs = zs.bugs.filter(bg => { if (V.daysBetween(bg.d, ctx.today) >= 2) { fly++; return false; } return true; });
      if (fly) { zs.butterflies = Math.min(5, zs.butterflies + fly); news.push({ vi: 'Chú sâu con đưa ra lá đã thành bướm rồi! Ra vườn xem nha.', en: 'The caterpillar you moved has turned into a butterfly! Come see.' }); }
      else if (zs.bugs.some(bg => V.daysBetween(bg.d, ctx.today) === 1)) news.push({ vi: 'Chú sâu trên lá đã cuộn mình thành cái kén.', en: 'The caterpillar on the leaf has wrapped itself in a cocoon.' });
      if (!zs.tree.day) zs.tree.day = ctx.today;
      if (zs.tree.fruits < 3 && V.daysBetween(zs.tree.day, ctx.today) >= 3) { zs.tree.fruits = 5; zs.tree.day = ctx.today; news.push({ vi: 'Cây khế ra quả mới rồi!', en: 'The starfruit tree has new fruit!' }); }
      return news;
    },
    needs(zs) {
      if (zs.beds.some(isReady)) return { vi: 'Có rau chín trong vườn kìa, mình đi hái nha!', en: "Something is ripe in the garden. Let's pick it!" };
      if (zs.beds.some(thirsty)) return { vi: 'Cây trong vườn đang khát nước, mình đi tưới nha.', en: 'The garden plants are thirsty. Let\'s water them.' };
      if (!zs.beds.some(b => b.crop)) return { vi: 'Vườn còn đất trống, mình gieo hạt nha!', en: "The garden is empty. Let's plant some seeds!" };
      return null;
    },
    open(box, K) {
      const zs = V.zs('vuon');
      let svg, praised = false;
      if (!zs.tree.day) zs.tree.day = V.today();
      if (V.weather() === 'rain') zs.beds.forEach(b => { if (b.crop && !isReady(b)) b.wateredDay = V.today(); });
      const ladybug = V.hash('lb' + V.today()) < 0.4 && zs.ladyDay !== V.today() && zs.beds.some(b => b.crop && b.stage >= 2);
      const draw = () => {
        box.innerHTML = '';
        let s = zoneSky() + ART.ground(300, '#9ad46f', '#86c45e');
        s += ART.tree(890, 380, 0.85, { fruit: '#ffd84a', kind: 'khe', n: Math.min(zs.tree.fruits, 8), id: 'khe' });
        s += `<g transform="translate(${LEAF[0]} ${LEAF[1]})"><path d="M-70 10 Q-10 -60 70 -10 Q10 50 -70 10 Z" fill="#5fbf4a"/><path d="M-60 8 Q0 -10 60 -8" stroke="#3f9a2e" stroke-width="3" fill="none"/></g>`;
        zs.bugs.forEach((bg, i) => { const age = V.daysBetween(bg.d, V.today()); s += age >= 1 ? `<g transform="translate(${LEAF[0] - 30 + i * 26} ${LEAF[1] - 6})"><ellipse cx="0" cy="0" rx="9" ry="14" fill="#c9b27a" stroke="#9a8450" stroke-width="2"/></g>` : `<g transform="translate(${LEAF[0] - 20 + i * 30} ${LEAF[1] - 2}) scale(.8)">${caterpillar()}</g>`; });
        BEDS.forEach(([x, y], i) => {
          const b = zs.beds[i];
          s += `<g class="vf-bed" data-i="${i}"><rect x="${x - 105}" y="${y - 22}" width="210" height="46" rx="20" fill="#8a5a34"/><path d="M${x - 90} ${y - 4} h180 M${x - 90} ${y + 8} h180" stroke="#7a4c2a" stroke-width="3"/>`;
          if (b.hole && !b.crop) s += [-60, 0, 60].map(dx => `<ellipse cx="${x + dx}" cy="${y - 4}" rx="16" ry="7" fill="#4a2c16"/>`).join('');
          if (b.crop) {
            const st = stageOf(b), dry = thirsty(b) && st !== 'seed';
            s += [-60, 0, 60].map(dx => `<g transform="translate(${x + dx} ${y - 4}) scale(.78)">${plant(b.crop, st, dry)}</g>`).join('');
            s += `<g transform="translate(${x + 92} ${y - 30})"><rect x="-2" y="0" width="4" height="30" fill="#9a6a3e"/><rect x="-16" y="-24" width="32" height="26" rx="5" fill="#fff"/><text x="0" y="-4" text-anchor="middle" font-size="18">${V.ITEMS[b.crop].e}</text></g>`;
            if (thirsty(b)) s += `<g class="pulse-g"><path d="M${x} ${y - 112} q-12 16 0 24 q12 -8 0 -24 Z" fill="#4fa3ff"/></g>`;
          }
          s += `<rect class="vf-bedhit hit" data-i="${i}" x="${x - 110}" y="${y - 130}" width="220" height="160" fill="transparent"/>`;
          if (b.crop) for (let w = 0; w < b.weeds; w++) s += `<g class="vf-weed hit" data-b="${i}">${weed(x - 80 + w * 70, y + 18)}<rect x="${x - 98 + w * 70}" y="${y - 20}" width="36" height="42" fill="transparent"/></g>`;
          s += '</g>';
          if (b.crop && b.cat) s += `<g class="vf-cat" data-b="${i}" transform="translate(${x + 30} ${y - 44})"><rect x="-56" y="-30" width="72" height="44" fill="transparent"/>${caterpillar()}</g>`;
        });
        const ladyBed = ladybug ? zs.beds.findIndex(b => b.crop && b.stage >= 2) : -1;
        if (ladyBed >= 0) { const [x, y] = BEDS[ladyBed]; s += `<g id="lady" class="hit"><circle cx="${x - 30}" cy="${y - 60}" r="18" fill="transparent"/><ellipse cx="${x - 30}" cy="${y - 60}" rx="10" ry="8" fill="#e63946"/><path d="M${x - 30} ${y - 68} v16" stroke="#2b2238" stroke-width="2"/><circle cx="${x - 34}" cy="${y - 62}" r="2" fill="#2b2238"/><circle cx="${x - 26}" cy="${y - 57}" r="2" fill="#2b2238"/><circle cx="${x - 22}" cy="${y - 66}" r="4" fill="#2b2238"/></g>`; }
        for (let i = 0; i < zs.butterflies; i++) s += butterfly(140 + i * 150, 150 + (i % 2) * 60, i);
        s += `<g id="can" transform="translate(770 250)"><g><rect x="-60" y="-40" width="120" height="110" fill="transparent"/><path d="M-26 -20 h44 v42 q0 10 -10 10 h-24 q-10 0 -10 -10 Z" fill="#4fa3ff"/><path d="M18 -10 L46 -30" stroke="#4fa3ff" stroke-width="8" stroke-linecap="round"/><path d="M42 -38 l10 4 l-4 10 Z" fill="#2f80db"/><path d="M-26 -12 q-18 0 -18 14 q0 12 18 12" stroke="#2f80db" stroke-width="6" fill="none"/><text x="-4" y="12" text-anchor="middle" font-size="16">💧</text></g></g>`;
        s += rainOver() + nightShade();
        svg = K.svg(box, s);
        bind();
      };
      const water = i => {
        const b = zs.beds[i];
        if (!b.crop || isReady(b)) return;
        const [x, y] = BEDS[i];
        svg.insertAdjacentHTML('beforeend', `<g class="vf-drops" pointer-events="none">${[-70, -35, 0, 35, 70].map((dx, k) => `<path d="M${x + dx} ${y - 90} q-5 8 0 12 q5 -4 0 -12 Z" fill="#4fa3ff" style="animation-delay:${k * 0.08}s"/>`).join('')}</g>`);
        if (b.wateredDay === V.today()) return;
        b.wateredDay = V.today(); V.save();
        K.noise(0.5, 0.07, 1800);
        V.log('water', 'tưới cây ' + CROPS[b.crop].vi, 'watered the ' + CROPS[b.crop].en);
        if (!praised) { praised = true; say(`Con tưới cẩn thận quá! Cây ${CROPS[b.crop].vi} uống nước rồi. Con tưới hôm nay thì mai cây lớn thêm.`, `You watered so carefully! The ${CROPS[b.crop].en} had a drink. Water it today and it grows more tomorrow.`); }
      };
      const harvest = (i, ev) => {
        const b = zs.beds[i], c = b.crop, n = CROPS[c].n;
        const [x, y] = BEDS[i];
        const g = K.$(`.vf-bed[data-i="${i}"]`, svg);
        if (g) g.insertAdjacentHTML('beforeend', `<g class="vf-pull" pointer-events="none"><text x="${x}" y="${y - 40}" text-anchor="middle" font-size="64">${V.ITEMS[c].e}</text></g>`);
        K.sfx.pop();
        V.gain(c, n, ev);
        V.log('garden', 'hái ' + CROPS[c].vi + ' trong vườn', 'picked ' + CROPS[c].en + ' from the garden');
        Object.assign(b, { crop: null, stage: 0, hole: 0, wateredDay: null, first: false, weeds: 0, cat: false });
        V.save();
        const lines = { cai: ['Con hái được rau cải xanh mướt!', 'You picked fresh green leaves!'], carot: ['Củ cà rốt lớn dưới đất đó! Mình ăn phần rễ của cây cà rốt.', 'Carrots grow under the ground! We eat the root of the carrot plant.'], cachua: ['Cà chua đỏ mọng! Quả cà chua lớn lên từ bông hoa.', 'Juicy red tomatoes! Each tomato grew from a flower.'], bingo: ['Quả bí ngô to quá! Bên trong có thật nhiều hạt để gieo tiếp.', 'What a big pumpkin! It is full of seeds to plant again.'], dua: ['Dưa hấu to tròn! Giống quả dưa của Mai An Tiêm đó.', 'A big round watermelon, just like in the Mai An Tiem story!'] }[c];
        say(lines[0], lines[1]);
        K.later(() => { if (svg.isConnected) draw(); }, 1400);
      };
      const pickSeed = i => {
        const ov = K.el('div', 'overlay');
        ov.innerHTML = `<div class="panel vf-seeds"><h2>${L('Con chọn hạt giống nào?', 'Which seeds?')}</h2><div class="pk">${Object.keys(CROPS).map(k => `<button class="pkt" data-k="${k}" style="--pk:${CROPS[k].pk}"><span>${V.ITEMS[k].e}</span>${K.esc(L('Hạt ' + CROPS[k].vi, CROPS[k].en[0].toUpperCase() + CROPS[k].en.slice(1)))}<small>${CROPS[k].stages.length - 1} ${L('ngày', 'days')}</small></button>`).join('')}</div></div>`;
        document.getElementById('fx').appendChild(ov);
        K.say(L('Con chọn hạt giống nào?', 'Which seeds would you like to plant?'));
        K.$$('.pkt', ov).forEach(p => K.tap(p, async () => {
          ov.remove();
          const k = p.dataset.k, b = zs.beds[i];
          Object.assign(b, { crop: k, stage: 0, hole: 0, wateredDay: V.today(), first: true, weeds: 0, cat: false });
          V.save();
          V.log('garden', 'gieo hạt ' + CROPS[k].vi, 'planted ' + CROPS[k].en + ' seeds');
          draw();
          const [x, y] = BEDS[i];
          svg.insertAdjacentHTML('beforeend', `<g class="vf-drop" pointer-events="none">${[-60, 0, 60].map(dx => `<ellipse cx="${x + dx}" cy="${y - 8}" rx="4" ry="3" fill="#e9d39a"/>`).join('')}</g>`);
          K.sfx.pop();
          if (once(zs, 'askSeed')) await V.ask({ q: L('Con đoán xem, hạt giống cần gì để nảy mầm?', 'Guess: what does a seed need to sprout?'), options: [{ emoji: '💧', label: L('Nước', 'Water') }, { emoji: '🍬', label: L('Kẹo', 'Candy') }, { emoji: '🧸', label: L('Đồ chơi', 'Toys') }], answer: 0 });
          water(i);
          say(`Hạt giống cần nước và hơi ấm để nảy mầm. Mình gieo hạt ${CROPS[k].vi} và tưới nước rồi. Ngày mai quay lại, hạt sẽ nảy mầm đó!`, `Seeds need water and warmth to sprout. We planted ${CROPS[k].en} seeds and watered them. Come back tomorrow and they will have sprouted!`);
        }));
      };
      const bind = () => {
        K.$$('.vf-bedhit', svg).forEach(h => K.tap(h, ev => {
          const i = +h.dataset.i, b = zs.beds[i];
          if (!b.crop) {
            if (!b.hole) {
              b.hole = 1; V.save(); K.noise(0.25, 0.08, 500); draw();
              if (V.hash('worm' + i + V.today()) < 0.35 && once(zs, 'worm' + V.today())) {
                const [x, y] = BEDS[i];
                svg.insertAdjacentHTML('beforeend', `<g class="vf-worm" pointer-events="none"><path d="M${x - 30} ${y + 6} q10 -14 20 0 q10 14 20 0 q10 -14 20 0" stroke="#e48a8a" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="${x + 30}" cy="${y + 4}" r="2" fill="#2b2238"/></g>`);
                say('Ồ, có một chú giun đất! Giun đào đường trong đất, giúp đất tơi xốp cho cây dễ lớn.', 'Oh, an earthworm! Worms dig tunnels that make the soil soft, so plants grow easily.');
                K.later(() => svg.isConnected && pickSeed(i), 3800);
              } else pickSeed(i);
            } else pickSeed(i);
            return;
          }
          if (isReady(b)) return harvest(i, ev);
          const st = stageOf(b), c = CROPS[b.crop];
          if (st === 'flower') return say('Ong đến hút mật và mang phấn hoa đi. Nhờ vậy bông hoa biến thành quả đó!', 'Bees drink nectar and carry pollen. That helps the flowers turn into fruit!');
          if (st === 'sprout' && once(zs, 'roots')) return say('Nhìn kìa, dưới đất có rễ trắng! Hạt nảy mầm thì rễ mọc trước, rồi mới tới lá.', 'Look, white roots under the soil! When a seed sprouts, roots grow first, then leaves.');
          if (thirsty(b)) return say(`Cây ${c.vi} đang khát nước. Con kéo bình tưới qua đây nha.`, `The ${c.en} is thirsty. Drag the watering can over here.`);
          const left = c.stages.length - 1 - b.stage;
          say(`Cây ${c.vi} đang lớn, còn ${V.num(left)} ngày nữa là hái được. Con tưới nước thì mai cây lớn tiếp.`, `The ${c.en} is growing. ${V.num(left)[0].toUpperCase() + V.num(left).slice(1)} more day${left > 1 ? 's' : ''} until we can pick it. Water it and it grows again tomorrow.`);
        }));
        K.$$('.vf-weed', svg).forEach(w => K.tap(w, () => {
          const b = zs.beds[+w.dataset.b]; b.weeds = Math.max(0, b.weeds - 1); V.save();
          w.remove(); K.sfx.pop();
          V.log('weed', 'nhổ cỏ dại trong vườn', 'pulled weeds in the garden');
          if (once(zs, 'weedfact')) say('Cỏ dại giành nước và đất của rau. Con nhổ cỏ kỹ nên rau có chỗ lớn.', 'Weeds take water and soil from the vegetables. You pulled them, so the plants have room to grow.');
        }));
        K.$$('.vf-cat', svg).forEach(g => {
          K.drag(g, svg, {
            onDrop: (x, y, p) => {
              if (dist(p.x, p.y, LEAF[0], LEAF[1]) < 110) {
                zs.beds[+g.dataset.b].cat = false; zs.bugs.push({ d: V.today() }); V.save();
                say('Sâu cũng cần ăn. Mình cho sâu ở trên lá ngoài này, để rau của mình lớn. Con đoán xem, sau này sâu sẽ thành gì?', 'Caterpillars need food too. It can live on this leaf, so our vegetables can grow. Guess what it will become one day?');
                K.later(() => svg.isConnected && draw(), 300);
                return true;
              }
              say('Con mang chú sâu ra cái lá to bên phải nha.', 'Carry the caterpillar to the big leaf on the right.');
              return false;
            },
          });
        });
        const lady = K.$('#lady', svg);
        if (lady) K.tap(lady, () => { zs.ladyDay = V.today(); V.save(); lady.remove(); say('Con tìm thấy bọ rùa! Bọ rùa ăn những con rệp nhỏ, nên bọ rùa là bạn của vườn rau.', 'You found a ladybug! Ladybugs eat tiny aphids, so they are friends of the garden.'); });
        K.$$('#khe .fruit', svg).forEach(f => K.tap(f, ev => {
          if (zs.tree.fruits <= 0) return;
          f.remove(); zs.tree.fruits--; zs.tree.day = V.today(); V.save();
          V.gain('khe', 1, ev);
          if (once(zs, 'khefact')) say('Quả khế có năm cánh, cắt ra giống ngôi sao! Giống cây khế trong chuyện Ăn khế trả vàng đó.', 'Starfruit has five ridges. Cut it and it looks like a star, just like the tree in the Starfruit story!');
          else if (!zs.tree.fruits) say('Hái hết khế rồi. Vài ngày nữa cây sẽ ra quả mới.', 'All picked! The tree will grow new fruit in a few days.');
        }));
        const can = K.$('#can', svg);
        K.drag(can, svg, {
          onMove: (x, y, p) => { BEDS.forEach(([bx, by], i) => { if (Math.abs(p.x - bx) < 110 && p.y > by - 150 && p.y < by + 20) water(i); }); },
          onDrop: () => { K.later(() => svg.isConnected && draw(), 700); return false; },
        });
      };
      draw();
      if (V.weather() === 'rain' && zs.beds.some(b => b.crop) && once(zs, 'rain' + V.today())) say('Hôm nay trời mưa, mưa đã tưới cây giúp mình rồi! Không cần tưới nữa đâu.', 'It rained today, so the rain watered the plants for us! No need to water.');
      else if (once(zs, 'intro')) say('Đây là vườn rau. Con chạm vào luống đất để đào lỗ và gieo hạt nha.', 'This is the garden. Tap a garden bed to dig and plant seeds.');
      else if (zs.butterflies && once(zs, 'bfly' + V.today())) say('Nhìn kìa, những chú bướm bay quanh vườn! Bướm lớn lên từ những chú sâu con đó.', 'Look at the butterflies! They grew from little caterpillars.');
      idleHint(box, () => {
        if (zs.beds.some(isReady)) return L('Con chạm vào cây đã chín để hái nha.', 'Tap a ripe plant to pick it.');
        if (zs.beds.some(thirsty)) return L('Con kéo bình tưới màu xanh qua cây có giọt nước nha.', 'Drag the blue watering can over the plants with a water drop.');
        if (zs.beds.some(b => !b.crop)) return L('Con chạm vào luống đất trống để gieo hạt nha.', 'Tap an empty bed to plant seeds.');
        return null;
      });
    },
  });

  K.$('head').insertAdjacentHTML('beforeend', `<style>
    svg .vf-chew { animation: vfchew .25s 6; transform-box: fill-box; transform-origin: right center; }
    @keyframes vfchew { 50% { transform: rotate(-2deg) translateY(2px); } }
    svg .vf-happy { animation: bob 1.2s ease-in-out infinite; transform-box: fill-box; transform-origin: bottom center; }
    svg .vf-splash circle { animation: vfsplash .9s ease-out forwards; }
    @keyframes vfsplash { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(-70px); opacity: 0; } }
    svg .vf-drops path { animation: vfdrop .6s ease-in forwards; }
    @keyframes vfdrop { from { transform: translateY(-30px); opacity: 0; } 60% { opacity: 1; } to { transform: translateY(60px); opacity: 0; } }
    svg .vf-drop ellipse { animation: vfseed .5s ease-in; }
    @keyframes vfseed { from { transform: translateY(-80px); } }
    svg .vf-pull { animation: vfpull 1.2s ease-out forwards; }
    @keyframes vfpull { 0% { transform: translateY(20px); } 40% { transform: translateY(-40px); } 100% { transform: translateY(-120px); opacity: 0; } }
    svg .vf-bee { animation: vfbee 1.6s ease-in-out infinite; }
    @keyframes vfbee { 25% { transform: translate(8px, -6px); } 50% { transform: translate(0, -10px); } 75% { transform: translate(-8px, -4px); } }
    svg .vf-fly { animation: vffly 7s ease-in-out infinite alternate; }
    @keyframes vffly { 33% { transform: translate(60px, -30px); } 66% { transform: translate(120px, 20px); } 100% { transform: translate(40px, 40px); } }
    svg .vf-wings { animation: vfwing .25s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
    @keyframes vfwing { to { transform: scaleX(.4); } }
    svg .vf-crack { animation: wig .4s 4; transform-box: fill-box; transform-origin: center bottom; }
    svg .vf-worm { animation: fade .5s; }
    .vf-seeds { text-align: center; width: min(760px, 94vw); }
    .vf-seeds .pk { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; }
    .pkt { width: 124px; padding: 12px 6px; border-radius: 20px; background: #fff; border: 4px solid var(--pk); font-weight: 900; font-size: 16px; display: flex; flex-direction: column; align-items: center; gap: 4px; box-shadow: 0 5px 0 var(--pk); }
    .pkt span { font-size: 48px; } .pkt small { color: var(--ink2); font-weight: 800; }
  </style>`);
})();
