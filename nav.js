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
