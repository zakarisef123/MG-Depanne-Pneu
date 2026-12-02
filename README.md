# MG Dépanne Pneus — site web

Site statique multi-pages (361 pages) généré par `_build/build.js` (Node.js, sans dépendance).

## Modifier le site
1. Modifier le contenu dans `_build/lib/business.js` (services, départements, avis, FAQ), le style dans `_build/assets/site.css`, le JS dans `_build/assets/site.js`.
2. Régénérer : `node _build/build.js`
3. Envoyer tout le dossier (sauf `.git`) à la racine `public_html` d'Hostinger.

## Structure des URL
- `/` accueil · `/services/` · `/zones-intervention/` · `/tarifs/` · `/avis-clients/` · `/faq/` · `/contact/` · `/pneu-creve-que-faire/`
- 6 services : `/reparation-crevaison/`, `/changement-pneu/`, `/pose-roue-de-secours/`, `/gonflage-pneu/`, `/depannage-pneu-24h/`, `/depannage-pneu-domicile/`
- service × département (48) : `/reparation-crevaison-essonne/`…
- départements (8) : `/depannage-pneu-essonne/`…
- villes (288, dont les 20 arrondissements de Paris) : `/depannage-pneu-evry-courcouronnes/`, `/depannage-pneu-paris-15e/`…

Données communes : `@etalab/decoupage-administratif` (INSEE). Icônes : Lucide (ISC), Simple Icons (CC0).
