/* ============================================================
   ARKADAŞLIK SİSTEMİ
   Kurulum:
     1) arkadaslik-kurulum.sql dosyasını Supabase > SQL Editor'da çalıştır.
     2) app.html içinde <script type="module" src="friends.js"></script> satırı var (ardevyl.js'ten önce).
   Ne yapar:
     - Başkasının profilinde: Arkadaş ekle / İstek gönderildi / Kabul et / Arkadaşsınız ▾
       (Arkadaşsınız'a dokununca menü: Favorilere ekle · Mesaj gönder · Arkadaşlıktan çıkar)
     - Kendi profilinde: "Arkadaşlar" düğmesi (bekleyen istek sayısı rozetiyle)
     - Panelde: Arkadaşlar, İstekler (gelen/giden), Ekle (üye arama) sekmeleri
   ============================================================ */
import { supabase, FUNCTIONS_URL } from './config.js';

(async function main() {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var BASE = FUNCTIONS_URL.replace('/functions/v1', '');
  function safeUrl(u) {
    return (typeof u === 'string' && u.indexOf(BASE + '/storage/v1/object/public/') === 0) ? u : null;
  }

  var uid = null;
  try {
    var s = await supabase.auth.getSession();
    uid = s.data.session && s.data.session.user.id;
  } catch (_) {}
  if (!uid) return;

  var head = $('.pf-head');
  if (!head) return;

  /* ---------- CSS ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.fr-acts{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 4px}' +
    '.fr-btn{position:relative;height:36px;padding:0 16px;border-radius:999px;border:1px solid color-mix(in srgb,var(--fildisi-1) 20%,transparent);background:transparent;color:var(--yazi-1);font:inherit;font-size:13px;cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s}' +
    '.fr-btn:hover{background:color-mix(in srgb,var(--fildisi-1) 10%,transparent)}' +
    '.fr-btn.pri{background:var(--fildisi-1);color:var(--murekkep-1);border-color:var(--fildisi-1);font-weight:600}.fr-btn.pri:hover{background:var(--fildisi-1)}' +
    '.fr-btn.dng:hover{background:rgba(255,77,109,.16);border-color:rgba(255,77,109,.6);color:#ff9aae}' +
    '.fr-btn:disabled{opacity:.55;cursor:default;background:transparent}' +
    '.fr-btn.dost{display:inline-flex;align-items:center;gap:6px;background:color-mix(in srgb,var(--fildisi-1) 8%,transparent)}.fr-btn.dost svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;transition:transform .2s}.fr-btn.dost[aria-expanded="true"] svg{transform:rotate(180deg)}.fr-btn.dost .st{color:var(--altin-1)}' +
    '.fr-pop{position:fixed;z-index:90;min-width:220px;padding:6px;border-radius:16px;background:linear-gradient(180deg,var(--gece-2),var(--gece-1));border:1px solid color-mix(in srgb,var(--fildisi-1) 14%,transparent);box-shadow:0 22px 50px -14px color-mix(in srgb,var(--gece-0) 80%,transparent);animation:frPop .2s cubic-bezier(.2,1.25,.4,1) both}' +
    '@keyframes frPop{from{opacity:0;transform:translateY(-6px) scale(.94)}}' +
    '.fr-pop button{display:flex;align-items:center;gap:12px;width:100%;padding:11px 12px;border:0;border-radius:11px;background:none;color:var(--yazi-1);font:inherit;font-size:14.5px;font-weight:600;text-align:left;cursor:pointer}' +
    '.fr-pop button:hover,.fr-pop button:focus-visible{background:color-mix(in srgb,var(--fildisi-1) 8%,transparent);outline:none}' +
    '.fr-pop button svg{flex:none;width:19px;height:19px;fill:none;stroke:#cfd3dc;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.fr-pop button.fav svg{stroke:var(--altin-1)}.fr-pop button.fav.on svg{fill:var(--altin-1)}' +
    '.fr-pop button.dng{color:#ff7b8f}.fr-pop button.dng svg{stroke:#ff7b8f}.fr-pop hr{height:1px;margin:4px 8px;border:0;background:color-mix(in srgb,var(--fildisi-1) 10%,transparent)}' +
    '.fr-dot{display:inline-grid;place-items:center;min-width:18px;height:18px;margin-left:8px;padding:0 5px;border-radius:999px;background:#ff4d6d;color:var(--yazi-1);font-size:11px;font-weight:700}' +
    '.fr-msg{font-size:12.5px;color:var(--yazi-2)}.fr-msg.err{color:#ffb3b3}' +
    '#frBox .st-card{background:var(--gece-1);border-color:color-mix(in srgb,var(--fildisi-1) 9%,transparent);box-shadow:0 -10px 40px -10px color-mix(in srgb,var(--gece-0) 80%,transparent)}' +
    '.fr-tabs{display:flex;gap:4px;padding:3px;border-radius:999px;background:color-mix(in srgb,var(--fildisi-1) 7%,transparent);margin:6px 0 10px}' +
    '.fr-tabs button{flex:1;padding:8px 6px;border:0;border-radius:999px;background:transparent;color:var(--yazi-2);font:inherit;font-size:13px;cursor:pointer;white-space:nowrap;transition:background .2s,color .2s}' +
    '.fr-tabs button.on{background:var(--fildisi-1);color:var(--murekkep-1);font-weight:600}' +
    '.fr-tabs .fr-dot{margin-left:5px;height:16px;min-width:16px;font-size:10px}' +
    '.fr-list{max-height:min(60vh,480px);overflow-y:auto;scrollbar-width:thin;margin:0 -6px;padding:0 6px}' +
    '.fr-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 8px;margin:0 -8px;border-radius:14px;transition:background .15s}' +
    '.fr-row:hover{background:color-mix(in srgb,var(--fildisi-1) 5%,transparent)}' +
    '.fr-who{display:flex;align-items:center;gap:12px;min-width:0;flex:1;padding:0;border:0;background:transparent;color:var(--yazi-1);font:inherit;font-size:14px;text-align:left;cursor:pointer}' +
    '.fr-av{position:relative;flex:none;width:42px;height:42px}' +
    '.fr-av img,.fr-av i{width:42px;height:42px;border-radius:50%;object-fit:cover;background:var(--gece-3);display:grid;place-items:center;font-style:normal;font-size:16px;font-weight:700;color:var(--yazi-1)}' +
    '.fr-av .fr-un{position:absolute;right:-1px;top:-1px;width:12px;height:12px;border-radius:50%;background:#3b82f6;border:2px solid var(--gece-1)}' +
    '.fr-tx{display:block;min-width:0}' +
    '.fr-tx b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.fr-tx small{display:block;margin-top:1px;font-size:12px;color:var(--yazi-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.fr-bx{display:flex;gap:6px;flex:none}.fr-bx .fr-btn{height:32px;padding:0 12px;font-size:12.5px}' +
    '.fr-h{margin:14px 0 4px;font-size:11.5px;color:var(--yazi-2);text-transform:uppercase;letter-spacing:.06em}' +
    '.fr-sk{display:flex;align-items:center;gap:12px;padding:10px 0}.fr-sk i{width:42px;height:42px;border-radius:50%;flex:none}.fr-sk b{flex:1;height:14px;border-radius:8px}' +
    '.fr-empty{padding:26px 8px;font-size:13px;color:var(--yazi-2);text-align:center;line-height:1.5}' +
    '.fr-empty .fr-btn{margin-top:12px}' +
    '.fr-srch{display:block;width:100%;height:42px;margin-bottom:8px;padding:0 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--fildisi-1) 14%,transparent);background:color-mix(in srgb,var(--fildisi-1) 6%,transparent);color:var(--yazi-1);font:inherit;font-size:16px;outline:0}' +
    '.fr-srch[hidden]{display:none}' +
    '.fr-srch:focus{border-color:color-mix(in srgb,var(--fildisi-1) 40%,transparent)}';
  document.head.appendChild(css);

  /* ---------- durum ---------- */
  var rels = [], people = {}, ready = true, loaded = false, tab = 'friends', sheetOpen = false;
  var cur = window.__lefProfile || null;

  function relOf(id) {
    for (var i = 0; i < rels.length; i++) {
      if (rels[i].requester_id === id || rels[i].addressee_id === id) return rels[i];
    }
    return null;
  }
  function otherId(r) { return r.requester_id === uid ? r.addressee_id : r.requester_id; }
  function incoming() { return rels.filter(function (r) { return r.status === 'pending' && r.addressee_id === uid; }); }
  function outgoing() { return rels.filter(function (r) { return r.status === 'pending' && r.requester_id === uid; }); }
  function friends() { return rels.filter(function (r) { return r.status === 'accepted'; }); }

  async function loadRels() {
    try { return await loadRels0(); } finally { loaded = true; if (typeof paintSheet === 'function') paintSheet(); }
  }
  async function loadRels0() {
    var res = await supabase.from('friendships')
      .select('id,requester_id,addressee_id,status,created_at')
      .order('created_at', { ascending: false }).limit(500);
    if (res.error) {
      if (ready) console.warn('[friends] friendships okunamadı. arkadaslik-kurulum.sql çalıştırıldı mı?', res.error.message);
      ready = false; return false;
    }
    ready = true;
    rels = res.data || [];
    var need = [];
    rels.forEach(function (r) { var o = otherId(r); if (!people[o] && need.indexOf(o) < 0) need.push(o); });
    if (need.length) {
      var pr = await supabase.from('profiles').select('id,username,display_name,avatar_url,role').in('id', need);
      (pr.data || []).forEach(function (p) { people[p.id] = p; });
    }
    return true;
  }

  /* ---------- küçük yardımcılar ---------- */
  function btn(label, cls, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'fr-btn' + (cls ? ' ' + cls : ''); b.textContent = label;
    if (fn) b.addEventListener('click', fn); else b.disabled = true;
    return b;
  }
  var ERR = {
    not_authenticated: 'Giriş yapmalısın.', invalid_target: 'Geçersiz kullanıcı.',
    user_not_found: 'Kullanıcı bulunamadı.', too_many_requests: 'Çok fazla bekleyen isteğin var.',
    not_found: 'İstek artık yok.'
  };
  function errText(e) {
    var m = (e && e.message) || '';
    for (var k in ERR) if (m.indexOf(k) > -1) return ERR[k];
    return 'İşlem başarısız, tekrar dene.';
  }
  var msgT = null;
  function flash(t, err) {
    [acts.msg, sheetMsg].forEach(function (el) {
      if (!el) return; el.textContent = t || ''; el.classList.toggle('err', !!err);
    });
    clearTimeout(msgT);
    if (t) msgT = setTimeout(function () { flash(''); }, 4000);
  }
  var busy = false;
  async function act(fn, args, okText) {
    if (busy) return null; busy = true;
    var res = await supabase.rpc(fn, args);
    busy = false;
    if (res.error) { flash(errText(res.error), true); return null; }
    await loadRels(); paintAll();
    var okMap = { sent: 'İstek gönderildi.', accepted: 'Artık arkadaşsınız!', already_sent: 'İstek zaten gönderilmiş.', already_friends: 'Zaten arkadaşsınız.', declined: 'İstek reddedildi.', removed: 'Kaldırıldı.' };
    flash(okText || okMap[res.data] || '');
    return res.data;
  }

  /* ---------- favoriler (bu cihazda; sohbet listesinde en üstte ve yıldızlı görünür) ---------- */
  var FAV_K = 'lefFav';
  function favList() { try { var a = JSON.parse(localStorage.getItem(FAV_K) || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; } }
  function isFav(id) { return favList().indexOf(id) > -1; }
  function favToggle(id) {
    var a = favList(), i = a.indexOf(id);
    if (i > -1) a.splice(i, 1); else a.unshift(id);
    try { localStorage.setItem(FAV_K, JSON.stringify(a.slice(0, 50))); } catch (_) {}
    window.dispatchEvent(new Event('lef-fav')); return i < 0;
  }
  window.__lefFav = { list: favList, has: isFav, toggle: favToggle };
  var IKF = {
    yildiz: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    mesaj: '<path d="M4 5.5h16v10.5H9l-5 4z"/>',
    cik: '<circle cx="10" cy="8" r="3.5"/><path d="M3.5 19.5c.6-3 3.3-4.8 6.5-4.8 1.6 0 3 .4 4.1 1.1"/><path d="M16 17.5h5"/>'
  };
  var pop = null;
  function popKapat() { if (!pop) return; pop.el.remove(); if (pop.btn) pop.btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', pop.dis, true); removeEventListener('keydown', pop.tus); pop = null; }
  function dostMenu(b, id) {
    if (pop && pop.btn === b) return popKapat();
    popKapat();
    var el = document.createElement('div'); el.className = 'fr-pop'; el.setAttribute('role', 'menu');
    function oge(cls, ik, ad, fn) {
      var x = document.createElement('button'); x.type = 'button'; x.className = cls; x.setAttribute('role', 'menuitem');
      x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + IKF[ik] + '</svg>'; var sp = document.createElement('span'); sp.textContent = ad; x.appendChild(sp);
      x.addEventListener('click', function (e) { e.stopPropagation(); popKapat(); fn(); }); el.appendChild(x);
    }
    var fv = isFav(id);
    oge('fav' + (fv ? ' on' : ''), 'yildiz', fv ? 'Favorilerden çıkar' : 'Favorilere ekle', function () { var on = favToggle(id); flash(on ? 'Favorilere eklendi.' : 'Favorilerden çıkarıldı.'); paintAll(); });
    oge('', 'mesaj', 'Mesaj gönder', function () { window.dispatchEvent(new CustomEvent('lef-sohbet-ac', { detail: { id: id } })); });
    el.appendChild(document.createElement('hr'));
    oge('dng', 'cik', 'Arkadaşlıktan çıkar', function () { if (confirm('Arkadaşlıktan çıkarılsın mı?')) act('remove_friendship', { other: id }); });
    document.body.appendChild(el);
    var r = b.getBoundingClientRect(), w = el.offsetWidth, hgt = el.offsetHeight;
    var x = Math.max(10, Math.min(innerWidth - w - 10, r.left)), y = r.bottom + 8; if (y + hgt > innerHeight - 10) y = Math.max(10, r.top - hgt - 8);
    el.style.left = x + 'px'; el.style.top = y + 'px';
    b.setAttribute('aria-expanded', 'true');
    pop = { el: el, btn: b, dis: function (e) { if (!el.contains(e.target) && e.target !== b && !b.contains(e.target)) popKapat(); }, tus: function (e) { if (e.key === 'Escape') { popKapat(); b.focus(); } } };
    document.addEventListener('pointerdown', pop.dis, true); addEventListener('keydown', pop.tus);
    var ilk = el.querySelector('button'); if (ilk && matchMedia('(hover:hover)').matches) ilk.focus();
  }

  /* bir kişiyle ilişkiye göre düğmeler (profilde ve aramada ortak) */
  function relButtons(id) {
    var r = relOf(id);
    if (!r) return [btn('Arkadaş ekle', 'pri', function () { act('send_friend_request', { target: id }); })];
    if (r.status === 'accepted') return [
      (function () {
        var b = btn('', 'dost', function () { dostMenu(b, id); });
        b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false');
        b.innerHTML = (isFav(id) ? '<span class="st" aria-label="Favori">★</span>' : '') + '<span>Arkadaşsınız</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="m3 4.5 3 3 3-3"/></svg>';
        return b;
      })()
    ];
    if (r.requester_id === uid) return [
      btn('İstek gönderildi', '', null),
      btn('İptal', '', function () { act('remove_friendship', { other: id }); })
    ];
    return [
      btn('Kabul et', 'pri', function () { act('respond_friend_request', { req: r.id, accept: true }); }),
      btn('Reddet', '', function () { act('respond_friend_request', { req: r.id, accept: false }); })
    ];
  }

  function openProfile(id) {
    closeSheet();
    window.dispatchEvent(new CustomEvent('lef-open-profile', { detail: { id: id } }));
  }

  function ago(t) {
    var d = Math.floor((Date.now() - Date.parse(t)) / 86400000);
    return d <= 0 ? 'Bugün' : d === 1 ? 'Dün' : d + ' gün önce';
  }
  function nameOf(p) { return (p && (p.display_name || p.username)) || 'Üye'; }
  function avatarOf(id, p) {
    var w = document.createElement('span'); w.className = 'fr-av'; if (id) w.dataset.akid = id;
    var au = safeUrl(p && p.avatar_url), a;
    if (au) { a = document.createElement('img'); a.src = au; a.alt = ''; a.loading = 'lazy'; }
    else { a = document.createElement('i'); a.textContent = nameOf(p).trim().charAt(0).toUpperCase(); }
    w.appendChild(a);
    var um = window.__lefUnreadMap;
    if (um && um[id]) { var u = document.createElement('span'); u.className = 'fr-un'; u.title = 'Yeni mesaj'; w.appendChild(u); }
    return w;
  }

  function row(id, p, btns, sub) {
    var d = document.createElement('div'); d.className = 'fr-row';
    var who = document.createElement('button'); who.type = 'button'; who.className = 'fr-who';
    var tx = document.createElement('span'); tx.className = 'fr-tx';
    var nm = document.createElement('b'); nm.textContent = nameOf(p);
    tx.appendChild(nm);
    if (sub) { var sm = document.createElement('small'); sm.textContent = sub; tx.appendChild(sm); }
    who.append(avatarOf(id, p), tx);
    who.addEventListener('click', function () { openProfile(id); });
    var bx = document.createElement('span'); bx.className = 'fr-bx';
    btns.forEach(function (b) { bx.appendChild(b); });
    d.append(who, bx);
    return d;
  }
  function handle(p) { return p && p.username ? '@' + p.username : ''; }

  /* ---------- profil sayfasındaki düğmeler ---------- */
  var acts = document.createElement('div');
  acts.className = 'fr-acts';
  acts.msg = document.createElement('span'); acts.msg.className = 'fr-msg'; acts.msg.setAttribute('role', 'status');
  head.insertAdjacentElement('afterend', acts);

  function dot(n) {
    var s = document.createElement('span'); s.className = 'fr-dot'; s.textContent = n > 99 ? '99+' : String(n); return s;
  }
  function paintActs() {
    acts.replaceChildren();
    acts.hidden = !ready || !cur;
    if (acts.hidden) return;
    if (cur.mine) {
      var b = btn('Arkadaşlar', 'pri', openSheet);
      var n = incoming().length;
      if (n) b.appendChild(dot(n));
      acts.appendChild(b);
      var sc = btn('Sohbet', '', function () { window.dispatchEvent(new Event('lef-open-inbox')); });   // sohbet.js mesaj ekranını açar
      var un = window.__lefUnread | 0;
      if (un) sc.appendChild(dot(un));
      acts.appendChild(sc);
    } else {
      relButtons(cur.id).forEach(function (x) { acts.appendChild(x); });
    }
    acts.appendChild(acts.msg);
  }

  /* ---------- panel (sheet) ---------- */
  var box = document.createElement('div');
  box.className = 'st'; box.id = 'frBox'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML =
    '<div class="st-card" role="dialog" aria-modal="true" aria-label="Arkadaşlar">' +
      '<div class="st-top"><b>Arkadaşlar</b><button type="button" id="frX" aria-label="Kapat">&times;</button></div>' +
      '<div class="fr-tabs">' +
        '<button type="button" data-t="friends">Arkadaşlar</button>' +
        '<button type="button" data-t="reqs">İstekler</button>' +
        '<button type="button" data-t="add">Ekle</button>' +
      '</div>' +
      '<input type="search" class="fr-srch" id="frQ" placeholder="Arkadaşlarında ara" maxlength="30" autocomplete="off" hidden>' +
      '<div class="fr-list" id="frList"></div>' +
      '<div class="fr-msg" id="frMsg" role="status" style="margin-top:8px;min-height:16px"></div>' +
    '</div>';
  document.body.appendChild(box);
  var list = $('#frList', box), sheetMsg = $('#frMsg', box), frQ = $('#frQ', box);
  frQ.addEventListener('input', function () { paintSheet(); });

  function openSheet() {
    sheetOpen = true; tab = incoming().length ? 'reqs' : 'friends'; frQ.value = '';
    box.classList.add('on'); box.setAttribute('aria-hidden', 'false');
    loadRels().then(paintAll); paintAll();
  }
  function closeSheet() {
    sheetOpen = false; box.classList.remove('on'); box.setAttribute('aria-hidden', 'true');
  }
  $('#frX', box).addEventListener('click', closeSheet);
  box.addEventListener('click', function (e) { if (e.target === box) closeSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheetOpen) closeSheet(); });
  box.querySelectorAll('.fr-tabs button').forEach(function (b) {
    b.addEventListener('click', function () { tab = b.dataset.t; paintSheet(); });
  });

  function empty(t, cta) {
    var d = document.createElement('div'); d.className = 'fr-empty'; d.textContent = t;
    if (cta) { d.appendChild(document.createElement('br')); d.appendChild(btn(cta.label, 'pri', cta.fn)); }
    return d;
  }
  function heading(t) { var d = document.createElement('div'); d.className = 'fr-h'; d.textContent = t; return d; }
  var LABELS = { friends: 'Arkadaşlar', reqs: 'İstekler', add: 'Ekle' };

  function paintSheet() {
    if (!sheetOpen) return;
    var nIn = incoming().length, nFr = friends().length;
    box.querySelectorAll('.fr-tabs button').forEach(function (b) {
      var t = b.dataset.t;
      b.classList.toggle('on', t === tab);
      b.textContent = LABELS[t] + (t === 'friends' && loaded && ready && nFr ? ' (' + nFr + ')' : '');
      if (t === 'reqs' && nIn) b.appendChild(dot(nIn));
    });
    frQ.hidden = !(tab === 'friends' && loaded && ready && nFr >= 6);
    if (tab === 'add') { paintAdd(); return; }
    list.replaceChildren();
    if (!loaded) {
      for (var k = 0; k < 4; k++) { var sk = document.createElement('div'); sk.className = 'fr-sk'; sk.innerHTML = '<i class="sk"></i><b class="sk"></b>'; list.appendChild(sk); }
      return;
    }
    if (!ready) { list.appendChild(empty('Arkadaşlık sistemi hazır değil.')); return; }
    if (tab === 'friends') {
      var fl = friends().map(function (r) { var id = otherId(r); return { id: id, p: people[id] }; });
      fl.sort(function (x, y) { return nameOf(x.p).localeCompare(nameOf(y.p), 'tr'); });
      var q = frQ.hidden ? '' : frQ.value.trim().toLocaleLowerCase('tr');
      if (q) fl = fl.filter(function (x) { return (nameOf(x.p) + ' ' + ((x.p && x.p.username) || '')).toLocaleLowerCase('tr').indexOf(q) > -1; });
      if (!fl.length) {
        list.appendChild(q ? empty('Eşleşen arkadaş yok.') :
          empty('Henüz arkadaşın yok.', { label: 'Arkadaş ekle', fn: function () { tab = 'add'; paintSheet(); } }));
        return;
      }
      var um = window.__lefUnreadMap || {};
      fl.sort(function (x, y) { return (um[y.id] ? 1 : 0) - (um[x.id] ? 1 : 0); });   // yeni mesajı olanlar üstte (kendi içinde A-Z)
      fl.forEach(function (x) {
        var bl = [];
        if (window.__lefHediye) bl.push(window.__lefHediye.dugme(x.id, nameOf(x.p)));
        list.appendChild(row(x.id, x.p, bl.concat([
          btn('Mesaj', 'pri', function () { openProfile(x.id); }),
          btn('Çıkar', 'dng', function () { if (confirm('Arkadaşlıktan çıkarılsın mı?')) act('remove_friendship', { other: x.id }); })
        ]), handle(x.p)));
      });
    } else {
      var inc = incoming(), out = outgoing();
      if (!inc.length && !out.length) { list.appendChild(empty('Bekleyen istek yok.')); return; }
      if (inc.length) {
        list.appendChild(heading('Gelen istekler (' + inc.length + ')'));
        inc.forEach(function (r) {
          var id = otherId(r);
          list.appendChild(row(id, people[id], [
            btn('Kabul et', 'pri', function () { act('respond_friend_request', { req: r.id, accept: true }); }),
            btn('Reddet', 'dng', function () { act('respond_friend_request', { req: r.id, accept: false }); })
          ], handle(people[id]) + ' · ' + ago(r.created_at)));
        });
      }
      if (out.length) {
        list.appendChild(heading('Gönderdiklerin (' + out.length + ')'));
        out.forEach(function (r) {
          var id = otherId(r);
          list.appendChild(row(id, people[id], [
            btn('İptal', 'dng', function () { act('remove_friendship', { other: id }); })
          ], handle(people[id]) + ' · ' + ago(r.created_at)));
        });
      }
    }
  }

  /* "Ekle" sekmesi: üye ara */
  var qT = null, lastQ = '';
  function paintAdd() {
    list.replaceChildren();
    var inp = document.createElement('input');
    inp.type = 'search'; inp.className = 'fr-srch'; inp.placeholder = 'Kullanıcı adı ara'; inp.maxLength = 30; inp.autocomplete = 'off';
    inp.value = lastQ;
    var out = document.createElement('div');
    list.append(inp, out);
    function run() {
      var q = inp.value.trim().replace(/[^\p{L}\p{N}_.]/gu, '');
      lastQ = inp.value;
      out.replaceChildren();
      if (q.length < 2) { out.appendChild(empty('En az 2 harf yaz.')); return; }
      clearTimeout(qT);
      qT = setTimeout(async function () {
        var f = 'username.ilike.%' + q + '%,display_name.ilike.%' + q + '%';
        var res = await supabase.from('profiles').select('id,username,display_name,avatar_url,role').or(f).limit(10);
        out.replaceChildren();
        var data = (res.data || []).filter(function (u) { return u.id !== uid; });
        if (res.error) { out.appendChild(empty('Arama başarısız.')); return; }
        if (!data.length) { out.appendChild(empty('Kimse bulunamadı.')); return; }
        data.forEach(function (u) { people[u.id] = people[u.id] || u; out.appendChild(row(u.id, u, relButtons(u.id), handle(u))); });
      }, 300);
    }
    inp.addEventListener('input', run);
    if (inp.value) run(); else out.appendChild(empty('Arkadaş eklemek için kullanıcı adı veya ismi yaz.'));
    setTimeout(function () { inp.focus(); }, 50);
  }

  /* arama sonuçlarındaki düğmeler değişince yeniden çiz (yazı kutusunu bozmadan) */
  function repaintSearchRows() {
    var inp = $('.fr-srch', list);
    if (inp && inp.value.trim().length >= 2) inp.dispatchEvent(new Event('input'));
  }

  function paintAll() {
    window.dispatchEvent(new Event('lef-rels'));   // sohbet.js arkadaşlık değişimini buradan duyar
    paintActs();
    if (sheetOpen) { if (tab === 'add') repaintSearchRows(); else paintSheet(); }
    paintBadgeOnly();
  }
  function paintBadgeOnly() {
    if (sheetOpen && tab !== 'add') return;
    var t = box.querySelector('.fr-tabs button[data-t="reqs"]');
    if (!t) return;
    var old = t.querySelector('.fr-dot'); if (old) old.remove();
    var n = incoming().length; if (n) t.appendChild(dot(n));
  }

  /* ---------- olaylar ---------- */
  window.addEventListener('lef-profile', function () {
    cur = window.__lefProfile || null;
    paintActs();
  });
  window.addEventListener('lef-unread', function () { if (!sheetOpen) paintActs(); else if (tab === 'friends') paintSheet(); });   // sohbet.js okunmamış sayısını bildirir
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) loadRels().then(paintAll);
  });
  setInterval(function () { if (!document.hidden) loadRels().then(paintAll); }, 60000);
  window.addEventListener('lef-rels-yenile', function () { loadRels().then(paintAll); });   // bildirim.js: istek kabul edildi / yeni istek

  await loadRels();
  if (!sheetOpen) paintActs();
  paintSheet();
})();