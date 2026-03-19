const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Font addition
html = html.replace(
  '<link href="https://fonts.googleapis.com/css2?family=Gloock&family=DM+Mono:wght@300;400;500&family=Jost:ital,wght@0,300;0,400;0,500;1,300&display=swap" rel="stylesheet">',
  '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400;1,600;1,700&family=Gloock&family=DM+Mono:wght@300;400;500&family=Jost:ital,wght@0,300;0,400;0,500;1,300&display=swap" rel="stylesheet">'
);

// 2. CSS addition
const cssToAdd = `
/* LOGO */
.logo {position:relative; z-index:1; display:flex; flex-direction:column; align-items:center; animation: rise 1s cubic-bezier(.4,0,.2,1) both;}
@keyframes rise {from{opacity:0; transform:translateY(30px);} to{opacity:1; transform:translateY(0);}}
.emblem {position:relative; width:300px; height:300px; display:flex; align-items:center; justify-content:center; margin-bottom:30px;}
.e-orb {position:absolute; top:50%; left:50%; width:36px; height:36px; margin-top:-18px; margin-left:-18px; display:flex; align-items:center; justify-content:center; font-size:1.45rem; line-height:1; z-index:20; pointer-events:none; will-change:transform,opacity; filter:drop-shadow(0 2px 8px rgba(0,0,0,0.7)); opacity:0;}
.r-dashed {position:absolute; inset:36px; border-radius:50%; border:1px dashed rgba(200,121,10,0.22); animation:spinSlow 90s linear infinite;}
.r-solid {position:absolute; inset:52px; border-radius:50%; border:1px solid rgba(200,121,10,0.6); box-shadow: 0 0 0 1px rgba(200,121,10,0.05); animation:breathe 4.5s ease-in-out infinite;}
.r-inner {position:absolute; inset:66px; border-radius:50%; border:0.5px solid rgba(200,121,10,0.14);}
@keyframes spinSlow { to { transform:rotate(360deg); } }
@keyframes orb { to { transform:rotate(360deg); } }
@keyframes breathe {0%,100%{border-color:rgba(200,121,10,0.6); box-shadow:0 0 0 1px rgba(200,121,10,0.05),0 0 16px rgba(200,121,10,0.08);} 50%{border-color:rgba(247,216,122,0.85); box-shadow:0 0 0 1px rgba(200,121,10,0.1),0 0 32px rgba(200,121,10,0.2);}}
.ticks {position:absolute; inset:36px; border-radius:50%;}
.ticks span {position:absolute; top:50%; left:50%; width:1.5px; height:10px; background:linear-gradient(180deg,rgba(200,121,10,0.8),rgba(200,121,10,0.2)); border-radius:2px; transform-origin:top center;}
.ticks span:nth-child(1) {transform:rotate(0deg) translateX(-50%) translateY(-109px);}
.ticks span:nth-child(2) {transform:rotate(45deg) translateX(-50%) translateY(-109px);}
.ticks span:nth-child(3) {transform:rotate(90deg) translateX(-50%) translateY(-109px);}
.ticks span:nth-child(4) {transform:rotate(135deg) translateX(-50%) translateY(-109px);}
.ticks span:nth-child(5) {transform:rotate(180deg) translateX(-50%) translateY(-109px);}
.ticks span:nth-child(6) {transform:rotate(225deg) translateX(-50%) translateY(-109px);}
.ticks span:nth-child(7) {transform:rotate(270deg) translateX(-50%) translateY(-109px);}
.ticks span:nth-child(8) {transform:rotate(315deg) translateX(-50%) translateY(-109px);}
.cdots {position:absolute; inset:36px; border-radius:50%;}
.cdots span {position:absolute; width:5px; height:5px; border-radius:50%; background:rgba(200,121,10,0.7); box-shadow:0 0 6px 2px rgba(200,121,10,0.4);}
.cdots span:nth-child(1) {top:3px; left:50%; transform:translateX(-50%);}
.cdots span:nth-child(2) {bottom:3px; left:50%; transform:translateX(-50%);}
.cdots span:nth-child(3) {left:3px; top:50%; transform:translateY(-50%);}
.cdots span:nth-child(4) {right:3px; top:50%; transform:translateY(-50%);}
.orbit {position:absolute; inset:36px; border-radius:50%; animation:orb 8s linear infinite;}
.orbit::after {content:''; position:absolute; top:10px; left:50%; width:6px; height:6px; border-radius:50%; background:radial-gradient(circle,#FFF8DC,#F0A832); transform:translateX(-50%); box-shadow:0 0 14px 5px rgba(240,168,50,0.7);}
.orbit2 {position:absolute; inset:50px; border-radius:50%; animation:orb 14s linear infinite reverse; animation-delay:-7s;}
.orbit2::after {content:''; position:absolute; top:6px; left:50%; width:3px; height:3px; border-radius:50%; background:#F7D87A; transform:translateX(-50%); box-shadow:0 0 7px 3px rgba(247,216,122,0.5);}
.glow-disc {position:absolute; inset:70px; border-radius:50%; background:radial-gradient(circle, rgba(200,121,10,0.14) 0%, transparent 70%); animation:breathe 4.5s ease-in-out infinite;}
.e-mark {position:relative; z-index:2; animation:markPulse 4.5s ease-in-out infinite;}
@keyframes markPulse {0%,100%{filter:drop-shadow(0 0 10px rgba(200,121,10,0.4)) drop-shadow(0 0 24px rgba(200,121,10,0.15));} 50%{filter:drop-shadow(0 0 20px rgba(240,168,50,0.7)) drop-shadow(0 0 44px rgba(200,121,10,0.25));}}
.wm {display:flex; flex-direction:column; align-items:center; text-align:center;}
.wm-name {font-family:'Cormorant Garamond', serif; font-style:italic; font-weight:700; font-size:clamp(4rem, 10vw, 5.2rem); line-height:0.88; letter-spacing:3px; background:linear-gradient(135deg, #F7D87A 0%, #F0A832 45%, #C8790A 100%); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; animation:nameShimmer 5s ease-in-out infinite; filter:drop-shadow(0 2px 16px rgba(200,121,10,0.3));}
@keyframes nameShimmer {0%,100%{filter:drop-shadow(0 2px 16px rgba(200,121,10,0.3));} 50%{filter:drop-shadow(0 2px 28px rgba(240,168,50,0.5));}}
.wm-orn {display:flex; align-items:center; gap:0; width:320px; max-width:80%; margin:13px 0 11px;}
.wm-oline {flex:1; height:0.5px;}
.wm-oline.l {background:linear-gradient(90deg,transparent,rgba(200,121,10,0.6));}
.wm-oline.r {background:linear-gradient(90deg,rgba(200,121,10,0.6),transparent);}
.wm-ornament {display:flex; align-items:center; gap:5px; padding:0 8px;}
.wm-dia {width:4px; height:4px; background:#C8790A; transform:rotate(45deg); opacity:0.7;}
.wm-dia-lg {width:6px; height:6px; background:#E8A020; transform:rotate(45deg); opacity:0.9; margin:0 2px;}
.wm-tag .dot {color:rgba(200,121,10,0.7); font-size:0.45rem; vertical-align:middle;}
.wm-sub {font-family:'Cormorant Garamond', serif; font-size:clamp(0.9rem, 3vw, 1.25rem); font-weight:300; letter-spacing:12px; text-transform:uppercase; color:rgba(253,244,227,0.82); line-height:1;}
.wm-rule2 {width:200px; height:0.5px; background:linear-gradient(90deg,transparent,rgba(200,121,10,0.3),transparent); margin:10px 0 8px;}
.wm-tag {font-family:'DM Mono', monospace; font-size:0.6rem; letter-spacing:3px; text-transform:uppercase; color:rgba(220,150,60,0.9); line-height:2.2; text-align:center;}
/* ══ MARQUEE`;
html = html.replace('/* ══ MARQUEE', cssToAdd);

// 3. HTML addition
const oldHero = \`<p class="heyebrow">— Est. Vijayawada, Andhra Pradesh</p>
    <h1 class="hh1">
      <span class="l1">Indhu's</span>
      <span class="l2">Natural</span>
      <span class="l3">Store.</span>
    </h1>
    <p class="htag">Honey. Oils. Dry Fruits. The way nature intended.</p>\`;

const newHero = \`<div class="logo">
      <div class="emblem" id="emblem">
        <div class="e-orb" id="e0">🍯</div><div class="e-orb" id="e1">🫒</div><div class="e-orb" id="e2">🥜</div>
        <div class="e-orb" id="e3">🍫</div><div class="e-orb" id="e4">🧈</div><div class="e-orb" id="e5">🌿</div>
        <div class="r-dashed"></div><div class="r-solid"></div><div class="r-inner"></div>
        <div class="ticks"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
        <div class="cdots"><span></span><span></span><span></span><span></span></div>
        <div class="orbit"></div><div class="orbit2"></div><div class="glow-disc"></div>
        <svg class="e-mark" width="220" height="220" viewBox="0 0 126 126" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="gc" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop offset="0%" stop-color="#FEF8E4"/><stop offset="50%" stop-color="#E8A020"/><stop offset="100%" stop-color="#8B4E00"/></linearGradient>
            <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop offset="0%" stop-color="#F7D87A"/><stop offset="100%" stop-color="#A06000"/></linearGradient>
            <linearGradient id="g2" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop offset="0%" stop-color="#F0B030"/><stop offset="100%" stop-color="#7A3E00"/></linearGradient>
            <linearGradient id="g3" x1="1" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop offset="0%" stop-color="#F5C840"/><stop offset="100%" stop-color="#904800"/></linearGradient>
            <linearGradient id="g4" x1="0" y1="1" x2="1" y2="0" gradientUnits="objectBoundingBox"><stop offset="0%" stop-color="#E89010"/><stop offset="100%" stop-color="#C87000"/></linearGradient>
            <linearGradient id="g5" x1="1" y1="1" x2="0" y2="0" gradientUnits="objectBoundingBox"><stop offset="0%" stop-color="#E8A828"/><stop offset="100%" stop-color="#6B3800"/></linearGradient>
            <linearGradient id="g6" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop offset="0%" stop-color="#F2C050"/><stop offset="100%" stop-color="#854400"/></linearGradient>
            <linearGradient id="shine" x1="0" y1="0" x2="0.5" y2="1" gradientUnits="objectBoundingBox"><stop offset="0%" stop-color="white" stop-opacity="0.18"/><stop offset="100%" stop-color="white" stop-opacity="0"/></linearGradient>
            <filter id="gf" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            <filter id="bgf" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <circle cx="63" cy="63" r="50" fill="rgba(200,121,10,0.1)" filter="url(#bgf)"/>
          <polygon id="hC" points="63,46 76.7,54.5 76.7,71.5 63,80 49.3,71.5 49.3,54.5" fill="url(#gc)" filter="url(#gf)"/><polygon points="63,46 76.7,54.5 76.7,71.5 63,80 49.3,71.5 49.3,54.5" fill="url(#shine)"/><polygon points="63,46 76.7,54.5 76.7,71.5 63,80 49.3,71.5 49.3,54.5" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="0.8"/>
          <polygon points="63,20.5 76.7,29 76.7,46 63,54.5 49.3,46 49.3,29" fill="url(#g1)" filter="url(#gf)"/><polygon points="63,20.5 76.7,29 76.7,46 63,54.5 49.3,46 49.3,29" fill="url(#shine)"/><polygon points="63,20.5 76.7,29 76.7,46 63,54.5 49.3,46 49.3,29" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="0.7"/>
          <polygon points="88.4,33.3 102.1,41.8 102.1,58.8 88.4,67.3 74.7,58.8 74.7,41.8" fill="url(#g2)" filter="url(#gf)"/><polygon points="88.4,33.3 102.1,41.8 102.1,58.8 88.4,67.3 74.7,58.8 74.7,41.8" fill="url(#shine)"/><polygon points="88.4,33.3 102.1,41.8 102.1,58.8 88.4,67.3 74.7,58.8 74.7,41.8" fill="none" stroke="rgba(255,255,255,0.13)" stroke-width="0.7"/>
          <polygon points="88.4,58.7 102.1,67.2 102.1,84.2 88.4,92.7 74.7,84.2 74.7,67.2" fill="url(#g3)" filter="url(#gf)"/><polygon points="88.4,58.7 102.1,67.2 102.1,84.2 88.4,92.7 74.7,84.2 74.7,67.2" fill="url(#shine)"/><polygon points="88.4,58.7 102.1,67.2 102.1,84.2 88.4,92.7 74.7,84.2 74.7,67.2" fill="none" stroke="rgba(255,255,255,0.11)" stroke-width="0.7"/>
          <polygon points="63,71.5 76.7,80 76.7,97 63,105.5 49.3,97 49.3,80" fill="url(#g4)" filter="url(#gf)"/><polygon points="63,71.5 76.7,80 76.7,97 63,105.5 49.3,97 49.3,80" fill="url(#shine)"/><polygon points="63,71.5 76.7,80 76.7,97 63,105.5 49.3,97 49.3,80" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="0.7"/>
          <polygon points="37.6,58.7 51.3,67.2 51.3,84.2 37.6,92.7 23.9,84.2 23.9,67.2" fill="url(#g5)" filter="url(#gf)"/><polygon points="37.6,58.7 51.3,67.2 51.3,84.2 37.6,92.7 23.9,84.2 23.9,67.2" fill="url(#shine)"/><polygon points="37.6,58.7 51.3,67.2 51.3,84.2 37.6,92.7 23.9,84.2 23.9,67.2" fill="none" stroke="rgba(255,255,255,0.11)" stroke-width="0.7"/>
          <polygon points="37.6,33.3 51.3,41.8 51.3,58.8 37.6,67.3 23.9,58.8 23.9,41.8" fill="url(#g6)" filter="url(#gf)"/><polygon points="37.6,33.3 51.3,41.8 51.3,58.8 37.6,67.3 23.9,58.8 23.9,41.8" fill="url(#shine)"/><polygon points="37.6,33.3 51.3,41.8 51.3,58.8 37.6,67.3 23.9,58.8 23.9,41.8" fill="none" stroke="rgba(255,255,255,0.13)" stroke-width="0.7"/>
          <g><circle cx="116" cy="14" r="2.2" fill="#F7D87A"><animate attributeName="r" values="2.2;3.2;2.2" dur="2.5s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.2;1" dur="2.5s" repeatCount="indefinite"/></circle><line x1="116" y1="9" x2="116" y2="19" stroke="#F7D87A" stroke-width="0.9" stroke-linecap="round"><animate attributeName="opacity" values="0.85;0.05;0.85" dur="2.5s" repeatCount="indefinite"/></line><line x1="111" y1="14" x2="121" y2="14" stroke="#F7D87A" stroke-width="0.9" stroke-linecap="round"><animate attributeName="opacity" values="0.85;0.05;0.85" dur="2.5s" repeatCount="indefinite"/></line></g>
          <g><circle cx="10" cy="100" r="1.6" fill="#E8A020"><animate attributeName="opacity" values="0.8;0.1;0.8" dur="3.2s" begin="1s" repeatCount="indefinite"/></circle><line x1="10" y1="97" x2="10" y2="103" stroke="#E8A020" stroke-width="0.7" stroke-linecap="round"><animate attributeName="opacity" values="0.6;0.05;0.6" dur="3.2s" begin="1s" repeatCount="indefinite"/></line><line x1="7" y1="100" x2="13" y2="100" stroke="#E8A020" stroke-width="0.7" stroke-linecap="round"><animate attributeName="opacity" values="0.6;0.05;0.6" dur="3.2s" begin="1s" repeatCount="indefinite"/></line></g>
          <circle cx="108" cy="96" r="1.2" fill="#C8790A" opacity="0.55"><animate attributeName="opacity" values="0.55;0.1;0.55" dur="2.8s" begin="0.6s" repeatCount="indefinite"/></circle><circle cx="14" cy="26" r="1" fill="#F0A832" opacity="0.5"><animate attributeName="opacity" values="0.5;0.1;0.5" dur="3.6s" begin="1.8s" repeatCount="indefinite"/></circle>
        </svg>
      </div>
      <div class="wm">
        <div class="wm-name">Indhu's</div>
        <div class="wm-orn"><div class="wm-oline l"></div><div class="wm-ornament"><div class="wm-dia"></div><div class="wm-dia-lg"></div><div class="wm-dia"></div></div><div class="wm-oline r"></div></div>
        <div class="wm-sub">Natural Store</div>
        <div class="wm-rule2"></div>
        <div class="wm-tag" style="margin-bottom:30px;">
          <span>Honey</span> <span class="dot">◆</span> <span>Oils</span> <span class="dot">◆</span> <span>Dry Fruits</span><br>
          <span>Chocolate</span> <span class="dot">◆</span> <span>Ghee</span> <span class="dot">◆</span> <span>Seeds</span>
        </div>
      </div>
    </div>\`;

html = html.replace(oldHero, newHero);

// 4. JS addition
const jsToAdd = \`
// --- LOGO ANIMATION START ---
const SC = 220 / 126;
const TARGETS = [
  { x: (63   - 63) * SC, y: (37.5 - 63) * SC },
  { x: (88.4 - 63) * SC, y: (50.3 - 63) * SC },
  { x: (88.4 - 63) * SC, y: (75.7 - 63) * SC },
  { x: (63   - 63) * SC, y: (88.5 - 63) * SC },
  { x: (37.6 - 63) * SC, y: (75.7 - 63) * SC },
  { x: (37.6 - 63) * SC, y: (50.3 - 63) * SC },
];
const ORBIT_R  = 130;
const ORBIT_MS = 900;
const FLY_MS   = 2400;
const T_ANGLE = TARGETS.map(t => Math.atan2(t.y, t.x));
const T_RADII = TARGETS.map(t => Math.sqrt(t.x*t.x + t.y*t.y));
const SWEEP  = 0.32;
const BEHIND = 0.45;
const START  = T_ANGLE.map(a => a - SWEEP - BEHIND);
const SPD    = SWEEP / ORBIT_MS;
function ease(t) { return t<0.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2; }
const logoEls = [0,1,2,3,4,5].map(i => document.getElementById('e'+i));
let logoState='ORBIT', logoT0=null;
function logoTick(ts) {
  if (!logoT0) logoT0 = ts;
  const e = ts - logoT0;
  if (logoState === 'ORBIT') {
    logoEls.forEach((el,i) => {
      if(!el) return;
      const a = START[i] + SPD * e;
      el.style.opacity = Math.min(e/300,1).toFixed(2);
      el.style.transform = \\\`translate(\\\${(Math.cos(a)*ORBIT_R).toFixed(1)}px,\\\${(Math.sin(a)*ORBIT_R).toFixed(1)}px)\\\`;
    });
    if (e >= ORBIT_MS) { logoState='FLY_IN'; logoT0=ts; }
    requestAnimationFrame(logoTick);
  } else if (logoState === 'FLY_IN') {
    const t  = Math.min(e/FLY_MS, 1);
    const et = ease(t);
    logoEls.forEach((el,i) => {
      if(!el) return;
      const a = (T_ANGLE[i] - BEHIND) + BEHIND * et;
      const r = ORBIT_R + (T_RADII[i] - ORBIT_R) * et;
      el.style.transform = \\\`translate(\\\${(Math.cos(a)*r).toFixed(1)}px,\\\${(Math.sin(a)*r).toFixed(1)}px)\\\`;
    });
    if (t >= 1) { logoState='SEATED'; logoT0=ts; }
    requestAnimationFrame(logoTick);
  } else if (logoState === 'SEATED') {
    logoEls.forEach((el,i) => {
      if(!el) return;
      const p = 1 + 0.06*Math.sin(e/700 + i*1.05);
      el.style.transform = \\\`translate(\\\${TARGETS[i].x.toFixed(1)}px,\\\${TARGETS[i].y.toFixed(1)}px) scale(\\\${p.toFixed(3)})\\\`;
    });
    requestAnimationFrame(logoTick);
  }
}
setTimeout(() => requestAnimationFrame(logoTick), 800);
// --- LOGO ANIMATION END ---
</script>
\`;

html = html.replace('</script>', jsToAdd);

fs.writeFileSync('index.html', html);
console.log('Done replacement!');
