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

  /* Apparition au scroll */
  var els = d.querySelectorAll('.rv-in');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('on'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    els.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('on'); });

  /* Envoi de la position GPS sur WhatsApp */
  var WA = 'https://wa.me/33748488744?text=';
  d.querySelectorAll('.js-geo').forEach(function (b) {
    b.addEventListener('click', function () {
      var msg = d.querySelector('.share-msg');
      var fallback = function () { location.href = WA + encodeURIComponent("Bonjour, j'ai un pneu crevé, je suis à "); };
      track('clic_whatsapp', b);
      if (!navigator.geolocation) return fallback();
      if (msg) msg.textContent = 'Localisation en cours…';
      navigator.geolocation.getCurrentPosition(function (p) {
        var lat = p.coords.latitude.toFixed(6), lng = p.coords.longitude.toFixed(6);
        var txt = "Bonjour, j'ai un pneu crevé. Ma position : https://maps.google.com/?q=" + lat + ',' + lng;
        if (msg) msg.textContent = 'Position trouvée, ouverture de WhatsApp…';
        location.href = WA + encodeURIComponent(txt);
      }, function () { if (msg) msg.textContent = 'Position refusée : écrivez votre adresse dans WhatsApp.'; fallback(); }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
    });
  });

  /* Mesure Google Ads / GA4 */
  var ADS = { clic_appel: 'AW-18088033315/5aAmCJSOtrodEKP4hbFD', clic_whatsapp: 'AW-18088033315/yWZlCK-dtrodEKP4hbFD' };
  function where(a) {
    var z = a.closest('header,section,footer,nav,.drawer');
    if (!z) return 'page';
    if (z.classList.contains('drawer')) return 'menu_mobile';
    if (z.tagName === 'HEADER') return 'header';
    if (z.tagName === 'FOOTER') return 'footer';
    if (z.tagName === 'NAV') return 'barre_mobile';
    return z.getAttribute('data-s') || 'section';
  }
  function track(n, a) {
    if (typeof gtag !== 'function') return;
    gtag('event', n, { send_to: 'AW-18088033315', transport_type: 'beacon' });
    if (ADS[n]) gtag('event', 'conversion', { send_to: ADS[n], transport_type: 'beacon' });
    gtag('event', n, { send_to: 'G-M64H4GWDD9', link_location: where(a), page_path: location.pathname, transport_type: 'beacon' });
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    if (a.classList.contains('js-call')) track('clic_appel', a);
    else if (a.classList.contains('js-wa')) track('clic_whatsapp', a);
    else if (a.classList.contains('js-sms')) track('clic_sms', a);
  });
})();
