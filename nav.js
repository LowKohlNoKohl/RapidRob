// Menü für Smartphone und Tablet (RR-102): Bis 900 px Breite sind zuerst nur Logo
// und Menü-Symbol sichtbar. Ein Tippen auf das Symbol öffnet und schließt die Menüpunkte.
// Der Button wird hier erzeugt, damit die HTML-Seiten nicht geändert werden müssen.
(function () {
  var header = document.querySelector('.site-header');
  var inner = header && header.querySelector('.header-inner');
  var nav = inner && inner.querySelector('nav');
  if (!nav) return;

  nav.id = nav.id || 'hauptmenue';
  var button = document.createElement('button');
  button.type = 'button';
  button.className = 'menu-toggle';
  button.setAttribute('aria-controls', nav.id);
  button.setAttribute('aria-expanded', 'false');
  button.innerHTML = '<span class="menu-icon" aria-hidden="true"><span></span><span></span><span></span></span>' +
                     '<span class="sr-only">Menü öffnen</span>';
  inner.insertBefore(button, nav);
  var label = button.querySelector('.sr-only');

  function setOpen(open) {
    header.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    label.textContent = open ? 'Menü schließen' : 'Menü öffnen';
  }

  button.addEventListener('click', function () {
    setOpen(!header.classList.contains('menu-open'));
  });
  // Mit der Esc-Taste schließen, der Fokus geht zurück auf das Symbol
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('menu-open')) { setOpen(false); button.focus(); }
  });
  // Wird das Fenster auf Computerbreite vergrößert, ist das Menü wieder normal sichtbar
  window.addEventListener('resize', function () {
    if (window.innerWidth > 900 && header.classList.contains('menu-open')) setOpen(false);
  });
})();

// Brauner Balken im Menü (RR-90): steht auf der aktuellen Seite
// und wandert zu dem Eintrag, über dem die Maus oder der Tastaturfokus ist.
(function () {
  var list = document.querySelector('.nav-list');
  if (!list) return;
  var items = list.querySelectorAll('.nav-item');
  var active = list.querySelector('.nav-item.is-active');
  if (!active) return;

  var pill = document.createElement('span');
  pill.className = 'nav-pill';
  pill.setAttribute('aria-hidden', 'true');
  list.insertBefore(pill, list.firstChild);
  list.classList.add('has-pill');

  var current = active;
  function moveTo(item, instant) {
    if (instant) pill.style.transition = 'none';
    var box = list.getBoundingClientRect();
    var r = item.getBoundingClientRect();
    pill.style.width = r.width + 'px';
    pill.style.height = r.height + 'px';
    pill.style.transform = 'translate(' + (r.left - box.left) + 'px,' + (r.top - box.top) + 'px)';
    items.forEach(function (i) { i.classList.toggle('on-pill', i === item); });
    current = item;
    if (instant) { pill.offsetWidth; pill.style.transition = ''; }
  }

  moveTo(active, true);
  items.forEach(function (item) {
    item.addEventListener('mouseenter', function () { moveTo(item); });
    item.addEventListener('focus', function () { moveTo(item); });
  });
  list.addEventListener('mouseleave', function () { moveTo(active); });
  list.addEventListener('focusout', function (e) { if (!list.contains(e.relatedTarget)) moveTo(active); });
  window.addEventListener('resize', function () { moveTo(current, true); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moveTo(current, true); });
})();
