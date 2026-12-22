// Chatbot (RR-104): feste Antworten, keine KI, kein externer Anbieter.
// Einbindung auf jeder Seite mit einer Zeile vor </body>:  <script src="chatbot.js?v=1"></script>
// Es wird nichts gespeichert oder übertragen: Der Verlauf steht nur in der offenen Seite
// und ist nach dem Neuladen oder einem Seitenwechsel weg.
(function () {
  if (document.getElementById('rr-chat')) return;

  /* ---------- Inhalte ---------- */

  var BEGRUESSUNG = [
    'Guten Tag! Ich bin der Chatbot von RapidRob. Meine Antworten sind vorbereitet und kommen automatisch, hier schreibt kein Mensch.',
    'Wählen Sie eine Frage aus oder finden Sie mit drei kurzen Fragen das passende Angebot. Ihre Auswahl wird nicht gespeichert.'
  ];

  // Wortgleich mit faq.html (RR-74). Bei Änderungen an der FAQ bitte auch hier anpassen.
  var FAQ = [
    { frage: 'Wie läuft der Prozess-Check ab?',
      antwort: 'Sie wählen einen Ablauf und beschreiben ihn uns in einem Gespräch. Wir analysieren ihn mit KI-Unterstützung, und unser Team prüft jedes Ergebnis. Danach erhalten Sie Ihren Bericht als PDF.' },
    { frage: 'Muss mein Ablauf schon dokumentiert sein?',
      antwort: 'Nein. Eine fertige Ablaufbeschreibung brauchen Sie nicht, Schätzungen reichen. Erzählen Sie uns einfach, wie der Ablauf heute läuft.' },
    { frage: 'Wie viel Zeit muss ich investieren?',
      antwort: 'Pro Ablauf planen Sie ein Gespräch von 20 bis 30 Minuten ein. Ein Formular müssen Sie nicht ausfüllen, und IT-Aufwand entsteht nicht. Beim RapidRob Paket können die drei Gespräche an verschiedenen Tagen und mit verschiedenen Ansprechpersonen stattfinden.' },
    { frage: 'Wann erhalte ich das Ergebnis?',
      antwort: 'Sie erhalten Ihren Bericht innerhalb von 2 Werktagen nach dem Gespräch. Beim RapidRob Paket gilt das für jeden Bericht. Die Gesamtübersicht folgt innerhalb von 2 Werktagen nach dem letzten Gespräch.' },
    { frage: 'Was kostet der Prozess-Check?',
      antwort: 'Der Einstiegs-Check für einen Ablauf kostet 390 € netto zzgl. USt. Das RapidRob Paket für drei Abläufe kostet 990 € netto zzgl. USt. Beides zahlen Sie einmalig, es gibt kein Abo.' },
    { frage: 'Was steht in meinem Bericht?',
      antwort: 'Ihr Bericht zeigt drei Kennzahlen auf einen Blick, Ihren heutigen Ablauf mit Wartezeiten, die Schwachstellen, Vorschläge nach Priorität und die nächsten Schritte. Die Umsetzung der Vorschläge liegt bei Ihnen.' }
  ];

  // Drei Fragen zur Empfehlung
  var BERATUNG = [
    { id: 'ablaeufe', frage: 'Frage 1 von 3: Wie viele Abläufe möchten Sie prüfen lassen?',
      optionen: [['Einen Ablauf', 1], ['Zwei Abläufe', 2], ['Drei oder mehr', 3]] },
    { id: 'abteilungen', frage: 'Frage 2 von 3: Sind mehrere Abteilungen beteiligt?',
      optionen: [['Ja, mehrere', true], ['Nein, nur eine', false]] },
    { id: 'besprechung', frage: 'Frage 3 von 3: Möchten Sie die Ergebnisse gemeinsam mit uns besprechen?',
      optionen: [['Ja, gern', true], ['Nein, der Bericht reicht', false]] }
  ];

  // Regel aus RR-104: ein Ablauf -> Einstiegs-Check, sonst -> Paket.
  // Die beiden anderen Antworten ändern nur die Begründung. Angaben zu den Paketen aus RR-80.
  function empfehlung(a) {
    if (a.ablaeufe === 1) {
      var hinweise = [];
      if (a.abteilungen) hinweise.push('Übergaben zwischen Abläufen');
      if (a.besprechung) hinweise.push('eine 30-minütige Besprechung der Ergebnisse');
      return {
        texte: [
          'Für einen Ablauf passt der Einstiegs-Check: Bericht als PDF innerhalb von 2 Werktagen nach dem Gespräch, 390 € netto zzgl. USt.'
        ].concat(hinweise.length
          ? ['Gut zu wissen: ' + hinweise.join(' und ').replace(/^./, function (z) { return z.toUpperCase(); }) +
             (hinweise.length > 1 ? ' sind' : (a.abteilungen ? ' sind' : ' ist')) + ' nur im Paket enthalten.']
          : []),
        links: [['Zum Einstiegs-Check', 'einstiegs-check.html'], ['Pakete vergleichen', 'vergleich.html']]
      };
    }
    var gruende = 'Sie erhalten je Ablauf einen Bericht und eine Gesamtübersicht auf einer Seite.';
    if (a.abteilungen) gruende += ' Wir betrachten auch die Übergaben zwischen den Abläufen, also wo es zwischen Ihren Abteilungen hakt.';
    if (a.besprechung) gruende += ' In einer 30-minütigen Besprechung gehen wir die Ergebnisse gemeinsam durch.';
    return {
      texte: ['Für mehrere Abläufe passt das RapidRob Paket: drei Abläufe für 990 € netto zzgl. USt.', gruende],
      links: [['Zum RapidRob Paket', 'paket.html'], ['Pakete vergleichen', 'vergleich.html']]
    };
  }

  /* ---------- Gestaltung (Brand Guide RR-64, Farben aus style.css) ---------- */

  var css = [
    '.rr-chat-toggle, .rr-chat-panel, .rr-chat-panel button { font-family: "Figtree", system-ui, sans-serif; font-weight: 500; color: var(--text); }',
    // Das Symbol liegt unter dem Header (z-index 10), damit es das offene Klappmenü (RR-102) nie verdeckt
    '.rr-chat-toggle { position: fixed; right: 1.25rem; bottom: 1.25rem; z-index: 9; width: 60px; height: 60px; padding: 0;',
    '  display: grid; place-items: center; border: 2px solid var(--weiss); border-radius: 50%; background: var(--text); color: var(--weiss);',
    '  box-shadow: 0 10px 24px rgba(106, 75, 69, 0.3); cursor: pointer; transition: transform 0.2s ease; }',
    '.rr-chat-toggle:hover { transform: translateY(-2px); }',
    '.rr-chat-toggle svg { width: 28px; height: 28px; display: block; }',
    '.rr-chat-toggle .rr-zu, .rr-chat-toggle[aria-expanded="true"] .rr-auf { display: none; }',
    '.rr-chat-toggle[aria-expanded="true"] .rr-zu { display: block; }',
    '.rr-chat-panel { position: fixed; right: 1.25rem; bottom: calc(1.25rem + 72px); z-index: 11; display: flex; flex-direction: column;',
    '  width: min(380px, calc(100vw - 2rem)); height: min(580px, calc(100vh - 1.25rem - 72px - 1rem)); height: min(580px, calc(100dvh - 1.25rem - 72px - 1rem));',
    '  background: var(--weiss); border: 1px solid var(--linie); border-radius: 24px; box-shadow: 0 20px 60px rgba(106, 75, 69, 0.25); overflow: hidden; }',
    '.rr-chat-panel[hidden] { display: none; }',
    '.rr-chat-kopf { flex: none; padding: 0.9rem 1.15rem; background: var(--flieder); }',
    '.rr-chat-panel .rr-chat-kopf h2 { font-size: 1.15rem; margin: 0; }',
    '.rr-chat-kopf p { font-size: 0.875rem; line-height: 1.4; }',
    '.rr-chat-verlauf { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; position: relative; padding: 1rem; display: flex; flex-direction: column; gap: 0.6rem; }',
    '.rr-chat-verlauf > * { flex: none; }',
    '.rr-chat-bot, .rr-chat-ich { max-width: 88%; padding: 0.65rem 0.9rem; border-radius: 16px; font-size: 0.9375rem; line-height: 1.5; }',
    '.rr-chat-bot { align-self: flex-start; background: var(--flieder-hell); border-bottom-left-radius: 4px; }',
    '.rr-chat-ich { align-self: flex-end; background: var(--text); color: var(--weiss); border-bottom-right-radius: 4px; }',
    '.rr-chat-auswahl { display: flex; flex-direction: column; gap: 0.45rem; margin-top: 0.35rem; }',
    '.rr-chat-panel .rr-chat-knopf { display: flex; align-items: center; width: 100%; min-height: 44px; padding: 0.5rem 0.95rem; text-align: left; text-decoration: none;',
    '  font-size: 0.9375rem; line-height: 1.35; color: var(--text); background: var(--weiss); border: 1.5px solid var(--erde); border-radius: 14px; cursor: pointer; }',
    '.rr-chat-panel .rr-chat-knopf:hover { background: var(--erde-hell); }',
    '.rr-chat-panel .rr-chat-knopf.rr-haupt { background: var(--text); border-color: var(--text); color: var(--weiss); font-weight: 700; }',
    '.rr-chat-panel .rr-chat-knopf.rr-haupt:hover { text-decoration: underline; text-underline-offset: 3px; }',
    '.rr-chat-panel .rr-chat-knopf.rr-leise { border-color: transparent; background: transparent; text-decoration: underline; text-underline-offset: 3px; }',
    '.rr-chat-toggle:focus-visible, .rr-chat-panel :focus-visible { outline: 3px solid var(--flieder); outline-offset: 2px; }',
    '.rr-chat-ich:focus { outline: none; }',
    // Platz unter dem Footer, damit das Symbol Impressum und Datenschutz nicht verdeckt
    '@media (max-width: 1320px) { .site-footer { padding-bottom: 6rem; } }',
    '@media (max-width: 480px) { .rr-chat-toggle { right: 1rem; bottom: 1rem; } .rr-chat-panel { right: 1rem; bottom: calc(1rem + 70px); } }',
    '@media (prefers-reduced-motion: reduce) { .rr-chat-toggle { transition: none; } }',
    '@media print { #rr-chat { display: none; } }'
  ].join('\n');

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------- Aufbau ---------- */

  function el(tag, klasse, text) {
    var e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (text) e.textContent = text;
    return e;
  }

  var wurzel = el('div');
  wurzel.id = 'rr-chat';

  var symbol = el('button', 'rr-chat-toggle');
  symbol.type = 'button';
  symbol.setAttribute('aria-controls', 'rr-chat-panel');
  symbol.innerHTML =
    '<svg class="rr-auf" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 5h16v11H11l-4.5 4v-4H4z"/><path d="M8 9h8M8 12h5"/></svg>' +
    '<svg class="rr-zu" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  var panel = el('section', 'rr-chat-panel');
  panel.id = 'rr-chat-panel';
  panel.setAttribute('aria-labelledby', 'rr-chat-titel');
  var kopf = el('div', 'rr-chat-kopf');
  var titel = el('h2', '', 'RapidRob Chatbot');
  titel.id = 'rr-chat-titel';
  kopf.appendChild(titel);
  kopf.appendChild(el('p', '', 'Automatische Antworten'));
  var verlauf = el('div', 'rr-chat-verlauf');
  verlauf.setAttribute('role', 'log');
  verlauf.setAttribute('aria-label', 'Chatverlauf');
  verlauf.tabIndex = 0;
  panel.appendChild(kopf);
  panel.appendChild(verlauf);

  wurzel.appendChild(symbol);
  wurzel.appendChild(panel);
  document.body.appendChild(wurzel);

  /* ---------- Gespräch ---------- */

  var auswahl = null;   // aktuell sichtbare Antwort-Knöpfe

  function bot(text) { verlauf.appendChild(el('p', 'rr-chat-bot', text)); }

  // Gewählte Antwort als eigene Nachricht zeigen und an den oberen Rand scrollen,
  // damit die Antwort darunter von Anfang an lesbar ist
  function ich(text) {
    if (auswahl) { auswahl.remove(); auswahl = null; }
    var p = el('p', 'rr-chat-ich', text);
    p.tabIndex = -1;
    verlauf.appendChild(p);
    return p;
  }
  function zeige(p) {
    p.focus({ preventScroll: true });
    verlauf.scrollTop = p.offsetTop - 12;
  }

  // eintraege: [Text, Aktion (Funktion) oder Linkziel (Text), Zusatzklasse]
  function knoepfe(eintraege) {
    auswahl = el('div', 'rr-chat-auswahl');
    eintraege.forEach(function (e) {
      var istLink = typeof e[1] === 'string';
      var k = el(istLink ? 'a' : 'button', 'rr-chat-knopf' + (e[2] ? ' ' + e[2] : ''), e[0]);
      if (istLink) { k.href = e[1]; }
      else {
        k.type = 'button';
        k.addEventListener('click', function () {
          var p = ich(e[0]);
          e[1]();
          zeige(p);
        });
      }
      auswahl.appendChild(k);
    });
    verlauf.appendChild(auswahl);
  }

  function fragenListe() {
    knoepfe(FAQ.map(function (f) {
      return [f.frage, function () {
        bot(f.antwort);
        knoepfe([
          ['Weitere Frage stellen', weitereFrage],
          ['Passendes Angebot finden', beratungStarten, 'rr-haupt']
        ]);
      }];
    }).concat([
      ['Passendes Angebot finden', beratungStarten, 'rr-haupt'],
      ['Alle Fragen auf der FAQ-Seite', 'faq.html', 'rr-leise']
    ]));
  }

  function weitereFrage() {
    bot('Gern. Was möchten Sie wissen?');
    fragenListe();
  }

  function beratungStarten() { beratungsFrage(0, {}); }

  function beratungsFrage(nr, antworten) {
    if (nr === BERATUNG.length) {
      var e = empfehlung(antworten);
      e.texte.forEach(bot);
      knoepfe([
        [e.links[0][0], e.links[0][1], 'rr-haupt'],
        [e.links[1][0], e.links[1][1]],
        ['Weitere Frage stellen', weitereFrage],
        ['Angebotssuche neu starten', beratungStarten, 'rr-leise']
      ]);
      return;
    }
    var f = BERATUNG[nr];
    bot(f.frage);
    knoepfe(f.optionen.map(function (o) {
      return [o[0], function () {
        antworten[f.id] = o[1];
        beratungsFrage(nr + 1, antworten);
      }];
    }).concat([['Zurück zu den Fragen', weitereFrage, 'rr-leise']]));
  }

  BEGRUESSUNG.forEach(bot);
  fragenListe();

  /* ---------- Öffnen und Schließen ---------- */

  var header = document.querySelector('.site-header');
  function menueOffen() { return !!header && header.classList.contains('menu-open'); }

  function setOffen(offen) {
    panel.hidden = !offen;
    symbol.setAttribute('aria-expanded', offen ? 'true' : 'false');
    symbol.setAttribute('aria-label', offen ? 'Chat schließen' : 'Chat öffnen');
  }
  setOffen(false);

  symbol.addEventListener('click', function () {
    var offen = panel.hidden;
    // Chat und Klappmenü (RR-102) sind nie gleichzeitig offen
    if (offen && menueOffen()) {
      var menue = header.querySelector('.menu-toggle');
      if (menue) menue.click();
    }
    setOffen(offen);
    if (offen) verlauf.focus({ preventScroll: true });
  });
  document.addEventListener('click', function (e) {
    if (!panel.hidden && menueOffen() && e.target.closest && e.target.closest('.menu-toggle')) setOffen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) { setOffen(false); symbol.focus(); }
  });
})();
