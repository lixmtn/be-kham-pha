'use strict';
/* Bé Khám Phá — Nhà Khoa Học: 8 nhà khoa học, mỗi người = vài trang chuyện ngắn + thí nghiệm chạm/kéo + "Bé học được gì". */
(() => {
  const A = ART;
  document.head.insertAdjacentHTML('beforeend', `<style>
    svg .sc-fall { animation: scFall 1.3s cubic-bezier(.55,0,1,.45) .5s both; }
    @keyframes scFall { from { transform: translateY(-160px); } 78% { transform: translateY(0); } 88% { transform: translateY(-16px); } to { transform: translateY(0); } }
    svg .sc-popin { animation: scPop .4s cubic-bezier(.3,1.6,.6,1) both; animation-delay: var(--d, 1.7s); transform-box: fill-box; transform-origin: center; }
    @keyframes scPop { from { transform: scale(0); opacity: 0; } }
    svg .sc-drip { animation: scDrip 1.1s ease-in infinite; }
    @keyframes scDrip { from { transform: translateY(0); opacity: 1; } to { transform: translateY(80px); opacity: 0; } }
    svg .sc-bub { animation: scBub 1.5s ease-out infinite; }
    @keyframes scBub { from { transform: translateY(0); opacity: .95; } to { transform: translateY(-110px); opacity: 0; } }
    svg .sc-flow { stroke-dasharray: 5 20; animation: scFlow .5s linear infinite; }
    @keyframes scFlow { to { stroke-dashoffset: -25; } }
    svg .sc-blink { animation: scBlink 1.6s ease-in-out infinite; }
    @keyframes scBlink { 50% { opacity: .35; } }
    svg .sc-flick { animation: scFlick .15s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: right center; }
    @keyframes scFlick { to { transform: scaleX(1.35); } }
    svg .sc-swing { animation: scSwing 2.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes scSwing { 25% { transform: rotate(-14deg); } 75% { transform: rotate(14deg); } }
    svg text { font-family: ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", system-ui, sans-serif; font-weight: 800; }
    svg .sc-btn { cursor: pointer; }
    svg .nopt { pointer-events: none; }
  </style>`);

  /* ---------------- helpers ---------------- */
  const P = (o, say) => say ? `<g data-say="${say}">${A.person(o)}</g>` : A.person(o);
  const txt = (x, y, s, size = 28, fill = '#3a2d5f', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" ${extra}>${s}</text>`;
  function bubble(x, y, text, o = {}) {
    const size = o.size || 28, w = o.w || text.length * size * 0.56 + 44, h = o.h || size * 2.2;
    return `<g ${o.say ? `data-say="${o.say}"` : ''} class="${o.cls || ''}" style="${o.style || ''}"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="#fff" stroke="#3a2d5f22" stroke-width="3"/>
      <path d="M${x + (o.tail ?? -30)} ${y + h / 2 - 3} l${o.tx ?? -18} 30 l30 -30 Z" fill="#fff"/>${txt(x, y + size * 0.35, text, size, o.fill || '#3a2d5f')}</g>`;
  }
  function thought(x, y, r, inner, tx, ty) { // bong bóng suy nghĩ, đuôi chấm tròn về (tx, ty)
    return `<g><circle cx="${tx}" cy="${ty}" r="8" fill="#fff"/><circle cx="${(tx * 2 + x) / 3}" cy="${(ty * 2 + y + r) / 3}" r="13" fill="#fff"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#3a2d5f18" stroke-width="3"/>${inner}</g>`;
  }
  function tween(svg, ms, fn, done) {
    const t0 = performance.now();
    const step = now => { if (!svg.isConnected) return; const t = Math.min(1, (now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(step); else done && done(); };
    requestAnimationFrame(step);
  }
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const mid = node => { const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const mixHex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const setT = (n, x, y, extra = '') => n.setAttribute('transform', `translate(${x} ${y}) ${extra}`);

  /* ---------------- đồ vật dùng chung ---------------- */
  const apple = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="16" fill="#e8423c"/><path d="M0 -14 q2 -8 7 -10" stroke="#6b3e1e" stroke-width="3" fill="none"/><ellipse cx="9" cy="-15" rx="7" ry="3.5" fill="#5fbf4a" transform="rotate(-30 9 -15)"/><circle cx="-6" cy="-5" r="4" fill="#fff" opacity=".55"/></g>`;
  const earth = (x, y, r) => `<g><circle cx="${x}" cy="${y}" r="${r}" fill="#4fa3ff"/><path d="M${x - r * .6} ${y - r * .3} q${r * .3} ${-r * .5} ${r * .6} ${-r * .2} q${r * .1} ${r * .4} ${-r * .2} ${r * .6} q${-r * .4} ${r * .1} ${-r * .4} ${-r * .4} Z" fill="#5fbf5a"/><path d="M${x + r * .2} ${y + r * .1} q${r * .5} ${-r * .2} ${r * .6} ${r * .3} q${-r * .2} ${r * .5} ${-r * .5} ${r * .3} Z" fill="#5fbf5a"/></g>`;
  const scope = (x, y, ang = -30, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 L-30 80 M0 0 L30 80 M0 0 L0 84" stroke="#6b3e1e" stroke-width="6" stroke-linecap="round"/><g transform="rotate(${ang})"><rect x="-50" y="-11" width="130" height="22" rx="5" fill="#b77a45"/><rect x="72" y="-15" width="22" height="30" rx="4" fill="#7a4f24"/><rect x="-62" y="-8" width="16" height="16" rx="3" fill="#7a4f24"/><path d="M-20 -11 v22 M30 -11 v22" stroke="#ffc63d" stroke-width="4"/></g></g>`;
  const tower = (x, y, s = 1, c = '#f2c38a') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-26" y="-230" width="52" height="230" fill="${c}"/><path d="M-34 -230 L0 -280 L34 -230 Z" fill="#c0563d"/><rect x="-10" y="-200" width="20" height="30" rx="10" fill="#8a5a34"/><rect x="-10" y="-130" width="20" height="30" rx="10" fill="#8a5a34"/></g>`;
  const temple = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-170" y="-20" width="340" height="20" fill="#e8e1d0"/><rect x="-150" y="-36" width="300" height="16" fill="#f4efe2"/>${[-120, -60, 0, 60, 120].map(cx => `<rect x="${cx - 14}" y="-196" width="28" height="160" fill="#fbf8ef"/><path d="M${cx - 6} -190 v148 M${cx + 6} -190 v148" stroke="#e3dcc8" stroke-width="3"/>`).join('')}<rect x="-160" y="-216" width="320" height="22" fill="#f4efe2"/><path d="M-170 -216 L0 -290 L170 -216 Z" fill="#fbf8ef" stroke="#e3dcc8" stroke-width="4"/></g>`;
  const book = (x, y, c = '#4fa3ff', s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-30 -10 -56 0 V-50 Q-30 -60 0 -50 Z" fill="#fff" stroke="${c}" stroke-width="5"/><path d="M0 0 Q30 -10 56 0 V-50 Q30 -60 0 -50 Z" fill="#fff" stroke="${c}" stroke-width="5"/><path d="M-44 -38 h30 M-44 -26 h30 M14 -38 h30 M14 -26 h30" stroke="#d9d6ea" stroke-width="3"/></g>`;
  const medal = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 -60 L-4 -20 M14 -60 L4 -20" stroke="#4fa3ff" stroke-width="10"/><circle r="24" fill="#ffc63d" stroke="#e3a514" stroke-width="4"/>${A.star(0, 0, 12, '#fff3b0')}</g>`;
  const flaskSm = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 -50 h16 v18 l22 32 h-60 l22 -32 Z" fill="#eef7ff" stroke="#9ccbe8" stroke-width="3"/><path d="M-22 -14 h44 l8 14 h-60 Z" fill="${c}"/></g>`;
  const candle = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-10" y="-50" width="20" height="50" rx="3" fill="#fff4dc"/><path d="M0 -50 v-8" stroke="#3a2d2a" stroke-width="2"/><g class="sc-blink"><ellipse cx="0" cy="-68" rx="8" ry="14" fill="#ffb03d"/><ellipse cx="0" cy="-64" rx="4" ry="8" fill="#fff3a0"/></g><circle cx="0" cy="-64" r="60" fill="#ffd27a" opacity=".12"/></g>`;
  function bulb(x, y, s = 1, lit = false, id = '') {
    return `<g transform="translate(${x} ${y}) scale(${s})" ${id ? `id="${id}"` : ''}>${lit ? '<circle cy="-10" r="120" fill="#fff6a0" opacity=".35"/><circle cy="-10" r="80" fill="#fff6a0" opacity=".4"/>' : ''}
      <path d="M-40 -20 A50 50 0 1 1 40 -20 Q22 4 20 30 H-20 Q-22 4 -40 -20 Z" fill="${lit ? '#fff3a0' : '#eef3f8'}" stroke="#b9c6d6" stroke-width="4"/>
      <path d="M-10 28 L-8 -10 L-3 -20 L2 -10 L7 -20 L10 -10 L10 28" stroke="${lit ? '#ff9a2a' : '#8a8a96'}" stroke-width="3.5" fill="none" stroke-linejoin="round"/>
      <rect x="-22" y="30" width="44" height="30" rx="4" fill="#a9b1bd"/><path d="M-22 40 h44 M-22 50 h44" stroke="#7d8796" stroke-width="3"/><rect x="-12" y="60" width="24" height="10" rx="3" fill="#59616e"/></g>`;
  }
  function board(icons) { // khung "Bé học được gì?"
    return `<rect x="350" y="40" width="610" height="470" rx="36" fill="#fff" stroke="#ffe08a" stroke-width="8"/>
      ${txt(655, 100, L('⭐ Bé học được gì? ⭐', '⭐ What did we learn? ⭐'), 38, '#e3a514')}${icons}`;
  }
  const learnBg = () => `<rect width="1000" height="600" fill="#fff6dc"/>${[...Array(14)].map((_, i) => A.star(40 + (i * 137) % 940, 30 + (i * 89) % 560, 8 + i % 3 * 3, '#ffe08a')).join('')}`;
  const thumb = (o, bg, extra = '') => `<rect width="200" height="160" fill="${bg}"/>${extra}${A.person(Object.assign({}, o, { x: 100, y: 228, s: 0.98, cls: 'still' }))}`;
  const sceneDark = () => `<rect width="1000" height="600" fill="#1e2148"/>`;

  /* ---------------- chân dung ---------------- */
  const NEWTON = { hair: 'wig', hc: '#d9d2c4', style: 'coat', top: '#5a4fa0', bottom: '#3a3346' };
  const GALILEO = { hair: 'bald', hc: '#9a5a2a', beard: 1, bc: '#9a5a2a', style: 'robe', top: '#3a3346', belt: '#6b5a8a' };
  const ARCHI = { hair: 'curly', hc: '#6a3b20', beard: 1, bc: '#6a3b20', style: 'robe', top: '#fbfbff', hat: 'laurel', belt: '#c9a54a', skin: 'mid' };
  const CURIE = { hair: 'bun', hc: '#7a5236', style: 'dress', top: '#2f2a3a', bottom: '#2f2a3a' };
  const EDISON = { hair: 'side', hc: '#c9c4bb', style: 'coat', top: '#3a3346', bottom: '#2b2b35' };
  const DARWIN = { hair: 'bald', hc: '#f4f4f4', beard: 'long', bc: '#f4f4f4', style: 'coat', top: '#2f3a4a', bottom: '#2b2b35' };
  const EINSTEIN = { hair: 'wild', hc: '#eeeeee', stache: 1, bc: '#d8d8d8', style: 'coat', top: '#7a7a8c', bottom: '#4a4a58' };
  const LDC = { hair: 'short', hc: '#2b1d14', glasses: 1, skin: 'mid', style: 'shirt', top: '#ffffff', bottom: '#3b4a7a' };

  /* =============== 1. NEWTON =============== */
  const newton = {
    id: 'newton', title: 'Isaac Newton', emoji: '🍎', col: 'coral',
    thumb: thumb(NEWTON, '#ffe1dc', apple(160, 40, 1.2) + apple(36, 100, 0.9)),
    run(stage, K) {
      const treeApples = [[420, 250], [500, 150], [580, 230], [470, 330], [612, 300], [380, 310]];
      K.story(stage, {
        onEnd: () => K.win(L('Bé tò mò giống chú Newton!', 'You are curious, just like Newton!')),
        pages: [
          {
            scene: A.scene({}) + A.house(840, 480, 0.9) + A.tree(330, 500, 1.3, { fruit: '#e8423c', n: 6 }) + P({ ...NEWTON, x: 580, y: 530, arms: 'wave' }, L('Chào bé! Chú là Isaac Newton.', 'Hello! I am Isaac Newton.')),
            text: L('Ngày xưa, ở nước Anh, có một chú tên là Isaac Newton. Chú rất thích suy nghĩ về mọi thứ.', 'A long time ago, in England, there was a man named Isaac Newton. He loved to think about everything.'),
          },
          {
            scene: A.scene({}) + A.tree(420, 520, 1.5, { fruit: '#e8423c', n: 5 }) + P({ ...NEWTON, x: 476, y: 540, mood: 'wow', arms: ['hip', 'down'] }, L('Ối! Quả táo rơi trúng đầu chú!', 'Ouch! An apple fell on my head!'))
              + `<g transform="translate(482 330)"><g class="sc-fall">${apple(0, 0, 1.3)}</g></g>`
              + `<g class="sc-popin">${txt(610, 330, L('Bịch!', 'Bonk!'), 56, '#e0584a', 'middle', 'stroke="#fff" stroke-width="6" paint-order="stroke"')}</g>`,
            text: L('Một hôm, chú ngồi dưới gốc cây táo. Bịch! Một quả táo rơi xuống, trúng đầu chú.', 'One day, he sat under an apple tree. Bonk! An apple fell down and landed on his head.'),
          },
          {
            scene: A.scene({ clouds: false }) + P({ ...NEWTON, x: 230, y: 540, arms: ['hip', 'point'] }, L('Vì sao quả táo lại rơi xuống nhỉ?', 'Why did the apple fall down?'))
              + thought(640, 250, 190, earth(640, 360, 70) + apple(640, 140, 1.6) + `<path d="M640 170 V270" stroke="#e0584a" stroke-width="10" stroke-linecap="round" class="sc-blink"/><path d="M620 250 L640 280 L660 250" stroke="#e0584a" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 330, 380)
              + `<g data-say="${L('Trái Đất kéo mọi thứ về phía mình. Đó là trọng lực.', 'The Earth pulls everything toward it. That is gravity.')}">${txt(640, 560, L('Trọng lực', 'Gravity'), 44, '#e0584a', 'middle', 'stroke="#fff" stroke-width="6" paint-order="stroke"')}</g>`,
            text: L('Chú tự hỏi: vì sao táo rơi xuống, mà không bay lên trời? À! Trái Đất kéo mọi thứ về phía mình. Đó là trọng lực.', 'He wondered: why does the apple fall down, and not fly up into the sky? Aha! The Earth pulls everything toward it. That is called gravity.'),
          },
          {
            scene: A.scene({}) + A.tree(500, 500, 1.6) + P({ ...NEWTON, x: 170, y: 545, s: 0.9, arms: ['down', 'point'] }, L('Bé thử chạm vào quả táo xem nào!', 'Try tapping an apple!'))
              + treeApples.map(([x, y]) => `<g class="sc-apple" data-p="${x},${y}" transform="translate(${x} ${y})">${apple(0, 0, 1.7)}<circle r="34" fill="#fff" fill-opacity="0"/></g>`).join(''),
            text: L('Mình cùng thử nhé! Quả táo sẽ rơi lên trời, hay rơi xuống đất?', 'Let\'s try it! Will the apple fall up to the sky, or down to the ground?'),
            hint: L('Bé chạm vào quả táo trên cây nhé!', 'Tap the apples on the tree!'),
            act: (svg, done) => {
              let n = 0;
              svg.querySelectorAll('.sc-apple').forEach(a => K.tap(a, () => {
                if (a.dataset.f) return; a.dataset.f = 1; K.sfx.whoosh();
                let [x, y] = a.dataset.p.split(',').map(Number), vy = 0, vx = (Math.random() - .5) * 90, last = performance.now(), bounces = 0;
                const floor = 525 + Math.random() * 25;
                const step = now => {
                  if (!svg.isConnected) return;
                  const dt = Math.min(.04, (now - last) / 1000); last = now;
                  vy += 1700 * dt; y += vy * dt; x += vx * dt;
                  if (y >= floor) {
                    y = floor; if (!bounces++) K.sfx.thump(); vy = -vy * 0.4; vx *= .6;
                    if (Math.abs(vy) < 90) { setT(a, x, y); landed(); return; }
                  }
                  setT(a, x, y); requestAnimationFrame(step);
                };
                requestAnimationFrame(step);
                function landed() {
                  n++;
                  const msg = [L('Rơi xuống đất rồi! Trọng lực kéo quả táo xuống.', 'It fell to the ground! Gravity pulled the apple down.'), L('Lại rơi xuống nữa! Quả táo không bao giờ bay lên trời.', 'Down again! Apples never fly up into the sky.'), L('Ba quả rồi! Thứ gì cũng rơi xuống đất.', 'Three apples! Everything falls down to the ground.')][n - 1];
                  if (msg) K.say(msg);
                  if (n === 3) done();
                }
              }));
            },
          },
          {
            scene: `<rect width="1000" height="600" fill="#2a2550"/><rect y="520" width="1000" height="80" fill="#3a3266"/><rect x="950" width="50" height="600" fill="#e8e4f8"/>
              <rect x="20" y="230" width="110" height="140" fill="#ffe9a0"/>${A.sun(70, 300, 26)}<rect x="20" y="230" width="110" height="140" fill="none" stroke="#8a5a34" stroke-width="10"/>
              <rect id="sc-beam" x="125" y="288" width="825" height="24" fill="#fffbe6" opacity=".9"/><rect x="125" y="280" width="825" height="40" fill="#fffbe6" opacity=".15" id="sc-beamglow"/>
              ${L(['đỏ', 'cam', 'vàng', 'lục', 'lam', 'chàm', 'tím'], ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet']).map((n, i) => `<polygon class="sc-band" data-say="${L('Màu ' + n, 'The color ' + n)}" points="543,300 543,300 543,300" fill="${['#ff3b3b', '#ff9a2a', '#ffe23d', '#3fcf5e', '#4fa3ff', '#4b4fc9', '#9a5ad1'][i]}"/>`).join('')}
              <rect x="700" y="470" width="220" height="16" rx="6" fill="#8a5a34"/><rect x="720" y="486" width="14" height="40" fill="#8a5a34"/><rect x="886" y="486" width="14" height="40" fill="#8a5a34"/>
              ${P({ ...NEWTON, x: 240, y: 570, s: 0.85, arms: ['down', 'point'] }, L('Chú Newton dùng lăng kính để nghiên cứu ánh sáng.', 'Newton used a prism to study light.'))}
              <g id="sc-prism" transform="translate(810 420)"><polygon points="0,-80 70,50 -70,50" fill="#bfe6ff" fill-opacity=".55" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><line id="sc-inside" x1="-43" y1="0" x2="43" y2="0" stroke="#fff" stroke-width="10" opacity="0"/><circle r="90" fill="#fff" fill-opacity="0"/></g>
              ${txt(810, 560, L('Lăng kính', 'Prism'), 26, '#fff')}`,
            text: L('Chú Newton còn nghiên cứu ánh sáng. Chú dùng một miếng thuỷ tinh hình tam giác, gọi là lăng kính.', 'Newton also studied light. He used a triangle-shaped piece of glass called a prism.'),
            hint: L('Bé kéo lăng kính vào tia nắng nhé!', 'Drag the prism into the sunbeam!'),
            act: (svg, done) => {
              const prism = svg.querySelector('#sc-prism'), bands = [...svg.querySelectorAll('.sc-band')];
              K.drag(prism, svg, {
                onDrop: (x, y) => {
                  if (Math.abs(y - 300) > 110 || x < 260 || x > 780) { K.say(L('Kéo lăng kính vào chỗ tia nắng màu trắng nhé!', 'Drag the prism into the white sunbeam!')); return false; }
                  setT(prism, 500, 300); prism.dataset.locked = 1;
                  svg.querySelector('#sc-beam').setAttribute('width', 457 - 125);
                  svg.querySelector('#sc-beamglow').setAttribute('width', 457 - 125);
                  svg.querySelector('#sc-inside').setAttribute('opacity', 1);
                  K.sfx.magic();
                  tween(svg, 1300, t => {
                    const e = ease(t), ex = 543 + (950 - 543) * e;
                    bands.forEach((b, i) => {
                      const y0 = 300 + (160 + i * 40 - 300) * e, y1 = 300 + (200 + i * 40 - 300) * e;
                      b.setAttribute('points', `543,${296 + i} ${ex},${y0} ${ex},${y1} 543,${297 + i}`);
                    });
                  }, () => { K.say(L('Ồ! Ánh sáng trắng tách ra thành bảy màu: đỏ, cam, vàng, lục, lam, chàm, tím. Giống cầu vồng!', 'Wow! The white light splits into seven colors: red, orange, yellow, green, blue, indigo, violet. Just like a rainbow!')); done(); });
                  return true;
                },
              });
            },
          },
          {
            scene: learnBg() + P({ ...NEWTON, x: 180, y: 540, mood: 'happy', arms: 'wave' }, L('Con đã làm thí nghiệm rồi!', 'You did the experiment!')) + board(
              `<g data-say="${L('Trọng lực kéo mọi thứ rơi xuống đất.', 'Gravity pulls everything down to the ground.')}">${earth(470, 260, 60)}${apple(470, 160, 1.4)}<path d="M470 180 v40" stroke="#e0584a" stroke-width="7" stroke-linecap="round"/>${txt(470, 370, L('Trọng lực', 'Gravity'), 30)}${txt(470, 405, L('kéo mọi thứ xuống', 'pulls things down'), 22, '#7d72a0')}</g>
              <g data-say="${L('Ánh sáng trắng có bảy màu cầu vồng.', 'White light has the seven colors of the rainbow.')}">${['#ff3b3b', '#ff9a2a', '#ffe23d', '#3fcf5e', '#4fa3ff', '#4b4fc9', '#9a5ad1'].map((c, i) => `<path d="M${700 + i * 9} 300 A${120 - i * 12} ${120 - i * 12} 0 0 1 ${940 - i * 9} 300" stroke="${c}" stroke-width="10" fill="none" transform="translate(-50 0)"/>`).join('')}${txt(770, 370, L('7 màu cầu vồng', '7 rainbow colors'), 30)}${txt(770, 405, L('trong ánh sáng trắng', 'inside white light'), 22, '#7d72a0')}</g>`),
            text: L('Trọng lực kéo mọi thứ rơi xuống đất. Và ánh sáng trắng có bảy màu cầu vồng.', 'Gravity pulls everything down to the ground. And white light has the seven colors of the rainbow.'),
          },
        ],
      });
    },
  };

  /* =============== 2. GALILEO =============== */
  const galileo = {
    id: 'galileo', title: 'Galileo', emoji: '🔭', col: 'grape',
    thumb: `<rect width="200" height="160" fill="#2c3168"/>${A.star(30, 30, 8, '#fff')}${A.star(170, 50, 6, '#fff')}<circle cx="160" cy="24" r="14" fill="#fff4c2"/>` + A.person(Object.assign({}, GALILEO, { x: 100, y: 228, s: 0.98, cls: 'still' })),
    run(stage, K) {
      const TARGETS = [
        { x: 190, y: 150, say: L('Mặt Trăng có rất nhiều cái hố tròn!', 'The Moon has lots of round craters!'), label: L('Hố trên Mặt Trăng', 'Moon craters') },
        { x: 770, y: 140, say: L('Ngôi sao sáng này là Sao Mộc! Sao Mộc có bốn mặt trăng nhỏ bên cạnh!', 'This bright star is really Jupiter! Jupiter has four little moons beside it!'), label: L('4 mặt trăng Sao Mộc', 'Jupiter’s 4 moons') },
        { x: 520, y: 300, say: L('Dải mờ mờ này là hàng nghìn ngôi sao nhỏ xíu!', 'This fuzzy band is thousands of tiny stars!'), label: L('Rất nhiều sao', 'So many stars') },
      ];
      const detail = () => {
        let s = `<rect width="1000" height="600" fill="#10122e"/>`;
        let seed = 3; const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
        for (let i = 0; i < 160; i++) s += `<circle cx="${(r() * 1000).toFixed(0)}" cy="${(r() * 480).toFixed(0)}" r="${(r() * 1.6 + .6).toFixed(1)}" fill="#fff"/>`;
        for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 120; s += `<circle cx="${(520 + Math.cos(a) * d * 1.6).toFixed(0)}" cy="${(300 + Math.sin(a) * d * .6).toFixed(0)}" r="${(r() * 2 + .8).toFixed(1)}" fill="${pick(['#fff', '#fff6c8', '#cfe2ff'])}"/>`; }
        s += `<circle cx="190" cy="150" r="88" fill="#efe6c8"/>${[[-30, -30, 18], [24, -40, 12], [30, 20, 22], [-36, 30, 14], [0, 0, 9], [50, -8, 8], [-10, 50, 10]].map(([dx, dy, rr]) => `<circle cx="${190 + dx}" cy="${150 + dy}" r="${rr}" fill="#d8cca6" stroke="#c9bb90" stroke-width="3"/>`).join('')}`;
        s += `<circle cx="770" cy="140" r="40" fill="#e8b98a"/><path d="M732 126 h76 M730 142 h80 M734 158 h72" stroke="#c98a5a" stroke-width="7"/>${[-84, -58, 58, 86].map((dx, i) => `<circle cx="${770 + dx}" cy="${140 + (i % 2 ? 4 : -3)}" r="7" fill="#fff"/>`).join('')}`;
        return s;
      };
      const naked = () => {
        let s = A.sky('night');
        s += `<ellipse cx="520" cy="300" rx="210" ry="70" fill="#fff" opacity=".08"/><ellipse cx="520" cy="300" rx="130" ry="40" fill="#fff" opacity=".08"/>`;
        s += `<circle cx="190" cy="150" r="34" fill="#fff4c2"/><circle cx="770" cy="140" r="5" fill="#fff6d8"/><circle cx="770" cy="140" r="11" fill="#fff6d8" opacity=".25"/>`;
        return s;
      };
      const roofs = `<path d="M0 600 V500 L60 460 L120 500 V470 L200 420 L280 470 V600 Z" fill="#0b0c22"/><path d="M700 600 V480 L760 440 L820 480 V430 L860 360 L900 430 V490 L1000 470 V600 Z" fill="#0b0c22"/><path d="M260 600 V520 L360 490 L460 520 V600 Z M440 600 V530 L560 500 L700 530 V600 Z" fill="#0b0c22"/>`;
      K.story(stage, {
        onEnd: () => K.win(L('Bé là nhà thiên văn nhí!', 'You are a little astronomer!')),
        pages: [
          {
            scene: A.scene({}) + tower(160, 500, 1.1) + A.house(820, 490, 0.9, '#f2c38a') + A.house(320, 500, 0.7, '#f6d6a8') + P({ ...GALILEO, x: 560, y: 535, arms: 'wave' }, L('Chào bé! Chú là Galileo.', 'Hello! I am Galileo.')),
            text: L('Ngày xưa, ở nước Ý, có một chú tên là Galileo Galilei. Chú rất tò mò về bầu trời.', 'A long time ago, in Italy, there was a man named Galileo Galilei. He was very curious about the sky.'),
          },
          {
            scene: A.scene({ sky: 'night', ground: false }) + `<rect y="470" width="1000" height="130" fill="#5a4a7a"/><rect x="0" y="460" width="1000" height="16" fill="#7a6a9a"/>` + scope(560, 386, -32, 1.4)
              + P({ ...GALILEO, x: 380, y: 540, arms: ['down', 'point'], mood: 'wow' }, L('Kính viễn vọng giúp chú nhìn thật xa!', 'My telescope helps me see very far!'))
              + `<g data-say="${L('Đây là kính viễn vọng.', 'This is a telescope.')}">${txt(640, 560, L('Kính viễn vọng', 'Telescope'), 30, '#fff')}</g>`,
            text: L('Chú tự làm một cái kính viễn vọng. Kính giúp nhìn những thứ ở thật xa, trông to và rõ hơn.', 'He made his own telescope. It makes faraway things look bigger and clearer.'),
          },
          {
            scene: naked() + `<defs><clipPath id="sc-gclip"><circle id="sc-gcc" cx="150" cy="400" r="108"/></clipPath></defs><g clip-path="url(#sc-gclip)">${detail()}</g>` + roofs
              + `<g id="sc-found"></g>`
              + `<g id="sc-lens" transform="translate(150 400)"><circle r="108" fill="#fff" fill-opacity="0.02"/><circle r="108" fill="none" stroke="#c9a54a" stroke-width="16"/><circle r="100" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3"/><rect x="72" y="72" width="70" height="26" rx="10" fill="#8a5a34" transform="rotate(45 72 72)"/></g>`
              + `<g id="sc-ticks">${TARGETS.map((t, i) => `<g transform="translate(${70 + i * 60} 560)"><circle r="22" fill="#ffffff22" stroke="#fff6" stroke-width="3"/><text class="tk" y="9" font-size="26" fill="#ffc63d" text-anchor="middle"></text></g>`).join('')}</g>`,
            text: L('Bé cầm kính của chú Galileo, soi lên bầu trời đêm nhé!', 'Take Galileo’s telescope and look at the night sky!'),
            hint: L('Bé kéo vòng kính đến Mặt Trăng, ngôi sao sáng và dải sao mờ.', 'Drag the lens to the Moon, the bright star and the fuzzy band of stars.'),
            act: (svg, done) => {
              const cc = svg.querySelector('#sc-gcc'), lens = svg.querySelector('#sc-lens'), found = new Set(), ticks = svg.querySelectorAll('#sc-ticks .tk');
              const check = (x, y) => TARGETS.forEach((t, i) => {
                if (found.has(i) || Math.hypot(x - t.x, y - t.y) > 70) return;
                found.add(i); K.sfx.good(); K.say(t.say);
                ticks[found.size - 1].textContent = '★';
                svg.querySelector('#sc-found').insertAdjacentHTML('beforeend', `<g class="sc-popin" style="--d:0s">${txt(t.x, t.y + (t.y < 200 ? 130 : 150), t.label, 28, '#ffe08a', 'middle', 'stroke="#10122e" stroke-width="6" paint-order="stroke"')}</g>`);
                const [sx, sy] = mid(lens); K.burst(sx, sy, '✨', 8);
                if (found.size === TARGETS.length) K.later(() => { K.say(L('Bé tìm ra hết rồi! Giống chú Galileo bốn trăm năm trước!', 'You found them all! Just like Galileo, four hundred years ago!')); done(); }, 3800);
              });
              K.drag(lens, svg, { onMove: (x, y) => { cc.setAttribute('cx', x); cc.setAttribute('cy', y); check(x, y); }, onDrop: () => true });
            },
          },
          {
            scene: learnBg() + P({ ...GALILEO, x: 180, y: 540, mood: 'happy', arms: 'wave' }, L('Con đã làm thí nghiệm rồi!', 'You did the experiment!')) + board(
              `<g data-say="${L('Mặt Trăng có nhiều hố tròn.', 'The Moon has lots of round craters.')}"><circle cx="460" cy="230" r="60" fill="#efe6c8"/><circle cx="440" cy="210" r="14" fill="#d8cca6"/><circle cx="480" cy="250" r="18" fill="#d8cca6"/><circle cx="478" cy="200" r="8" fill="#d8cca6"/>${txt(460, 330, L('Mặt Trăng', 'The Moon'), 26)}</g>
              <g data-say="${L('Sao Mộc có bốn mặt trăng nhỏ.', 'Jupiter has four little moons.')}"><circle cx="660" cy="230" r="40" fill="#e8b98a"/><path d="M624 218 h72 M622 236 h76" stroke="#c98a5a" stroke-width="7"/>${[-80, -60, 60, 82].map(d => `<circle cx="${660 + d}" cy="230" r="7" fill="#9a8ad1"/>`).join('')}${txt(660, 330, L('Sao Mộc', 'Jupiter'), 26)}</g>
              <g data-say="${L('Trên trời có rất rất nhiều ngôi sao.', 'There are so, so many stars in the sky.')}">${[...Array(9)].map((_, i) => A.star(820 + (i % 3) * 40, 190 + Math.floor(i / 3) * 40, 12, '#ffc63d')).join('')}${txt(860, 330, L('Rất nhiều sao', 'So many stars'), 26)}</g>
              ${txt(655, 440, L('Kính viễn vọng giúp nhìn thật xa!', 'A telescope helps us see far away!'), 30, '#7656e0')}`),
            text: L('Chú Galileo thấy Mặt Trăng có nhiều hố tròn, Sao Mộc có bốn mặt trăng nhỏ, và trời có rất rất nhiều sao.', 'Galileo saw that the Moon has many round craters, Jupiter has four little moons, and the sky has so, so many stars.'),
          },
        ],
      });
    },
  };

  /* =============== 3. ARCHIMEDES =============== */
  const OBJ = [
    { id: 'duck', name: L('Vịt cao su', 'Rubber duck'), float: true, h: 30, msg: L('Vịt cao su nổi lềnh bềnh!', 'The rubber duck floats!'), art: `<ellipse cx="0" cy="6" rx="34" ry="22" fill="#ffd84a"/><circle cx="18" cy="-18" r="17" fill="#ffd84a"/><path d="M32 -18 l16 4 l-16 6 Z" fill="#ff8a3d"/><circle cx="22" cy="-22" r="3.5" fill="#2b2238"/><path d="M-18 0 q12 12 26 0" stroke="#f0b62a" stroke-width="4" fill="none"/>` },
    { id: 'stone', name: L('Hòn đá', 'Rock'), float: false, h: 24, msg: L('Hòn đá nặng, chìm xuống đáy!', 'The rock is heavy. It sinks to the bottom!'), art: `<path d="M-34 14 Q-40 -14 -14 -24 Q16 -32 32 -10 Q42 12 20 22 Q-10 30 -34 14 Z" fill="#8d8a99"/><path d="M-14 -10 q10 -6 20 0" stroke="#a9a6b6" stroke-width="5" fill="none"/>` },
    { id: 'leaf', name: L('Lá cây', 'Leaf'), float: true, h: 8, msg: L('Lá cây nhẹ, nổi trên mặt nước!', 'The leaf is light. It floats on top!'), art: `<path d="M-38 0 Q0 -30 38 0 Q0 30 -38 0 Z" fill="#5fbf4a"/><path d="M-38 0 H38 M-10 0 l-10 -10 M10 0 l-10 10 M10 0 l10 -10" stroke="#3f8f30" stroke-width="3" fill="none"/>` },
    { id: 'coin', name: L('Đồng xu', 'Coin'), float: false, h: 18, msg: L('Đồng xu chìm xuống rồi!', 'The coin sinks!'), art: A.coin(0, 0, 1.4) },
    { id: 'apple', name: L('Quả táo', 'Apple'), float: true, h: 22, msg: L('Quả táo nổi! Bé có bất ngờ không?', 'The apple floats! Are you surprised?'), art: apple(0, 0, 1.6) },
    { id: 'key', name: L('Chìa khoá', 'Key'), float: false, h: 12, msg: L('Chìa khoá bằng sắt, chìm xuống đáy!', 'The metal key sinks to the bottom!'), art: `<circle cx="-24" cy="0" r="14" fill="none" stroke="#e3a514" stroke-width="8"/><path d="M-10 0 H36 M24 0 v12 M34 0 v10" stroke="#e3a514" stroke-width="8" stroke-linecap="round"/>` },
  ];
  const archimedes = {
    id: 'archimedes', title: 'Archimedes', emoji: '🛁', col: 'teal',
    thumb: thumb(ARCHI, '#d5f4f8', `<path d="M10 140 h180" stroke="#4fb3e8" stroke-width="16"/>`),
    run(stage, K) {
      const tub = (x, y, lvl = 0) => `<g transform="translate(${x} ${y})"><path d="M-170 -110 H170 Q166 0 120 10 H-120 Q-166 0 -170 -110 Z" fill="#fbfbff" stroke="#b9c6d6" stroke-width="6"/><rect x="-176" y="-122" width="352" height="18" rx="9" fill="#e8eef6"/>
        <path d="M-130 10 l-14 30 M130 10 l14 30" stroke="#c9a54a" stroke-width="10" stroke-linecap="round"/></g>`;
      K.story(stage, {
        onEnd: () => K.win(L('Eureka! Bé tìm ra rồi!', 'Eureka! You found it!')),
        pages: [
          {
            scene: A.scene({}) + temple(320, 480, 1.1) + P({ ...ARCHI, x: 720, y: 530, arms: 'wave' }, L('Chào bé! Ông là Archimedes.', 'Hello! I am Archimedes.')),
            text: L('Hơn hai nghìn năm trước, ở nước Hy Lạp, có ông Archimedes. Ông rất rất thông minh.', 'More than two thousand years ago, in Greece, there lived a man named Archimedes. He was very, very clever.'),
          },
          {
            scene: `<rect width="1000" height="600" fill="#e7f3ff"/><rect y="0" width="1000" height="600" fill="url(#sc-tiles)"/><defs><pattern id="sc-tiles" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#eef7ff"/><path d="M0 0 H80 V80" stroke="#d6e8f7" stroke-width="3" fill="none"/></pattern></defs><rect y="520" width="1000" height="80" fill="#c9dbe9"/>`
              + P({ ...ARCHI, style: 'shirt', top: '#f0c09a', hat: 'laurel', x: 500, y: 470, mood: 'wow', arms: ['out', 'out'] }, L('Ối! Nước dâng lên rồi!', 'Oh! The water is going up!'))
              + `<rect x="330" y="372" width="340" height="40" fill="#7fcaf0" opacity=".85"/>` + tub(500, 500)
              + [[330, 390, 0], [670, 390, .4], [340, 420, .7], [662, 420, .2]].map(([x, y, d]) => `<g class="sc-drip" style="animation-delay:${d}s"><path d="M${x} ${y} q-6 10 0 16 q6 -6 0 -16 Z" fill="#4fb3e8"/></g>`).join('')
              + `<ellipse cx="260" cy="540" rx="60" ry="10" fill="#7fcaf0" opacity=".6"/><ellipse cx="750" cy="545" rx="70" ry="10" fill="#7fcaf0" opacity=".6"/>`,
            text: L('Một hôm, ông bước vào bồn tắm đầy nước. Nước dâng lên, rồi tràn cả ra ngoài!', 'One day, he stepped into a bathtub full of water. The water went up, and spilled over the side!'),
          },
          {
            scene: A.scene({}) + temple(240, 480, 0.8) + P({ ...ARCHI, x: 620, y: 540, mood: 'happy', arms: 'up' }, L('Eureka! Tìm ra rồi!', 'Eureka! I found it!'))
              + bubble(620, 250, 'Eureka!', { size: 46, say: L('Eureka! Nghĩa là: Tìm ra rồi!', 'Eureka! It means: I found it!'), tail: -20 }),
            text: L('Ông reo lên: Eureka! Nghĩa là: Tìm ra rồi! Vật thả vào nước sẽ đẩy nước dâng lên.', 'He shouted: Eureka! It means: I found it! When you put something in water, it pushes the water up.'),
          },
          {
            scene: `<rect width="1000" height="600" fill="#eef7ff"/><rect y="540" width="1000" height="60" fill="#c9dbe9"/>
              <rect x="40" y="90" width="340" height="460" rx="24" fill="#fff6e6" stroke="#e9cf9f" stroke-width="5"/>${[250, 390, 530].map(y => `<rect x="50" y="${y}" width="320" height="10" rx="5" fill="#d9b27a"/>`).join('')}
              <rect x="440" y="170" width="500" height="370" fill="#f6fbff"/>
              <g id="sc-objs">${OBJ.map((o, i) => `<g class="sc-obj" data-i="${i}" transform="translate(${125 + (i % 2) * 170} ${226 + Math.floor(i / 2) * 140})"><g transform="scale(1.15)">${o.art}</g><circle r="50" fill="#fff" fill-opacity="0"/></g>`).join('')}</g>
              <rect id="sc-water" class="nopt" x="440" y="330" width="500" height="210" fill="#4fb3e8" opacity=".5"/><path id="sc-surf" class="nopt" d="M440 330 H940" stroke="#bfe9ff" stroke-width="5"/>
              <rect class="nopt" x="440" y="170" width="500" height="370" fill="none" stroke="#9ccbe8" stroke-width="8" rx="6"/>
              <path id="sc-mark" class="nopt" d="M930 330 h-26" stroke="#e0584a" stroke-width="5"/>${txt(690, 140, L('Nổi hay chìm?', 'Float or sink?'), 34, '#1f9fb1')}`,
            text: L('Thả đồ vật vào bể nước nhé! Đồ nào nổi, đồ nào chìm?', 'Let\'s drop things into the water! Which ones float, and which ones sink?'),
            hint: L('Bé kéo từng đồ vật thả vào bể nước.', 'Drag each thing into the water tank.'),
            act: (svg, done) => {
              const water = svg.querySelector('#sc-water'), surf = svg.querySelector('#sc-surf');
              let level = 330, count = 0;
              const BOTTOM = 536, live = [];
              const setLevel = l => { level = l; water.setAttribute('y', l); water.setAttribute('height', BOTTOM + 4 - l); surf.setAttribute('d', `M440 ${l} H940`); };
              let last = performance.now();
              const loop = now => {
                if (!svg.isConnected) return;
                const dt = Math.min(.04, (now - last) / 1000); last = now;
                live.forEach(b => {
                  b.x += (b.slot - b.x) * Math.min(1, 3 * dt);
                  if (b.mode === 'air') {
                    b.vy += 1500 * dt; b.y += b.vy * dt;
                    if (b.y >= level - (b.o.float ? b.o.h * .3 : 0)) {
                      K.sfx.splash();
                      b.mode = b.o.float ? 'float' : 'water'; b.vy = b.o.float ? b.vy * .35 : 110;
                    }
                  } else if (b.mode === 'float') {
                    const target = level - b.o.h * .3 + Math.sin(now / 500 + b.slot) * 3;
                    b.vy += (target - b.y) * 40 * dt; b.vy *= Math.pow(.05, dt); b.y += b.vy * dt;
                  } else if (b.mode === 'water') {
                    b.y += 110 * dt;
                    if (b.y >= BOTTOM - b.o.h) { b.y = BOTTOM - b.o.h; b.mode = 'rest'; K.sfx.thump(); }
                  }
                  setT(b.n, b.x, b.y);
                });
                requestAnimationFrame(loop);
              };
              requestAnimationFrame(loop);
              svg.querySelectorAll('.sc-obj').forEach(n => {
                const o = OBJ[+n.dataset.i];
                K.drag(n, svg, {
                  onDrop: (x, y) => {
                    if (x < 445 || x > 935 || y > 545 || y < 60) { K.say(L('Thả vào bể nước nhé!', 'Drop it into the water tank!')); return false; }
                    n.dataset.locked = 1;
                    const b = { n, o, x, y, vy: 0, mode: 'air', slot: 490 + count * 82 };
                    live.push(b); count++;
                    const l0 = level; tween(svg, 600, t => setLevel(l0 - 7 * t));
                    K.later(() => K.say(o.msg + (count === 1 ? L(' Nhìn kìa, nước dâng lên một chút!', ' Look, the water went up a little!') : '')), 500);
                    if (count === 5) K.later(() => { K.say(L('Bé thả được năm đồ vật rồi! Đồ nặng thì chìm, đồ nhẹ thì nổi.', 'You dropped five things! Heavy things sink, light things float.')); done(); }, 3200);
                    return true;
                  },
                });
              });
            },
          },
          {
            scene: learnBg() + P({ ...ARCHI, x: 180, y: 540, mood: 'happy', arms: 'wave' }, L('Con đã làm thí nghiệm rồi!', 'You did the experiment!')) + board(
              `<rect x="400" y="140" width="510" height="230" rx="16" fill="#dff3ff"/><rect x="400" y="230" width="510" height="140" rx="16" fill="#4fb3e8" opacity=".5"/>
              <g data-say="${L('Vịt cao su, lá cây, quả táo thì nổi.', 'The rubber duck, the leaf and the apple float.')}"><g transform="translate(480 220)">${OBJ[0].art}</g><g transform="translate(560 226)">${OBJ[2].art}</g><g transform="translate(640 220)">${apple(0, 0, 1.4)}</g>${txt(560, 175, L('Nổi ⬆', 'Float ⬆'), 30, '#1f9fb1')}</g>
              <g data-say="${L('Hòn đá, đồng xu, chìa khoá thì chìm.', 'The rock, the coin and the key sink.')}"><g transform="translate(740 340)">${OBJ[1].art}</g><g transform="translate(820 345)">${A.coin(0, 0, 1.2)}</g><g transform="translate(870 300)">${OBJ[5].art}</g>${txt(810, 175, L('Chìm ⬇', 'Sink ⬇'), 30, '#e0584a')}</g>
              ${txt(655, 430, L('Thả vật vào nước, nước dâng lên!', 'Put things in, the water goes up!'), 30, '#1f9fb1')}`),
            text: L('Đồ nặng như đá, đồng xu, chìa khoá thì chìm. Đồ nhẹ như lá cây, vịt cao su, quả táo thì nổi. Thả vật vào, nước dâng lên.', 'Heavy things like rocks, coins and keys sink. Light things like leaves, rubber ducks and apples float. Put things in, and the water goes up.'),
          },
        ],
      });
    },
  };

  /* =============== 4. MARIE CURIE =============== */
  const COLORS = { r: ['#ff4b4b', L('đỏ', 'red')], y: ['#ffd83d', L('vàng', 'yellow')], b: ['#3d8bff', L('xanh dương', 'blue')] };
  const MIX = { ry: ['#ff9a2a', L('cam', 'orange')], by: ['#3fc25a', L('xanh lá', 'green')], br: ['#9a5ad1', L('tím', 'purple')] };
  const curie = {
    id: 'curie', title: 'Marie Curie', emoji: '⚗️', col: 'pink',
    thumb: thumb(CURIE, '#ffe3f0', flaskSm(30, 150, '#9a5ad1', 1.2) + medal(170, 70, .9)),
    run(stage, K) {
      const flaskPath = 'M470 260 H530 V330 L650 515 Q655 530 640 530 H360 Q345 530 350 515 L470 330 Z';
      K.story(stage, {
        onEnd: () => K.win(L('Bé là nhà khoa học nhí!', 'You are a little scientist!')),
        pages: [
          {
            scene: A.scene({}) + A.house(800, 480, 0.9, '#f2d6b0') + book(320, 520, '#ff8fc0', 1.3) + book(440, 535, '#4fa3ff', 1)
              + P({ hair: 'braid', hc: '#7a5236', style: 'dress', top: '#9a7bff', x: 560, y: 540, s: 0.85, arms: 'hold', hold: book(0, 10, '#3fcf9e', .6) }, L('Cô bé Marie rất thích đọc sách.', 'Little Marie loved reading books.')),
            text: L('Ngày xưa, ở nước Ba Lan, có một cô bé tên là Marie. Cô rất thích học và đọc sách.', 'A long time ago, in Poland, there was a little girl named Marie. She loved learning and reading books.'),
          },
          {
            scene: `<rect width="1000" height="600" fill="#f3efff"/><rect y="430" width="1000" height="170" fill="#e3dcf3"/><rect x="560" y="380" width="400" height="20" rx="8" fill="#8a5a34"/><rect x="580" y="400" width="16" height="130" fill="#8a5a34"/><rect x="924" y="400" width="16" height="130" fill="#8a5a34"/>`
              + flaskSm(640, 380, '#7fe0a0', 1.3) + flaskSm(760, 380, '#ffd83d', 1) + flaskSm(870, 380, '#9ae0ff', 1.4) + `<circle cx="640" cy="340" r="40" fill="#b6ffcf" opacity=".25" class="sc-blink"/>`
              + P({ ...CURIE, x: 380, y: 540, arms: ['down', 'point'] }, L('Cô là Marie Curie, nhà khoa học.', 'I am Marie Curie, a scientist.')),
            text: L('Lớn lên, cô Marie Curie trở thành nhà khoa học. Cô làm rất nhiều thí nghiệm và tìm ra những chất mới.', 'When she grew up, Marie Curie became a scientist. She did lots of experiments and discovered new things nobody knew about.'),
          },
          {
            scene: A.scene({ clouds: false }) + P({ ...CURIE, x: 380, y: 540, mood: 'happy', arms: 'up' }, L('Cô đoạt giải Nobel hai lần!', 'I won the Nobel Prize two times!'))
              + medal(330, 300, 1.3) + medal(430, 300, 1.3)
              + P({ hair: 'pigtails', style: 'labcoat', top: '#ff8fc0', x: 650, y: 540, s: 0.8, arms: 'wave', mood: 'happy' }, L('Con cũng muốn làm nhà khoa học!', 'I want to be a scientist too!'))
              + bubble(720, 250, L('Con gái làm được!', 'Girls can do it!'), { size: 30, say: L('Con gái cũng làm nhà khoa học giỏi lắm đó!', 'Girls can be great scientists too!'), tail: -50 }),
            text: L('Cô là người phụ nữ đầu tiên đoạt giải Nobel, và đoạt giải tới hai lần! Con gái cũng làm nhà khoa học giỏi lắm đó.', 'She was the first woman to win the Nobel Prize, and she won it two times! Girls can be great scientists too.'),
          },
          {
            scene: `<rect width="1000" height="600" fill="#f3efff"/><rect y="530" width="1000" height="70" fill="#e3dcf3"/>
              <rect x="150" y="190" width="700" height="18" rx="9" fill="#8a5a34"/>
              ${['r', 'y', 'b'].map((k, i) => `<g class="sc-tube" data-k="${k}" transform="translate(${250 + i * 250} 110)"><g class="rot"><rect x="-24" y="-80" width="48" height="160" rx="24" fill="#eef7ff" stroke="#9ccbe8" stroke-width="5"/><rect x="-18" y="-10" width="36" height="84" rx="18" fill="${COLORS[k][0]}"/><rect x="-30" y="-86" width="60" height="12" rx="6" fill="#9ccbe8"/></g><rect x="-50" y="-100" width="100" height="200" fill="#fff" fill-opacity="0"/></g>`).join('')}
              <path id="sc-stream" d="" stroke-width="12" fill="none" stroke-linecap="round"/>
              <defs><clipPath id="sc-fclip"><path d="${flaskPath}"/></clipPath></defs>
              <path d="${flaskPath}" fill="#f8fcff"/>
              <g clip-path="url(#sc-fclip)"><rect id="sc-liq" x="340" y="532" width="320" height="10" fill="#fff"/><g id="sc-bubs"></g></g>
              <path d="${flaskPath}" fill="none" stroke="#9ccbe8" stroke-width="7" stroke-linejoin="round"/><rect x="460" y="250" width="80" height="14" rx="7" fill="#9ccbe8"/>
              <g id="sc-eq"></g>`,
            text: L('Đến lượt bé làm thí nghiệm pha màu! Đổ hai ống màu vào bình xem ra màu gì.', 'Your turn to do a color experiment! Pour two colors into the flask and see what color you get.'),
            hint: L('Bé chạm vào hai ống nghiệm khác màu nhé.', 'Tap two test tubes with different colors.'),
            act: (svg, done) => {
              const liq = svg.querySelector('#sc-liq'), stream = svg.querySelector('#sc-stream'), bubs = svg.querySelector('#sc-bubs'), eq = svg.querySelector('#sc-eq');
              let first = null, busy = false, cur = '#ffffff'; const made = new Set();
              const setLvl = (l, c) => { liq.setAttribute('y', l); liq.setAttribute('height', 540 - l); liq.setAttribute('fill', c); };
              const eqText = (a, b, r) => { eq.innerHTML = `<circle cx="760" cy="420" r="22" fill="${COLORS[a][0]}"/>${txt(800, 432, '+', 40)}<circle cx="840" cy="420" r="22" fill="${b ? COLORS[b][0] : '#fff'}" stroke="#ccc" stroke-width="${b ? 0 : 3}" stroke-dasharray="6 5"/>${r ? txt(880, 432, '=', 40) + `<circle cx="925" cy="420" r="28" fill="${r}"/>` : ''}`; };
              function pour(tube, k, lvlFrom, lvlTo, colFrom, colTo, after) {
                busy = true;
                const rot = tube.querySelector('.rot'), tx = +tube.getAttribute('transform').match(/translate\((\d+)/)[1];
                const dir = tx < 500 ? 1 : tx > 500 ? -1 : 0, ang = dir ? dir * 110 : 160;
                tween(svg, 450, t => rot.setAttribute('transform', `rotate(${ang * ease(t)})`), () => {
                  const mx = tx + (dir ? dir * 60 : 0), my = dir ? 140 : 60;
                  stream.setAttribute('stroke', COLORS[k][0]); stream.setAttribute('d', `M${mx} ${my} Q${(mx + 500) / 2} ${my - 10} 500 300 L500 ${lvlFrom}`);
                  K.sfx.splash();
                  tween(svg, 900, t => setLvl(lvlFrom + (lvlTo - lvlFrom) * t, mixHex(colFrom, colTo, t)), () => {
                    stream.setAttribute('d', '');
                    tween(svg, 400, t => rot.setAttribute('transform', `rotate(${ang * (1 - ease(t))})`), () => { busy = false; after && after(); });
                  });
                });
              }
              svg.querySelectorAll('.sc-tube').forEach(tube => K.tap(tube, () => {
                if (busy) return;
                const k = tube.dataset.k;
                if (first === k) { K.say(L('Bé chọn ống màu khác nhé!', 'Pick a different color!')); return; }
                K.sfx.tap();
                if (!first) {
                  first = k; eqText(k); K.say(L('Màu ' + COLORS[k][1] + '!', COLORS[k][1].charAt(0).toUpperCase() + COLORS[k][1].slice(1) + '!'));
                  pour(tube, k, 530, 440, '#ffffff', COLORS[k][0]); cur = COLORS[k][0];
                } else {
                  const key = [first, k].sort().join(''), m = MIX[key], a = first;
                  first = null; eqText(a, k);
                  pour(tube, k, 440, 360, cur, m[0], () => {
                    eqText(a, k, m[0]); K.sfx.magic();
                    bubs.innerHTML = [...Array(14)].map((_, i) => `<circle class="sc-bub" style="animation-delay:${(i * .13).toFixed(2)}s" cx="${400 + (i * 47) % 200}" cy="${500 - (i * 23) % 100}" r="${5 + i % 3 * 3}" fill="#fff" opacity=".8"/>`).join('');
                    made.add(key);
                    const isNew = made.size;
                    K.say(L(`${cap(COLORS[a][1])} với ${COLORS[k][1]} thành màu ${m[1]}!`, `${cap(COLORS[a][1])} and ${COLORS[k][1]} make ${m[1]}!`) + (made.size === 3 ? L(' Bé pha được cả ba màu mới rồi!', ' You made all three new colors!') : ''));
                    busy = true;
                    K.later(() => {
                      tween(svg, 700, t => setLvl(360 + (532 - 360) * t, m[0]), () => { bubs.innerHTML = ''; eq.innerHTML = ''; busy = false; cur = '#ffffff'; if (made.size === 3) done(); });
                    }, 2800);
                    return isNew;
                  });
                }
              }));
            },
          },
          {
            scene: learnBg() + P({ ...CURIE, x: 180, y: 540, mood: 'happy', arms: 'wave' }, L('Con đã làm thí nghiệm rồi!', 'You did the experiment!')) + board(
              Object.entries(MIX).map(([k, m], i) => `<g data-say="${L(`${cap(COLORS[k[1]][1])} với ${COLORS[k[0]][1]} thành màu ${m[1]}.`, `${cap(COLORS[k[1]][1])} and ${COLORS[k[0]][1]} make ${m[1]}.`)}"><circle cx="440" cy="${170 + i * 85}" r="26" fill="${COLORS[k[1]][0]}"/>${txt(490, 182 + i * 85, '+', 40)}<circle cx="540" cy="${170 + i * 85}" r="26" fill="${COLORS[k[0]][0]}"/>${txt(590, 182 + i * 85, '=', 40)}<circle cx="645" cy="${170 + i * 85}" r="32" fill="${m[0]}"/>${txt(700, 182 + i * 85, m[1], 30, '#3a2d5f', 'start')}</g>`).join('')
              + `<g data-say="${L('Con gái cũng làm nhà khoa học giỏi!', 'Girls can be great scientists too!')}">${medal(860, 260, 1.4)}</g>${txt(655, 460, L('Bé cũng làm nhà khoa học được!', 'You can be a scientist too!'), 30, '#e66aa1')}`),
            text: L('Thí nghiệm giúp mình tìm ra điều mới. Bé cũng có thể trở thành nhà khoa học, giống cô Marie Curie!', 'Experiments help us discover new things. You can become a scientist too, just like Marie Curie!'),
          },
        ],
      });
    },
  };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* =============== 5. EDISON =============== */
  const edison = {
    id: 'edison', title: 'Thomas Edison', emoji: '💡', col: 'sun',
    thumb: thumb(EDISON, '#fff1c7', bulb(165, 50, .45, true)),
    run(stage, K) {
      const room = (lit) => `<rect width="1000" height="600" fill="${lit ? '#fff4d6' : '#f0e2c4'}"/><rect y="500" width="1000" height="100" fill="#c9a272"/><rect x="60" y="90" width="160" height="200" rx="8" fill="#9ad0ff" stroke="#8a5a34" stroke-width="10"/><path d="M140 90 V290 M60 190 H220" stroke="#8a5a34" stroke-width="8"/>`;
      K.story(stage, {
        onEnd: () => K.win(L('Bé thắp sáng bóng đèn rồi!', 'You lit up the light bulb!')),
        pages: [
          {
            scene: room(true) + `<rect x="560" y="370" width="380" height="20" rx="8" fill="#8a5a34"/><rect x="580" y="390" width="16" height="120" fill="#8a5a34"/><rect x="904" y="390" width="16" height="120" fill="#8a5a34"/>`
              + `<g transform="translate(650 370)"><rect x="-30" y="-40" width="60" height="40" rx="6" fill="#7d8796"/><circle cx="-12" cy="-20" r="7" fill="#ffc63d"/></g><g transform="translate(800 370)"><circle cx="0" cy="-30" r="30" fill="none" stroke="#b77a45" stroke-width="10"/><path d="M-6 -60 l-10 -24 M6 -60 l10 -24" stroke="#59616e" stroke-width="6"/></g>`
              + P({ ...EDISON, x: 360, y: 540, arms: 'wave' }, L('Chào bé! Chú là Thomas Edison.', 'Hello! I am Thomas Edison.')),
            text: L('Ngày xưa, ở nước Mỹ, có chú Thomas Edison. Chú rất thích mày mò, chế tạo đồ vật.', 'A long time ago, in America, there was a man named Thomas Edison. He loved tinkering and building things.'),
          },
          {
            scene: room(false) + `<rect width="1000" height="600" fill="#0b0c22" opacity=".72"/>` + `<rect x="420" y="430" width="300" height="20" rx="8" fill="#5a3a1a"/>` + candle(570, 430)
              + P({ ...EDISON, x: 300, y: 540, mood: 'sad', arms: ['down', 'hip'] }, L('Tối quá, khó nhìn quá!', 'It is so dark, I can hardly see!')),
            text: L('Ngày đó chưa có đèn điện. Buổi tối, mọi người phải thắp nến, rất tối. Chú muốn làm ra bóng đèn điện.', 'Back then, there were no electric lights. At night, people used candles, and it was very dark. He wanted to make an electric light bulb.'),
          },
          {
            scene: room(true) + `<rect x="80" y="420" width="840" height="20" rx="8" fill="#8a5a34"/>`
              + [180, 260, 340, 420, 500].map((x, i) => `<g transform="translate(${x} 420) rotate(${(i % 2 ? 1 : -1) * 70})">${bulb(0, -30, .35)}</g>`).join('')
              + bulb(720, 250, 1, true) + `<g class="sc-popin" style="--d:.3s">${txt(720, 110, L('Sáng rồi!', 'It works!'), 44, '#e3a514', 'middle', 'stroke="#fff" stroke-width="6" paint-order="stroke"')}</g>`
              + P({ ...EDISON, x: 560, y: 560, mood: 'happy', arms: 'up', s: .9 }, L('Không bỏ cuộc, cuối cùng đèn đã sáng!', 'I never gave up, and at last it lit up!')),
            text: L('Chú thử rất nhiều, rất nhiều lần. Hỏng rồi lại thử tiếp, không bỏ cuộc. Cuối cùng, bóng đèn sáng thật lâu!', 'He tried many, many times. When it failed, he tried again. He never gave up. At last, his light bulb glowed for a long, long time!'),
          },
          {
            scene: room(true) + `<rect id="sc-dark" class="nopt" width="1000" height="600" fill="#0b0c22" opacity=".8"/>`
              + `<g id="sc-glow" opacity="0" class="nopt"><circle cx="500" cy="140" r="220" fill="#fff6a0" opacity=".35"/><circle cx="500" cy="140" r="130" fill="#fff6a0" opacity=".45"/></g>`
              + `<path id="sc-uA" class="nopt" d="" stroke="#fff8" stroke-width="16" fill="none" stroke-linecap="round"/><path id="sc-uB" class="nopt" d="" stroke="#fff8" stroke-width="16" fill="none" stroke-linecap="round"/><path id="sc-wA" d="" stroke="#e85d5d" stroke-width="10" fill="none" stroke-linecap="round"/><path id="sc-wB" d="" stroke="#3a3346" stroke-width="10" fill="none" stroke-linecap="round"/>`
              + `<path id="sc-fA" class="sc-flow nopt" d="" stroke="#ffe23d" stroke-width="5" fill="none" opacity="0"/><path id="sc-fB" class="sc-flow nopt" d="" stroke="#ffe23d" stroke-width="5" fill="none" opacity="0"/>`
              + `<g id="sc-bulb">${bulb(500, 160, 1.2)}</g>`
              + `<g transform="translate(500 470)"><rect x="-120" y="-34" width="240" height="68" rx="14" fill="#3a3346"/><rect x="40" y="-34" width="80" height="68" rx="0" fill="#ffc63d"/><rect x="104" y="-34" width="16" height="68" rx="0" fill="#ffc63d"/>
                <rect x="120" y="-14" width="16" height="28" rx="4" fill="#a9b1bd"/><rect x="-136" y="-14" width="16" height="28" rx="4" fill="#a9b1bd"/>${txt(160, -44, '+', 44, '#e85d5d')}${txt(-160, -44, '−', 44, '#fff')}${txt(-20, 12, 'PIN', 30, '#fff')}</g>
              <circle class="sc-term sc-blink" data-t="L" cx="-128" cy="0" r="30" fill="none" stroke="#ffe23d" stroke-width="5" transform="translate(500 470)"/>
              <circle class="sc-term sc-blink" data-t="R" cx="128" cy="0" r="30" fill="none" stroke="#ffe23d" stroke-width="5" transform="translate(500 470)"/>`
              + [['A', 270, 330, '#e85d5d'], ['B', 730, 330, '#3a3346']].map(([k, x, y, c]) => `<g class="sc-plug" data-k="${k}" transform="translate(${x} ${y})"><circle r="40" fill="#fff" fill-opacity="0"/><circle r="20" fill="${c}" stroke="#fff" stroke-width="4"/><path d="M-8 18 L-10 34 M8 18 L10 34" stroke="#a9b1bd" stroke-width="6" stroke-linecap="round"/></g>`).join(''),
            text: L('Bé giúp chú Edison thắp sáng bóng đèn nhé! Nối hai sợi dây vào cục pin.', 'Help Edison light the bulb! Connect the two wires to the battery.'),
            hint: L('Bé kéo đầu dây đỏ và đầu dây đen vào hai đầu cục pin.', 'Drag the red wire and the black wire to the two ends of the battery.'),
            act: (svg, done) => {
              const BASE = { A: [482, 245], B: [518, 245] }, TERM = { L: [372, 470], R: [628, 470] }, used = {};
              const wire = (k, x, y) => {
                const [bx, by] = BASE[k], d = `M${bx} ${by} C${bx + (k === 'A' ? -60 : 60)} ${by + 120}, ${x} ${y - 140}, ${x} ${y + 30}`;
                ['#sc-w', '#sc-f', '#sc-u'].forEach(id => svg.querySelector(id + k).setAttribute('d', d));
              };
              wire('A', 270, 330); wire('B', 730, 330);
              let n = 0;
              svg.querySelectorAll('.sc-plug').forEach(p => {
                const k = p.dataset.k;
                K.drag(p, svg, {
                  onMove: (x, y) => wire(k, x, y),
                  onDrop: (x, y) => {
                    const t = Object.keys(TERM).find(t => !used[t] && Math.hypot(TERM[t][0] - x, TERM[t][1] - (y + 30)) < 75);
                    if (!t) { K.later(() => wire(k, ...[k === 'A' ? 270 : 730, 330]), 10); K.say(L('Kéo đầu dây vào chỗ vòng vàng ở cục pin nhé!', 'Drag the wire to the yellow ring on the battery!')); return false; }
                    used[t] = 1; p.dataset.locked = 1; n++;
                    const [tx, ty] = TERM[t]; setT(p, tx, ty - 30); wire(k, tx, ty - 30); K.sfx.tap();
                    svg.querySelector(`.sc-term[data-t="${t}"]`).setAttribute('opacity', 0);
                    if (n === 1) K.say(L('Một dây rồi! Còn một dây nữa.', 'One wire done! One more to go.'));
                    else {
                      K.sfx.magic();
                      svg.querySelector('#sc-bulb').innerHTML = bulb(500, 160, 1.2, true);
                      ['#sc-fA', '#sc-fB'].forEach(s => svg.querySelector(s).setAttribute('opacity', 1));
                      tween(svg, 900, t => { svg.querySelector('#sc-dark').setAttribute('opacity', .8 * (1 - t)); svg.querySelector('#sc-glow').setAttribute('opacity', t); });
                      const [sx, sy] = mid(svg.querySelector('#sc-bulb')); K.burst(sx, sy, '✨', 10);
                      K.say(L('Sáng rồi! Dòng điện chạy thành một vòng tròn khép kín, nên bóng đèn sáng lên!', 'It lit up! Electricity flows around in a closed loop, so the bulb shines!'));
                      done();
                    }
                    return true;
                  },
                });
              });
            },
          },
          {
            scene: learnBg() + P({ ...EDISON, x: 180, y: 540, mood: 'happy', arms: 'wave' }, L('Con đã làm thí nghiệm rồi!', 'You did the experiment!')) + board(
              `<g data-say="${L('Dòng điện chạy thành vòng tròn khép kín thì đèn mới sáng.', 'The light turns on only when electricity flows in a closed loop.')}">${bulb(500, 210, .7, true)}<path d="M480 260 Q420 330 470 370 H530 Q580 330 520 260" stroke="#e85d5d" stroke-width="6" fill="none"/><rect x="460" y="360" width="80" height="30" rx="6" fill="#3a3346"/>${txt(500, 430, L('Vòng khép kín', 'Closed loop'), 26)}</g>
              <g data-say="${L('Làm sai thì cứ thử lại, đừng bỏ cuộc!', 'If it goes wrong, try again. Never give up!')}">${txt(780, 240, '💪', 80)}${txt(780, 310, L('Thử lại,', 'Try again,'), 30)}${txt(780, 350, L('không bỏ cuộc!', 'never give up!'), 30)}</g>
              <g data-say="${L('Bé không được tự chạm vào ổ điện nhé, nguy hiểm lắm!', 'Never touch power sockets by yourself. It is very dangerous!')}"><rect x="690" y="390" width="190" height="64" rx="16" fill="#ffe1dc"/>${txt(785, 432, L('⚠️ Không chạm ổ điện', '⚠️ No touching sockets'), 20, '#e0584a')}</g>`),
            text: L('Dòng điện chạy thành vòng tròn khép kín thì đèn mới sáng. Làm sai thì thử lại, đừng bỏ cuộc! Nhưng bé không được tự chạm vào ổ điện nhé, nguy hiểm lắm!', 'The light turns on only when electricity flows in a closed loop. If it goes wrong, try again, never give up! But never touch power sockets by yourself. It is very dangerous!'),
          },
        ],
      });
    },
  };

  /* =============== 6. DARWIN =============== */
  const camel = `<g fill="#d9a85a"><rect x="-44" y="-60" width="12" height="60" rx="5"/><rect x="-24" y="-60" width="12" height="60" rx="5"/><rect x="18" y="-60" width="12" height="60" rx="5"/><rect x="36" y="-60" width="12" height="60" rx="5"/><ellipse cx="0" cy="-74" rx="54" ry="26"/><ellipse cx="-4" cy="-100" rx="26" ry="22"/><path d="M40 -84 Q60 -100 60 -130 L74 -132 Q78 -96 54 -66 Z"/><ellipse cx="74" cy="-134" rx="20" ry="12"/></g><circle cx="80" cy="-138" r="3" fill="#2b2238"/>`;
  const pbear = `<g fill="#fbfbff" stroke="#d9e2ee" stroke-width="3"><rect x="-42" y="-44" width="18" height="44" rx="8"/><rect x="-16" y="-44" width="18" height="44" rx="8"/><rect x="20" y="-44" width="18" height="44" rx="8"/><ellipse cx="0" cy="-58" rx="56" ry="32"/><circle cx="56" cy="-74" r="24"/><circle cx="46" cy="-96" r="8"/></g><circle cx="78" cy="-72" r="5" fill="#2b2238"/><circle cx="62" cy="-80" r="3.5" fill="#2b2238"/>`;
  const monkey = `<path d="M24 -40 Q70 -30 60 -80 Q54 -100 40 -92" stroke="#8a5a34" stroke-width="8" fill="none" stroke-linecap="round"/><g fill="#8a5a34"><ellipse cx="0" cy="-44" rx="26" ry="32"/><path d="M-20 -60 Q-50 -90 -44 -120" stroke="#8a5a34" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M-12 -14 L-16 0 M12 -14 L16 0" stroke="#8a5a34" stroke-width="12" stroke-linecap="round"/><circle cx="0" cy="-96" r="28"/><circle cx="-28" cy="-98" r="10"/><circle cx="28" cy="-98" r="10"/></g><ellipse cx="0" cy="-90" rx="18" ry="16" fill="#f0c09a"/><circle cx="-7" cy="-96" r="3.5" fill="#2b2238"/><circle cx="7" cy="-96" r="3.5" fill="#2b2238"/><path d="M-6 -84 q6 5 12 0" stroke="#2b2238" stroke-width="2.5" fill="none"/>`;
  const HOMES = [
    { id: 'sea', name: L('Biển', 'Sea'), x: 470, y: 40, bg: `<rect width="230" height="235" fill="#4fb3e8"/><path d="M0 60 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#bfe9ff" stroke-width="5" fill="none"/><path d="M0 130 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#8fd3f5" stroke-width="5" fill="none"/>` },
    { id: 'desert', name: L('Sa mạc', 'Desert'), x: 720, y: 40, bg: `<rect width="230" height="235" fill="#ffe3a8"/><circle cx="190" cy="40" r="22" fill="#ffc63d"/><path d="M0 170 Q60 130 120 170 T230 160 V235 H0 Z" fill="#f2c27a"/><g fill="#5fae4f"><rect x="40" y="100" width="18" height="80" rx="9"/><path d="M40 140 h-14 v-24" stroke="#5fae4f" stroke-width="12" fill="none" stroke-linecap="round"/></g>` },
    { id: 'ice', name: L('Băng tuyết', 'Snow and ice'), x: 470, y: 300, bg: `<rect width="230" height="235" fill="#dff3ff"/><path d="M0 160 L60 140 L120 160 L180 130 L230 150 V235 H0 Z" fill="#fff"/><path d="M150 140 L180 60 L210 140 Z" fill="#fff" stroke="#bfe0f5" stroke-width="3"/>${[30, 90, 140, 200].map((x, i) => `<circle cx="${x}" cy="${30 + i * 15}" r="4" fill="#fff"/>`).join('')}` },
    { id: 'forest', name: L('Rừng', 'Forest'), x: 720, y: 300, bg: `<rect width="230" height="235" fill="#bfe6a8"/>${A.tree(40, 200, .55)}${A.tree(190, 200, .6)}<rect y="195" width="230" height="40" fill="#6fb84d"/>` },
  ];
  const ANIMALS = [
    { id: 'fish', home: 'sea', name: L('Cá', 'Fish'), art: A.fish({ x: 0, y: -40, s: 1.2 }), msg: L('Đúng rồi! Cá sống ở biển. Cá có vây và đuôi để bơi.', 'Right! Fish live in the sea. They have fins and a tail for swimming.') },
    { id: 'camel', home: 'desert', name: L('Lạc đà', 'Camel'), art: `<g transform="scale(.95)">${camel}</g>`, msg: L('Đúng rồi! Lạc đà sống ở sa mạc. Cái bướu giúp lạc đà đi nhiều ngày mà không cần ăn.', 'Right! Camels live in the desert. Their hump helps them walk for days without eating.') },
    { id: 'bear', home: 'ice', name: L('Gấu Bắc Cực', 'Polar bear'), art: pbear, msg: L('Đúng rồi! Gấu Bắc Cực sống ở xứ băng tuyết. Bộ lông dày giữ ấm cho gấu.', 'Right! Polar bears live in the snow and ice. Their thick fur keeps them warm.') },
    { id: 'monkey', home: 'forest', name: L('Khỉ', 'Monkey'), art: monkey, msg: L('Đúng rồi! Khỉ sống trong rừng. Tay chân dài giúp khỉ leo cây thật giỏi.', 'Right! Monkeys live in the forest. Their long arms and legs help them climb trees.') },
  ];
  const darwin = {
    id: 'darwin', title: 'Charles Darwin', emoji: '🐢', col: 'mint',
    thumb: thumb(DARWIN, '#d6f6ea', A.turtle({ x: 160, y: 150, s: .4 })),
    run(stage, K) {
      K.story(stage, {
        onEnd: () => K.win(L('Bé hiểu các con vật rồi!', 'You understand animals!')),
        pages: [
          {
            scene: A.scene({}) + A.flower(200, 520) + A.flower(260, 530, '#ffc63d') + A.flower(820, 520, '#9a7bff')
              + `<g data-say="${L('Một chú bọ cánh cứng!', 'A beetle!')}" transform="translate(330 500)"><ellipse rx="22" ry="16" fill="#3a8a5a"/><path d="M0 -16 V16" stroke="#2a6a42" stroke-width="3"/><circle cx="22" r="8" fill="#2a3a2a"/></g>`
              + `<g data-say="${L('Vỏ sò đẹp quá!', 'What a pretty seashell!')}" transform="translate(700 520)"><path d="M-24 0 Q0 -40 24 0 Z" fill="#ffb3c8"/><path d="M0 0 L-12 -24 M0 0 L0 -30 M0 0 L12 -24" stroke="#e66aa1" stroke-width="3"/></g>`
              + P({ ...DARWIN, x: 520, y: 535, arms: 'wave' }, L('Chào bé! Ông là Charles Darwin.', 'Hello! I am Charles Darwin.')),
            text: L('Ngày xưa, ở nước Anh, có ông Charles Darwin. Từ nhỏ, ông đã rất thích ngắm côn trùng, vỏ sò và chim chóc.', 'A long time ago, in England, there lived Charles Darwin. Even as a child, he loved looking at bugs, seashells and birds.'),
          },
          {
            scene: A.scene({ sky: 'sea', sea: true, seaY: 420 }) + `<g transform="translate(520 450) scale(2.4)">${A.boat(0, 0, 1)}</g>` + P({ ...DARWIN, x: 470, y: 430, s: .55, arms: 'wave' }, L('Ông đi tàu Beagle vòng quanh thế giới!', 'I sailed around the world on the Beagle!'))
              + `<g data-say="${L('Tàu Beagle', 'The ship Beagle')}">${txt(520, 560, L('Tàu Beagle', 'The Beagle'), 34, '#fff', 'middle', 'stroke="#1f6fa0" stroke-width="5" paint-order="stroke"')}</g>`,
            text: L('Lớn lên, ông đi trên một con tàu tên là Beagle, đi vòng quanh thế giới suốt năm năm.', 'When he grew up, he sailed on a ship called the Beagle, all around the world, for five years.'),
          },
          {
            scene: A.scene({ gc: '#e8d39a', gc2: '#d9bf80' }) + A.turtle({ x: 330, y: 520, s: 1.4, data: { say: L('Rùa khổng lồ, sống rất lâu!', 'A giant tortoise. It lives a very long time!') } })
              + A.bird({ x: 690, y: 330, s: .55, c: '#8a6a4a', wing: '#6b4e33', head: '#8a6a4a', data: { say: L('Chim sẻ mỏ to, ăn hạt cứng.', 'A finch with a big beak, for cracking hard seeds.') } })
              + A.bird({ x: 840, y: 330, s: .55, c: '#a07a5a', wing: '#7a5a3a', head: '#a07a5a', data: { say: L('Chim sẻ mỏ nhọn, bắt sâu bọ.', 'A finch with a pointy beak, for catching bugs.') } })
              + `<rect x="620" y="330" width="290" height="16" rx="8" fill="#9a6a3e"/>`
              + P({ ...DARWIN, x: 560, y: 545, s: .85, arms: ['down', 'point'], mood: 'wow' }, L('Mỗi con vật hợp với nơi nó sống!', 'Every animal fits the place it lives!')),
            text: L('Ông thấy mỗi con vật có thân hình hợp với nơi nó sống. Chim sẻ ở mỗi hòn đảo có cái mỏ khác nhau.', 'He saw that every animal has a body that fits the place it lives. The finches on each island had different beaks.'),
          },
          {
            scene: `<rect width="1000" height="600" fill="#f1fbf5"/>`
              + HOMES.map(h => `<g transform="translate(${h.x} ${h.y})"><clipPath id="sc-h${h.id}"><rect width="230" height="235" rx="22"/></clipPath><g clip-path="url(#sc-h${h.id})">${h.bg}</g><rect width="230" height="235" rx="22" fill="none" stroke="#fff" stroke-width="6"/><rect x="50" y="196" width="130" height="34" rx="17" fill="#ffffffd0"/>${txt(115, 222, h.name, 24)}</g>`).join('')
              + ANIMALS.map((a, i) => `<g class="sc-ani" data-i="${i}" transform="translate(${110 + (i % 2) * 200} ${210 + Math.floor(i / 2) * 250})"><rect x="-80" y="-140" width="160" height="160" rx="20" fill="#fff" stroke="#d6f6ea" stroke-width="4"/>${a.art}<rect x="-80" y="-140" width="160" height="160" fill="#fff" fill-opacity="0"/></g>`).join(''),
            text: L('Bé giúp ông Darwin đưa mỗi con vật về đúng nhà của nó nhé!', 'Help Darwin take each animal to its home!'),
            hint: L('Bé kéo con vật vào nơi nó sống.', 'Drag each animal to where it lives.'),
            act: (svg, done) => {
              let n = 0;
              svg.querySelectorAll('.sc-ani').forEach(node => {
                const a = ANIMALS[+node.dataset.i];
                K.drag(node, svg, {
                  onDrop: (x, y) => {
                    const cy = y - 60, h = HOMES.find(h => x > h.x && x < h.x + 230 && cy > h.y && cy < h.y + 235);
                    if (!h) return false;
                    if (h.id !== a.home) { K.sfx.oops(); K.say(L(`${a.name} không sống ở ${h.name.toLowerCase()} đâu. Thử chỗ khác nhé!`, `The ${a.name.toLowerCase()} does not live in the ${h.name.toLowerCase()}. Try another place!`)); return false; }
                    node.dataset.locked = 1; n++; K.sfx.good();
                    setT(node, h.x + 115, h.y + 168, 'scale(.78)');
                    node.querySelector('rect').setAttribute('opacity', 0);
                    K.say(a.msg);
                    if (n === 4) K.later(done, 1500);
                    return true;
                  },
                });
              });
            },
          },
          {
            scene: learnBg() + P({ ...DARWIN, x: 180, y: 540, mood: 'happy', arms: 'wave' }, L('Con đã làm thí nghiệm rồi!', 'You did the experiment!')) + board(
              ANIMALS.map((a, i) => `<g data-say="${a.msg.replace(L('Đúng rồi! ', 'Right! '), '')}" transform="translate(${440 + i * 140} 300)"><g transform="scale(.8)">${a.art}</g>${txt(0, 60, a.name, 22)}</g>`).join('')
              + txt(655, 440, L('Mỗi con vật hợp với nhà của nó!', 'Every animal fits its home!'), 30, '#25a77b')),
            text: L('Mỗi con vật có thân hình hợp với nơi nó sống. Lạc đà có bướu, gấu Bắc Cực có bộ lông dày ấm áp.', 'Every animal has a body that fits the place it lives. Camels have humps, and polar bears have thick, warm fur.'),
          },
        ],
      });
    },
  };

  /* =============== 7. EINSTEIN =============== */
  const compass = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="40" fill="#ffc63d" stroke="#e3a514" stroke-width="5"/><circle r="32" fill="#fffbe6"/>${txt(0, -18, 'B', 14, '#e0584a')}<g class="sc-swing"><path d="M0 -26 L7 0 L-7 0 Z" fill="#e0584a"/><path d="M0 26 L7 0 L-7 0 Z" fill="#4fa3ff"/></g><circle r="4" fill="#3a2d5f"/></g>`;
  const RACERS = [
    { name: L('Ốc sên', 'Snail'), v: 2, art: `<ellipse cx="0" cy="8" rx="34" ry="9" fill="#d9c27a"/><circle cx="-4" cy="-10" r="20" fill="#c98a5a"/><path d="M-4 -10 m-12 0 a12 12 0 1 1 12 12 a7 7 0 1 1 -6 -8" stroke="#8a5a34" stroke-width="4" fill="none"/><path d="M26 4 l6 -22 M32 4 l10 -18" stroke="#d9c27a" stroke-width="4" stroke-linecap="round"/>` },
    { name: L('Xe đạp', 'Bicycle'), v: 25, art: `<g stroke="#cfd6ea" stroke-width="5" fill="none"><circle cx="-26" cy="8" r="17"/><circle cx="26" cy="8" r="17"/><path d="M-26 8 L-6 -16 L18 -16 L26 8 M-6 -16 L0 8 L18 -16 M14 -26 h12 M-10 -22 h10"/></g>` },
    { name: L('Ô tô', 'Car'), v: 60, art: `<path d="M-44 10 V-8 Q-40 -16 -24 -18 L-12 -34 H18 L32 -18 Q44 -16 46 -6 V10 Z" fill="#e85d5d"/><path d="M-8 -30 H14 L24 -18 H-16 Z" fill="#bfe6ff"/><circle cx="-24" cy="12" r="11" fill="#3a3346"/><circle cx="26" cy="12" r="11" fill="#3a3346"/>` },
    { name: L('Máy bay', 'Airplane'), v: 115, art: `<ellipse cx="0" cy="0" rx="50" ry="12" fill="#fbfbff" stroke="#b9c6d6" stroke-width="3"/><path d="M-6 0 L-26 30 H-12 L14 0 Z M-6 0 L-26 -30 H-12 L14 0 Z" fill="#4fa3ff"/><path d="M-44 -4 L-54 -26 H-42 L-30 -6 Z" fill="#4fa3ff"/>${[10, 22, 34].map(x => `<circle cx="${x}" cy="-3" r="3.5" fill="#4fa3ff"/>`).join('')}` },
    { name: L('Tên lửa', 'Rocket'), v: 165, art: `<g class="sc-flick"><path d="M-40 0 L-70 -10 L-60 0 L-70 10 Z" fill="#ff9a2a"/></g><path d="M-40 -14 H30 Q56 -12 62 0 Q56 12 30 14 H-40 Z" fill="#fbfbff" stroke="#b9c6d6" stroke-width="3"/><path d="M30 -14 Q56 -12 62 0 Q56 12 30 14 Z" fill="#e85d5d"/><path d="M-40 -14 L-54 -30 H-30 L-20 -14 Z M-40 14 L-54 30 H-30 L-20 14 Z" fill="#e85d5d"/><circle cx="10" cy="0" r="6" fill="#4fa3ff"/>` },
    { name: L('Ánh sáng', 'Light'), v: 0, art: `<circle r="22" fill="#fff6a0" opacity=".5"/><circle r="13" fill="#fffbe0"/>${A.star(0, 0, 18, '#ffe23d')}` },
  ];
  const einstein = {
    id: 'einstein', title: 'Albert Einstein', emoji: '⚡', col: 'blue',
    thumb: thumb(EINSTEIN, '#dcebff', txt(10, 30, 'E=mc²', 22, '#2f80db', 'start')),
    run(stage, K) {
      const START = 235, FINISH = 900, LANE = i => 95 + i * 72;
      K.story(stage, {
        onEnd: () => K.win(L('Bé nhanh như ánh sáng!', 'You are as fast as light!')),
        pages: [
          {
            scene: A.scene({}) + A.house(820, 480, .9) + P({ hair: 'curly', hc: '#3a2a20', style: 'shirt', top: '#4fa3ff', x: 470, y: 540, s: .8, mood: 'wow', arms: 'hold' }, L('Vì sao cái kim luôn chỉ một hướng nhỉ?', 'Why does the needle always point the same way?'))
              + `<g data-say="${L('Cái la bàn. Kim la bàn luôn chỉ về hướng Bắc.', 'A compass. Its needle always points north.')}">${compass(600, 250, 1.6)}</g>`
              + P({ hair: 'short', hc: '#3a2a20', stache: 1, style: 'coat', top: '#5a4a3a', x: 260, y: 535, arms: ['down', 'point'] }, L('Bố tặng con cái la bàn này.', 'Here is a compass for you, son.')),
            text: L('Ngày xưa, ở nước Đức, có cậu bé Albert Einstein. Bố tặng cậu một cái la bàn. Cậu thắc mắc: vì sao cái kim luôn chỉ về một hướng?', 'A long time ago, in Germany, there was a little boy named Albert Einstein. His father gave him a compass. He wondered: why does the needle always point the same way?'),
          },
          {
            scene: `<rect width="1000" height="600" fill="#eaf2ff"/><rect y="500" width="1000" height="100" fill="#c9d6ea"/><rect x="480" y="90" width="440" height="270" rx="10" fill="#2f5a4a" stroke="#8a5a34" stroke-width="12"/>`
              + `<g data-say="${L('E bằng m c bình phương. Một công thức nổi tiếng của chú Einstein.', 'E equals m c squared. A famous idea from Einstein.')}">${txt(700, 210, 'E = mc²', 72, '#fff')}</g>${txt(700, 300, '? ? ?', 40, '#fff9')}`
              + P({ ...EINSTEIN, x: 330, y: 540, arms: ['down', 'point'], mood: 'happy' }, L('Chú là Albert Einstein. Chú thích hỏi: Vì sao?', 'I am Albert Einstein. I love to ask: Why?')),
            text: L('Lớn lên, chú Einstein vẫn hỏi rất nhiều câu hỏi. Chú hay nghĩ về ánh sáng: ánh sáng đi nhanh cỡ nào?', 'When he grew up, Einstein still asked lots of questions. He often thought about light: how fast does light go?'),
          },
          {
            scene: `<rect width="1000" height="600" fill="#1f2457"/>` + RACERS.map((r, i) => `<rect x="0" y="${LANE(i) - 34}" width="1000" height="68" fill="${i % 2 ? '#262c66' : '#2c3370'}"/>${txt(18, LANE(i) + 8, r.name, 22, '#fff', 'start')}`).join('')
              + `<g>${[...Array(14)].map((_, k) => `<rect x="${FINISH}" y="${LANE(0) - 34 + k * 31}" width="15" height="15.5" fill="${k % 2 ? '#fff' : '#3a3346'}"/><rect x="${FINISH + 15}" y="${LANE(0) - 34 + k * 31 + 15.5}" width="15" height="15.5" fill="${k % 2 ? '#fff' : '#3a3346'}"/>`).join('')}</g>`
              + `<rect id="sc-beam" x="${START}" y="${LANE(5) - 6}" width="0" height="12" rx="6" fill="#fff6a0"/>`
              + RACERS.map((r, i) => `<g class="sc-racer" data-i="${i}" transform="translate(${START} ${LANE(i)})">${r.art}</g>`).join('')
              + `<g id="sc-win"></g>`
              + `<g id="sc-go" class="sc-btn" transform="translate(500 560)"><rect x="-120" y="-30" width="240" height="60" rx="30" fill="#3fcf9e"/><rect x="-120" y="-30" width="240" height="60" rx="30" fill="none" stroke="#fff" stroke-width="4"/>${txt(0, 11, L('Xuất phát! 🏁', 'Go! 🏁'), 30, '#fff')}</g>`,
            text: L('Mình tổ chức một cuộc đua nhé! Ai sẽ về đích trước tiên?', 'Let\'s have a race! Who will reach the finish line first?'),
            hint: L('Bé chạm nút Xuất phát!', 'Tap the Go button!'),
            act: (svg, done) => {
              const go = svg.querySelector('#sc-go'), racers = [...svg.querySelectorAll('.sc-racer')], beam = svg.querySelector('#sc-beam');
              let running = false, raced = 0;
              K.tap(go, () => {
                if (running) return;
                running = true; go.setAttribute('opacity', .4); svg.querySelector('#sc-win').innerHTML = '';
                K.say(L('Ba, hai, một, đua!', 'Three, two, one, go!'));
                K.later(() => {
                  K.sfx.whoosh();
                  const pos = RACERS.map(() => START);
                  let t0 = performance.now(), last = t0, lightDone = false;
                  const step = now => {
                    if (!svg.isConnected) return;
                    const dt = (now - last) / 1000, el = (now - t0) / 1000; last = now;
                    RACERS.forEach((r, i) => {
                      if (i === 5) { pos[i] = Math.min(FINISH + 30, START + (FINISH + 30 - START) * Math.min(1, el / .15)); beam.setAttribute('width', pos[i] - START); }
                      else pos[i] += r.v * dt;
                      setT(racers[i], pos[i], LANE(i));
                    });
                    if (!lightDone && el > .15) {
                      lightDone = true; K.sfx.magic();
                      svg.querySelector('#sc-win').innerHTML = `<g class="sc-popin" style="--d:0s">${txt(FINISH - 130, LANE(5) + 10, L('Về nhất! 🏆', 'First! 🏆'), 32, '#ffe23d', 'middle', 'stroke="#1f2457" stroke-width="7" paint-order="stroke"')}</g>`;
                    }
                    if (el < 3.6) requestAnimationFrame(step);
                    else {
                      raced++; running = false; go.setAttribute('opacity', 1);
                      K.say(L('Ánh sáng về đích trước tiên! Ánh sáng nhanh nhất thế giới. Chỉ trong một giây, ánh sáng đi vòng quanh Trái Đất bảy lần!', 'Light wins! Light is the fastest thing in the world. In just one second, light can go around the Earth seven times!'));
                      if (raced === 1) done();
                      K.later(() => { if (!running) racers.forEach((n, i) => setT(n, START, LANE(i))), beam.setAttribute('width', 0); }, 9000);
                    }
                  };
                  requestAnimationFrame(step);
                }, 1600);
              });
            },
          },
          {
            scene: learnBg() + P({ ...EINSTEIN, x: 180, y: 540, mood: 'happy', arms: 'wave' }, L('Con đã làm thí nghiệm rồi!', 'You did the experiment!')) + board(
              `<g data-say="${L('Ánh sáng nhanh nhất. Một giây đi vòng quanh Trái Đất bảy lần.', 'Light is the fastest. In one second it goes around the Earth seven times.')}">${earth(500, 260, 70)}<ellipse cx="500" cy="260" rx="110" ry="40" fill="none" stroke="#ffe23d" stroke-width="6" stroke-dasharray="14 10"/>${A.star(610, 260, 18, '#ffe23d')}${txt(500, 380, L('Ánh sáng nhanh nhất!', 'Light is the fastest!'), 26)}${txt(500, 412, L('1 giây = 7 vòng Trái Đất', '1 second = 7 trips around Earth'), 22, '#7d72a0')}</g>
              <g data-say="${L('Hỏi vì sao giúp mình học được nhiều điều.', 'Asking why helps us learn so many things.')}">${txt(800, 280, '❓', 90)}${txt(800, 380, L('Hãy hỏi: Vì sao?', 'Always ask: Why?'), 28)}</g>`),
            text: L('Hỏi "vì sao?" giúp mình học được thật nhiều điều. Và ánh sáng là nhanh nhất!', 'Asking why helps us learn so many things. And light is the fastest!'),
          },
        ],
      });
    },
  };

  /* =============== 8. LƯƠNG ĐỊNH CỦA =============== */
  const can = `<g><path d="M-40 -30 H30 L24 30 H-34 Z" fill="#4fa3ff"/><path d="M28 -14 L80 -46" stroke="#4fa3ff" stroke-width="12" stroke-linecap="round"/><ellipse cx="84" cy="-48" rx="10" ry="6" fill="#2f80db"/><path d="M-34 -30 Q-40 -66 0 -66 Q30 -66 24 -30" stroke="#2f80db" stroke-width="8" fill="none"/></g>`;
  const luong = {
    id: 'luongdinhcua', title: L('Lương Định Của', 'Luong Dinh Cua'), emoji: '🌾', col: 'mint',
    thumb: thumb({ ...LDC, hat: 'nonla' }, '#d6f6ea', A.rice(30, 160, .8) + A.rice(172, 160, .8)),
    run(stage, K) {
      const field = (y = 470) => `<rect y="${y}" width="1000" height="${600 - y}" fill="#8fd16a"/>` + [...Array(10)].map((_, i) => A.rice(50 + i * 100, y + 60 + (i % 2) * 20, .9)).join('');
      K.story(stage, {
        onEnd: () => K.win(L('Bé đã trồng lúa từ hạt đến bát cơm!', 'You grew rice from seed to bowl!')),
        pages: [
          {
            scene: A.scene({ ground: false }) + field(440) + P({ ...LDC, hat: 'nonla', x: 500, y: 545, arms: 'wave' }, L('Chào bé! Bác là Lương Định Của.', 'Hello! I am Luong Dinh Cua.')),
            text: L('Ở Việt Nam mình, có bác Lương Định Của. Bác là nhà khoa học nghiên cứu về cây lúa.', 'In Vietnam, there was a scientist named Luong Dinh Cua. He studied rice plants.'),
          },
          {
            scene: A.scene({ ground: false }) + field(470)
              + P({ ...LDC, x: 250, y: 545, arms: 'hold', hold: A.rice(0, 30, 1.1), holdAt: '34 -62' }, L('Bác lai tạo ra giống lúa mới, nhiều hạt hơn!', 'I made new kinds of rice with more grains!'))
              + P({ hair: 'pigtails', style: 'dress', top: '#ff8fc0', x: 600, y: 545, s: .75, mood: 'happy', arms: 'hold', hold: A.bowl(0, 20, .6) }, L('Cơm ngon quá!', 'Yummy rice!'))
              + P({ hair: 'short', style: 'shirt', top: '#3fcf9e', x: 760, y: 545, s: .7, mood: 'happy', arms: 'hold', hold: A.bowl(0, 20, .6) }, L('Con ăn hết cơm!', 'I finished my rice!')),
            text: L('Bác chọn những hạt giống tốt nhất, tạo ra những giống lúa mới cho nhiều hạt hơn. Nhờ vậy, mọi người có nhiều cơm ăn hơn.', 'He picked the best seeds and made new kinds of rice that grow more grains. Thanks to him, people had more rice to eat.'),
          },
          {
            scene: A.sky('day') + `<g id="sc-sun">${A.sun(860, 100, 48)}</g><g id="sc-cloud" class="sc-btn" transform="translate(860 110)"><g fill="#c9d3e3"><ellipse cx="0" cy="10" rx="100" ry="40"/><circle cx="-40" cy="-10" r="44"/><circle cx="24" cy="-24" r="54"/><circle cx="70" cy="0" r="36"/></g></g>`
              + A.ground(470) + `<ellipse cx="500" cy="490" rx="250" ry="40" fill="#8a5a34"/><ellipse cx="500" cy="484" rx="236" ry="32" fill="#a0693e"/>`
              + [380, 500, 620].map((x, i) => `<g class="sc-plant" data-i="${i}" transform="translate(${x} 490)"><g class="g" transform="scale(0)"></g><circle cy="-60" r="60" fill="#fff" fill-opacity="0"/></g>`).join('')
              + `<g id="sc-bag" class="sc-btn" transform="translate(120 470)"><path d="M-46 0 Q-50 -70 -30 -86 H30 Q50 -70 46 0 Z" fill="#d9b27a" stroke="#a9824a" stroke-width="4"/><path d="M-30 -86 Q0 -100 30 -86" stroke="#a9824a" stroke-width="6" fill="none"/>${txt(0, -30, L('Hạt', 'Rice'), 24, '#6b3e1e')}${txt(0, -6, L('giống', 'seeds'), 20, '#6b3e1e')}</g>`
              + `<g id="sc-can" transform="translate(140 300)">${can}<rect x="-50" y="-80" width="150" height="120" fill="#fff" fill-opacity="0"/></g>`
              + `<g transform="translate(880 520)">${A.bowl(0, 0, 1.2, false)}</g><g id="sc-ricebowl" opacity="0" transform="translate(880 520)">${A.bowl(0, 0, 1.2, true)}</g>`
              + `<g id="sc-drops"></g><g id="sc-fly"></g>`
              + `<rect x="250" y="20" width="500" height="56" rx="28" fill="#ffffffe0"/><text id="sc-instr" x="500" y="58" font-size="26" fill="#25a77b" text-anchor="middle">${L('1. Chạm túi hạt giống để gieo hạt', '1. Tap the seed bag to plant')}</text>`,
            text: L('Bé cùng bác Của trồng lúa nhé! Cây lúa cần đất, nước và ánh nắng.', 'Let\'s grow rice with Mr. Cua! Rice plants need soil, water and sunshine.'),
            hint: L('Bé làm theo dòng chữ trên cùng nhé.', 'Follow the words at the top.'),
            act: (svg, done) => {
              const instr = svg.querySelector('#sc-instr'), plants = [...svg.querySelectorAll('.sc-plant')];
              let step = 0;
              const tell = (t, s) => { instr.textContent = t; K.say(s); };
              const grow = (s, art) => plants.forEach(p => { const g = p.querySelector('.g'); if (art != null) g.innerHTML = art; g.setAttribute('transform', `scale(${s})`); });
              K.later(() => step === 0 && K.say(L('Đầu tiên, bé chạm vào túi hạt giống để gieo hạt.', 'First, tap the seed bag to plant the seeds.')), 6500);
              K.tap(svg.querySelector('#sc-bag'), () => {
                if (step !== 0) return; step = 1; K.sfx.pop();
                const fly = svg.querySelector('#sc-fly');
                fly.innerHTML = [380, 500, 620].map(x => `<ellipse class="sd" data-x="${x}" cx="120" cy="400" rx="7" ry="10" fill="#f0c94a"/>`).join('');
                tween(svg, 800, t => fly.querySelectorAll('.sd').forEach(s => { const x = +s.dataset.x; s.setAttribute('cx', 120 + (x - 120) * t); s.setAttribute('cy', 400 - Math.sin(t * Math.PI) * 160 + 80 * t); }), () => {
                  fly.innerHTML = ''; grow(1, `<ellipse cx="-6" cy="-8" rx="7" ry="10" fill="#f0c94a" stroke="#c9a54a" stroke-width="2"/><ellipse cx="8" cy="-6" rx="7" ry="10" fill="#f0c94a" stroke="#c9a54a" stroke-width="2"/>`);
                  tell(L('2. Kéo bình tưới nước lên ruộng', '2. Drag the watering can over the field'), L('Gieo hạt xong rồi! Giờ bé kéo bình tưới, tưới nước cho hạt nhé.', 'Seeds planted! Now drag the watering can to water them.'));
                });
              });
              const canNode = svg.querySelector('#sc-can');
              const canD = K.drag(canNode, svg, {
                onDrop: (x, y) => {
                  if (step !== 1) { if (step === 0) K.say(L('Gieo hạt trước đã nhé!', 'Plant the seeds first!')); return false; }
                  if (x < 220 || x > 700 || y > 470) { K.say(L('Kéo bình tưới lên trên ruộng lúa nhé!', 'Drag the watering can over the rice field!')); return false; }
                  step = 2; canNode.dataset.locked = 1;
                  canD.set(x - 40, 380);
                  canNode.querySelector('g').setAttribute('transform', 'rotate(42)');
                  const drops = svg.querySelector('#sc-drops');
                  drops.innerHTML = [...Array(12)].map((_, i) => `<g class="sc-drip" style="animation-delay:${(i * .09).toFixed(2)}s"><path d="M${x + 30 + (i % 4) * 12 - 18} ${372 + Math.floor(i / 4) * 14} q-5 8 0 13 q5 -5 0 -13 Z" fill="#4fb3e8"/></g>`).join('');
                  K.sfx.splash();
                  K.later(() => {
                    drops.innerHTML = ''; canNode.querySelector('g').setAttribute('transform', ''); canD.reset();
                    grow(.4, A.rice(0, 0, 1, false));
                    tell(L('3. Chạm đám mây để có nắng', '3. Tap the cloud for sunshine'), L('Hạt nảy mầm rồi! Cây lúa cần nắng. Bé chạm vào đám mây nhé!', 'The seeds sprouted! Rice needs sunshine. Tap the cloud!'));
                  }, 1800);
                  return true;
                },
              });
              K.tap(svg.querySelector('#sc-cloud'), () => {
                if (step !== 2) { K.sfx.oops(); return; }
                step = 3; K.sfx.whoosh();
                const cl = svg.querySelector('#sc-cloud');
                tween(svg, 900, t => setT(cl, 860 + 400 * t, 110));
                K.later(() => {
                  K.say(L('Nắng lên rồi! Cây lúa lớn lên.', 'Here comes the sun! The rice is growing.'));
                  tween(svg, 1800, t => grow(.4 + .9 * ease(t)), () => {
                    grow(1.3, A.rice(0, 0, 1, true)); K.sfx.magic();
                    step = 4; tell(L('4. Chạm cây lúa để gặt', '4. Tap the rice to harvest'), L('Lúa chín vàng rồi! Bé chạm vào từng cây lúa để gặt nhé!', 'The rice is golden and ready! Tap each plant to harvest it!'));
                  });
                }, 900);
              });
              let cut = 0;
              plants.forEach(p => K.tap(p, () => {
                if (step !== 4 || p.dataset.cut) return;
                p.dataset.cut = 1; cut++; K.sfx.pop();
                const x0 = +p.getAttribute('transform').match(/translate\((\d+)/)[1];
                p.querySelector('.g').innerHTML = `<path d="M-14 0 v-14 M0 0 v-18 M14 0 v-14" stroke="#c9a54a" stroke-width="5" stroke-linecap="round"/>`;
                p.querySelector('.g').setAttribute('transform', 'scale(1)');
                const fly = svg.querySelector('#sc-fly');
                const gs = [...Array(6)].map((_, i) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse'); e.setAttribute('rx', 6); e.setAttribute('ry', 9); e.setAttribute('fill', '#f0c94a'); fly.appendChild(e); return [e, x0 + (i - 3) * 8, 380 - i * 6]; });
                tween(svg, 900, t => gs.forEach(([e, sx, sy], i) => { const tt = Math.min(1, t * 1.2 - i * .03 > 0 ? t * 1.2 - i * .03 : 0); e.setAttribute('cx', sx + (880 - sx) * tt); e.setAttribute('cy', sy + (480 - sy) * tt - Math.sin(tt * Math.PI) * 120); }), () => {
                  gs.forEach(([e]) => e.remove());
                  svg.querySelector('#sc-ricebowl').setAttribute('opacity', cut / 3);
                  if (cut === 3) { K.sfx.good(); tell(L('Một bát cơm thơm ngon! 🍚', 'A yummy bowl of rice! 🍚'), L('Một bát cơm thơm ngon! Con chăm cây lúa cẩn thận quá!', 'A yummy bowl of rice! You took such good care of the rice!')); done(); }
                });
              }));
            },
          },
          {
            scene: learnBg() + P({ ...LDC, x: 180, y: 540, mood: 'happy', arms: 'wave' }, L('Con đã làm thí nghiệm rồi!', 'You did the experiment!')) + board(
              `<g data-say="${L('Cây lúa cần đất.', 'Rice plants need soil.')}">${txt(450, 250, '🟫', 60)}${txt(450, 300, L('Đất', 'Soil'), 26)}</g><g data-say="${L('Cây lúa cần nước.', 'Rice plants need water.')}">${txt(570, 250, '💧', 60)}${txt(570, 300, L('Nước', 'Water'), 26)}</g><g data-say="${L('Cây lúa cần ánh nắng.', 'Rice plants need sunshine.')}">${txt(690, 250, '☀️', 60)}${txt(690, 300, L('Nắng', 'Sun'), 26)}</g>
              <g data-say="${L('Rồi cây lúa cho mình hạt gạo, nấu thành cơm.', 'Then the rice plant gives us grains, which we cook into rice.')}">${A.rice(820, 290, .9)}${txt(820, 330, L('Hạt gạo', 'Rice grains'), 26)}</g>
              <g data-say="${L('Mỗi hạt cơm là công sức của bác nông dân. Mình ăn hết cơm nhé!', 'Every grain of rice is the hard work of farmers. Let\'s finish our rice!')}">${A.bowl(520, 440, .8)}${txt(720, 425, L('Ăn hết cơm nhé!', 'Finish your rice!'), 30, '#25a77b')}</g>`),
            text: L('Cây lúa cần đất, nước và ánh nắng. Mỗi hạt cơm là công sức của bác nông dân, mình ăn hết cơm nhé!', 'Rice plants need soil, water and sunshine. Every grain of rice is the hard work of farmers, so let\'s finish our rice!'),
          },
        ],
      });
    },
  };

  KP.module({
    id: 'sci', title: L('Nhà Khoa Học', 'Scientists'), emoji: '🔬', col: 'sun',
    desc: 'Newton, Curie, Einstein…',
    intro: L('Các nhà khoa học vĩ đại! Bé muốn gặp ai nào?', 'Great scientists! Who would you like to meet?'),
    cover: `<rect width="300" height="200" fill="#fff1c7"/>${apple(40, 40, 1.3)}${bulb(262, 50, .4, true)}${A.star(150, 26, 12, '#ffc63d')}`
      + A.person(Object.assign({}, NEWTON, { x: 70, y: 250, s: .78, cls: 'still' })) + A.person(Object.assign({}, EINSTEIN, { x: 230, y: 250, s: .78, cls: 'still', mood: 'happy' })) + A.person(Object.assign({}, CURIE, { x: 150, y: 262, s: .82, cls: 'still' })),
    items: [newton, galileo, archimedes, curie, edison, darwin, einstein, luong],
  });
})();
