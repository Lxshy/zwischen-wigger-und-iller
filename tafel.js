/* Schieberegler für die Zeittafeln auf schmalen Bildschirmen.
   Baut über jeder Tafel, die breiter ist als der Bildschirm, eine Leiste mit
   Pfeilknöpfen, einem Regler und den Regionennamen, die mit der Tafel mitlaufen.
   Die Leiste bleibt beim Scrollen oben stehen. Ohne JavaScript lässt sich die
   Tafel weiterhin mit dem Finger schieben. */
(function () {
  'use strict';
  var ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  Array.prototype.forEach.call(document.querySelectorAll('.tafelrahmen'), function (rahmen) {
    var tafel = rahmen.querySelector('.tafel');
    var tabelle = tafel && tafel.querySelector('table');
    if (!tabelle) { return; }

    // Block um Leiste und Tafel, damit die Leiste nur so lange oben stehen bleibt wie ihre Tafel
    var block = document.createElement('div');
    block.className = 'tafelblock';
    rahmen.parentNode.insertBefore(block, rahmen);

    var leiste = document.createElement('div');
    leiste.className = 'schieber';
    leiste.hidden = true;
    leiste.innerHTML =
      '<p class="schiebertext" aria-hidden="true">Tabelle seitlich schieben</p>' +
      '<div class="regler">' +
      '<button type="button" class="pfeil" aria-label="Tabelle nach links schieben">←</button>' +
      '<input type="range" min="0" max="1000" step="1" value="0" aria-label="Tabelle seitlich schieben">' +
      '<button type="button" class="pfeil" aria-label="Tabelle nach rechts schieben">→</button>' +
      '</div>' +
      '<div class="kopfleiste" aria-hidden="true"><div class="kopfzeile"></div></div>';
    block.appendChild(leiste);
    block.appendChild(rahmen);

    var regler = leiste.querySelector('input');
    var knoepfe = leiste.querySelectorAll('.pfeil');
    var kopfzeile = leiste.querySelector('.kopfzeile');
    Array.prototype.forEach.call(tabelle.querySelectorAll('thead th'), function (th) {
      var feld = document.createElement('span');
      feld.innerHTML = th.innerHTML;
      kopfzeile.appendChild(feld);
    });

    // Text breiter Felder in eine Hülle legen, die beim Schieben im sichtbaren Bereich bleibt (siehe .haft im Stylesheet).
    // Die Angaben je Region (.unter) bleiben an ihren Spalten.
    Array.prototype.forEach.call(tabelle.querySelectorAll('td.k[colspan]'), function (feld) {
      var huelle = document.createElement('span');
      huelle.className = 'haft';
      while (feld.firstChild && !(feld.firstChild.classList && feld.firstChild.classList.contains('unter'))) {
        huelle.appendChild(feld.firstChild);
      }
      feld.insertBefore(huelle, feld.firstChild);
    });

    function weg() { return tafel.scrollWidth - tafel.clientWidth; }

    function abgleichen() {
      var max = weg();
      var aktiv = max > 1;
      leiste.hidden = !aktiv;
      block.classList.toggle('mit-schieber', aktiv);
      if (!aktiv) { return; }
      var links = tafel.scrollLeft;
      tafel.style.setProperty('--sicht', tafel.clientWidth + 'px');
      regler.value = Math.round(links / max * 1000);
      kopfzeile.style.width = tabelle.offsetWidth + 'px';
      kopfzeile.style.transform = 'translateX(' + (-links) + 'px)';
      knoepfe[0].disabled = links <= 0;
      knoepfe[1].disabled = links >= max - 1;
    }

    regler.addEventListener('input', function () {
      tafel.scrollLeft = regler.value / 1000 * weg();
    });
    Array.prototype.forEach.call(knoepfe, function (knopf, i) {
      knopf.addEventListener('click', function () {
        var schritt = tabelle.offsetWidth / 5 * (i === 0 ? -1 : 1);   // eine Spalte
        if (tafel.scrollBy && !ruhig) {
          tafel.scrollBy({ left: schritt, behavior: 'smooth' });
        } else {
          tafel.scrollLeft += schritt;
        }
      });
    });
    tafel.addEventListener('scroll', abgleichen, { passive: true });
    window.addEventListener('resize', abgleichen);
    window.addEventListener('load', abgleichen);
    abgleichen();
  });
})();
