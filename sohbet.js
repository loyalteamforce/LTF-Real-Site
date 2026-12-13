/* ============================================================
   SOHBET (oyun tarzı mesaj ekranı) — eski chat.js'in yerini alır
   - LTF siyah-altın tasarım. Solda koyu panel: "Mesajlar" (sohbetler + arkadaşlar), arkada LTF kalkan logosu (crest.webp).
     Sağda fildişi panel: üstte kişinin adı
     ve kısa açıklaması, ortada mesajlar (karşı taraf solda beyaz balonla, sen sağda koyu-altın balonla,
     isimler balonun üstünde, profil fotoğrafları yanda), altta yazı alanı.
   - Çıkartmalar: yazı alanının yanındaki düğme "Çıkartmalar" panelini açar; dokununca gönderilir
     (cikartmalar.js; mesaj olarak "[[c:anahtar]]" saklanır, balonsuz resim olarak görünür).
   - Telefonda: önce liste, kişiye dokununca sohbet tam ekran; ‹ ile listeye dönülür.
   - Sohbette bir kişinin fotoğrafına, adına ya da üstteki adına dokununca sohbet kapanır, o kişinin profili açılır.
   - Sohbet listesinde bir kişiye basılı tut: Sohbeti sabitle · Favorilere ekle · Profili gör (sabitlenenler ve favoriler en üstte).
   - Mesaja basılı tut > Sabitle: sohbetin üstünde ince bir şerit olarak durur (dokununca mesaja gider, × ile kalkar).
   - Açılış: profildeki "Sohbet" düğmesi (lef-open-inbox), arkadaşının profilindeki "Mesaj" düğmesi,
     üstten çıkan "yeni mesaj" bildirimi (yukarı kaydırınca kapanır). window.__lefChat.open(kişiId) ile de açılır.
   - Okunmamışlar bu cihazda tutulur; friends.js'teki rozetler için __lefUnread / __lefUnreadMap ve 'lef-unread' korunur.
   - Herkes herkese yazabilir. Arkadaşın olmayan birinden gelen ve henüz yanıtlamadığın sohbetler "Mesaj istekleri" bölümünde durur
     (yanıtlarsan normal sohbete geçer, "Sil" bu cihazda gizler). Arkadaş olmayana, o yanıtlayana kadar en fazla 3 mesaj (veritabanı: mesaj_izinli).
   - config.js bu dosyayı kendisi yükler.
   ============================================================ */
import { supabase, FUNCTIONS_URL } from './config.js';
import * as CK from './cikartmalar.js';

(async function main() {
  let uid = null;
  try { const s = await supabase.auth.getSession(); uid = s.data.session && s.data.session.user.id; } catch (_) {}
  if (!uid) return;
  const BASE = FUNCTIONS_URL.replace('/functions/v1', '') + '/storage/v1/object/public/';
  const AY = (k, d) => { try { const o = JSON.parse(localStorage.getItem('lefAyar') || '{}'); return o && k in o ? o[k] : d; } catch (_) { return d; } };   // Ayarlar (ayarlar.js)
  const safe = u => (typeof u === 'string' && u.indexOf(BASE) === 0) ? u : null;
  const nameOf = p => (p && (p.display_name || p.username)) || 'Üye';
  const hhmm = t => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  const dayOf = t => { const d = new Date(t), n = new Date(); const a = new Date(d.getFullYear(), d.getMonth(), d.getDate()), b = new Date(n.getFullYear(), n.getMonth(), n.getDate()); const k = Math.round((b - a) / 864e5); return k === 0 ? 'Bugün' : k === 1 ? 'Dün' : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }); };
  const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  /* ---------- CSS ---------- */
  const css = document.createElement('style');
  const CREST = new URL('./crest.webp', import.meta.url).href;
  css.textContent = `
.sh{ position:fixed; inset:0; z-index:70; display:none; align-items:center; justify-content:center; padding:16px;
  background:rgba(6,7,12,.6); -webkit-backdrop-filter:blur(14px) saturate(1.1); backdrop-filter:blur(14px) saturate(1.1); }
.sh.on{ display:flex; animation:shIn .28s ease both; }
@keyframes shIn{ from{ opacity:0; } }
.sh-box{ position:relative; display:flex; width:min(980px,100%); height:min(580px,calc(100dvh - 32px)); border-radius:18px; overflow:hidden;
  box-shadow:0 30px 80px -20px color-mix(in srgb,var(--gece-0) 85%,transparent),0 0 0 1px color-mix(in srgb,var(--fildisi-1) 8%,transparent); animation:shBox .38s cubic-bezier(.2,.9,.25,1) both; font-family:inherit; }
@keyframes shBox{ from{ opacity:0; transform:translateY(16px) scale(.985); } }
/* sol panel: LTF siyah-altın, arkada kalkan logomuz */
.sh-l{ position:relative; flex:0 0 33%; min-width:0; display:flex; flex-direction:column; background:linear-gradient(180deg,var(--gece-2),var(--gece-1)); color:var(--yazi-1); overflow:hidden;
  border-right:1px solid color-mix(in srgb,var(--altin-2) 25%,transparent); }
.sh-l::before{ content:""; position:absolute; left:50%; top:56%; width:74%; aspect-ratio:1; transform:translate(-50%,-50%); opacity:.07; pointer-events:none;
  background:url("${CREST}") center/contain no-repeat; filter:grayscale(1) brightness(1.6); }
.sh-l::after{ content:none; }
.sh-lh{ position:relative; display:flex; align-items:center; gap:10px; margin:20px 18px 12px; font-size:17px; font-weight:700; letter-spacing:.04em; color:var(--altin-0); }
.sh-lh::before{ content:""; flex:none; width:26px; height:26px; background:url("${CREST}") center/contain no-repeat; }
.sh-lh::after{ content:none; }
.sh-q{ position:relative; margin:0 18px 10px; }
.sh-q input{ width:100%; height:36px; padding:0 14px; border-radius:999px; border:1px solid color-mix(in srgb,var(--altin-2) 25%,transparent); background:color-mix(in srgb,var(--fildisi-1) 5%,transparent); color:var(--yazi-1); font:inherit; font-size:13px; outline:none; }
.sh-q input:focus{ border-color:color-mix(in srgb,var(--altin-2) 70%,transparent); }
.sh-list{ position:relative; flex:1; overflow:auto; padding:2px 14px 18px; }
.sh-sec{ margin:14px 6px 6px; font-size:11px; letter-spacing:.16em; text-transform:uppercase; color:color-mix(in srgb,var(--altin-2) 65%,transparent); }
.sh-row{ position:relative; width:100%; display:flex; align-items:center; gap:12px; margin-bottom:6px; padding:9px 12px; border:1px solid transparent; border-radius:14px;
  background:transparent; color:var(--yazi-1); font:inherit; text-align:left; cursor:pointer; transition:background .15s,border-color .15s; }
.sh-row:hover{ background:color-mix(in srgb,var(--fildisi-1) 6%,transparent); }
.sh-row.on{ background:linear-gradient(90deg,color-mix(in srgb,var(--altin-2) 20%,transparent),color-mix(in srgb,var(--altin-2) 4%,transparent)); border-color:color-mix(in srgb,var(--altin-2) 55%,transparent); box-shadow:inset 3px 0 0 var(--altin-2); }
.sh-row:focus-visible{ outline:2px solid var(--altin-2); outline-offset:2px; }
.sh-av{ position:relative; flex:none; width:44px; height:44px; border-radius:50%; overflow:hidden; background:linear-gradient(160deg,var(--murekkep-2),var(--gece-3)); display:grid; place-items:center; font-weight:700; color:var(--altin-0); font-size:17px; }
.sh-av img{ width:100%; height:100%; object-fit:cover; display:block; }
.sh-row .sh-av{ box-shadow:0 0 0 2px color-mix(in srgb,var(--altin-2) 45%,transparent); }
.sh-row.on .sh-av{ box-shadow:0 0 0 2px var(--altin-2); }
.sh-row .sh-tx{ flex:1; min-width:0; }
.sh-row b{ display:block; font-size:15px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.sh-row em{ display:block; margin-top:2px; font-style:normal; font-size:13px; color:color-mix(in srgb,var(--fildisi-1) 50%,transparent); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.sh-row.on em{ color:color-mix(in srgb,var(--altin-0) 75%,transparent); }
.sh-row .sh-chev{ flex:none; width:8px; height:8px; border-right:2px solid color-mix(in srgb,var(--altin-2) 80%,transparent); border-top:2px solid color-mix(in srgb,var(--altin-2) 80%,transparent); transform:rotate(45deg); }
.sh-row .sh-dot{ position:absolute; left:38px; top:3px; width:22px; height:14px; border-radius:7px 7px 7px 2px; background:var(--altin-2); box-shadow:0 0 0 2px var(--gece-0),0 0 8px color-mix(in srgb,var(--altin-2) 80%,transparent); display:grid; place-items:center; }
.sh-row .sh-dot::before{ content:'•••'; font-size:8px; letter-spacing:-1px; line-height:1; color:#2b2311; }
.sh-typ{ display:inline-flex; gap:5px; padding:12px 14px; border-radius:16px 16px 16px 4px; background:var(--fildisi-1); box-shadow:0 4px 12px -6px rgba(60,45,10,.25); }
.sh-typ i{ width:7px; height:7px; border-radius:50%; background:var(--murekkep-2); animation:shTyp 1.2s ease-in-out infinite; } .sh-typ i:nth-child(2){ animation-delay:.2s } .sh-typ i:nth-child(3){ animation-delay:.4s }
@keyframes shTyp{ 0%,60%,100%{ opacity:.3; transform:translateY(0); } 30%{ opacity:1; transform:translateY(-3px); } }
.sh-row[aria-expanded="true"] .sh-chev{ transform:rotate(135deg); margin-top:-4px; }
.sh-grp{ margin-bottom:6px; } .sh-grp .sh-row{ margin-bottom:4px; }
.sh-sub{ display:flex; flex-direction:column; gap:4px; padding:0 0 4px 10px; animation:shSub .25s ease both; }
@keyframes shSub{ from{ opacity:0; transform:translateY(-6px); } }
.sh-si{ display:flex; align-items:center; gap:8px; width:100%; padding:8px 12px; border-radius:10px; border:1px solid color-mix(in srgb,var(--altin-2) 25%,transparent); background:color-mix(in srgb,var(--fildisi-1) 3%,transparent);
  color:color-mix(in srgb,var(--fildisi-1) 60%,transparent); font:inherit; font-size:13px; text-align:left; cursor:pointer; }
.sh-si span{ min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.sh-si.on{ background:var(--fildisi-1); color:var(--murekkep-1); border-color:var(--fildisi-1); font-weight:600; }
.sh-si .sh-ok{ flex:none; width:10px; height:6px; border-left:2px solid currentColor; border-bottom:2px solid currentColor; transform:rotate(-45deg) translateY(-2px); }
.sh-si:focus-visible,.sh-fb:focus-visible,.sh-fo:focus-visible,.sh-fa:focus-visible{ outline:2px solid var(--altin-2); outline-offset:2px; }
.sh-m.sh-hl .sh-b{ animation:shHl 1.4s ease; } @keyframes shHl{ 0%,40%{ box-shadow:0 0 0 3px var(--altin-2); } }
.sh-fb{ position:relative; display:flex; align-items:center; gap:10px; margin:6px 18px 16px; padding:0; border:0; background:none; color:var(--altin-0); font:inherit; font-size:15px; cursor:pointer; align-self:flex-start; }
.sh-fb i{ width:34px; height:34px; border-radius:50%; background:#f4f0e7 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M4 5h16l-6 8v5l-4 2v-7z' fill='none' stroke='%231d1b16' stroke-width='2' stroke-linejoin='round'/%3E%3C/svg%3E") center/18px no-repeat; }
.sh-fb.act i{ background-color:var(--altin-2); box-shadow:0 0 10px color-mix(in srgb,var(--altin-2) 80%,transparent); }
.sh-fd{ position:absolute; inset:0; z-index:6; display:none; place-items:center; padding:16px; background:rgba(6,7,12,.55); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px); }
.sh-fd.on{ display:grid; animation:shIn .2s both; }
.sh-fc{ width:min(640px,100%); max-height:100%; display:flex; flex-direction:column; border-radius:18px; overflow:hidden; background:linear-gradient(180deg,var(--fildisi-1),#e6dfd0); color:var(--murekkep-1);
  box-shadow:0 30px 60px -20px color-mix(in srgb,var(--gece-0) 80%,transparent),0 0 0 1px color-mix(in srgb,var(--altin-2) 50%,transparent); animation:shBox .3s cubic-bezier(.2,.9,.25,1) both; }
.sh-fc header{ display:flex; align-items:center; margin:16px 20px 0; padding-bottom:10px; border-bottom:1px solid color-mix(in srgb,var(--altin-2) 50%,transparent); }
.sh-fc header b{ flex:1; font-size:20px; }
.sh-fbody{ overflow:auto; padding:6px 20px 16px; } .sh-fbody p{ margin:14px 0 8px; font-size:14px; font-weight:600; color:#5a4f3a; }
.sh-fg{ display:grid; grid-template-columns:repeat(2,1fr); gap:8px; padding-left:16px; }
.sh-fo{ display:flex; align-items:center; justify-content:space-between; gap:8px; padding:9px 12px; border-radius:8px; border:1px solid rgba(120,95,40,.2); background:var(--fildisi-1); color:var(--murekkep-1); font:inherit; font-size:14px; cursor:pointer; }
.sh-fo i{ flex:none; width:16px; height:16px; border-radius:3px; border:1.5px solid #a99c80; background:#f1ece0; }
.sh-fo[aria-pressed="true"]{ border-color:#b8902f; } .sh-fo[aria-pressed="true"] i{ background:#d4af37 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3 8l3 3 7-7' fill='none' stroke='%231e1606' stroke-width='2.2'/%3E%3C/svg%3E") center/12px no-repeat; border-color:#b8902f; }
.sh-fc footer{ display:flex; justify-content:center; gap:14px; padding:14px 20px; background:var(--gece-2); }
.sh-fa{ flex:0 1 220px; display:flex; align-items:center; justify-content:center; gap:10px; height:42px; border-radius:21px; border:0; background:var(--fildisi-1); color:var(--murekkep-1); font:inherit; font-size:15px; font-weight:600; cursor:pointer; }
.sh-fa i{ display:grid; place-items:center; width:22px; height:22px; border-radius:50%; background:var(--gece-2); color:var(--yazi-1); font-style:normal; font-size:12px; }
.sh-fa[data-a="ok"]{ background:linear-gradient(180deg,var(--altin-1),var(--altin-2)); color:var(--murekkep-1); }
@media (max-width:700px){ .sh-fg{ grid-template-columns:1fr; padding-left:6px; } }
.sh-empty{ padding:14px 6px; font-size:13px; color:color-mix(in srgb,var(--fildisi-1) 50%,transparent); line-height:1.5; }
/* sağ panel: fildişi */
.sh-r{ position:relative; flex:1; min-width:0; display:flex; flex-direction:column; color:var(--murekkep-1); background:linear-gradient(180deg,var(--fildisi-1),#e6dfd0); }
.sh-rh{ position:relative; display:flex; align-items:center; gap:10px; margin:16px 22px 0; padding-bottom:10px; min-height:44px; }
.sh-rh::after{ content:""; position:absolute; left:0; right:0; bottom:0; height:1px; background:color-mix(in srgb,var(--gece-0) 10%,transparent); }
.sh-rh .sh-back{ display:none; }
.sh-rh div{ flex:1; min-width:0; }
.sh-go{ cursor:pointer; } .sh-who{ border-radius:8px; } .sh-who:hover b{ text-decoration:underline; text-underline-offset:3px; }
.sh-m .sh-av.sh-go:hover{ box-shadow:0 0 0 2px var(--altin-2),0 3px 8px color-mix(in srgb,var(--gece-0) 18%,transparent); } .sh-m .sh-n.sh-go:hover{ color:#5a4f3a; text-decoration:underline; }
.sh-go:focus-visible{ outline:2px solid var(--altin-2); outline-offset:2px; }
.sh-rh b{ display:block; font-size:19px; font-weight:700; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.sh-rh small{ display:block; margin-top:2px; font-size:13px; color:var(--murekkep-2); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.sh-x{ flex:none; position:relative; width:38px; height:38px; border-radius:50%; border:1px solid color-mix(in srgb,var(--gece-0) 12%,transparent); background:color-mix(in srgb,var(--fildisi-1) 60%,transparent); cursor:pointer; color:#3a3428; }
.sh-x::before,.sh-x::after{ content:""; position:absolute; left:11px; right:11px; top:50%; height:2px; margin-top:-1px; border-radius:1px; background:currentColor; transform:rotate(45deg); }
.sh-x::after{ transform:rotate(-45deg); }
.sh-x:hover{ background:var(--fildisi-1); } .sh-x:focus-visible,.sh-back:focus-visible{ outline:2px solid var(--altin-2); outline-offset:2px; }
.sh-log{ flex:1; overflow:auto; padding:14px 22px 8px; scroll-behavior:smooth; }
.sh-log::-webkit-scrollbar{ width:6px; } .sh-log::-webkit-scrollbar-thumb{ background:rgba(120,95,40,.35); border-radius:3px; }
.sh-day{ display:flex; align-items:center; gap:10px; margin:12px 0; font-size:11px; letter-spacing:.14em; color:var(--murekkep-2); }
.sh-day::before,.sh-day::after{ content:""; flex:1; height:1px; background:rgba(120,95,40,.2); }
.sh-m{ display:flex; align-items:flex-end; gap:10px; margin:0 0 12px; animation:shM .32s cubic-bezier(.2,.9,.25,1) both; }
@keyframes shM{ from{ opacity:0; transform:translateY(8px); } }
.sh-m .sh-av{ width:40px; height:40px; box-shadow:0 0 0 2px var(--fildisi-1),0 3px 8px color-mix(in srgb,var(--gece-0) 18%,transparent); }
.sh-m > div{ min-width:0; max-width:min(72%,460px); }
.sh-m .sh-n{ display:block; margin:0 0 4px 12px; font-size:12px; font-weight:600; color:var(--murekkep-2); }
.sh-b{ position:relative; display:inline-block; padding:9px 14px; border-radius:16px 16px 16px 4px; background:var(--fildisi-1); font-size:15px; line-height:1.45; color:var(--murekkep-1); white-space:pre-wrap; word-break:break-word;
  box-shadow:0 1px 0 color-mix(in srgb,var(--gece-0) 6%,transparent),0 4px 12px -6px rgba(60,45,10,.25); }
.sh-m.me{ flex-direction:row-reverse; }
.sh-m.me > div{ text-align:right; }
.sh-m.me .sh-n{ margin:0 12px 4px 0; }
.sh-m.me .sh-b{ border-radius:16px 16px 4px 16px; background:linear-gradient(160deg,var(--gece-3),var(--gece-2)); color:var(--altin-0); text-align:left; box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--altin-2) 35%,transparent),0 4px 12px -6px color-mix(in srgb,var(--gece-0) 45%,transparent); }
.sh-m.cont{ margin-top:-6px; } .sh-m.cont .sh-av{ visibility:hidden; height:0; } .sh-m.cont .sh-n{ display:none; }
.sh-stk{ display:block; width:118px; height:auto; filter:drop-shadow(0 4px 6px color-mix(in srgb,var(--gece-0) 18%,transparent)); }
.sh-m.me .sh-stk{ margin-left:auto; }
.sh-stk.tall{ width:auto; height:170px; max-width:150px; object-fit:contain; }   /* dikey resim çıkartmalar (Okul paketi) */
.sh-t{ display:block; margin:3px 10px 0; font-size:10.5px; color:#a49a86; }
.sh-m.pend .sh-b,.sh-m.pend .sh-stk{ opacity:.55; }
.sh-m.fail .sh-b{ box-shadow:0 0 0 2px #d33; cursor:pointer; }
.sh-hello{ height:100%; display:grid; place-items:center; text-align:center; color:var(--murekkep-2); font-size:14px; }
/* alt kısım */
.sh-m > div{ position:relative; }
.sh-rb{ position:absolute; top:22px; right:-34px; width:28px; height:28px; border-radius:50%; border:1px solid rgba(120,95,40,.25); background:var(--fildisi-1); color:#5a4f3a; font-size:14px; cursor:pointer; opacity:0; transition:opacity .15s; }
.sh-m.me .sh-rb{ right:auto; left:-34px; }
.sh-m:hover .sh-rb,.sh-rb:focus-visible{ opacity:1; } @media (hover:none){ .sh-rb{ display:none; } }
.sh-al{ display:block; max-width:100%; margin:0 0 4px; padding:6px 10px; border:0; border-left:3px solid var(--altin-2); border-radius:8px; background:rgba(120,95,40,.12); text-align:left; font:inherit; cursor:pointer; }
.sh-m.me .sh-al{ margin-left:auto; }
.sh-al b{ display:block; font-size:12px; color:var(--altin-2); } .sh-al span{ display:block; font-size:13px; color:#5a4f3a; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:260px; }
.sh-rp{ display:flex; align-items:center; gap:10px; margin:0 22px; padding:8px 10px 8px 12px; border-left:3px solid var(--altin-2); border-radius:10px 10px 0 0; background:rgba(120,95,40,.1); animation:shSub .2s ease both; }
.sh-rp[hidden]{ display:none; } .sh-rp div{ flex:1; min-width:0; } .sh-rp b{ display:block; font-size:12px; color:var(--altin-2); }
.sh-rp span{ display:block; font-size:13px; color:#5a4f3a; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.sh-rx{ flex:none; width:28px; height:28px; border-radius:50%; border:0; background:color-mix(in srgb,var(--gece-0) 8%,transparent); cursor:pointer; color:#3a3428; }
@media (max-width:700px){ .sh-rp{ margin:0 14px; } }
.sh-f{ position:relative; display:flex; align-items:center; gap:8px; margin:0 22px; padding:12px 0 16px; border-top:1px solid rgba(120,95,40,.2); }
.sh-f textarea{ flex:1; min-width:0; height:42px; max-height:110px; padding:10px 16px; border-radius:21px; border:1px solid rgba(120,95,40,.25); background:var(--fildisi-1); color:var(--murekkep-1);
  font:inherit; font-size:15px; resize:none; outline:none; }
.sh-f textarea:focus{ border-color:var(--altin-2); background:var(--fildisi-1); }
.sh-ib{ flex:none; width:42px; height:42px; display:grid; place-items:center; border-radius:50%; border:1px solid rgba(120,95,40,.25); background:var(--fildisi-1); color:#5a4f3a; cursor:pointer; }
.sh-ib:hover{ background:var(--fildisi-1); } .sh-ib[aria-expanded="true"]{ background:var(--gece-2); color:var(--altin-2); border-color:var(--gece-2); }
.sh-ib svg{ width:22px; height:22px; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; stroke-linejoin:round; }
.sh-send{ flex:none; height:42px; padding:0 20px; border-radius:21px; border:0; background:linear-gradient(180deg,var(--altin-1),var(--altin-2)); color:var(--murekkep-1); font:inherit; font-size:15px; font-weight:700; cursor:pointer;
  box-shadow:0 4px 12px -4px color-mix(in srgb,var(--altin-2) 70%,transparent); }
.sh-send:hover{ filter:brightness(1.06); } .sh-send:disabled{ opacity:.45; cursor:default; box-shadow:none; }
.sh-ib:focus-visible,.sh-send:focus-visible,.sh-f textarea:focus-visible{ outline:2px solid var(--altin-2); outline-offset:2px; }
.sh-err{ margin:0 22px; min-height:0; font-size:12px; color:#b42318; }
.sh-note{ margin:0 22px 16px; padding:12px 14px; border-radius:12px; background:rgba(120,95,40,.1); font-size:13px; color:#5a4f3a; }
/* çıkartmalar */
.sh-ck{ position:absolute; left:22px; right:22px; bottom:76px; z-index:3; display:none; flex-direction:column; max-height:min(300px,60%); border-radius:16px; background:var(--gece-2); color:var(--yazi-1);
  border:1px solid color-mix(in srgb,var(--altin-2) 30%,transparent); box-shadow:0 18px 40px -12px color-mix(in srgb,var(--gece-0) 60%,transparent); animation:shCk .22s cubic-bezier(.2,.9,.25,1) both; }
.sh-ck.on{ display:flex; }
@keyframes shCk{ from{ opacity:0; transform:translateY(10px); } }
.sh-ckh{ display:flex; align-items:center; gap:6px; padding:10px 12px 8px; border-bottom:1px solid color-mix(in srgb,var(--altin-2) 20%,transparent); }
.sh-ckh b{ flex:1; font-size:14px; font-weight:700; letter-spacing:.04em; color:var(--altin-0); }
.sh-ckh button{ padding:5px 12px; border-radius:999px; border:1px solid color-mix(in srgb,var(--altin-2) 30%,transparent); background:transparent; color:var(--yazi-1); font:inherit; font-size:12px; cursor:pointer; }
.sh-ckh button[aria-pressed="true"]{ background:var(--altin-2); border-color:var(--altin-2); color:var(--murekkep-1); }
.sh-ckg{ overflow:auto; padding:10px; display:grid; grid-template-columns:repeat(auto-fill,minmax(78px,1fr)); gap:8px; }
.sh-ckg button{ padding:4px; border-radius:12px; border:1px solid transparent; background:color-mix(in srgb,var(--fildisi-1) 4%,transparent); cursor:pointer; transition:transform .15s,background .15s; }
.sh-ckg button:hover{ background:color-mix(in srgb,var(--altin-2) 14%,transparent); transform:translateY(-2px) scale(1.04); }
.sh-ckg button:focus-visible{ outline:2px solid var(--altin-2); }
.sh-ckg img{ width:100%; aspect-ratio:1; object-fit:contain; display:block; }
.sh-ckh{ overflow-x:auto; overflow-y:hidden; scrollbar-width:none; padding-top:14px; } .sh-ckh::-webkit-scrollbar{ display:none; } .sh-ckh button{ flex:none; position:relative; }
.sh-ckh button.yeni::after{ content:"YENİ"; position:absolute; top:-7px; right:-6px; padding:1px 4px; border-radius:6px; background:#ff4d6d; color:var(--yazi-1); font-size:8px; font-weight:800; letter-spacing:.04em; }
@media (max-width:700px){ .sh-ckh b{ display:none; } }
.sh-ckg.emo{ grid-template-columns:repeat(auto-fill,minmax(42px,1fr)); gap:2px; }
.sh-ckg.emo button{ padding:4px 0; background:none; font-size:27px; line-height:1.25; font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif; }
.sh-ckg.emo button:hover{ background:color-mix(in srgb,var(--altin-2) 14%,transparent); transform:scale(1.15); }
.sh-emt{ grid-column:1/-1; margin:6px 4px 2px; font-size:11px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--altin-2); }
.sh-b.big{ padding:0 2px; background:none !important; box-shadow:none !important; font-size:46px; line-height:1.15; }
.sh-t{ display:flex; align-items:center; gap:4px; } .sh-m.me .sh-t{ justify-content:flex-end; }
.sh-tk{ flex:none; width:17px; height:10px; fill:none; stroke:#b3a993; stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round; transition:stroke .3s; }
.sh-tk.ok{ stroke:var(--altin-2); }
.sh-seen{ display:flex; justify-content:flex-end; margin:3px 6px 0; animation:shSeen .35s cubic-bezier(.3,1.5,.5,1) both; }
.sh-seen .sh-av{ width:16px !important; height:16px !important; font-size:8px; box-shadow:0 0 0 1.5px var(--fildisi-1),0 1px 3px color-mix(in srgb,var(--gece-0) 20%,transparent) !important; visibility:visible !important; }
@keyframes shSeen{ from{ opacity:0; transform:translateY(-4px) scale(.6); } }
/* üstten yeni mesaj bildirimi */
.sh-toast{ position:fixed; z-index:75; top:calc(12px + env(safe-area-inset-top,0px)); left:50%; width:min(360px,calc(100% - 24px)); transform:translate(-50%,-140%);
  display:flex; align-items:center; gap:12px; padding:10px 14px; border-radius:16px; background:var(--gece-2); color:var(--yazi-1); border:1px solid color-mix(in srgb,var(--altin-2) 40%,transparent);
  box-shadow:0 18px 40px -14px color-mix(in srgb,var(--gece-0) 80%,transparent); cursor:pointer; transition:transform .35s cubic-bezier(.2,.9,.25,1); }
.sh-toast.on{ transform:translate(-50%,0); }
.sh-toast{ touch-action:none; -webkit-user-select:none; user-select:none; } .sh-toast.drag{ transition:none; }
.sh-toast small{ display:block; font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:var(--altin-2); }
.sh-toast b{ display:block; font-size:14px; } .sh-toast em{ display:block; font-style:normal; font-size:13px; color:color-mix(in srgb,var(--fildisi-1) 60%,transparent); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:240px; }
/* telefon */
@media (max-width:700px){
  .sh{ padding:0; }
  .sh-box{ width:100%; height:100dvh; border-radius:0; }
  .sh-l{ flex:1 0 100%; padding-top:env(safe-area-inset-top,0px); }
  .sh-r{ position:absolute; inset:0; transform:translateX(100%); transition:transform .32s cubic-bezier(.2,.9,.25,1); padding-top:env(safe-area-inset-top,0px); padding-bottom:env(safe-area-inset-bottom,0px); }
  .sh-box.chat .sh-r{ transform:none; }
  .sh-rh{ margin:12px 14px 0; } .sh-log{ padding:12px 14px 8px; } .sh-box{ border-radius:0; box-shadow:none; } .sh-f{ margin:0 14px; } .sh-ck{ left:14px; right:14px; } .sh-err,.sh-note{ margin-left:14px; margin-right:14px; }
  .sh-rh .sh-back{ display:grid; place-items:center; flex:none; width:36px; height:36px; margin-left:-6px; border:0; background:transparent; color:#3a3428; font-size:28px; line-height:1; cursor:pointer; }
  .sh-l .sh-x{ position:absolute; z-index:2; top:calc(14px + env(safe-area-inset-top,0px)); right:12px; color:var(--altin-0); background:color-mix(in srgb,var(--fildisi-1) 8%,transparent); border-color:color-mix(in srgb,var(--altin-2) 30%,transparent); }
  .sh-lh{ margin-right:60px; }
  .sh-m > div{ max-width:78%; } .sh-m .sh-av{ width:42px; height:42px; }
}
@media (min-width:701px){ .sh-l .sh-x{ display:none; } }
@media (prefers-reduced-motion:reduce){ .sh.on,.sh-box,.sh-m,.sh-ck,.sh-r,.sh-toast{ animation:none; transition:none; } }
`;
  css.textContent += `
.sh-tl{ font-weight:600; color:var(--murekkep-2); } .sh-tl.ok{ color:var(--altin-2); }
.sh-ed{ font-style:italic; opacity:.85; }
@media (hover:none){ .sh-b,.sh-stk{ -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; } }
.sh-m.sec .sh-b,.sh-m.sec .sh-stk{ visibility:hidden; }
.sh-mnkl{ position:fixed; z-index:81; pointer-events:none; }
.sh-mnkl .sh-m{ display:block; margin:0; animation:none; } .sh-mnkl .sh-m > div{ max-width:none; }
.sh-mnkl .sh-b,.sh-mnkl .sh-stk{ animation:shKl .25s cubic-bezier(.3,1.4,.5,1) both; }
.sh-mnkl .sh-b{ box-shadow:0 0 0 2px var(--altin-2),0 14px 30px -8px color-mix(in srgb,var(--gece-0) 60%,transparent) !important; }
@keyframes shKl{ to{ transform:scale(1.04); } }
.sh-m.silin{ animation:shSilin .28s cubic-bezier(.4,0,.6,1) forwards; overflow:hidden; }
@keyframes shSilin{ to{ opacity:0; transform:scale(.8); max-height:0; margin:0; } }
.sh-mb{ position:absolute; top:22px; right:-66px; width:28px; height:28px; border-radius:50%; border:1px solid rgba(120,95,40,.25); background:var(--fildisi-1); color:#5a4f3a; font-size:15px; line-height:1; cursor:pointer; opacity:0; transition:opacity .15s; }
.sh-m.me .sh-mb{ right:auto; left:-66px; }
.sh-m:hover .sh-mb,.sh-mb:focus-visible{ opacity:1; } @media (hover:none){ .sh-mb{ display:none; } }
/* basılı tutunca açılan menü: sohbetin siyah-altın teması */
.sh-mn{ position:fixed; inset:0; z-index:80; background:rgba(8,8,12,.38); -webkit-backdrop-filter:blur(3px); backdrop-filter:blur(3px); animation:shIn .18s ease both; }
.sh-mnk{ position:fixed; z-index:82; width:228px; padding:6px; border-radius:18px; background:linear-gradient(180deg,var(--gece-2),var(--gece-1)); border:1px solid color-mix(in srgb,var(--altin-2) 38%,transparent);
  box-shadow:0 22px 50px -14px color-mix(in srgb,var(--gece-0) 75%,transparent),inset 0 1px 0 color-mix(in srgb,var(--fildisi-1) 5%,transparent); animation:shMn .22s cubic-bezier(.2,1.25,.4,1) both; }
@keyframes shMn{ from{ opacity:0; transform:scale(.86); } }
.sh-mnh{ display:flex; align-items:center; gap:6px; padding:8px 12px 9px; margin-bottom:4px; border-bottom:1px solid color-mix(in srgb,var(--altin-2) 16%,transparent); font-size:12px; color:#a49a86; }
.sh-mnh .sh-tk{ width:16px; }
.sh-mni{ display:flex; align-items:center; gap:12px; width:100%; padding:11px 12px; border:0; border-radius:12px; background:transparent; color:var(--altin-0); font:inherit; font-size:15px; font-weight:600; text-align:left; cursor:pointer; transition:background .12s; }
.sh-mni svg{ flex:none; width:20px; height:20px; fill:none; stroke:var(--altin-2); stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.sh-mni:hover,.sh-mni:focus-visible{ background:color-mix(in srgb,var(--altin-2) 13%,transparent); outline:none; }
.sh-mni:active{ transform:scale(.98); }
.sh-mnc{ height:1px; margin:4px 10px; background:color-mix(in srgb,var(--altin-2) 16%,transparent); }
.sh-row .sh-ri{ flex:none; display:flex; align-items:center; gap:4px; margin-left:auto; color:var(--altin-2); }
.sh-row .sh-ri svg{ width:14px; height:14px; fill:none; stroke:var(--altin-2); stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }
.sh-row .sh-ri .fv{ fill:var(--altin-2); }
.sh-row.uzun{ transform:scale(.98); background:color-mix(in srgb,var(--altin-2) 10%,transparent); transition:transform .15s,background .15s; }
.sh-pb{ display:flex; align-items:center; gap:10px; margin:8px 22px 0; padding:7px 8px 7px 12px; border-radius:12px; border:1px solid color-mix(in srgb,var(--altin-2) 30%,transparent); background:color-mix(in srgb,var(--altin-2) 8%,transparent); cursor:pointer; min-height:0; }
.sh-pb[hidden]{ display:none; }
.sh-row,.sh-row *,.sh-ist,.sh-pb,.sh-mn,.sh-mnk{ -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; -webkit-tap-highlight-color:transparent; }
@media (hover:none){ .sh-m,.sh-m *{ -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; -webkit-tap-highlight-color:transparent; } }
.sh-ist{ display:flex; align-items:center; gap:12px; width:calc(100% - 16px); margin:4px 8px 6px; padding:12px 14px; border:1px solid color-mix(in srgb,var(--altin-2) 25%,transparent); border-radius:14px; background:color-mix(in srgb,var(--altin-2) 7%,transparent); color:inherit; font:inherit; font-size:14px; font-weight:600; cursor:pointer; text-align:left; }
.sh-ist svg{ flex:none; width:20px; height:20px; fill:none; stroke:var(--altin-2); stroke-width:1.8; stroke-linejoin:round; }
.sh-ist span{ flex:1; } .sh-ist b{ min-width:22px; height:22px; padding:0 6px; border-radius:11px; background:var(--altin-2); color:var(--murekkep-1); font-size:12px; line-height:22px; text-align:center; }
.sh-ist i{ width:8px; height:8px; border-right:2px solid currentColor; border-bottom:2px solid currentColor; transform:rotate(45deg); opacity:.6; transition:transform .2s; margin:0 4px 4px; } .sh-ist.acik i{ transform:rotate(-135deg); margin:4px 4px 0; }
.sh-inot{ display:flex; align-items:center; gap:10px; } .sh-inot span{ flex:1; }
.sh-isil{ flex:none; padding:6px 14px; border-radius:999px; border:1px solid rgba(255,77,109,.5); background:none; color:#ff4d6d; font:inherit; font-size:13px; font-weight:600; cursor:pointer; }
.sh-pb svg{ flex:none; width:16px; height:16px; fill:none; stroke:var(--altin-2); stroke-width:1.9; stroke-linecap:round; stroke-linejoin:round; }
.sh-pb span{ flex:1; min-width:0; font-size:13px; color:inherit; opacity:.9; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .sh-pb span b{ color:var(--altin-2); font-weight:600; margin-right:6px; }
.sh-pb button{ flex:none; width:28px; height:28px; display:grid; place-items:center; padding:0; border:0; border-radius:50%; background:none; color:inherit; opacity:.6; font-size:16px; cursor:pointer; } .sh-pb button:hover{ background:rgba(127,127,127,.15); opacity:1; }
@media (max-width:700px){ .sh-pb{ margin:8px 14px 0; } }
.sh-mni.sil{ color:#ff6b6b; } .sh-mni.sil svg{ stroke:#ff6b6b; } .sh-mni.sil:hover,.sh-mni.sil:focus-visible{ background:rgba(255,90,90,.14); }
/* silme onayı */
.sh-on{ position:fixed; left:50%; top:50%; z-index:82; width:min(320px,calc(100% - 40px)); transform:translate(-50%,-50%); padding:22px 20px 16px; border-radius:20px; text-align:center;
  background:linear-gradient(180deg,var(--gece-2),var(--gece-1)); border:1px solid color-mix(in srgb,var(--altin-2) 38%,transparent); color:var(--altin-0); box-shadow:0 30px 70px -20px color-mix(in srgb,var(--gece-0) 85%,transparent); animation:shOn .26s cubic-bezier(.2,1.2,.4,1) both; }
@keyframes shOn{ from{ opacity:0; transform:translate(-50%,-46%) scale(.92); } }
.sh-oni{ display:grid; place-items:center; width:56px; height:56px; margin:0 auto 12px; border-radius:50%; background:rgba(255,90,90,.14); box-shadow:inset 0 0 0 1px rgba(255,107,107,.45); }
.sh-oni svg{ width:28px; height:28px; fill:none; stroke:#ff6b6b; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.sh-on b{ display:block; font-size:17px; } .sh-on p{ margin:6px 0 16px; font-size:13px; color:#a49a86; }
.sh-on q{ display:block; margin:-6px 0 16px; padding:8px 12px; border-radius:10px; background:color-mix(in srgb,var(--fildisi-1) 5%,transparent); font-size:13px; color:#d8cfb8; quotes:none; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.sh-onb{ display:flex; gap:10px; } .sh-onb button{ flex:1; height:44px; border-radius:22px; font:inherit; font-size:15px; font-weight:700; cursor:pointer; }
.sh-onb .vz{ border:1px solid color-mix(in srgb,var(--altin-2) 35%,transparent); background:transparent; color:var(--altin-0); }
.sh-onb .sl{ display:flex; align-items:center; justify-content:center; gap:8px; border:0; background:linear-gradient(180deg,#ff6b6b,#d93a3a); color:var(--yazi-1); box-shadow:0 6px 16px -6px rgba(217,58,58,.8); }
.sh-onb .sl svg{ width:18px; height:18px; fill:none; stroke:var(--fildisi-1); stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }
/* düzenleme şeridi */
.sh-rp.ed{ border-left-color:var(--altin-2); background:linear-gradient(90deg,color-mix(in srgb,var(--altin-2) 20%,transparent),color-mix(in srgb,var(--altin-2) 6%,transparent)); }
.sh-rp.ed b{ display:flex; align-items:center; gap:6px; }
.sh-rp.ed b svg{ width:14px; height:14px; fill:none; stroke:var(--altin-2); stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }
/* küfür uyarısı */
.sh-uy{ position:absolute; left:22px; right:22px; bottom:80px; z-index:4; display:flex; align-items:center; gap:12px; padding:12px 14px; border-radius:16px;
  background:linear-gradient(180deg,var(--gece-2),var(--gece-1)); border:1px solid rgba(255,107,107,.55); color:var(--altin-0); box-shadow:0 18px 40px -12px color-mix(in srgb,var(--gece-0) 60%,transparent); animation:shUy .32s cubic-bezier(.2,1.3,.4,1) both; }
.sh-uy.git{ animation:shUyG .25s ease forwards; }
@keyframes shUy{ from{ opacity:0; transform:translateY(12px) scale(.96); } } @keyframes shUyG{ to{ opacity:0; transform:translateY(8px); } }
.sh-uyi{ flex:none; display:grid; place-items:center; width:38px; height:38px; border-radius:50%; background:rgba(255,90,90,.16); color:#ff6b6b; font-size:20px; font-weight:900; box-shadow:inset 0 0 0 1px rgba(255,107,107,.5); animation:shUyN 1.1s ease-in-out infinite; }
@keyframes shUyN{ 50%{ box-shadow:inset 0 0 0 1px rgba(255,107,107,.5),0 0 0 6px rgba(255,107,107,.12); } }
.sh-uy div{ flex:1; min-width:0; } .sh-uy b{ display:block; font-size:14px; color:#ff8a8a; } .sh-uy div > span{ display:block; margin-top:2px; font-size:12.5px; color:#c9bfa8; }
.sh-uyd{ display:flex; gap:4px; margin-top:7px; } .sh-uyd i{ width:18px; height:4px; border-radius:2px; background:color-mix(in srgb,var(--fildisi-1) 14%,transparent); } .sh-uyd i.on{ background:#ff6b6b; }
.sh-f.sal textarea{ animation:shSal .42s ease; border-color:#e5484d; } @keyframes shSal{ 20%,60%{ transform:translateX(-6px); } 40%,80%{ transform:translateX(6px); } }
.sh-f.sus textarea{ background:var(--fildisi-1); }
@media (max-width:700px){ .sh-uy{ left:14px; right:14px; } }
@media (prefers-reduced-motion:reduce){ .sh-mn,.sh-mnk,.sh-on,.sh-uy,.sh-uyi,.sh-m.silin,.sh-f.sal textarea{ animation:none; } }
`;
  document.head.appendChild(css);

  /* ---------- iskelet ---------- */
  const sh = h('div', 'sh'); sh.setAttribute('aria-hidden', 'true');
  sh.innerHTML = `<div class="sh-box" role="dialog" aria-modal="true" aria-label="Mesajlar">
    <aside class="sh-l"><button type="button" class="sh-x" aria-label="Kapat"></button><div class="sh-lh">Mesajlar</div>
      <label class="sh-q"><input type="search" placeholder="Kişi ara" aria-label="Kişi ara" maxlength="30"></label><div class="sh-list" role="list"></div><button type="button" class="sh-fb" aria-haspopup="dialog"><i></i>Filtre</button></aside>
    <section class="sh-r" aria-live="polite">
      <header class="sh-rh"><button type="button" class="sh-back" aria-label="Listeye dön">‹</button><div class="sh-who sh-go" role="button" tabindex="0" aria-label="Profilini aç"><b></b><small></small></div><button type="button" class="sh-x" aria-label="Kapat"></button></header>
      <div class="sh-pb" hidden role="button" tabindex="0" aria-label="Sabitlenen mesaja git"><svg viewBox="0 0 24 24"><path d="M9 4h6l-1 5 3 3H7l3-3z"/><path d="M12 15v5"/></svg><span></span><button type="button" aria-label="Sabitlemeyi kaldır">×</button></div>
      <div class="sh-log"></div><p class="sh-err" role="status"></p>
      <div class="sh-ck" role="dialog" aria-label="Çıkartmalar"><div class="sh-ckh"><b>Çıkartmalar</b></div><div class="sh-ckg"></div></div>
      <div class="sh-f"><button type="button" class="sh-ib" aria-label="Çıkartmalar" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M14 3H7a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h6l8-8V7a4 4 0 0 0-4-4h-3Z"/><path d="M13 21v-4a4 4 0 0 1 4-4h4"/></svg></button>
        <textarea rows="1" maxlength="1000" placeholder="Mesaj yaz" aria-label="Mesaj"></textarea><button type="button" class="sh-send">Gönder</button></div>
    </section></div>`;
  document.body.appendChild(sh);
  const $ = s => sh.querySelector(s);
  const box = $('.sh-box'), list = $('.sh-list'), q = $('.sh-q input'), log = $('.sh-log'), ta = $('textarea'), sendB = $('.sh-send'), err = $('.sh-err');
  const rb = $('.sh-rh b'), rs = $('.sh-rh small'), foot = $('.sh-f'), ckBtn = $('.sh-ib'), ck = $('.sh-ck'), ckg = $('.sh-ckg'), ckh = $('.sh-ckh');

  /* ---------- veri ---------- */
  const people = {};
  async function getProfiles(ids) {
    const need = ids.filter(id => !people[id]); if (!need.length) return;
    const r = await supabase.from('profiles').select('id,username,display_name,avatar_url,bio,class').in('id', need);
    (r.data || []).forEach(p => { people[p.id] = p; });
    need.forEach(id => { if (!people[id]) people[id] = { id }; });
  }
  let friends = [];
  async function loadFriends() {
    const r = await supabase.from('friendships').select('requester_id,addressee_id').eq('status', 'accepted').or('requester_id.eq.' + uid + ',addressee_id.eq.' + uid);
    friends = (r.data || []).map(f => f.requester_id === uid ? f.addressee_id : f.requester_id);
    await getProfiles(friends);
  }
  const SEEN_KEY = 'lefChatSeen:' + uid, INIT_KEY = 'lefChatInit:' + uid;
  let seen = {}, INIT = Date.now();
  try { seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') || {}; const iv = +localStorage.getItem(INIT_KEY); if (iv) INIT = iv; else localStorage.setItem(INIT_KEY, String(INIT)); } catch (_) {}
  let convs = [];
  const isUnread = cv => cv.last.sender_id !== uid && Date.parse(cv.last.created_at) > (seen[cv.id] || INIT);
  function recount() {
    const um = {}, g = JS('lefGizliIstek', {}) || {}; convs.forEach(cv => { if (isUnread(cv) && !(g[cv.id] && Date.parse(cv.last.created_at) <= g[cv.id])) um[cv.id] = 1; });
    window.__lefUnreadMap = um; window.__lefUnread = Object.keys(um).length;
    window.dispatchEvent(new Event('lef-unread'));
  }
  function markSeen(id, ms) { if (!(ms > (seen[id] || INIT))) return; seen[id] = ms; try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen)); } catch (_) {} recount(); if (sh.classList.contains('on')) paintList(); }
  async function loadConvs() {
    const r = await supabase.from('messages').select('id,sender_id,receiver_id,body,created_at,read_at,edited_at').or('sender_id.eq.' + uid + ',receiver_id.eq.' + uid).order('created_at', { ascending: false }).limit(200);
    if (r.error || !r.data) return convs;
    const s = {}, out = [];
    r.data.forEach(m => { const o = m.sender_id === uid ? m.receiver_id : m.sender_id; if (!s[o]) { s[o] = { id: o, last: m, son: [] }; out.push(s[o]); } if (s[o].son.length < 3) s[o].son.push(m); if (m.sender_id === uid) s[o].ben = 1; else s[o].o = 1; });
    convs = out.slice(0, 40); await getProfiles(convs.map(c => c.id)); recount(); return convs;
  }
  // yanıt: mesaj gövdesinin başında [[y:<id>]] (veritabanında ayrı sütun gerekmez)
  const YRE = /^\[\[y:([\w-]{1,40})\]\]\n?/;
  const ayir = body => { const m = YRE.exec(String(body || '')); return m ? { ref: m[1], text: String(body).slice(m[0].length) } : { ref: null, text: String(body || '') }; };
  const ckAd = k => { const x = CK.LIST.find(y => y.k === k); return '[' + (x ? x.ad : 'Çıkartma') + ']'; };
  const ozet = body => { const t = ayir(body).text, k = CK.parse(t); return k ? ckAd(k) : t; };
  const preview = m => (m.sender_id === uid ? 'Sen: ' : '') + ozet(m.body);

  /* ---------- sesler (Ayarlar > Sesler ile açılıp kapanır) ---------- */
  const sndOn = () => { try { return localStorage.getItem('lefChatSnd') !== '0'; } catch (_) { return true; } };
  // sesler ses.js'ten gelir (tüm sitenin ses efektleri)
  const ses = n => { if (window.__lefSes) window.__lefSes.play(n); };
  const stSnd = document.getElementById('stSnd');
  if (stSnd) {
    const sync = () => stSnd.setAttribute('aria-checked', sndOn() ? 'true' : 'false'); sync();
    stSnd.addEventListener('click', () => { const on = !sndOn(); try { localStorage.setItem('lefChatSnd', on ? '1' : '0'); } catch (_) {} sync(); if (on) ses('mesaj'); });
  }

  /* ---------- liste ---------- */
  let peer = null, msgs = [], tok = 0, pend = 0;
  function av(p) {
    const d = h('span', 'sh-av'), u = safe(p && p.avatar_url);
    if (u) { const i = h('img'); i.src = u; i.alt = ''; i.loading = 'lazy'; d.appendChild(i); } else d.textContent = nameOf(p).trim().charAt(0).toLocaleUpperCase('tr');
    return d;
  }
  function row(id, sub, un, son) {
    const p = people[id] || { id }, open = id === peer, b = h('button', 'sh-row' + (open ? ' on' : '')); b.type = 'button'; b.setAttribute('role', 'listitem');
    b.setAttribute('aria-expanded', String(open));
    const tx = h('span', 'sh-tx'); tx.append(h('b', '', nameOf(p)), h('em', '', open && son && son.length ? '' : sub));
    b.append(av(p), tx);
    const sb = sabitler().includes(id), fv = favlar().includes(id);
    if (sb || fv) { const ri = h('span', 'sh-ri'); ri.innerHTML = (fv ? '<svg viewBox="0 0 24 24" aria-label="Favori"><path class="fv" d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>' : '') + (sb ? '<svg viewBox="0 0 24 24" aria-label="Sabitlendi"><path d="M9 4h6l-1 5 3 3H7l3-3z"/><path d="M12 15v5"/></svg>' : ''); b.appendChild(ri); }
    b.appendChild(h('i', 'sh-chev')); if (un) b.appendChild(h('i', 'sh-dot'));
    // basılı tut (ya da sağ tık): sabitle · favori · profil — ekranda yer kaplamaz
    let lpT = 0, lpOldu = false, lpX = 0, lpY = 0;
    b.addEventListener('pointerdown', e => { lpOldu = false; lpX = e.clientX; lpY = e.clientY; clearTimeout(lpT); lpT = setTimeout(() => { lpOldu = true; b.classList.add('uzun'); setTimeout(() => b.classList.remove('uzun'), 220); satirMenu(id, lpX, lpY); }, 480); });
    b.addEventListener('pointermove', e => { if (Math.abs(e.clientX - lpX) + Math.abs(e.clientY - lpY) > 10) clearTimeout(lpT); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, () => clearTimeout(lpT)));
    b.addEventListener('contextmenu', e => { e.preventDefault(); clearTimeout(lpT); lpOldu = true; satirMenu(id, e.clientX, e.clientY); });
    b.addEventListener('click', e => { if (lpOldu) { lpOldu = false; e.preventDefault(); return; } openChat(id); });
    if (!open || !son || !son.length) return b;
    // seçili kişinin altında son mesajları (oyundaki gibi açılır liste)
    const wrap = h('div', 'sh-grp'); wrap.appendChild(b);
    const sub2 = h('div', 'sh-sub');
    son.forEach((m, i) => { const it = h('button', 'sh-si' + (i === 0 ? ' on' : '')); it.type = 'button'; it.append(h('i', 'sh-ok'), h('span', '', preview(m)));
      it.addEventListener('click', () => { const el = log.querySelector('[data-mid="' + m.id + '"]'); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.remove('sh-hl'); void el.offsetWidth; el.classList.add('sh-hl'); } });
      sub2.appendChild(it); });
    wrap.appendChild(sub2); return wrap;
  }
  const FL = { tur: new Set(), sinif: new Set() };   // filtre: tür (sohbet / arkadaş / okunmamış), sınıf (A-D)
  // mesaj istekleri: arkadaşın olmayan biri yazdı, sen henüz yanıtlamadın (Instagram gibi ayrı bölümde)
  const gizli = () => JS('lefGizliIstek', {}) || {};
  const istekMi = c => c && !friends.includes(c.id) && !c.ben && c.o;
  const gizliMi = c => { const g = gizli()[c.id]; return g && Date.parse(c.last.created_at) <= g; };
  function istekSil(id) { const g = gizli(), c = convs.find(x => x.id === id); g[id] = c ? Date.parse(c.last.created_at) : Date.now(); JY('lefGizliIstek', g); if (peer === id) { box.classList.remove('chat'); peer = null; tok++; } recount(); paintList(); }
  let istekAcik = false;
  function paintList() {
    list.replaceChildren();
    const f = q.value.trim().toLocaleLowerCase('tr');
    const match = id => (!f || (nameOf(people[id]) + ' ' + ((people[id] && people[id].username) || '')).toLocaleLowerCase('tr').includes(f))
      && (!FL.sinif.size || FL.sinif.has(String((people[id] && people[id].class) || '').toUpperCase()));
    const T = FL.tur, all = !T.size;
    const sbA = sabitler(), fvA = favlar(), sira = id => { const i = sbA.indexOf(id); return i > -1 ? i : fvA.includes(id) ? 100 : 1000; };
    const cv = convs.filter(c => match(c.id) && (all || T.has('sohbet') || (T.has('okunmamis') && isUnread(c)))).map((c, i) => [c, i]).sort((a, b) => sira(a[0].id) - sira(b[0].id) || a[1] - b[1]).map(x => x[0]);
    const rest = (all || T.has('arkadas')) ? friends.filter(id => !convs.some(c => c.id === id) && match(id)).map((id, i) => [id, i]).sort((a, b) => sira(a[0]) - sira(b[0]) || a[1] - b[1]).map(x => x[0]) : [];
    const ist = cv.filter(istekMi).filter(c => !gizliMi(c));
    if (ist.length) {
      const ib = h('button', 'sh-ist' + (istekAcik ? ' acik' : '')); ib.type = 'button'; ib.setAttribute('aria-expanded', String(istekAcik));
      ib.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/></svg>';
      ib.append(h('span', '', 'Mesaj istekleri'), h('b', '', String(ist.length)), h('i'));
      ib.addEventListener('click', () => { istekAcik = !istekAcik; paintList(); });
      list.appendChild(ib);
      if (istekAcik) ist.forEach(c => list.appendChild(row(c.id, preview(c.last), isUnread(c), c.son)));
    }
    cv.filter(c => !istekMi(c)).forEach(c => list.appendChild(row(c.id, preview(c.last), isUnread(c), c.son)));
    if (rest.length) { list.appendChild(h('div', 'sh-sec', 'Arkadaşlar')); rest.forEach(id => list.appendChild(row(id, '@' + ((people[id] && people[id].username) || ''), false))); }
    fBtn.classList.toggle('act', FL.tur.size + FL.sinif.size > 0);
    if (!list.children.length) list.appendChild(h('div', 'sh-empty', (f || FL.tur.size || FL.sinif.size) ? 'Eşleşen kişi yok.' : 'Henüz sohbet yok. Arkadaş ekleyince burada görünür ve mesaj yazabilirsin.'));
  }
  q.addEventListener('input', paintList);

  /* ---------- filtre penceresi ---------- */
  const fBtn = sh.querySelector('.sh-fb');
  const fd = h('div', 'sh-fd'); fd.setAttribute('role', 'dialog'); fd.setAttribute('aria-modal', 'true'); fd.setAttribute('aria-label', 'Filtre');
  const opt = (g, v, t) => `<button type="button" class="sh-fo" data-g="${g}" data-v="${v}" aria-pressed="false"><span>${t}</span><i></i></button>`;
  fd.innerHTML = `<div class="sh-fc"><header><b>Filtre</b><button type="button" class="sh-x" aria-label="Kapat"></button></header><div class="sh-fbody">
    <p>• Tür</p><div class="sh-fg">${opt('tur', 'sohbet', 'Sohbetler')}${opt('tur', 'arkadas', 'Arkadaşlar')}${opt('tur', 'okunmamis', 'Okunmamış')}</div>
    <p>• Sınıf</p><div class="sh-fg">${['A', 'B', 'C', 'D'].map(c => opt('sinif', c, c + ' sınıfı')).join('')}</div></div>
    <footer><button type="button" class="sh-fa" data-a="sil"><i>✕</i>Hepsini temizle</button><button type="button" class="sh-fa" data-a="ok"><i>✓</i>Onayla</button></footer></div>`;
  sh.querySelector('.sh-box').appendChild(fd);
  let draft = null;
  const syncF = () => fd.querySelectorAll('.sh-fo').forEach(b => b.setAttribute('aria-pressed', String(draft[b.dataset.g].has(b.dataset.v))));
  fBtn.addEventListener('click', () => { draft = { tur: new Set(FL.tur), sinif: new Set(FL.sinif) }; syncF(); fd.classList.add('on'); fd.querySelector('.sh-fo').focus(); });
  fd.addEventListener('click', e => {
    const o = e.target.closest('.sh-fo'), a = e.target.closest('.sh-fa'), x = e.target.closest('.sh-x');
    if (o) { const S = draft[o.dataset.g]; S.has(o.dataset.v) ? S.delete(o.dataset.v) : S.add(o.dataset.v); syncF(); }
    else if (a && a.dataset.a === 'sil') { draft.tur.clear(); draft.sinif.clear(); syncF(); }
    else if (a) { FL.tur = draft.tur; FL.sinif = draft.sinif; fd.classList.remove('on'); paintList(); }
    else if (x || e.target === fd) fd.classList.remove('on');
  });

  /* ---------- mesajlar ---------- */
  function msgEl(m, prev) {
    const mine = m.sender_id === uid, p = mine ? (people[uid] || { id: uid }) : people[m.sender_id];
    const cont = prev && prev.sender_id === m.sender_id && Date.parse(m.created_at) - Date.parse(prev.created_at) < 3 * 60e3;
    const d = h('div', 'sh-m' + (mine ? ' me' : '') + (cont ? ' cont' : '') + (m._p ? ' pend' : '') + (m._f ? ' fail' : ''));
    d.dataset.mid = m.id;
    const col = h('div'); col.appendChild(h('span', 'sh-n', nameOf(p)));
    const sp = ayir(m.body), k = CK.parse(sp.text);
    if (sp.ref) {   // yanıtlanan mesajın alıntısı: dokununca o mesaja gider
      const o = msgs.find(x => String(x.id) === sp.ref), q = h('button', 'sh-al'); q.type = 'button';
      q.append(h('b', '', o ? nameOf(o.sender_id === uid ? people[uid] : people[o.sender_id]) : 'Mesaj'), h('span', '', o ? ozet(o.body) : 'Eski bir mesaj'));
      q.addEventListener('click', e => { e.stopPropagation(); git(sp.ref); });
      col.appendChild(q);
    }
    if (k) { const i = h('img', 'sh-stk' + (CK.LIST.some(x => x.k === k && x.img) ? ' tall' : '')); i.src = CK.url(k); i.alt = 'Çıkartma'; col.appendChild(i); }
    else col.appendChild(h('span', 'sh-b' + (buyukEmoji(sp.text) ? ' big' : ''), sp.text));
    if (!m._p && !m._f && !String(m.id).startsWith('p')) {
      const rb = h('button', 'sh-rb', '↩'); rb.type = 'button'; rb.setAttribute('aria-label', 'Yanıtla'); rb.addEventListener('click', e => { e.stopPropagation(); yanitla(m); });
      const mb = h('button', 'sh-mb', '⋯'); mb.type = 'button'; mb.setAttribute('aria-label', 'Mesaj seçenekleri'); mb.addEventListener('click', e => { e.stopPropagation(); menu(m, d); });
      col.append(rb, mb); kaydir(d, m);
      d.addEventListener('contextmenu', e => { if (matchMedia('(hover:hover)').matches) { e.preventDefault(); menu(m, d); } });
    }
    const tm = h('time', 'sh-t', m._f ? 'Gönderilemedi · tekrar denemek için dokun' : hhmm(m.created_at));
    if (m.edited_at && !m._f) tm.appendChild(h('span', 'sh-ed', '· düzenlendi'));
    col.appendChild(tm);
    if (m._f) col.addEventListener('click', () => send(m.body, m));
    const a = av(p); d.append(a, col);
    const pid = mine ? uid : m.sender_id, nm = col.querySelector('.sh-n');
    [a, nm].forEach(el => { el.classList.add('sh-go'); el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', nameOf(p) + ' profilini aç');
      el.addEventListener('click', e => { e.stopPropagation(); goProfile(pid); });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goProfile(pid); } }); });
    return d;
  }
  // sadece 1-3 emojiden oluşan mesaj balonsuz ve büyük görünür
  function buyukEmoji(t) {
    if (!AY('buyukEmoji', true)) return false;
    t = String(t || '').trim(); if (!t || t.length > 40 || !/^[\p{Extended_Pictographic}\p{Emoji_Component}\u200d\ufe0f\s]+$/u.test(t)) return false;
    const n = (t.match(/\p{Extended_Pictographic}/gu) || []).length; return n >= 1 && n <= 3;
  }
  // gönderdiğim son mesajın altında "İletildi" / "Görüldü"
  function goruldu() {   // sadece son mesajımda: tek gri tik "İletildi" · çift altın tik "Görüldü"
    const son = msgs.filter(m => m.sender_id === uid && !m._p && !m._f && !String(m.id).startsWith('p')).slice(-1)[0];
    if (!son) return; const t = log.querySelector('[data-mid="' + son.id + '"] .sh-t'); if (!t) return;
    t.insertAdjacentHTML('beforeend', son.read_at
      ? '<svg class="sh-tk ok" viewBox="0 0 18 10" aria-hidden="true"><path d="M1.5 5.2 4.4 8 10 2"/><path d="M7.4 6.9 8.5 8 14.1 2"/></svg>'
      : '<svg class="sh-tk" viewBox="0 0 18 10" aria-hidden="true"><path d="M4 5.2 6.9 8 12.5 2"/></svg>');
    t.appendChild(h('span', 'sh-tl' + (son.read_at ? ' ok' : ''), son.read_at ? 'Görüldü' : 'İletildi'));
    t.title = son.read_at ? 'Görüldü · ' + hhmm(son.read_at) : 'İletildi';
  }


  // açık sohbetteki gelen mesajları okundu yap, karşı tarafa haber ver
  let okuT = 0;
  function okundu() {
    if (!peer || document.hidden || !sh.classList.contains('on') || !AY('goruldu', true)) return;
    const p0 = peer; if (!msgs.some(m => m.sender_id === p0 && !m.read_at)) return;
    clearTimeout(okuT); okuT = setTimeout(async () => {
      let t = new Date().toISOString();
      try { const r = await supabase.rpc('mesaj_goruldu', { p_peer: p0 }); if (r && r.data) t = r.data; } catch (_) {}
      msgs.forEach(m => { if (m.sender_id === p0 && !m.read_at) m.read_at = t; });
      const c = kanal(p0); try { if (c && c.send) c.send({ type: 'broadcast', event: 'goruldu', payload: { from: uid, t } }); } catch (_) {}
    }, 300);
  }
  function paint(stick) {
    const near = log.scrollHeight - log.scrollTop - log.clientHeight < 140;
    log.replaceChildren();
    if (!msgs.length) { log.appendChild(h('div', 'sh-hello', 'Henüz mesaj yok. İlk mesajı sen yaz ya da bir çıkartma gönder.')); return; }
    let lastDay = '';
    msgs.forEach((m, i) => { const dd = dayOf(m.created_at); if (dd !== lastDay) { log.appendChild(h('div', 'sh-day', dd)); lastDay = dd; } log.appendChild(msgEl(m, i && dayOf(msgs[i - 1].created_at) === dd ? msgs[i - 1] : null)); });
    goruldu();
    if (mnMid != null) { const x = log.querySelector('[data-mid="' + mnMid + '"]'); if (x) x.classList.add('sec'); }
    if (stick || near) requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
  }
  async function loadMsgs(stick) {
    if (!peer) return; const me = tok;
    const f = 'and(sender_id.eq.' + uid + ',receiver_id.eq.' + peer + '),and(sender_id.eq.' + peer + ',receiver_id.eq.' + uid + ')';
    const r = await supabase.from('messages').select('id,sender_id,receiver_id,body,created_at,read_at,edited_at').or(f).order('created_at', { ascending: false }).limit(100);
    if (me !== tok || r.error) return;
    const keep = msgs.filter(m => m._p || m._f);
    msgs = (r.data || []).slice().sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at)).concat(keep); paint(stick);
    if (msgs.length) markSeen(peer, Date.parse(msgs[msgs.length - 1].created_at));
    okundu();
  }
  async function openChat(id) {
    menuKapat(); if (duzen) duzenIptal(); yanitIptal(); setTimeout(susSay, 0);
    peer = id; tok++; msgs = []; err.textContent = ''; closeCk();
    await getProfiles([id, uid]);
    const p = people[id] || {};
    rb.textContent = nameOf(p);
    rs.textContent = (p.bio ? String(p.bio).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) : '') || (p.username ? '@' + p.username : '');
    box.classList.add('chat'); paintList();
    const ok = true, ark = friends.includes(id), c = convs.find(x => x.id === id);
    foot.hidden = false; ckBtn.disabled = false;
    let note = sh.querySelector('.sh-note'); if (note) note.remove();
    if (!ark && istekMi(c)) {   // gelen istek: yanıtlarsan sohbet açılır, istemezsen sil
      note = h('div', 'sh-note sh-inot'); note.append(h('span', '', nameOf(p) + ' arkadaşın değil. Yanıtlarsan sohbet açılır.'));
      const sil = h('button', 'sh-isil', 'Sil'); sil.type = 'button'; sil.addEventListener('click', () => istekSil(id)); note.appendChild(sil);
      foot.before(note);
    } else if (!ark && !(c && c.o)) {   // sen başlatıyorsun
      note = h('p', 'sh-note', 'Arkadaş değilsiniz. Mesajın istek olarak gider; yanıt gelene kadar en fazla 3 mesaj gönderebilirsin.'); foot.before(note);
    }
    mSabitCiz();
    log.replaceChildren(h('div', 'sh-hello', 'Yükleniyor…'));
    await loadMsgs(true);
    if (ok && matchMedia('(hover:hover)').matches) ta.focus();
  }
  async function send(body, retry) {
    body = String(body || '').trim(); if (!body || !peer) return;
    if (!retry && duzen) return kaydet(body);
    if (!retry && !CK.parse(body) && !izin(body)) return;
    if (!retry && yanit) { body = '[[y:' + yanit.id + ']]\n' + body; yanitIptal(); }
    body = body.slice(0, 1000);
    const to = peer, tmp = retry || { id: 'p' + (++pend), sender_id: uid, receiver_id: to, body, created_at: new Date().toISOString() };
    tmp._p = 1; tmp._f = 0; err.textContent = '';
    if (!retry) msgs.push(tmp);
    paint(true); ses('gonder');
    const r = await supabase.from('messages').insert({ sender_id: uid, receiver_id: to, body }).select('id,sender_id,receiver_id,body,created_at,read_at,edited_at').single();
    if (to !== peer) return;
    const i = msgs.indexOf(tmp);
    if (r.error && /kufur/.test(r.error.message || '')) { const i2 = msgs.indexOf(tmp); if (i2 > -1) msgs.splice(i2, 1); paint(false); ta.value = ayir(body).text; fit(); uyar(); return; }
    if (r.error || !r.data) { tmp._p = 0; tmp._f = 1; paint(false); err.textContent = friends.includes(to) ? 'Gönderilemedi. Tekrar dene.' : 'Gönderilemedi. Yanıt gelene kadar en fazla 3 mesaj gönderebilirsin.'; return; }
    if (i > -1) { if (msgs.some(m => m.id === r.data.id)) msgs.splice(i, 1); else msgs[i] = r.data; }
    paint(true); loadConvs().then(paintList); { const n2 = sh.querySelector('.sh-inot'); if (n2) n2.remove(); }
    try { const G = window.__lefGorev; if (G) { const S = G.S(); S.mesajTop = (S.mesajTop || 0) + 1; G.mark('mesaj'); } } catch (_) {}   // görevler: mesaj gönder
  }
  /* ---------- yanıtlama ---------- */
  let yanit = null;
  const rp = h('div', 'sh-rp'); rp.hidden = true; rp.setAttribute('role', 'status');
  sh.querySelector('.sh-f').before(rp);
  function yanitla(m) {
    if (duzen) duzenIptal();
    yanit = m; rp.replaceChildren();
    const t = h('div'); t.append(h('b', '', 'Yanıtlanıyor: ' + nameOf(m.sender_id === uid ? people[uid] : people[m.sender_id])), h('span', '', ozet(m.body)));
    const x = h('button', 'sh-rx', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Yanıtı iptal et'); x.addEventListener('click', yanitIptal);
    rp.append(t, x); rp.hidden = false; ta.focus(); ses('tik');
  }
  function yanitIptal() { yanit = null; rp.hidden = true; rp.replaceChildren(); }

  /* ---------- basılı tut menüsü: yanıtla · kopyala · düzenle · sil ---------- */
  const IK = {
    yanit: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    kopya: '<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>',
    kalem: '<path d="M16.9 3.6a2.1 2.1 0 0 1 3 3L8.5 18 4 19.5 5.5 15z"/><path d="m14.5 6 3.5 3.5"/>',
    pin: '<path d="M9 4h6l-1 5 3 3H7l3-3z"/><path d="M12 15v5"/>',
    yildiz: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    kisi: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.7-3.2 3.5-5 7-5s6.3 1.8 7 5"/>',
    cop: '<path d="M4 7h16"/><path d="M9.5 7V4.8c0-.4.4-.8.8-.8h3.4c.4 0 .8.4.8.8V7"/><path d="M6 7l1 12.2c.1 1 .9 1.8 1.9 1.8h6.2c1 0 1.8-.8 1.9-1.8L18 7"/><path d="M10 11v6M14 11v6"/>'
  };
  const ikon = k => '<svg viewBox="0 0 24 24" aria-hidden="true">' + IK[k] + '</svg>';
  let mnAcik = null, mnMid = null;
  // ---- sabitlenen sohbetler, favoriler (friends.js ile ortak), sabitlenen mesaj (sohbet başına bir tane) — bu cihazda ----
  const JS = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (_) { return d; } };
  const JY = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const sabitler = () => { const a = JS('lefSabit', []); return Array.isArray(a) ? a : []; };
  const favlar = () => { const a = JS('lefFav', []); return Array.isArray(a) ? a : []; };
  function sabitDegis(id) { const a = sabitler(), i = a.indexOf(id); if (i > -1) a.splice(i, 1); else { if (a.length >= 5) { bilgi('En fazla 5 sohbet sabitlenebilir'); return; } a.unshift(id); } JY('lefSabit', a); paintList(); }
  function favDegis(id) { if (window.__lefFav) window.__lefFav.toggle(id); else { const a = favlar(), i = a.indexOf(id); if (i > -1) a.splice(i, 1); else a.unshift(id); JY('lefFav', a); } paintList(); }
  const mSabit = () => JS('lefMsabit', {}) || {};
  function mSabitCiz() {
    const pb = $('.sh-pb'), o = peer && mSabit()[peer];
    pb.hidden = !o; if (!o) return;
    const sp = pb.querySelector('span'); sp.replaceChildren(h('b', '', 'Sabit'), document.createTextNode(o.t));
  }
  function mSabitDegis(m) { const a = mSabit(); if (a[peer] && a[peer].id === m.id) delete a[peer]; else a[peer] = { id: m.id, t: ozet(m.body).slice(0, 120) }; JY('lefMsabit', a); mSabitCiz(); }
  // genel açılır menü (sohbet listesinde basılı tutunca)
  function secMenu(x0, y0, items) {
    menuKapat(); closeCk();
    const ort = h('div', 'sh-mn'), k = h('div', 'sh-mnk'); k.setAttribute('role', 'menu');
    items.forEach(it => { if (it === '-') { k.appendChild(h('div', 'sh-mnc')); return; }
      const b = h('button', 'sh-mni' + (it.c ? ' ' + it.c : '')); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.innerHTML = ikon(it.ik); b.appendChild(h('span', '', it.ad));
      b.addEventListener('click', e => { e.stopPropagation(); menuKapat(); it.fn(); }); k.appendChild(b); });
    const t0 = performance.now(); ort.addEventListener('click', () => { if (performance.now() - t0 > 350) menuKapat(); });
    sh.append(ort, k); mnAcik = [ort, k];
    const kw = k.offsetWidth, kh = k.offsetHeight;
    k.style.left = Math.max(10, Math.min(innerWidth - kw - 10, x0 - kw / 2)) + 'px'; k.style.top = Math.max(12, Math.min(innerHeight - kh - 12, y0 + 10)) + 'px';
    ses('tik'); try { navigator.vibrate && navigator.vibrate(12); } catch (_) {}
  }
  function satirMenu(id, x, y) {
    const sb = sabitler().includes(id), fv = favlar().includes(id), ark = friends.includes(id);
    const L = [{ ik: 'pin', ad: sb ? 'Sabitlemeyi kaldır' : 'Sohbeti sabitle', fn: () => sabitDegis(id) }];
    if (ark) L.push({ ik: 'yildiz', ad: fv ? 'Favorilerden çıkar' : 'Favorilere ekle', fn: () => favDegis(id) });
    L.push({ ik: 'kisi', ad: 'Profili gör', fn: () => goProfile(id) });
    secMenu(x, y, L);
  }
  function menuKapat() { mnMid = null; if (!mnAcik) return; mnAcik.forEach(x => x.remove()); log.querySelectorAll('.sh-m.sec').forEach(x => x.classList.remove('sec')); mnAcik = null; }
  function menu(m, d) {
    menuKapat(); closeCk();
    d = log.querySelector('[data-mid="' + m.id + '"]') || d;   // ekran yenilendiyse güncel mesajı bul
    const mine = m.sender_id === uid, sp = ayir(m.body), stk = !!CK.parse(sp.text);
    const ort = h('div', 'sh-mn'), k = h('div', 'sh-mnk'); k.setAttribute('role', 'menu'); k.setAttribute('aria-label', 'Mesaj seçenekleri');
    if (mine) {
      const hd = h('div', 'sh-mnh');
      hd.innerHTML = m.read_at ? '<svg class="sh-tk ok" viewBox="0 0 18 10" aria-hidden="true"><path d="M1.5 5.2 4.4 8 10 2"/><path d="M7.4 6.9 8.5 8 14.1 2"/></svg>' : '<svg class="sh-tk" viewBox="0 0 18 10" aria-hidden="true"><path d="M4 5.2 6.9 8 12.5 2"/></svg>';
      hd.appendChild(document.createTextNode(m.read_at ? 'Görüldü · ' + hhmm(m.read_at) : 'İletildi · ' + hhmm(m.created_at)));
      k.appendChild(hd);
    }
    const ekle = (cls, ik, ad, fn) => { const b = h('button', 'sh-mni' + (cls ? ' ' + cls : '')); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.innerHTML = ikon(ik); b.appendChild(h('span', '', ad));
      b.addEventListener('click', e => { e.stopPropagation(); menuKapat(); fn(); }); k.appendChild(b); return b; };
    ekle('', 'yanit', 'Yanıtla', () => yanitla(m));
    if (!stk) ekle('', 'kopya', 'Kopyala', () => { try { navigator.clipboard.writeText(sp.text); } catch (_) {} bilgi('Kopyalandı'); });
    if (mine && !stk) ekle('', 'kalem', 'Düzenle', () => duzenle(m));
    if (!m._p && !m._f) { const ps = mSabit()[peer]; ekle('', 'pin', ps && ps.id === m.id ? 'Sabitlemeyi kaldır' : 'Sabitle', () => mSabitDegis(m)); }
    if (mine) { k.appendChild(h('div', 'sh-mnc')); ekle('sil', 'cop', 'Sil', () => sil(m)); }
    const t0 = performance.now(); ort.addEventListener('click', () => { if (performance.now() - t0 > 350) menuKapat(); }); ort.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    const bb = d.querySelector('.sh-b,.sh-stk') || d;
    const r = bb.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    // seçilen mesajın kopyası bulanık arka planın üstünde net durur
    const kl = h('div', 'sh-mnkl'), km = h('div', 'sh-m' + (mine ? ' me' : '')), kc = h('div'); kc.appendChild(bb.cloneNode(true)); km.appendChild(kc); kl.appendChild(km);
    kl.style.left = r.left + 'px'; kl.style.top = r.top + 'px'; kl.style.width = r.width + 'px'; kl.style.transformOrigin = mine ? 'right' : 'left';
    if (kc.firstChild.style) { kc.firstChild.style.transformOrigin = (mine ? 'right ' : 'left ') + 'center'; kc.firstChild.style.width = r.width + 'px'; }
    sh.append(ort, kl, k); mnAcik = [ort, kl, k]; d.classList.add('sec'); mnMid = m.id;
    // konum: mesajın altına (yer yoksa üstüne), kendi mesajımda sağa yaslı
    const kh = k.offsetHeight, kw = k.offsetWidth;
    let x = mine ? r.right - kw : r.left; x = Math.max(10, Math.min(W - kw - 10, x));
    let y = r.bottom + 8, alt = true; if (y + kh > H - 12) { y = r.top - kh - 8; alt = false; } if (y < 12) y = Math.max(12, (H - kh) / 2);
    k.style.left = x + 'px'; k.style.top = y + 'px'; k.style.transformOrigin = (mine ? 'right ' : 'left ') + (alt ? 'top' : 'bottom');
    ses('tik'); const ilk = k.querySelector('.sh-mni'); if (ilk && matchMedia('(hover:hover)').matches) ilk.focus();
  }
  function bilgi(t) { err.style.color = '#8a6d2f'; err.textContent = t; clearTimeout(bilgi.t); bilgi.t = setTimeout(() => { err.textContent = ''; err.style.color = ''; }, 1600); }
  function haber() { const c = kanal(peer); try { if (c && c.send) c.send({ type: 'broadcast', event: 'degisti', payload: { from: uid } }); } catch (_) {} }

  // silme: önce temaya uygun onay kartı
  function onay(m) {
    return new Promise(res => {
      menuKapat();
      const ort = h('div', 'sh-mn'), k = h('div', 'sh-on'); k.setAttribute('role', 'alertdialog'); k.setAttribute('aria-label', 'Mesajı sil');
      const sp = ayir(m.body), k2 = CK.parse(sp.text);
      k.innerHTML = '<div class="sh-oni">' + ikon('cop') + '</div><b>Mesaj silinsin mi?</b><p>Mesaj ikiniz için de sohbetten kaldırılır.</p>';
      k.appendChild(h('q', '', k2 ? ckAd(k2) : sp.text));
      const bb = h('div', 'sh-onb'), vz = h('button', 'vz', 'Vazgeç'), sl = h('button', 'sl'); vz.type = sl.type = 'button';
      sl.innerHTML = ikon('cop'); sl.appendChild(h('span', '', 'Sil')); bb.append(vz, sl); k.appendChild(bb);
      const bit = v => { ort.remove(); k.remove(); document.removeEventListener('keydown', esc, true); res(v); };
      const esc = e => { if (e.key === 'Escape') { e.stopPropagation(); bit(false); } };
      ort.addEventListener('click', () => bit(false)); vz.addEventListener('click', () => bit(false)); sl.addEventListener('click', () => bit(true));
      document.addEventListener('keydown', esc, true);
      sh.append(ort, k); sl.focus();
    });
  }
  async function sil(m) {
    if (!(await onay(m))) return;
    if (duzen === m) duzenIptal();
    const el = log.querySelector('[data-mid="' + m.id + '"]');
    if (el) { el.style.maxHeight = el.offsetHeight + 'px'; el.classList.add('silin'); await new Promise(r => setTimeout(r, 270)); }
    const i = msgs.indexOf(m); if (i > -1) msgs.splice(i, 1); paint(false); ses('tik');
    let r; try { r = await supabase.rpc('mesaj_sil', { p_id: m.id }); } catch (e) { r = { error: e }; }
    if (r.error || r.data === false) { msgs.splice(Math.max(0, i), 0, m); paint(false); err.textContent = 'Mesaj silinemedi, tekrar dene.'; return; }
    bilgi('Mesaj silindi'); haber(); loadConvs().then(paintList);
  }

  /* ---------- düzenleme ---------- */
  let duzen = null;
  function duzenle(m) {
    yanitIptal(); duzen = m; rp.replaceChildren(); rp.classList.add('ed');
    const t = h('div'), b = h('b'); b.innerHTML = ikon('kalem'); b.appendChild(document.createTextNode('Mesajı düzenliyorsun'));
    t.append(b, h('span', '', ayir(m.body).text));
    const x = h('button', 'sh-rx', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Düzenlemeyi iptal et'); x.addEventListener('click', duzenIptal);
    rp.append(t, x); rp.hidden = false; sendB.textContent = 'Kaydet';
    ta.value = ayir(m.body).text; fit(); ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (_) {}
  }
  function duzenIptal() { duzen = null; rp.classList.remove('ed'); rp.hidden = true; rp.replaceChildren(); sendB.textContent = 'Gönder'; ta.value = ''; fit(); }
  async function kaydet(text) {
    const m = duzen; if (!m) return;
    if (!izin(text)) { ta.value = text; fit(); return; }
    const sp = ayir(m.body), body = ((sp.ref ? '[[y:' + sp.ref + ']]\n' : '') + text).slice(0, 1000);
    duzenIptal(); if (body === m.body) return;
    const eski = [m.body, m.edited_at]; m.body = body; m.edited_at = new Date().toISOString(); paint(false);
    let r; try { r = await supabase.rpc('mesaj_duzenle', { p_id: m.id, p_body: body }); } catch (e) { r = { error: e }; }
    if (r.error) { m.body = eski[0]; m.edited_at = eski[1]; paint(false); if (/kufur/.test(r.error.message || '')) uyar(); else err.textContent = 'Mesaj düzenlenemedi.'; return; }
    if (r.data) m.edited_at = r.data; bilgi('Mesaj düzenlendi'); haber(); loadConvs().then(paintList);
  }

  /* ---------- küfür engeli + uyarılar (sunucu da engeller) ---------- */
  const KF1 = /(^|[^a-zçğıöşü])g+ö+t+(ü+|ler|veren)?($|[^a-zçğıöşü])/;
  const KF2 = new RegExp('(^|[^a-z])(a+m+k+|a+q+|a+m+i+n+a+|a+m+c+[iu]+k+|o+r+o+s+p+u+|y+a+r+r+a+[gk]+|p+e+z+e+v+e+n+k+|g+o+t+v+e+r+e+n+|g+o+t+l+e+k+|k+a+h+p+e+|y+a+v+s+a+k+|s+e+r+e+f+s+i+z+|'
    + 's+i+k+(e+y+|i+m+|t+i+r+|e+r+i+m+|i+s+|t+i+g+|i+k+|m+e+k+|e+c+e+k+)|a+n+a+n+i+ *s+i+k+|f+u+c+k+|b+i+t+c+h+|m+o+t+h+e+r+f+'
    + ')|(^|[^a-z])(o+c+|p+i+c+|p+i+c+l+i+k+|s+h+i+t+|s+i+k+|d+a+l+y+a+r+a+k+)($|[^a-z])');
  const KFA = 'ışğüöç013457@$!|', KFB = 'isguocoieastasil';
  function kufurMu(t) {
    const l = String(t || '').toLocaleLowerCase('tr'); if (KF1.test(l)) return true;
    let n = ''; for (const c of l) { const i = KFA.indexOf(c); n += i > -1 ? KFB[i] : c; }
    return KF2.test(n.replace(/[._*\-]+/g, ''));
  }
  const KF_K = 'lefKufur:' + uid;
  const kfOku = () => { try { const o = JSON.parse(localStorage.getItem(KF_K) || '{}'); if (Date.now() - (o.t || 0) > 864e5) return { n: 0, sus: 0, t: 0 }; return o; } catch (_) { return { n: 0, sus: 0, t: 0 }; } };
  const kfYaz = o => { try { localStorage.setItem(KF_K, JSON.stringify(o)); } catch (_) {} };
  let uyEl = null, susT = 0;
  function uyariGoster(baslik, yazi, n, kalici) {
    if (uyEl) uyEl.remove();
    uyEl = h('div', 'sh-uy'); uyEl.setAttribute('role', 'alert');
    const ic = h('span', 'sh-uyi', '!'), t = h('div'); t.append(h('b', '', baslik), h('span', '', yazi));
    if (n) { const d = h('div', 'sh-uyd'); for (let i = 1; i <= 3; i++) d.appendChild(h('i', i <= n ? 'on' : '')); t.appendChild(d); }
    uyEl.append(ic, t); sh.querySelector('.sh-r').appendChild(uyEl);
    const el = uyEl; clearTimeout(uyariGoster.t);
    if (!kalici) uyariGoster.t = setTimeout(() => { el.classList.add('git'); setTimeout(() => el.remove(), 260); if (uyEl === el) uyEl = null; }, 4200);
    el.addEventListener('click', () => { el.remove(); if (uyEl === el) uyEl = null; });
  }
  function sallaKutu() { const f = sh.querySelector('.sh-f'); f.classList.remove('sal'); void f.offsetWidth; f.classList.add('sal'); if (navigator.vibrate) try { navigator.vibrate([30, 40, 30]); } catch (_) {} }
  function susSay() {
    const o = kfOku(), kal = Math.ceil(((o.sus || 0) - Date.now()) / 1000), f = sh.querySelector('.sh-f');
    clearTimeout(susT);
    if (kal <= 0) { f.classList.remove('sus'); if (uyEl && uyEl.dataset.sus) { uyEl.remove(); uyEl = null; } return; }
    f.classList.add('sus');
    uyariGoster('Geçici olarak susturuldun', 'Küfür nedeniyle ' + Math.floor(kal / 60) + ':' + String(kal % 60).padStart(2, '0') + ' sonra tekrar yazabilirsin.', 3, true); uyEl.dataset.sus = '1';
    susT = setTimeout(susSay, 1000);
  }
  function uyar() {
    const o = kfOku(); o.n = (o.n || 0) + 1; o.t = Date.now();
    sallaKutu(); ses('tik');
    if (o.n >= 3) { o.sus = Date.now() + 60e3 * Math.min(10, o.n - 2); kfYaz(o); susSay(); return; }
    kfYaz(o);
    if (o.n === 1) uyariGoster('Bu mesaj gönderilemez', 'Küfür ve hakaret içeren mesajlara izin vermiyoruz. Lütfen kibar ol 🙏', 1);
    else uyariGoster('Son uyarı!', 'Bir daha küfür edersen bir süre mesaj gönderemeyeceksin.', 2);
  }
  // gönderilebilir mi? (susturma + küfür)
  function izin(text) {
    const o = kfOku(); if ((o.sus || 0) > Date.now()) { ta.value = ayir(text).text; fit(); sallaKutu(); susSay(); return false; }
    if (kufurMu(text)) { ta.value = ayir(text).text; fit(); uyar(); return false; }
    return true;
  }
  function git(id) { const el = log.querySelector('[data-mid="' + id + '"]'); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.remove('sh-hl'); void el.offsetWidth; el.classList.add('sh-hl'); } }
  // telefonda: mesajı sağa kaydır ya da basılı tut -> yanıtla
  function kaydir(d, m) {
    let x0 = 0, y0 = 0, dx = 0, on = false, uzun = 0, acti = false;
    d.addEventListener('touchstart', e => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; dx = 0; on = true; acti = false; uzun = setTimeout(() => { if (on && Math.abs(dx) < 8) { on = false; d.style.transform = ''; if (navigator.vibrate) try { navigator.vibrate(15); } catch (_) {} acti = true; menu(m, d); } }, 450); }, { passive: true });
    d.addEventListener('touchmove', e => { if (!on) return; const t = e.touches[0]; dx = t.clientX - x0; const dy = t.clientY - y0;
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { on = false; clearTimeout(uzun); d.style.transform = ''; return; }
      if (Math.abs(dx) > 8) clearTimeout(uzun);
      if (dx > 0) d.style.transform = 'translateX(' + Math.min(dx, 70) * .8 + 'px)'; }, { passive: true });
    const bit = e => { clearTimeout(uzun); if (acti) { acti = false; if (e && e.cancelable) e.preventDefault(); } if (!on) return; on = false; d.style.transition = 'transform .2s'; d.style.transform = ''; setTimeout(() => { d.style.transition = ''; }, 220); if (dx > 55) yanitla(m); };
    d.addEventListener('touchend', bit); d.addEventListener('touchcancel', bit);
  }

  const fit = () => { ta.style.height = '40px'; ta.style.height = Math.max(40, Math.min(110, ta.scrollHeight + 2)) + 'px'; sendB.disabled = !ta.value.trim(); };
  ta.addEventListener('input', fit);
  /* ---------- "yazıyor…" (Supabase yayın kanalı; mesaj kaydedilmez) ---------- */
  const kanallar = {}; let sonYaz = 0, yazanT = 0;
  function kanal(id) { if (!kanallar[id]) { try { kanallar[id] = supabase.channel('yaz-' + id); kanallar[id].subscribe(); } catch (_) { kanallar[id] = null; } } return kanallar[id]; }
  ta.addEventListener('input', () => {
    if (!peer || !ta.value.trim() || Date.now() - sonYaz < 2000 || !AY('yaziyor', true)) return; sonYaz = Date.now();
    const c = kanal(peer); try { if (c && c.send) c.send({ type: 'broadcast', event: 'yaziyor', payload: { from: uid } }); } catch (_) {}
  });
  function yaziyorGoster(from) {
    if (!sh.classList.contains('on') || peer !== from) return;
    let t = log.querySelector('.sh-m.yaz');
    if (!t) { const p = people[from]; t = h('div', 'sh-m yaz'); const col = h('div'); col.append(h('span', 'sh-n', nameOf(p)), Object.assign(h('span', 'sh-typ'), { innerHTML: '<i></i><i></i><i></i>' })); t.append(av(p), col); log.appendChild(t); log.scrollTop = log.scrollHeight; }
    clearTimeout(yazanT); yazanT = setTimeout(() => { const x = log.querySelector('.sh-m.yaz'); if (x) x.remove(); }, 4000);
  }
  function gorulduGeldi(from, t) {
    if (peer !== from) return; let deg = false;
    msgs.forEach(m => { if (m.sender_id === uid && !m.read_at && !m._p && !m._f) { m.read_at = t || new Date().toISOString(); deg = true; } });
    if (deg) paint(false);
  }
  try { const ben = supabase.channel('yaz-' + uid); if (ben.on) { ben.on('broadcast', { event: 'yaziyor' }, p => { if (p && p.payload) yaziyorGoster(p.payload.from); }); ben.on('broadcast', { event: 'goruldu' }, p => { if (p && p.payload) gorulduGeldi(p.payload.from, p.payload.t); }); ben.on('broadcast', { event: 'degisti' }, p => { if (p && p.payload) { if (peer === p.payload.from && sh.classList.contains('on')) loadMsgs(false); loadConvs().then(paintList); } }); } ben.subscribe(); } catch (_) {}
  window.__lefGoruldu = gorulduGeldi;   // test için
  window.__lefYaziyor = yaziyorGoster;   // test için
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && AY('enter', true)) { e.preventDefault(); const v = ta.value; ta.value = ''; fit(); send(v); } });
  sendB.addEventListener('click', () => { const v = ta.value; ta.value = ''; fit(); send(v); ta.focus(); });
  fit();

  /* ---------- çıkartmalar paneli ---------- */
  let pack = 'okul';
  CK.PACKS.forEach(pk => { const b = h('button', pk.yeni ? 'yeni' : '', pk.ad); b.type = 'button'; b.dataset.p = pk.k; b.setAttribute('aria-pressed', String(pk.k === pack)); ckh.appendChild(b); });
  const EMOJI = {
    'Yüzler': '😀 😁 😂 🤣 😊 😍 🥰 😘 😎 🤩 🥳 😏 😌 😴 🤤 😋 😜 🤪 🤗 🤭 🫢 🤔 🫡 🤫 😐 🙄 😬 😮‍💨 😢 😭 😤 😡 🤬 😱 😳 🥺 🥹 😇 🤯 🫠 🥶 🥵 😷 🤒 🤡 👻 💀 😈 🙈 🙉 🙊',
    'Eller': '👋 👍 👎 👏 🙌 🙏 🤝 💪 ✌️ 🤞 🫶 👌 🤌 🤙 👊 ✊ 🫵 👀 🧠',
    'Kalpler': '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💖 💗 💓 💞 💕 💘 💝 💔 ❤️‍🔥 ✨ 💫 ⭐ 🌟 🔥 💯',
    'Eğlence': '🎉 🎊 🎁 🎂 🏆 🥇 🎮 🎧 🎵 📚 ✏️ 📖 ☕ 🍵 🍕 🍔 🍟 🍩 🍫 🍓 🍉 🌸 🌹 🌙 ☀️ 🌈 ❄️ ⚡ 🐱 🐰 🐶 🦊 🐼 🐸 🦋'
  };
  const SON_K = 'lefEmojiSon';
  const sonEmoji = () => { try { return JSON.parse(localStorage.getItem(SON_K) || '[]').slice(0, 16); } catch (_) { return []; } };
  function emojiKoy(e) {
    const a = ta.selectionStart ?? ta.value.length, b = ta.selectionEnd ?? ta.value.length;
    ta.value = ta.value.slice(0, a) + e + ta.value.slice(b); const c = a + e.length; try { ta.setSelectionRange(c, c); } catch (_) {}
    fit(); ses('tik');
    try { const l = [e].concat(sonEmoji().filter(x => x !== e)).slice(0, 16); localStorage.setItem(SON_K, JSON.stringify(l)); } catch (_) {}
  }
  function paintEmoji() {
    ckg.classList.add('emo');
    const grup = (ad, list) => { if (!list.length) return; ckg.appendChild(h('div', 'sh-emt', ad)); list.forEach(e => { const b = h('button', '', e); b.type = 'button'; b.setAttribute('aria-label', e); b.addEventListener('click', ev => { ev.stopPropagation(); emojiKoy(e); }); ckg.appendChild(b); }); };
    grup('Son kullanılanlar', sonEmoji());
    Object.keys(EMOJI).forEach(k => grup(k, EMOJI[k].split(' ')));
  }
  function paintCk() {
    ckg.replaceChildren(); ckg.classList.remove('emo'); ckg.scrollTop = 0;
    if (pack === 'emoji') return paintEmoji();
    CK.LIST.filter(s => s.m === pack && !s.gizli).forEach(s => { const b = h('button'); b.type = 'button'; b.setAttribute('aria-label', s.ad); const i = h('img'); i.src = CK.url(s.k); i.alt = ''; b.appendChild(i); b.addEventListener('click', () => { closeCk(); send(CK.code(s.k)); }); ckg.appendChild(b); });
  }
  ckh.addEventListener('click', e => { const b = e.target.closest('button[data-p]'); if (!b) return; pack = b.dataset.p; ckh.querySelectorAll('button[data-p]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); paintCk(); });
  function closeCk() { ck.classList.remove('on'); ckBtn.setAttribute('aria-expanded', 'false'); }
  ckBtn.addEventListener('click', () => { const on = !ck.classList.contains('on'); if (on) paintCk(); ck.classList.toggle('on', on); ckBtn.setAttribute('aria-expanded', String(on)); });

  // sohbetten bir kişinin profiline git: sohbet kapanır, o profil açılır
  function goProfile(id) {
    if (!id) return; close();
    window.dispatchEvent(new CustomEvent('lef-open-profile', { detail: { id } }));
  }
  const who = $('.sh-who');
  who.addEventListener('click', () => { if (peer) goProfile(peer); });
  who.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && peer) { e.preventDefault(); goProfile(peer); } });

  /* ---------- aç / kapat ---------- */
  let lastFocus = null;
  async function open(id) {
    lastFocus = document.activeElement;
    sh.classList.add('on'); sh.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    if (!id) { box.classList.remove('chat'); peer = null; rb.textContent = 'Mesajlar'; rs.textContent = 'Soldan bir kişi seç'; log.replaceChildren(h('div', 'sh-hello', 'Soldan bir sohbet seç.')); foot.hidden = true; }
    paintList();
    await Promise.all([loadFriends(), loadConvs(), getProfiles([uid])]);
    paintList();
    if (id) openChat(id);
    else if (matchMedia('(min-width:701px)').matches && convs.length) openChat(convs[0].id);   // geniş ekranda en son sohbet açık gelsin
    (sh.querySelector('.sh-row') || sh.querySelector('.sh-x')).focus({ preventScroll: true });
  }
  function close() { menuKapat(); if (duzen) duzenIptal(); sh.classList.remove('on'); sh.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; closeCk(); peer = null; tok++; if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (_) {} }
  sh.querySelectorAll('.sh-x').forEach(b => b.addEventListener('click', close));
  $('.sh-back').addEventListener('click', () => { box.classList.remove('chat'); peer = null; tok++; closeCk(); paintList(); });
  sh.addEventListener('click', e => { if (e.target === sh) close(); if (ck.classList.contains('on') && !e.target.closest('.sh-ck,.sh-ib')) closeCk(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && sh.classList.contains('on')) { if (mnAcik) { menuKapat(); return; } if (duzen) { duzenIptal(); return; } const f2 = sh.querySelector('.sh-fd.on'); if (f2) f2.classList.remove('on'); else if (ck.classList.contains('on')) closeCk(); else close(); } });
  window.addEventListener('lef-open-inbox', () => open(null));
  window.addEventListener('lef-sohbet-ac', e => { const id = e.detail && e.detail.id; if (id) open(id); });   // profildeki Arkadaşsınız menüsü
  window.addEventListener('lef-fav', () => { if (sh.classList.contains('on')) paintList(); });
  { const pb = $('.sh-pb'), git2 = () => { const o = peer && mSabit()[peer]; if (o) { git(o.id); if (!log.querySelector('[data-mid="' + o.id + '"]')) bilgi('Mesaj artık listede değil'); } };
    pb.addEventListener('click', e => { if (e.target.closest('button')) return; git2(); });
    pb.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); git2(); } });
    pb.querySelector('button').addEventListener('click', e => { e.stopPropagation(); const a = mSabit(); delete a[peer]; JY('lefMsabit', a); mSabitCiz(); }); }
  window.addEventListener('lef-open-chat', e => open(e.detail && e.detail.id));
  window.__lefChat = { open };

  /* ---------- alt menüde Sohbet düğmesi (her sekmeden tek dokunuşla; okunmamış sayısı rozetli) ---------- */
  (function dockBtn() {
    const bar = document.getElementById('dockBar'); if (!bar || bar.querySelector('.sh-dock')) return;
    const st = document.createElement('style');
    st.textContent = `.sh-dock{ position:relative; } .sh-dock .sh-dn{ position:absolute; top:3px; right:7px; min-width:17px; height:17px; padding:0 4px; border-radius:9px; background:#ff4d6d; color:var(--yazi-1);
      font-size:10.5px; font-weight:800; line-height:17px; text-align:center; box-shadow:0 0 0 2px var(--gece-0); transform:scale(0); transition:transform .25s cubic-bezier(.3,1.6,.5,1); }
      .sh-dock.var .sh-dn{ transform:scale(1); } .sh-dock.var svg{ color:var(--altin-1); }
      @media (max-width:400px){ .dock-btn{ width:44px; } }`;
    document.head.appendChild(st);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'dock-btn sh-dock'; b.setAttribute('aria-label', 'Sohbet'); b.dataset.label = 'Sohbet';
    b.innerHTML = '<svg viewBox="0 0 18 18"><path d="M3.5 3.75h11a1.25 1.25 0 0 1 1.25 1.25v6.5a1.25 1.25 0 0 1-1.25 1.25H8l-3.5 2.5v-2.5h-1a1.25 1.25 0 0 1-1.25-1.25V5A1.25 1.25 0 0 1 3.5 3.75Z"/><path d="M6 7.5h6M6 9.75h3.5"/></svg><span class="sh-dn" aria-hidden="true"></span>';
    const prof = bar.querySelector('.dock-btn[data-view="profil"]'); if (prof) bar.insertBefore(b, prof); else bar.appendChild(b);
    b.addEventListener('click', () => open(null));
    const say = () => { const n = window.__lefUnread | 0; b.classList.toggle('var', n > 0); b.querySelector('.sh-dn').textContent = n > 9 ? '9+' : String(n); b.setAttribute('aria-label', n ? 'Sohbet, ' + n + ' okunmamış' : 'Sohbet'); };
    window.addEventListener('lef-unread', say); say();
    if (window.__dockInd) try { window.__dockInd(true); } catch (_) {}
  })();

  /* ---------- arkadaşının profilinde "Mesaj" düğmesi ---------- */
  async function profileBtn() {
    const P = window.__lefProfile, info = document.querySelector('#v-profil .pf-info'); if (!info) return;
    let b = document.querySelector('#v-profil .pf-sh') || info.querySelector('.pf-sh');   // profil-duzen.js düğmeyi taşıyabilir
    if (!P || P.mine) { if (b) b.remove(); return; }
    if (!b) { b = h('button', 'fx-open pf-sh'); b.type = 'button'; b.textContent = 'Mesaj'; b.addEventListener('click', () => { const p = window.__lefProfile; if (p) open(p.id); }); info.appendChild(b); }
  }
  window.addEventListener('lef-profile', profileBtn);
  window.addEventListener('lef-rels', () => { loadFriends().then(profileBtn); });
  profileBtn();

  /* ---------- gelen mesaj ---------- */
  const known = {}; let seeded = false, toast = null, toastT = 0;
  function showToast(m) {
    const p = people[m.sender_id] || {};
    if (window.__lefBildirim) {   // ortak bildirim kartı (bildirim.js): yukarı kaydırınca silinir
      window.__lefBildirim.goster({ etiket: 'Yeni mesaj', baslik: nameOf(p), metin: AY('onizleme', true) ? ozet(m.body) : 'Sana yeni bir mesaj gönderdi', ikon: av(p), rozet: '✉', renk: '#d4af37', anahtar: 'msg-' + m.sender_id, sessiz: true, tikla: () => open(m.sender_id) });
      return;
    }
    if (!toast) {
      toast = h('div', 'sh-toast'); toast.setAttribute('role', 'status'); document.body.appendChild(toast);
      // yukarı kaydırınca kapanır (parmağı takip eder); kısa dokunuş sohbeti açar
      let y0 = 0, dy = 0, t0 = 0, surukle = false, kaydi = false;
      const birak = () => { toast.classList.remove('drag'); toast.style.transform = ''; };
      toast.addEventListener('pointerdown', e => { surukle = true; kaydi = false; y0 = e.clientY; dy = 0; t0 = performance.now(); clearTimeout(toastT); toast.classList.add('drag'); try { toast.setPointerCapture(e.pointerId); } catch (_) {} });
      toast.addEventListener('pointermove', e => { if (!surukle) return; dy = e.clientY - y0; if (Math.abs(dy) > 6) kaydi = true;
        const y = dy < 0 ? dy : dy * .25;   // aşağı çekince direnç
        toast.style.transform = `translate(-50%,${y}px)`; toast.style.opacity = String(dy < 0 ? Math.max(.2, 1 + dy / 140) : 1); });
      const bitir = () => { if (!surukle) return; surukle = false; const hiz = dy / Math.max(1, performance.now() - t0);
        toast.style.opacity = '';
        if (dy < -35 || (dy < -8 && hiz < -.4)) { toast.classList.remove('drag'); toast.style.transform = ''; toast.classList.remove('on'); }
        else { birak(); toastT = setTimeout(() => toast.classList.remove('on'), 3000); } };
      toast.addEventListener('pointerup', bitir); toast.addEventListener('pointercancel', bitir);
      toast.addEventListener('click', () => { if (kaydi) { kaydi = false; return; } toast.classList.remove('on'); open(toast.dataset.id); });
    }
    toast.dataset.id = m.sender_id; toast.replaceChildren();
    const tx = h('span'); tx.append(h('small', '', 'Gelen mesaj'), h('b', '', nameOf(p)), h('em', '', ozet(m.body)));
    toast.append(av(p), tx);
    requestAnimationFrame(() => toast.classList.add('on'));
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 4500);
  }
  window.__lefChat.bildirim = showToast;   // üst bildirimi elle göstermek için (deneme)
  async function incoming(m) {
    { const y = log.querySelector('.sh-m.yaz'); if (y) y.remove(); }
    if (!m || known[m.id]) return; known[m.id] = 1;
    await getProfiles([m.sender_id]);
    ses('mesaj');
    if (sh.classList.contains('on') && peer === m.sender_id && !document.hidden) {
      if (!msgs.some(x => x.id === m.id)) { msgs.push(m); paint(false); }
      markSeen(peer, Date.parse(m.created_at)); okundu();
    } else showToast(m);
    loadConvs().then(() => { if (sh.classList.contains('on')) paintList(); });
  }
  async function poll() {
    if (document.hidden) return;
    if (peer && sh.classList.contains('on')) { const son = msgs.filter(m => !m._p && !m._f).slice(-1)[0]; if (son && son.sender_id === uid && !son.read_at) loadMsgs(false); }
    const r = await supabase.from('messages').select('id,sender_id,receiver_id,body,created_at,read_at,edited_at').eq('receiver_id', uid).order('created_at', { ascending: false }).limit(10);
    if (r.error || !r.data) return;
    if (!seeded) { r.data.forEach(m => { known[m.id] = 1; }); seeded = true; return; }
    const fresh = r.data.filter(m => !known[m.id]).reverse();
    fresh.slice(0, -1).forEach(m => { known[m.id] = 1; if (peer === m.sender_id && !msgs.some(x => x.id === m.id)) msgs.push(m); });
    if (fresh.length) incoming(fresh[fresh.length - 1]);
  }
  try { supabase.channel('dm-' + uid).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'receiver_id=eq.' + uid }, p => { if (p.new) incoming(p.new); }).subscribe(); } catch (_) {}
  poll(); loadConvs(); loadFriends();
  setInterval(poll, 10000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (peer) loadMsgs(false); poll(); });
})();
