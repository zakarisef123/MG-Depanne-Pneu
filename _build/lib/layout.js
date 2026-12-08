// Gabarit commun : <head>, en-tête, menu, pied de page, barre d'appel.
const { BIZ, SERVICES, DEPTS } = require('./business');
const { esc, icon, app, TEL, waHref, btnUrg } = require('./ui');
const { formDialog } = require('./form');
const CONSENT = require('./consent');

// Photos : celles de MG Dépanne Pneus (images/) + 3 photos libres Wikimedia (assets/img/, crédits en pied de page)
const IMG = {
  'depannage-pneu-essonne-hero-960': { src: '/images/depannage-pneu-essonne-hero-960.webp', w: 960, h: 537, srcset: '/images/depannage-pneu-essonne-hero-960.webp 960w, /images/depannage-pneu-essonne-hero-1344.webp 1344w' },
  'pneu-creve-nuit-route-mouillee': { src: '/images/pneu-creve-nuit-route-mouillee.webp', w: 900, h: 678 },
  'technicien-depannage-pneu-sur-place': { src: '/images/technicien-depannage-pneu-sur-place.webp', w: 720, h: 900 },
  'crevaison-jante': { src: '/assets/img/photo-f128169522-960.webp', w: 960, h: 720, srcset: '/assets/img/photo-f128169522-500.webp 500w, /assets/img/photo-f128169522-960.webp 960w, /assets/img/photo-f128169522.webp 1280w' },
  'compresseur-gonflage': { src: '/assets/img/photo-f192003626-960.webp', w: 960, h: 639, srcset: '/assets/img/photo-f192003626-500.webp 500w, /assets/img/photo-f192003626-960.webp 960w, /assets/img/photo-f192003626.webp 1280w' },
  'depannage-pneu-domicile-photo': { src: '/images/depannage-pneu-essonne-hero-mobile-896.webp', w: 896, h: 1120, srcset: '/images/depannage-pneu-essonne-hero-mobile-600.webp 600w, /images/depannage-pneu-essonne-hero-mobile-896.webp 896w' },
  'roue-sur-cric': { src: '/assets/img/photo-f58857987-960.webp', w: 960, h: 540, srcset: '/assets/img/photo-f58857987-500.webp 500w, /assets/img/photo-f58857987-960.webp 960w, /assets/img/photo-f58857987.webp 1280w' },
};
const CREDITS = 'Photos de détail : Encik Tekateki (CC BY-SA 4.0), Santeri Viinamäki (CC BY-SA 4.0), Tool Dude8mm (CC BY 2.0), via Wikimedia Commons.';
const LOGO_INNER = require('fs').readFileSync(require('path').join(__dirname, '..', 'assets', 'logo-inner.svg'), 'utf8').replace(/\s*\n\s*/g, '');
let logoN = 0;
const LOGO = () => { const id = 'lgc' + (++logoN % 3); return `<svg class="logo-svg" viewBox="0 0 330 126" aria-hidden="true">${LOGO_INNER.replace(/lgc/g, id)}</svg>`; };

function orgSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoRepair',
    '@id': `${BIZ.domain}/#entreprise`,
    name: BIZ.name,
    description: "Dépanneur pneu mobile dans toute l'Île-de-France, sur place en 30 min en moyenne, 24h/24 et 7j/7 : réparation de crevaison, changement de pneu, gonflage, pose de roue de secours, sur la route, à domicile ou au bureau.",
    telephone: BIZ.phoneIntl,
    url: `${BIZ.domain}/`,
    image: [`${BIZ.domain}/images/mg-depanne-pneus-og.jpg`, `${BIZ.domain}/images/depannage-pneu-essonne-hero-1344.webp`],
    logo: `${BIZ.domain}/images/logo-mg-depannage-pneu.svg`,
    priceRange: 'Prix annoncé au téléphone avant de partir',
    paymentAccepted: 'Carte bancaire, Espèces',
    currenciesAccepted: 'EUR',
    address: { '@type': 'PostalAddress', addressRegion: 'Île-de-France', addressCountry: 'FR' },
    geo: { '@type': 'GeoCoordinates', latitude: BIZ.geo.lat, longitude: BIZ.geo.lng },
    hasMap: BIZ.maps,
    sameAs: [BIZ.maps],
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' }],
    areaServed: [{ '@type': 'State', name: 'Île-de-France' }, ...DEPTS.map((d) => ({ '@type': 'AdministrativeArea', name: `${d.name} (${d.code})` }))],
    hasOfferCatalog: {
      '@type': 'OfferCatalog', name: 'Dépannage pneu sur place',
      itemListElement: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: `${BIZ.domain}/${s.slug}/` } })),
    },
  };
}

function breadcrumbSchema(crumbs) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: BIZ.domain + url })),
  };
}

const crumbsHtml = (crumbs) => crumbs.length < 2 ? '' : `<nav class="crumbs" aria-label="Fil d'Ariane"><ol>${crumbs.map(([n, u], i) => i === crumbs.length - 1 ? `<li><span aria-current="page">${esc(n)}</span></li>` : `<li><a href="${u}">${esc(n)}</a></li>`).join('')}</ol></nav>`;

function header(active) {
  const cur = (k) => (active === k ? ' aria-current="page"' : '');
  const svcMenu = SERVICES.map((s) => `<a href="/${s.slug}/"><span class="ic">${icon(s.icon)}</span><span><b>${esc(s.name)}</b><small>${esc(s.short)}</small></span></a>`).join('');
  const zoneMenu = DEPTS.map((d) => `<a href="/depannage-pneu-${d.slugBase}/"><span class="ic">${icon('map-pin')}</span><span><b>${esc(d.name)} (${d.code})</b><small>Dépannage pneu ${esc(d.in.replace(/^(dans |en |à )/, ''))}</small></span></a>`).join('');
  return `<a class="skip" href="#contenu">Aller au contenu</a>
<div class="infobar"><div class="wrap"><span><span class="dot" aria-hidden="true"></span>Disponible 24h/24 · 7j/7, jours fériés compris</span><span>${icon('map-pin')}Paris et toute l'Île-de-France</span><a href="${BIZ.maps}" target="_blank" rel="noopener"><span class="stars">★★★★★</span> ${BIZ.rating} sur Google · ${BIZ.reviews} avis</a><a class="js-call" href="${TEL}">${icon('phone')}${BIZ.phone}</a></div></div>
<header class="hdr" id="hdr"><div class="wrap">
<a class="logo" href="/" aria-label="${BIZ.name} — accueil">${LOGO()}</a>
<nav class="nav" aria-label="Navigation principale">
<div class="dd"><button type="button" aria-expanded="false" aria-haspopup="true"${active === 'services' ? ' aria-current="page"' : ''}>Services${icon('chevron-down')}</button><div class="menu">${svcMenu}<a class="all" href="/services/">Tous nos services</a></div></div>
<div class="dd"><button type="button" aria-expanded="false" aria-haspopup="true"${active === 'zones' ? ' aria-current="page"' : ''}>Zones${icon('chevron-down')}</button><div class="menu zones">${zoneMenu}<a class="all" href="/zones-intervention/">Toutes les villes</a></div></div>
<a href="/tarifs/"${cur('tarifs')}>Tarifs</a><a href="/avis-clients/"${cur('avis')}>Avis</a><a href="/faq/"${cur('faq')}>FAQ</a><a href="/contact/"${cur('contact')}>Contact</a>
</nav>
<div class="hdr-cta"><span class="hdr-status"><span class="dot" aria-hidden="true"></span>Disponible maintenant</span>
<a class="btn btn-call js-call" href="${TEL}" aria-label="Appeler ${BIZ.name} au ${BIZ.phone}">${icon('phone')}<span>Appeler</span><span class="num">${BIZ.phone}</span></a>
<button type="button" class="btn btn-ghost hdr-form js-form" data-open-form>${icon('clipboard-list')}<span>Demande en ligne</span></button>
<button class="burger" type="button" aria-label="Ouvrir le menu" aria-controls="drawer" aria-expanded="false" data-open>${icon('menu')}</button></div>
</div></header>
<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Menu">
<div class="drawer-top"><a class="logo" href="/" aria-label="${BIZ.name} — accueil">${LOGO()}</a><button class="burger" type="button" aria-label="Fermer le menu" data-close>${icon('x')}</button></div>
<div class="drawer-body">
<h3>Nos services</h3><ul>${SERVICES.map((s) => `<li><a href="/${s.slug}/"><span class="ic">${icon(s.icon)}</span>${esc(s.name)}</a></li>`).join('')}<li><a href="/pneu-creve-que-faire/"><span class="ic">${icon('triangle-alert')}</span>Pneu crevé : que faire ?</a></li></ul>
<h3>Zones d'intervention</h3><div class="dep-grid">${DEPTS.map((d) => `<a href="/depannage-pneu-${d.slugBase}/">${esc(d.name)} (${d.code})</a>`).join('')}</div>
<h3>Demande en ligne</h3><ul><li><a href="/contact/#formulaire" data-open-form><span class="ic">${icon('clipboard-list')}</span>Remplir le formulaire</a></li></ul>
<h3>Infos</h3><ul><li><a href="/tarifs/"><span class="ic">${icon('badge-euro')}</span>Tarifs</a></li><li><a href="/avis-clients/"><span class="ic">${icon('star')}</span>Avis clients</a></li><li><a href="/faq/"><span class="ic">${icon('circle-help')}</span>Questions fréquentes</a></li><li><a href="/contact/"><span class="ic">${icon('message-circle')}</span>Contact</a></li></ul>
</div>
<div class="drawer-foot">${btnUrg(BIZ.phone)}<a class="btn btn-wa js-wa" href="${waHref()}" target="_blank" rel="noopener" style="--h:66px">${app('wa', 'md')}<span class="sr">WhatsApp</span></a></div>
</div>`;
}

function footer(topCities) {
  return `<footer class="foot"><div class="wrap">
<div class="foot-grid">
<div class="foot-brand"><a class="logo" href="/" aria-label="${BIZ.name} — accueil">${LOGO()}</a>
<p>Dépanneur pneu mobile dans toute l'Île-de-France, 24h/24 et 7j/7. Sur place en 30 min en moyenne. Prix annoncé avant de partir.</p>
<a class="btn btn-call js-call" href="${TEL}">${icon('phone')}${BIZ.phone}</a></div>
<div><h4>Services</h4><ul>${SERVICES.map((s) => `<li><a href="/${s.slug}/">${esc(s.name)}</a></li>`).join('')}<li><a href="/pneu-creve-que-faire/">Pneu crevé : que faire ?</a></li></ul></div>
<div><h4>Départements</h4><ul>${DEPTS.map((d) => `<li><a href="/depannage-pneu-${d.slugBase}/">Dépannage pneu ${esc(d.name)} (${d.code})</a></li>`).join('')}</ul></div>
<div><h4>Villes</h4><ul>${topCities.map((c) => `<li><a href="/${c.slug}/">${esc(c.label)}</a></li>`).join('')}<li><a href="/zones-intervention/"><b>Toutes les villes →</b></a></li></ul></div>
</div>
<div class="foot-bottom"><span>© ${new Date().getFullYear()} ${BIZ.name} · Dépannage pneu 24h/24 en Île-de-France<br><small>${CREDITS}</small></span><span><a href="/tarifs/">Tarifs</a> · <a href="/avis-clients/">Avis</a> · <a href="/faq/">FAQ</a> · <a href="/contact/">Contact</a> · <a href="/mentions-legales/">Mentions légales</a> · <a href="#" data-cc>Gérer les cookies</a> · <a href="/plan-du-site/">Plan du site</a></span></div>
</div></footer>
<nav class="callbar" aria-label="Appel rapide">${btnUrg(BIZ.phone)}<a class="btn btn-wa js-wa" href="${waHref()}" target="_blank" rel="noopener" aria-label="Écrire sur WhatsApp">${app('wa')}<span class="wa-l">WhatsApp</span></a><button type="button" class="btn btn-wa cb-form js-form" data-open-form aria-label="Demande en ligne">${icon('clipboard-list')}</button></nav>
${formDialog()}`;
}

function layout(p, ctx) {
  const url = BIZ.domain + p.path;
  const schemas = [orgSchema(), ...(p.crumbs && p.crumbs.length > 1 ? [breadcrumbSchema(p.crumbs)] : []), ...(p.schema || [])];
  const ogImg = `${BIZ.domain}/images/mg-depanne-pneus-og.jpg`;
  const preload = p.preload || '';
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
${p.noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#060b16">
<meta name="format-detection" content="telephone=no">
<meta name="geo.region" content="FR-IDF">
<link rel="icon" href="/images/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="${BIZ.name}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(p.ogTitle || p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:image" content="${ogImg}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${preload}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..900&amp;display=swap">
<link rel="stylesheet" href="/assets/site.css?v=${ctx.v}">
${CONSENT.headScript()}
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${BIZ.gtm}');</script>
<!-- End Google Tag Manager -->
<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
${schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n')}
</head>
<body>
<!-- Google Tag Manager (noscript) --><noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${BIZ.gtm}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- Clixtell Tracking Code -->
<script type='text/javascript'>
var script=document.createElement('script');
var prefix=document.location.protocol;
script.async=true;script.type='text/javascript';
var target=prefix + '//scripts.clixtell.com/track.js';
script.src=target;var elem=document.head;
elem.appendChild(script);
</script>
<!-- End Clixtell Tracking Code -->
${header(p.active)}
<main id="contenu">
${p.body}
</main>
${footer(ctx.topCities)}
<script src="/assets/site.js?v=${ctx.v}" defer></script>
${CONSENT.banner({ bg: 'var(--surface)', text: 'var(--text)', muted: 'var(--muted)', line: 'var(--line-2)', accent: 'var(--red)', accentText: '#fff', radius: '14px', font: 'var(--body)' })}
</body>
</html>
`;
}

module.exports = { layout, crumbsHtml, IMG };
