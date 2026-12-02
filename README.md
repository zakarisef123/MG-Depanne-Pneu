# MG Dépanne Pneus — site web

Site statique multi-pages (371 pages) généré par `_build/build.js` (Node.js, sans dépendance).

## Modifier le site
1. Contenu : `_build/lib/business.js` (services, départements, avis, FAQ, e-mail du formulaire `formEmail`), style : `_build/assets/site.css`, JS : `_build/assets/site.js`, formulaire : `_build/lib/form.js`.
2. Régénérer : `node _build/build.js`
3. Envoyer tout le dossier (sauf `.git`) à la racine `public_html` d'Hostinger.

## Pages
- 7 services : `/reparation-crevaison/`, `/changement-pneu/`, `/gonflage-pneu/`, `/pose-roue-de-secours/`, `/depannage-pneu-bord-de-route/`, `/depannage-pneu-domicile/`, `/depannage-pneu-24h/`
- 56 pages service × département (`/changement-pneu-essonne/`…), 8 départements (`/depannage-pneu-essonne/`…), 288 villes (`/depannage-pneu-evry-courcouronnes/`, `/depannage-pneu-paris-15e/`…)
- `/contact/` (formulaire FormSubmit → mgdepannepneus@gmail.com), `/merci/`, `/tarifs/`, `/avis-clients/`, `/faq/`, `/pneu-creve-que-faire/`, `/plan-du-site/`

Données : communes `@etalab/decoupage-administratif` (INSEE), contours des départements `france-geojson`. Icônes : Lucide (ISC), Simple Icons (CC0).
