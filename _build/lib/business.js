// Données de l'entreprise, des services et des départements.
// Tout le contenu du site est généré à partir de ce fichier + des communes (data/).

const BIZ = {
  name: 'MG Dépanne Pneus',
  domain: 'https://mgdepannepneus.fr',
  phone: '07 48 48 87 44',
  phoneIntl: '+33748488744',
  wa: '33748488744',
  rating: '5,0',
  reviews: 67,
  geo: { lat: 48.6807824, lng: 2.5026636 },
  maps: 'https://www.google.com/maps/place/MG+D%C3%89PANNE+PNEU/@48.6807824,2.5026636,12z/data=!4m6!3m5!1s0x47e5d9388873519f:0x574d9116b3bdaa09!8m2!3d48.6807824!4d2.5026636!16s%2Fg%2F11zkwgdm60',
  reviewUrl: 'https://search.google.com/local/writereview?placeid=',
  adsId: 'AW-18088033315',
  ga4: 'G-M64H4GWDD9',
  convCall: 'AW-18088033315/5aAmCJSOtrodEKP4hbFD',
  convWa: 'AW-18088033315/yWZlCK-dtrodEKP4hbFD',
  convPhoneNumber: 'AW-18088033315/_WQECJ3T3r4dEKP4hbFD',
};

// Services proposés : changement de pneu, dépannage pneu 24h/24, dépannage pneu à domicile.
const SERVICES = [
  {
    slug: 'changement-pneu',
    icon: 'disc-3',
    alt: 'Voiture levée sur un cric rouleur, roue démontée posée au sol avec la clé en croix',
    name: 'Changement de pneu',
    short: 'Pneu changé sur place',
    kw: 'changement de pneu',
    kwAlt: ['changer un pneu', 'remplacement pneu', 'montage pneu sur place'],
    h1: 'Changement de pneu sur place',
    title: 'Changement de pneu sur place et à domicile',
    desc: 'Changement de pneu sur place, à domicile, au travail ou au bord de la route en Île-de-France. 24h/24, 7j/7, prix annoncé avant de partir.',
    pitch: 'Pneu éclaté, déchiré ou irréparable : on remplace votre pneu sur place, sans remorquage et sans rendez-vous au garage.',
    img: 'roue-sur-cric',
    body: [
      ['Un pneu changé là où vous êtes', 'Plus besoin de faire remorquer la voiture jusqu\'à un garage. Le dépanneur vient avec son outillage professionnel — cric, clé à choc, compresseur — et remplace le pneu endommagé directement sur place : au bord de la route, sur un parking, devant chez vous ou au travail.'],
      ['Préparez la dimension de votre pneu', 'Au téléphone, on vous demandera la dimension inscrite sur le flanc du pneu, par exemple 205/55 R16 91V. Avec elle, on vous confirme le prix et l\'heure d\'arrivée avant de partir. Si vous ne la trouvez pas, une photo du flanc envoyée sur WhatsApp suffit.'],
      ['Après le changement', 'Le dépanneur serre les écrous au bon couple et jette un œil aux autres pneus. Il vous dit aussi s\'il vaut mieux changer le pneu de l\'autre côté du même essieu pour garder une bonne tenue de route.'],
    ],
    faq: [
      ['Vous changez le pneu à domicile ?', 'Oui. On intervient à domicile, au travail, sur un parking ou au bord de la route, partout en Île-de-France.'],
      ['Quelles informations donner au téléphone ?', 'Votre position, le modèle du véhicule et la dimension du pneu inscrite sur le flanc (ex. 205/55 R16). Une photo sur WhatsApp suffit si vous ne la trouvez pas.'],
      ['Faut-il changer les deux pneus du même essieu ?', 'Ce n\'est pas toujours obligatoire, mais c\'est conseillé si l\'usure des deux pneus est très différente. Le dépanneur vous donne son avis sur place.'],
      ['Combien coûte un changement de pneu sur place ?', 'Le prix dépend de la dimension du pneu, de l\'heure et du lieu. Il vous est annoncé au téléphone avant le départ.'],
    ],
  },
  {
    slug: 'depannage-pneu-24h',
    icon: 'moon',
    alt: 'Pneu crevé la nuit sur une route mouillée, feux orange allumés',
    name: 'Dépannage pneu 24h/24',
    short: 'Nuit, week-end, jours fériés',
    kw: 'dépannage pneu 24h/24',
    kwAlt: ['dépannage pneu de nuit', 'dépannage pneu week-end', 'urgence pneu', 'dépannage pneu dimanche'],
    h1: 'Dépannage pneu 24h/24 et 7j/7',
    title: 'Dépannage pneu 24h/24, nuit et week-end',
    desc: 'Pneu crevé la nuit, le dimanche ou un jour férié ? Dépannage pneu d\'urgence 24h/24 et 7j/7 partout en Île-de-France, en 30 min en moyenne.',
    pitch: 'Les crevaisons n\'ont pas d\'horaires. On décroche à 3 h du matin comme à midi, le dimanche comme le 25 décembre.',
    img: 'pneu-creve-nuit-route-mouillee',
    body: [
      ['Une urgence pneu à toute heure', 'Sortie de soirée, départ très tôt pour l\'aéroport, retour de week-end : on intervient de nuit, le week-end et les jours fériés, partout en Île-de-France, en 30 minutes en moyenne.'],
      ['En attendant le dépanneur, la nuit', 'Restez à l\'abri derrière la glissière ou loin de la voie, gilet jaune sur le dos, warnings allumés et triangle posé si vous pouvez le faire sans danger. Sur autoroute, utilisez la borne d\'appel orange : la loi impose le dépanneur agréé de l\'autoroute.'],
      ['Le même prix annoncé avant de partir', 'De jour comme de nuit, le prix est annoncé au téléphone avant que le dépanneur prenne la route. Pas de mauvaise surprise à l\'arrivée.'],
    ],
    faq: [
      ['Vous venez vraiment la nuit ?', 'Oui, 24h/24 et 7j/7, jours fériés compris. On décroche tout de suite.'],
      ['Le dépannage de nuit coûte-t-il plus cher ?', 'Le prix dépend de l\'intervention et de l\'heure. Il vous est toujours annoncé au téléphone avant le départ.'],
      ['Vous intervenez sur l\'autoroute ?', 'Sur les autoroutes et voies rapides concédées, la loi impose le dépanneur agréé : utilisez la borne d\'appel orange. Dès que vous êtes sorti de l\'autoroute ou sur une route classique, on intervient.'],
      ['En combien de temps arrivez-vous la nuit ?', 'En 30 minutes en moyenne. L\'heure d\'arrivée vous est confirmée à l\'appel.'],
    ],
  },
  {
    slug: 'depannage-pneu-domicile',
    icon: 'house',
    alt: 'Dépanneur MG Dépanne Pneus en gilet haute visibilité avec une clé à choc près d\'une voiture',
    name: 'Dépannage pneu à domicile',
    short: 'Chez vous, au travail, au parking',
    kw: 'dépannage pneu à domicile',
    kwAlt: ['pneu crevé parking', 'crevaison à domicile', 'dépanneur pneu mobile', 'changement pneu à domicile'],
    h1: 'Dépannage pneu à domicile et au travail',
    title: 'Dépannage pneu à domicile, au travail, au parking',
    desc: 'Pneu crevé devant chez vous, au travail ou sur un parking ? Le dépanneur pneu mobile vient à domicile partout en Île-de-France, 24h/24.',
    pitch: 'Pneu à plat au réveil, crevaison découverte sur le parking du bureau ou du supermarché : on vient à vous, vous n\'avez pas à bouger.',
    img: 'technicien-depannage-pneu-sur-place',
    body: [
      ['Le garage vient à vous', 'Un dépanneur pneu mobile, c\'est un atelier sur roues. On change votre pneu devant chez vous, dans la rue, dans votre allée ou sur un parking.'],
      ['Au travail ou sur un parking', 'Pas besoin de quitter le bureau ni d\'abandonner vos courses : envoyez-nous la position de la voiture sur WhatsApp, on s\'occupe du reste. Prévenez-nous si le véhicule est dans un parking couvert pour qu\'on vérifie l\'accès.'],
      ['Gain de temps, pas de remorquage', 'Pas de remorquage, pas de rendez-vous au garage, pas de journée perdue. La plupart des interventions sont terminées en moins d\'une demi-heure une fois sur place.'],
    ],
    faq: [
      ['Vous intervenez dans un parking souterrain ?', 'Souvent oui. Dites-le au téléphone pour qu\'on vérifie la hauteur d\'accès et la place disponible autour du véhicule.'],
      ['Dois-je être présent pendant l\'intervention ?', 'C\'est préférable pour ouvrir le véhicule et valider le prix sur place. On peut s\'organiser par téléphone selon la situation.'],
      ['Vous venez sur le parking de mon travail ?', 'Oui. Envoyez la position exacte sur WhatsApp, avec le modèle et la couleur de la voiture.'],
      ['Combien coûte le dépannage pneu à domicile ?', 'Le prix est annoncé au téléphone avant de partir, selon l\'intervention.'],
    ],
  },
];

// Axes routiers principaux de chaque département (pour un contenu local réel).
const DEPTS = [
  { code: '75', slug: 'paris-75', name: 'Paris', in: 'à Paris', de: 'de Paris',
    roads: ['le boulevard périphérique', 'les quais de Seine', 'les grands boulevards', 'les portes de Paris'],
    note: 'Paris intra-muros, des 20 arrondissements aux portes du périphérique' },
  { code: '91', slug: 'essonne-91', name: 'Essonne', in: 'dans l\'Essonne', de: 'de l\'Essonne',
    roads: ['l\'A6', 'l\'A10', 'la N104 (Francilienne)', 'la N7', 'la N20', 'la N118', 'la N6'],
    note: 'notre secteur d\'origine, du Val d\'Yerres au plateau de Saclay et jusqu\'à Étampes' },
  { code: '94', slug: 'val-de-marne-94', name: 'Val-de-Marne', in: 'dans le Val-de-Marne', de: 'du Val-de-Marne',
    roads: ['l\'A4', 'l\'A6', 'l\'A86', 'la N6', 'la N19', 'la N406', 'l\'A106 vers Orly'],
    note: 'de Créteil à Orly et Rungis, en passant par les bords de Marne' },
  { code: '77', slug: 'seine-et-marne-77', name: 'Seine-et-Marne', in: 'en Seine-et-Marne', de: 'de Seine-et-Marne',
    roads: ['l\'A4', 'l\'A5', 'l\'A6', 'la N104 (Francilienne)', 'la N4', 'la N36', 'l\'A140'],
    note: 'de Sénart et Melun à Marne-la-Vallée, Meaux et Fontainebleau' },
  { code: '92', slug: 'hauts-de-seine-92', name: 'Hauts-de-Seine', in: 'dans les Hauts-de-Seine', de: 'des Hauts-de-Seine',
    roads: ['l\'A86', 'l\'A13', 'l\'A14', 'la N118', 'la N13', 'le boulevard périphérique'],
    note: 'de La Défense à Antony, de Boulogne à Gennevilliers' },
  { code: '93', slug: 'seine-saint-denis-93', name: 'Seine-Saint-Denis', in: 'en Seine-Saint-Denis', de: 'de Seine-Saint-Denis',
    roads: ['l\'A1', 'l\'A3', 'l\'A86', 'la N2', 'la N3', 'la N186'],
    note: 'de Saint-Denis à Noisy-le-Grand, de Montreuil à Tremblay-en-France' },
  { code: '78', slug: 'yvelines-78', name: 'Yvelines', in: 'dans les Yvelines', de: 'des Yvelines',
    roads: ['l\'A13', 'l\'A12', 'l\'A14', 'l\'A86', 'la N10', 'la N12', 'la N184'],
    note: 'de Versailles à Saint-Quentin-en-Yvelines, de Saint-Germain-en-Laye à Mantes' },
  { code: '95', slug: 'val-d-oise-95', name: 'Val-d\'Oise', in: 'dans le Val-d\'Oise', de: 'du Val-d\'Oise',
    roads: ['l\'A1', 'l\'A15', 'l\'A16', 'l\'A115', 'la N184', 'la N104 (Francilienne)', 'la N1'],
    note: 'd\'Argenteuil à Cergy-Pontoise, de Sarcelles à Roissy' },
];

const REVIEWS = [
  ['Wassim K.', '#1a73e8', 'Service rapide et efficace temps d\'intervention correct merci encore'],
  ['Marine C.', '#c5221f', 'Très satisfaite de Mr dépannage. Merci encore pour votre rapidité et votre professionnalisme.'],
  ['Oceanne A.', '#137333', 'Super service, prix raisonnable. Je recommande fortement !!'],
  ['Ala J.', '#8430ce', 'Service au top et professionnel ! Je vous conseille fortement si besoin de dépannage à des prix interessant !'],
  ['Moez J.', '#b06000', 'Franchement meilleur service rapidité et professionnel'],
];

const GENERAL_FAQ = [
  ['En combien de temps arrivez-vous ?', '30 minutes en moyenne, partout en Île-de-France. L\'heure d\'arrivée vous est confirmée à l\'appel.'],
  ['Combien ça coûte ?', 'Le prix dépend de l\'intervention et vous est annoncé au téléphone avant de partir. Pas de surprise.'],
  ['Vous venez la nuit et le week-end ?', 'Oui, 24h/24, 7j/7, jours fériés compris.'],
  ['Comment je paie ?', 'Sur place, par carte bancaire ou en espèces.'],
  ['Vous pouvez venir sur un parking ou au travail ?', 'Oui, partout où vous êtes : route, parking, domicile, travail.'],
  ['Quels véhicules ?', 'Les voitures particulières.'],
  ['Comment vous envoyer ma position ?', 'Appuyez sur « Envoyer ma position » : votre téléphone prépare un message WhatsApp avec un lien Google Maps vers l\'endroit exact où vous êtes.'],
  ['Vous intervenez sur l\'autoroute ?', 'Sur autoroute et voie rapide concédée, la loi impose le dépanneur agréé : utilisez la borne d\'appel orange. Partout ailleurs, on intervient.'],
];

module.exports = { BIZ, SERVICES, DEPTS, REVIEWS, GENERAL_FAQ };
