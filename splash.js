/* Tema: site yalnız koyu temayla çalışır; eski açık tema tercihi temizlenir. */
(function () {
  try { if (localStorage.getItem('lef_theme')) localStorage.removeItem('lef_theme'); } catch (e) {}
  document.documentElement.removeAttribute('data-theme');
})();

/* Eski siyah arma açılışı kaldırıldı: tek açılış sistemi acilis.js (oturumda bir kez, en fazla 2,5 sn). */
/* İlk ziyarette açılış perdesi gelene kadar sayfa görünmesin (parlama olmasın); 3 sn güvenlik sınırı. */
(function () {
  try { if (sessionStorage.getItem('ltfAcilis')) return; } catch (e) { return; }
  var h = document.documentElement; h.classList.add('ac-bekle');
  var s = document.createElement('style'); s.id = 'acBekle';
  s.textContent = 'html.ac-bekle{background:#0A0F22}html.ac-bekle body{visibility:hidden}';
  document.head.appendChild(s);
  setTimeout(function () { h.classList.remove('ac-bekle'); }, 3000);
})();
