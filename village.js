'use strict';
/* Làng của Pony — thế giới của bé: ruộng lúa, vườn, chuồng gà, bãi cỏ, bếp.
   Cây lớn theo NGÀY THẬT (hôm nay gieo, mai mở app thấy nảy mầm). Không điểm, không chuỗi ngày —
   phần thưởng nằm trong làng (cây ra quả, gà con nở, hoa trước nhà). Anh Khoai gợi ý, bé tự chọn.
   File này = lõi: ngày/thời tiết, kho đồ, anh Khoai, nhiệm vụ ngoài đời, câu hỏi bữa tối.
   Các khu (zone) đăng ký bằng VIL.zone({...}) ở village-*.js. */

const VIL = (() => {
  const K = KP, S = KP.S;
  const NUMV = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'];
  const NUME = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const num = n => L(NUMV[n] ?? String(n), NUME[n] ?? String(n));

  /* ---------------- trạng thái ---------------- */
  const fresh = () => ({ v: 1, firstDay: null, lastDay: null, visits: 0, dayOffset: 0, inv: { thoc: 6 }, zones: {}, log: [], flowers: 0, mission: null, rainbowDay: null, decoSeen: {}, intro: false });
  S.village = Object.assign(fresh(), S.village || {});
  const st = S.village;
  const save = () => K.save();

  /* ---------------- ngày & thời tiết ---------------- */
  const pad = n => String(n).padStart(2, '0');
  const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const now = () => new Date(Date.now() + (st.dayOffset || 0) * 864e5);
  const today = () => dkey(now());
  const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; // FNV + trộn bit (ngày liền nhau ra số khác hẳn)
  /** thời tiết của 1 ngày (cố định theo ngày): 'sun' | 'cloud' | 'rain' */
  const weather = (d = today()) => { const r = hash('w' + d); return r < 0.25 ? 'rain' : r < 0.45 ? 'cloud' : 'sun'; };
  const hour = () => new Date().getHours();
  const isNight = () => { const h = hour(); return h >= 19 || h < 6; };
  const isEvening = () => { const h = hour(); return h >= 17 && h < 19; };

  /* ---------------- kho đồ ---------------- */
  const ITEMS = {
    thoc: { e: '🌾', vi: 'thóc', en: 'paddy rice', unit: ['bó', 'bundles'] },
    gao: { e: '🍚', vi: 'gạo', en: 'rice grains', unit: ['bao', 'bags'] },
    com: { e: '🍙', vi: 'cơm', en: 'cooked rice', unit: ['chén', 'bowls'] },
    trung: { e: '🥚', vi: 'trứng', en: 'eggs', unit: ['quả', ''] },
    co: { e: '🌿', vi: 'cỏ', en: 'grass', unit: ['bó', 'bundles'] },
  };
  /** item(key, emoji, vi, en, unit=['quả','']) — khai báo món mới (rau, quả…) */
  const item = (k, e, vi, en, unit = ['quả', '']) => { ITEMS[k] = { e, vi, en, unit }; };
  const itemName = (k, n) => { const it = ITEMS[k] || { vi: k, en: k, unit: ['', ''] }; return n == null ? L(it.vi, it.en) : L(`${num(n)} ${it.unit[0]} ${it.vi}`.replace(/\s+/g, ' '), `${num(n)} ${it.unit[1] ? it.unit[1] + ' of ' : ''}${it.en}`.replace(/\s+/g, ' ')); };
  const inv = {
    count: k => st.inv[k] || 0,
    add(k, n = 1) { st.inv[k] = (st.inv[k] || 0) + n; save(); refreshBasket(); },
    take(k, n = 1) { if ((st.inv[k] || 0) < n) return false; st.inv[k] -= n; save(); refreshBasket(); return true; },
  };
  /** gain(key, n, ev?) — thêm vào giỏ, có hiệu ứng bay emoji tại chỗ chạm */
  function gain(k, n = 1, ev) {
    inv.add(k, n); K.sfx.good();
    const r = ev && ev.clientX != null ? { x: ev.clientX, y: ev.clientY } : { x: innerWidth / 2, y: innerHeight / 2 };
    K.burst(r.x, r.y, (ITEMS[k] || {}).e || '⭐', Math.min(6, 2 + n));
    const b = basketBtn && basketBtn.isConnected ? basketBtn : null;
    if (b) { b.classList.remove('got'); void b.offsetWidth; b.classList.add('got'); }
  }

  /* ---------------- nhật ký (để nhắc lại hôm qua + câu hỏi bữa tối) ---------------- */
  /** log(tag, vi, en) — ghi việc bé vừa làm. tag dùng chọn câu hỏi bữa tối: 'rice-plant', 'harvest', 'cook', 'egg', 'hatch', 'garden', 'water', 'grass', 'weed', 'mission'… */
  function log(tag, vi, en) {
    st.log.push({ d: today(), tag, vi, en: en || vi });
    if (st.log.length > 80) st.log.splice(0, st.log.length - 80);
    save();
  }

  /* ---------------- khu (zone) ---------------- */
  const ZONES = [];
  /** zone({ id, title, emoji, hub:{x,y,w,h} (vùng chạm trên bản đồ 1000×600), init()→trạng thái ban đầu,
             hubArt(zs)→SVG vẽ trên bản đồ, onNewDay(zs, {days, today, weather, dates})→[{vi,en}] tin cho anh Khoai,
             needs(zs)→{vi,en}|null gợi ý việc cần làm, open(stage, K, V) màn hình khu }) */
  function zone(z) { ZONES.push(z); }
  const zs = id => { const z = ZONES.find(z => z.id === id); if (!st.zones[id]) st.zones[id] = z && z.init ? z.init() : {}; return st.zones[id]; };

  /* ---------------- sang ngày mới ---------------- */
  let news = [];
  function rollDay() {
    const t = today();
    if (!st.firstDay) { st.firstDay = t; st.lastDay = t; st.visits = 1; save(); return; }
    if (st.lastDay === t) return;
    const days = Math.max(1, Math.min(7, daysBetween(st.lastDay, t)));
    const dates = Array.from({ length: days }, (_, i) => dkey(new Date(new Date(st.lastDay + 'T12:00').getTime() + (i + 1) * 864e5)));
    news = [];
    ZONES.forEach(z => { try { const m = z.onNewDay && z.onNewDay(zs(z.id), { days, today: t, weather: weather(t), dates, rainDays: dates.filter(d => weather(d) === 'rain').length }); if (m) news.push(...[].concat(m)); } catch (e) { console.error(e); } });
    st.prevDay = st.lastDay; st.lastDay = t; st.visits++; save();
  }

  /* ---------------- anh Khoai ---------------- */
  let bubbleEl = null, stageEl = null;
  /** khoai(text, {onend}) — anh Khoai nói (bong bóng chữ + giọng) */
  function khoai(text, o = {}) {
    if (!stageEl) return;
    if (!bubbleEl || !bubbleEl.isConnected) { bubbleEl = K.el('div', 'vil-bubble'); stageEl.appendChild(bubbleEl); }
    bubbleEl.innerHTML = `<span class="kh">${khoaiFace()}</span><p>${K.esc(text)}</p>`;
    bubbleEl.classList.remove('show'); void bubbleEl.offsetWidth; bubbleEl.classList.add('show');
    K.tap(bubbleEl, () => K.say(text));
    K.say(text, { onend: o.onend });
  }
  const khoaiFace = () => `<svg viewBox="-50 -200 100 100" width="54" height="54">${ART.person({ hair: 'topknot', style: 'nau', top: '#8a5a34', skin: 'tan', mood: 'happy' })}</svg>`;
  const khoaiArt = (x, y, s = 1, mood = 'smile', arms = 'wave') => ART.person({ x, y, s, hair: 'topknot', style: 'nau', top: '#8a5a34', skin: 'tan', mood, arms, id: 'khoai' });
  const ponyArt = (x, y, s = 1, o = {}) => ART.person(Object.assign({ x, y, s, hair: 'pigtails', style: 'dress', top: '#ff8fc0', mood: 'happy' }, o));

  /** ask({q, options:[{label, emoji}], answer, explain, onDone}) — "Con đoán xem…": hỏi đoán TRƯỚC rồi mới cho xem */
  function ask(o) {
    return new Promise(res => {
      const ov = K.el('div', 'overlay vil-ask');
      ov.innerHTML = `<div class="panel"><div class="ask-q">🤔 ${K.esc(o.q)}</div><div class="ask-opts">${o.options.map((p, i) => `<button class="ask-o" data-i="${i}"><span>${p.emoji || ''}</span>${K.esc(p.label)}</button>`).join('')}</div></div>`;
      document.getElementById('fx').appendChild(ov);
      K.say(o.q);
      K.$$('.ask-o', ov).forEach(b => K.tap(b, () => {
        const i = +b.dataset.i, right = o.answer == null || i === o.answer;
        b.classList.add(right ? 'right' : 'try');
        if (right) { K.sfx.good(); K.later(() => { ov.remove(); if (o.explain) khoai(o.explain); res(i); }, 600); }
        else { K.sfx.oops(); K.say(o.retry || L('Hmm, con thử lại xem!', 'Hmm, try again!')); }
      }));
    });
  }

  /* ---------------- nhiệm vụ ngoài đời ---------------- */
  const MISSIONS = [
    ['Con giúp mẹ vo gạo nấu cơm nhé.', 'Help mum wash the rice before cooking.', '🍚'],
    ['Con gieo một hạt đậu vào ly có bông gòn ướt, đặt gần cửa sổ.', 'Put a bean seed in a cup with wet cotton, near the window.', '🫘'],
    ['Con tưới cây trong nhà mình nhé.', 'Water a plant at home.', '🪴'],
    ['Con đếm xem trong tủ lạnh có mấy quả trứng.', 'Count how many eggs are in the fridge.', '🥚'],
    ['Con ra ngoài nhìn trời: hôm nay có mây không? Mây hình gì?', 'Look at the sky: are there clouds? What shapes?', '☁️'],
    ['Con tìm 3 chiếc lá có hình dạng khác nhau.', 'Find 3 leaves with different shapes.', '🍃'],
    ['Con nếm thử chanh và đường: cái nào chua, cái nào ngọt?', 'Taste lemon and sugar: which is sour, which is sweet?', '🍋'],
    ['Con giúp ba mẹ dọn chén sau bữa ăn.', 'Help clear the bowls after a meal.', '🥢'],
    ['Con thả một chiếc lá và một hòn sỏi vào chậu nước: cái nào nổi?', 'Drop a leaf and a pebble in water: which one floats?', '💧'],
    ['Con soi gương và đếm răng của mình.', 'Look in the mirror and count your teeth.', '🦷'],
    ['Tối nay con ra ban công tìm Mặt Trăng nhé.', 'Tonight, look for the Moon from the window.', '🌙'],
    ['Con nhảy lò cò 10 cái rồi đặt tay lên ngực nghe tim đập.', 'Hop 10 times, then feel your heart beating.', '❤️'],
    ['Con tìm một con kiến hoặc con bọ và quan sát nó đi đâu.', 'Find an ant or a bug and watch where it goes.', '🐜'],
    ['Con kể lại cho ba mẹ nghe một câu chuyện cổ tích.', 'Tell mum or dad a folk tale.', '📖'],
    ['Con cùng mẹ đi chợ và đếm có mấy loại rau.', 'Go to the market and count the kinds of vegetables.', '🥬'],
    ['Con để một cục nước đá ngoài nắng và một cục trong bóng râm: cục nào tan trước?', 'Put one ice cube in the sun and one in the shade: which melts first?', '🧊'],
    ['Con chăm sóc ly hạt đậu: hôm nay có rễ chưa?', 'Check your bean cup: are there roots yet?', '🌱'],
    ['Con ôm ba mẹ và nói "Con thương ba mẹ".', 'Give mum and dad a hug and say "I love you".', '🤗'],
  ];
  const missionToday = () => MISSIONS[Math.floor(hash('m' + today()) * MISSIONS.length)];
  const missionDone = () => st.mission && st.mission.d === today();
  function showMission() {
    const m = missionToday(), done = missionDone();
    const ov = K.el('div', 'overlay');
    ov.innerHTML = `<div class="winbox vil-mission"><div class="sticker">${m[2]}</div><h2>${L('Việc của con hôm nay', "Today's real-world job")}</h2><p class="mtext">${K.esc(L(m[0], m[1]))}</p>
      ${done ? `<p>🌸 ${L('Con làm xong rồi! Một bông hoa đã nở trước nhà.', 'Done! A flower bloomed by the house.')}</p>` : `<button class="btn sm hold">${L('Ba mẹ: giữ nút khi con làm xong', 'Parents: hold when done')}</button>`}
      <div class="row"><button class="btn ok col-mint">👍 ${L('Được rồi', 'OK')}</button></div></div>`;
    document.getElementById('fx').appendChild(ov);
    K.say(L(m[0], m[1]));
    K.tap(K.$('.ok', ov), () => ov.remove());
    const b = K.$('.hold', ov);
    if (b) {
      let t;
      b.addEventListener('pointerdown', () => { b.classList.add('holding'); t = setTimeout(() => { ov.remove(); completeMission(); }, 1000); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { clearTimeout(t); b.classList.remove('holding'); }));
    }
  }
  function completeMission() {
    st.mission = { d: today() }; st.flowers = (st.flowers || 0) + 1;
    log('mission', 'làm việc ngoài đời: ' + missionToday()[0], 'did a real-world job: ' + missionToday()[1]);
    K.sfx.magic(); K.confetti(40); renderHub();
    khoai(L(`${S.name} đã giúp được việc thật rồi! Mỗi việc tốt ngoài đời, một bông hoa nở trước nhà mình.`, `${S.name}, you helped for real! For every good thing you do, a flower blooms by our house.`));
  }

  /* ---------------- câu hỏi bữa tối (cho ba mẹ) ---------------- */
  const DINNER = {
    'rice-plant': ['Hỏi con: Cây lúa cần gì để lớn?', 'Ask: What does a rice plant need to grow?'],
    harvest: ['Hỏi con: Hạt thóc biến thành chén cơm qua những bước nào?', 'Ask: How does a rice grain become a bowl of rice?'],
    cook: ['Hỏi con: Hôm nay con nấu cơm mời ai? Vì sao phải cho nước vào nồi?', 'Ask: Who did you cook rice for? Why do we add water to the pot?'],
    egg: ['Hỏi con: Gà mái đẻ trứng ở đâu? Trứng nở ra con gì?', 'Ask: Where do hens lay eggs? What hatches from an egg?'],
    hatch: ['Hỏi con: Gà con ở trong trứng thì ăn gì để lớn?', 'Ask: How does a chick grow inside the egg?'],
    garden: ['Hỏi con: Hạt giống nảy mầm thì cái gì mọc ra trước, rễ hay lá?', 'Ask: When a seed sprouts, what comes out first — roots or leaves?'],
    water: ['Hỏi con: Nếu không tưới nước thì cây sẽ ra sao?', 'Ask: What happens to a plant with no water?'],
    grass: ['Hỏi con: Con trâu ăn gì? Trâu giúp nhà nông làm gì?', 'Ask: What does a buffalo eat? How does it help farmers?'],
    weed: ['Hỏi con: Vì sao phải nhổ cỏ dại trong ruộng?', 'Ask: Why do we pull weeds from the field?'],
    rain: ['Hỏi con: Mưa từ đâu ra? Cầu vồng có khi nào?', 'Ask: Where does rain come from? When do rainbows appear?'],
    mission: ['Hỏi con: Hôm nay con giúp được việc gì? Con thấy thế nào?', 'Ask: What did you help with today? How did it feel?'],
  };
  function dinnerQuestion() {
    const tags = [...new Set(st.log.filter(x => x.d === today()).map(x => x.tag))].filter(t => DINNER[t]);
    const t = tags.length ? tags[Math.floor(hash('q' + today()) * tags.length)] : 'water';
    return L(DINNER[t][0], DINNER[t][1]);
  }
  KP.parentHooks.push((box, close) => {
    const did = st.log.filter(x => x.d === today());
    const sec = K.el('div', 'vil-parent');
    sec.innerHTML = `<h3>🌾 ${L('Làng của', 'Village of')} ${K.esc(S.name)}</h3>
      <p><b>🍚 ${L('Câu hỏi bữa tối', 'Dinner question')}:</b> ${K.esc(dinnerQuestion())}</p>
      <p><b>📜 ${L('Việc ngoài đời hôm nay', "Today's real-world job")}:</b> ${K.esc(L(missionToday()[0], missionToday()[1]))} ${missionDone() ? '✅' : ''}</p>
      <p><b>📝 ${L('Hôm nay con đã', 'Today your child')}:</b> ${did.length ? did.slice(-6).map(x => K.esc(L(x.vi, x.en))).join(' · ') : L('chưa vào làng', 'has not visited yet')}</p>
      <div class="row"><button class="btn sm" id="vMission">✅ ${L('Con làm xong việc ngoài đời', 'Real-world job done')}</button>
      <button class="btn sm" id="vSkip">⏩ ${L('Thử: sang ngày mới', 'Test: next day')}</button></div>`;
    box.appendChild(sec);
    K.tap(K.$('#vMission', sec), () => { if (!missionDone()) { close(); completeMission(); } });
    K.tap(K.$('#vSkip', sec), () => { st.dayOffset = (st.dayOffset || 0) + 1; save(); close(); if (stageEl && stageEl.isConnected) enter(stageEl); });
  });

  /* ---------------- đồ trang trí mở khoá từ các bài học khác ---------------- */
  const DECO = [
    { key: 'tales/tretramdot', vi: 'Con nghe chuyện Cây tre trăm đốt nên làng mình có cây tre trăm đốt nè!', en: 'You heard the Hundred-Knot Bamboo story, so now our village has that bamboo!', art: () => ART.bamboo(960, 300, 9, { seg: 22, w: 16 }) },
    { key: 'sci/galileo', vi: 'Con học về Galileo nên trên mái nhà có kính viễn vọng để ngắm sao!', en: 'You learned about Galileo, so there is a telescope on the roof!', art: () => `<g transform="translate(560 200) rotate(-30)"><rect x="0" y="-8" width="60" height="16" rx="6" fill="#8a6a3a"/><rect x="56" y="-11" width="14" height="22" rx="4" fill="#c9a24a"/></g>` },
    { key: 'space/rocket', vi: 'Con phóng tên lửa rồi, nên có tên lửa đồ chơi trong sân!', en: 'You launched a rocket, so there is a toy rocket in the yard!', art: () => `<g transform="translate(610 430) scale(.5)"><path d="M0 -120 Q24 -90 24 -40 L24 0 L-24 0 L-24 -40 Q-24 -90 0 -120 Z" fill="#fff" stroke="#d9d6ea" stroke-width="3"/><circle cy="-60" r="10" fill="#4fa3ff"/><path d="M-24 -20 L-44 10 L-24 0 Z M24 -20 L44 10 L24 0 Z" fill="#ff7a6b"/></g>` },
    { key: 'tales/dauhau', vi: 'Con nghe chuyện Mai An Tiêm nên có dưa hấu cạnh ao!', en: 'You heard the Watermelon story, so there are watermelons by the pond!', art: () => ART.watermelon(450, 560, 0.5) + ART.watermelon(480, 566, 0.4) },
    { key: 'tales/rongtien', vi: 'Con nghe chuyện Con Rồng cháu Tiên nên có rồng bay trên trời!', en: 'You heard the Dragon and Fairy story, so a dragon flies in our sky!', art: () => `<g class="vil-fly">${ART.dragon({ x: 300, y: 120, s: 0.35 })}</g>` },
    { key: 'sci/curie', vi: 'Con học về Marie Curie nên nhà mình có phòng thí nghiệm nhỏ!', en: 'You learned about Marie Curie, so we have a tiny lab!', art: () => `<g transform="translate(400 300)"><path d="M-8 -30 h16 v14 l14 26 h-44 l14 -26 Z" fill="#9a7bff" stroke="#fff" stroke-width="2"/></g>` },
  ];

  /* ---------------- bản đồ làng (hub) ---------------- */
  let mapSvg = null, basketBtn = null, view = 'hub', curZone = null;
  function hubSky() {
    const w = weather(), night = isNight(), eve = isEvening();
    const kind = night ? 'night' : w === 'rain' ? 'storm' : eve ? 'sunset' : 'day';
    let s = ART.sky(kind);
    if (!night && w !== 'rain') s += ART.sun(880, eve ? 180 : 90, 44);
    if (night) s += ART.moon(870, 90, 36);
    if (w !== 'sun' && !night) s += ART.cloud(200, 90, 1.1) + ART.cloud(520, 70, 0.9, 'drift d2') + ART.cloud(760, 120, 0.8);
    else if (!night) s += ART.cloud(240, 100, 0.8);
    return s;
  }
  function rainLayer() {
    if (weather() !== 'rain' || st.rainbowDay === today()) return '';
    let r = '<g class="vil-rain">';
    for (let i = 0; i < 70; i++) r += `<path d="M${(i * 53) % 1000} ${(i * 37) % 600} l-6 18" stroke="#cfe6ff" stroke-width="3" stroke-linecap="round" style="animation-delay:${(i % 10) / 10}s"/>`;
    return r + '</g>';
  }
  const rainbow = () => st.rainbowDay === today() && !isNight() ? `<g opacity=".75" class="fadein">${['#ff4d4d', '#ff9a3d', '#ffd84a', '#5fd35a', '#4fa3ff', '#7a5cff'].map((c, i) => `<path d="M120 420 A380 300 0 0 1 880 420" stroke="${c}" stroke-width="12" fill="none" transform="translate(0 ${i * 12})"/>`).join('')}</g>` : '';
  function flowersArt() {
    let s = '';
    const n = Math.min(st.flowers || 0, 24), cols = ['#ff8fc0', '#ffc63d', '#ff7a6b', '#9a7bff', '#fff'];
    for (let i = 0; i < n; i++) s += ART.flower(400 + (i % 12) * 17, 372 + Math.floor(i / 12) * 14, cols[i % cols.length]);
    return s;
  }
  function renderHub() {
    if (view !== 'hub' || !stageEl || !stageEl.isConnected) return;
    const night = isNight();
    let s = hubSky();
    s += rainbow();
    s += ART.mountain(150, 300, 360, 170, '#8fc07a', '#77a964') + ART.mountain(820, 300, 420, 200, '#86b871', '#6e9f5c');
    s += ART.ground(290, '#9ad46f', '#86c45e');
    s += `<path d="M520 600 Q500 520 540 460 Q580 420 520 380" stroke="#e8d3a0" stroke-width="36" fill="none" stroke-linecap="round"/>`; // đường đất
    s += ART.house(500, 370, 0.95) + flowersArt();
    s += `<ellipse cx="455" cy="520" rx="60" ry="22" fill="#6cc4ee"/><ellipse cx="445" cy="514" rx="20" ry="5" fill="#bfe9ff"/>`; // ao nhỏ
    DECO.forEach(d => { if (S.done[d.key]) s += d.art(); });
    ZONES.forEach(z => {
      const h = z.hub;
      s += `<g class="vil-zone" data-zone="${z.id}">${z.hubArt ? z.hubArt(zs(z.id)) : ''}<rect class="hit" x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" rx="20" fill="transparent"/>
        <g transform="translate(${h.x + h.w / 2} ${h.y + (h.labelY ?? -6)})"><rect x="-70" y="-18" width="140" height="32" rx="16" fill="#ffffffd9"/><text text-anchor="middle" y="5" font-size="18" font-weight="900" fill="#3a2d5f">${z.emoji} ${K.esc(z.title)}</text></g>
        ${z.needs && z.needs(zs(z.id)) ? `<g class="pulse-g"><circle cx="${h.x + h.w / 2 + 78}" cy="${h.y + (h.labelY ?? -6) - 2}" r="13" fill="#ff7a6b"/><text x="${h.x + h.w / 2 + 78}" y="${h.y + (h.labelY ?? -6) + 4}" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">!</text></g>` : ''}</g>`;
    });
    s += rainLayer();
    if (night) s += `<rect width="1000" height="600" fill="#0b1040" opacity=".28" pointer-events="none"/>` + Array.from({ length: 10 }, (_, i) => `<circle class="tw" cx="${80 + i * 90}" cy="${380 + (i * 47) % 180}" r="3" fill="#fff6a0" style="animation-delay:${i / 3}s"/>`).join('');
    s += `<g class="hit" id="vKhoai">${khoaiArt(560, 590, 0.62, night ? 'sleep' : 'happy')}</g>`;
    const wrap = stageEl.querySelector('.vil-map');
    wrap.innerHTML = '';
    mapSvg = K.svg(wrap, s);
    K.$$('.vil-zone', mapSvg).forEach(g => K.tap(g, () => { K.sfx.tap(); go(g.dataset.zone); }));
    K.tap(K.$('#vKhoai', mapSvg), () => { K.wiggle(K.$('#vKhoai', mapSvg)); suggest(); });
  }
  function suggest() {
    const needs = ZONES.map(z => z.needs && z.needs(zs(z.id))).filter(Boolean);
    if (isNight()) return khoai(L('Tối rồi, gà đi ngủ rồi. Mình làm nhẹ nhàng thôi, hoặc ra ngắm sao nha!', "It's night. The chickens are asleep. Let's do quiet jobs, or look at the stars!"));
    if (needs.length) khoai(L(needs[0].vi, needs[0].en) + (needs.length > 1 ? L(' Hoặc con chọn việc khác cũng được!', ' Or you can choose something else!') : ''));
    else khoai(L('Làng mình đẹp quá! Con muốn đi đâu chơi?', 'Our village looks lovely! Where would you like to go?'));
  }

  /* ---------------- thanh công cụ + giỏ ---------------- */
  function refreshBasket() { if (basketBtn && basketBtn.isConnected) basketBtn.querySelector('b').textContent = Object.values(st.inv).reduce((a, b) => a + b, 0); }
  function showBasket() {
    const keys = Object.keys(st.inv).filter(k => st.inv[k] > 0);
    const ov = K.el('div', 'overlay');
    ov.innerHTML = `<div class="winbox vil-basket"><h2>🧺 ${L('Giỏ của', 'Basket of')} ${K.esc(S.name)}</h2>
      <div class="bitems">${keys.length ? keys.map(k => `<button class="bi" data-k="${k}"><span>${(ITEMS[k] || {}).e || '❔'}</span><b>${st.inv[k]}</b><small>${K.esc(itemName(k))}</small></button>`).join('') : `<p>${L('Giỏ còn trống. Mình đi làm việc nhé!', "The basket is empty. Let's go work!")}</p>`}</div>
      <div class="row"><button class="btn ok col-mint">👍</button></div></div>`;
    document.getElementById('fx').appendChild(ov);
    K.$$('.bi', ov).forEach(b => K.tap(b, () => { K.wiggle(b); K.say(itemName(b.dataset.k, st.inv[b.dataset.k])); }));
    K.tap(K.$('.ok', ov), () => ov.remove());
    K.say(keys.length ? L('Con có: ', 'You have: ') + keys.map(k => itemName(k, st.inv[k])).join(', ') : L('Giỏ còn trống.', 'The basket is empty.'));
  }
  function toolbar() {
    const tb = K.el('div', 'toolbar vil-tools');
    const w = weather(), wi = isNight() ? '🌙' : { sun: '☀️', cloud: '⛅', rain: '🌧️' }[w];
    tb.innerHTML = `${view === 'zone' ? `<button class="chip home-b">🏡 ${L('Về làng', 'Village')}</button>` : ''}
      <button class="chip basket">🧺 <b>0</b></button>
      <button class="chip wx">${wi}</button>
      <button class="chip mission ${missionDone() ? 'on' : ''}">${missionToday()[2]} ${L('Việc ngoài đời', 'Real job')}</button>`;
    basketBtn = K.$('.basket', tb); basketBtn.querySelector('b').textContent = Object.values(st.inv).reduce((a, b) => a + b, 0);
    K.tap(basketBtn, () => { K.sfx.tap(); showBasket(); });
    K.tap(K.$('.mission', tb), () => { K.sfx.tap(); showMission(); });
    K.tap(K.$('.wx', tb), () => {
      const t = isNight() ? L('Trời tối rồi. Mặt Trời đang chiếu sáng ở phía bên kia Trái Đất.', "It's dark. The Sun is shining on the other side of the Earth.")
        : { sun: L('Hôm nay trời nắng. Nắng giúp cây làm ra thức ăn.', "It's sunny today. Sunlight helps plants make their food."), cloud: L('Hôm nay trời nhiều mây. Mây được làm từ những giọt nước rất nhỏ.', "It's cloudy today. Clouds are made of tiny water drops."), rain: L('Hôm nay trời mưa. Mưa tưới cây giúp mình đó!', "It's raining today. The rain waters the plants for us!") }[w];
      khoai(t);
    });
    const h = K.$('.home-b', tb); if (h) K.tap(h, () => { K.sfx.tap(); hub(); });
    return tb;
  }

  /* ---------------- điều hướng ---------------- */
  let K2 = null;
  function layout() {
    stageEl.innerHTML = '';
    bubbleEl = null;
    stageEl.classList.add('vil');
    const map = K.el('div', 'vil-map');
    stageEl.append(map, toolbar());
  }
  function hub() {
    view = 'hub'; curZone = null;
    K.stopVoice(); K.closeCard();
    layout(); renderHub();
  }
  function go(id) {
    const z = ZONES.find(z => z.id === id); if (!z) return;
    view = 'zone'; curZone = z;
    K.stopVoice(); K.closeCard();
    layout();
    const box = stageEl.querySelector('.vil-map');
    box.classList.add('zone-' + id);
    try { z.open(box, K2, V); } catch (e) { console.error(e); box.innerHTML = `<p class="err">${K.esc(e.message)}</p>`; }
  }

  /* ---------------- vào làng ---------------- */
  function enter(stage) {
    stageEl = stage; rollDay();
    hub();
    const w = weather();
    if (!st.intro) {
      st.intro = true; save();
      khoai(L(`Chào ${S.name}! Anh là Khoai. Đây là làng của em đó! Mình cùng trồng lúa, chăm gà, tưới vườn nha. Cây ở đây lớn thật chậm, mỗi ngày một chút, giống cây thật vậy. Em chạm vào chỗ nào muốn đến nhé!`,
        `Hi ${S.name}! I'm Khoai. This is your village! Let's grow rice, look after the chickens and water the garden. Plants here grow slowly, a little every day, just like real plants. Tap anywhere you want to go!`));
      return;
    }
    // nhắc lại hôm qua (nhớ lại trước, rồi mới cho xem)
    const prev = st.log.filter(x => x.d === st.prevDay && x.d !== today());
    const firstToday = st.lastSeen !== today(); st.lastSeen = today(); save();
    const newDeco = DECO.find(d => S.done[d.key] && !st.decoSeen[d.key]);
    if (newDeco) { st.decoSeen[newDeco.key] = 1; save(); khoai(L(newDeco.vi, newDeco.en)); return; }
    if (firstToday && prev.length && news.length) {
      const p = prev[prev.length - 1];
      ask({ q: L(`Chào ${S.name}! Lần trước con đã làm gì ở làng, con còn nhớ không?`, `Hi ${S.name}! Do you remember what you did in the village last time?`), options: [{ emoji: '😊', label: L('Con nhớ!', 'I remember!') }, { emoji: '🤔', label: L('Con quên rồi', 'I forgot') }] })
        .then(() => khoai(L(`Lần trước con đã ${p.vi}. Và xem nè: `, `Last time you ${p.en}. And look: `) + news.map(n => L(n.vi, n.en)).join(' ')));
      news = [];
      return;
    }
    if (news.length) { khoai(news.map(n => L(n.vi, n.en)).join(' ')); news = []; return; }
    if (w === 'rain' && st.rainbowDay !== today()) {
      khoai(L('Hôm nay trời mưa! Con đoán xem, trời mưa thì mình có cần tưới cây không?', "It's raining today! Guess: do we need to water the plants when it rains?"));
      K.later(() => { if (view === 'hub' && st.rainbowDay !== today()) { st.rainbowDay = today(); save(); renderHub(); K.sfx.magic(); log('rain', 'thấy cầu vồng sau mưa', 'saw a rainbow after the rain'); khoai(L('Ồ! Tạnh mưa rồi, có cầu vồng kìa! Cầu vồng xuất hiện khi Mặt Trời chiếu qua những giọt mưa.', 'Oh! The rain stopped and there is a rainbow! Rainbows appear when sunlight shines through raindrops.')); } }, 90e3);
      return;
    }
    suggest();
  }

  const V = { st, save, today, weather, hour, isNight, isEvening, hash, daysBetween, num, ITEMS, item, itemName, inv, gain, log, zone, zs, khoai, ask, khoaiArt, ponyArt, hub, go, renderHub, get stage() { return stageEl; }, get view() { return view; } };

  /* ---------------- đăng ký vào app ---------------- */
  KP.module({
    id: 'village', title: L(`Làng của ${S.name}`, `${S.name}'s Village`), emoji: '🌾', col: 'mint', hero: true, direct: true, noStickers: true,
    desc: L('Trồng lúa, chăm gà, tưới vườn — cây lớn mỗi ngày!', 'Grow rice, feed chickens, water the garden — plants grow every day!'),
    badge: () => `${{ sun: '☀️', cloud: '⛅', rain: '🌧️' }[weather()]} ${missionDone() ? '🌸' : ''}`,
    cover: (() => ART.sky('day', 300, 200) + ART.sun(260, 34, 18) + ART.ground(110, '#9ad46f', '#86c45e', 300, 200) + ART.house(150, 130, 0.45)
      + `<g>${[0, 1, 2, 3, 4, 5].map(i => ART.rice(30 + i * 16, 196, 0.42)).join('')}</g>` + ART.person({ x: 210, y: 192, s: 0.32, hair: 'topknot', style: 'nau', top: '#8a5a34', skin: 'tan', mood: 'happy', arms: 'wave' })
      + ART.person({ x: 250, y: 194, s: 0.28, hair: 'pigtails', style: 'dress', top: '#ff8fc0', mood: 'happy' }) + ART.rooster({ x: 110, y: 190, s: 0.35 }))(),
    items: [{ id: 'map', title: L(`Làng của ${S.name}`, `${S.name}'s Village`), emoji: '🌾', run(stage, K) { K2 = K; enter(stage); return () => { stageEl = null; }; } }],
  });

  K.$('head').insertAdjacentHTML('beforeend', `<style>
    .stage.vil { gap: 8px; }
    .vil-map { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; position: relative; }
    .vil-map > .svgwrap { background: #9ad46f; }
    .vil-tools .chip b { color: var(--mintD); }
    .vil-tools .chip.got { animation: pulse .5s 2; }
    .vil-bubble { position: absolute; left: 50%; top: 12px; transform: translateX(-50%) scale(.9); opacity: 0; pointer-events: none; z-index: 5;
      display: flex; gap: 10px; align-items: center; background: #fff; border-radius: 22px; padding: 8px 18px 8px 8px; max-width: min(760px, 92%); box-shadow: 0 10px 30px #3a2d5f33; transition: .25s; }
    .vil-bubble.show { opacity: 1; transform: translateX(-50%) scale(1); pointer-events: auto; }
    .vil-bubble p { margin: 0; font-size: clamp(16px, 2.1vw, 21px); font-weight: 800; line-height: 1.3; }
    .vil-bubble .kh { flex: none; width: 54px; height: 54px; border-radius: 50%; background: var(--mintL); overflow: hidden; }
    svg .vil-zone .hit { cursor: pointer; }
    svg .vil-rain path { animation: vrain .6s linear infinite; }
    @keyframes vrain { to { transform: translate(-12px, 36px); } }
    svg .vil-fly { animation: drift 26s ease-in-out infinite alternate; }
    .vil-ask .panel { text-align: center; width: min(720px, 94vw); }
    .ask-q { font-size: clamp(20px, 2.8vw, 28px); font-weight: 900; }
    .ask-opts { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-top: 8px; }
    .ask-o { background: #f7f4ff; border-radius: 22px; padding: 14px 20px; font-size: 20px; font-weight: 900; min-width: 150px; display: flex; flex-direction: column; align-items: center; gap: 4px; border: 4px solid transparent; }
    .ask-o span { font-size: 54px; }
    .ask-o.right { border-color: var(--mint); background: var(--mintL); }
    .ask-o.try { animation: wig .4s; }
    .vil-mission .mtext { font-size: 24px; color: var(--ink); max-width: 560px; margin: 8px auto; }
    .vil-mission .btn.holding, .vil-basket .btn.holding { background: var(--mintL); transition: background 1s; }
    .bitems { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; max-width: 640px; margin: 10px auto; }
    .bi { width: 110px; background: #f7f4ff; border-radius: 20px; padding: 10px 6px; display: flex; flex-direction: column; align-items: center; }
    .bi span { font-size: 44px; } .bi b { font-size: 24px; color: var(--mintD); } .bi small { font-weight: 800; font-size: 14px; }
    .vil-parent { background: var(--mintL); border-radius: 16px; padding: 10px 14px; }
    .vil-parent h3 { margin: 0 0 6px; } .vil-parent p { margin: 4px 0; font-size: 15px; } .vil-parent .row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 6px; }
  </style>`);

  return V;
})();
