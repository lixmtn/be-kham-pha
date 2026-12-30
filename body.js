'use strict';
/* Bé Khám Phá — Cơ Thể Em: bên trong cơ thể, trái tim, hành trình miếng ăn, 5 giác quan, đánh răng. */
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
    svg .bd-beat { animation: bdBeat .32s ease-out; transform-box: fill-box; transform-origin: center; }
    @keyframes bdBeat { 30% { transform: scale(1.14); } }
    svg .bd-jump { animation: bdJump .45s ease-in-out infinite alternate; }
    @keyframes bdJump { to { transform: translateY(-40px); } }
    svg .bd-chew { animation: bdChew .3s ease-in-out 4 alternate; transform-box: fill-box; transform-origin: center; }
    @keyframes bdChew { to { transform: scaleY(.25); } }
    svg .bd-squish { animation: bdSquish .5s ease-in-out 4 alternate; transform-box: fill-box; transform-origin: center; }
    @keyframes bdSquish { to { transform: scale(1.08, .9); } }
    svg .bd-foam { animation: bdFoam 1.2s ease-out forwards; transform-box: fill-box; transform-origin: center; }
    @keyframes bdFoam { from { transform: scale(.3); } 60% { opacity: .95; } to { transform: scale(1.3); opacity: 0; } }
    svg .bd-pop { animation: bdPop .4s ease-in forwards; transform-box: fill-box; transform-origin: center; }
    @keyframes bdPop { 40% { transform: scale(1.3); } to { transform: scale(0); opacity: 0; } }
    svg .bd-shiver { animation: bdShiver .4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center bottom; }
    @keyframes bdShiver { to { transform: rotate(5deg) scale(1.03); } }
    svg .bd-spark { animation: bdSpark 1.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes bdSpark { 50% { transform: scale(1.4) rotate(20deg); opacity: .5; } }
    svg .bd-glow { filter: drop-shadow(0 0 10px #ffe066) drop-shadow(0 0 18px #ffb84d); }
    .bd-senses .chip { font-size: 22px; padding: 12px 20px; }
  </style>`);

  const SK = '#f8d5b8', SK2 = '#f0c09a', HAIR = '#3b2418';
  const line = (stage, text = '') => { const d = el('div', 'say-line', text); stage.appendChild(d); return d; };
  const sayP = (K, t) => new Promise(r => K.say(t, { onend: r }));
  const wait = (K, ms) => new Promise(r => K.later(r, ms));
  const heartPath = 'M0 70 C-40 40 -100 0 -100 -40 C-100 -80 -60 -100 -30 -100 C-12 -100 0 -86 0 -70 C0 -86 12 -100 30 -100 C60 -100 100 -80 100 -40 C100 0 40 40 0 70 Z';
  const cuteFace = (s = 1, y = 0) => `<g transform="translate(0 ${y}) scale(${s})"><circle cx="-14" cy="-6" r="5" fill="#2b2238"/><circle cx="14" cy="-6" r="5" fill="#2b2238"/><circle cx="-12.5" cy="-7.5" r="1.6" fill="#fff"/><circle cx="15.5" cy="-7.5" r="1.6" fill="#fff"/><path d="M-8 6 Q0 13 8 6" stroke="#2b2238" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;

  /* ---------------- hình bé gái nhìn thẳng (dùng cho "Bên trong cơ thể") ---------------- */
  const BODY_SIL = `<g id="sil">
    <circle cx="428" cy="100" r="26" fill="${HAIR}"/><circle cx="572" cy="100" r="26" fill="${HAIR}"/>
    <path d="M425 225 Q385 300 368 405" stroke="${SK}" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M575 225 Q615 300 632 405" stroke="${SK}" stroke-width="34" fill="none" stroke-linecap="round"/>
    <circle cx="366" cy="415" r="22" fill="${SK}"/><circle cx="634" cy="415" r="22" fill="${SK}"/>
    <rect x="446" y="390" width="46" height="196" rx="22" fill="${SK}"/><rect x="508" y="390" width="46" height="196" rx="22" fill="${SK}"/>
    <ellipse cx="462" cy="592" rx="34" ry="14" fill="${SK2}"/><ellipse cx="538" cy="592" rx="34" ry="14" fill="${SK2}"/>
    <rect x="481" y="182" width="38" height="34" fill="${SK}"/>
    <path d="M418 218 Q500 196 582 218 L594 405 Q500 425 406 405 Z" fill="${SK}"/>
    <circle cx="430" cy="128" r="14" fill="${SK2}"/><circle cx="570" cy="128" r="14" fill="${SK2}"/>
    <circle cx="500" cy="120" r="72" fill="${SK}"/>
    <path d="M428 112 Q426 44 500 42 Q574 44 572 112 Q556 76 520 72 Q500 90 470 80 Q440 84 428 112 Z" fill="${HAIR}"/>
  </g>`;
  const PARTS = {
    // da
    mat: { n: L('Đôi mắt', 'Eyes'), e: '👀', t: L('Đôi mắt giúp con nhìn thấy mọi thứ xung quanh.', "Your eyes help you see everything around you.") },
    tai: { n: L('Đôi tai', 'Ears'), e: '👂', t: L('Đôi tai giúp con nghe âm thanh, nghe mẹ hát.', "Your ears help you hear sounds, like Mommy singing.") },
    mui: { n: L('Cái mũi', 'Nose'), e: '👃', t: L('Cái mũi giúp con ngửi mùi thơm và hít thở.', "Your nose helps you smell nice things and breathe.") },
    mieng: { n: L('Cái miệng', 'Mouth'), e: '👄', t: L('Cái miệng để ăn, để nói và để cười thật tươi.', "Your mouth is for eating, talking and big smiles.") },
    tay: { n: L('Đôi tay', 'Arms'), e: '✋', t: L('Đôi tay giúp con cầm, nắm, vẽ tranh và ôm mẹ.', "Your arms and hands help you hold, draw pictures and hug Mommy.") },
    chan: { n: L('Đôi chân', 'Legs'), e: '🦵', t: L('Đôi chân giúp con đứng, đi, chạy và nhảy.', "Your legs help you stand, walk, run and jump.") },
    da: { n: L('Làn da', 'Skin'), e: '🙂', t: L('Làn da bọc khắp cơ thể, bảo vệ con như một chiếc áo.', "Your skin covers your whole body and protects you, like a coat.") },
    // xương
    so: { n: L('Hộp sọ', 'Skull'), e: '💀', t: L('Hộp sọ cứng như cái mũ bảo hiểm, bảo vệ bộ não.', "Your skull is hard like a helmet. It protects your brain.") },
    suon: { n: L('Xương sườn', 'Ribs'), e: '🦴', t: L('Xương sườn giống cái lồng, che chở tim và phổi.', "Your ribs are like a cage. They keep your heart and lungs safe.") },
    song: { n: L('Xương sống', 'Spine'), e: '🦴', t: L('Xương sống giúp con đứng thẳng, cúi xuống và xoay người.', "Your spine, or backbone, helps you stand tall, bend and twist.") },
    chau: { n: L('Xương chậu', 'Hips'), e: '🦴', t: L('Xương chậu giống cái chậu, đỡ lấy bụng và nối với chân.', "Your hip bones hold up your tummy and join your legs.") },
    xtay: { n: L('Xương tay', 'Arm bones'), e: '💪', t: L('Xương tay giúp con giơ tay lên cao và cầm đồ vật.', "Your arm bones help you reach up high and pick things up.") },
    xchan: { n: L('Xương chân', 'Leg bones'), e: '🦵', t: L('Xương đùi là xương dài nhất, giúp con đứng và chạy.', "Your thigh bone is the longest bone. It helps you stand and run.") },
    // nội tạng
    nao: { n: L('Bộ não', 'Brain'), e: '🧠', t: L('Bộ não giúp con suy nghĩ, ghi nhớ và học bài. Não điều khiển cả cơ thể.', "Your brain helps you think, remember and learn. It is the boss of your whole body.") },
    tim: { n: L('Trái tim', 'Heart'), e: '❤️', t: L('Trái tim đập thình thịch, bơm máu đi khắp cơ thể.', "Your heart goes thump thump, pumping blood all around your body.") },
    phoi: { n: L('Hai lá phổi', 'Lungs'), e: '🫁', t: L('Hai lá phổi giúp con thở. Hít vào, thở ra!', "Your two lungs help you breathe. Breathe in, breathe out!") },
    daday: { n: L('Dạ dày', 'Stomach'), e: '🥣', t: L('Dạ dày như cái túi, bóp bóp cho thức ăn nhuyễn ra.', "Your stomach is like a bag. It squeezes and squishes food into mush.") },
    gan: { n: L('Lá gan', 'Liver'), e: '🟤', t: L('Lá gan làm sạch máu, giống như một nhà máy lọc.', "Your liver cleans your blood, like a little cleaning factory.") },
    ruot: { n: L('Ruột', 'Intestines'), e: '🌀', t: L('Ruột dài ngoằn ngoèo, lấy chất bổ từ thức ăn để con lớn.', "Your intestines are long and twisty. They take the good stuff from food to help you grow.") },
  };
  const BONE = '#fbf8ef', BONE_S = '#d9d2bf';
  const SKIN_L = `<g id="Lskin">
    <path d="M416 216 Q500 194 584 216 L592 330 L408 330 Z" fill="#ff8fc0"/><path d="M416 216 L396 262 L430 272 L440 236 Z M584 216 L604 262 L570 272 L560 236 Z" fill="#ff8fc0"/>
    <path d="M406 322 L594 322 L620 420 L380 420 Z" fill="#9a7bff"/>
    <g data-p="da"><path d="M440 240 Q500 228 560 240 L566 310 L434 310 Z" fill="transparent"/></g>
    <g data-p="tay"><path d="M425 260 Q385 320 368 405" stroke="transparent" stroke-width="56" fill="none" stroke-linecap="round"/><path d="M575 260 Q615 320 632 405" stroke="transparent" stroke-width="56" fill="none" stroke-linecap="round"/></g>
    <g data-p="chan"><rect x="440" y="424" width="120" height="180" fill="transparent"/></g>
    <g data-p="tai"><circle cx="430" cy="128" r="22" fill="transparent"/><circle cx="570" cy="128" r="22" fill="transparent"/><circle cx="430" cy="128" r="6" fill="#e8a988"/><circle cx="570" cy="128" r="6" fill="#e8a988"/></g>
    <g data-p="mat"><rect x="452" y="96" width="96" height="42" fill="transparent"/><ellipse cx="474" cy="118" rx="8" ry="10" fill="#2b2238"/><ellipse cx="526" cy="118" rx="8" ry="10" fill="#2b2238"/><circle cx="477" cy="114" r="3" fill="#fff"/><circle cx="529" cy="114" r="3" fill="#fff"/></g>
    <g data-p="mui"><circle cx="500" cy="140" r="16" fill="transparent"/><path d="M496 132 Q500 146 506 142" stroke="#d79a7a" stroke-width="4" fill="none" stroke-linecap="round"/></g>
    <g data-p="mieng"><rect x="474" y="150" width="52" height="28" fill="transparent"/><path d="M482 158 Q500 176 518 158 Z" fill="#c84a4a"/></g>
    <circle cx="456" cy="148" r="10" fill="#ff8f8f" opacity=".4" pointer-events="none"/><circle cx="544" cy="148" r="10" fill="#ff8f8f" opacity=".4" pointer-events="none"/>
  </g>`;
  const BONES_L = `<g id="Lbone" style="display:none" stroke="${BONE_S}" stroke-width="3">
    <g data-p="so"><path d="M442 112 Q442 50 500 48 Q558 50 558 112 Q558 142 536 150 L536 172 L464 172 L464 150 Q442 142 442 112 Z" fill="${BONE}"/><ellipse cx="478" cy="112" rx="14" ry="16" fill="#8a8370" stroke="none"/><ellipse cx="522" cy="112" rx="14" ry="16" fill="#8a8370" stroke="none"/><path d="M500 126 L492 142 L508 142 Z" fill="#8a8370" stroke="none"/><path d="M472 160 H528 M480 154 V168 M492 154 V168 M504 154 V168 M516 154 V168" fill="none"/></g>
    <g data-p="song">${Array.from({ length: 12 }, (_, i) => `<rect x="490" y="${186 + i * 17}" width="20" height="13" rx="4" fill="${BONE}"/>`).join('')}</g>
    <g data-p="suon"><path d="M438 214 Q470 204 492 210 M562 214 Q530 204 508 210" stroke="${BONE}" stroke-width="9" fill="none" stroke-linecap="round"/>${Array.from({ length: 6 }, (_, i) => { const y = 232 + i * 17, w = 52 - Math.abs(i - 2) * 4; return `<path d="M492 ${y} Q${500 - w - 10} ${y - 6} ${500 - w - 4} ${y + 22}" stroke="${BONE}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M508 ${y} Q${500 + w + 10} ${y - 6} ${500 + w + 4} ${y + 22}" stroke="${BONE}" stroke-width="8" fill="none" stroke-linecap="round"/>`; }).join('')}<rect x="420" y="220" width="160" height="120" fill="transparent" stroke="none"/></g>
    <g data-p="chau"><path d="M450 382 Q500 366 550 382 Q560 412 528 424 L500 406 L472 424 Q440 412 450 382 Z" fill="${BONE}"/></g>
    <g data-p="xtay">${[-1, 1].map(d => `<path d="M${500 + d * 72} 226 L${500 + d * 104} 314" stroke="${BONE}" stroke-width="12" stroke-linecap="round"/><path d="M${500 + d * 104} 318 L${500 + d * 130} 400" stroke="${BONE}" stroke-width="10" stroke-linecap="round"/><circle cx="${500 + d * 104}" cy="316" r="9" fill="${BONE}"/><path d="M${500 + d * 130} 404 l${d * -10} 22 M${500 + d * 134} 406 l0 24 M${500 + d * 138} 404 l${d * 10} 20" stroke="${BONE}" stroke-width="5" stroke-linecap="round"/>`).join('')}<path d="M425 260 Q385 320 368 405 M575 260 Q615 320 632 405" stroke="transparent" stroke-width="56" fill="none"/></g>
    <g data-p="xchan">${[-1, 1].map(d => `<path d="M${500 + d * 30} 420 L${500 + d * 32} 494" stroke="${BONE}" stroke-width="15" stroke-linecap="round"/><circle cx="${500 + d * 32}" cy="500" r="11" fill="${BONE}"/><path d="M${500 + d * 32} 508 L${500 + d * 34} 578" stroke="${BONE}" stroke-width="12" stroke-linecap="round"/><path d="M${500 + d * 34} 586 l${d * 26} 6" stroke="${BONE}" stroke-width="9" stroke-linecap="round"/>`).join('')}<rect x="440" y="424" width="120" height="180" fill="transparent" stroke="none"/></g>
  </g>`;
  const ORG_L = `<g id="Lorg" style="display:none">
    <g data-p="nao"><path d="M446 106 Q444 54 500 52 Q556 54 554 106 Q544 128 500 124 Q456 128 446 106 Z" fill="#ffa3c0"/><path d="M500 56 V122 M462 80 q12 8 4 20 M474 66 q14 4 10 18 M538 80 q-12 8 -4 20 M526 66 q-14 4 -10 18 M462 108 q14 -6 24 4 M538 108 q-14 -6 -24 4" stroke="#e5779e" stroke-width="4" fill="none" stroke-linecap="round"/></g>
    <path d="M500 190 V226 M500 226 L470 240 M500 226 L530 240" stroke="#f2b8c0" stroke-width="10" fill="none" stroke-linecap="round" pointer-events="none"/>
    <g data-p="phoi"><ellipse cx="460" cy="268" rx="36" ry="54" fill="#ff9aa8"/><ellipse cx="540" cy="268" rx="36" ry="54" fill="#ff9aa8"/><path d="M448 250 q10 10 4 28 M552 250 q-10 10 -4 28" stroke="#e57787" stroke-width="3" fill="none"/></g>
    <g data-p="gan"><path d="M436 312 Q496 296 524 316 Q506 350 452 348 Q430 334 436 312 Z" fill="#b5543c"/></g>
    <g data-p="daday"><path d="M522 312 Q566 300 572 334 Q574 368 536 366 Q512 364 516 346 Q536 350 540 336 Q532 326 522 312 Z" fill="#ff9e7a"/></g>
    <g data-p="ruot"><rect x="446" y="356" width="108" height="56" fill="transparent"/><path d="M456 366 Q500 358 544 368 Q552 380 540 384 Q500 376 462 386 Q450 396 464 400 Q500 406 544 398" stroke="#f7a76c" stroke-width="13" fill="none" stroke-linecap="round"/></g>
    <g data-p="tim" transform="translate(518 276) scale(.34)"><g class="tim-in"><path d="${heartPath}" fill="#e63950" stroke="#b82a3e" stroke-width="6"/></g></g>
  </g>`;

  /* ---------------- thumbs ---------------- */
  const thumbs = {
    inside: `<rect width="200" height="160" fill="#ffe1dc"/><g transform="translate(-150 -10) scale(.42)">${BODY_SIL.replace('id="sil"', '')}${ORG_L.replace('id="Lorg" style="display:none"', '')}</g>`,
    heart: `<rect width="200" height="160" fill="#ffe1dc"/><g transform="translate(100 86) scale(.62)"><path d="${heartPath}" fill="#e63950"/>${cuteFace(1.3, -20)}</g>`,
    food: `<rect width="200" height="160" fill="#ffe1dc"/><g transform="translate(70 90)"><circle r="34" fill="#ff5d5d"/><path d="M0 -32 q4 -14 14 -16" stroke="#6b3e1e" stroke-width="4" fill="none"/><ellipse cx="14" cy="-38" rx="10" ry="5" fill="#5fbf4a"/><circle cx="-12" cy="-10" r="7" fill="#fff" opacity=".5"/></g><path d="M110 80 Q130 60 150 80 Q170 110 150 130 Q130 140 120 120" stroke="#f7a76c" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M108 84 l14 -4 l-4 14" stroke="#3a2d5f" stroke-width="4" fill="none"/>`,
    senses: `<rect width="200" height="160" fill="#ffe1dc"/><text x="100" y="70" text-anchor="middle" font-size="44">👀👂</text><text x="100" y="128" text-anchor="middle" font-size="44">👃👅✋</text>`,
    teeth: `<rect width="200" height="160" fill="#ffe1dc"/><ellipse cx="100" cy="82" rx="80" ry="54" fill="#e2566e"/><ellipse cx="100" cy="82" rx="66" ry="40" fill="#7a2638"/>${[60, 82, 104, 126].map(x => `<rect x="${x}" y="46" width="18" height="24" rx="6" fill="#fff"/><rect x="${x}" y="96" width="18" height="22" rx="6" fill="#fff"/>`).join('')}<g transform="translate(140 40) rotate(30)"><rect x="-6" y="0" width="12" height="70" rx="6" fill="#4fa3ff"/><rect x="-9" y="-16" width="18" height="18" rx="3" fill="#fff"/></g>`,
  };

  KP.module({
    id: 'body', title: L('Cơ Thể Em', 'My Body'), emoji: '🫀', col: 'coral', desc: L('Tim, phổi, xương và giác quan', 'Heart, lungs, bones and senses'),
    intro: L('Cơ thể của con thật kỳ diệu! Mình cùng xem bên trong có gì nhé.', 'Your body is amazing! Let\'s see what is inside.'),
    cover: `<rect width="300" height="200" fill="#ffe1dc"/><g transform="translate(-20 -2) scale(.34)">${BODY_SIL.replace('id="sil"', '')}${ORG_L.replace('id="Lorg" style="display:none"', '')}</g><g transform="translate(215 100) scale(.55)"><path d="${heartPath}" fill="#e63950"/>${cuteFace(1.3, -20)}</g>`,
    items: [
      { id: 'inside', title: L('Bên trong cơ thể', 'Inside My Body'), emoji: '🦴', thumb: thumbs.inside, run: runInside },
      { id: 'heart', title: L('Trái tim', 'My Heart'), emoji: '❤️', thumb: thumbs.heart, run: runHeart },
      { id: 'food', title: L('Hành trình miếng ăn', 'Where Food Goes'), emoji: '🍎', thumb: thumbs.food, run: runFood },
      { id: 'senses', title: L('5 Giác quan', '5 Senses'), emoji: '👀', thumb: thumbs.senses, run: runSenses },
      { id: 'teeth', title: L('Đánh răng', 'Brush Teeth'), emoji: '🪥', thumb: thumbs.teeth, run: runTeeth },
    ],
  });

  /* ================= 1. Bên trong cơ thể ================= */
  function runInside(stage, K) {
    const h = `<rect width="1000" height="640" fill="#fff3ef"/><circle cx="500" cy="330" r="300" fill="#ffe1dc"/>`
      + BODY_SIL + SKIN_L + BONES_L + ORG_L
      + `<g id="tag" opacity="0"><rect x="680" y="230" width="290" height="110" rx="24" fill="#fff" stroke="#ff7a6b" stroke-width="4"/><text id="tagE" x="730" y="302" text-anchor="middle" font-size="50"></text><text id="tagT" x="775" y="300" font-size="32" font-weight="900" fill="#3a2d5f"></text></g>`
      + `<text x="60" y="80" font-size="26" font-weight="900" fill="#e0584a" id="cnt">⭐ 0/6</text>`;
    const s = K.svg(stage, h, '0 0 1000 640');
    const ln = line(stage, L('👆 Chạm vào một bộ phận nhé!', '👆 Tap a body part!'));
    const tb = el('div', 'toolbar'); tb.innerHTML = `<button class="chip on" data-l="skin">🙂 ${L('Da', 'Skin')}</button><button class="chip" data-l="bone">🦴 ${L('Xương', 'Bones')}</button><button class="chip" data-l="org">❤️ ${L('Nội tạng', 'Organs')}</button>`; stage.appendChild(tb);
    const LY = { skin: K.$('#Lskin', s), bone: K.$('#Lbone', s), org: K.$('#Lorg', s) }, sil = K.$('#sil', s);
    const seen = new Set(); let won = false;
    function layer(k, talk = true) {
      Object.entries(LY).forEach(([n, g]) => g.style.display = n === k ? '' : 'none');
      sil.style.opacity = k === 'skin' ? 1 : 0.45;
      K.$$('.chip', tb).forEach(b => b.classList.toggle('on', b.dataset.l === k));
      K.$$('.hl', s).forEach(n => n.classList.remove('hl'));
      if (talk) K.say({ skin: L('Đây là bên ngoài cơ thể. Chạm vào mắt, tai, tay, chân nhé!', 'This is the outside of the body. Tap the eyes, ears, arms and legs!'), bone: L('Bên trong có bộ xương cứng cáp. Chạm vào từng cái xương nhé!', 'Inside, we have strong bones. Tap each bone!'), org: L('Đây là các bộ phận bên trong, gọi là nội tạng. Chạm vào để nghe nhé!', 'These are the parts inside your body, called organs. Tap them to hear more!') }[k]);
    }
    K.$$('.chip', tb).forEach(b => K.tap(b, () => { K.sfx.tap(); layer(b.dataset.l); }));
    K.$$('[data-p]', s).forEach(g => K.tap(g, () => {
      const p = PARTS[g.dataset.p];
      K.$$('.hl', s).forEach(n => n.classList.remove('hl'));
      g.classList.add('hl'); K.wiggle(g); K.sfx.good();
      K.$('#tag', s).setAttribute('opacity', 1); K.$('#tagE', s).textContent = p.e; K.$('#tagT', s).textContent = p.n;
      ln.textContent = `${p.e} ${p.n}`;
      seen.add(g.dataset.p);
      K.$('#cnt', s).textContent = `⭐ ${Math.min(seen.size, 6)}/6`;
      if (seen.size >= 6 && !won) { won = true; K.say(p.t, { onend: () => K.win(L('Bé biết nhiều về cơ thể quá!', 'You know so much about your body!')) }); }
      else K.say(p.t);
    }));
    layer('skin', false);
    K.say(L('Đây là cơ thể của bé. Con chạm vào từng bộ phận, rồi bấm Xương hoặc Nội tạng để nhìn vào bên trong nhé!', 'This is a body. Tap each part, then press Bones or Organs to look inside!'));
  }

  /* ================= 2. Trái tim ================= */
  function runHeart(stage, K) {
    const HX = 330, HY = 300, CR = 225;
    const ringPath = `M${HX} ${HY - CR} A${CR} ${CR} 0 1 1 ${HX - 0.1} ${HY - CR}`;
    const girlSit = () => `<rect x="720" y="440" width="120" height="70" rx="12" fill="#c9a06a"/><rect x="730" y="505" width="14" height="40" fill="#9a6a3e"/><rect x="816" y="505" width="14" height="40" fill="#9a6a3e"/>` + ART.person({ x: 780, y: 470, s: 1.1, hair: 'pigtails', top: '#ff8fc0', style: 'dress', arms: 'down', mood: 'smile' });
    const girlRun = () => `<g class="bd-jump">${ART.person({ x: 780, y: 540, s: 1.1, hair: 'pigtails', top: '#ff8fc0', style: 'dress', arms: 'up', mood: 'happy' })}</g>`;
    const h = `<rect width="1000" height="600" fill="#fff3ef"/>`
      + `<path d="${ringPath}" fill="none" stroke="#ffd0d4" stroke-width="22"/><g id="dots"></g>`
      + `<text x="${HX}" y="${HY - CR - 24}" text-anchor="middle" font-size="20" font-weight="800" fill="#e0584a">${L('máu đi khắp cơ thể', 'blood goes all around the body')}</text>`
      + `<g id="heart" transform="translate(${HX} ${HY}) scale(1.55)"><g id="hb"><path d="${heartPath}" fill="#e63950" stroke="#b82a3e" stroke-width="5"/><path d="M-70 -50 Q-60 -80 -30 -84" stroke="#fff" stroke-width="8" fill="none" opacity=".5" stroke-linecap="round"/>${cuteFace(1.4, -22)}<circle cx="-42" cy="-14" r="8" fill="#ff8f8f" opacity=".6"/><circle cx="42" cy="-14" r="8" fill="#ff8f8f" opacity=".6"/></g></g>`
      + `<g id="girl">${girlSit()}</g><g id="bpm"><rect x="640" y="40" width="300" height="70" rx="20" fill="#fff" stroke="#ffb3a7" stroke-width="3"/><text id="bpmT" x="790" y="86" text-anchor="middle" font-size="28" font-weight="900" fill="#e0584a">${L('🐢 Tim đập chậm', '🐢 Slow heartbeat')}</text></g>`;
    const s = K.svg(stage, h);
    const ln = line(stage, L('👆 Chạm vào trái tim, rồi thử Chạy nhảy nhé!', '👆 Tap the heart, then try Run and jump!'));
    const tb = el('div', 'toolbar'); tb.innerHTML = `<button class="chip on" data-m="sit">🪑 ${L('Ngồi yên', 'Sit still')}</button><button class="chip" data-m="run">🏃‍♀️ ${L('Chạy nhảy', 'Run and jump')}</button>`; stage.appendChild(tb);
    const hb = K.$('#hb', s), dots = K.$('#dots', s);
    const ringEl = K.$$('path', s).find(p => p.getAttribute('d') === ringPath);
    const len = ringEl.getTotalLength();
    dots.innerHTML = Array.from({ length: 12 }, () => '<circle r="9" fill="#e63950"/>').join('');
    let mode = 'sit', beatsInMode = 0, modes = new Set(['sit']), won = false, off = 0, last = performance.now(), raf;
    const period = () => mode === 'sit' ? 900 : 430;
    function beat() {
      hb.classList.remove('bd-beat'); void hb.getBBox(); hb.classList.add('bd-beat');
      K.sfx.thump(); K.later(() => K.tone([90, 70], 0.06, 'sine', 0.3), 140);
      beatsInMode++;
      if (modes.size === 2 && beatsInMode === 10 && !won) {
        won = true;
        K.say(L('Trái tim làm việc chăm chỉ cả ngày lẫn đêm. Con nhớ ăn ngon, chạy chơi để tim khoẻ nhé!', 'Your heart works hard all day and all night. Eat good food and play outside to keep it strong!'), { onend: () => K.win(L('Trái tim của bé khoẻ quá!', 'What a strong, healthy heart!')) });
      }
      K.later(beat, period());
    }
    K.later(beat, 600);
    function frame(t) {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      off = (off + dt * (mode === 'sit' ? 90 : 230)) % len;
      [...dots.children].forEach((c, i) => { const p = ringEl.getPointAtLength((off + i * len / 12) % len); c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', p.y.toFixed(1)); });
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    K.onLeave(() => cancelAnimationFrame(raf));
    function setMode(m) {
      if (m === mode) return;
      mode = m; beatsInMode = 0; modes.add(m);
      K.$$('.chip', tb).forEach(b => b.classList.toggle('on', b.dataset.m === m));
      K.$('#girl', s).innerHTML = m === 'sit' ? girlSit() : girlRun();
      K.$('#bpmT', s).textContent = m === 'sit' ? L('🐢 Tim đập chậm', '🐢 Slow heartbeat') : L('🐇 Tim đập nhanh!', '🐇 Fast heartbeat!');
      ln.textContent = m === 'sit' ? L('🪑 Ngồi yên: tim đập chậm', '🪑 Sitting still: slow heartbeat') : L('🏃‍♀️ Chạy nhảy: tim đập nhanh', '🏃‍♀️ Running and jumping: fast heartbeat');
      K.say(m === 'sit' ? L('Khi con ngồi yên, tim đập chậm lại, nhẹ nhàng.', 'When you sit still, your heart beats slowly and gently.') : L('Khi con chạy nhảy, tim đập nhanh hơn để đưa thêm máu đến đôi chân.', 'When you run and jump, your heart beats faster to send more blood to your legs.'));
    }
    K.$$('.chip', tb).forEach(b => K.tap(b, () => { K.sfx.tap(); setMode(b.dataset.m); }));
    K.tap(K.$('#heart', s), () => { K.wiggle(K.$('#heart', s)); K.say(L('Thình thịch, thình thịch! Con đặt tay lên ngực trái để nghe tim mình đập nhé.', 'Thump thump, thump thump! Put your hand on the left side of your chest to feel your own heart beat.')); });
    K.say(L('Đây là trái tim. Trái tim đập thình thịch suốt ngày đêm, bơm máu đi khắp cơ thể con.', 'This is a heart. It beats thump thump all day and all night, pumping blood all around your body.'));
  }

  /* ================= 3. Hành trình miếng ăn ================= */
  function runFood(stage, K) {
    const MX = 600, MY = 150;
    const P1 = `M${MX} ${MY} L${MX} 300 Q${MX} 318 618 322`;
    const P2 = 'M618 322 C668 310 676 350 650 362 C622 374 606 352 628 342 C650 334 660 360 640 376';
    const P3 = 'M640 382 L540 398 Q520 404 540 412 L660 426 Q680 432 660 440 L540 454 Q520 460 540 468 L660 482 Q680 488 660 496 L600 506';
    const FOODS = {
      apple: { n: L('quả táo', 'apple'), c: '#ff5d5d', art: `<circle r="36" fill="#ff5d5d"/><path d="M0 -34 q4 -14 14 -16" stroke="#6b3e1e" stroke-width="5" fill="none"/><ellipse cx="16" cy="-42" rx="12" ry="6" fill="#5fbf4a"/><circle cx="-12" cy="-12" r="8" fill="#fff" opacity=".5"/>` },
      rice: { n: L('cơm', 'rice'), c: '#fff8e6', art: ART.bowl(0, 30, 0.9) },
      veg: { n: L('bông cải xanh', 'broccoli'), c: '#5fbf4a', art: `<rect x="-8" y="0" width="16" height="36" rx="6" fill="#9ad06a"/><g fill="#3fa34d"><circle cx="-20" cy="-6" r="18"/><circle cx="20" cy="-6" r="18"/><circle cx="0" cy="-20" r="20"/><circle cx="0" cy="2" r="16"/></g>` },
    };
    const TR = { apple: [130, 150], rice: [130, 310], veg: [130, 470] };
    const label = (id, x, y, lx, ly, t) => `<g id="lb-${id}"><path d="M${x} ${y} L${lx} ${ly}" stroke="#c9b8e8" stroke-width="3" stroke-dasharray="6 5"/><rect x="${lx - (lx > 600 ? 0 : 160)}" y="${ly - 26}" width="160" height="48" rx="16" fill="#fff" stroke="#e6dff3" stroke-width="3"/><text x="${lx + (lx > 600 ? 80 : -80)}" y="${ly + 7}" text-anchor="middle" font-size="24" font-weight="900" fill="#3a2d5f">${t}</text></g>`;
    const h = `<rect width="1000" height="600" fill="#fff3ef"/><rect x="40" y="40" width="180" height="520" rx="26" fill="#ffe4dd" stroke="#ffd0c8" stroke-width="3"/>`
      + `<path d="M520 200 Q600 180 680 200 L700 540 Q600 560 500 540 Z" fill="${SK}"/><rect x="580" y="170" width="40" height="36" fill="${SK}"/>`
      + `<circle cx="${MX - 84}" cy="100" r="22" fill="${HAIR}"/><circle cx="${MX + 84}" cy="100" r="22" fill="${HAIR}"/><circle cx="${MX}" cy="100" r="72" fill="${SK}"/><path d="M528 92 Q526 24 600 22 Q674 24 672 92 Q656 56 620 52 Q600 70 570 60 Q540 64 528 92 Z" fill="${HAIR}"/>`
      + `<ellipse cx="574" cy="96" rx="8" ry="10" fill="#2b2238"/><ellipse cx="626" cy="96" rx="8" ry="10" fill="#2b2238"/><circle cx="556" cy="124" r="10" fill="#ff8f8f" opacity=".4"/><circle cx="644" cy="124" r="10" fill="#ff8f8f" opacity=".4"/>`
      + `<path d="${P1}" stroke="#ffb3a7" stroke-width="22" fill="none" stroke-linecap="round"/>`
      + `<g id="mouth"><ellipse cx="${MX}" cy="${MY - 6}" rx="22" ry="14" fill="#a83b3b"/><ellipse cx="${MX}" cy="${MY + 2}" rx="12" ry="5" fill="#ff8a9a"/></g>`
      + `<g id="stom"><path d="M610 310 Q690 290 690 350 Q688 392 640 386 Q612 382 618 360 Q640 362 642 348 Q630 330 610 310 Z" fill="#ff9e8f" stroke="#e57787" stroke-width="3"/></g>`
      + `<path d="${P3}" stroke="#e8946a" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${P3}" stroke="#ffb38a" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      + label('mieng', MX - 26, MY - 4, 400, 150, L('Miệng', 'Mouth')) + label('thucquan', MX - 10, 240, 400, 250, L('Thực quản', 'Food pipe')) + label('daday', 690, 340, 760, 330, L('Dạ dày', 'Stomach')) + label('ruot', 540, 440, 400, 450, L('Ruột', 'Intestines'))
      + `<path id="p1" d="${P1}" fill="none"/><path id="p2" d="${P2}" fill="none"/><path id="p3" d="${P3}" fill="none"/>`
      + `<circle id="bolus" r="14" fill="#fff" stroke="#3a2d5f" stroke-width="3" opacity="0"/><g id="sparks"></g>`
      + Object.entries(FOODS).map(([k, f]) => `<g class="food" data-k="${k}" transform="translate(${TR[k][0]} ${TR[k][1]})"><circle r="56" fill="transparent"/>${f.art}</g>`).join('');
    const s = K.svg(stage, h);
    const ln = line(stage, L('👆 Kéo một món ăn vào miệng bé nhé!', '👆 Drag some food into her mouth!'));
    const bolus = K.$('#bolus', s);
    let busy = false, eaten = 0, alive = true;
    K.onLeave(() => { alive = false; });
    const hl = id => { K.$$('[id^="lb-"]', s).forEach(g => g.classList.remove('hl')); if (id) K.$('#lb-' + id, s).classList.add('hl'); };
    function travel(id, ms) {
      const p = K.$('#' + id, s), L = p.getTotalLength(), t0 = performance.now();
      return new Promise(res => {
        const f = now => {
          if (!alive) return;
          const k = Math.min(1, (now - t0) / ms), pt = p.getPointAtLength(L * k);
          bolus.setAttribute('cx', pt.x.toFixed(1)); bolus.setAttribute('cy', pt.y.toFixed(1));
          if (k < 1) requestAnimationFrame(f); else res();
        };
        requestAnimationFrame(f);
      });
    }
    async function journey(f) {
      busy = true;
      bolus.setAttribute('fill', f.c); bolus.setAttribute('cx', MX); bolus.setAttribute('cy', MY); bolus.setAttribute('opacity', 0);
      hl('mieng'); ln.textContent = L('👄 Miệng', '👄 Mouth');
      K.$('#mouth', s).classList.add('bd-chew'); [0, 300, 600, 900].forEach(t => K.later(() => K.sfx.pop(), t));
      await sayP(K, L(`Măm măm, ${f.n} ngon quá! Răng nhai nhai cho thức ăn nhỏ ra.`, `Yum yum, the ${f.n} is so tasty! Teeth chew and chew to make the food small.`)); if (!alive) return;
      K.$('#mouth', s).classList.remove('bd-chew');
      bolus.setAttribute('opacity', 1); hl('thucquan'); ln.textContent = L('⬇️ Thực quản', '⬇️ Food pipe');
      K.say(L('Ực! Thức ăn trượt xuống ống thực quản.', 'Gulp! The food slides down the food pipe. Its real name is the esophagus.'));
      await travel('p1', 2200); if (!alive) return;
      hl('daday'); ln.textContent = L('🥣 Dạ dày', '🥣 Stomach'); K.$('#stom', s).classList.add('bd-squish');
      K.say(L('Dạ dày bóp bóp, trộn thức ăn nhuyễn ra như cháo.', 'The stomach squeezes and mixes the food until it is soft and mushy, like porridge.'));
      await travel('p2', 2600); await wait(K, 600); if (!alive) return;
      K.$('#stom', s).classList.remove('bd-squish');
      hl('ruot'); ln.textContent = L('🌀 Ruột', '🌀 Intestines');
      K.say(L('Ruột dài ngoằn ngoèo lấy chất bổ, đưa vào máu đi nuôi cơ thể.', 'The long, twisty intestines take out the good stuff and send it into the blood to feed your body.'));
      await travel('p3', 4200); if (!alive) return;
      bolus.setAttribute('opacity', 0); hl(null);
      const sp = K.$('#sparks', s);
      sp.innerHTML = [[540, 250], [680, 230], [520, 470], [690, 480], [600, 540], [470, 360], [730, 380]].map(([x, y], i) => `<g class="bd-spark" style="animation-delay:${i * 0.12}s">${ART.star(x, y, 16, '#ffd84a')}</g>`).join('');
      K.sfx.magic(); ln.textContent = L('💪 Chất bổ giúp con lớn!', '💪 Good food helps you grow!');
      await sayP(K, L('Chất bổ giúp con lớn nhanh, khoẻ mạnh và có sức để chơi!', 'The good stuff helps you grow big and strong, with lots of energy to play!')); if (!alive) return;
      sp.innerHTML = '';
      eaten++; busy = false;
      if (eaten >= 2) K.win(L('Bé biết thức ăn đi đâu rồi!', 'Now you know where food goes!'));
      else { ln.textContent = L('👆 Cho bé ăn thêm một món nữa nhé!', '👆 Feed her one more food!'); K.say(L('Con cho bé ăn thêm một món nữa nhé!', 'Let\'s feed her one more food!')); }
    }
    K.$$('.food', s).forEach(g => {
      const f = FOODS[g.dataset.k];
      const d = K.drag(g, s, {
        onStart: () => { if (!busy) { K.sfx.tap(); K.say(f.n); } },
        onDrop: (x, y) => {
          if (busy) return false;
          if (Math.hypot(x - MX, y - MY) < 110) { g.style.display = 'none'; g.dataset.locked = 1; journey(f); return true; }
          return false;
        },
      });
    });
    K.say(L('Thức ăn đi đâu sau khi con ăn nhỉ? Con kéo một món ăn vào miệng bé để xem nhé!', 'Where does food go after you eat it? Drag some food into her mouth to find out!'));
  }

  /* ================= 4. Năm giác quan ================= */
  function runSenses(stage, K) {
    const OBJ = {
      flower: `<path d="M0 40 V140" stroke="#5fae3f" stroke-width="10"/><path d="M0 100 Q-40 80 -50 100 Q-30 120 0 110" fill="#73cf6a"/><g>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-36" rx="28" ry="40" fill="#ff8fc0" transform="rotate(${a})"/>`).join('')}<circle r="26" fill="#ffc63d"/></g><path d="M50 -60 q10 -10 20 0 t20 0 M60 -90 q10 -10 20 0 t20 0 M44 -30 q10 -10 20 0 t20 0" stroke="#ff8fc0" stroke-width="5" fill="none" stroke-linecap="round"/>`,
      bell: `<path d="M0 -110 V-90" stroke="#c9a54a" stroke-width="8"/><path d="M-80 60 Q-70 -90 0 -90 Q70 -90 80 60 Z" fill="#ffc63d" stroke="#e3a514" stroke-width="5"/><rect x="-92" y="56" width="184" height="18" rx="9" fill="#e3a514"/><circle cy="90" r="18" fill="#c9a54a"/><path d="M100 -40 q20 20 0 40 M120 -60 q34 40 0 80 M-100 -40 q-20 20 0 40 M-120 -60 q-34 40 0 80" stroke="#9a7bff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
      lemon: `<ellipse rx="100" ry="70" fill="#ffe14d" stroke="#e3c214" stroke-width="5"/><ellipse cx="-104" rx="14" ry="10" fill="#ffe14d"/><ellipse cx="104" rx="14" ry="10" fill="#ffe14d"/><ellipse cx="-30" cy="-30" rx="20" ry="10" fill="#fff" opacity=".5"/><path d="M40 -80 q30 -30 50 -10 q-30 10 -50 10 Z" fill="#5fbf4a"/>`,
      cat: `<path d="M70 40 Q140 20 120 -40" stroke="#ffb06b" stroke-width="16" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="50" rx="90" ry="60" fill="#ffb06b"/><circle cx="-40" cy="-40" r="62" fill="#ffb06b"/><path d="M-92 -70 L-90 -120 L-56 -92 Z M-24 -92 L10 -120 L12 -70 Z" fill="#ffb06b"/><path d="M-84 -82 L-84 -108 L-66 -92 Z M-14 -92 L4 -108 L4 -82 Z" fill="#ff8fc0"/><circle cx="-60" cy="-44" r="7" fill="#2b2238"/><circle cx="-20" cy="-44" r="7" fill="#2b2238"/><path d="M-46 -26 l6 6 l6 -6" stroke="#2b2238" stroke-width="3" fill="none"/><path d="M-80 -24 h-30 M-80 -16 h-28 M0 -24 h30 M0 -16 h28" stroke="#2b2238" stroke-width="2"/><path d="M-60 40 q10 -10 20 0 M0 60 q10 -10 20 0 M40 30 q10 -10 20 0" stroke="#e8904a" stroke-width="5" fill="none"/>`,
      rainbow: `${['#ff5d5d', '#ff9a3d', '#ffd84a', '#5fcf5a', '#4fa3ff', '#6a5ae0', '#b06ae0'].map((c, i) => `<path d="M${-140 + i * 16} 60 A${140 - i * 16} ${140 - i * 16} 0 0 1 ${140 - i * 16} 60" stroke="${c}" stroke-width="16" fill="none"/>`).join('')}${ART.cloud(-130, 66, 0.7, '')}${ART.cloud(130, 66, 0.7, '')}`,
    };
    const Q = [
      { o: 'flower', a: 'mui', q: L('Con dùng gì để ngửi bông hoa thơm?', 'What do you use to smell a sweet flower?'), ok: L('Đúng rồi! Mũi để ngửi. Hoa thơm quá!', 'Yes! Your nose is for smelling. The flower smells so nice!') },
      { o: 'bell', a: 'tai', q: L('Leng keng! Con dùng gì để nghe tiếng chuông?', 'Ding ding! What do you use to hear the bell?'), ok: L('Đúng rồi! Tai để nghe. Leng keng, leng keng!', 'Yes! Your ears are for hearing. Ding ding, ding ding!') },
      { o: 'lemon', a: 'luoi', q: L('Con dùng gì để nếm vị chua chua của quả chanh?', 'What do you use to taste a sour lemon?'), ok: L('Đúng rồi! Lưỡi để nếm. Chua quá đi!', 'Yes! Your tongue is for tasting. So sour!') },
      { o: 'cat', a: 'tay', q: L('Con dùng gì để sờ bộ lông mềm mại của chú mèo?', 'What do you use to feel the cat\'s soft fur?'), ok: L('Đúng rồi! Tay để sờ. Lông mèo mềm mềm!', 'Yes! Your hands are for touching. The fur is so soft!') },
      { o: 'rainbow', a: 'mat', q: L('Con dùng gì để nhìn cầu vồng bảy màu?', 'What do you use to see a colorful rainbow?'), ok: L('Đúng rồi! Mắt để nhìn. Cầu vồng đẹp quá!', 'Yes! Your eyes are for seeing. What a pretty rainbow!') },
    ];
    const FX = 270, FY = 290;
    const h = `<rect width="1000" height="600" fill="#fff3ef"/>`
      + `<circle cx="${FX - 150}" cy="${FY - 80}" r="38" fill="${HAIR}"/><circle cx="${FX + 150}" cy="${FY - 80}" r="38" fill="${HAIR}"/>`
      + `<g data-s="tai"><circle cx="${FX - 148}" cy="${FY + 10}" r="30" fill="${SK2}"/><circle cx="${FX + 148}" cy="${FY + 10}" r="30" fill="${SK2}"/></g>`
      + `<circle cx="${FX}" cy="${FY}" r="150" fill="${SK}"/><path d="M${FX - 150} ${FY - 10} Q${FX - 154} ${FY - 160} ${FX} ${FY - 162} Q${FX + 154} ${FY - 160} ${FX + 150} ${FY - 10} Q${FX + 120} ${FY - 96} ${FX + 50} ${FY - 104} Q${FX} ${FY - 70} ${FX - 60} ${FY - 96} Q${FX - 120} ${FY - 90} ${FX - 150} ${FY - 10} Z" fill="${HAIR}"/>`
      + `<g data-s="mat"><ellipse cx="${FX - 52}" cy="${FY - 10}" rx="16" ry="20" fill="#2b2238"/><ellipse cx="${FX + 52}" cy="${FY - 10}" rx="16" ry="20" fill="#2b2238"/><circle cx="${FX - 46}" cy="${FY - 18}" r="6" fill="#fff"/><circle cx="${FX + 58}" cy="${FY - 18}" r="6" fill="#fff"/></g>`
      + `<g data-s="mui"><path d="M${FX - 8} ${FY + 20} Q${FX} ${FY + 52} ${FX + 14} ${FY + 44}" stroke="#d79a7a" stroke-width="7" fill="none" stroke-linecap="round"/></g>`
      + `<g data-s="luoi"><path d="M${FX - 44} ${FY + 72} Q${FX} ${FY + 130} ${FX + 44} ${FY + 72} Z" fill="#a83b3b"/><ellipse cx="${FX}" cy="${FY + 98}" rx="22" ry="14" fill="#ff7a8a"/></g>`
      + `<circle cx="${FX - 96}" cy="${FY + 50}" r="18" fill="#ff8f8f" opacity=".4"/><circle cx="${FX + 96}" cy="${FY + 50}" r="18" fill="#ff8f8f" opacity=".4"/>`
      + `<g data-s="tay" transform="translate(470 470) rotate(-15)"><rect x="-24" y="0" width="48" height="80" rx="20" fill="#ff8fc0"/><rect x="-36" y="-50" width="72" height="62" rx="26" fill="${SK}"/>${[-27, -9, 9, 27].map(x => `<rect x="${x - 8}" y="-96" width="16" height="56" rx="8" fill="${SK}"/>`).join('')}<rect x="30" y="-48" width="16" height="44" rx="8" fill="${SK}" transform="rotate(30 38 -26)"/></g>`
      + `<rect x="560" y="60" width="400" height="420" rx="30" fill="#fff" stroke="#ffd0c8" stroke-width="4"/><g id="obj" transform="translate(760 270)"></g>`
      + `<g id="stars">${[0, 1, 2, 3, 4].map(i => `<g class="sl" data-i="${i}">${ART.star(650 + i * 55, 530, 22, '#e6dff3')}</g>`).join('')}</g>`;
    const s = K.svg(stage, h);
    const ln = line(stage);
    const tb = el('div', 'toolbar bd-senses');
    const SN = { mat: L('👀 Mắt', '👀 Eyes'), tai: L('👂 Tai', '👂 Ears'), mui: L('👃 Mũi', '👃 Nose'), luoi: L('👅 Lưỡi', '👅 Tongue'), tay: L('✋ Tay', '✋ Hands') };
    tb.innerHTML = Object.entries(SN).map(([k, v]) => `<button class="chip" data-a="${k}">${v}</button>`).join('');
    stage.appendChild(tb);
    const order = K.shuffle(Q);
    let qi = 0, score = 0, lock = false;
    function ask() {
      const q = order[qi];
      K.$$('.hl', s).forEach(n => n.classList.remove('hl'));
      const o = K.$('#obj', s); o.innerHTML = `<g class="fadein">${OBJ[q.o]}</g>`;
      ln.textContent = '❓ ' + q.q; lock = false;
      if (q.o === 'bell') K.tone([1318, 1568, 1318, 1568], 0.12, 'triangle', 0.12);
      K.say(q.q);
    }
    K.$$('.chip', tb).forEach(b => K.tap(b, () => {
      if (lock) return;
      const q = order[qi], a = b.dataset.a;
      const part = K.$(`[data-s="${a}"]`, s);
      if (a === q.a) {
        lock = true; score++;
        part.classList.add('hl'); K.wiggle(part); K.sfx.good();
        const r = b.getBoundingClientRect(); K.burst(r.left + r.width / 2, r.top, '⭐', 6);
        K.$(`.sl[data-i="${score - 1}"] path`, s).setAttribute('fill', '#ffc63d');
        ln.textContent = '✅ ' + q.ok;
        K.say(q.ok, { onend: () => {
          if (score >= 5) { K.win(L('Bé biết hết 5 giác quan rồi!', 'You know all 5 senses!')); return; }
          qi++; K.later(ask, 400);
        } });
      } else {
        K.sfx.oops(); K.wiggle(b);
        K.say(L(`${SN[a].split(' ')[1]} à? Chưa đúng rồi, con thử lại nhé!`, `${SN[a].split(' ')[1]}? Not quite. Try again!`));
      }
    }));
    K.$('#obj', s).innerHTML = OBJ[order[0].o];
    K.say(L('Mình có năm giác quan: mắt để nhìn, tai để nghe, mũi để ngửi, lưỡi để nếm và tay để sờ.', 'We have five senses: eyes to see, ears to hear, a nose to smell, a tongue to taste, and hands to touch.'), { onend: () => K.later(ask, 300) });
    ln.textContent = '👀 👂 👃 👅 ✋';
  }

  /* ================= 5. Đánh răng ================= */
  function runTeeth(stage, K) {
    const top = [0, 1, 2, 3, 4, 5].map(i => ({ x: 280 + i * 88, y: 150 + Math.abs(i - 2.5) * 10, up: true }));
    const bot = [0, 1, 2, 3, 4, 5].map(i => ({ x: 280 + i * 88, y: 380 - Math.abs(i - 2.5) * 10, up: false }));
    const teeth = [...top, ...bot];
    const germAt = K.shuffle(teeth.map((_, i) => i)).slice(0, 8);
    const GC = ['#7bd389', '#b08cff', '#ffb84d', '#6fd0e0'];
    const germ = (x, y, c, i) => `<g class="germ" data-i="${i}"><g class="bd-shiver" style="animation-delay:${(i * 0.13).toFixed(2)}s"><path d="M${x - 26} ${y + 18} Q${x - 34} ${y - 22} ${x} ${y - 26} Q${x + 34} ${y - 22} ${x + 26} ${y + 18} Q${x + 14} ${y + 10} ${x + 8} ${y + 20} Q${x} ${y + 10} ${x - 8} ${y + 20} Q${x - 14} ${y + 10} ${x - 26} ${y + 18} Z" fill="${c}"/><path d="M${x - 14} ${y - 22} l-6 -12 M${x + 14} ${y - 22} l6 -12" stroke="${c}" stroke-width="4" stroke-linecap="round"/><circle cx="${x - 9}" cy="${y - 6}" r="6" fill="#fff"/><circle cx="${x + 9}" cy="${y - 6}" r="6" fill="#fff"/><circle cx="${x - 8}" cy="${y - 5}" r="3" fill="#2b2238"/><circle cx="${x + 10}" cy="${y - 5}" r="3" fill="#2b2238"/><path d="M${x - 6} ${y + 6} Q${x} ${y + 2} ${x + 6} ${y + 6}" stroke="#2b2238" stroke-width="2.5" fill="none"/></g></g>`;
    let h = `<rect width="1000" height="600" fill="#ffe9ec"/><ellipse cx="500" cy="300" rx="420" ry="250" fill="#f37a92"/><ellipse cx="500" cy="300" rx="380" ry="214" fill="#e2566e"/><ellipse cx="500" cy="300" rx="350" ry="190" fill="#7a2638"/>`
      + `<defs><clipPath id="bdMouth"><ellipse cx="500" cy="300" rx="350" ry="190"/></clipPath></defs><g clip-path="url(#bdMouth)"><ellipse cx="500" cy="400" rx="190" ry="70" fill="#ff7a8a"/><path d="M500 350 V420" stroke="#e0586a" stroke-width="5"/><path d="M100 100 H900 V215 Q500 150 100 215 Z" fill="#ff9aac"/><path d="M100 500 H900 V400 Q500 455 100 400 Z" fill="#ff9aac"/></g>`;
    teeth.forEach((t, i) => {
      const y0 = t.up ? t.y : t.y - 10;
      h += `<g class="tooth"><rect x="${t.x - 36}" y="${y0}" width="72" height="${t.up ? 96 : 86}" rx="22" fill="#fff" stroke="#efe6d8" stroke-width="3"/><rect class="stain" data-i="${i}" x="${t.x - 30}" y="${y0 + 8}" width="60" height="${t.up ? 80 : 70}" rx="18" fill="#d9c25a" opacity="${germAt.includes(i) ? 0.8 : 0}"/></g>`;
    });
    germAt.forEach((ti, k) => { const t = teeth[ti]; h += germ(t.x, t.up ? t.y + 48 : t.y + 34, GC[k % 4], ti); });
    h += `<g id="foam"></g><g id="shine"></g><g id="brush" transform="translate(880 520)" pointer-events="none"><g transform="rotate(-35)"><rect x="-12" y="0" width="24" height="170" rx="12" fill="#4fa3ff"/><rect x="-10" y="60" width="20" height="40" rx="8" fill="#7cc0ff"/><rect x="-20" y="-50" width="40" height="54" rx="8" fill="#fff" stroke="#cfd6e6" stroke-width="3"/>${[-12, -4, 4, 12].map(x => `<rect x="${x - 2}" y="-64" width="5" height="18" rx="2" fill="#bfe6ff"/>`).join('')}<ellipse cx="0" cy="-68" rx="24" ry="10" fill="#fff"/></g></g>`;
    const s = K.svg(stage, h);
    const ln = line(stage, L('👆 Kéo ngón tay chà lên răng để đuổi vi khuẩn!', '👆 Rub your finger over the teeth to chase the germs away!'));
    const brush = K.$('#brush', s), foam = K.$('#foam', s);
    const hp = {}; germAt.forEach(i => hp[i] = 700);
    let down = false, lastP = null, lastFoam = 0, lastSnd = 0, left = germAt.length, done = false;
    s.style.touchAction = 'none';
    const move = e => {
      const p = K.pt(s, e);
      brush.setAttribute('transform', `translate(${(p.x + 20).toFixed(0)} ${(p.y + 30).toFixed(0)})`);
      if (!down || done) { lastP = p; return; }
      const d = lastP ? Math.hypot(p.x - lastP.x, p.y - lastP.y) : 0; lastP = p;
      const now = performance.now();
      if (now - lastFoam > 60 && d > 2) { lastFoam = now; foam.insertAdjacentHTML('beforeend', `<circle class="bd-foam" cx="${(p.x + (Math.random() - .5) * 40).toFixed(0)}" cy="${(p.y + (Math.random() - .5) * 30).toFixed(0)}" r="${8 + rnd(12)}" fill="#fff" stroke="#d9f0ff" stroke-width="2"/>`); if (foam.children.length > 40) foam.firstChild.remove(); }
      if (now - lastSnd > 260 && d > 4) { lastSnd = now; K.noise(0.18, 0.05, 2500); }
      germAt.forEach(i => {
        if (hp[i] <= 0) return;
        const t = teeth[i], gy = t.up ? t.y + 48 : t.y + 34;
        if (Math.abs(p.x - t.x) < 52 && Math.abs(p.y - gy) < 62) {
          hp[i] -= d;
          K.$(`.stain[data-i="${i}"]`, s).setAttribute('opacity', (Math.max(0, hp[i]) / 700 * 0.8).toFixed(2));
          if (hp[i] <= 0) {
            const g = K.$(`.germ[data-i="${i}"]`, s); g.classList.add('bd-pop'); K.later(() => g.remove(), 450);
            K.sfx.pop(); K.burst(e.clientX, e.clientY, '✨', 5); left--;
            ln.textContent = left ? L(`🦠 Còn ${left} con vi khuẩn`, `🦠 ${left} germ${left > 1 ? 's' : ''} left`) : L('✨ Sạch bong!', '✨ Squeaky clean!');
            if (left && Math.random() < 0.5) K.say(K.pick(L(['Bye bye vi khuẩn!', 'Đi chỗ khác chơi nha!', 'Sạch rồi!', 'Chà tiếp nào!'], ['Bye bye, germ!', 'Go away, germ!', 'All clean!', 'Keep brushing!'])));
            if (!left) finish();
          }
        }
      });
    };
    s.addEventListener('pointerdown', e => { down = true; lastP = null; s.setPointerCapture(e.pointerId); move(e); });
    s.addEventListener('pointermove', move);
    const up = () => { down = false; };
    s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
    function finish() {
      done = true;
      K.$('#shine', s).innerHTML = teeth.map((t, i) => i % 2 ? '' : `<g class="bd-spark" style="animation-delay:${i * 0.1}s">${ART.star(t.x + 18, (t.up ? t.y + 20 : t.y + 10), 12, '#fff8b0')}</g>`).join('');
      K.sfx.magic();
      K.later(() => K.sayQ(L(['Răng trắng tinh rồi!', 'Con nhớ đánh răng hai lần mỗi ngày: buổi sáng và trước khi đi ngủ nhé.'], ['Your teeth are sparkly white!', 'Remember to brush your teeth two times a day: in the morning and before bed.']), () => K.win(L('Hàm răng của bé sạch bong!', 'Squeaky clean teeth!'))), 500);
    }
    K.say(L('Ối, có vi khuẩn trên răng! Con cầm bàn chải chà thật kỹ để đuổi chúng đi nhé!', 'Oh no, there are germs on the teeth! Grab the toothbrush and scrub them away!'));
  }
})();
