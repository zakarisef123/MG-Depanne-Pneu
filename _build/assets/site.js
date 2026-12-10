/* Suivi serveur des contacts : mémorise le clic d'annonce (gclid) pour la session, puis signale chaque appel
   ou WhatsApp confirmé à /api/lead. Fonctionne même si les cookies sont refusés (sessionStorage, effacé à la
   fermeture de l'onglet). Sert à importer les contacts dans Google Ads. */
(function () {
  var K = 'ads_clk';
  try {
    var q = new URLSearchParams(location.search), g = q.get('gclid'), b = q.get('gbraid'), w = q.get('wbraid');
    if (g || b || w) sessionStorage.setItem(K, JSON.stringify({ g: g || '', b: b || '', w: w || '', c: q.get('gad_campaignid') || '', t: Date.now(), l: location.pathname }));
  } catch (e) {}
  window.srvLead = function (n) {
    var s = null;
    try { s = JSON.parse(sessionStorage.getItem(K) || 'null'); } catch (e) {}
    var body = JSON.stringify({ e: n, p: location.pathname, ad: s });
    try {
      if (!(navigator.sendBeacon && navigator.sendBeacon('/api/lead', new Blob([body], { type: 'text/plain' }))))
        fetch('/api/lead', { method: 'POST', body: body, keepalive: true });
    } catch (e) {}
  };
})();
/* MG Dépanne Pneus — interactions légères (aucune dépendance) */
(function () {
  var d = document, root = d.documentElement;
  root.classList.add('js');

  /* En-tête : bordure au scroll */
  var hdr = d.getElementById('hdr');
  var onScroll = function () { if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Menu mobile */
  var drawer = d.getElementById('drawer'), opener = d.querySelector('[data-open]');
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    d.body.style.overflow = open ? 'hidden' : '';
    if (opener) opener.setAttribute('aria-expanded', open);
    if (open) { var f = drawer.querySelector('[data-close]'); f && f.focus(); } else if (opener) opener.focus();
  }
  d.querySelectorAll('[data-open]').forEach(function (b) { b.addEventListener('click', function () { setDrawer(true); }); });
  d.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { setDrawer(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer && drawer.classList.contains('open')) setDrawer(false); });

  /* Menus déroulants (clavier / tactile) */
  d.querySelectorAll('.dd > button').forEach(function (b) {
    b.addEventListener('click', function () {
      var dd = b.parentNode, open = !dd.classList.contains('open');
      d.querySelectorAll('.dd.open').forEach(function (x) { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); });
      dd.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
    });
  });
  d.addEventListener('click', function (e) { if (!e.target.closest('.dd')) d.querySelectorAll('.dd.open').forEach(function (x) { x.classList.remove('open'); }); });

  /* Heure en direct */
  var live = d.getElementById('live-text');
  function tick() {
    var n = new Date(), h = String(n.getHours()).padStart(2, '0'), m = String(n.getMinutes()).padStart(2, '0');
    live.innerHTML = 'Il est <time>' + h + ':' + m + '</time> : un dépanneur est disponible maintenant';
  }
  if (live) { tick(); setInterval(tick, 30000); }

  /* Moment typographique : se révèle une fois quand il entre à l'écran */
  var st = d.querySelector('.st-big');
  if (st && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { st.classList.add('on'); io.disconnect(); } }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
    setTimeout(function () { st.classList.add('on'); }, 4000);
    io.observe(st);
  } else if (st) st.classList.add('on');

  /* Envoi de la position GPS sur WhatsApp */
  var WA = 'https://wa.me/33748488744?text=';
  d.querySelectorAll('.js-geo').forEach(function (b) {
    b.addEventListener('click', function () {
      var msg = d.querySelector('.share-msg');
      var fallback = function () { track('clic_whatsapp', b); location.href = WA + encodeURIComponent("Bonjour, j'ai un pneu crevé, je suis à "); };
      if (!navigator.geolocation) return fallback();
      if (msg) msg.textContent = 'Localisation en cours…';
      navigator.geolocation.getCurrentPosition(function (p) {
        var lat = p.coords.latitude.toFixed(6), lng = p.coords.longitude.toFixed(6);
        var txt = "Bonjour, j'ai un pneu crevé. Ma position : https://maps.google.com/?q=" + lat + ',' + lng;
        if (msg) msg.textContent = 'Position trouvée, ouverture de WhatsApp…';
        track('clic_whatsapp', b);
        location.href = WA + encodeURIComponent(txt);
      }, function () { if (msg) msg.textContent = 'Position refusée : écrivez votre adresse dans WhatsApp.'; fallback(); }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
    });
  });

  /* Formulaire de demande : fenêtre, service pré-rempli, position GPS */
  var dlg = d.getElementById('lead-dialog');
  function openForm(service, from) {
    if (!dlg || typeof dlg.showModal !== 'function') { location.href = '/contact/#formulaire'; return; }
    if (drawer && drawer.classList.contains('open')) setDrawer(false);
    if (service) { var sel = dlg.querySelector('select[name="Service"]'); if (sel) sel.value = service; }
    dlg.showModal(); d.body.style.overflow = 'hidden';
    var f = dlg.querySelector('input[name="Nom"]'); if (f) setTimeout(function () { f.focus(); }, 60);
    push('ouverture_formulaire', { link_location: from || 'page' });
  }
  if (dlg) {
    dlg.addEventListener('close', function () { d.body.style.overflow = ''; });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.querySelectorAll('[data-close-form]').forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open-form]');
    if (b) { e.preventDefault(); openForm(b.getAttribute('data-service'), where(b)); return; }
    // Carte de service : un appui sur la carte (hors liens et boutons) ouvre le formulaire
    var card = e.target.closest('.card[data-service]');
    if (card && !e.target.closest('a,button')) openForm(card.getAttribute('data-service'), 'carte_service');
  });
  d.querySelectorAll('[data-lead-form]').forEach(function (form) {
    var pg = form.querySelector('[data-page]'); if (pg) pg.value = location.href;
    form.addEventListener('submit', function () {
      var btn = form.querySelector('.f-submit'); if (btn) { btn.disabled = true; btn.textContent = 'Envoi en cours…'; }
      push('envoi_formulaire_clic', {});
    });
  });
  d.querySelectorAll('.f-geo').forEach(function (b) {
    b.addEventListener('click', function () {
      var input = d.getElementById(b.getAttribute('data-geo')), msg = b.closest('.f-field').querySelector('.f-geo-msg');
      if (!navigator.geolocation) { msg.textContent = 'Position non disponible sur cet appareil.'; return; }
      msg.textContent = 'Localisation en cours…';
      navigator.geolocation.getCurrentPosition(function (p) {
        var lat = p.coords.latitude.toFixed(6), lng = p.coords.longitude.toFixed(6);
        input.value = (input.value ? input.value + ' — ' : '') + 'Position GPS : https://maps.google.com/?q=' + lat + ',' + lng;
        msg.textContent = 'Position ajoutée. Précisez un repère si besoin.';
      }, function () { msg.textContent = 'Position refusée : tapez votre adresse.'; }, { enableHighAccuracy: true, timeout: 9000 });
    });
  });

  /* Mesure : événements envoyés à Google Tag Manager (balises Ads et GA4 configurées dans GTM) */
  function push(n, data) {
    window.dataLayer = window.dataLayer || [];
    data = data || {}; data.event = n; data.page_path = location.pathname;
    window.dataLayer.push(data);
  }
  function where(a) {
    var z = a.closest('header,section,footer,nav,.drawer');
    if (!z) return 'page';
    if (z.classList.contains('drawer')) return 'menu_mobile';
    if (z.tagName === 'HEADER') return 'header';
    if (z.tagName === 'FOOTER') return 'footer';
    if (z.tagName === 'NAV') return 'barre_mobile';
    return z.getAttribute('data-s') || 'section';
  }
  /* Anti-clics fantômes : l'événement n'est envoyé que si le téléphone ouvre vraiment l'appel ou WhatsApp
     (la page passe en arrière-plan dans les 8 s). Un « Annuler » sur iPhone ou une touche par erreur ne compte pas.
     Un seul envoi par type et par page vue. */
  var sent = {};
  function onLeave(n, cb) {
    if (sent[n]) return;
    var done = false, t;
    function off() { d.removeEventListener('visibilitychange', vis); window.removeEventListener('pagehide', go); clearTimeout(t); }
    function go() { if (done) return; done = true; off(); sent[n] = true; cb(); }
    function vis() { if (d.visibilityState === 'hidden') go(); }
    d.addEventListener('visibilitychange', vis); window.addEventListener('pagehide', go);
    t = setTimeout(function () { done = true; off(); }, 8000);
  }
  function track(n, a) { var data = { link_location: where(a), link_url: a.href || '' }; onLeave(n, function () { push(n, data); if (window.srvLead) window.srvLead(n); }); }
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    var h = a.getAttribute('href') || '';
    if (a.classList.contains('js-call') || h.indexOf('tel:') === 0) track('clic_appel', a);
    else if (a.classList.contains('js-wa') || h.indexOf('wa.me') > -1 || h.indexOf('whatsapp') > -1) track('clic_whatsapp', a);
    else if (a.classList.contains('js-sms') || h.indexOf('sms:') === 0) track('clic_sms', a);
  });
})();
