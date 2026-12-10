import config from './config.js';
import { createAlphaVideo } from './alpha-video.js';
import { logGuest, cleanName, validName } from './guest-log.js';

const app = document.getElementById('app');
const music = document.getElementById('music');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const manifest = await fetch('media/manifest.json').then((r) => r.json()).catch(() => ({}));
const { bride, groom, event, wedding } = config;

// ---------- which guest list this link is for ----------
const params = new URLSearchParams(location.search);
const inviteName = config.invites[params.get('invite')] ? params.get('invite') : config.defaultInvite;
const EVENTS = config.invites[inviteName];                   // e.g. ['reception', 'wedding']
const HAS = { reception: EVENTS.includes('reception'), wedding: EVENTS.includes('wedding') };
app.dataset.invite = inviteName;

// ---------- story clock ----------
// Everything on screen is a function of one story time `t` (seconds), so pausing, skipping and
// going back are just changes to t, and the ride always stays one continuous scene.
const STOPS = ['trichy', 'chennai', ...EVENTS];
const CH = STOPS.map((k) => config.chapters[k]);
const STARTS = CH.map((_, i) => CH.slice(0, i).reduce((a, b) => a + b, 0));
const END = STARTS[CH.length - 1] + CH[CH.length - 1];
const AT = Object.fromEntries(STOPS.map((k, i) => [k, STARTS[i]]));        // when each chapter starts
const NEXT = Object.fromEntries(STOPS.map((k, i) => [k, i + 1 < STOPS.length ? STARTS[i + 1] : null]));
const LAST = STOPS[STOPS.length - 1];
const C1 = AT.chennai;
// which picture in the panorama each stop looks at: Rockfort, coastal temple, The Savera, Ashtalakshmi Temple
const LANDMARK = { trichy: 0, chennai: 1, reception: 2, wedding: 3 };
const FINAL = LAST === 'wedding' ? wedding : event;                         // the venue the ride ends at

// ---------- the ride ----------
// Speed in screen-widths per second: a steady cruise, a burst between chapters, and braking to a
// stop at the temple at the end. Each burst is sized so landmarks are evenly spaced on the road.
const V0 = 0.14;            // cruise
const SPACING = 1.6;        // screen widths of road between landmarks
const PARALLAX = { mid: 2.6, road: 3.6 };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const bump = (t, c, d) => (Math.abs(t - c) < d / 2 ? 0.5 * (1 - Math.cos((2 * Math.PI * (t - c + d / 2)) / d)) : 0);
const BURSTS = STARTS.slice(1).map((s) => [s - 0.1, 1.3]);
const STOP_FROM = STARTS[STARTS.length - 1] + 2.3;
const STOP_AT = END - 0.6;
const brake = (t) => 1 - smooth(STOP_FROM, STOP_AT, t);
// when each stop's landmark is centred (the last one when the bike stops)
const FOCUS = STOPS.map((k, i) => (i === STOPS.length - 1 ? END : STARTS[i] + CH[i] * (i === 0 ? 0.45 : i === 1 ? 0.5 : 0.55)));

function integrate(fn, a, b, dt = 1 / 240) {
  let s = 0;
  for (let x = a; x < b; x += dt) s += fn(x + dt / 2) * dt;
  return s;
}
const AMP = [];
BURSTS.forEach((burst, k) => {
  const [a, b] = [FOCUS[k], FOCUS[k + 1]];
  const before = AMP.reduce((sum, A, j) => sum + A * integrate((x) => brake(x) * bump(x, ...BURSTS[j]), a, b), 0);
  AMP.push((SPACING - V0 * integrate(brake, a, b) - before) / integrate((x) => brake(x) * bump(x, ...burst), a, b));
});
const speedAt = (t) => (t >= END ? 0 : brake(t) * (V0 + AMP.reduce((sum, A, k) => sum + A * bump(t, ...BURSTS[k]), 0)));

const STEP = 1 / 120;
const TABLE = [0];
for (let i = 1; i <= Math.ceil(END / STEP); i++) TABLE.push(TABLE[i - 1] + speedAt((i - 0.5) * STEP) * STEP);
function travel(t) {
  const x = clamp(t, 0, END) / STEP, i = Math.floor(x);
  return i >= TABLE.length - 1 ? TABLE[TABLE.length - 1] : TABLE[i] + (TABLE[i + 1] - TABLE[i]) * (x - i);
}

// ---------- the panorama ----------
// One long painting (Trichy → Chennai → The Savera). The camera centres each landmark at its
// chapter's focus time and moves between them with the same speed curve as the ride, so the
// background bursts forward between chapters and eases in to the stop at the hotel.
const PANO = manifest.panorama || { size: [2172, 985], points: [0.085, 0.474, 0.8075, 0.93] };
let panoW = 0, panoH = 0, cams = [];
function camera(t) {
  // piecewise-linear in "distance travelled" between the control points
  const d = travel(t);
  let i = 0;
  while (i < cams.length - 2 && d > cams[i + 1][0]) i++;
  const [d0, x0] = cams[i], [d1, x1] = cams[i + 1];
  return x0 + (x1 - x0) * clamp((d - d0) / (d1 - d0 || 1), d < d0 && i === 0 ? -Infinity : 0, 1);
}

// ---------- dates ----------
const target = new Date(`${event.date}T${event.start}:00+05:30`).getTime();
const day = new Date(`${event.date}T12:00:00+05:30`);
const wday = new Date(`${wedding.date}T12:00:00+05:30`);
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ord = (n) => (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

// ---------- small drawings ----------
const pinSvg = '<svg class="pin__icon" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 31s10-11.2 10-18.5C22 6.2 17.5 2 12 2S2 6.2 2 12.5C2 19.8 12 31 12 31z"/><circle cx="12" cy="12.5" r="3.8"/></svg>';
const pin = (cls, name, ta, who) => `<div class="pin ${cls}">${pinSvg}<span class="pin__name">${name}</span><span class="pin__ta" lang="ta">${ta}</span><span class="pin__who">${who}</span></div>`;
const LAMP = `<svg class="lamp" viewBox="0 0 60 200" aria-hidden="true">
  <path d="M28 198 V 30 C 28 16, 38 12, 50 14" fill="none" stroke="#4a4f57" stroke-width="5" stroke-linecap="round"/>
  <rect x="22" y="188" width="12" height="10" rx="2" fill="#4a4f57"/>
  <path d="M42 12 h18 l-4 8 h-10 z" fill="#4a4f57"/><ellipse cx="51" cy="21" rx="6" ry="2.6" fill="#ffe7a8"/>
</svg>`;
// A Tamil Nadu highway milestone: concrete post with a rounded top painted yellow (town in Tamil),
// a weathered white body (town in English + distance), a visible side for depth, grass at the base.
const MILESTONE_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <clipPath id="msFace" clipPathUnits="userSpaceOnUse"><path d="M6 98 V38 A26 26 0 0 1 58 38 V98 Z"/></clipPath>
  <linearGradient id="msBody" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9e5da"/><stop offset=".55" stop-color="#f7f4ec"/><stop offset="1" stop-color="#d8d3c5"/></linearGradient>
  <linearGradient id="msCap" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#e5b414"/><stop offset=".5" stop-color="#f6cb2a"/><stop offset="1" stop-color="#d29e0c"/></linearGradient>
  <linearGradient id="msSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9b3a3"/><stop offset="1" stop-color="#8f897a"/></linearGradient>
  <linearGradient id="msDirt" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="#6b5a3a" stop-opacity="0"/><stop offset="1" stop-color="#6b5a3a" stop-opacity=".5"/></linearGradient>
  <filter id="msGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 .28  0 0 0 0 .25  0 0 0 0 .18  0 0 0 .55 0"/></filter>
</defs></svg>`;
const milestone = (ta, en, km) => `<svg class="stone" viewBox="0 0 70 106" aria-hidden="true">
  <ellipse cx="36" cy="101.5" rx="33" ry="3.4" fill="rgba(45,38,20,.35)"/>
  <path d="M11 96 V36 A26 26 0 0 1 63 36 V96 Z" fill="url(#msSide)"/>
  <g clip-path="url(#msFace)">
    <rect x="0" y="0" width="70" height="100" fill="url(#msBody)"/>
    <rect x="0" y="0" width="70" height="47" fill="url(#msCap)"/>
    <rect x="0" y="46.2" width="70" height="1.2" fill="rgba(90,70,20,.35)"/>
    <rect x="0" y="0" width="70" height="100" fill="url(#msDirt)"/>
    <rect x="0" y="0" width="70" height="100" filter="url(#msGrain)" opacity=".55"/>
  </g>
  <path d="M6 98 V38 A26 26 0 0 1 58 38 V98" fill="none" stroke="rgba(70,60,40,.55)" stroke-width=".9"/>
  <text x="32" y="38" text-anchor="middle" class="stone__ta" textLength="${ta.length > 7 ? 40 : 36}" lengthAdjust="spacingAndGlyphs">${ta}</text>
  <text x="32" y="60" text-anchor="middle" class="stone__en" ${en.length > 7 ? 'textLength="42" lengthAdjust="spacingAndGlyphs"' : ''}>${en}</text>
  <text x="32" y="86" text-anchor="middle" class="stone__km">${km}</text>
  <g fill="#6f9a3a"><path d="M2 106 C 4 98, 6 96, 7 93 C 8 97, 9 101, 9 106 Z"/><path d="M14 106 C 15 99, 18 97, 20 95 C 19 99, 19 103, 20 106 Z"/><path d="M48 106 C 50 100, 52 98, 55 96 C 54 100, 54 103, 55 106 Z"/><path d="M60 106 C 62 99, 65 97, 68 95 C 66 100, 66 103, 66 106 Z"/></g>
  <g fill="#8fb35a"><path d="M8 106 C 9 100, 11 98, 13 97 C 12 101, 12 104, 13 106 Z"/><path d="M54 106 C 55 101, 58 99, 60 98 C 59 101, 59 104, 60 106 Z"/></g>
</svg>`;
const RING = `<svg class="mono__ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55" pathLength="1"/>
  <g class="mono__sprig" transform="translate(4 92) rotate(-58)"><path d="M0 0 C 10 -4, 22 -4, 34 0"/><ellipse cx="8" cy="-4" rx="5" ry="2.2" transform="rotate(-30 8 -4)"/><ellipse cx="16" cy="-6" rx="5" ry="2.2" transform="rotate(-25 16 -6)"/><ellipse cx="24" cy="-6" rx="5" ry="2.2" transform="rotate(-15 24 -6)"/><ellipse cx="10" cy="3" rx="5" ry="2.2" transform="rotate(25 10 3)"/><ellipse cx="19" cy="3" rx="5" ry="2.2" transform="rotate(20 19 3)"/></g></svg>`;
const SOUND = `<svg class="sound__on" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
  <svg class="sound__off" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

const ARROW_RIGHT = '<svg class="sign__arrow sign__arrow--right" viewBox="0 0 48 40" aria-hidden="true"><path d="M46 20 L26 38 V27 H2 V13 H26 V2 Z"/></svg>';

const KALASAM = `<svg class="wcard__kalasam" viewBox="0 0 64 60" aria-hidden="true">
  <g fill="#e9c46a" stroke="#8a5a14" stroke-width=".8" stroke-linejoin="round">
    <path d="M14 30 C 6 22, 10 14, 20 18 C 18 10, 26 6, 30 14 L 32 24 L 34 14 C 38 6, 46 10, 44 18 C 54 14, 58 22, 50 30 Z" fill="#7aa64a" stroke="#3d6a26"/>
    <ellipse cx="32" cy="20" rx="8" ry="9" fill="#c98a3a"/>
    <path d="M18 30 H46 L44 34 H20 Z"/>
    <path d="M20 34 C 8 40, 10 56, 24 58 H40 C 54 56, 56 40, 44 34 Z"/>
    <path d="M22 44 H42" fill="none"/>
  </g>
  <g fill="#a3263a"><circle cx="32" cy="47" r="2.4"/><circle cx="25" cy="47" r="1.4"/><circle cx="39" cy="47" r="1.4"/></g>
</svg>`;
const LOTUS = '<svg class="wcard__lotus" viewBox="0 0 40 20" aria-hidden="true"><g fill="#e9c46a"><path d="M20 2 C 24 7, 24 13, 20 18 C 16 13, 16 7, 20 2 Z"/><path d="M20 18 C 14 16, 10 12, 9 6 C 15 8, 18 12, 20 18 Z"/><path d="M20 18 C 26 16, 30 12, 31 6 C 25 8, 22 12, 20 18 Z"/><path d="M20 18 C 13 18, 6 16, 2 12 C 9 11, 15 13, 20 18 Z"/><path d="M20 18 C 27 18, 34 16, 38 12 C 31 11, 25 13, 20 18 Z"/></g></svg>';
const SUN = '<svg class="wcard__sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6"/><g stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></g></svg>';

// a gold kolam (rangoli) that turns slowly behind the cover's arch
const GATE_KOLAM = (() => {
  let g = '';
  for (let i = 0; i < 16; i++) g += `<path transform="rotate(${i * 22.5} 100 100)" d="M100 22 C 110 36, 110 50, 100 60 C 90 50, 90 36, 100 22 Z"/>`;
  for (let i = 0; i < 16; i++) g += `<path transform="rotate(${i * 22.5 + 11.25} 100 100)" d="M100 6 C 104 12, 104 18, 100 22 C 96 18, 96 12, 100 6 Z"/>`;
  let dots = '';
  for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2; dots += `<circle cx="${(100 + Math.cos(a) * 70).toFixed(1)}" cy="${(100 + Math.sin(a) * 70).toFixed(1)}" r="1.6"/>`; }
  return `<svg class="gate__kolam" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#e9c46a" stroke-width=".9">${g}<circle cx="100" cy="100" r="62"/><circle cx="100" cy="100" r="96" stroke-dasharray="2 4"/></g><g fill="#e9c46a">${dots}</g></svg>`;
})();
// gold paisley-and-dots flourish for the cover's corners (drawn for the top-left, mirrored for the others)
const CORNER = `<svg class="gate__corner" viewBox="0 0 80 80" aria-hidden="true"><g fill="none" stroke="#e9c46a" stroke-width="1.3" stroke-linecap="round">
  <path d="M6 54 C 6 26, 26 6, 54 6"/><path d="M14 58 C 14 34, 34 14, 58 14" stroke-width=".8" opacity=".7"/>
  <path d="M22 22 C 30 14, 42 16, 44 26 C 46 36, 34 42, 28 36 C 22 30, 30 24, 35 28"/>
  <path d="M10 70 C 12 64, 16 62, 20 63 M70 10 C 64 12, 62 16, 63 20"/></g>
  <g fill="#e9c46a"><circle cx="6" cy="62" r="1.8"/><circle cx="62" cy="6" r="1.8"/><circle cx="6" cy="70" r="1.3"/><circle cx="70" cy="6" r="1.3"/><path d="M33 31 l3 -5 l3 5 l-3 3z"/></g></svg>`;
// brass kuthuvilakku (oil lamp) with a flickering flame
const LAMP_SVG = `<svg class="gate__lamp" viewBox="0 0 80 200" aria-hidden="true">
  <defs><linearGradient id="brassL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a5418"/><stop offset=".35" stop-color="#f3d58a"/><stop offset=".55" stop-color="#d4a548"/><stop offset="1" stop-color="#6e4a12"/></linearGradient>
  <radialGradient id="glowL" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="rgba(255,210,120,.75)"/><stop offset="1" stop-color="rgba(255,190,90,0)"/></radialGradient>
  <radialGradient id="flameL" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd25a"/><stop offset=".75" stop-color="#ff8a1c"/><stop offset="1" stop-color="#e2540c" stop-opacity="0"/></radialGradient></defs>
  <circle class="gate__glow" cx="40" cy="44" r="38" fill="url(#glowL)"/>
  <g fill="url(#brassL)" stroke="#5a3a0c" stroke-width=".7">
    <path d="M10 196 C 10 186, 26 182, 40 182 C 54 182, 70 186, 70 196 Z"/>
    <path d="M30 182 C 32 176, 34 170, 36 164 H44 C 46 170, 48 176, 50 182 Z"/>
    <rect x="37" y="92" width="6" height="74" rx="2"/>
    <ellipse cx="40" cy="128" rx="9" ry="4"/><ellipse cx="40" cy="104" rx="7" ry="3.4"/>
    <path d="M16 74 C 18 88, 30 94, 40 94 C 50 94, 62 88, 64 74 Z"/>
    <ellipse cx="40" cy="74" rx="24" ry="5"/>
    <path d="M34 70 C 34 56, 46 56, 46 70 Z"/><circle cx="40" cy="52" r="4"/><path d="M38 48 L40 40 L42 48 Z"/>
  </g>
  <g class="gate__flame"><path d="M20 70 C 15 64, 17 56, 20 50 C 23 56, 25 64, 20 70 Z" fill="url(#flameL)"/></g>
  <g class="gate__flame gate__flame--b"><path d="M60 70 C 55 64, 57 56, 60 50 C 63 56, 65 64, 60 70 Z" fill="url(#flameL)"/></g>
</svg>`;

// ---------- page ----------
const hasRide = manifest.ride;
const headroom = manifest.headroom ? (manifest.rideSize[1] + manifest.headroom) / manifest.rideSize[1] : 1.255;
app.innerHTML = `
  <div class="world" aria-hidden="true">
    <div class="pano">
      <img class="pano__img" src="media/panorama.webp" alt="">
      ${pin('pin--trichy', groom.home, groom.homeTa, `${groom.name}’s hometown`)}
      ${pin('pin--chennai', bride.home, bride.homeTa, `${bride.name}’s hometown`)}
      ${HAS.reception ? `<div class="gantry">
        <div class="sign" role="group" aria-label="Save the date">
          <div class="sign__poles"><i></i><i></i></div>
          <div class="sign__truss"></div>
          <div class="sign__hangers"><i></i><i></i></div>
          <div class="sign__board">
            <p class="sign__title">Save the Date</p>
            <p class="sign__kicker">${event.title} <span>·</span> <span lang="ta">${event.titleTa}</span></p>
            <div class="sign__rule" aria-hidden="true"><i></i>♥<i></i></div>
            <p class="sign__date"><span>${DAYS[day.getDay()]}</span><b>${day.getDate()} ${MONTHS_LONG[day.getMonth()]} ${day.getFullYear()}</b></p>
            <a class="sign__tab no-tap" href="${event.map}" target="_blank" rel="noopener" aria-label="Directions to ${event.venue}">${ARROW_RIGHT}<b>${event.venue}</b><span>${event.area}</span></a>
            <div class="vms">
              <div class="count" role="timer" aria-label="Countdown">
                <div><b data-k="d">0</b><span>days</span></div>
                <div><b data-k="h">0</b><span>hrs</span></div>
                <div><b data-k="m">0</b><span>min</span></div>
                <div><b data-k="s">0</b><span>sec</span></div>
              </div>
              <p class="count__done" hidden></p>
            </div>
          </div>
        </div>
      </div>` : ''}
    </div>
    <div class="mid"></div>
    <div class="road"><div class="road__dash"></div><div class="road__edge"></div></div>
    <canvas class="fx"></canvas>
    <div class="bike">
      <div class="bike__shadow"></div>
      <img class="bike__still" src="media/${hasRide ? 'ride-poster' : 'ride-still'}.webp" alt="">
      <canvas class="bike__ride"></canvas>
      ${manifest.parked ? `<img class="bike__parked" src="media/parked.webp" alt="" style="height:${(headroom * 100).toFixed(2)}%">` : ''}
      <video class="bike__video" src="media/ride.mp4" muted playsinline loop preload="auto"></video>
    </div>
    <div class="paper"></div>
  </div>

  <section class="copy c1" aria-label="Wedding invitation">
    <p class="c1__dear"></p>
    <p class="c1__ta" lang="ta">திருமண அழைப்பிதழ்</p>
    <div class="mono">${RING}<span class="mono__text">${bride.name[0]}<i>♥</i>${groom.name[0]}</span></div>
    <p class="c1__line">Two hearts · one journey</p>
    <p class="c1__sub">from ${groom.home} to ${bride.home}</p>
  </section>

  <section class="copy c2" aria-label="${bride.name} and ${groom.name} are tying the knot">
    <h1 class="names"><span class="names__a">${bride.name}</span><span class="names__and">and</span><span class="names__b">${groom.name}</span></h1>
    <p class="names__ta" lang="ta">${bride.ta} <span>♥</span> ${groom.ta}</p>
    <p class="names__knot">are tying the knot</p>
  </section>


  ${HAS.wedding ? `<section class="copy c4" aria-label="${wedding.title}: ${DAYS[wday.getDay()]} ${wday.getDate()} ${MONTHS_LONG[wday.getMonth()]} ${wday.getFullYear()}, ${wedding.time}, ${wedding.venue}">
    <div class="wcard">
      <div class="wcard__strings" aria-hidden="true"><i></i><i></i></div>
      <div class="wcard__swing">
        <div class="wcard__card">
          ${KALASAM}
          <p class="wcard__ta" lang="ta">${wedding.titleTa}</p>
          <p class="wcard__title">${wedding.title}</p>
          <div class="wcard__rule" aria-hidden="true"><i></i>${LOTUS}<i></i></div>
          <p class="wcard__date"><span>${DAYS[wday.getDay()]}</span><b>${wday.getDate()} ${MONTHS_LONG[wday.getMonth()]} ${wday.getFullYear()}</b></p>
          <p class="wcard__time">${SUN}<span>Muhurtham</span> · ${wedding.time}</p>
          <p class="wcard__venue"><b>${wedding.venue}</b><span>${wedding.area}</span></p>
        </div>
      </div>
    </div>
  </section>` : ''}

  <svg class="garland" aria-hidden="true"></svg>
  ${MILESTONE_DEFS}
  <div class="bars" aria-hidden="true">${'<span class="bar"><i></i></span>'.repeat(CH.length)}</div>
  <button type="button" class="sound no-tap" aria-label="Mute music">${SOUND}</button>
  ${HAS.reception && LAST !== 'reception' ? `<div class="end end--reception">
    <a class="pill no-tap" href="${event.map}" target="_blank" rel="noopener" aria-label="Directions to ${event.venue}">${pinSvg}<span>Directions</span></a>
  </div>` : ''}
  <div class="end end--final">
    <a class="pill no-tap" href="${FINAL.map}" target="_blank" rel="noopener" aria-label="Directions to ${FINAL.venue}">${pinSvg}<span>Directions</span></a>
    <button type="button" class="pill pill--ghost replay no-tap" aria-label="Watch again"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M3 3.5v5h5z" fill="currentColor"/></svg><span>Replay</span></button>
  </div>
  <p class="hint" aria-hidden="true">tap ›  next  ·  hold to pause</p>

  <section class="gate">
    <div class="gate__frame" aria-hidden="true"></div>
    ${[1, 2, 3, 4].map((n) => CORNER.replace('class="gate__corner"', `class="gate__corner gate__corner--${n}"`)).join('')}
    <div class="gate__inner">
      ${KALASAM}
      <p class="gate__ta" lang="ta">திருமண அழைப்பிதழ்</p>
      <p class="gate__lead">together with their families</p>
      <div class="gate__medal">
        ${GATE_KOLAM}
        <p class="gate__names"><span>${bride.name}</span><i>&amp;</i><span>${groom.name}</span></p>
      </div>
      <p class="gate__sub">are getting married</p>
      <div class="gate__rule" aria-hidden="true"><i></i>${LOTUS}<i></i></div>
      <div class="gate__dates gate__dates--${EVENTS.length}">
        ${HAS.reception ? `<p><span>${event.title}</span><b>${DAYS[day.getDay()].slice(0, 3)}, ${day.getDate()} ${MONTHS[day.getMonth()]}</b></p>` : ''}
        ${HAS.wedding ? `<p><span>${wedding.title}</span><b>${DAYS[wday.getDay()].slice(0, 3)}, ${wday.getDate()} ${MONTHS[wday.getMonth()]}</b></p>` : ''}
      </div>
      <p class="gate__city">${wday.getFullYear()} · ${bride.home}</p>
      <form class="gate__form" novalidate>
        <label class="gate__field">
          <span class="gate__label">Your name</span>
          <input name="guest" autocomplete="name" maxlength="80" enterkeyhint="go" placeholder="Type your name" required>
        </label>
        <input class="gate__hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="gate__error" role="alert"></p>
        <button type="submit" class="gate__open"><span>Tap to open</span></button>
      </form>
      <p class="gate__hint">♫ best with sound on</p>
    </div>
    ${LAMP_SVG.replace('class="gate__lamp"', 'class="gate__lamp gate__lamp--l"')}
    ${LAMP_SVG.replace('class="gate__lamp"', 'class="gate__lamp gate__lamp--r"')}
  </section>`;

const $ = (s) => app.querySelector(s);
const $$ = (s) => [...app.querySelectorAll(s)];
const el = {
  pano: $('.pano'), gantry: $('.gantry'), pinTrichy: $('.pin--trichy'), pinChennai: $('.pin--chennai'),
  mid: $('.mid'), dash: $('.road__dash'), kerb: $('.road__edge'), fx: $('.fx'), bike: $('.bike'), video: $('.bike__video'),
  still: $('.bike__still'), ride: $('.bike__ride'), parked: $('.bike__parked'), bars: $$('.bar i'),
  sound: $('.sound'), gate: $('.gate'), end: $('.end'), hint: $('.hint'), garland: $('.garland'),
  count: Object.fromEntries($$('.count b').map((b) => [b.dataset.k, b])),
};

// ---------- layout (sizes depend on the screen) ----------
let W = 0, H = 0;
const roadside = [];
function layout() {
  W = app.clientWidth;
  H = app.clientHeight;
  panoH = H * 0.685;
  panoW = panoH * PANO.size[0] / PANO.size[1];
  el.pano.style.width = `${panoW}px`;
  const lo = W / 2, hi = panoW - W / 2;          // never show past the painting's ends
  const at = PANO.points.map((f) => clamp(f * panoW, lo, hi));
  const start = clamp(at[0] - W * 0.12, lo, hi);
  cams = [[travel(0), start], ...STOPS.map((k, i) => [travel(FOCUS[i]), at[LANDMARK[k]]])];
  if (cams[1][0] - cams[0][0] < 1e-6) cams.shift();
  if (HAS.reception) el.gantry.style.left = `${camera(FOCUS[STOPS.indexOf('reception')])}px`;
  el.pinTrichy.style.left = `${(PANO.points[0] + 0.03) * panoW}px`;
  el.pinChennai.style.left = `${(PANO.points[1] - 0.1) * panoW}px`;
  buildRoadside();
  buildGarland();
  el.fx.width = W * Math.min(devicePixelRatio || 1, 2);
  el.fx.height = H * Math.min(devicePixelRatio || 1, 2);
}

// Roadside things on the mid layer: milestones counting down to Chennai, then Mylapore, with
// palms, lamp posts and bushes in between (same every time, so going back looks the same).
function buildRoadside() {
  const P = PARALLAX.mid;
  const at = (t, x = 0.8) => (travel(t) * P + x);
  const stones = [
    [0.7, 'சென்னை', 'CHENNAI', '330'],
    [C1 - 0.45, 'சென்னை', 'CHENNAI', '160'],
    [C1 + 2.7, 'மயிலாப்பூர்', 'MYLAPORE', '4'],
    HAS.reception && [AT.reception + 0.2, 'மயிலாப்பூர்', 'MYLAPORE', '1'],
    HAS.wedding && [AT.wedding + 0.15, 'பெசன்ட் நகர்', 'BESANT NAGAR', '2'],
  ].filter(Boolean).map(([t, ta, en, km]) => ({ x: at(t), html: milestone(ta, en, km), kind: 'stone' }));
  const items = [...stones];
  const last = travel(END) * P;
  // a street lamp now and then, but never in front of a landmark while it's in focus
  for (let x = 0.35; x < last + 1.4; x += 0.95) {
    if (stones.some((st) => Math.abs(st.x - x) < 0.2)) continue;
    if (FOCUS.some((f) => x > travel(f) * P + 0.1 && x < travel(f) * P + 0.9)) continue;
    items.push({ x, kind: 'lamp', html: LAMP });
  }
  el.mid.innerHTML = items.map((it) => `<div class="rs rs--${it.kind}" style="left:${(it.x * W).toFixed(1)}px;${it.s ? `--s:${it.s.toFixed(2)}` : ''}">${it.html}</div>`).join('');
  roadside.length = 0;
}

// The thoranam: mango leaves folded over a twisted jute cord, ruffled marigolds between them, and
// jasmine strands with brass bells at the sides. Drawn once per screen size; each piece sways.
function buildGarland() {
  const g = el.garland, gw = W, gh = H * 0.2;
  g.setAttribute('viewBox', `0 0 ${gw} ${gh}`);
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const f = (n) => n.toFixed(2);
  const cordY = (x) => 4 + 4.5 * Math.sin((x / gw) * Math.PI * 4) ** 2;
  let out = `<defs>
    <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc8e"/><stop offset=".45" stop-color="#c9963c"/><stop offset="1" stop-color="#7a5418"/></linearGradient>
    <radialGradient id="mgO" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#ffc23a"/><stop offset=".6" stop-color="#f59a12"/><stop offset="1" stop-color="#d06a00"/></radialGradient>
    <radialGradient id="mgY" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#ffe680"/><stop offset=".6" stop-color="#ffc81e"/><stop offset="1" stop-color="#e09b00"/></radialGradient>
    <linearGradient id="bud" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3ecd9"/><stop offset=".45" stop-color="#fffdf6"/><stop offset="1" stop-color="#e4dbc4"/></linearGradient>
  </defs>`;

  // jasmine strands with bells (they step aside later for the gantry)
  const bud = Math.max(2.1, H * 0.005);
  [[0.035, 0.15, 1], [0.09, 0.1, 0], [0.91, 0.1, 0], [0.965, 0.15, 1]].forEach(([fx, fl, bell], si) => {
    const x = fx * gw, y0 = cordY(x), len = fl * H;
    out += `<g class="sway strand" style="--d:${(4 + si * 0.6).toFixed(1)}s">`;
    out += `<line x1="${f(x)}" y1="${f(y0)}" x2="${f(x)}" y2="${f(y0 + len)}" stroke="#a8946c" stroke-width=".7"/>`;
    let i = 0;
    for (let y = y0 + bud * 2.2; y < y0 + len; y += bud * 2.3, i++) {
      if ((i + si) % 7 === 3) { // a little kanakambaram cluster
        out += `<circle cx="${f(x - bud)}" cy="${f(y)}" r="${f(bud * 1.05)}" fill="#f2862a"/><circle cx="${f(x + bud)}" cy="${f(y)}" r="${f(bud * 1.05)}" fill="#ee7a1e"/><circle cx="${f(x)}" cy="${f(y + bud * 0.4)}" r="${f(bud * 0.9)}" fill="#f79a3c"/>`;
        continue;
      }
      const tilt = (i % 2 ? 1 : -1) * 18;
      out += `<g transform="translate(${f(x)} ${f(y)}) rotate(${tilt})"><path d="M0 ${f(-bud * 1.5)} C ${f(bud * 0.9)} ${f(-bud * 0.6)}, ${f(bud * 0.8)} ${f(bud * 0.9)}, 0 ${f(bud * 1.3)} C ${f(-bud * 0.8)} ${f(bud * 0.9)}, ${f(-bud * 0.9)} ${f(-bud * 0.6)}, 0 ${f(-bud * 1.5)} Z" fill="url(#bud)" stroke="#d8ccae" stroke-width=".5"/><path d="M${f(-bud * 0.35)} ${f(-bud * 1.15)} L0 ${f(-bud * 1.7)} L${f(bud * 0.35)} ${f(-bud * 1.15)} Z" fill="#9db35a"/></g>`;
    }
    const ye = y0 + len, b = bud * 4.2;
    out += bell
      ? `<path d="M ${f(x)} ${f(ye)} q ${f(b * 0.55)} ${f(b * 0.1)} ${f(b * 0.6)} ${f(b * 0.85)} l ${f(b * 0.18)} ${f(b * 0.3)} h ${f(-b * 1.56)} l ${f(b * 0.18)} ${f(-b * 0.3)} q ${f(b * 0.05)} ${f(-b * 0.75)} ${f(b * 0.6)} ${f(-b * 0.85)} z" fill="url(#brass)" stroke="#6a4810" stroke-width=".6"/>
         <ellipse cx="${f(x - b * 0.22)}" cy="${f(ye + b * 0.55)}" rx="${f(b * 0.1)}" ry="${f(b * 0.28)}" fill="rgba(255,248,215,.7)"/>
         <circle cx="${f(x)}" cy="${f(ye + b * 1.32)}" r="${f(b * 0.17)}" fill="#6a4810"/>`
      : `<circle cx="${f(x)}" cy="${f(ye + bud)}" r="${f(bud * 1.6)}" fill="url(#mgO)"/>`;
    out += '</g>';
  });

  // twisted jute cord
  let d = `M -6 ${f(cordY(-6))}`;
  for (let x = 0; x <= gw + 6; x += 3) d += ` L ${x} ${f(cordY(x))}`;
  out += `<path d="${d}" fill="none" stroke="#6e5130" stroke-width="2.6" stroke-linecap="round"/>
          <path d="${d}" fill="none" stroke="#c9a46a" stroke-width="1.6" stroke-dasharray="2.2 2.2"/>`;

  // mango leaves
  const n = Math.max(14, Math.round(gw / 24));
  const L0 = Math.min(H * 0.062, gw * 0.12);
  const leaves = [];
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * (gw / n) + (rnd() - 0.5) * 4, y = cordY(x) - 0.5;
    const L = L0 * (0.88 + rnd() * 0.24), w = L * (0.27 + rnd() * 0.05);
    const c = (rnd() - 0.5) * w * 0.9;               // the leaf's curve
    const age = rnd();                               // young leaves are lighter and yellower
    const dark = age < 0.3 ? '#6f8f2e' : age < 0.7 ? '#3f6b26' : '#2f5a22';
    const light = age < 0.3 ? '#a9c457' : age < 0.7 ? '#6f9a3a' : '#588a33';
    const rot = (rnd() - 0.5) * 16;
    const left = `M0 0 C ${f(-w * 0.62)} ${f(L * 0.14)}, ${f(-w * 0.66 + c * 0.4)} ${f(L * 0.55)}, ${f(-w * 0.14 + c * 0.8)} ${f(L * 0.86)} Q ${f(c * 0.7)} ${f(L * 0.97)}, ${f(c)} ${f(L)}`;
    const right = `M0 0 C ${f(w * 0.62)} ${f(L * 0.14)}, ${f(w * 0.66 + c * 0.4)} ${f(L * 0.55)}, ${f(w * 0.14 + c * 0.8)} ${f(L * 0.86)} Q ${f(c * 0.9)} ${f(L * 0.97)}, ${f(c)} ${f(L)}`;
    const rib = `Q ${f(c * 0.35)} ${f(L * 0.5)}, 0 0`;
    let veins = '';
    for (let k = 1; k <= 5; k++) {
      const vy = L * (0.12 + 0.14 * k), mx = c * (vy / L) * 0.7, spread = w * 0.42 * (1 - k / 7);
      veins += `M${f(mx)} ${f(vy)} Q ${f(mx - spread * 0.5)} ${f(vy + L * 0.02)}, ${f(mx - spread)} ${f(vy + L * 0.07)} M${f(mx)} ${f(vy)} Q ${f(mx + spread * 0.5)} ${f(vy + L * 0.02)}, ${f(mx + spread)} ${f(vy + L * 0.07)} `;
    }
    leaves.push({ x, y, rot, i, svg: `
      <path d="${left} L ${f(c + 1.5)} ${f(L + 2)} L 1.5 2 Z" fill="rgba(30,40,10,.16)" transform="translate(1.4 2.2)"/>
      <path d="${left} ${rib}" fill="${dark}"/>
      <path d="${right} ${rib}" fill="${light}"/>
      <path d="M0 0 ${rib.replace('Q', 'Q').replace(', 0 0', `, ${f(c)} ${f(L)}`)}" fill="none" stroke="#d3dd96" stroke-width=".8" opacity=".85"/>
      <path d="${veins}" fill="none" stroke="#e2ebb2" stroke-width=".45" opacity=".35"/>
      <path d="M${f(w * 0.18)} ${f(L * 0.16)} Q ${f(w * 0.34)} ${f(L * 0.42)}, ${f(w * 0.12 + c * 0.6)} ${f(L * 0.72)}" fill="none" stroke="rgba(255,255,240,.35)" stroke-width="${f(w * 0.12)}" stroke-linecap="round"/>
      <path d="${left} M0 0 ${right.slice(4)}" fill="none" stroke="#24401a" stroke-width=".55" opacity=".6"/>
      <path d="M${f(-w * 0.2)} 1.2 Q 0 ${f(-L * 0.1)}, ${f(w * 0.2)} 1.2 Z" fill="${dark}" stroke="#24401a" stroke-width=".4"/>` });
  }
  leaves.forEach((lf) => {
    out += `<g class="sway" style="--d:${(3 + (lf.i % 5) * 0.45).toFixed(2)}s"><g transform="translate(${f(lf.x)} ${f(lf.y)}) rotate(${f(lf.rot)})">${lf.svg}</g></g>`;
  });

  // marigolds on the cord between pairs of leaves
  const marigold = (cx, cy, r, grad, petal) => {
    let m = `<circle cx="${f(cx + 0.8)}" cy="${f(cy + 1.4)}" r="${f(r)}" fill="rgba(60,30,0,.18)"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#${grad})"/>`;
    for (const [ring, count, size] of [[0.78, 13, 0.34], [0.48, 9, 0.3]]) {
      for (let k = 0; k < count; k++) {
        const a = (k / count) * Math.PI * 2 + ring * 3;
        m += `<circle cx="${f(cx + Math.cos(a) * r * ring)}" cy="${f(cy + Math.sin(a) * r * ring)}" r="${f(r * size)}" fill="${petal}" stroke="rgba(160,70,0,.35)" stroke-width=".35"/>`;
      }
    }
    return m + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.24)}" fill="#c25e00"/>`;
  };
  for (let i = 0; i < n - 1; i += 2) {
    const mx = (i + 1) * (gw / n), my = cordY(mx) + L0 * 0.12, r = L0 * 0.2;
    out += i % 4 === 0 ? marigold(mx, my, r, 'mgO', '#f7a21c') : marigold(mx, my, r, 'mgY', '#ffcf2e');
  }
  g.innerHTML = out;
}

// ---------- words & reveals (GSAP timeline, scrubbed by t) ----------
const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out', duration: 0.8 } });
const show = (sel, at, from = { autoAlpha: 0, y: 14 }, opts = {}) => tl.fromTo(sel, from, { autoAlpha: 1, y: 0, x: 0, scale: 1, ...opts }, at);
const hide = (sel, at) => tl.to(sel, { autoAlpha: 0, y: -18, duration: 0.45, ease: 'power2.in' }, at);
// chapter 1 · Trichy
show('.c1__dear', 0.15);
show('.c1__ta', 0.25);
show('.mono', 0.45, { autoAlpha: 0, scale: 0.7 }, { ease: 'back.out(1.8)', duration: 0.9 });
tl.fromTo('.mono__ring circle', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, 0.4);
show('.c1__line', 1.0);
show('.c1__sub', 1.25);
show('.pin--trichy', 1.15, { autoAlpha: 0, y: -18, scale: 0.6 }, { ease: 'back.out(2.4)', duration: 0.7 });
hide('.c1', C1 - 0.5);
// chapter 2 · Chennai
tl.set('.names', { autoAlpha: 1 }, C1 + 0.1);
tl.fromTo('.names__a', { clipPath: 'inset(-30% 100% -30% 0%)', autoAlpha: 1 }, { clipPath: 'inset(-30% 0% -30% 0%)', duration: 0.9, ease: 'power1.inOut' }, C1 + 0.15);
show('.names__and', C1 + 0.75, { autoAlpha: 0, scale: 0.6 }, { ease: 'back.out(2)', duration: 0.5 });
tl.fromTo('.names__b', { clipPath: 'inset(-30% 100% -30% 0%)', autoAlpha: 1 }, { clipPath: 'inset(-30% 0% -30% 0%)', duration: 0.9, ease: 'power1.inOut' }, C1 + 0.95);
show('.names__ta', C1 + 1.7);
show('.names__knot', C1 + 2.0, { autoAlpha: 0, y: 10, letterSpacing: '0.5em' }, { letterSpacing: '0.24em', duration: 1 });
show('.pin--chennai', C1 + 1.4, { autoAlpha: 0, y: -18, scale: 0.6 }, { ease: 'back.out(2.4)', duration: 0.7 });
hide('.c2', STARTS[2] - 0.5);
// the jasmine strands step aside for the gantry / the wedding card (the leaf thoranam stays)
tl.fromTo('.garland', { '--strands': 1 }, { '--strands': 0, duration: 0.6, ease: 'sine.inOut' }, STARTS[2] - 0.6);
// The Savera · reception: posts rise, the beam settles on them, then the board swings down from it
if (HAS.reception) {
  const at = AT.reception;
  show('.sign__poles', at - 0.7, { autoAlpha: 0, scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.55, ease: 'power3.out' });
  show('.sign__truss', at - 0.25, { autoAlpha: 0, y: -24 }, { duration: 0.45, ease: 'power3.out' });
  show('.sign__hangers', at + 0.1, { autoAlpha: 0, scaleY: 0, transformOrigin: '50% 0%' }, { scaleY: 1, duration: 0.25 });
  show('.sign__board', at + 0.15, { autoAlpha: 0, rotateX: 88, transformOrigin: '50% 0%' }, { rotateX: 0, duration: 1.4, ease: 'elastic.out(1, 0.45)' });
  show('.sign__title', at + 0.55, { autoAlpha: 0, y: 10, scale: 0.94 });
  show('.sign__kicker', at + 0.8);
  show('.sign__rule', at + 0.95, { autoAlpha: 0, scaleX: 0.3 }, { scaleX: 1 });
  show('.sign__date', at + 1.1);
  show('.sign__tab', at + 1.3, { autoAlpha: 0, x: -16 });
  show('.vms', at + 1.5, { autoAlpha: 0 }, { duration: 0.3, ease: 'steps(3)' });
  if (NEXT.reception) {   // more to come: a Directions button for now, then the gantry lifts away
    show('.end--reception', at + 1.7, { autoAlpha: 0, y: 16 }, { duration: 0.7 });
    tl.to('.end--reception', { autoAlpha: 0, y: 16, duration: 0.4, ease: 'power2.in' }, NEXT.reception - 0.5);
    tl.to('.gantry', { autoAlpha: 0, y: -40, duration: 0.7, ease: 'power2.in' }, NEXT.reception - 0.45);
  }
}
// Ashtalakshmi Temple · wedding: the card drops in on its jasmine strings
if (HAS.wedding) {
  const at = AT.wedding;
  show('.wcard', at + 0.05, { autoAlpha: 0, yPercent: -115 }, { yPercent: 0, duration: 1.3, ease: 'bounce.out' });
  tl.fromTo('.wcard__swing', { rotate: -5 }, { rotate: 0, duration: 2.2, ease: 'elastic.out(1, 0.3)' }, at + 0.9);
  show('.wcard .wcard__kalasam', at + 0.9, { autoAlpha: 0, scale: 0.4 }, { ease: 'back.out(2.2)', duration: 0.6 });
  show('.wcard__ta', at + 1.05);
  show('.wcard__title', at + 1.2, { autoAlpha: 0, y: 10, scale: 0.94 });
  show('.wcard__rule', at + 1.5, { autoAlpha: 0, scaleX: 0.3 }, { scaleX: 1 });
  show('.wcard__date', at + 1.65);
  show('.wcard__time', at + 1.85);
  show('.wcard__venue', at + 2.05);
}
show('.end--final', END - 0.9, { autoAlpha: 0, y: 16 }, { duration: 0.7 });
tl.set({}, {}, END);

// ---------- countdown ----------
const pad = (n, k) => (k === 'd' ? String(n) : String(n).padStart(2, '0'));
function remaining() {
  const ms = Math.max(0, target - Date.now());
  const s = Math.floor(ms / 1000);
  return { ms, d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
const ROLL = HAS.reception ? [AT.reception + 1.5, AT.reception + 3.1] : [0, 0];
function renderCount(t) {
  if (!HAS.reception) return;
  const r = remaining();
  if (r.ms <= 0) {
    $('.count').hidden = true;
    const done = $('.count__done');
    done.hidden = false;
    done.textContent = Date.now() - target < 864e5 ? 'Today’s the day!' : 'Thank you for celebrating with us';
    return;
  }
  const k = t >= ROLL[1] ? 1 : 1 - (1 - smooth(ROLL[0], ROLL[1], t)) ** 3;
  for (const key of ['d', 'h', 'm', 's']) {
    const v = pad(Math.round(r[key] * k), key);
    if (el.count[key].textContent !== v) el.count[key].textContent = v;
  }
}

// ---------- the bike ----------
let alpha = null;
if (hasRide) {
  alpha = createAlphaVideo(el.video, el.ride, () => el.bike.classList.add('is-riding'));
}
if (!alpha) el.bike.classList.add('no-video');

let rate = 1;
function driveBike(t, speed, held) {
  // rides in from the left at the start, parks at the end
  const enter = 1 - (1 - smooth(0, 1.15, t)) ** 2;
  el.bike.style.setProperty('--enter', (1 - enter).toFixed(4));
  const park = smooth(END - 0.55, END - 0.15, t);
  el.bike.style.setProperty('--park', park.toFixed(4));
  if (!alpha) return;
  const moving = t < STOP_AT - 0.02 && !held && started && !document.hidden;
  if (moving && el.video.paused) el.video.play().catch(() => {});
  if (!moving && !el.video.paused) el.video.pause();
  const want = clamp(0.92 + 0.06 * (speed / V0), 0.75, 1.7);
  if (Math.abs(want - rate) > 0.06) { rate = want; el.video.playbackRate = rate; }
}

// ---------- particles: jasmine petals from her hair + wind streaks ----------
const fx = el.fx.getContext('2d');
const petals = [];
const streaks = [];
const flowers = [];
let showerFrom = 0;   // when the flower shower over the wedding started (0 = not showering)
const FLOWER_COLOURS = ['#f39c1e', '#f39c1e', '#f6b13a', '#e8771a', '#fffaf0', '#fffaf0', '#fff3dc', '#d81b60', '#c2185b'];
function particles(dt, speed, held) {
  const dpr = el.fx.width / W;
  fx.setTransform(dpr, 0, 0, dpr, 0, 0);
  fx.clearRect(0, 0, W, H);
  if (reduceMotion) return;
  const road = speed * PARALLAX.road * W; // px/s the road moves
  if (!held && started) {
    const b = el.bike.getBoundingClientRect(), a = app.getBoundingClientRect();
    const hx = b.left - a.left + b.width * 0.33, hy = b.top - a.top + b.height * 0.2;
    if (speed > 0.02 && Math.random() < dt * (2.2 + speed * 10)) {
      petals.push({ x: hx, y: hy + Math.random() * b.height * 0.12, vx: -40 - Math.random() * 50, vy: -8 + Math.random() * 24, r: 2.2 + Math.random() * 2.2, a: Math.random() * 6, va: (Math.random() - 0.5) * 7, life: 0, orange: Math.random() < 0.18 });
    }
    // pushpa varsham: marigold, jasmine and rose petals showering down on the wedding page
    if (showerFrom) {
      const since = (performance.now() - showerFrom) / 1000;
      if (Math.random() < dt * (since < 2.6 ? 22 : 4)) {
        flowers.push({ x: Math.random() * W, y: -14, vx: (Math.random() - 0.5) * 30, vy: 55 + Math.random() * 55, r: 2.8 + Math.random() * 3.2, a: Math.random() * 6, va: (Math.random() - 0.5) * 5, ph: Math.random() * 6, life: 0, c: FLOWER_COLOURS[Math.floor(Math.random() * FLOWER_COLOURS.length)] });
      }
    }
    const gust = clamp((speed - V0 * 1.6) / (V0 * 6));
    if (gust > 0 && Math.random() < dt * 28 * gust) {
      streaks.push({ x: W + 20, y: H * (0.36 + Math.random() * 0.58), len: W * (0.12 + Math.random() * 0.3), life: 0, alpha: 0.25 + Math.random() * 0.35 });
    }
  }
  for (let i = petals.length - 1; i >= 0; i--) {
    const p = petals[i];
    if (!held) { p.life += dt; p.x += (p.vx - road * 0.35) * dt; p.y += (p.vy + 18 * p.life) * dt; p.a += p.va * dt; }
    if (p.life > 3 || p.x < -20) { petals.splice(i, 1); continue; }
    fx.save();
    fx.globalAlpha = Math.min(1, 3 - p.life);
    fx.translate(p.x, p.y);
    fx.rotate(p.a);
    fx.fillStyle = p.orange ? '#f4962e' : '#fffdf5';
    fx.strokeStyle = 'rgba(150,120,80,.35)';
    fx.lineWidth = 0.6;
    fx.beginPath();
    fx.ellipse(0, 0, p.r * 1.35, p.r * 0.8, 0, 0, Math.PI * 2);
    fx.fill();
    fx.stroke();
    fx.restore();
  }
  for (let i = flowers.length - 1; i >= 0; i--) {
    const f = flowers[i];
    if (!held) { f.life += dt; f.x += (f.vx + Math.sin(f.life * 2.2 + f.ph) * 22) * dt; f.y += f.vy * dt; f.a += f.va * dt; }
    if (f.y > H * 0.98 || f.life > 12) { flowers.splice(i, 1); continue; }
    fx.save();
    fx.globalAlpha = Math.min(1, (H * 0.98 - f.y) / 40);
    fx.translate(f.x, f.y);
    fx.rotate(f.a);
    fx.fillStyle = f.c;
    fx.strokeStyle = 'rgba(120,60,20,.25)';
    fx.lineWidth = 0.6;
    fx.beginPath();
    fx.moveTo(0, -f.r * 1.3);
    fx.bezierCurveTo(f.r, -f.r * 0.6, f.r, f.r * 0.7, 0, f.r * 1.1);
    fx.bezierCurveTo(-f.r, f.r * 0.7, -f.r, -f.r * 0.6, 0, -f.r * 1.3);
    fx.fill();
    fx.stroke();
    fx.restore();
  }
  for (let i = streaks.length - 1; i >= 0; i--) {
    const s = streaks[i];
    if (!held) { s.life += dt; s.x -= (road * 1.4 + 600) * dt; }
    if (s.x + s.len < -20) { streaks.splice(i, 1); continue; }
    const g = fx.createLinearGradient(s.x, 0, s.x + s.len, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, `rgba(255,255,255,${s.alpha})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    fx.strokeStyle = g;
    fx.lineWidth = 1.6;
    fx.beginPath();
    fx.moveTo(s.x, s.y);
    fx.lineTo(s.x + s.len, s.y);
    fx.stroke();
  }
}

// ---------- render one moment ----------
let lastT = -1;
function render(t, dt = 0) {
  const X = travel(t) * W;
  const speed = speedAt(t);
  el.pano.style.transform = `translate3d(${(W / 2 - camera(t)).toFixed(1)}px,0,0)`;
  el.mid.style.transform = `translate3d(${(-X * PARALLAX.mid).toFixed(1)}px,0,0)`;
  el.dash.style.backgroundPositionX = `${(-X * PARALLAX.road).toFixed(1)}px`;
  el.kerb.style.backgroundPositionX = `${(-X * PARALLAX.road * 1.15).toFixed(1)}px`;
  tl.time(t);
  renderCount(t);
  const chapter = t >= END ? CH.length : STARTS.findLastIndex((s) => t >= s);
  el.bars.forEach((b, i) => {
    const fill = i < chapter ? 1 : i === chapter ? clamp((t - STARTS[i]) / CH[i]) : 0;
    b.style.transform = `scaleX(${fill.toFixed(4)})`;
  });
  el.hint.classList.toggle('on', started && t > 1.2 && t < C1 - 0.6 && !hintSeen);
  driveBike(t, speed, held);
  particles(dt, speed, held);
  if (lastT < END - 0.5 && t >= END - 0.5 && dt > 0) showerFrom = performance.now();
  if (t < END - 0.6) showerFrom = 0;
  lastT = t;
}

// ---------- playback ----------
const state = { t: 0 };
let started = false, held = false, seeking = null, hintSeen = false;
let prev = 0;
function frame(now) {
  const dt = prev ? Math.min((now - prev) / 1000, 0.1) : 0;
  prev = now;
  if (started && !held && !seeking && !document.hidden && state.t < END) state.t = Math.min(END, state.t + dt);
  render(state.t, held || document.hidden ? 0 : dt);
  requestAnimationFrame(frame);
}

let seekTo = null;
function seek(to) {
  to = clamp(to, 0, END);
  seeking?.kill();
  if (reduceMotion) { state.t = to; seeking = null; return; }
  seekTo = to;
  seeking = gsap.to(state, { t: to, duration: Math.min(0.9, 0.35 + Math.abs(to - state.t) * 0.08), ease: 'power2.inOut', onComplete: () => { seeking = null; seekTo = null; } });
}
const chapterOf = (t) => (t >= END ? CH.length - 1 : STARTS.findLastIndex((s) => t >= s));
// while a skip is still animating, the next tap counts from where that skip is going
const now = () => (seeking ? seekTo : state.t);
function next() {
  hintSeen = true;
  const c = chapterOf(now());
  seek(c + 1 < CH.length ? STARTS[c + 1] : END);
}
function back() {
  hintSeen = true;
  const t = now(), c = chapterOf(t);
  seek(t - STARTS[c] > 1 || c === 0 ? STARTS[c] : STARTS[c - 1]);
}

// Tap right for next, tap left to go back, press and hold to pause (like stories)
let holdTimer = 0, pressed = false;
app.addEventListener('pointerdown', (ev) => {
  if (!started || ev.target.closest('.no-tap, .gate')) return;
  pressed = true;
  holdTimer = setTimeout(() => { held = true; app.classList.add('is-held'); }, 220);
});
app.addEventListener('pointerup', (ev) => {
  if (!pressed) return;
  pressed = false;
  clearTimeout(holdTimer);
  if (held) { held = false; app.classList.remove('is-held'); return; }
  const r = app.getBoundingClientRect();
  if (ev.clientX - r.left < r.width * 0.3) back(); else next();
});
app.addEventListener('pointercancel', () => { pressed = false; clearTimeout(holdTimer); held = false; app.classList.remove('is-held'); });
app.addEventListener('contextmenu', (ev) => { if (started) ev.preventDefault(); });
addEventListener('keydown', (ev) => {
  if (!started) return;
  if (ev.key === 'ArrowRight') next();
  else if (ev.key === 'ArrowLeft') back();
  else if (ev.key === ' ') { ev.preventDefault(); held = !held; app.classList.toggle('is-held', held); }
});

// ---------- opening ----------
function loadName() { try { return localStorage.getItem('guest-name') || ''; } catch { return ''; } }
function saveName(n) { try { localStorage.setItem('guest-name', n); } catch {} }
const form = el.gate.querySelector('.gate__form');
const nameInput = form.elements.guest;
nameInput.value = loadName();
nameInput.addEventListener('input', () => form.classList.remove('is-invalid'));

function open() {
  if (started) return;
  const name = cleanName(nameInput.value);
  if (!validName(name)) {
    form.classList.remove('is-invalid');
    void form.offsetWidth;                       // replay the shake
    form.classList.add('is-invalid');
    form.querySelector('.gate__error').textContent = 'Please enter your name to open the invite';
    nameInput.focus();
    return;
  }
  saveName(name);
  nameInput.blur();
  logGuest({ name, invite: inviteName, website: form.elements.website.value }, config.guestLog?.endpoint);
  const first = name.split(' ')[0];
  $('.c1__dear').textContent = `Dear ${first},`;
  music.volume = config.musicVolume;
  music.play().then(() => setSound(true)).catch(() => setSound(false));
  el.video.play().catch(() => {});
  started = true;
  state.t = 0;
  el.gate.classList.add('is-leaving');   // the cover fades away, revealing the ride
  setTimeout(() => el.gate.remove(), 1000);
}
form.addEventListener('submit', (ev) => { ev.preventDefault(); open(); });

function setSound(on) {
  el.sound.classList.toggle('is-off', !on);
  el.sound.setAttribute('aria-label', on ? 'Mute music' : 'Play music');
}
el.sound.addEventListener('click', () => {
  if (music.paused) music.play().then(() => setSound(true)).catch(() => {});
  else { music.pause(); setSound(false); }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) music.pause();
  else if (started && !el.sound.classList.contains('is-off')) music.play().catch(() => {});
});
$('.replay').addEventListener('click', () => { lastT = -1; seek(0); });


// ---------- boot ----------
layout();
let resizeTimer = 0;
addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(layout, 120); });

// preview hook: ?t=9 shows that moment (no gate), ?play starts without the gate
const q = new URLSearchParams(location.search);
if (q.has('t') || q.has('play')) {
  el.gate.remove();
  started = true;
  if (q.has('t')) { state.t = clamp(parseFloat(q.get('t')) || 0, 0, END); held = true; }
}
requestAnimationFrame(frame);
window.__invite = { state, END, STARTS, seek };
