/* ============================================================
   KART ÇEKİLİŞİ AÇILIŞI (sade akış)
   1) karanlık gök, nadirlik renginde tek kayan yıldız
   2) her kart: cam kasada eğik iner, alttan ışık sütunu; solda etiket, isim, yıldızlar
   3) sonuç: düz dikdörtgen kartlar, Tamam / Tekrar 10 çek
   window.__lefWarp({ list, cardEl, again })
   ============================================================ */
const RENK = { 3: 'var(--nadir-3)', 4: 'var(--nadir-4)', 5: 'var(--nadir-5)' };
const T = s => (window.__lefT ? window.__lefT(s) : s);
try { localStorage.removeItem('ltfCekGecmis'); } catch (_) {}   // eski cihaz geçmişi; artık sunucuda (kart_cek_gecmis)
// Çekiliş geçmişi: sunucudan (afis.js), sayfa sayfa (10'ar)
function gecmisAc(kok) {
  let s = 0, top = 1;
  const w = document.createElement('div'); w.className = 'wp-gc'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', T('Çekiliş geçmişi'));
  w.innerHTML = `<div class="wp-sh4" style="padding:0"><h4>${T('Çekiliş geçmişi')}</h4><button type="button" class="wp-x" aria-label="Kapat"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div>
    <p>${T('Son 6 ayın çekilişleri')}</p><ul class="wp-gl2"></ul><div class="wp-sf"><button type="button" class="wp-gb" data-y="-1">${T('Önceki')}</button><span></span><button type="button" class="wp-gb" data-y="1">${T('Sonraki')}</button></div>`;
  const ul = w.querySelector('ul'), sy = w.querySelector('.wp-sf span'), [ge, il] = w.querySelectorAll('.wp-sf .wp-gb');
  const ciz = async () => {
    ge.disabled = il.disabled = true;
    try {
      const m = await import('./afis.js'), { satir, toplam } = await m.gecmisGetir(s);
      top = Math.max(1, Math.ceil(toplam / 10));
      ul.innerHTML = satir.length ? '' : `<li>${T('Henüz çekiliş yok.')}</li>`;
      satir.forEach(k => {
        const li = document.createElement('li'); li.style.setProperty('--r', RENK[k.nadirlik] || RENK[3]);
        li.innerHTML = `<em>${'★'.repeat(k.nadirlik)}</em><b></b><time></time>`; li.querySelector('b').textContent = k.ad; li.querySelector('time').textContent = m.zamanYaz(k.zaman); ul.appendChild(li);
      });
      sy.textContent = (s + 1) + ' / ' + top; ge.disabled = s === 0; il.disabled = s >= top - 1;
    } catch (_) { ul.innerHTML = `<li>${T('Geçmiş şu an yüklenemedi.')}</li>`; }
  };
  w.querySelector('.wp-sf').addEventListener('click', e => { const b = e.target.closest('[data-y]'); if (!b || b.disabled) return; s += Number(b.dataset.y); ciz(); ses('sekme'); });
  w.querySelector('.wp-x').addEventListener('click', () => w.remove());
  ciz(); kok.appendChild(w); ses('ac'); w.querySelector('.wp-x').focus({ preventScroll: true });
}
const ses = (a, d) => { try { window.__lefSes && window.__lefSes.play(a, d); } catch (_) {} };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const resim = k => { try { return Promise.resolve(window.__kartResim ? window.__kartResim(k) : null).catch(() => null); } catch (_) { return Promise.resolve(null); } };

const EM = `<img class="wp-em" src="${new URL('./crest.webp', import.meta.url).href}" alt="" aria-hidden="true">`;
const css = document.createElement('style');
css.textContent = `
.wp{ position:fixed; inset:0; z-index:var(--z-sinematik); overflow:hidden; background:var(--gece-0); color:var(--yazi-1); -webkit-user-select:none; user-select:none; -webkit-tap-highlight-color:transparent; touch-action:manipulation; font-family:inherit; animation:wpIn .25s ease both; }
@keyframes wpIn{ from{ opacity:0 } } .wp.out{ animation:wpOut .25s ease both } @keyframes wpOut{ to{ opacity:0 } }
.wp-gok{ position:absolute; inset:0; background:
  radial-gradient(1px 1px at 12% 18%,rgba(255,255,255,.7),transparent 60%), radial-gradient(1px 1px at 72% 12%,rgba(255,255,255,.55),transparent 60%),
  radial-gradient(1px 1px at 38% 64%,rgba(255,255,255,.5),transparent 60%), radial-gradient(1px 1px at 86% 58%,rgba(255,255,255,.6),transparent 60%),
  radial-gradient(1px 1px at 22% 86%,rgba(255,255,255,.45),transparent 60%), radial-gradient(1px 1px at 58% 34%,rgba(255,255,255,.4),transparent 60%),
  radial-gradient(1.5px 1.5px at 92% 88%,rgba(255,255,255,.5),transparent 60%), radial-gradient(1.5px 1.5px at 6% 52%,rgba(255,255,255,.5),transparent 60%),
  linear-gradient(180deg,var(--gece-1),var(--gece-0) 60%); }
.wp-sk{ position:absolute; z-index:9; top:calc(12px + env(safe-area-inset-top,0px)); right:12px; height:32px; padding:0 14px; border-radius:16px; border:1px solid rgba(255,255,255,.25); background:rgba(0,0,0,.35); color:#fff; font:inherit; font-size:12.5px; font-weight:600; cursor:pointer; }
/* anahtar deliği ışık kapısı */
.wp-kapi{ position:absolute; inset:0; z-index:3; display:grid; place-items:center; pointer-events:none; }
.wp-kd{ position:relative; width:46px; height:96px; opacity:0; transform:scale(.6); filter:drop-shadow(0 0 18px var(--altin-1)); }
.wp-kd::before,.wp-kd::after{ content:""; position:absolute; left:50%; background:radial-gradient(closest-side,var(--fildisi-0),var(--altin-0) 55%,var(--altin-1)); }
.wp-kd::before{ top:0; width:46px; height:46px; margin-left:-23px; border-radius:50%; }
.wp-kd::after{ top:34px; width:36px; height:62px; margin-left:-18px; clip-path:polygon(32% 0,68% 0,100% 100%,0 100%); }
.wp-kapi.on .wp-kd{ animation:wpKd .95s var(--e-cik) forwards; }
@keyframes wpKd{ 0%{ opacity:0; transform:scale(.6) } 30%{ opacity:1; transform:scale(1) } 62%{ opacity:1; transform:scale(1.04) } 100%{ opacity:0; transform:scale(16) } }
.wp-kapi::after{ content:""; position:absolute; inset:0; background:radial-gradient(40% 30% at 50% 50%,color-mix(in srgb,var(--altin-0) 40%,transparent),transparent 70%); opacity:0; }
.wp-kapi.on::after{ animation:wpKa .95s ease-out forwards; } @keyframes wpKa{ 55%{ opacity:0 } 75%{ opacity:1 } 100%{ opacity:0 } }
/* patlama: yumuşak ışık diski */
.wp-pt{ position:absolute; z-index:7; left:50%; top:50%; width:40vmax; height:40vmax; margin:-20vmax 0 0 -20vmax; border-radius:50%; pointer-events:none;
  background:radial-gradient(closest-side,color-mix(in srgb,var(--r) 70%,transparent),transparent); opacity:0; transform:scale(.2); }
.wp-pt.on{ animation:wpPt .7s var(--e-cik) forwards; } @keyframes wpPt{ 20%{ opacity:1 } 100%{ opacity:0; transform:scale(2.4) } }
/* kayan yıldız */
.wp-m{ position:absolute; z-index:2; left:50%; top:50%; width:3px; height:46vh; border-radius:2px; transform-origin:50% 0;
  background:linear-gradient(to top,#fff,var(--r) 18%,transparent); box-shadow:0 0 12px var(--r); opacity:0; }
.wp-m.on{ animation:wpM 1.05s cubic-bezier(.45,0,.2,1) forwards; }
.wp-m.bes::after{ content:""; position:absolute; inset:0; border-radius:inherit; background:linear-gradient(to top,var(--fildisi-0),var(--nadir-5) 18%,transparent); box-shadow:0 0 16px var(--nadir-5); opacity:0; }
.wp-m.bes.on::after{ animation:wpAl 1.05s linear forwards; } @keyframes wpAl{ 0%,66%{ opacity:0 } 80%,100%{ opacity:1 } }
@keyframes wpM{ 0%{ opacity:0; transform:translate(36vw,-70vh) rotate(32deg) } 12%{ opacity:1 } 85%{ opacity:1 } 100%{ opacity:0; transform:translate(-30vw,30vh) rotate(32deg) } }
.wp-fl{ position:absolute; inset:0; z-index:8; pointer-events:none; background:var(--r,var(--fildisi-0)); opacity:0; }
.wp-fl.on{ animation:wpFl .55s ease-out forwards; } @keyframes wpFl{ 0%{ opacity:0 } 20%{ opacity:.75 } 100%{ opacity:0 } }
/* tek kart — cam kasa */
.wp-k{ position:absolute; inset:0; z-index:3; opacity:0; perspective:1100px; }
.wp-k.on{ opacity:1; }
.wp-k::before{ content:""; position:absolute; inset:0; background:
  radial-gradient(120% 40% at 50% 104%,color-mix(in srgb,var(--r) 55%,var(--fildisi-0)) 0%,color-mix(in srgb,var(--r) 30%,transparent) 30%,transparent 62%),
  linear-gradient(180deg,var(--gece-0) 0%,var(--gece-1) 48%,var(--gece-2) 78%,var(--alaca) 100%); }
.wp-bm{ position:absolute; left:50%; bottom:0; width:34px; height:62%; margin-left:-17px; transform-origin:50% 100%; transform:scaleY(0);
  background:linear-gradient(to top,var(--fildisi-0) 0%,color-mix(in srgb,var(--r) 70%,transparent) 30%,color-mix(in srgb,var(--r) 15%,transparent) 75%,transparent); filter:blur(5px); opacity:.85; }
.wp-bm::after{ content:""; position:absolute; left:50%; bottom:0; width:120px; height:40px; margin-left:-60px; background:radial-gradient(closest-side,var(--fildisi-0),transparent); }
.wp-k.on .wp-bm{ transition:transform .4s cubic-bezier(.2,.8,.2,1); transform:none; }
.wp-sh{ position:absolute; width:12px; height:12px; background:color-mix(in srgb,var(--r) 50%,transparent); clip-path:polygon(0 0,100% 40%,20% 100%); opacity:0; }
.wp-k.on .wp-sh{ animation:wpSh 6s linear forwards; animation-delay:var(--d); }
@keyframes wpSh{ 0%{ opacity:0; transform:translateY(10px) rotate(0) } 15%{ opacity:1 } 100%{ opacity:.2; transform:translateY(-40px) rotate(120deg) } }
.wp-cs{ position:absolute; left:50%; top:calc(9% + env(safe-area-inset-top,0px)); width:min(62vw,40vh,340px); aspect-ratio:2/3; margin-left:calc(min(62vw,40vh,340px) / -2);
  transform-style:preserve-3d; opacity:0; transform:translateY(-18px) rotateZ(6deg) rotateY(-9deg) scale(.96); }
.wp-k.on .wp-cs{ opacity:1; transform:rotateZ(6deg) rotateY(-9deg); transition:opacity .2s ease,transform .38s cubic-bezier(.2,.8,.2,1); }
.wp-k.on .wp-cs.yuz{ animation:wpY 5s ease-in-out infinite alternate; }
@keyframes wpY{ to{ transform:rotateZ(5deg) rotateY(-5deg) translateY(-6px) } }
.wp-cs::before{ content:""; position:absolute; inset:0; transform:translate3d(9px,9px,-14px); border-radius:5px;
  border:1px solid color-mix(in srgb,var(--altin-0) 38%,transparent); background:linear-gradient(135deg,color-mix(in srgb,var(--altin-0) 16%,transparent),rgba(160,130,110,.08)); }
.wp-gl{ position:absolute; inset:0; border-radius:5px; padding:9px; border:1px solid rgba(255,255,255,.6);
  background:linear-gradient(135deg,rgba(255,255,255,.26),rgba(255,255,255,.06) 38%,rgba(255,255,255,.04) 62%,rgba(255,255,255,.18));
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 24px 60px rgba(0,0,0,.55); }
.wp-gl::after{ content:""; position:absolute; inset:0; border-radius:5px; pointer-events:none;
  background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.22) 42%,transparent 50%); }
.wp-in{ position:relative; width:100%; height:100%; overflow:hidden; background:var(--gece-1); }
.wp-ark{ position:absolute; inset:0; z-index:2; display:none; background:
  radial-gradient(circle at 50% 46%,transparent 0 31%,color-mix(in srgb,var(--altin-1) 55%,transparent) 31.4% 31.9%,transparent 32.3% 34.6%,color-mix(in srgb,var(--altin-1) 35%,transparent) 35% 35.3%,transparent 35.7%),
  radial-gradient(120% 80% at 50% 40%,var(--gece-2),var(--gece-0) 75%); }
.wp-ark::before{ content:""; position:absolute; inset:9%; border:1px solid color-mix(in srgb,var(--altin-1) 60%,transparent); }
.wp-in .wp-ark img{ position:absolute; inset:auto; left:50%; top:46%; width:44%; height:auto; aspect-ratio:1; transform:translate(-50%,-50%); object-fit:contain; }
.wp-in.arka .wp-ark{ display:block; }
.wp-cs.parla .wp-gl{ animation:wpPa .9s ease-in-out infinite alternate; }
@keyframes wpPa{ to{ box-shadow:inset 0 0 0 1px var(--r),0 0 34px color-mix(in srgb,var(--r) 70%,transparent),0 24px 60px rgba(0,0,0,.55) } }
.wp-gl.don{ animation:wpDon .44s var(--e-cik) both; } @keyframes wpDon{ 0%{ transform:scaleX(1) } 50%{ transform:scaleX(0) } 100%{ transform:scaleX(1) } }
.wp-in::after{ content:""; position:absolute; inset:5px; border:1.5px solid rgba(255,255,255,.85); pointer-events:none; }
.wp-in img{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.wp-tx{ position:absolute; z-index:4; left:0; right:0; bottom:calc(68px + env(safe-area-inset-bottom,0px)); padding:12px 22px 12px;
  background:linear-gradient(90deg,rgba(4,6,14,.82) 0%,rgba(4,6,14,.55) 60%,transparent);
  opacity:0; transform:translateX(-24px); transition:opacity .25s .12s,transform .35s .12s cubic-bezier(.2,.8,.2,1); }
.wp-k.acik .wp-tx{ opacity:1; transform:none; }
.wp-tg{ display:inline-flex; align-items:baseline; gap:6px; padding:2px 7px; background:var(--fildisi-1); color:var(--murekkep-1); font-size:12.5px; font-weight:700; border-radius:2px; }
.wp-tg small{ font-size:9px; font-weight:500; color:var(--murekkep-2); }
.wp-nr{ display:flex; align-items:center; gap:12px; margin-top:8px; }
.wp-em{ flex:none; width:46px; height:46px; object-fit:contain; }
.wp-ad{ font-family:var(--serif); font-size:32px; font-weight:700; line-height:1.05; text-shadow:0 2px 14px rgba(0,0,0,.6); }
.wp-st{ display:flex; gap:3px; height:14px; margin-top:6px; }
.wp-st i{ width:13px; height:13px; background:var(--r); clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%); opacity:0; transform:scale(1.8); }
.wp-k.acik .wp-st i{ animation:wpS .3s cubic-bezier(.2,.8,.2,1) forwards; animation-delay:calc(.2s + var(--i) * .06s); }
@keyframes wpS{ to{ opacity:1; transform:none } }
.wp-rl{ display:block; margin-top:8px; font-size:12.5px; color:rgba(255,255,255,.72); }
.wp-yn{ display:inline-block; margin-left:8px; padding:1px 7px; border-radius:2px; background:var(--altin-1); color:var(--murekkep-1); font-size:10.5px; font-weight:800; vertical-align:middle; letter-spacing:.04em; }
.wp-sy{ position:absolute; z-index:4; left:22px; top:calc(16px + env(safe-area-inset-top,0px)); font-size:12px; color:rgba(255,255,255,.55); font-variant-numeric:tabular-nums; }
.wp-dk{ position:absolute; z-index:4; left:0; right:0; bottom:calc(22px + env(safe-area-inset-bottom,0px)); text-align:center; font-size:12px; color:var(--yazi-2); font-weight:600; letter-spacing:.06em; opacity:0; transition:opacity .3s 1s; }
.wp-k.acik .wp-dk{ opacity:1; transition-delay:.4s; animation:wpNf 2.4s 1s ease-in-out infinite; } @keyframes wpNf{ 50%{ opacity:.45 } }
/* sonuç */
.wp-son{ position:absolute; inset:0; z-index:5; display:flex; flex-direction:column; gap:14px; padding:calc(14px + env(safe-area-inset-top,0px)) 0 calc(20px + env(safe-area-inset-bottom,0px)); overflow:hidden;
  background:radial-gradient(90% 50% at 70% 100%,color-mix(in srgb,var(--r) 22%,transparent),transparent 70%),linear-gradient(180deg,var(--gece-0),var(--gece-1) 60%,var(--gece-2)); }
.wp-sh4{ display:flex; align-items:center; justify-content:space-between; padding:0 16px; }
.wp-sh4 h4{ margin:0; display:flex; align-items:center; gap:8px; font:600 var(--f-20,20px)/1 var(--serif); letter-spacing:.02em; color:var(--altin-0); }
.wp-sh4 > div{ display:flex; align-items:center; gap:6px; }
.wp-gb{ min-height:44px; padding:0 14px; border-radius:var(--r-hap); border:1px solid var(--cizgi-acik); background:transparent; color:var(--yazi-1); font:inherit; font-size:13px; cursor:pointer; }
.wp-sh4 h4 .wp-em{ width:22px; height:22px; }
.wp-x{ width:44px; height:44px; display:grid; place-items:center; border:0; background:none; color:var(--yazi-1); cursor:pointer; padding:0; }
.wp-x svg{ width:18px; height:18px; stroke:currentColor; stroke-width:1.6; fill:none; }
.wp-sa{ flex:1; min-height:0; display:grid; place-items:center; }
.wp-g{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:9px 8px; width:min(84%,calc((100dvh - 230px) * .84)); max-width:860px; transform:rotate(-8deg) translateY(-14px); }
.wp-g > :nth-child(even){ transform:translateY(28px); }
.wp-g.bir{ grid-template-columns:minmax(0,230px); justify-content:center; width:auto; }
.wp-g.bir > *{ transform:none; }
.wp-tw{ opacity:0; animation:wpT .4s cubic-bezier(.2,.8,.2,1) forwards; animation-delay:calc(.08s + var(--i) * .06s); }
@keyframes wpT{ from{ opacity:0; translate:40px 0 } to{ opacity:1; translate:0 0 } }
.wp-t{ position:relative; display:flex; align-items:center; width:100%; aspect-ratio:2/1; padding:0 6% 0 0; border:0; border-radius:2px; cursor:pointer; color:#fff; font:inherit; overflow:hidden;
  background:linear-gradient(100deg,var(--gece-1) 0%,var(--gece-2) 55%,var(--gece-3) 100%); box-shadow:inset 0 0 0 1px var(--cizgi-koyu),inset 0 -2px 0 color-mix(in srgb,var(--r) 80%,transparent),0 8px 20px rgba(0,0,0,.4); }
.wp-t[data-n="4"]{ background:var(--nadir-4-zemin); }
.wp-t[data-n="5"]{ background:var(--nadir-5-zemin); }
.wp-te{ flex:1; min-width:0; display:flex; flex-direction:column; align-items:center; gap:3px; padding:0 4px; }
.wp-te .wp-em{ width:36%; max-width:44px; height:auto; aspect-ratio:1; }
.wp-te em{ font-style:normal; font-size:8px; letter-spacing:1px; color:var(--r); line-height:1; }
.wp-te span{ max-width:100%; font-size:9px; font-weight:600; color:rgba(255,255,255,.7); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.wp-tc{ position:relative; flex:none; height:84%; aspect-ratio:2/3; }
.wp-tc::before{ content:""; position:absolute; inset:0; transform:translate(4px,3px); border:1px solid rgba(255,255,255,.35); background:rgba(255,255,255,.08); border-radius:2px; }
.wp-tc i{ position:absolute; inset:0; padding:3px; border:1px solid rgba(255,255,255,.7); border-radius:2px; background:linear-gradient(135deg,rgba(255,255,255,.28),rgba(255,255,255,.06)); }
.wp-tc u{ display:grid; place-items:center; height:100%; text-decoration:none; font-style:normal; font-family:var(--serif,Georgia,serif); font-size:clamp(20px,9vw,44px); line-height:1; color:color-mix(in srgb,var(--r) 55%,#2a3150); background:#111628; }
.wp-t[data-n="4"] .wp-tc u,.wp-t[data-n="5"] .wp-tc u{ font-size:clamp(36px,16vw,72px); color:color-mix(in srgb,var(--r) 40%,#2a3150); }
.wp-tc img{ display:block; width:100%; height:100%; object-fit:cover; outline:1px solid rgba(255,255,255,.75); outline-offset:-3px; }
.wp-t[data-n="4"],.wp-t[data-n="5"]{ padding:0; }
.wp-t[data-n="4"] .wp-tc,.wp-t[data-n="5"] .wp-tc{ position:absolute; inset:3px; height:auto; aspect-ratio:auto; }
.wp-t[data-n="4"] .wp-tc::before,.wp-t[data-n="5"] .wp-tc::before{ display:none; }
.wp-t[data-n="4"] .wp-tc i,.wp-t[data-n="5"] .wp-tc i{ padding:0; border:0; background:none; }
.wp-t[data-n="4"] .wp-tc img,.wp-t[data-n="5"] .wp-tc img{ object-position:50% 28%; outline:0; }
.wp-t[data-n="4"] .wp-te,.wp-t[data-n="5"] .wp-te{ position:absolute; z-index:1; left:0; right:0; bottom:0; flex-direction:row; justify-content:flex-start; gap:5px; padding:16px 8px 6px; background:linear-gradient(transparent,rgba(0,0,0,.6)); }
.wp-t[data-n="4"] .wp-te .wp-em,.wp-t[data-n="5"] .wp-te .wp-em{ width:20px; }
.wp-t[data-n="4"] .wp-te span,.wp-t[data-n="5"] .wp-te span{ color:#fff; }
.wp-t[data-n="5"]{ box-shadow:inset 0 0 0 1.5px var(--nadir-5-cerceve),0 0 16px var(--nadir-5-isik),0 8px 20px rgba(0,0,0,.4); }
.wp-t[data-n="4"]{ box-shadow:inset 0 0 0 1.5px var(--nadir-4-cerceve),0 0 12px var(--nadir-4-isik),0 8px 20px rgba(0,0,0,.4); }
.wp-t s{ position:absolute; z-index:2; right:0; bottom:2px; padding:1px 6px; background:color-mix(in srgb,var(--gece-0) 82%,transparent); color:var(--altin-1); font-size:8.5px; font-weight:700; line-height:13px; text-decoration:none; font-variant-numeric:tabular-nums; }
.wp-iade{ padding:0 16px; margin:-6px 0 0; font-size:12px; color:rgba(255,255,255,.62); }
.wp-iade b{ color:var(--altin-1); font-weight:700; }
.wp-t b{ position:absolute; top:0; right:0; padding:1px 8px 1px 10px; background:var(--altin-1); color:var(--murekkep-1); font-size:8.5px; font-weight:800; line-height:14px; clip-path:polygon(8% 0,100% 0,100% 100%,0 100%); }
.wp-ac{ display:flex; gap:10px; justify-content:center; }
.wp-ac button{ flex:0 1 170px; min-height:48px; border-radius:var(--r-hap); border:1px solid var(--altin-1); background:var(--fildisi-1); color:var(--murekkep-1); font:inherit; font-size:14px; font-weight:700; cursor:pointer; transition:transform var(--t-hizli) var(--e-cik); }
.wp-ac button:active,.wp-gb:active{ transform:scale(.97); }
.wp-ac button.ikinci{ background:transparent; color:var(--yazi-1); border-color:var(--cizgi-acik); }
.wp-zm{ position:absolute; inset:0; z-index:10; display:grid; place-items:center; background:color-mix(in srgb,var(--gece-0) 88%,transparent); padding:24px; }
/* geçmiş (bu cihaz) */
.wp-gc{ position:absolute; inset:0; z-index:11; display:flex; flex-direction:column; gap:10px; padding:calc(14px + env(safe-area-inset-top,0px)) 16px calc(16px + env(safe-area-inset-bottom,0px)); background:var(--gece-0); animation:wpIn var(--t-orta) ease both; }
.wp-gc p{ margin:0; font-size:12px; color:var(--yazi-2); }
.wp-gl2{ flex:1; min-height:0; overflow-y:auto; margin:0; padding:0; list-style:none; border-top:1px solid var(--cizgi-koyu); }
.wp-gl2 li{ display:flex; align-items:center; gap:10px; min-height:44px; padding:0 4px; border-bottom:1px solid var(--cizgi-koyu); font-size:14px; }
.wp-gl2 li b{ flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600; color:var(--r); }
.wp-gl2 li em{ font-style:normal; font-size:11px; letter-spacing:1px; color:var(--r); }
.wp-gl2 li time{ font-size:11px; color:var(--yazi-3); font-variant-numeric:tabular-nums; }
.wp-sf{ display:flex; align-items:center; justify-content:space-between; gap:10px; }
.wp-sf span{ font-size:12px; color:var(--yazi-2); font-variant-numeric:tabular-nums; }
.wp-gb:disabled{ opacity:.4; cursor:default; }
.wp-zm .kc-card, .wp-zm .kv{ width:min(78vw,320px); }
@media (min-width:760px){ .wp-g{ grid-template-columns:repeat(3,minmax(0,1fr)); width:min(100%,calc((100dvh - 200px) * 2.2)); gap:14px 12px; } .wp-g > :nth-child(even){ transform:none; } .wp-g > :nth-child(3n+2){ transform:translateY(40px); } .wp-te span{ font-size:11px; } .wp-cs{ top:14%; width:min(30vw,52vh); margin-left:calc(min(30vw,52vh) / -2); } .wp-tx{ right:auto; width:46%; bottom:auto; top:44%; padding-left:7%; } .wp-ad{ font-size:40px; } }
@media (prefers-reduced-motion:reduce){ .wp *{ animation-duration:.01s !important; transition-duration:.01s !important; } }
`;
document.head.appendChild(css);

window.__lefWarp = async function ({ list, cardEl, again }) {
  const root = document.createElement('div'); root.className = 'wp'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Çekiliş sonucu');
  const top = Math.max(...list.map(k => k.nadirlik));
  root.style.setProperty('--r', RENK[top]);
  root.innerHTML = '<div class="wp-gok"></div><div class="wp-kapi"><i class="wp-kd"></i></div><i class="wp-m"></i><i class="wp-pt"></i><div class="wp-fl"></div><button type="button" class="wp-sk">' + T('Atla') + '</button>';
  document.body.appendChild(root); document.documentElement.classList.add('kc-kilit');
  const urls = await Promise.all(list.map(resim));
  const fl = root.querySelector('.wp-fl'), sk = root.querySelector('.wp-sk');
  const flas = c => { fl.style.setProperty('--r', c); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); };
  // hızlı geçiş: art arda basılırsa (700 ms içinde) kartlar çevrilmiş gelir, her dokunuş bir sonrakine geçer;
  // animasyon arasında gelen dokunuş kaybolmaz, sıradaki adımda sayılır (en fazla 2)
  let atla = false, bitti = false, bekleyen = null, hizli = false, sonTik = 0, birikmis = 0;
  const bekle = ms => new Promise(r => { if (atla || hizli) return r(); if (birikmis) { birikmis--; return r(); } const t = setTimeout(() => { bekleyen = null; r(); }, ms); bekleyen = () => { clearTimeout(t); bekleyen = null; r(); }; });
  const dokun = () => new Promise(r => { if (atla) return r(); if (birikmis) { birikmis--; return r(); } bekleyen = () => { bekleyen = null; r(); }; });
  const tik = () => { const t = performance.now(); if (t - sonTik < 700) hizli = true; sonTik = t; if (bekleyen) bekleyen(); else birikmis = Math.min(2, birikmis + 1); };
  root.addEventListener('click', e => { if (e.target.closest('.wp-sk,.wp-ac,.wp-son,.wp-zm')) return; tik(); });
  sk.addEventListener('click', e => { e.stopPropagation(); atla = true; if (bekleyen) bekleyen(); });
  const key = e => { if (e.key === 'Escape') { const z = root.querySelector('.wp-gc') || root.querySelector('.wp-zm'); if (z) z.remove(); else if (root.querySelector('.wp-son')) kapat(); else { atla = true; if (bekleyen) bekleyen(); } } else if ((e.key === 'Enter' || e.key === ' ') && !root.querySelector('.wp-son')) { e.preventDefault(); tik(); } };
  addEventListener('keydown', key);
  function kapat() { if (bitti) return; bitti = true; removeEventListener('keydown', key); root.classList.add('out'); setTimeout(() => { root.remove(); document.documentElement.classList.remove('kc-kilit'); }, 260); }

  // 1) anahtar deliği ışık kapısı
  const kapi = root.querySelector('.wp-kapi');
  await bekle(80); kapi.classList.add('on'); ses('cekilis.kapi');
  await bekle(820); kapi.remove();
  // 2) kayan yıldız: nadirlik renginde; 5★ mor başlar, son anda altına döner (sunucu sonucuna göre)
  const m = root.querySelector('.wp-m');
  m.style.setProperty('--r', top === 5 ? RENK[4] : RENK[top]); if (top === 5) m.classList.add('bes');
  m.classList.add('on'); ses('cekilis.yildiz');
  await bekle(top === 5 ? 1150 : 950);
  // 3) patlama
  const pt = root.querySelector('.wp-pt'); pt.style.setProperty('--r', RENK[top]); pt.classList.add('on');
  if (top >= 4) flas(top === 5 ? 'var(--altin-0)' : 'var(--nadir-4-yildiz)'); ses('cekilis.patlama');
  await bekle(300);

  // 2) kartlar tek tek (sıra: önce düşük, en sona en nadir — 10'luda)
  const sira = list.map((k, i) => i);
  if (list.length > 1) sira.sort((a, b) => list[a].nadirlik - list[b].nadirlik || a - b);
  for (let j = 0; j < sira.length && !atla; j++) {
    const i = sira[j], k = list[i], n = k.nadirlik;
    const el = document.createElement('div'); el.className = 'wp-k'; el.style.setProperty('--r', RENK[n]);
        const shs = [[14, 30, 0], [82, 22, .4], [76, 58, .8], [20, 64, 1.2]].map(([x, y, d]) => `<i class="wp-sh" style="left:${x}%;top:${y}%;--d:${d}s"></i>`).join('');
    el.innerHTML = `<i class="wp-bm"></i>${shs}<div class="wp-cs"><div class="wp-gl"><div class="wp-in arka">${urls[i] ? `<img alt="" src="${esc(urls[i])}">` : ''}<span class="wp-ark">${EM}</span></div></div></div>
      ${list.length > 1 ? `<div class="wp-sy">${j + 1} / ${list.length}</div>` : ''}
      <div class="wp-tx"><span class="wp-tg">Kart<small></small></span><div class="wp-nr">${EM}<div><div class="wp-ad"></div>
      <div class="wp-st">${Array.from({ length: n }, (_, s) => `<i style="--i:${s}"></i>`).join('')}</div></div></div><span class="wp-rl"></span></div><div class="wp-dk">${T('Devam etmek için dokun')}</div>`;
    el.querySelector('.wp-tg small').textContent = k.donem || '';
    el.querySelector('.wp-ad').textContent = k.ad || '';
    if (k.yeni) el.querySelector('.wp-ad').insertAdjacentHTML('beforeend', '<span class="wp-yn">YENİ</span>');
    el.querySelector('.wp-rl').textContent = k.rol || '';
    root.appendChild(el); void el.offsetWidth;
    // kart arkası görünür iner; 4★/5★ kenarı nadirlik renginde nabız atar, sonra çevrilir
    const cs = el.querySelector('.wp-cs'), gl = el.querySelector('.wp-gl'), inn = el.querySelector('.wp-in');
    el.classList.add('on'); ses('cekilis.kart');
    if (n >= 4) cs.classList.add('parla');
    await bekle(n === 5 ? 900 : n === 4 ? 650 : 380);
    cs.classList.remove('parla');
    if (hizli) inn.classList.remove('arka');
    else { gl.classList.add('don'); ses('kart'); setTimeout(() => inn.classList.remove('arka'), atla ? 0 : 220); }
    await bekle(260);
    inn.classList.remove('arka');
    if (n === 5) flas('var(--altin-0)');
    el.classList.add('acik'); setTimeout(() => cs.classList.add('yuz'), 420); ses(n >= 4 ? 'cekilis.nadir' + n : 'wp' + n);
    await dokun();
    el.remove();
  }
  root.querySelectorAll('.wp-k').forEach(e => e.remove());

  // 3) sonuç
  sk.remove(); root.style.setProperty('--r', RENK[top]);
  const iade = list.reduce((t, k) => t + (Number(k.iade) || 0), 0);
  const toz = list.reduce((t, k) => t + (Number(k.toz) || 0), 0);
  const son = document.createElement('div'); son.className = 'wp-son';
  son.innerHTML = `<div class="wp-sh4"><h4>${EM}${T('Çekiliş sonucu')}</h4><div><button type="button" class="wp-gb">${T('Geçmiş')}</button><button type="button" class="wp-x" aria-label="Kapat"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div></div>${iade > 0 ? `<p class="wp-iade">${T('Kopya kart iadesi')}: <b>+${iade} ${T('puan')}</b>${toz > 0 ? ` · <b>+${toz} ${T('Yıldız Tozu')}</b>` : ''}</p>` : ''}<div class="wp-sa"><div class="wp-g${list.length === 1 ? ' bir' : ''}"></div></div><div class="wp-ac"></div>`;
  son.querySelector('.wp-x').addEventListener('click', kapat);
  son.querySelector('.wp-gb').addEventListener('click', () => gecmisAc(root));
  const g = son.querySelector('.wp-g');
  list.forEach((k, i) => {
    const w = document.createElement('div'); w.className = 'wp-tw'; w.style.setProperty('--i', i);
    const t = document.createElement('button'); t.type = 'button'; t.className = 'wp-t'; t.dataset.n = k.nadirlik;
    t.style.setProperty('--r', RENK[k.nadirlik]);
    t.setAttribute('aria-label', `${k.ad}, ${k.nadirlik} yıldız`);
    t.innerHTML = `<span class="wp-te">${EM}<em>${'★'.repeat(k.nadirlik)}</em><span></span></span><span class="wp-tc"><i>${urls[i] ? `<img alt="" src="${esc(urls[i])}">` : '<u aria-hidden="true"></u>'}</i></span>${k.yeni ? '<b>YENİ</b>' : ''}${k.iade > 0 ? `<s>+${Number(k.iade)}</s>` : ''}`;
    t.querySelector('.wp-te span').textContent = k.ad || '';
    const u = t.querySelector('.wp-tc u'); if (u) u.textContent = String(k.ad || '?').replace(/^[IVXLC]+\.\s*/, '').trim().charAt(0).toLocaleUpperCase('tr');
    t.addEventListener('click', () => { if (!cardEl) return; const z = document.createElement('div'); z.className = 'wp-zm'; z.appendChild(cardEl(k, { yeni: k.yeni })); z.addEventListener('click', () => z.remove()); root.appendChild(z); ses('kart'); });
    w.appendChild(t); g.appendChild(w);
  });
  const ac = son.querySelector('.wp-ac');
  const ok = document.createElement('button'); ok.type = 'button'; ok.className = again ? 'ikinci' : ''; ok.textContent = 'Tamam'; ok.addEventListener('click', kapat); ac.appendChild(ok);
  if (again) { const ag = document.createElement('button'); ag.type = 'button'; ag.textContent = 'Tekrar ×10'; ag.addEventListener('click', () => { kapat(); setTimeout(() => again(10), 320); }); ac.appendChild(ag); }
  root.appendChild(son); ses('ac');
  ok.focus({ preventScroll: true });
};
