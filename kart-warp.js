/* ============================================================
   KART ÇEKİLİŞİ AÇILIŞI (sade akış)
   1) karanlık gök, nadirlik renginde tek kayan yıldız
   2) her kart: cam kasada eğik iner, alttan ışık sütunu; solda etiket, isim, yıldızlar
   3) sonuç: düz dikdörtgen kartlar, Tamam / Tekrar 10 çek
   window.__lefWarp({ list, cardEl, again })
   ============================================================ */
const RENK = { 3: '#7fb4ff', 4: '#b98cff', 5: '#e9c35a' };
const ses = (a, d) => { try { window.__lefSes && window.__lefSes.play(a, d); } catch (_) {} };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const resim = k => { try { return Promise.resolve(window.__kartResim ? window.__kartResim(k) : null).catch(() => null); } catch (_) { return Promise.resolve(null); } };

const css = document.createElement('style');
css.textContent = `
.wp{ position:fixed; inset:0; z-index:96; overflow:hidden; background:#07090f; color:#fff; -webkit-user-select:none; user-select:none; -webkit-tap-highlight-color:transparent; touch-action:manipulation; font-family:inherit; animation:wpIn .25s ease both; }
@keyframes wpIn{ from{ opacity:0 } } .wp.out{ animation:wpOut .25s ease both } @keyframes wpOut{ to{ opacity:0 } }
.wp-gok{ position:absolute; inset:0; background:
  radial-gradient(1px 1px at 12% 18%,rgba(255,255,255,.7),transparent 60%), radial-gradient(1px 1px at 72% 12%,rgba(255,255,255,.55),transparent 60%),
  radial-gradient(1px 1px at 38% 64%,rgba(255,255,255,.5),transparent 60%), radial-gradient(1px 1px at 86% 58%,rgba(255,255,255,.6),transparent 60%),
  radial-gradient(1px 1px at 22% 86%,rgba(255,255,255,.45),transparent 60%), radial-gradient(1px 1px at 58% 34%,rgba(255,255,255,.4),transparent 60%),
  radial-gradient(1.5px 1.5px at 92% 88%,rgba(255,255,255,.5),transparent 60%), radial-gradient(1.5px 1.5px at 6% 52%,rgba(255,255,255,.5),transparent 60%),
  linear-gradient(180deg,#0b1020,#07090f 60%); }
.wp-sk{ position:absolute; z-index:9; top:calc(12px + env(safe-area-inset-top,0px)); right:12px; height:32px; padding:0 14px; border-radius:16px; border:1px solid rgba(255,255,255,.25); background:rgba(0,0,0,.35); color:#fff; font:inherit; font-size:12.5px; font-weight:600; cursor:pointer; }
/* kayan yıldız */
.wp-m{ position:absolute; z-index:2; left:50%; top:50%; width:3px; height:46vh; border-radius:2px; transform-origin:50% 0;
  background:linear-gradient(to top,#fff,var(--r) 18%,transparent); box-shadow:0 0 12px var(--r); opacity:0; }
.wp-m.on{ animation:wpM 1.05s cubic-bezier(.45,0,.2,1) forwards; }
@keyframes wpM{ 0%{ opacity:0; transform:translate(36vw,-70vh) rotate(32deg) } 12%{ opacity:1 } 85%{ opacity:1 } 100%{ opacity:0; transform:translate(-30vw,30vh) rotate(32deg) } }
.wp-fl{ position:absolute; inset:0; z-index:8; pointer-events:none; background:var(--r,#fff); opacity:0; }
.wp-fl.on{ animation:wpFl .55s ease-out forwards; } @keyframes wpFl{ 0%{ opacity:0 } 20%{ opacity:.9 } 100%{ opacity:0 } }
/* tek kart — cam kasa */
.wp-k{ position:absolute; inset:0; z-index:3; opacity:0; perspective:1100px; }
.wp-k.on{ opacity:1; }
.wp-k::before{ content:""; position:absolute; inset:0; background:
  radial-gradient(120% 40% at 50% 104%,#f4ead8 0%,rgba(214,184,140,.5) 30%,transparent 62%),
  linear-gradient(180deg,#0a0810 0%,#17121f 48%,#2c2232 78%,#54424e 100%); }
.wp-bm{ position:absolute; left:50%; bottom:0; width:34px; height:62%; margin-left:-17px; transform-origin:50% 100%; transform:scaleY(0);
  background:linear-gradient(to top,#fff 0%,rgba(250,238,215,.75) 30%,rgba(240,215,170,.15) 75%,transparent); filter:blur(5px); opacity:.85; }
.wp-bm::after{ content:""; position:absolute; left:50%; bottom:0; width:120px; height:40px; margin-left:-60px; background:radial-gradient(closest-side,#fff,transparent); }
.wp-k.on .wp-bm{ transition:transform .7s cubic-bezier(.2,.8,.2,1); transform:none; }
.wp-sh{ position:absolute; width:12px; height:12px; background:rgba(233,200,130,.5); clip-path:polygon(0 0,100% 40%,20% 100%); opacity:0; }
.wp-k.on .wp-sh{ animation:wpSh 6s linear forwards; animation-delay:var(--d); }
@keyframes wpSh{ 0%{ opacity:0; transform:translateY(10px) rotate(0) } 15%{ opacity:1 } 100%{ opacity:.2; transform:translateY(-40px) rotate(120deg) } }
.wp-cs{ position:absolute; left:50%; top:calc(9% + env(safe-area-inset-top,0px)); width:min(62vw,40vh,340px); aspect-ratio:2/3; margin-left:calc(min(62vw,40vh,340px) / -2);
  transform-style:preserve-3d; opacity:0; transform:translateY(-36px) rotateZ(-3deg) rotateY(14deg) scale(.92); }
.wp-k.on .wp-cs{ opacity:1; transform:rotateZ(6deg) rotateY(-9deg); transition:opacity .35s ease,transform .9s cubic-bezier(.16,.84,.24,1); }
.wp-k.on .wp-cs.yuz{ animation:wpY 5s ease-in-out .9s infinite alternate; }
@keyframes wpY{ to{ transform:rotateZ(5deg) rotateY(-5deg) translateY(-6px) } }
.wp-cs::before{ content:""; position:absolute; inset:0; transform:translate3d(9px,9px,-14px); border-radius:5px;
  border:1px solid rgba(240,225,200,.38); background:linear-gradient(135deg,rgba(240,225,200,.16),rgba(160,130,110,.08)); }
.wp-gl{ position:absolute; inset:0; border-radius:5px; padding:9px; border:1px solid rgba(255,255,255,.6);
  background:linear-gradient(135deg,rgba(255,255,255,.26),rgba(255,255,255,.06) 38%,rgba(255,255,255,.04) 62%,rgba(255,255,255,.18));
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 24px 60px rgba(0,0,0,.55); }
.wp-gl::after{ content:""; position:absolute; inset:0; border-radius:5px; pointer-events:none;
  background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.22) 42%,transparent 50%); }
.wp-in{ position:relative; width:100%; height:100%; overflow:hidden; background:#0c1020; }
.wp-in::after{ content:""; position:absolute; inset:5px; border:1.5px solid rgba(255,255,255,.85); pointer-events:none; }
.wp-in img{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.wp-tx{ position:absolute; z-index:4; left:0; right:0; bottom:calc(68px + env(safe-area-inset-bottom,0px)); padding:12px 22px 12px;
  background:linear-gradient(90deg,rgba(4,6,14,.82) 0%,rgba(4,6,14,.55) 60%,transparent);
  opacity:0; transform:translateX(-24px); transition:opacity .4s .35s,transform .55s .35s cubic-bezier(.2,.8,.2,1); }
.wp-k.on .wp-tx{ opacity:1; transform:none; }
.wp-tg{ display:inline-flex; align-items:baseline; gap:6px; padding:2px 7px; background:#eceef2; color:#15171d; font-size:12.5px; font-weight:700; border-radius:2px; }
.wp-tg small{ font-size:9px; font-weight:500; color:#6b6f7a; }
.wp-nr{ display:flex; align-items:center; gap:12px; margin-top:8px; }
.wp-em{ flex:none; width:40px; height:40px; color:var(--r); }
.wp-em path{ fill:currentColor; }
.wp-ad{ font-size:30px; font-weight:800; line-height:1.05; text-shadow:0 2px 14px rgba(0,0,0,.6); }
.wp-st{ display:flex; gap:3px; height:14px; margin-top:6px; }
.wp-st i{ width:13px; height:13px; background:#e9c35a; clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%); opacity:0; transform:scale(1.8); }
.wp-k.on .wp-st i{ animation:wpS .3s cubic-bezier(.2,.8,.2,1) forwards; animation-delay:calc(.6s + var(--i) * .09s); }
@keyframes wpS{ to{ opacity:1; transform:none } }
.wp-rl{ display:block; margin-top:8px; font-size:12.5px; color:rgba(255,255,255,.72); }
.wp-yn{ display:inline-block; margin-left:8px; padding:1px 7px; border-radius:2px; background:#e9c35a; color:#1a1406; font-size:10.5px; font-weight:800; vertical-align:middle; letter-spacing:.04em; }
.wp-sy{ position:absolute; z-index:4; left:22px; top:calc(16px + env(safe-area-inset-top,0px)); font-size:12px; color:rgba(255,255,255,.55); font-variant-numeric:tabular-nums; }
.wp-dk{ position:absolute; z-index:4; left:0; right:0; bottom:calc(22px + env(safe-area-inset-bottom,0px)); text-align:center; font-size:12px; color:rgba(40,28,24,.7); font-weight:600; opacity:0; transition:opacity .3s 1s; }
.wp-k.on .wp-dk{ opacity:1; }
/* sonuç */
.wp-son{ position:absolute; inset:0; z-index:5; display:flex; flex-direction:column; justify-content:center; gap:18px; padding:calc(56px + env(safe-area-inset-top,0px)) 14px calc(20px + env(safe-area-inset-bottom,0px)); }
.wp-son h4{ margin:0; text-align:center; font-size:15px; font-weight:700; letter-spacing:.08em; }
.wp-g{ display:grid; grid-template-columns:repeat(5,1fr); gap:6px; max-width:760px; width:100%; margin:0 auto; }
.wp-g.bir{ grid-template-columns:minmax(0,180px); justify-content:center; }
.wp-t{ position:relative; aspect-ratio:2/3; overflow:hidden; border-radius:3px; background:#141824; border:1px solid rgba(255,255,255,.4); box-shadow:inset 0 0 0 3px rgba(255,255,255,.08); padding:0; cursor:pointer; opacity:0; transform:translateY(10px); animation:wpT .35s cubic-bezier(.2,.8,.2,1) forwards; animation-delay:calc(var(--i) * .05s); }
@keyframes wpT{ to{ opacity:1; transform:none } }
.wp-t::before{ content:""; position:absolute; z-index:1; inset:3px; border:1px solid rgba(255,255,255,.55); pointer-events:none; }
.wp-t img{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.wp-t::after{ content:""; position:absolute; left:0; right:0; bottom:0; height:3px; background:var(--r); }
.wp-t span{ position:absolute; left:0; right:0; bottom:3px; padding:14px 3px 3px; background:linear-gradient(transparent,rgba(0,0,0,.85)); font-size:9.5px; font-weight:700; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:#fff; }
.wp-t span em{ display:block; font-style:normal; font-size:8px; letter-spacing:1px; color:var(--r); }
.wp-t b{ position:absolute; top:3px; left:3px; padding:0 4px; border-radius:3px; background:#e9c35a; color:#1a1406; font-size:8px; font-weight:800; line-height:13px; }
.wp-t[data-n="5"]{ border-color:rgba(233,195,90,.7); }
.wp-ac{ display:flex; gap:10px; justify-content:center; }
.wp-ac button{ flex:0 1 170px; height:44px; border-radius:22px; border:1px solid #d9d9d4; background:#f4f4f0; color:#1b1d24; font:inherit; font-size:14px; font-weight:700; cursor:pointer; }
.wp-ac button.ikinci{ background:transparent; color:#fff; border-color:rgba(255,255,255,.3); }
.wp-zm{ position:absolute; inset:0; z-index:10; display:grid; place-items:center; background:rgba(5,7,12,.86); padding:24px; }
.wp-zm .kc-card{ width:min(78vw,320px); }
@media (min-width:760px){ .wp-cs{ top:14%; width:min(30vw,52vh); margin-left:calc(min(30vw,52vh) / -2); } .wp-tx{ right:auto; width:46%; bottom:auto; top:44%; padding-left:7%; } .wp-ad{ font-size:40px; } .wp-g{ gap:10px; } .wp-t span{ font-size:11px; } }
@media (prefers-reduced-motion:reduce){ .wp *{ animation-duration:.01s !important; transition-duration:.01s !important; } }
`;
document.head.appendChild(css);

window.__lefWarp = async function ({ list, cardEl, again }) {
  const root = document.createElement('div'); root.className = 'wp'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Çekiliş sonucu');
  const top = Math.max(...list.map(k => k.nadirlik));
  root.style.setProperty('--r', RENK[top]);
  root.innerHTML = '<div class="wp-gok"></div><i class="wp-m"></i><div class="wp-fl"></div><button type="button" class="wp-sk">Atla</button>';
  document.body.appendChild(root); document.documentElement.classList.add('kc-kilit');
  const urls = await Promise.all(list.map(resim));
  const fl = root.querySelector('.wp-fl'), sk = root.querySelector('.wp-sk');
  const flas = c => { fl.style.setProperty('--r', c); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); };
  let atla = false, bitti = false, bekleyen = null;
  const bekle = ms => new Promise(r => { if (atla) return r(); const t = setTimeout(() => { bekleyen = null; r(); }, ms); bekleyen = () => { clearTimeout(t); bekleyen = null; r(); }; });
  const dokun = () => new Promise(r => { if (atla) return r(); bekleyen = () => { bekleyen = null; r(); }; });
  root.addEventListener('click', e => { if (e.target.closest('.wp-sk,.wp-ac,.wp-son,.wp-zm')) return; if (bekleyen) bekleyen(); });
  sk.addEventListener('click', e => { e.stopPropagation(); atla = true; if (bekleyen) bekleyen(); });
  const key = e => { if (e.key === 'Escape') { const z = root.querySelector('.wp-zm'); if (z) z.remove(); else if (root.querySelector('.wp-son')) kapat(); else { atla = true; if (bekleyen) bekleyen(); } } else if ((e.key === 'Enter' || e.key === ' ') && bekleyen) { e.preventDefault(); bekleyen(); } };
  addEventListener('keydown', key);
  function kapat() { if (bitti) return; bitti = true; removeEventListener('keydown', key); root.classList.add('out'); setTimeout(() => { root.remove(); document.documentElement.classList.remove('kc-kilit'); }, 260); }

  // 1) kayan yıldız
  const m = root.querySelector('.wp-m'); m.style.setProperty('--r', RENK[top]);
  await bekle(150); m.classList.add('on'); ses('kayan');
  await bekle(top === 5 ? 1150 : 950);
  if (top >= 4) { flas(top === 5 ? '#fff4d6' : '#efe6ff'); ses(top === 5 ? 'yildiz5' : 'yildiz4'); } else ses('ac');
  await bekle(250);

  // 2) kartlar tek tek (sıra: önce düşük, en sona en nadir — 10'luda)
  const sira = list.map((k, i) => i);
  if (list.length > 1) sira.sort((a, b) => list[a].nadirlik - list[b].nadirlik || a - b);
  for (let j = 0; j < sira.length && !atla; j++) {
    const i = sira[j], k = list[i], n = k.nadirlik;
    const el = document.createElement('div'); el.className = 'wp-k'; el.style.setProperty('--r', RENK[n]);
    const EM = '<svg class="wp-em" viewBox="20 14 60 72" aria-hidden="true"><path fill-rule="evenodd" d="M50 16 L77 25 V47 C77 64 66 75 50 83 C34 75 23 64 23 47 V25 Z M50 31 L63 66 H55.5 L52.6 58 H47.4 L44.5 66 H37 Z M50 43 L48.4 52 H51.6 Z"/></svg>';
    const shs = [[14, 30, 0], [82, 22, .4], [76, 58, .8], [20, 64, 1.2]].map(([x, y, d]) => `<i class="wp-sh" style="left:${x}%;top:${y}%;--d:${d}s"></i>`).join('');
    el.innerHTML = `<i class="wp-bm"></i>${shs}<div class="wp-cs"><div class="wp-gl"><div class="wp-in">${urls[i] ? `<img alt="" src="${esc(urls[i])}">` : ''}</div></div></div>
      ${list.length > 1 ? `<div class="wp-sy">${j + 1} / ${list.length}</div>` : ''}
      <div class="wp-tx"><span class="wp-tg">Kart<small></small></span><div class="wp-nr">${EM}<div><div class="wp-ad"></div>
      <div class="wp-st">${Array.from({ length: n }, (_, s) => `<i style="--i:${s}"></i>`).join('')}</div></div></div><span class="wp-rl"></span></div><div class="wp-dk">Devam etmek için dokun</div>`;
    el.querySelector('.wp-tg small').textContent = k.donem || '';
    el.querySelector('.wp-ad').textContent = k.ad || '';
    if (k.yeni) el.querySelector('.wp-ad').insertAdjacentHTML('beforeend', '<span class="wp-yn">YENİ</span>');
    el.querySelector('.wp-rl').textContent = k.rol || '';
    root.appendChild(el); void el.offsetWidth;
    if (n === 5) flas('#fff4d6');
    el.classList.add('on'); setTimeout(() => { const c = el.querySelector('.wp-cs'); if (c) c.classList.add('yuz'); }, 950); ses(n === 5 ? 'yildiz5' : n === 4 ? 'yildiz4' : 'kart', n >= 4 ? .3 : 0);
    if (n >= 4) await bekle(700);
    await (n === 3 && list.length > 1 ? Promise.race([bekle(900), dokun()]) : dokun());
    el.style.transition = 'opacity .2s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 220);
  }
  root.querySelectorAll('.wp-k').forEach(e => e.remove());

  // 3) sonuç
  sk.remove(); root.style.setProperty('--r', RENK[top]);
  const son = document.createElement('div'); son.className = 'wp-son';
  son.innerHTML = `<h4>Çekiliş sonucu</h4><div class="wp-g${list.length === 1 ? ' bir' : ''}"></div><div class="wp-ac"></div>`;
  const g = son.querySelector('.wp-g');
  list.forEach((k, i) => {
    const t = document.createElement('button'); t.type = 'button'; t.className = 'wp-t'; t.dataset.n = k.nadirlik;
    t.style.setProperty('--i', i); t.style.setProperty('--r', RENK[k.nadirlik]);
    t.setAttribute('aria-label', `${k.ad}, ${k.nadirlik} yıldız`);
    t.innerHTML = `${urls[i] ? `<img alt="" src="${esc(urls[i])}">` : ''}<span></span>${k.yeni ? '<b>YENİ</b>' : ''}`;
    const sp = t.querySelector('span'); sp.innerHTML = `<em>${'★'.repeat(k.nadirlik)}</em>`; sp.append(k.ad || '');
    t.addEventListener('click', () => { if (!cardEl) return; const z = document.createElement('div'); z.className = 'wp-zm'; z.appendChild(cardEl(k, { yeni: k.yeni })); z.addEventListener('click', () => z.remove()); root.appendChild(z); ses('kart'); });
    g.appendChild(t);
  });
  const ac = son.querySelector('.wp-ac');
  const ok = document.createElement('button'); ok.type = 'button'; ok.className = again ? 'ikinci' : ''; ok.textContent = 'Tamam'; ok.addEventListener('click', kapat); ac.appendChild(ok);
  if (again) { const ag = document.createElement('button'); ag.type = 'button'; ag.textContent = 'Tekrar ×10'; ag.addEventListener('click', () => { kapat(); setTimeout(() => again(10), 320); }); ac.appendChild(ag); }
  root.appendChild(son); ses('ac');
  ok.focus({ preventScroll: true });
};
