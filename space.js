'use strict';
/* Bé Khám Phá — Vũ Trụ: hệ Mặt Trời, ngày & đêm, Mặt Trăng, chòm sao, phóng tên lửa. */
(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
    body[data-mod="space"] .svgwrap { background: #0b0d2a; }
    body[data-mod="space"] .chip { background: #2c3168; color: #fff; box-shadow: 0 4px 0 #1c1f4a; }
    body[data-mod="space"] .chip.on { border-color: #ffd84a; background: #4a51a0; }
    svg .sp-pulse { animation: spPulse 1s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes spPulse { 50% { transform: scale(1.5); opacity: .4; } }
    svg .sp-draw { stroke-dasharray: 600; stroke-dashoffset: 600; animation: spDraw .5s ease-out forwards; }
    @keyframes spDraw { to { stroke-dashoffset: 0; } }
    svg .sp-pic { opacity: 0; transition: opacity 1.2s; }
    svg .sp-pic.on { opacity: 1; }
    svg .sp-float { animation: spFloat 3s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes spFloat { 50% { transform: translateY(-12px) rotate(4deg); } }
    svg .sp-wave { animation: spWave .6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 0% 100%; }
    @keyframes spWave { from { transform: rotate(-25deg); } to { transform: rotate(20deg); } }
    svg .sp-flick { animation: spFlick .12s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 0%; }
    @keyframes spFlick { to { transform: scaleY(1.3) scaleX(.9); } }
    svg .sp-smoke { animation: spSmoke 1.6s ease-out forwards; transform-box: fill-box; transform-origin: center; }
    @keyframes spSmoke { from { transform: scale(.3); opacity: .9; } to { transform: scale(2.4); opacity: 0; } }
    svg .sp-count { animation: pop .4s cubic-bezier(.3,1.5,.6,1); transform-box: fill-box; transform-origin: center; }
  </style>`);

  let U = 0;
  const uid = p => p + (++U);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------------- hành tinh (vẽ ở bán kính 50 quanh gốc) ---------------- */
  const FACE = `<g transform="translate(0 6)"><circle cx="-15" cy="-6" r="5" fill="#2b2238"/><circle cx="15" cy="-6" r="5" fill="#2b2238"/><circle cx="-13.5" cy="-7.5" r="1.6" fill="#fff"/><circle cx="16.5" cy="-7.5" r="1.6" fill="#fff"/><path d="M-9 6 Q0 14 9 6" stroke="#2b2238" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="-27" cy="4" r="5" fill="#ff7f7f" opacity=".45"/><circle cx="27" cy="4" r="5" fill="#ff7f7f" opacity=".45"/></g>`;
  function planetSVG(id, face) {
    const u = uid('pc');
    const clip = `<defs><clipPath id="${u}"><circle r="50"/></clipPath></defs>`;
    const C = `clip-path="url(#${u})"`;
    const ring = (dir) => `<g transform="rotate(-18)"><path d="M-94 0 A94 22 0 0 ${dir} 94 0" fill="none" stroke="#d6bd7c" stroke-width="13"/><path d="M-80 0 A80 17 0 0 ${dir} 80 0" fill="none" stroke="#f1e0ae" stroke-width="5"/></g>`;
    const s = {
      sun: `<circle r="68" fill="#ffd84a" opacity=".18"/><circle r="59" fill="#ffd84a" opacity=".3"/><circle r="50" fill="#ffc22e"/><circle r="40" cx="-6" cy="-6" fill="#ffd94f"/><!--F-->`,
      mercury: `<circle r="50" fill="#b9b1a7"/><g fill="#9e958a"><circle cx="-18" cy="-14" r="9"/><circle cx="18" cy="14" r="12"/><circle cx="-10" cy="26" r="6"/><circle cx="22" cy="-24" r="5"/></g><!--F-->`,
      venus: `<circle r="50" fill="#f3c878"/><g ${C} fill="none" stroke="#e3a852" stroke-width="8" stroke-linecap="round"><path d="M-60 -22 Q-20 -36 20 -18 T70 -22"/><path d="M-60 12 Q-10 -2 30 16 T70 10"/><path d="M-50 38 Q0 28 50 42"/></g><!--F-->`,
      earth: `<circle r="50" fill="#3d8bff"/><g ${C} fill="#5ec46a"><path d="M-44 -30 q14 -16 32 -8 q10 10 -4 20 q-6 16 -22 12 q-14 -8 -6 -24z"/><path d="M8 -12 q20 -6 32 8 q8 18 -6 32 q-12 10 -20 -4 q-12 -14 -6 -36z"/><path d="M-34 24 q12 -4 18 8 q-4 12 -16 8z"/></g><g fill="#fff" opacity=".85"><path d="M-34 -44 q12 -6 24 0 q-12 4 -24 0z"/><path d="M8 40 q14 -6 28 0 q-14 4 -28 0z"/></g><!--F-->`,
      mars: `<circle r="50" fill="#e0603c"/><g fill="#b8432a"><circle cx="-18" cy="8" r="10"/><circle cx="20" cy="-12" r="7"/><circle cx="14" cy="26" r="8"/></g><path ${C} d="M-26 -47 q26 -12 52 0 q-26 9 -52 0z" fill="#fff"/><!--F-->`,
      jupiter: `<circle r="50" fill="#ecc896"/><g ${C}><rect x="-60" y="-36" width="120" height="10" fill="#c98a55"/><rect x="-60" y="-14" width="120" height="14" fill="#d9a06a"/><rect x="-60" y="12" width="120" height="9" fill="#c98a55"/><rect x="-60" y="31" width="120" height="8" fill="#e0b07a"/></g><ellipse cx="20" cy="22" rx="13" ry="7.5" fill="#d2553a"/><!--F-->`,
      saturn: ring(1) + `<circle r="50" fill="#ecd290"/><g ${C}><rect x="-60" y="-26" width="120" height="9" fill="#d9b86e"/><rect x="-60" y="10" width="120" height="8" fill="#d9b86e"/></g><!--F-->` + ring(0),
      uranus: `<g transform="rotate(-8)"><path d="M0 -86 A18 86 0 0 0 0 86" fill="none" stroke="#c4f2f4" stroke-width="5"/></g><circle r="50" fill="#8fe0e6"/><circle r="47" fill="none" stroke="#7acbd2" stroke-width="6"/><!--F--><g transform="rotate(-8)"><path d="M0 -86 A18 86 0 0 1 0 86" fill="none" stroke="#c4f2f4" stroke-width="5"/></g>`,
      neptune: `<circle r="50" fill="#3f6fe0"/><g ${C} stroke="#5d8df2" stroke-width="6" fill="none"><path d="M-60 -12 Q0 -24 60 -12"/><path d="M-60 22 Q0 12 60 24"/></g><ellipse cx="-16" cy="-24" rx="11" ry="6" fill="#26489e"/><!--F-->`,
      moon: `<circle r="50" fill="#e4e1d8"/><g fill="#c9c4b7"><circle cx="-18" cy="-14" r="10"/><circle cx="18" cy="12" r="13"/><circle cx="-8" cy="28" r="6"/><circle cx="20" cy="-26" r="5"/></g><!--F-->`,
    }[id];
    return clip + s.replace('<!--F-->', face ? FACE : '');
  }
  const planet = (id, x, y, r, face) => `<g transform="translate(${x} ${y}) scale(${r / 50})">${planetSVG(id, face)}</g>`;

  const BODIES = [
    { id: 'sun', name: L('Mặt Trời', 'The Sun'), r: 44, orbit: 0, facts: [L('Mặt Trời là một ngôi sao khổng lồ, rất rất nóng.', 'The Sun is a giant star. It is very, very hot.'), L('Mặt Trời cho chúng ta ánh sáng và hơi ấm.', 'The Sun gives us light and keeps us warm.'), L('Con không bao giờ được nhìn thẳng vào Mặt Trời nha, đau mắt lắm.', 'Never look straight at the Sun. It can hurt your eyes!')] },
    { id: 'mercury', name: L('Sao Thủy', 'Mercury'), r: 9, orbit: 82, sp: 0.62, facts: [L('Sao Thủy nhỏ nhất và ở gần Mặt Trời nhất.', 'Mercury is the smallest planet, and the closest to the Sun.'), L('Sao Thủy chạy một vòng quanh Mặt Trời nhanh nhất.', 'Mercury goes around the Sun the fastest.')] },
    { id: 'venus', name: L('Sao Kim', 'Venus'), r: 14, orbit: 122, sp: 0.46, facts: [L('Sao Kim là hành tinh nóng nhất, nóng hơn cả cái lò nướng.', 'Venus is the hottest planet. It is hotter than an oven!'), L('Buổi tối, Sao Kim sáng lấp lánh, người ta gọi là sao Hôm.', 'In the evening, Venus shines so bright. People call it the Evening Star.')] },
    { id: 'earth', name: L('Trái Đất', 'Earth'), r: 15, orbit: 164, sp: 0.36, facts: [L('Trái Đất là ngôi nhà của chúng ta.', 'Earth is our home.'), L('Trái Đất có nước, có không khí, có cây cối và các con vật.', 'Earth has water, air, trees and lots of animals.'), L('Trái Đất có một người bạn đi cùng là Mặt Trăng.', 'Earth has a friend that goes with it: the Moon.')] },
    { id: 'mars', name: L('Sao Hỏa', 'Mars'), r: 11, orbit: 206, sp: 0.28, facts: [L('Sao Hỏa có màu đỏ vì đất đá ở đó có nhiều gỉ sắt.', 'Mars is red because its rocks and dust are full of rust.'), L('Có những chiếc xe rô bốt đang chạy khám phá Sao Hỏa đó con.', 'Robot cars are driving around and exploring Mars right now!')] },
    { id: 'jupiter', name: L('Sao Mộc', 'Jupiter'), r: 30, orbit: 268, sp: 0.16, facts: [L('Sao Mộc là hành tinh to nhất.', 'Jupiter is the biggest planet.'), L('Sao Mộc to đến mức chứa được hơn một nghìn Trái Đất.', 'Jupiter is so big that more than one thousand Earths could fit inside.'), L('Vết đỏ trên Sao Mộc là một cơn bão khổng lồ.', 'The red spot on Jupiter is a giant storm.')] },
    { id: 'saturn', name: L('Sao Thổ', 'Saturn'), r: 22, orbit: 334, sp: 0.12, facts: [L('Sao Thổ có vành đai rất đẹp.', 'Saturn has beautiful rings.'), L('Vành đai làm bằng rất nhiều cục băng và đá nhỏ.', 'The rings are made of lots and lots of little pieces of ice and rock.')] },
    { id: 'uranus', name: L('Sao Thiên Vương', 'Uranus'), r: 18, orbit: 398, sp: 0.085, facts: [L('Sao Thiên Vương nằm nghiêng, giống như đang lăn tròn.', 'Uranus is tipped on its side, like it is rolling along.'), L('Nó có màu xanh ngọc và rất lạnh.', 'It is a pretty blue-green color, and very cold.')] },
    { id: 'neptune', name: L('Sao Hải Vương', 'Neptune'), r: 17, orbit: 458, sp: 0.065, facts: [L('Sao Hải Vương ở xa Mặt Trời nhất.', 'Neptune is the farthest planet from the Sun.'), L('Ở đó lạnh buốt và có gió thổi rất mạnh.', 'It is freezing cold there, with super strong winds.')] },
    { id: 'moon', name: L('Mặt Trăng', 'The Moon'), r: 5, facts: [L('Mặt Trăng là bạn của Trái Đất, quay quanh Trái Đất.', 'The Moon is Earth\'s friend. It goes around and around the Earth.'), L('Mặt Trăng không tự sáng, nó mượn ánh sáng Mặt Trời.', 'The Moon does not make its own light. It borrows light from the Sun.')] },
  ];
  const cardArt = b => ART.sky('space', 400, 300) + planet(b.id, 200, 150, b.id === 'saturn' ? 62 : b.id === 'uranus' ? 66 : 92, true);

  /* ---------------- phi hành gia ---------------- */
  function astronaut(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="sp-float">
      <rect x="-34" y="-30" width="68" height="70" rx="14" fill="#cfd6e6"/>
      <rect x="-28" y="-20" width="56" height="74" rx="24" fill="#fbfbff" stroke="#d6dbea" stroke-width="3"/>
      <rect x="-14" y="2" width="28" height="18" rx="4" fill="#4fa3ff"/><circle cx="-6" cy="11" r="3" fill="#ff6b6b"/><circle cx="5" cy="11" r="3" fill="#ffd84a"/>
      <path d="M-24 -6 Q-48 10 -46 34" stroke="#fbfbff" stroke-width="16" fill="none" stroke-linecap="round"/>
      <g class="sp-wave"><path d="M24 -6 Q44 -20 48 -46" stroke="#fbfbff" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="48" cy="-50" r="10" fill="#ffffff" stroke="#d6dbea" stroke-width="2"/></g>
      <path d="M-14 50 L-16 80 M14 50 L16 80" stroke="#fbfbff" stroke-width="18" stroke-linecap="round"/>
      <circle cx="0" cy="-58" r="42" fill="#fbfbff" stroke="#d6dbea" stroke-width="3"/>
      <circle cx="0" cy="-56" r="32" fill="#bfe6ff"/>
      <circle cx="0" cy="-54" r="22" fill="#f8d5b8"/><path d="M-22 -60 Q-20 -82 0 -80 Q20 -82 22 -60 Q12 -72 0 -72 Q-12 -72 -22 -60 Z" fill="#3b2418"/>
      <circle cx="-8" cy="-55" r="3" fill="#2b2238"/><circle cx="8" cy="-55" r="3" fill="#2b2238"/><path d="M-6 -46 Q0 -41 6 -46" stroke="#8a3b3b" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M-22 -74 Q-10 -84 6 -80" stroke="#fff" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/>
    </g></g>`;
  }

  /* ---------------- Mặt Trăng theo pha (p: 0 trăng non → .5 trăng tròn → 1) ---------------- */
  function moonLit(r, p) {
    if (p < 0.02 || p > 0.98) return '';
    if (Math.abs(p - 0.5) < 0.02) return `<circle r="${r}"/>`;
    const k = Math.abs(Math.cos(2 * Math.PI * p)) * r;
    const waxing = p < 0.5, gibbous = Math.abs(p - 0.5) < 0.25;
    const d = `M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${k.toFixed(1)} ${r} 0 0 ${gibbous ? 1 : 0} 0 ${-r} Z`;
    return `<path d="${d}" ${waxing ? '' : 'transform="scale(-1 1)"'}/>`;
  }
  const craters = r => `<g fill="#000" opacity=".08"><circle cx="${-r * .3}" cy="${-r * .25}" r="${r * .18}"/><circle cx="${r * .35}" cy="${r * .2}" r="${r * .24}"/><circle cx="${-r * .1}" cy="${r * .5}" r="${r * .11}"/><circle cx="${r * .4}" cy="${-r * .45}" r="${r * .09}"/></g>`;

  /* ---------------- chòm sao ---------------- */
  const CONS = [
    { id: 'dipper', name: L('Gấu Lớn', 'Big Bear'), pts: [[170, 170], [280, 190], [380, 235], [470, 300], [500, 420], [670, 430], [700, 300]], seq: [0, 1, 2, 3, 4, 5, 6, 3],
      say: L('Chòm sao Gấu Lớn! Bảy ngôi sao này trông như cái gáo múc nước. Ngày xưa người ta nhìn nó để tìm đường.', 'The Big Bear! These seven stars look like a big water scoop. We call it the Big Dipper. Long ago, people used it to find their way.'),
      pic: `<path d="M470 300 L500 420 L670 430 L700 300 Q600 280 470 300 Z" fill="#8a6a3a" opacity=".5"/><path d="M180 170 L280 190 L380 235 L470 300" stroke="#c9a06a" stroke-width="22" fill="none" stroke-linecap="round" opacity=".55"/><path d="M490 330 Q585 345 690 325" stroke="#7fd3ff" stroke-width="12" fill="none" opacity=".7"/><circle cx="610" cy="470" r="9" fill="#7fd3ff" opacity=".7"/><circle cx="640" cy="500" r="6" fill="#7fd3ff" opacity=".7"/>` },
    { id: 'swan', name: L('Thiên Nga', 'Swan'), pts: [[500, 100], [500, 230], [500, 350], [500, 490], [300, 180], [700, 180]], seq: [0, 1, 2, 3, null, 4, 1, 5],
      say: L('Chòm sao Thiên Nga! Trông như con chim thiên nga đang dang cánh bay trên bầu trời.', 'The Swan! It looks like a swan spreading its wings and flying across the sky.'),
      pic: `<g fill="#cfe0ff" opacity=".45"><path d="M500 230 Q400 120 280 170 Q360 200 420 250 Q460 260 500 240 Z"/><path d="M500 230 Q600 120 720 170 Q640 200 580 250 Q540 260 500 240 Z"/><ellipse cx="500" cy="250" rx="40" ry="70"/><path d="M480 110 L500 80 L520 110 Z"/></g><circle cx="500" cy="500" r="20" fill="#cfe0ff" opacity=".5"/><path d="M515 505 L545 512 L515 518 Z" fill="#ffc63d" opacity=".8"/>` },
    { id: 'orion', name: L('Thợ Săn', 'Hunter'), pts: [[380, 150], [610, 170], [450, 315], [500, 330], [550, 345], [640, 490], [400, 480]], seq: [0, 1, 4, 5, 6, 2, 0, null, 2, 3, 4],
      say: L('Chòm sao Thợ Săn! Ba ngôi sao thẳng hàng ở giữa là cái thắt lưng của chú thợ săn.', 'The Hunter, called Orion! The three stars in a row in the middle are the hunter\'s belt.'),
      pic: `<circle cx="495" cy="95" r="34" fill="#cfe0ff" opacity=".45"/><path d="M300 110 Q250 230 300 340" stroke="#ffd27a" stroke-width="7" fill="none" opacity=".7"/><path d="M300 110 L300 340" stroke="#ffd27a" stroke-width="2" opacity=".7"/><path d="M380 150 L310 220" stroke="#cfe0ff" stroke-width="14" opacity=".45" stroke-linecap="round"/><path d="M610 170 L690 90" stroke="#cfe0ff" stroke-width="14" opacity=".45" stroke-linecap="round"/><path d="M690 90 L720 40" stroke="#c9a06a" stroke-width="18" opacity=".7" stroke-linecap="round"/>` },
    { id: 'leo', name: L('Sư Tử', 'Lion'), pts: [[380, 420], [370, 310], [420, 225], [500, 200], [555, 250], [610, 320], [790, 330], [650, 430]], seq: [0, 1, 2, 3, 4, null, 1, 5, 6, 7, 0],
      say: L('Chòm sao Sư Tử! Phần cong cong như dấu hỏi là cái bờm của chú sư tử.', 'The Lion! The curvy part that looks like a question mark is the lion\'s mane.'),
      pic: `<circle cx="455" cy="300" r="105" fill="#ffb84d" opacity=".35"/><ellipse cx="610" cy="380" rx="170" ry="60" fill="#ffd27a" opacity=".3"/><path d="M380 430 L370 520 M450 440 L455 525 M650 430 L650 520 M720 400 L740 510" stroke="#ffd27a" stroke-width="18" opacity=".35" stroke-linecap="round"/><path d="M790 330 Q860 280 850 220" stroke="#ffd27a" stroke-width="8" fill="none" opacity=".5"/><circle cx="850" cy="215" r="12" fill="#ffb84d" opacity=".6"/>` },
  ];

  /* ---------------- thumbs ---------------- */
  const TH_BG = '<rect width="200" height="160" fill="#1c1f4a"/>' + [[20, 20], [170, 30], [40, 130], [150, 140], [100, 15], [185, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join('');
  const rocketParts = {
    fins: `<path d="M-44 -150 L-94 -60 L-94 -10 L-44 -50 Z" fill="#ff6b6b"/><path d="M44 -150 L94 -60 L94 -10 L44 -50 Z" fill="#ff6b6b"/><path d="M-6 -60 L6 -60 L4 -4 L-4 -4 Z" fill="#e0584a"/>`,
    engine: `<path d="M-30 -72 L30 -72 L42 0 L-42 0 Z" fill="#8a93a6"/><rect x="-36" y="-80" width="72" height="12" rx="4" fill="#6b7386"/><path d="M-24 -40 h48" stroke="#6b7386" stroke-width="4"/>`,
    body: `<rect x="-46" y="-300" width="92" height="230" rx="30" fill="#f4f6fb" stroke="#d2d6e4" stroke-width="4"/><rect x="-46" y="-140" width="92" height="16" fill="#ff6b6b"/><circle cx="0" cy="-220" r="30" fill="#bfe6ff" stroke="#6b7386" stroke-width="8"/><circle cx="0" cy="-216" r="15" fill="#f8d5b8"/><path d="M-15 -220 Q-14 -234 0 -233 Q14 -234 15 -220 Q8 -228 0 -228 Q-8 -228 -15 -220 Z" fill="#3b2418"/><circle cx="-5" cy="-216" r="2" fill="#2b2238"/><circle cx="5" cy="-216" r="2" fill="#2b2238"/><path d="M-4 -210 Q0 -207 4 -210" stroke="#8a3b3b" stroke-width="1.8" fill="none"/>`,
    nose: `<path d="M-46 -296 Q-42 -362 0 -404 Q42 -362 46 -296 Z" fill="#ff6b6b"/><path d="M-20 -330 Q-12 -366 0 -380" stroke="#fff" stroke-width="5" fill="none" opacity=".5" stroke-linecap="round"/>`,
  };
  const rocketFull = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${rocketParts.fins}${rocketParts.engine}${rocketParts.body}${rocketParts.nose}</g>`;

  const line = (stage, text = '') => { const d = el('div', 'say-line', text); stage.appendChild(d); return d; };

  KP.module({
    id: 'space', title: L('Vũ Trụ', 'Space'), emoji: '🪐', col: 'night', desc: L('Hành tinh, Mặt Trăng, ngôi sao', 'Planets, the Moon and stars'),
    intro: L('Vũ trụ bao la! Mình cùng bay lên khám phá các hành tinh, Mặt Trăng và các vì sao nhé.', 'Space is so big! Let\'s fly up and explore the planets, the Moon and the stars.'),
    cover: '<rect width="300" height="200" fill="#1c1f4a"/>' + [[30, 30], [270, 40], [60, 170], [250, 160], [150, 20], [200, 100], [20, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')
      + planet('saturn', 90, 80, 34, true) + planet('earth', 220, 130, 32, true) + planet('moon', 262, 70, 12) + rocketFull(160, 190, 0.32),
    items: [
      { id: 'solar', title: L('Hệ Mặt Trời', 'Solar System'), emoji: '☀️', thumb: TH_BG + '<g fill="none" stroke="#ffffff30" stroke-width="1.5"><ellipse cx="100" cy="80" rx="45" ry="18"/><ellipse cx="100" cy="80" rx="70" ry="28"/><ellipse cx="100" cy="80" rx="92" ry="38"/></g>' + planet('sun', 100, 80, 18) + planet('earth', 55, 80, 8) + planet('saturn', 160, 100, 8) + planet('jupiter', 70, 110, 10), run: runSolar },
      { id: 'daynight', title: L('Ngày và Đêm', 'Day and Night'), emoji: '🌗', thumb: TH_BG + planet('sun', 30, 80, 22) + planet('earth', 125, 80, 48) + '<path d="M125 32 A48 48 0 0 1 125 128 Z" fill="#0b0d2a" opacity=".55"/>', run: runDayNight },
      { id: 'moon', title: L('Mặt Trăng', 'The Moon'), emoji: '🌙', thumb: TH_BG + '<g transform="translate(100 80)"><circle r="52" fill="#2f3570"/><g fill="#fff4c2">' + moonLit(52, 0.18) + '</g></g>', run: runMoon },
      { id: 'stars', title: L('Chòm Sao', 'Constellations'), emoji: '✨', thumb: TH_BG + '<g transform="scale(.26) translate(-60 -40)"><polyline points="170,170 280,190 380,235 470,300 500,420 670,430 700,300 470,300" fill="none" stroke="#ffe58a" stroke-width="10"/>' + CONS[0].pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="18" fill="#fff"/>`).join('') + '</g>', run: runStars },
      { id: 'rocket', title: L('Phóng Tên Lửa', 'Rocket Launch'), emoji: '🚀', thumb: TH_BG + '<g transform="rotate(25 100 80)">' + rocketFull(100, 150, 0.32) + '<path d="M90 152 Q100 185 110 152 Z" fill="#ffb03d"/></g>', run: runRocket },
    ],
  });

  /* ================= 1. Hệ Mặt Trời ================= */
  function runSolar(stage, K) {
    const CX = 500, CY = 300, RY = 0.38;
    const plan = BODIES.filter(b => b.orbit);
    let h = ART.sky('space') + `<g fill="none" stroke="#ffffff26" stroke-width="2">${plan.map(b => `<ellipse cx="${CX}" cy="${CY}" rx="${b.orbit}" ry="${b.orbit * RY}"/>`).join('')}</g>`;
    h += `<g class="pl" data-id="sun"><circle cx="${CX}" cy="${CY}" r="64" fill="transparent"/>${planet('sun', CX, CY, 44, true)}<text x="${CX}" y="${CY + 70}" text-anchor="middle" font-size="18" font-weight="800" fill="#ffe58a">${L('Mặt Trời', 'Sun')}</text></g>`;
    plan.forEach(b => {
      h += `<g class="pl" data-id="${b.id}" transform="translate(${CX + b.orbit} ${CY})"><circle r="${Math.max(b.r + 14, 30)}" fill="transparent"/>${planet(b.id, 0, 0, b.r)}`
        + (b.id === 'earth' ? `<g class="moonorb"><g class="pl" data-id="moon"><circle r="16" fill="transparent"/>${planet('moon', 0, 0, 5)}</g></g>` : '')
        + `<text y="${b.r + (b.id === 'saturn' ? 22 : 20)}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" opacity=".85">${b.name}</text></g>`;
    });
    const s = K.svg(stage, h);
    const ln = line(stage, L('👆 Chạm vào Mặt Trời hoặc một hành tinh nhé!', '👆 Tap the Sun or a planet!'));
    const ang = {}; plan.forEach((b, i) => ang[b.id] = i * 1.7 + 0.4);
    let moonA = 0, paused = false, last = performance.now(), raf;
    const nodes = {}; K.$$('g.pl', s).forEach(g => nodes[g.dataset.id] = g);
    const moonNode = K.$('g.pl[data-id="moon"]', s);
    function frame(t) {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (!paused) {
        plan.forEach(b => {
          ang[b.id] += b.sp * dt * 0.9;
          nodes[b.id].setAttribute('transform', `translate(${(CX + Math.cos(ang[b.id]) * b.orbit).toFixed(1)} ${(CY + Math.sin(ang[b.id]) * b.orbit * RY).toFixed(1)})`);
        });
        moonA += dt * 2;
        moonNode.setAttribute('transform', `translate(${(Math.cos(moonA) * 26).toFixed(1)} ${(Math.sin(moonA) * 14).toFixed(1)})`);
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    K.onLeave(() => cancelAnimationFrame(raf));
    const seen = new Set(); let won = false;
    Object.entries(nodes).forEach(([id, g]) => K.tap(g, () => {
      const b = BODIES.find(x => x.id === id);
      K.sfx.magic(); seen.add(id); paused = true;
      ln.textContent = `⭐ ${seen.size}/6 — ${b.name}`;
      K.card({ title: b.name, art: cardArt(b), facts: b.facts, col: 'night', onClose: () => {
        paused = false;
        if (seen.size >= 6 && !won) { won = true; K.later(() => K.win(L('Bé biết nhiều hành tinh quá!', 'You know so many planets!')), 300); }
        else if (!won) ln.textContent = L(`⭐ ${seen.size}/6 — chạm thêm hành tinh khác nhé!`, `⭐ ${seen.size}/6 — tap another planet!`);
      } });
    }));
    K.say(L('Đây là hệ Mặt Trời. Tám hành tinh chạy vòng quanh Mặt Trời. Con chạm vào một hành tinh nhé!', 'This is our Solar System. Eight planets travel around the Sun. Tap a planet!'));
  }

  /* ================= 2. Ngày và Đêm ================= */
  function runDayNight(stage, K) {
    const cx = 620, cy = 340, R = 165;
    const cid = uid('ec');
    const insetDay = `<g id="iDay"><rect x="24" y="16" width="230" height="150" rx="18" fill="#8fd3ff"/>${ART.sun(196, 66, 26).replace(/spin-slow/, '')}${ART.cloud(90, 70, 0.55, '')}<path d="M24 140 Q140 120 254 140 V166 H24 Z" fill="#7ccf5a"/></g>`;
    const insetNight = `<g id="iNight" opacity="0"><rect x="24" y="16" width="230" height="150" rx="18" fill="#1c1f4a"/>${[[60, 40], [110, 70], [150, 34], [220, 110], [80, 110], [180, 80]].map(([x, y]) => ART.star(x, y, 6, '#fff6b0')).join('')}<circle cx="200" cy="56" r="22" fill="#fff4c2"/><circle cx="212" cy="48" r="20" fill="#1c1f4a"/><path d="M24 140 Q140 120 254 140 V166 H24 Z" fill="#2f5a3a"/></g>`;
    const h = ART.sky('space')
      + `<g data-say="${L('Mặt Trời đứng yên một chỗ và chiếu sáng. Trái Đất thì quay tròn.', 'The Sun stays in one place and shines. The Earth spins around.')}">${planet('sun', 90, cy, 95, true)}</g>`
      + `<path d="M150 ${cy - 80} L${cx} ${cy - R} L${cx} ${cy + R} L150 ${cy + 80} Z" fill="#ffe58a" opacity=".12"/>`
      + `<defs><clipPath id="${cid}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>`
      + `<g id="earth" transform="rotate(0 ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="${R}" fill="#3d8bff"/><g clip-path="url(#${cid})" fill="#5ec46a">
          <path d="M${cx - 60} ${cy - R + 8} q40 -10 70 6 q20 30 -10 50 q-30 10 -50 -10 q-20 -20 -10 -46z"/><path d="M${cx + 70} ${cy - 40} q50 -10 70 30 q10 50 -30 70 q-40 10 -50 -30 q-10 -40 10 -70z"/>
          <path d="M${cx - 140} ${cy - 10} q30 -20 60 0 q10 40 -20 60 q-40 10 -50 -20z"/><path d="M${cx - 30} ${cy + 90} q40 -10 60 20 q-10 40 -50 50 q-30 -20 -10 -70z"/><path d="M${cx + 20} ${cy - 10} q20 -6 30 8 q-6 20 -26 14z"/></g>
          ${ART.tree(cx + 70, cy - R + 26, 0.28)}${ART.house(cx - 62, cy - R + 18, 0.3)}</g>`
      + `<path d="M${cx} ${cy - R} A${R} ${R} 0 0 1 ${cx} ${cy + R} Z" fill="#0b0d2a" opacity=".6" pointer-events="none"/>`
      + `<g id="girl" transform="rotate(0 ${cx} ${cy})"><g id="girlIn">${ART.person({ x: cx, y: cy - R + 8, s: 0.42, hair: 'pigtails', top: '#ff8fc0', style: 'dress', arms: 'wave' })}</g></g>`
      + insetDay + insetNight + `<text x="139" y="190" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">${L('Bé nhìn thấy:', 'She can see:')}</text>`;
    const s = K.svg(stage, h);
    const ln = line(stage, L('👆 Kéo vòng tròn để quay Trái Đất', '👆 Drag in a circle to spin the Earth'));
    const tb = el('div', 'toolbar'); tb.innerHTML = `<button class="chip spin">🔄 ${L('Tự quay', 'Auto spin')}</button>`; stage.appendChild(tb);
    const earth = K.$('#earth', s), girl = K.$('#girl', s), gIn = K.$('#girlIn', s), iDay = K.$('#iDay', s), iNight = K.$('#iNight', s);
    let th = -70, auto = false, state = 'day', dayN = 1, nightN = 0, won = false, drag = null, raf, last = performance.now();
    function apply() {
      earth.setAttribute('transform', `rotate(${th.toFixed(1)} ${cx} ${cy})`);
      girl.setAttribute('transform', `rotate(${th.toFixed(1)} ${cx} ${cy})`);
      const sn = Math.sin(th * Math.PI / 180);
      let ns = state;
      if (sn < -0.2) ns = 'day'; else if (sn > 0.2) ns = 'night';
      if (ns !== state) {
        state = ns;
        iDay.setAttribute('opacity', state === 'day' ? 1 : 0); iNight.setAttribute('opacity', state === 'night' ? 1 : 0);
        gIn.style.opacity = state === 'night' ? 0.6 : 1;
        if (state === 'day') { dayN++; K.sfx.good(); ln.textContent = L('☀️ Ban ngày', '☀️ Daytime'); K.say(L('Bé quay về phía Mặt Trời. Trời sáng rồi! Ban ngày.', 'She is facing the Sun. It is bright! It is daytime.')); }
        else { nightN++; K.sfx.magic(); ln.textContent = L('🌙 Ban đêm', '🌙 Nighttime'); K.say(L('Bé quay ra xa Mặt Trời. Trời tối rồi! Ban đêm có trăng và sao.', 'She is facing away from the Sun. It is dark! At night we see the Moon and stars.')); }
        if (dayN >= 2 && nightN >= 2 && !won && state === 'day') {
          won = true; auto = false;
          K.later(() => K.say(L('Trái Đất quay một vòng là hết một ngày và một đêm đó con!', 'When the Earth spins around once, that is one day and one night!'), { onend: () => K.win(L('Bé hiểu vì sao có ngày và đêm rồi!', 'Now you know why we have day and night!')) }), 2600);
        }
      }
    }
    function frame(t) {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (auto && !drag) { th += dt * 40; apply(); }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    K.onLeave(() => cancelAnimationFrame(raf));
    const angOf = e => { const p = K.pt(s, e); return Math.atan2(p.y - cy, p.x - cx) * 180 / Math.PI; };
    s.style.touchAction = 'none';
    s.addEventListener('pointerdown', e => { const p = K.pt(s, e); if (Math.hypot(p.x - cx, p.y - cy) > R + 110) return; drag = angOf(e); s.setPointerCapture(e.pointerId); });
    s.addEventListener('pointermove', e => { if (drag == null) return; const a = angOf(e); let d = a - drag; if (d > 180) d -= 360; if (d < -180) d += 360; th += d; drag = a; apply(); });
    const up = () => { drag = null; };
    s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
    const sp = K.$('.spin', tb);
    K.tap(sp, () => { auto = !auto; sp.classList.toggle('on', auto); K.sfx.tap(); });
    K.sayables(s);
    apply();
    K.say(L('Trái Đất luôn quay tròn như con quay. Con kéo để quay Trái Đất, xem bạn nhỏ thấy ngày hay đêm nhé!', 'The Earth is always spinning, like a top. Drag to spin the Earth, and see if the little girl has day or night!'));
  }

  /* ================= 3. Mặt Trăng ================= */
  function runMoon(stage, K) {
    const PH = [
      { n: L('Trăng non', 'New Moon'), t: L('Trăng non. Mặt Trăng trốn đi, mình gần như không thấy.', 'New Moon. The Moon is hiding. We can hardly see it.') },
      { n: L('Trăng lưỡi liềm', 'Crescent Moon'), t: L('Trăng lưỡi liềm. Cong cong như quả chuối.', 'Crescent Moon. It is curvy, like a banana.') },
      { n: L('Trăng bán nguyệt', 'Half Moon'), t: L('Trăng bán nguyệt. Sáng một nửa hình tròn.', 'Half Moon. Half of the circle is bright.') },
      { n: L('Trăng gần tròn', 'Almost Full'), t: L('Trăng gần tròn. Mỗi đêm trăng lớn thêm một chút.', 'Almost full. Every night the Moon grows a little bigger.') },
      { n: L('Trăng tròn', 'Full Moon'), t: L('Trăng tròn! Đêm rằm, trăng tròn vành vạnh. Mặt Trăng không tự sáng đâu, nó mượn ánh sáng của Mặt Trời đó con.', 'Full Moon! It is big and round. The Moon does not make its own light. It borrows light from the Sun.') },
      { n: L('Trăng khuyết dần', 'Shrinking Moon'), t: L('Trăng bắt đầu khuyết dần, nhỏ lại.', 'Now the Moon starts to shrink, little by little.') },
      { n: L('Trăng bán nguyệt', 'Half Moon'), t: L('Lại bán nguyệt, sáng nửa bên kia.', 'Half Moon again. Now the other half is bright.') },
      { n: L('Trăng lưỡi liềm cuối tháng', 'Last Crescent'), t: L('Trăng lưỡi liềm cuối tháng. Sắp trốn đi rồi.', 'The last crescent. The Moon is about to hide again.') },
    ];
    const MX = 330, MY = 290, MR = 175, EX = 770, EY = 300, OR = 125;
    const h = ART.sky('night')
      + `<g id="bigMoon" transform="translate(${MX} ${MY})"><circle r="${MR + 18}" fill="transparent"/><circle r="${MR}" fill="#2a2f5e" stroke="#ffffff22" stroke-width="3"/><g id="lit" fill="#fff4c2"></g>${craters(MR)}</g>`
      + `<g opacity=".95"><rect x="600" y="120" width="380" height="360" rx="26" fill="#ffffff10" stroke="#ffffff30" stroke-width="2"/>
         <circle cx="${EX}" cy="${EY}" r="${OR}" fill="none" stroke="#ffffff40" stroke-width="2" stroke-dasharray="8 8"/>
         ${planet('earth', EX, EY, 30, true)}<g data-say="${L('Ánh sáng Mặt Trời chiếu tới từ phía này.', 'Sunlight shines in from this side.')}">${planet('sun', 975, EY, 34)}<path d="M930 ${EY - 60} l-30 0 M930 ${EY} l-30 0 M930 ${EY + 60} l-30 0" stroke="#ffe58a" stroke-width="5" stroke-linecap="round"/></g>
         <g id="mini"></g><text x="790" y="460" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" opacity=".8">${L('Mặt Trăng đi quanh Trái Đất', 'The Moon goes around the Earth')}</text></g>`;
    const s = K.svg(stage, h);
    const ln = line(stage);
    const tb = el('div', 'toolbar'); tb.innerHTML = `<button class="chip next">▶ ${L('Đêm tiếp theo', 'Next night')}</button><button class="chip info">💡 ${L('Mặt Trăng', 'The Moon')}</button>`; stage.appendChild(tb);
    const lit = K.$('#lit', s), mini = K.$('#mini', s);
    let i = 0, steps = 0, won = false;
    function show() {
      const p = i / 8;
      lit.innerHTML = moonLit(MR, p);
      const a = 2 * Math.PI * p, mx = EX + Math.cos(a) * OR, my = EY - Math.sin(a) * OR;
      mini.innerHTML = `<g transform="translate(${mx.toFixed(1)} ${my.toFixed(1)})"><circle r="20" fill="#2a2f5e" stroke="#fff4c2" stroke-width="2"/><path d="M0 -20 A20 20 0 0 1 0 20 Z" fill="#fff4c2"/></g>`;
      ln.textContent = `🌙 ${PH[i].n}`;
    }
    function next() {
      if (won) return;
      K.sfx.tick(i + 3); i = (i + 1) % 8; steps++; show();
      if (i === 0 && steps >= 8) {
        won = true;
        K.say(L('Hết một vòng rồi! Mặt Trăng đổi hình đủ một vòng trong khoảng một tháng.', 'That is the whole circle! The Moon goes through all its shapes in about one month.'), { onend: () => K.win(L('Bé biết Mặt Trăng đổi hình rồi!', 'You know how the Moon changes shape!')) });
      } else K.say(PH[i].t);
    }
    K.tap(K.$('#bigMoon', s), next);
    K.tap(K.$('.next', tb), next);
    K.tap(K.$('.info', tb), () => K.card({ title: L('Mặt Trăng', 'The Moon'), col: 'night', facts: [L('Mặt Trăng là bạn đồng hành của Trái Đất.', 'The Moon is Earth\'s travel buddy.'), L('Mặt Trăng không tự sáng, nó mượn ánh sáng Mặt Trời.', 'The Moon does not make its own light. It borrows light from the Sun.'), L('Đã có những phi hành gia đi bộ trên Mặt Trăng rồi đó!', 'Astronauts have really walked on the Moon!'), L('Trên Mặt Trăng con nhảy cao gấp sáu lần ở nhà.', 'On the Moon, you could jump six times higher than at home.')],
      art: ART.sky('space', 400, 300) + '<path d="M0 230 Q200 200 400 230 V300 H0 Z" fill="#cfcabd"/><g fill="#b5afa1"><ellipse cx="80" cy="260" rx="26" ry="8"/><ellipse cx="300" cy="270" rx="34" ry="9"/></g>' + astronaut(200, 190, 0.85) + '<path d="M290 230 V140" stroke="#ccc" stroke-width="4"/><rect x="290" y="140" width="50" height="32" fill="#e85d5d"/>' + planet('earth', 330, 60, 26) }));
    K.sayables(s);
    show();
    K.say(L('Mỗi đêm Mặt Trăng lại đổi hình. Con chạm vào Mặt Trăng để xem đêm tiếp theo nhé! ', 'Every night the Moon changes shape. Tap the Moon to see the next night! ') + PH[0].t);
  }

  /* ================= 4. Chòm sao ================= */
  function runStars(stage, K) {
    const s = K.svg(stage, ART.sky('space') + '<g id="cons"></g>');
    const ln = line(stage);
    const tb = el('div', 'toolbar'); tb.innerHTML = CONS.map((c, k) => `<button class="chip" data-k="${k}">✨ ${c.name}</button>`).join(''); stage.appendChild(tb);
    const box = K.$('#cons', s);
    const done = new Set(); let won = false, cur = 0, step = 0, busy = false;
    function load(k) {
      cur = k; step = 0; busy = false;
      K.$$('.chip', tb).forEach((b, j) => { b.classList.toggle('on', j === k); if (done.has(j)) b.textContent = '⭐ ' + CONS[j].name; });
      const c = CONS[k];
      const order = []; c.seq.forEach(x => { if (x != null && !order.includes(x)) order.push(x); });
      box.innerHTML = `<g class="sp-pic">${c.pic}</g><g class="lines"></g><circle class="ring sp-pulse" r="26" fill="none" stroke="#ffe58a" stroke-width="4"/>`
        + c.pts.map(([x, y], j) => `<g class="sp-st" data-j="${j}"><circle cx="${x}" cy="${y}" r="38" fill="transparent"/><circle cx="${x}" cy="${y}" r="16" fill="#fff6c8" opacity=".25"/><circle cx="${x}" cy="${y}" r="9" fill="#fff"/><text x="${x + 18}" y="${y - 16}" font-size="22" font-weight="900" fill="#ffe58a">${order.indexOf(j) + 1}</text></g>`).join('');
      K.$$('.sp-st', box).forEach(g => K.tap(g, () => hit(+g.dataset.j)));
      ring();
      ln.textContent = L(`✨ Chòm sao ${c.name}: nối các ngôi sao theo số nhé!`, `✨ The ${c.name}: connect the stars in number order!`);
      K.say(L(`Chòm sao ${c.name}. Con chạm vào các ngôi sao theo thứ tự, bắt đầu từ ngôi sao số một nhé.`, `The ${c.name}. Tap the stars in order. Start with star number one!`));
    }
    function target() { const c = CONS[cur]; while (step < c.seq.length && c.seq[step] == null) step++; return c.seq[step]; }
    function ring() {
      const t = target(), r = K.$('.ring', box);
      if (t == null) { r.style.display = 'none'; return; }
      const [x, y] = CONS[cur].pts[t]; r.setAttribute('cx', x); r.setAttribute('cy', y); r.style.display = '';
    }
    function hit(j) {
      if (busy) return;
      const c = CONS[cur], t = target();
      if (j !== t) { K.sfx.oops(); return; }
      const prev = step > 0 ? c.seq[step - 1] : null;
      if (prev != null) {
        const [x1, y1] = c.pts[prev], [x2, y2] = c.pts[j];
        K.$('.lines', box).insertAdjacentHTML('beforeend', `<line class="sp-draw" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ffe58a" stroke-width="5" stroke-linecap="round"/>`);
      }
      K.sfx.tick(step + 2);
      step++;
      if (target() == null) {
        busy = true; ring();
        K.later(() => {
          K.$('.sp-pic', box).classList.add('on'); K.sfx.magic(); done.add(cur);
          K.$$('.chip', tb)[cur].textContent = '⭐ ' + c.name;
          ln.textContent = L(`⭐ Chòm sao ${c.name}!`, `⭐ The ${c.name}!`);
          K.say(c.say, { onend: () => {
            if (done.size >= 3 && !won) { won = true; K.win(L('Bé là nhà thiên văn nhí!', 'You are a little astronomer!')); return; }
            if (won) return;
            const nx = CONS.findIndex((_, q) => !done.has(q));
            if (nx >= 0) K.later(() => load(nx), 900);
          } });
        }, 500);
      } else ring();
    }
    K.$$('.chip', tb).forEach(b => K.tap(b, () => { K.sfx.tap(); load(+b.dataset.k); }));
    load(0);
  }

  /* ================= 5. Phóng tên lửa ================= */
  function runRocket(stage, K) {
    const RX = 660, RY = 545;
    const TRAY = { body: [115, 330], nose: [255, 150], fins: [255, 330], engine: [255, 480] };
    const CEN = { body: [0, -185], nose: [0, -350], fins: [0, -80], engine: [0, -40] };
    const NAME = { body: L('Thân tên lửa', 'Rocket body'), nose: L('Mũi tên lửa', 'Rocket nose'), fins: L('Cánh tên lửa', 'Rocket fins'), engine: L('Động cơ', 'Engine') };
    const order = ['fins', 'engine', 'body', 'nose'];
    const G = 'fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="9 7"';
    const ghost = `<path ${G} d="M-44 -150 L-94 -60 L-94 -10 L-44 -50 M44 -150 L94 -60 L94 -10 L44 -50"/><path ${G} d="M-30 -72 L30 -72 L42 0 L-42 0 Z"/><rect ${G} x="-46" y="-300" width="92" height="230" rx="30"/><path ${G} d="M-46 -296 Q-42 -362 0 -404 Q42 -362 46 -296 Z"/>`;
    const clouds = [[200, 120, 1], [820, 70, 0.8], [300, -260, 1.2], [780, -520, 1], [180, -820, 1.1], [700, -1100, 0.9]].map(([x, y, sc]) => ART.cloud(x, y, sc, '')).join('');
    let stars = ''; for (let k = 0; k < 70; k++) stars += `<circle class="tw" cx="${rnd(1000)}" cy="${rnd(600)}" r="${(Math.random() * 2 + 0.8).toFixed(1)}" fill="#fff" style="animation-delay:${(Math.random() * 3).toFixed(2)}s"/>`;
    const h = ART.sky('day')
      + `<rect id="spaceBg" width="1000" height="600" fill="#0b0d2a" opacity="0"/><g id="stars" opacity="0">${stars}</g>`
      + `<g id="world">${clouds}${ART.ground(470)}<rect x="${RX - 110}" y="${RY - 6}" width="220" height="30" rx="6" fill="#7d8796"/><path d="M${RX + 120} ${RY} V${RY - 380} M${RX + 120} ${RY - 300} H${RX + 60}" stroke="#a3abba" stroke-width="12"/>
          <g id="tray"><rect x="30" y="40" width="330" height="540" rx="26" fill="#ffffffcc"/><text x="195" y="78" text-anchor="middle" font-size="22" font-weight="900" fill="#3a2d5f">${L('Kéo vào đúng chỗ', 'Drag to the right spot')}</text></g>
          <g id="ghost" transform="translate(${RX} ${RY})" opacity=".8">${ghost}</g><g id="smoke"></g></g>`
      + `<g id="rk"><g id="flame" transform="translate(${RX} ${RY})" opacity="0"><g class="sp-flick"><path d="M-34 0 Q0 150 34 0 Z" fill="#ff8a3d"/><path d="M-20 0 Q0 100 20 0 Z" fill="#ffd84a"/></g></g>`
      + order.map(k => `<g class="part" data-k="${k}" transform="translate(${TRAY[k][0] - CEN[k][0]} ${TRAY[k][1] - CEN[k][1]})">${k === 'fins' ? '<rect x="-94" y="-150" width="188" height="146" fill="transparent"/>' : ''}${rocketParts[k]}</g>`).join('') + '</g>'
      + `<g id="astro" opacity="0">${astronaut(0, 0, 0.9)}</g><text id="count" x="905" y="330" text-anchor="middle" font-size="160" font-weight="900" fill="#fff" stroke="#3a2d5f" stroke-width="6" paint-order="stroke"></text>`;
    const s = K.svg(stage, h);
    const ln = line(stage, L('👆 Kéo các phần ráp thành tên lửa', '👆 Drag the parts to build the rocket'));
    const tb = el('div', 'toolbar'); tb.innerHTML = `<button class="btn col-coral go" style="display:none">⏱️ ${L('Đếm ngược', 'Countdown')}</button>`; stage.appendChild(tb);
    let placed = 0;
    K.$$('.part', s).forEach(g => {
      const k = g.dataset.k;
      const d = K.drag(g, s, {
        onStart: () => { K.sfx.tap(); K.say(NAME[k]); },
        onDrop: (x, y) => {
          if (Math.hypot(x - RX, y - RY) < 100) {
            d.set(RX, RY); g.dataset.locked = 1; g.style.cursor = 'default'; placed++; K.sfx.good();
            if (placed === 4) { K.$('#ghost', s).setAttribute('opacity', 0); K.$('.go', tb).style.display = ''; ln.textContent = L('🚀 Tên lửa sẵn sàng!', '🚀 The rocket is ready!'); K.say(L('Tên lửa ráp xong rồi! Bấm nút đếm ngược nào!', 'The rocket is built! Press the countdown button!')); }
            return true;
          }
          K.sfx.oops(); return false;
        },
      });
    });
    const NUM = L(['', 'Một', 'Hai', 'Ba', 'Bốn', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười'], ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']);
    const cnt = K.$('#count', s);
    K.tap(K.$('.go', tb), () => {
      K.$('.go', tb).style.display = 'none'; K.$('#tray', s).setAttribute('opacity', 0);
      let n = 10;
      const tick = () => {
        if (n === 0) { cnt.textContent = L('Phóng!', 'Liftoff!'); cnt.setAttribute('font-size', L(110, 90)); K.say(L('Phóng!', 'Liftoff!')); launch(); return; }
        cnt.textContent = n; cnt.classList.remove('sp-count'); void cnt.getBBox(); cnt.classList.add('sp-count');
        K.sfx.tick(10 - n); K.say(NUM[n], { rate: 1.1 }); n--; K.later(tick, 850);
      };
      tick();
    });
    function launch() {
      const rk = K.$('#rk', s), world = K.$('#world', s), sb = K.$('#spaceBg', s), st = K.$('#stars', s), smoke = K.$('#smoke', s), astro = K.$('#astro', s);
      K.$('#flame', s).setAttribute('opacity', 1); K.sfx.whoosh();
      const t0 = performance.now(); let raf, lastSmoke = 0, astroShown = false;
      function frame(now) {
        const t = (now - t0) / 1000;
        const ry = -(Math.min(1, t / 2) ** 2) * 115;
        const wy = Math.max(0, t - 0.8) ** 2 * 110;
        rk.setAttribute('transform', `translate(${((Math.random() - 0.5) * 4).toFixed(1)} ${ry.toFixed(1)})`);
        world.setAttribute('transform', `translate(0 ${wy.toFixed(1)})`);
        const o = clamp((t - 2) / 2.5, 0, 1); sb.setAttribute('opacity', o); st.setAttribute('opacity', o);
        if (t > 3) cnt.textContent = '';
        if (t < 3 && now - lastSmoke > 90) { lastSmoke = now; smoke.insertAdjacentHTML('beforeend', `<circle class="sp-smoke" cx="${RX + (Math.random() - 0.5) * 120}" cy="${RY + 10}" r="${24 + rnd(18)}" fill="#eef0f5"/>`); if (smoke.children.length > 30) smoke.firstChild.remove(); if (Math.random() < .3) K.noise(0.3, 0.06, 500); }
        if (t > 5 && !astroShown) {
          astroShown = true; astro.setAttribute('opacity', 1);
          K.sfx.magic();
          K.sayQ(L(['Tên lửa bay vào vũ trụ rồi!', 'Người bay vào vũ trụ gọi là phi hành gia.', 'Phi hành gia mặc bộ đồ đặc biệt và đội mũ kính để thở được.', 'Trong vũ trụ, mọi thứ đều bay lơ lửng!'], ['The rocket is in space!', 'People who fly into space are called astronauts.', 'Astronauts wear special suits and helmets so they can breathe.', 'In space, everything floats!']), () => K.win(L('Phi hành gia nhí đã phóng tên lửa rồi!', 'Little astronaut, you launched the rocket!')));
          ln.textContent = L('👩‍🚀 Xin chào vũ trụ!', '👩‍🚀 Hello, space!');
        }
        if (astroShown) { const a = Math.min(1, (t - 5) / 2); astro.setAttribute('transform', `translate(${(1100 - a * 240).toFixed(1)} ${(240 + Math.sin(t * 1.5) * 10).toFixed(1)})`); }
        if (t < 30) raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
      K.onLeave(() => cancelAnimationFrame(raf));
    }
    K.say(L('Mình cùng ráp tên lửa nhé! Con kéo mũi, thân, cánh và động cơ vào đúng chỗ.', 'Let\'s build a rocket! Drag the nose, the body, the fins and the engine to the right spots.'));
  }
})();
