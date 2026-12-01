// Formulaire de contact envoyé avec Formspree (https://formspree.io)
// Si l'adresse du formulaire change, il suffit de modifier FORMSPREE_URL
// (et l'attribut action de la balise <form> dans contact.html).
var FORMSPREE_URL = 'https://formspree.io/f/xvkajzdz';

var form = document.getElementById('f');
var btn = document.getElementById('btn');
var statut = document.getElementById('status');

form.addEventListener('submit', async function (ev) {
  ev.preventDefault();
  btn.disabled = true;
  btn.textContent = 'Envoi en cours…';
  statut.className = '';
  statut.textContent = '';

  var nom = document.getElementById('n').value;
  var data = {
    name: nom,
    email: document.getElementById('e').value,
    message: document.getElementById('m').value,
    _subject: 'Contact depuis ton portfolio – ' + nom,
    _gotcha: document.getElementById('gotcha').value // champ piège anti-spam, doit rester vide
  };

  try {
    var r = await fetch(FORMSPREE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    });
    if (r.ok) {
      statut.textContent = 'Merci ! Votre message a bien été envoyé.';
      statut.className = 'ok';
      form.reset();
    } else {
      var j = await r.json().catch(function () { return {}; });
      throw new Error(j.errors ? j.errors.map(function (e) { return e.message; }).join(', ') : r.status);
    }
  } catch (err) {
    statut.textContent = "Oups, l'envoi a échoué. Vous pouvez m'écrire directement à paulinee.alix@gmail.com.";
    statut.className = 'err';
  }

  btn.disabled = false;
  btn.textContent = 'Envoyer le message';
});
