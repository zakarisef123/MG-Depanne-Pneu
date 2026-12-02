// Formulaire de demande d'intervention (envoi par FormSubmit : https://formsubmit.co).
const { BIZ, SERVICES } = require('./business');
const { esc, icon, app, TEL } = require('./ui');

const radios = (p, name, items, required = false) => `<div class="f-choices">${items.map((v, i) => `<label class="f-chip"><input type="radio" name="${name}" value="${esc(v)}"${required && i === 0 ? ' required' : ''}><span>${esc(v)}</span></label>`).join('')}</div>`;
const checks = (p, name, items) => `<div class="f-choices">${items.map((v) => `<label class="f-chip"><input type="checkbox" name="${name}" value="${esc(v)}"><span>${esc(v)}</span></label>`).join('')}</div>`;

// p = préfixe des id (un formulaire en ligne et un formulaire en fenêtre sur la même page)
function formHtml(p, service = '') {
  const action = `https://formsubmit.co/${BIZ.formEmail}`;
  return `<form class="lead-form" action="${action}" method="POST" data-lead-form>
<input type="hidden" name="_subject" value="Nouvelle demande de dépannage pneu — site MG Dépanne Pneus">
<input type="hidden" name="_template" value="table">
<input type="hidden" name="_captcha" value="false">
<input type="hidden" name="_next" value="${BIZ.domain}/merci/">
<input type="hidden" name="Page d'origine" value="" data-page>
<input type="text" name="_honey" class="f-honey" tabindex="-1" autocomplete="off" aria-hidden="true">

<fieldset class="f-step"><legend><span class="f-n">1</span>Vos coordonnées</legend>
<div class="f-grid">
<div class="f-field"><label for="${p}-nom">Nom et prénom <b>*</b></label><input id="${p}-nom" name="Nom" autocomplete="name" required placeholder="Ex. Karim Benali"></div>
<div class="f-field"><label for="${p}-tel">Téléphone <b>*</b></label><input id="${p}-tel" name="Téléphone" type="tel" inputmode="tel" autocomplete="tel" required pattern="[0-9+ .()-]{10,}" placeholder="06 12 34 56 78"><small>On vous rappelle pour confirmer le prix et l'heure.</small></div>
<div class="f-field f-full"><label for="${p}-email">E-mail <span class="f-opt">(facultatif)</span></label><input id="${p}-email" name="email" type="email" autocomplete="email" placeholder="vous@exemple.fr"></div>
</div></fieldset>

<fieldset class="f-step"><legend><span class="f-n">2</span>Où êtes-vous ?</legend>
<div class="f-field f-full"><label for="${p}-adr">Adresse ou lieu de l'intervention <b>*</b></label>
<div class="f-loc"><input id="${p}-adr" name="Adresse" autocomplete="street-address" required placeholder="N°, rue, ville — ou un repère précis"><button type="button" class="btn btn-ghost f-geo" data-geo="${p}-adr">${icon('locate-fixed')}<span>Ma position</span></button></div>
<small class="f-geo-msg" aria-live="polite"></small></div>
<div class="f-field f-full"><span class="f-lbl">Type de lieu <b>*</b></span>${radios(p, 'Type de lieu', ['Bord de route', 'Parking', 'Domicile', 'Travail', 'Parking souterrain'], true)}</div>
<div class="f-field f-full"><span class="f-lbl">Quand ? <b>*</b></span>${radios(p, 'Quand', ['Maintenant (urgence)', "Aujourd'hui", 'Plus tard'], true)}</div>
<div class="f-field f-full f-when"><label for="${p}-date">Date et heure souhaitées <span class="f-opt">(si plus tard)</span></label><input id="${p}-date" name="Date souhaitée" type="datetime-local"></div>
</fieldset>

<fieldset class="f-step"><legend><span class="f-n">3</span>Votre véhicule et vos pneus</legend>
<div class="f-grid">
<div class="f-field"><label for="${p}-svc">Service souhaité <b>*</b></label><select id="${p}-svc" name="Service" required>${SERVICES.map((s) => `<option${s.name === service ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
<div class="f-field"><label for="${p}-veh">Marque et modèle <b>*</b></label><input id="${p}-veh" name="Véhicule" required placeholder="Ex. Peugeot 208"></div>
<div class="f-field"><label for="${p}-dim">Dimension du pneu</label><input id="${p}-dim" name="Dimension du pneu" placeholder="Ex. 205/55 R16 91V" autocapitalize="characters"><small>Inscrite sur le flanc du pneu. Pas trouvée ? Laissez vide.</small></div>
<div class="f-field"><label for="${p}-nb">Nombre de pneus à changer <b>*</b></label><select id="${p}-nb" name="Nombre de pneus" required><option>1</option><option>2</option><option>3</option><option>4</option><option>Je ne sais pas</option></select></div>
</div>
<div class="f-field f-full"><span class="f-lbl">Pneu(s) concerné(s)</span>${checks(p, 'Position du pneu', ['Avant gauche', 'Avant droit', 'Arrière gauche', 'Arrière droit'])}</div>
<div class="f-field f-full"><span class="f-lbl">Le problème <b>*</b></span>${radios(p, 'Problème', ['Crevaison / pneu à plat', 'Pneu éclaté', 'Coupure ou bosse sur le flanc', 'Pneu usé', 'Autre'], true)}</div>
<div class="f-grid">
<div class="f-field"><span class="f-lbl">Avez-vous déjà le pneu neuf ? <b>*</b></span>${radios(p, 'Pneu neuf fourni', ['Oui, je l\'ai', 'Non, à fournir'], true)}</div>
<div class="f-field"><span class="f-lbl">Écrous antivol sur les roues ?</span>${radios(p, 'Écrous antivol', ['Oui, j\'ai la clé', 'Oui, clé perdue', 'Non', 'Je ne sais pas'])}</div>
</div>
</fieldset>

<fieldset class="f-step"><legend><span class="f-n">4</span>Précisions</legend>
<div class="f-field f-full"><label for="${p}-msg">Message <span class="f-opt">(facultatif)</span></label><textarea id="${p}-msg" name="Message" rows="3" placeholder="Accès, étage du parking, couleur de la voiture…"></textarea></div>
<label class="f-consent"><input type="checkbox" name="Accord" value="Oui" required><span>J'accepte d'être recontacté par ${BIZ.name} au sujet de ma demande. <b>*</b></span></label>
</fieldset>

<div class="f-actions"><button class="btn btn-call btn-xl f-submit" type="submit">${icon('send')}Envoyer ma demande</button>
<p class="f-note">${icon('phone')}Urgence ? Le plus rapide reste l'appel : <a class="js-call" href="${TEL}">${BIZ.phone}</a></p></div>
</form>`;
}

// Fenêtre (dialog) commune à toutes les pages
const formDialog = () => `<dialog class="lead-dialog" id="lead-dialog" aria-labelledby="lead-t">
<div class="ld-head"><div><span class="eyebrow">Demande en ligne</span><h2 id="lead-t">Demander une intervention</h2><p>Réponse rapide · prix annoncé avant de partir</p></div><button class="burger" type="button" data-close-form aria-label="Fermer le formulaire">${icon('x')}</button></div>
<div class="ld-body">${formHtml('d')}</div></dialog>`;

// Section avec le formulaire en ligne
const formSection = (service = '', title = 'Demandez une intervention en ligne') => `<section class="sec sec-grid" data-s="formulaire" id="formulaire" aria-labelledby="form-t"><div class="wrap form-split">
<div class="form-aside"><span class="eyebrow">Formulaire</span><h2 id="form-t" class="h-l" style="margin-top:14px">${title}</h2>
<p class="lead" style="margin-top:14px">Remplissez ces quelques questions : on vous rappelle avec le prix et l'heure d'arrivée, avant de partir.</p>
<ul class="ticks"><li>${icon('check')}<div><b>Réponse rapide</b><span>Un dépanneur vous rappelle dès réception.</span></div></li><li>${icon('check')}<div><b>Sans engagement</b><span>Vous validez le prix avant l'intervention.</span></div></li><li>${icon('check')}<div><b>Urgence ?</b><span>Appelez directement le <a class="js-call" href="${TEL}">${BIZ.phone}</a>.</span></div></li></ul></div>
<div class="form-card">${formHtml('f', service)}</div></div></section>`;

const formBtn = (label = 'Demande en ligne', cls = 'btn btn-ghost btn-xl', service = '') => `<button type="button" class="${cls} js-form" data-open-form${service ? ` data-service="${esc(service)}"` : ''}>${icon('clipboard-list')}${esc(label)}</button>`;

module.exports = { formHtml, formDialog, formSection, formBtn };
