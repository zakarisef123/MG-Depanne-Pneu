#!/usr/bin/env node
// Génère le site statique multi-pages de MG Dépanne Pneus.
// Usage : node _build/build.js   (écrit les pages à la racine du dépôt)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { BIZ, SERVICES, DEPTS, GENERAL_FAQ } = require('./lib/business');
const { esc, slugify, icon, app, PAY, TEL, SMS, waHref, btnUrg, btnWa, reviewCards, faqHtml, faqSchema } = require('./lib/ui');
const { layout, crumbsHtml, IMG } = require('./lib/layout');
const { formSection, formBtn } = require('./lib/form');

const ROOT = path.join(__dirname, '..');
const TODAY = new Date().toISOString().slice(0, 10);

// ---------------------------------------------------------------- données
DEPTS.forEach((d) => { d.slugBase = slugify(d.name); d.url = `/depannage-pneu-${d.slugBase}/`; });
const deptBy = Object.fromEntries(DEPTS.map((d) => [d.code, d]));
const ALL = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'communes-idf.json'), 'utf8'));
ALL.forEach((c) => {
  const m = c.nom.match(/^Paris (\d+)(?:er|e) Arrondissement$/);
  c.arr = m ? +m[1] : null;
  c.label = m ? `Paris ${m[1]}${m[1] === '1' ? 'er' : 'e'}` : c.nom;
  c.d = deptBy[c.dep];
});
// Villes qui ont leur propre page : arrondissements de Paris + communes importantes
const keep = (c) => c.arr || c.pop >= 15000 || (c.dep === '91' && c.pop >= 6000) || (['77', '94'].includes(c.dep) && c.pop >= 9000);
const CITIES = ALL.filter(keep);
const used = new Set(DEPTS.map((d) => d.slugBase));
CITIES.forEach((c) => {
  let s = slugify(c.label);
  if (used.has(s)) s = `${s}-${c.dep}`;
  used.add(s);
  c.slug = `depannage-pneu-${s}`;
  c.url = `/${c.slug}/`;
});
const byPopDesc = (a, b) => b.pop - a.pop;
const citiesOf = (code) => CITIES.filter((c) => c.dep === code).sort((a, b) => (a.arr && b.arr ? a.arr - b.arr : byPopDesc(a, b)));
const TOP = [...CITIES].filter((c) => !c.arr).sort(byPopDesc).slice(0, 9);
const fmt = (n) => n.toLocaleString('fr-FR').replace(/ /g, ' ');
const hash = (s) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const pick = (arr, seed, salt = 0) => arr[(hash(seed) + salt * 7) % arr.length];
const listFr = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} et ${a[a.length - 1]}`);

function neighbours(c, n = 8) {
  if (c.arr) {
    return ALL.filter((x) => x.arr && x.arr !== c.arr).sort((a, b) => Math.abs(a.arr - c.arr) - Math.abs(b.arr - c.arr)).slice(0, 6);
  }
  const same = c.grp ? ALL.filter((x) => x.grp === c.grp && x.code !== c.code) : [];
  const pool = same.length >= 3 ? same : ALL.filter((x) => x.dep === c.dep && x.code !== c.code);
  return pool.sort(byPopDesc).slice(0, n);
}
const linkCity = (x) => {
  const page = CITIES.find((c) => c.code === x.code);
  return page ? `<a href="${page.url}">${esc(page.label)}</a>` : esc(x.label);
};

// ---------------------------------------------------------------- blocs
const v = crypto.createHash('md5').update(fs.readFileSync(path.join(__dirname, 'assets', 'site.css')) + fs.readFileSync(path.join(__dirname, 'assets', 'site.js'))).digest('hex').slice(0, 8);
const ctx = { v, topCities: TOP.map((c) => ({ slug: c.slug, label: `Dépannage pneu ${c.label}` })) };

const img = (name, alt, { eager = false, cls = '', sizes = '(min-width: 980px) 50vw, 100vw' } = {}) => {
  const m = IMG[name];
  return `<img${cls ? ` class="${cls}"` : ''} src="${m.src}"${m.srcset ? ` srcset="${m.srcset}" sizes="${sizes}"` : ''} width="${m.w}" height="${m.h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};

const stats = () => `<section class="stats" aria-label="${BIZ.name} en chiffres"><div class="wrap"><ul class="stats-card">
<li><span class="st-ic">${app('google')}</span><span><strong>${BIZ.rating} <span class="s">★</span></strong><span>note Google</span></span></li>
<li><span class="st-ic">${icon('thumbs-up')}</span><span><strong>${BIZ.reviews}</strong><span>avis clients</span></span></li>
<li><span class="st-ic">${icon('clock-3')}</span><span><strong>24h/24</strong><span>7j/7, jours fériés</span></span></li>
<li><span class="st-ic">${icon('timer')}</span><span><strong>30 min</strong><span>en moyenne sur place</span></span></li></ul></div></section>`;

function pageHero({ crumbs, eyebrow, h1, lead, image = 'depannage-pneu-essonne-hero-960', alt = '', chips = true, service = '' }) {
  return `<section class="phero" data-s="hero">
<div class="wrap">${crumbsHtml(crumbs)}<div class="phero-grid"><div class="phero-inner enter">
${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ''}
<h1>${h1}</h1>
<p class="lead">${lead}</p>
<p class="live"><span class="dot" aria-hidden="true"></span><span>Un dépanneur est disponible maintenant</span></p>
<div class="cta-row">${btnUrg('Appeler le ' + BIZ.phone, 'pulse')}${btnWa()}${formBtn('Demande en ligne', 'btn btn-ghost btn-xl', service)}</div>
${chips ? `<ul class="chips"><li>${icon('zap')}Départ immédiat</li><li>${icon('badge-euro')}Prix annoncé avant</li><li>${icon('credit-card')}CB et espèces</li></ul>` : ''}
</div><figure class="phero-photo enter-photo">${img(image, alt || h1.replace(/<[^>]+>/g, ''), { eager: true })}<span class="phero-badge">${app('google')}<span><b>${BIZ.rating} ★★★★★</b><small>${BIZ.reviews} avis Google</small></span></span></figure></div></div></section>`;
}

function serviceCards(dept, city) {
  return `<ul class="cards">${SERVICES.map((s) => {
    const href = dept ? `/${s.slug}-${dept.slugBase}/` : `/${s.slug}/`;
    const where = city ? ` à ${city.label}` : dept ? ` ${dept.in}` : '';
    const waTxt = `Bonjour, j'ai besoin d'un ${s.name.toLowerCase()}${city ? ' à ' + city.label : ''}, je suis à `;
    return `<li><div class="card card-photo" data-service="${esc(s.name)}"><span class="card-img">${img(s.img, s.alt, { sizes: '(min-width: 980px) 380px, (min-width: 640px) 50vw, 100vw' })}</span><div class="card-body"><span class="ic">${icon(s.icon)}</span><h3><a class="card-link" href="${href}">${esc(s.name)}${esc(where)}</a></h3><p>${esc(s.pitch)}</p>
<div class="card-cta"><a class="btn btn-call js-call" href="${TEL}">${icon('phone')}Appeler</a><a class="btn btn-wa js-wa" href="${waHref(waTxt)}" target="_blank" rel="noopener">${app('wa')}WhatsApp</a>${formBtn('Demander une intervention', 'btn btn-form', s.name)}</div>
<span class="more" aria-hidden="true">En savoir plus${icon('arrow-right')}</span></div></div></li>`;
  }).join('')}</ul>`;
}

const steps = (place = 'là où vous êtes') => `<ol class="timeline">
<li><span class="tl-dot">${icon('phone-call')}</span><span class="tl-n">Étape 1</span><h3>Vous appelez</h3><p>On décroche tout de suite, jour et nuit. Envoyez votre position sur WhatsApp en un geste.</p></li>
<li><span class="tl-dot">${icon('badge-euro')}</span><span class="tl-n">Étape 2</span><h3>Prix et heure d'arrivée annoncés</h3><p>Avant de partir. Vous savez tout, sans mauvaise surprise.</p></li>
<li><span class="tl-dot">${icon('wrench')}</span><span class="tl-n">Étape 3</span><h3>On répare, vous repartez</h3><p>Sur place, ${esc(place)}. Sans remorquage, sans garage.</p></li></ol>`;

const reviewsSection = (title = `Avis clients : ${BIZ.rating} sur Google`) => `<section class="sec sec-light" data-s="avis" aria-labelledby="avis-t"><div class="wrap">
<span class="eyebrow">Ce que disent nos clients</span>
<div class="rv-top" style="margin-top:18px"><span class="rv-score">${BIZ.rating}</span><div class="rv-meta"><div class="stars" aria-label="5 étoiles sur 5">★★★★★</div><p>${app('google')}${BIZ.reviews} avis vérifiés sur Google</p></div></div>
<h2 id="avis-t" class="h-l" style="margin-top:20px">${title}</h2>
<ul class="rv-list" aria-label="Avis Google">${reviewCards()}</ul>
<p class="rv-hint muted" style="font-size:14px">Faites glisser pour voir les autres avis →</p>
<div class="cta-row">${btnUrg()}<a class="btn btn-outline-ink btn-xl" href="${BIZ.maps}" target="_blank" rel="noopener">${app('maps')}Voir les ${BIZ.reviews} avis sur Google Maps</a></div>
</div></section>`;

const shareSection = () => `<section class="sec sec-light" data-s="position" aria-labelledby="share-t"><div class="wrap"><div class="share rv-in">
<div><span class="eyebrow">Le plus rapide</span><h3 id="share-t" style="margin-top:12px">Envoyez votre position en un geste</h3>
<p class="muted" style="margin-top:10px">Pas besoin de chercher l'adresse : votre téléphone envoie votre position GPS exacte au dépanneur sur WhatsApp, avec un lien Google Maps.</p>
<div style="margin-top:18px">${PAY}</div></div>
<div><div class="share-apps">
<button type="button" class="js-geo">${app('wa', 'lg')}<span>Envoyer ma position<small>WhatsApp + Google Maps</small></span></button>
<a class="js-call" href="${TEL}">${app('phone', 'lg')}<span>Appeler<small>${BIZ.phone}</small></span></a>
<a class="js-sms" href="${SMS}">${app('sms', 'lg')}<span>Envoyer un SMS<small>Réponse rapide</small></span></a>
<a href="${BIZ.maps}" target="_blank" rel="noopener">${app('maps', 'lg')}<span>Google Maps<small>Notre fiche et nos avis</small></span></a>
</div><p class="share-msg" aria-live="polite" style="margin-top:12px"></p></div>
</div></div></section>`;

const finalCta = (h = 'Pneu crevé maintenant ? Ne restez pas bloqué.', sub = 'On décroche 24h/24, 7j/7') => `<section class="final" data-s="final" aria-labelledby="final-t"><div class="wrap"><div class="final-bg" aria-hidden="true"><img src="/images/depannage-pneu-essonne-hero-960.webp" alt="" loading="lazy" decoding="async" width="960" height="537"></div>
<h2 id="final-t">${h}</h2><p>${esc(sub)}</p>
<a class="btn btn-light btn-xl btn-urg js-call" href="${TEL}"><span class="u1">${icon('phone')}URGENCE PNEU</span><span class="u2">${BIZ.phone}</span></a>
<p style="font-size:15px;font-weight:500">Prix annoncé avant de partir · CB et espèces</p></div></section>`;

const faqSection = (items, title = 'Questions fréquentes', light = true) => `<section class="sec${light ? ' sec-light' : ''}" data-s="faq" aria-labelledby="faq-t"><div class="wrap">
<div class="head"><span class="eyebrow">Vos questions</span><h2 id="faq-t" class="h-l">${title}</h2></div>${faqHtml(items)}</div></section>`;

const related = (title, links, light = false) => `<section class="sec${light ? ' sec-light' : ' sec-alt'}" data-s="liens" style="padding-block:64px"><div class="wrap">
<div class="head"><h2 class="h-m">${title}</h2></div><ul class="related">${links.map(([t, u]) => `<li><a href="${u}">${esc(t)}${icon('arrow-right')}</a></li>`).join('')}</ul></div></section>`;

const safety = () => `<div class="alert rv-in">${icon('triangle-alert')}<p><b>En attendant le dépanneur :</b> garez-vous le plus à droite possible, allumez vos warnings, enfilez votre gilet et mettez-vous à l'abri derrière la glissière ou sur le trottoir. Sur autoroute, appelez avec la borne orange.</p></div>`;

const deptGrid = (light = false) => `<ul class="deps">${DEPTS.map((d) => `<li class="rv-in"><a class="dep" href="${d.url}"><b>${d.code}</b><span>${esc(d.name)}</span><small>${citiesOf(d.code).length} villes desservies</small></a></li>`).join('')}</ul>`;

const MAP = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'idf-map.json'), 'utf8'));
const LBL = { '75': [0, 0], '92': [-16, 2], '93': [16, -4], '94': [14, 12] };
function idfMap(active) {
  const order = ['77', '78', '91', '95', '94', '93', '92', '75'];
  const paths = order.map((c) => { const m = MAP.deps[c], d = deptBy[c]; return `<a href="${d.url}" class="map-dep${c === active ? ' is-on' : ''}" aria-label="Dépannage pneu ${esc(d.name)} (${c})"><path d="${m.d}"/></a>`; }).join('');
  const labels = order.map((c) => { const m = MAP.deps[c], o = LBL[c] || [0, 0], small = ['75', '92', '93', '94'].includes(c); return `<text x="${m.cx + o[0]}" y="${m.cy + o[1] + 4}" class="map-lbl${small ? ' sm' : ''}">${c}</text>`; }).join('');
  const pulses = ['77', '78', '91', '95'].map((c, i) => `<circle cx="${MAP.deps[c].cx}" cy="${MAP.deps[c].cy + 22}" r="5" class="map-pulse" style="animation-delay:${i * 0.5}s"/>`).join('');
  return `<figure class="idf-map" style="margin:0"><svg viewBox="-10 -10 ${MAP.w + 20} ${MAP.h + 20}" role="img" aria-label="Carte des départements d'Île-de-France desservis">${paths}<g aria-hidden="true">${pulses}${labels}</g></svg></figure>`;
}
const zonesBlock = (active) => `<div class="zones-split"><div class="rv-in">${idfMap(active)}</div><ul class="dep-list">${DEPTS.map((d) => `<li><a href="${d.url}"${d.code === active ? ' aria-current="page"' : ''}><b>${d.code}</b><span>${esc(d.name)}<small>${citiesOf(d.code).length} villes desservies</small></span>${icon('arrow-right')}</a></li>`).join('')}</ul></div>`;

// ---------------------------------------------------------------- pages
const pages = [];
const add = (p) => pages.push(p);
const HOME = ['Accueil', '/'];

// ----- Accueil
add({
  path: '/', active: 'home',
  title: 'Dépannage Pneu 24h/24 Île-de-France – 30 min en moyenne | MG Dépanne Pneus',
  ogTitle: 'Pneu crevé en Île-de-France ? Dépannage pneu 24h/24 – MG Dépanne Pneus',
  desc: 'Pneu crevé ? Dépannage pneu sur place partout en Île-de-France : 30 min en moyenne, 24h/24 et 7j/7. Crevaison, changement de pneu, gonflage, roue de secours. Prix annoncé avant de partir. ★ 5,0 sur Google.',
  crumbs: [HOME],
  preload: `<link rel="preload" as="image" href="/images/depannage-pneu-essonne-hero-mobile-600.webp" media="(max-width: 767px)" imagesrcset="/images/depannage-pneu-essonne-hero-mobile-600.webp 600w, /images/depannage-pneu-essonne-hero-mobile-896.webp 896w" imagesizes="100vw" fetchpriority="high">
<link rel="preload" as="image" href="/images/depannage-pneu-essonne-hero-1344.webp" media="(min-width: 768px)" imagesrcset="/images/depannage-pneu-essonne-hero-960.webp 960w, /images/depannage-pneu-essonne-hero-1344.webp 1344w" imagesizes="100vw" fetchpriority="high">`,
  schema: [faqSchema(GENERAL_FAQ.slice(0, 6)), { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${BIZ.domain}/#site`, url: `${BIZ.domain}/`, name: BIZ.name, inLanguage: 'fr-FR', publisher: { '@id': `${BIZ.domain}/#entreprise` } }],
  body: `<section class="hero" data-s="hero" aria-labelledby="h1">
<picture class="hero-media"><source media="(min-width: 768px)" srcset="/images/depannage-pneu-essonne-hero-960.webp 960w, /images/depannage-pneu-essonne-hero-1344.webp 1344w" sizes="100vw" width="1344" height="752">
<img src="/images/depannage-pneu-essonne-hero-mobile-600.webp" srcset="/images/depannage-pneu-essonne-hero-mobile-600.webp 600w, /images/depannage-pneu-essonne-hero-mobile-896.webp 896w" sizes="100vw" width="896" height="1120" fetchpriority="high" decoding="async" alt="Dépannage pneu crevé en bord de route en Île-de-France : camion MG Dépanne Pneus gyrophare allumé, technicien en gilet haute visibilité changeant une roue"></picture>
<span class="beacon" aria-hidden="true"></span>
<div class="wrap"><div class="hero-inner enter">
<a class="g-badge" href="${BIZ.maps}" target="_blank" rel="noopener" aria-label="Note ${BIZ.rating} sur 5, ${BIZ.reviews} avis Google : voir la fiche">${app('google')}<span class="stars" aria-hidden="true">★★★★★</span><span>${BIZ.rating} · ${BIZ.reviews} avis Google</span></a>
<h1 id="h1">Pneu crevé en <span class="kw nowrap">Île-de-France</span> ? On arrive en <span class="kw nowrap">30 min.</span></h1>
<p class="lead">Dépannage pneu sur place, 24h/24 et 7j/7, dans toute l'Île-de-France : crevaison, changement de pneu, gonflage, roue de secours. Sans remorquage.</p>
<p class="live"><span class="dot" aria-hidden="true"></span><span id="live-text">Un dépanneur est disponible maintenant</span></p>
<div class="cta-row">${btnUrg('Appeler le ' + BIZ.phone, 'pulse')}${btnWa()}${formBtn()}</div>
<ul class="chips"><li>${icon('zap')}Départ immédiat</li><li>${icon('badge-euro')}Prix annoncé avant</li><li>${icon('credit-card')}CB et espèces</li></ul>
</div></div></section>
${stats()}
<section class="sec sec-light" data-s="services" aria-labelledby="svc-t"><div class="wrap">
<div class="head"><span class="eyebrow">Nos interventions</span><h2 id="svc-t" class="h-l">Dépannage pneu sur place, <span class="kw">sans remorquage</span></h2><p class="lead">Pour les voitures particulières, là où vous êtes : sur la route, un parking, devant chez vous ou au travail.</p></div>
${serviceCards()}</div></section>
<section class="statement sec-light" data-s="statement" aria-labelledby="st-t"><div class="wrap">
<h2 id="st-t" class="st-big"><span>On décroche.</span><span>On arrive.</span><span class="kw">On répare.</span></h2>
<ul class="st-facts"><li><b>30 min</b><span>en moyenne pour arriver, partout en Île-de-France</span></li><li><b>24h/24</b><span>nuit, week-end et jours fériés compris</span></li><li><b>5,0 ★</b><span>sur Google, ${BIZ.reviews} avis clients</span></li></ul>
</div></section>
<section class="sec sec-alt" data-s="etapes" aria-labelledby="how-t"><div class="wrap">
<div class="split"><figure class="media rv-in" style="margin:0;aspect-ratio:4/3">${img('pneu-creve-nuit-route-mouillee', 'Pneu crevé à plat sur une route mouillée la nuit : dépannage crevaison de nuit en Île-de-France')}</figure>
<div><div class="head"><span class="eyebrow">Pneu crevé maintenant</span><h2 id="how-t" class="h-l">Vous êtes en panne ? <span class="kw">Suivez le guide.</span></h2></div>${safety()}
<div class="cta-row"><a class="btn btn-ghost" href="/pneu-creve-que-faire/">${icon('triangle-alert')}Pneu crevé : que faire ?</a></div></div></div>
<div style="margin-top:48px">${steps()}</div></div></section>
${reviewsSection()}
<section class="sec" data-s="tarifs" aria-labelledby="prix-t"><div class="wrap split">
<div><div class="head"><span class="eyebrow">Les tarifs</span><h2 id="prix-t" class="h-l">Le prix est annoncé <span class="kw">avant de partir</span></h2><p class="lead">Vous connaissez le prix avant qu'on prenne la route. Pas de mauvaise surprise à l'arrivée.</p></div>
<div class="cta-row stack">${btnUrg('Demander le prix · ' + BIZ.phone)}<a class="btn btn-ghost" href="/tarifs/">Comment est calculé le prix ?${icon('arrow-right')}</a></div></div>
${ticket()}</div></section>
<section class="sec sec-alt" data-s="pourquoi" aria-labelledby="why-t"><div class="wrap split r">
<figure class="media rv-in" style="margin:0;aspect-ratio:4/5">${img('technicien-depannage-pneu-sur-place', "Technicien MG Dépanne Pneus en gilet haute visibilité avec une clé à choc à côté d'une voiture : changement de pneu à domicile")}</figure>
<div><div class="head"><span class="eyebrow">Pourquoi nous appeler</span><h2 id="why-t" class="h-l">Le dépanneur pneu mobile de l'Île-de-France</h2></div>
<ul class="ticks tiles">
<li>${icon('zap')}<div><b>Rapides</b><span>Sur place en 30 min en moyenne, partout en Île-de-France.</span></div></li>
<li>${icon('moon')}<div><b>Disponibles jour et nuit</b><span>Week-end et jours fériés compris.</span></div></li>
<li>${icon('badge-euro')}<div><b>Prix annoncé avant de partir</b><span>Sans surprise. Nos clients parlent de prix raisonnables.</span></div></li>
<li>${icon('wrench')}<div><b>Réparation sur place</b><span>Pas de remorquage, pas de garage, pas de journée perdue.</span></div></li>
<li>${icon('tool-case')}<div><b>Équipe professionnelle et équipée</b><span>Cric, clé à choc, outillage pro : service 100 % mobile.</span></div></li>
<li>${icon('credit-card')}<div><b>Paiement sur place</b><span>Carte bancaire ou espèces.</span></div></li></ul>
<div class="cta-row">${btnUrg()}</div></div></div></section>
<section class="sec sec-light" data-s="zones" aria-labelledby="zones-t"><div class="wrap">
<div class="head"><span class="eyebrow">Où on intervient</span><h2 id="zones-t" class="h-l">Toute l'Île-de-France en <span class="kw">30 min en moyenne</span></h2><p class="lead">Des dépanneurs répartis dans les 8 départements franciliens. Choisissez votre département ou votre ville.</p></div>
${zonesBlock()}
<h3 class="h-m" style="margin:40px 0 16px">Villes les plus demandées</h3>
<ul class="towns">${[...TOP, ...CITIES.filter((c) => c.dep === '91').sort(byPopDesc).slice(0, 10), ...CITIES.filter((c) => [15, 16, 17, 18, 19, 20, 13, 12, 11].includes(c.arr))].filter((c, i, a) => a.indexOf(c) === i).map((c) => `<li><a href="${c.url}">${esc(c.label)}</a></li>`).join('')}<li><a href="/zones-intervention/"><b>Toutes les villes →</b></a></li></ul>
</div></section>
${shareSection()}
${formSection()}
${faqSection(GENERAL_FAQ.slice(0, 6), 'Questions fréquentes sur le dépannage pneu', true)}
<section class="sec sec-alt" data-s="apropos" aria-labelledby="about-t"><div class="wrap"><div class="prose">
<span class="eyebrow">À propos</span><h2 id="about-t" class="h-l" style="margin-top:0">MG Dépanne Pneus, dépanneur pneu mobile en Île-de-France</h2>
<p>MG Dépanne Pneus est un dépanneur pneu mobile avec des dépanneurs dans toute l'Île-de-France, disponible 24h/24 et 7j/7. Il est sur place en 30 minutes en moyenne, à Paris, dans les Hauts-de-Seine, la Seine-Saint-Denis, le Val-de-Marne, l'Essonne, la Seine-et-Marne, les Yvelines et le Val-d'Oise.</p>
<p>Il intervient sur la route, sur un parking, à domicile ou au travail pour la <a href="/reparation-crevaison/">réparation de crevaison</a>, le <a href="/changement-pneu/">changement de pneu</a>, le <a href="/gonflage-pneu/">gonflage</a>, la <a href="/pose-roue-de-secours/">pose de roue de secours</a> et l'<a href="/depannage-pneu-bord-de-route/">intervention sur route</a>. Le prix est annoncé au téléphone avant de partir. Paiement par carte ou en espèces. Téléphone : <a class="js-call nowrap" href="${TEL}">${BIZ.phone}</a>.</p>
</div></div></section>
${finalCta()}`,
});

function ticket() {
  return `<div class="ticket rv-in"><ul>
<li>${icon('check')}<div><b>Prix annoncé au téléphone</b><span>Avant de partir, selon votre intervention.</span></div></li>
<li>${icon('check')}<div><b>Sans surprise</b><span>Vous savez à quoi vous attendre.</span></div></li>
<li>${icon('check')}<div><b>Paiement sur place</b><span>Carte bancaire ou espèces.</span></div></li></ul>
<div class="cut" aria-hidden="true"></div>
<div class="proof"><b>Des prix raisonnables, nos clients le disent</b>
<figure><blockquote>« Super service, prix raisonnable. »</blockquote><figcaption>Oceanne A. · Avis Google</figcaption></figure>
<figure><blockquote>« …à des prix interessant ! »</blockquote><figcaption>Ala J. · Avis Google</figcaption></figure>
${PAY}</div></div>`;
}

// ----- Hub services
add({
  path: '/services/', active: 'services',
  title: 'Nos services de dépannage pneu sur place en Île-de-France | MG Dépanne Pneus',
  desc: 'Réparation de crevaison, changement de pneu, gonflage, roue de secours, intervention sur route, à domicile ou au bureau, 24h/24 : tous nos services de dépannage pneu en Île-de-France.',
  crumbs: [HOME, ['Services', '/services/']],
  body: `${pageHero({ crumbs: [HOME, ['Services', '/services/']], eyebrow: 'Nos services', h1: 'Tous nos services de <span class="kw">dépannage pneu</span>', lead: "Un dépanneur pneu mobile, c\'est un atelier sur roues : on répare, on change, on gonfle — sur place, partout en Île-de-France, 24h/24." })}
${stats()}
<section class="sec sec-light" data-s="services"><div class="wrap">${serviceCards()}</div></section>
<section class="sec sec-alt" data-s="etapes"><div class="wrap"><div class="head"><span class="eyebrow">Comment ça marche</span><h2 class="h-l">Trois étapes, zéro garage</h2></div>${steps()}</div></section>
${shareSection()}
${formSection()}
${finalCta()}`,
});

// ----- Pages service + combinaisons service × département
for (const s of SERVICES) {
  const crumbs = [HOME, ['Services', '/services/'], [s.name, `/${s.slug}/`]];
  const faq = [...s.faq, ...GENERAL_FAQ.slice(0, 2)];
  add({
    path: `/${s.slug}/`, active: 'services',
    title: `${s.title} en Île-de-France | MG Dépanne Pneus`,
    desc: s.desc,
    crumbs,
    schema: [faqSchema(faq), serviceSchema(s, { '@type': 'State', name: 'Île-de-France' }, `/${s.slug}/`)],
    body: `${pageHero({ crumbs, service: s.name, eyebrow: s.short, h1: `${esc(s.h1)} <span class="kw">en Île-de-France</span>`, lead: `${esc(s.pitch)} Sur place en 30 min en moyenne, 24h/24 et 7j/7.`, image: s.img })}
${stats()}
<section class="sec sec-light" data-s="contenu"><div class="wrap">
<div class="head"><span class="eyebrow">${esc(s.name)}</span><h2 class="h-l">${esc(s.kw.charAt(0).toUpperCase() + s.kw.slice(1))} : comment ça se passe</h2></div>
<div class="blocks">${s.body.map(([t, p], i) => `<article class="block rv-in"><h3><span class="n">${i + 1}</span>${esc(t)}</h3><p>${esc(p)}</p></article>`).join('')}</div>
<div style="margin-top:24px">${safety()}</div></div></section>
<section class="sec sec-alt" data-s="etapes"><div class="wrap"><div class="head"><span class="eyebrow">En 3 étapes</span><h2 class="h-l">${esc(s.name)} : appelez, on s'occupe du reste</h2></div>${steps()}</div></section>
<section class="sec sec-light" data-s="zones"><div class="wrap">
<div class="head"><span class="eyebrow">Zones</span><h2 class="h-l">${esc(s.name)} dans toute l'Île-de-France</h2><p class="lead">Choisissez votre département pour voir les villes desservies.</p></div>
<ul class="deps">${DEPTS.map((d) => `<li class="rv-in"><a class="dep" href="/${s.slug}-${d.slugBase}/"><b>${d.code}</b><span>${esc(d.name)}</span><small>${esc(s.short)}</small></a></li>`).join('')}</ul></div></section>
${reviewsSection()}
${formSection(s.name, `${esc(s.name)} : demandez en ligne`)}
${faqSection(faq, `${esc(s.name)} : vos questions`)}
${related('Nos autres services', SERVICES.filter((x) => x !== s).map((x) => [x.name, `/${x.slug}/`]))}
${finalCta()}`,
  });

  for (const d of DEPTS) {
    const dc = citiesOf(d.code);
    const cr = [...crumbs, [`${d.name} (${d.code})`, `/${s.slug}-${d.slugBase}/`]];
    const roads = listFr(d.roads.slice(0, 5));
    const f2 = [
      [`Intervenez-vous partout ${d.in} pour une ${s.name.toLowerCase().startsWith('dépannage') ? 'intervention' : s.name.toLowerCase()} ?`, `Oui, dans tout le département ${d.de.replace(/^de (l'|la |le )?/, (m) => m)} (${d.code}) : ${listFr(dc.slice(0, 6).map((c) => c.label))} et toutes les autres communes. Sur place en 30 minutes en moyenne.`],
      ...s.faq.slice(0, 3),
      GENERAL_FAQ[2],
    ];
    add({
      path: `/${s.slug}-${d.slugBase}/`, active: 'services',
      title: `${s.name} ${d.in.replace(/^dans |^en |^à /, (m) => m)} (${d.code}) 24h/24 | MG Dépanne Pneus`.replace(/\s+/g, ' '),
      desc: `${s.name} ${d.in} (${d.code}) : un dépanneur pneu mobile sur place en 30 min en moyenne, 24h/24 et 7j/7. ${s.short}. Prix annoncé avant de partir. ☎ ${BIZ.phone}`,
      crumbs: cr,
      schema: [faqSchema(f2), serviceSchema(s, { '@type': 'AdministrativeArea', name: `${d.name} (${d.code})` }, `/${s.slug}-${d.slugBase}/`)],
      body: `${pageHero({ crumbs: cr, service: s.name, eyebrow: `${d.name} · ${d.code}`, h1: `${esc(s.name)} <span class="kw">${esc(d.in)} (${d.code})</span>`, lead: `${esc(s.pitch)} ${d.code === '75' ? 'Dans les 20 arrondissements' : `Partout ${esc(d.in)}`}, sur place en 30 min en moyenne, 24h/24.`, image: s.img })}
${stats()}
<section class="sec sec-light" data-s="contenu"><div class="wrap split">
<div class="prose"><span class="eyebrow">${esc(s.short)}</span><h2 class="h-l" style="margin-top:0">${esc(s.kw.charAt(0).toUpperCase() + s.kw.slice(1))} ${esc(d.in)}</h2>
<p>${esc(s.body[0][1])}</p>
<p>Nos dépanneurs connaissent les axes ${esc(d.de)} — ${esc(roads)} — et interviennent ${esc(d.note)}. Que vous soyez sur la route, sur un parking, à domicile ou au travail, le dépanneur vient à vous.</p>
<h3>${esc(s.body[1][0])}</h3><p>${esc(s.body[1][1])}</p>
<h3>${esc(s.body[2][0])}</h3><p>${esc(s.body[2][1])}</p></div>
<div>${safety()}<div class="cta-row stack">${btnUrg()}${btnWa()}</div></div></div></section>
<section class="sec sec-alt" data-s="villes"><div class="wrap">
<div class="head"><span class="eyebrow">Villes desservies</span><h2 class="h-l">${esc(s.name)} : villes ${esc(d.de)}</h2><p class="lead">Sélectionnez votre ville pour voir le détail de l'intervention.</p></div>
<ul class="towns">${dc.map((c) => `<li><a href="${c.url}">${esc(s.short.split(' ')[0])} ${esc(c.label)}</a></li>`).join('')}</ul>
<p class="muted" style="margin-top:18px">Et toutes les autres communes ${esc(d.de)} : <a href="${d.url}">voir le dépannage pneu ${esc(d.in)}</a>.</p></div></section>
${reviewsSection()}
${formSection(s.name, `${esc(s.name)} ${esc(d.in)} : demande en ligne`)}
${faqSection(f2, `${esc(s.name)} ${esc(d.in)} : vos questions`)}
${related(`Autres services ${esc(d.in)}`, [...SERVICES.filter((x) => x !== s).map((x) => [`${x.name} ${d.in}`, `/${x.slug}-${d.slugBase}/`]), [`${s.name} : tous les départements`, `/${s.slug}/`]])}
${finalCta(`${esc(s.short)} ${esc(d.in)} ? On arrive.`)}`,
    });
  }
}

function serviceSchema(s, area, url) {
  return { '@context': 'https://schema.org', '@type': 'Service', name: s.name, serviceType: s.kw, description: s.desc, url: BIZ.domain + url, provider: { '@id': `${BIZ.domain}/#entreprise` }, areaServed: area, availableChannel: { '@type': 'ServiceChannel', servicePhone: { '@type': 'ContactPoint', telephone: BIZ.phoneIntl, availableLanguage: 'French', hoursAvailable: 'Mo-Su 00:00-23:59' } } };
}

// ----- Hub zones
add({
  path: '/zones-intervention/', active: 'zones',
  title: "Zones d'intervention : dépannage pneu dans toute l'Île-de-France | MG Dépanne Pneus",
  desc: `Dépannage pneu à Paris et dans les 8 départements d'Île-de-France : ${CITIES.length} villes desservies, sur place en 30 min en moyenne, 24h/24 et 7j/7.`,
  crumbs: [HOME, ["Zones d'intervention", '/zones-intervention/']],
  body: `${pageHero({ crumbs: [HOME, ["Zones d'intervention", '/zones-intervention/']], eyebrow: "Zones d'intervention", h1: 'Dépannage pneu dans <span class="kw">toute l\'Île-de-France</span>', lead: `Des dépanneurs dans les 8 départements franciliens et ${CITIES.length} villes desservies, sur place en 30 min en moyenne.` })}
<section class="sec sec-light sec-grid" data-s="zones"><div class="wrap">${zonesBlock()}</div></section>
${DEPTS.map((d, i) => `<section class="sec ${i % 2 ? '' : 'sec-alt'}" data-s="zones" style="padding-block:56px"><div class="wrap">
<div class="head"><h2 class="h-m"><a href="${d.url}" style="text-decoration:none">Dépannage pneu ${esc(d.in)} <span class="kw">(${d.code})</span></a></h2></div>
<ul class="towns">${citiesOf(d.code).map((c) => `<li><a href="${c.url}">${esc(c.label)}</a></li>`).join('')}</ul></div></section>`).join('')}
${finalCta()}`,
});

// ----- Pages département
for (const d of DEPTS) {
  const dc = citiesOf(d.code);
  const allNames = ALL.filter((c) => c.dep === d.code).sort((a, b) => (a.arr && b.arr ? a.arr - b.arr : a.label.localeCompare(b.label, 'fr')));
  const crumbs = [HOME, ["Zones d'intervention", '/zones-intervention/'], [`${d.name} (${d.code})`, d.url]];
  const faq = [
    [`Intervenez-vous dans tout le département ${d.code} ?`, `Oui. Nos dépanneurs interviennent ${d.note}, sur place en 30 minutes en moyenne, 24h/24 et 7j/7.`],
    [`Quels services proposez-vous ${d.in} ?`, `Réparation de crevaison, changement de pneu, gonflage et contrôle de pression, pose de roue de secours, sur la route, sur un parking, à domicile ou au bureau.`],
    [`Intervenez-vous sur ${d.roads[0].replace(/^l'|^la |^le |^les /, (m) => m)} ?`, `Sur les autoroutes et voies rapides concédées, la loi impose le dépanneur agréé : utilisez la borne d'appel orange. Dès que vous êtes sur une route classique ${d.in}, on intervient.`],
    ...GENERAL_FAQ.slice(1, 4),
  ];
  add({
    path: d.url, active: 'zones',
    title: `Dépannage pneu ${d.name} (${d.code}) 24h/24 – 30 min | MG Dépanne Pneus`,
    desc: `Pneu crevé ${d.in} (${d.code}) ? Dépannage pneu sur place en 30 min en moyenne, 24h/24 et 7j/7, dans ${allNames.length > 20 ? 'toutes les communes' : 'tous les arrondissements'}. Crevaison, changement de pneu, roue de secours. ☎ ${BIZ.phone}`,
    crumbs,
    schema: [faqSchema(faq), { '@context': 'https://schema.org', '@type': 'Service', name: `Dépannage pneu ${d.name}`, serviceType: 'Dépannage pneu', provider: { '@id': `${BIZ.domain}/#entreprise` }, areaServed: { '@type': 'AdministrativeArea', name: `${d.name} (${d.code})` }, url: BIZ.domain + d.url }],
    body: `${pageHero({ crumbs, eyebrow: `Département ${d.code}`, h1: `Dépannage pneu <span class="kw">${esc(d.in)} (${d.code})</span>`, lead: `Pneu crevé ${esc(d.in)} ? Un dépanneur pneu mobile arrive en 30 min en moyenne, ${esc(d.note)}. 24h/24, 7j/7.` })}
${stats()}
<section class="sec sec-light" data-s="services"><div class="wrap"><div class="head"><span class="eyebrow">Nos services ${esc(d.in)}</span><h2 class="h-l">Tous nos dépannages pneu ${esc(d.in)}</h2></div>${serviceCards(d)}</div></section>
<section class="sec sec-alt" data-s="villes"><div class="wrap">
<div class="head"><span class="eyebrow">Villes desservies</span><h2 class="h-l">Dépannage pneu dans les villes ${esc(d.de)}</h2></div>
<ul class="towns">${dc.map((c) => `<li><a href="${c.url}">${esc(c.label)}</a></li>`).join('')}</ul>
${d.code !== '75' ? `<details class="faq" style="margin-top:28px;max-width:none"><summary style="padding:18px 20px;font-weight:700">Voir les ${allNames.length} communes ${esc(d.de)} desservies<span class="pm">${icon('chevron-down')}</span></summary><div class="ans"><ul class="towns plain">${allNames.map((c) => `<li><span>${esc(c.label)}</span></li>`).join('')}</ul></div></details>` : ''}
</div></section>
<section class="sec sec-light" data-s="contenu"><div class="wrap split">
<div class="prose"><span class="eyebrow">${esc(d.name)}</span><h2 class="h-l" style="margin-top:0">Votre dépanneur pneu ${esc(d.in)}</h2>
<p>MG Dépanne Pneus intervient ${esc(d.note)}. Nos dépanneurs connaissent les grands axes ${esc(d.de)} — ${esc(listFr(d.roads))} — et rejoignent rapidement l'endroit où vous êtes immobilisé.</p>
<p>Crevaison sur la route, pneu à plat au réveil, pneu abîmé sur un trottoir : on répare sur place quand c'est possible, sinon on change le pneu ou on monte votre roue de secours. Le prix est annoncé au téléphone avant de partir, et vous payez sur place par carte ou en espèces.</p></div>
<div>${safety()}<div class="cta-row stack">${btnUrg()}${btnWa()}</div></div></div></section>
<section class="sec sec-light sec-grid" data-s="carte"><div class="wrap"><div class="head"><span class="eyebrow">Carte</span><h2 class="h-l">Toute l'Île-de-France, ${esc(d.name)} compris</h2></div>${zonesBlock(d.code)}</div></section>
${reviewsSection()}
${faqSection(faq, `Dépannage pneu ${esc(d.in)} : vos questions`)}
${related('Les autres départements', DEPTS.filter((x) => x !== d).map((x) => [`Dépannage pneu ${x.name} (${x.code})`, x.url]))}
${finalCta(`Pneu crevé ${esc(d.in)} ? On arrive en 30 min.`)}`,
  });
}

// ----- Pages ville
const INTRO = [
  (c) => `Pneu crevé à ${c.label} ? Restez en sécurité : un dépanneur pneu mobile se met en route dès votre appel et arrive en 30 minutes en moyenne, de jour comme de nuit.`,
  (c) => `À ${c.label} (${c.cp[0]}), une crevaison ne vous immobilise plus des heures : nos dépanneurs interviennent sur place, 24h/24 et 7j/7, sans remorquage.`,
  (c) => `Bloqué à ${c.label} avec un pneu à plat ? On vient à vous — au bord de la route, sur un parking, devant chez vous ou au travail — et on répare sur place.`,
  (c) => `Vous cherchez un dépanneur pneu à ${c.label} ? MG Dépanne Pneus intervient dans toute la ville et ses alentours, en 30 minutes en moyenne, à toute heure.`,
  (c) => `Crevaison, pneu éclaté ou roue de secours à monter à ${c.label} : un seul numéro, ${BIZ.phone}, et un dépanneur arrive en 30 minutes en moyenne.`,
];
const ROADS = [
  (c, r) => `Nos dépanneurs connaissent les grands axes ${c.d.de}, comme ${r}, et rejoignent rapidement ${c.label}.`,
  (c, r) => `Que vous soyez immobilisé près de ${r} ou dans une rue résidentielle de ${c.label}, le dépanneur vient jusqu'à vous.`,
  (c, r) => `Grâce à des dépanneurs répartis ${c.d.in}, on rejoint ${c.label} rapidement depuis ${r}.`,
];
const POP = [
  (c) => `Avec ${fmt(c.pop)} habitants, ${c.label} compte beaucoup de voitures en circulation chaque jour : les crevaisons y sont fréquentes, à toute heure.`,
  (c) => `${c.label} et ses ${fmt(c.pop)} habitants peuvent compter sur un dépannage pneu rapide, sans rendez-vous et sans passer par le garage.`,
  (c) => `Dans une ville de ${fmt(c.pop)} habitants comme ${c.label}, on intervient aussi bien en centre-ville que dans les quartiers et zones d'activités.`,
];

for (const c of CITIES) {
  const d = c.d;
  const nb = neighbours(c);
  const crumbs = [HOME, ["Zones d'intervention", '/zones-intervention/'], [`${d.name} (${d.code})`, d.url], [c.label, c.url]];
  const cps = c.cp.length ? c.cp.join(', ') : d.code;
  const rs = [...d.roads].sort((a, b) => hash(c.code + a) - hash(c.code + b)).slice(0, 3);
  const nbNames = nb.slice(0, 6).map((x) => x.label);
  const faq = [
    [`Combien de temps pour un dépannage pneu à ${c.label} ?`, `30 minutes en moyenne. L'heure d'arrivée vous est confirmée au téléphone, avant le départ du dépanneur.`],
    [`Intervenez-vous à ${c.label} la nuit et le week-end ?`, `Oui, 24h/24 et 7j/7, jours fériés compris, partout à ${c.label} (${cps}).`],
    [`Quel est le prix d'un dépannage pneu à ${c.label} ?`, `Le prix dépend de l'intervention (réparation de crevaison, changement de pneu, roue de secours, gonflage…), de votre véhicule et de l'heure. Il vous est annoncé au téléphone avant de partir. Paiement sur place par carte ou en espèces.`],
    [`Pouvez-vous changer mon pneu à domicile à ${c.label} ?`, `Oui. On intervient à domicile, au travail, sur un parking ou au bord de la route à ${c.label}.`],
    [`Intervenez-vous autour de ${c.label} ?`, `Oui, dans tout ${d.code === '75' ? 'Paris' : `le département ${d.code}`}, notamment à ${listFr(nbNames)}.`],
  ];
  const isParis = !!c.arr;
  add({
    path: c.url, active: 'zones',
    title: `Dépannage pneu ${c.label} (${c.cp[0] || d.code}) 24h/24 – 30 min | MG Dépanne Pneus`,
    desc: `Pneu crevé à ${c.label} ? Dépannage pneu sur place en 30 min en moyenne, 24h/24 et 7j/7 : crevaison, changement de pneu, roue de secours. Prix annoncé avant de partir. ☎ ${BIZ.phone}`,
    crumbs,
    schema: [faqSchema(faq), { '@context': 'https://schema.org', '@type': 'Service', name: `Dépannage pneu ${c.label}`, serviceType: 'Dépannage pneu', provider: { '@id': `${BIZ.domain}/#entreprise` }, areaServed: { '@type': 'City', name: c.label, address: { '@type': 'PostalAddress', postalCode: c.cp[0], addressLocality: c.label, addressRegion: d.name, addressCountry: 'FR' } }, url: BIZ.domain + c.url, hasOfferCatalog: { '@type': 'OfferCatalog', name: `Dépannage pneu ${c.label}`, itemListElement: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: `${s.name} à ${c.label}` } })) } }],
    body: `${pageHero({ crumbs, eyebrow: `${c.label} · ${c.cp[0] || d.code}`, h1: `Dépannage pneu <span class="kw">${esc(c.label)}</span> 24h/24`, lead: esc(pick(INTRO, c.code)(c)), image: pick(['depannage-pneu-essonne-hero-960', 'pneu-creve-nuit-route-mouillee'], c.code, 1) })}
${stats()}
<section class="sec sec-light" data-s="services"><div class="wrap"><div class="head"><span class="eyebrow">À ${esc(c.label)}</span><h2 class="h-l">Nos interventions à ${esc(c.label)}</h2><p class="lead">Pour les voitures particulières, sur place, partout à ${esc(c.label)} (${esc(cps)}).</p></div>${serviceCards(d, c)}</div></section>
<section class="sec sec-alt" data-s="contenu"><div class="wrap split">
<div class="prose"><span class="eyebrow">Dépanneur pneu local</span><h2 class="h-l" style="margin-top:0">Votre dépanneur pneu à ${esc(c.label)} et alentours</h2>
<p>${esc(pick(INTRO, c.code, 2)(c))}</p>
<p>${esc(pick(ROADS, c.code)(c, listFr(rs)))} ${isParis ? '' : esc(pick(POP, c.code)(c))}</p>
<p>${c.grpNom && !isParis ? `${esc(c.label)} fait partie de ${esc(c.grpNom)}. ` : ''}Nous intervenons aussi ${isParis ? 'dans les arrondissements voisins' : 'dans les communes voisines'} : ${nb.slice(0, 6).map(linkCity).join(', ')}.</p>
<p>Sur place, le dépanneur <a href="/reparation-crevaison-${d.slugBase}/">répare la crevaison</a> quand c'est possible, sinon il <a href="/changement-pneu-${d.slugBase}/">change le pneu</a> ou <a href="/pose-roue-de-secours-${d.slugBase}/">monte votre roue de secours</a> — <a href="/depannage-pneu-bord-de-route-${d.slugBase}/">au bord de la route</a> comme <a href="/depannage-pneu-domicile-${d.slugBase}/">à domicile</a>. Le prix est annoncé avant de partir.</p></div>
<div>${safety()}<div class="cta-row stack">${btnUrg()}${btnWa()}</div></div></div></section>
<section class="sec sec-light" data-s="etapes"><div class="wrap"><div class="head"><span class="eyebrow">Comment ça marche</span><h2 class="h-l">Pneu crevé à ${esc(c.label)} : 3 étapes</h2></div>${steps(`à ${c.label}`)}</div></section>
${reviewsSection(`Avis clients : ${BIZ.rating} sur Google`)}
<section class="sec sec-light sec-grid" data-s="carte"><div class="wrap"><div class="head"><span class="eyebrow">Zone d'intervention</span><h2 class="h-l">${esc(c.label)} et toute l'Île-de-France</h2></div>${zonesBlock(d.code)}</div></section>
${shareSection()}
${formSection('', `Dépannage pneu à ${esc(c.label)} : demande en ligne`)}
${faqSection(faq, `Dépannage pneu à ${esc(c.label)} : vos questions`)}
${related(`Autour de ${esc(c.label)}`, [...nb.map((x) => CITIES.find((y) => y.code === x.code)).filter(Boolean).slice(0, 5).map((x) => [`Dépannage pneu ${x.label}`, x.url]), [`Dépannage pneu ${d.in} (${d.code})`, d.url]])}
${finalCta(`Pneu crevé à ${esc(c.label)} ? On arrive en 30 min.`)}`,
  });
}

// ----- Guide pneu crevé
const GUIDE_FAQ = [
  ['Que faire en premier quand on crève ?', "Allumez vos warnings, ralentissez sans freiner brusquement et garez-vous le plus à droite possible, sur une surface plane. Enfilez votre gilet avant de sortir et placez-vous en sécurité."],
  ['Peut-on rouler avec un pneu crevé ?', "Non. Quelques centaines de mètres à plat suffisent à détruire la carcasse du pneu et parfois la jante. Arrêtez-vous dès que possible."],
  ['Crevaison sur l\'autoroute : qui appeler ?', "Sur autoroute et voie rapide concédée, utilisez la borne d'appel orange (tous les 2 km) ou le 112 : seul le dépanneur agréé peut intervenir. Hors autoroute, appelez-nous."],
  ['La bombe anti-crevaison, bonne idée ?', "Elle peut dépanner pour un tout petit trou, mais elle ne remplace pas un vrai dépannage et rend le pneu plus difficile à contrôler. En cas de doute, appelez un dépanneur."],
  ...GENERAL_FAQ.slice(0, 2),
];
add({
  path: '/pneu-creve-que-faire/', active: 'services',
  title: 'Pneu crevé : que faire ? Les bons réflexes en 5 étapes | MG Dépanne Pneus',
  desc: 'Pneu crevé sur la route, sur autoroute ou au réveil ? Les bons réflexes de sécurité, ce qu\'il ne faut pas faire, et comment être dépanné sur place en 30 min en Île-de-France.',
  crumbs: [HOME, ['Pneu crevé : que faire ?', '/pneu-creve-que-faire/']],
  schema: [faqSchema(GUIDE_FAQ), { '@context': 'https://schema.org', '@type': 'HowTo', name: 'Que faire en cas de pneu crevé', step: ['Allumez vos warnings et ralentissez', 'Garez-vous en sécurité', 'Enfilez votre gilet et posez le triangle si possible', 'Mettez-vous à l\'abri', 'Appelez un dépanneur pneu'].map((t, i) => ({ '@type': 'HowToStep', position: i + 1, name: t, text: t })) }],
  body: `${pageHero({ crumbs: [HOME, ['Pneu crevé : que faire ?', '/pneu-creve-que-faire/']], eyebrow: 'Guide pratique', h1: 'Pneu crevé : <span class="kw">que faire ?</span>', lead: "Les bons réflexes pour rester en sécurité, ce qu'il ne faut surtout pas faire, et comment repartir vite.", image: 'pneu-creve-nuit-route-mouillee' })}
<section class="sec sec-light" data-s="contenu"><div class="wrap split">
<div class="prose">
<h2>1. Les signes d'une crevaison</h2><p>Le volant tire d'un côté, la voiture vibre, un bruit de claquement ou de frottement apparaît, ou le voyant de pression des pneus s'allume. Au moindre doute, ralentissez.</p>
<h2>2. Mettez-vous en sécurité</h2><ul><li>Allumez vos feux de détresse (warnings).</li><li>Ralentissez progressivement, sans freiner fort.</li><li>Garez-vous le plus à droite possible, sur une zone plane et dégagée.</li><li>Enfilez votre gilet jaune <b>avant</b> de sortir du véhicule.</li><li>Posez le triangle à 30 m si vous pouvez le faire sans danger.</li><li>Faites sortir les passagers côté accotement et mettez-vous à l'abri.</li></ul>
<h2>3. Ce qu'il ne faut pas faire</h2><ul><li>Rouler sur le pneu à plat jusqu'au garage : le pneu devient irréparable.</li><li>Changer la roue côté circulation, au bord d'une voie rapide.</li><li>Rester dans la voiture sur la bande d'arrêt d'urgence.</li></ul>
<h2>4. Sur autoroute</h2><p>Sur les autoroutes et voies rapides concédées, la loi impose le dépanneur agréé. Utilisez la borne d'appel orange ou composez le 112. Une fois sorti de l'autoroute, ou sur toute autre route, appelez-nous.</p>
<h2>5. Appelez un dépanneur pneu</h2><p>Appelez le <a class="js-call" href="${TEL}">${BIZ.phone}</a> ou envoyez votre position sur WhatsApp. On vous annonce le prix et l'heure d'arrivée avant de partir, puis on <a href="/reparation-crevaison/">répare la crevaison</a>, on <a href="/changement-pneu/">change le pneu</a> ou on <a href="/pose-roue-de-secours/">monte votre roue de secours</a> sur place.</p>
</div>
<div style="align-self:start;position:sticky;top:calc(var(--hdr) + 20px)">${safety()}<div class="cta-row stack">${btnUrg()}${btnWa()}</div></div></div></section>
${shareSection()}
${faqSection(GUIDE_FAQ, 'Pneu crevé : vos questions', true)}
${related('Nos services', SERVICES.map((x) => [x.name, `/${x.slug}/`]))}
${finalCta()}`,
});

// ----- Tarifs
const PRICE_FAQ = [
  ['Combien coûte un dépannage pneu ?', "Le prix dépend de l'intervention (réparation de crevaison, changement de pneu, pose de roue de secours, gonflage), du véhicule, de l'heure et du lieu. Il vous est annoncé au téléphone avant le départ du dépanneur."],
  ['Le prix peut-il changer sur place ?', "Le prix annoncé correspond à l'intervention décrite au téléphone. Si le dépanneur découvre sur place qu'une autre intervention est nécessaire (par exemple un pneu irréparable), il vous l'explique et vous annonce le nouveau prix avant de faire quoi que ce soit."],
  ['Quels moyens de paiement acceptez-vous ?', 'Carte bancaire (CB, Visa, Mastercard) et espèces, sur place.'],
  ['Le dépannage de nuit est-il plus cher ?', "Le prix tient compte de l'heure de l'intervention. Il vous est toujours annoncé avant le départ."],
];
add({
  path: '/tarifs/', active: 'tarifs',
  title: 'Prix dépannage pneu : tarif annoncé avant de partir | MG Dépanne Pneus',
  desc: 'Combien coûte un dépannage pneu en Île-de-France ? Le prix est annoncé au téléphone avant de partir, sans surprise. Paiement sur place par carte ou en espèces.',
  crumbs: [HOME, ['Tarifs', '/tarifs/']],
  schema: [faqSchema(PRICE_FAQ)],
  body: `${pageHero({ crumbs: [HOME, ['Tarifs', '/tarifs/']], eyebrow: 'Tarifs', h1: 'Prix du dépannage pneu : <span class="kw">annoncé avant de partir</span>', lead: "Pas de devis surprise à l'arrivée : vous connaissez le prix avant que le dépanneur prenne la route." })}
<section class="sec" data-s="tarifs"><div class="wrap split">
<div class="prose"><h2 style="margin-top:0">Comment est calculé le prix ?</h2><p>Chaque crevaison est différente. Le prix dépend de :</p><ul><li><b>l'intervention</b> : réparation de crevaison, changement de pneu, pose de roue de secours ou gonflage ;</li><li><b>votre véhicule et la dimension du pneu</b> (inscrite sur le flanc, ex. 205/55 R16) ;</li><li><b>l'heure</b> : jour, nuit, week-end ou jour férié ;</li><li><b>le lieu</b> où vous êtes immobilisé.</li></ul><p>Au téléphone, on vous pose ces quelques questions et on vous annonce le prix et l'heure d'arrivée. Vous décidez ensuite, sans engagement.</p><div class="cta-row stack">${btnUrg('Demander le prix · ' + BIZ.phone)}</div></div>
${ticket()}</div></section>
${faqSection(PRICE_FAQ, 'Tarifs : vos questions', true)}
${finalCta()}`,
});

// ----- Avis
add({
  path: '/avis-clients/', active: 'avis',
  title: `Avis clients MG Dépanne Pneus : ${BIZ.rating}/5 sur Google (${BIZ.reviews} avis)`,
  desc: `Ce que nos clients disent de notre dépannage pneu en Île-de-France : ${BIZ.rating} sur 5 sur Google, ${BIZ.reviews} avis. Rapidité, professionnalisme, prix raisonnables.`,
  crumbs: [HOME, ['Avis clients', '/avis-clients/']],
  body: `${pageHero({ crumbs: [HOME, ['Avis clients', '/avis-clients/']], eyebrow: 'Avis Google', h1: `<span class="kw">${BIZ.rating}/5</span> sur Google, ${BIZ.reviews} avis`, lead: 'Rapidité, professionnalisme, prix raisonnables : nos clients le disent mieux que nous.' })}
${reviewsSection('Ils ont été dépannés')}
<section class="sec" data-s="avis"><div class="wrap"><div class="share rv-in"><div><h3>Vous avez été dépanné par nos soins ?</h3><p class="muted" style="margin-top:10px">Votre avis aide d'autres automobilistes à trouver un dépanneur de confiance.</p></div><div class="share-apps"><a href="${BIZ.maps}" target="_blank" rel="noopener">${app('google', 'lg')}<span>Laisser un avis<small>Sur notre fiche Google</small></span></a></div></div></div></section>
${finalCta()}`,
});

// ----- FAQ
add({
  path: '/faq/', active: 'faq',
  title: 'Questions fréquentes sur le dépannage pneu | MG Dépanne Pneus',
  desc: 'Délai, prix, paiement, nuit et week-end, autoroute, parking : toutes les réponses à vos questions sur le dépannage pneu en Île-de-France.',
  crumbs: [HOME, ['FAQ', '/faq/']],
  schema: [faqSchema([...GENERAL_FAQ, ...SERVICES.flatMap((s) => s.faq.slice(0, 2))])],
  body: `${pageHero({ crumbs: [HOME, ['FAQ', '/faq/']], eyebrow: 'FAQ', h1: 'Questions <span class="kw">fréquentes</span>', lead: 'Tout ce que vous devez savoir avant d\'appeler. Une autre question ? Appelez-nous, on décroche 24h/24.', chips: false })}
${faqSection(GENERAL_FAQ, 'Le dépannage pneu')}
${SERVICES.map((s, i) => faqSection(s.faq, `<a href="/${s.slug}/" style="text-decoration:none">${esc(s.name)}</a>`, i % 2 === 0).replace('id="faq-t"', `id="faq-${s.slug}"`).replace('aria-labelledby="faq-t"', `aria-labelledby="faq-${s.slug}"`)).join('')}
${finalCta()}`,
});

// ----- Contact
add({
  path: '/contact/', active: 'contact',
  title: 'Contact : dépannage pneu 24h/24 au 07 48 48 87 44 | MG Dépanne Pneus',
  desc: `Pneu crevé ? Appelez le ${BIZ.phone}, envoyez votre position sur WhatsApp ou un SMS. Dépannage pneu 24h/24 et 7j/7 dans toute l'Île-de-France.`,
  crumbs: [HOME, ['Contact', '/contact/']],
  body: `${pageHero({ crumbs: [HOME, ['Contact', '/contact/']], eyebrow: 'Contact', h1: 'Un pneu crevé ? <span class="kw">Contactez-nous</span>', lead: 'Le plus rapide : appelez. On décroche 24h/24, 7j/7. Vous pouvez aussi envoyer votre position sur WhatsApp.', chips: false })}
${formSection('', 'Formulaire de demande d\'intervention')}
${shareSection()}
<section class="sec sec-alt" data-s="contact"><div class="wrap"><div class="blocks">
<article class="block rv-in"><h3>${app('phone', 'md')}Téléphone</h3><p><a class="js-call" href="${TEL}" style="font-size:22px;font-weight:800;color:#fff;text-decoration:none">${BIZ.phone}</a><br>24h/24, 7j/7, jours fériés compris.</p></article>
<article class="block rv-in"><h3>${app('wa', 'md')}WhatsApp</h3><p><a class="js-wa" href="${waHref()}" target="_blank" rel="noopener" style="color:#fff">Écrire sur WhatsApp</a><br>Envoyez votre position et une photo du pneu.</p></article>
<article class="block rv-in"><h3>${app('maps', 'md')}Zone d'intervention</h3><p>Toute l'Île-de-France : Paris (75), Seine-et-Marne (77), Yvelines (78), Essonne (91), Hauts-de-Seine (92), Seine-Saint-Denis (93), Val-de-Marne (94), Val-d'Oise (95).</p></article>
</div></div></section>
${finalCta()}`,
});

// ----- Mentions légales
add({
  path: '/mentions-legales/', active: '',
  title: 'Mentions légales | MG Dépanne Pneus', desc: 'Mentions légales du site mgdepannepneus.fr.', noindex: true,
  crumbs: [HOME, ['Mentions légales', '/mentions-legales/']],
  body: `<section class="sec"><div class="wrap">${crumbsHtml([HOME, ['Mentions légales', '/mentions-legales/']])}<div class="prose" style="margin-top:24px">
<h1 class="h-l">Mentions légales</h1>
<h2>Éditeur du site</h2><p>${BIZ.name} — dépannage pneu mobile en Île-de-France.<br>Téléphone : ${BIZ.phone}<br><!-- À compléter : raison sociale, forme juridique, SIRET, adresse du siège, directeur de la publication. --></p>
<h2>Hébergement</h2><p>Hostinger International Ltd, 61 Lordou Vironos Street, 6023 Larnaca, Chypre.</p>
<h2>Données personnelles</h2><p>Ce site ne collecte aucune donnée via formulaire. Les appels, SMS et messages WhatsApp sont utilisés uniquement pour organiser votre dépannage. Le site utilise Google Analytics et Google Ads pour mesurer son audience et les clics sur les boutons d'appel.</p>
<h2>Crédits</h2><p>Icônes : Lucide (licence ISC) et Simple Icons (CC0). Les marques WhatsApp, Google et Google Maps appartiennent à leurs propriétaires respectifs.</p>
</div></div></section>`,
});

// ----- Plan du site
add({
  path: '/plan-du-site/', active: '',
  title: 'Plan du site | MG Dépanne Pneus', desc: 'Plan du site MG Dépanne Pneus : services, départements et villes de dépannage pneu en Île-de-France.',
  crumbs: [HOME, ['Plan du site', '/plan-du-site/']],
  body: `<section class="sec"><div class="wrap">${crumbsHtml([HOME, ['Plan du site', '/plan-du-site/']])}<h1 class="h-l" style="margin:24px 0 32px">Plan du site</h1>
<div class="prose" style="max-width:none">
<h2>Services</h2><ul class="towns">${SERVICES.map((s) => `<li><a href="/${s.slug}/">${esc(s.name)}</a></li>`).join('')}<li><a href="/pneu-creve-que-faire/">Pneu crevé : que faire ?</a></li></ul>
<h2>Services par département</h2>${SERVICES.map((s) => `<h3>${esc(s.name)}</h3><ul class="towns">${DEPTS.map((d) => `<li><a href="/${s.slug}-${d.slugBase}/">${esc(s.name)} ${esc(d.in)}</a></li>`).join('')}</ul>`).join('')}
<h2>Départements et villes</h2>${DEPTS.map((d) => `<h3><a href="${d.url}">Dépannage pneu ${esc(d.name)} (${d.code})</a></h3><ul class="towns">${citiesOf(d.code).map((c) => `<li><a href="${c.url}">${esc(c.label)}</a></li>`).join('')}</ul>`).join('')}
<h2>Infos</h2><ul class="towns"><li><a href="/tarifs/">Tarifs</a></li><li><a href="/avis-clients/">Avis clients</a></li><li><a href="/faq/">FAQ</a></li><li><a href="/contact/">Contact</a></li></ul>
</div></div></section>`,
});

// ----- Merci (après envoi du formulaire)
add({
  path: '/merci/', active: '', noindex: true,
  title: 'Demande envoyée | MG Dépanne Pneus', desc: 'Votre demande a bien été envoyée.',
  crumbs: [],
  body: `<section class="sec"><div class="wrap" style="text-align:center;display:grid;gap:18px;justify-items:center;padding-block:60px">
<span class="tl-dot" style="position:static">${icon('check')}</span><h1 class="h-xl">Demande <span class="kw">envoyée</span>.</h1><p class="lead">Merci ! Un dépanneur vous rappelle très vite pour confirmer le prix et l'heure d'arrivée. Si c'est urgent, appelez directement.</p>
<div class="cta-row" style="justify-content:center">${btnUrg()}<a class="btn btn-ghost btn-xl" href="/">Retour à l'accueil</a></div></div></section>
<script>if(typeof gtag==='function'){gtag('event','envoi_formulaire',{send_to:'${BIZ.ga4}'});gtag('event','envoi_formulaire',{send_to:'${BIZ.adsId}'});}</script>`,
});

// ----- 404
add({
  path: '/404.html', file: '404.html', active: '', noindex: true,
  title: 'Page introuvable | MG Dépanne Pneus', desc: 'Cette page n\'existe pas.',
  crumbs: [],
  body: `<section class="sec"><div class="wrap" style="text-align:center;display:grid;gap:18px;justify-items:center;padding-block:60px">
<span class="eyebrow">Erreur 404</span><h1 class="h-xl">Cette page a <span class="kw">crevé</span>.</h1><p class="lead">Elle n'existe pas ou a été déplacée. Mais si c'est votre pneu qui a crevé, on arrive en 30 min.</p>
<div class="cta-row" style="justify-content:center">${btnUrg()}<a class="btn btn-ghost btn-xl" href="/">Retour à l'accueil</a></div></div></section>`,
});

// ---------------------------------------------------------------- écriture
const MANIFEST = path.join(__dirname, '.generated.json');
const prev = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : [];
for (const f of prev) { const p = path.join(ROOT, f); if (fs.existsSync(p)) fs.rmSync(p); }
for (const dir of new Set(prev.map((f) => path.dirname(f)).filter((x) => x !== '.'))) {
  const p = path.join(ROOT, dir); if (fs.existsSync(p) && !fs.readdirSync(p).length) fs.rmdirSync(p);
}
const written = [];
const out = (rel, content) => { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, content); written.push(rel); };

const seen = new Set();
for (const p of pages) {
  if (seen.has(p.path)) throw new Error('URL en double : ' + p.path);
  seen.add(p.path);
  // Typographie française : espace insécable avant ? ! : ; et à l'intérieur des guillemets
  p.body = p.body.replace(/>([^<]+)</g, (m, t) => '>' + t.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ') + '<');
  const html = layout(p, ctx).replace(/\n{2,}/g, '\n');
  out(p.file || path.join(p.path.slice(1), 'index.html'), html);
}
// Assets
out('assets/site.css', fs.readFileSync(path.join(__dirname, 'assets', 'site.css'), 'utf8'));
out('assets/site.js', fs.readFileSync(path.join(__dirname, 'assets', 'site.js'), 'utf8'));
// Sitemap + robots
const prio = (u) => (u === '/' ? '1.0' : SERVICES.some((s) => u === `/${s.slug}/`) || DEPTS.some((d) => d.url === u) ? '0.9' : '0.7');
const sm = pages.filter((p) => !p.noindex).map((p) => `<url><loc>${BIZ.domain}${p.path}</loc><lastmod>${TODAY}</lastmod><priority>${prio(p.path)}</priority></url>`).join('\n');
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sm}\n</urlset>\n`);
out('robots.txt', `User-agent: *\nAllow: /\nDisallow: /_build/\n\nSitemap: ${BIZ.domain}/sitemap.xml\n`);
fs.writeFileSync(MANIFEST, JSON.stringify(written, null, 0));

if (!BIZ.formEmail.includes('@')) console.warn('ATTENTION : renseignez formEmail dans _build/lib/business.js (adresse qui reçoit les formulaires).');
console.log(`${pages.length} pages générées (${CITIES.length} villes, ${SERVICES.length * DEPTS.length} combinaisons service × département).`);
console.log('Villes par département :', DEPTS.map((d) => `${d.code}:${citiesOf(d.code).length}`).join(' '));
