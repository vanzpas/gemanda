// =====================================================================
// Alle Texte des Marktradars an einem Ort.
// Hier könnt ihr Namen, Handlungen und Sätze in euren eigenen Worten
// anpassen, ohne den Code anzufassen. Stand: Formulierungen aus den
// Musterlösungen 2–4 – ersetzt sie durch eure eigenen Deutungen.
// =====================================================================
window.INHALT = {
  // ---------------------------------------------------------------
  // Unsere eigenen Erkenntnisse aus Block 3 (Ergebnis_Block3.html)
  // ---------------------------------------------------------------
  gruppe: {
    toolSatz: "Anfragen von Gemeinden, von Typ C, die Bestandskunden sind, sollen priorisiert werden.",
    warumSatz: "Nicht alle Gemeindetypen gewinnen wir gleich oft. Das Offert-Team steckt am meisten Arbeit in Typ A, aber Typ C ist am erfolgversprechendsten.",
    verschiebung: "Die Arbeit verschiebt sich von Typ A nach Typ C.",
    // Unsere drei wichtigsten Merkmale: [Merkmal, Spalte, Wert, Vergleichsname, Vergleichswert]
    merkmale: [
      ["Bestandskunden", "bestandskunde", "ja", "Neukunden", "nein"],
      ["Anfragen von Gemeinden", "quelle", "Anfrage der Gemeinde", "Account Manager", "Account Manager"],
      ["Typ C", "gemeindetyp", "C", "Typ A", "A"],
    ],
    wennDann: [
      ["eine Bestandskundin selbst bei uns anfragt", "gewinnen wir etwa jede zweite Offerte"],
      ["es eine Neukundin ohne Anfrage der Gemeinde ist", "gewinnen wir nur etwa jede 23. Offerte"],
    ],
    // Offene Punkte aus Block 3 – und wo der Radar sie beantwortet
    offenePunkte: [
      ["Test mit Opportunitäten ausserhalb der Liste: Wie viele Offerten pro Quartal, und wie lange?",
       "10 Entdeckungsplätze pro Quartal (einstellbar) und ein Pilot über ein Jahr (4 Quartale, 320 Offerten). Im Rückblick kostet das im Schnitt 0,6 Aufträge und bringt 15 statt 6 Neukunden pro Quartal."],
      ["Beispiel für den Marktradar (Schritt 6, Regression)",
       "Der Radar zeigt pro Opportunität den Offertwert mit Bandbreite, z. B. Fiskal, 5'000 Einwohner, Neukunde, 1 Kontakt: rund CHF 183'000, wahrscheinlich zwischen 141'000 und 226'000. Als Gruppe noch nachrechnen und bestätigen."],
    ],
  },

  // Umsatz der Gemanda AG 2025 laut Case (CHF Mio.) – Grösse für die Einordnung in der Übersicht der Geschäftsleitung
  umsatzVorjahrMio: 64,

  datenhinweis:
    "Kennzahlen für den Unterricht verändert – keine Aussagen über einzelne Gemeinden. " +
    "Gemeindename, BFS-Nummer, Kanton und Sprachgebiet sind echt; Gemanda AG und alle Offerten sind frei erfunden.",

  typen: {
    A: {
      name: "Zentrums- und Agglomerationsgemeinden",
      kurz: "Zentrum/Agglo",
      farbe: "#2a78d6",
      produkte: ["Schalter", "Fiskal", "Campus"],
      handlung: "Schalter mit E-ID zeigen. Die Konkurrenz ist hier am stärksten – nur bei Anfrage oder Bestandskunde gross investieren.",
    },
    B: {
      name: "Landwirtschaftsdörfer",
      kurz: "Landwirtschaft",
      farbe: "#eb6834",
      produkte: ["Fiskal", "Schalter", "Campus"],
      handlung: "Fiskal als fertiges Paket anbieten – kleine Verwaltung, wenig Zeit für Ausschreibungen.",
    },
    C: {
      name: "Wachsende Familiengemeinden",
      kurz: "Familien",
      farbe: "#1baf7a",
      produkte: ["Campus", "Schalter", "Fiskal"],
      handlung: "Bei Schulhausprojekten früh mit Campus vorsprechen; Schalter für die wachsende Einwohnerzahl. Gut die Hälfte liegt in der Romandie.",
    },
    D: {
      name: "Berg- und Tourismusgemeinden",
      kurz: "Berg/Tourismus",
      farbe: "#4a3aa7",
      produkte: ["Fiskal", "Schalter", "Campus"],
      handlung: "Fiskal mit Kurtaxen und Zweitwohnungsabgaben – schwankende Bevölkerung braucht flexible Gebühren.",
    },
  },

  // Wege für Opportunitäten unter dem Schnitt («Kein Fall fällt durch»)
  wege: {
    standard: "Standardpaket anbieten",
    partner: "Mit Partner prüfen",
    nein: "Bewusst nicht offerieren",
    spaeter: "Wiedervorlage nächstes Quartal",
    stadt: "Ausgeschlossen – eigene Informatik",
  },

  // Tabelle «Von der Analyse zum Tool» – Entwurf, in euren Worten anpassen
  herleitung: [
    ["Vier Gemeindetypen (Block 2: PCA und k-means)",
     "Typ in jeder Zeile; Ansicht «Gemeinden» mit Produktempfehlung und Handlung pro Typ",
     "Produkt nach Grösse oder Bauchgefühl empfehlen – an allen Gemeinden dasselbe verkaufen"],
    ["Typ C: 28 % aller Gemeinden, aber nur 11 % der Offerten – und 32 % gewonnen; gut die Hälfte in der Romandie",
     "Ansicht «Gemeinden»: Filter Typ C und «Noch nie offeriert», Hinweis Romandie",
     "Weiter vor allem in Zentrums- und Agglomerationsgemeinden offerieren, wo wir seltener gewinnen"],
    ["Gewinnchance pro Fall (Schritt 5): mit der Liste rund 34 statt rund 14 Aufträge aus 80 Offerten, je nach Aufteilung 34 bis 37",
     "Offertliste, sortiert nach Gewinnchance, Schnitt bei 80 Offerten",
     "Nach Eingang offerieren, bis das Team voll ist – oder nach Offertwert, obwohl grosse Aufträge seltener gewonnen werden"],
    ["Unsere drei wichtigsten Merkmale: Bestandskunden 33 % (Neukunden 7 %), Anfragen von Gemeinden 33 % (Account Manager 14 %), Typ C 33 % (Typ A 14 %). Bestandskundin fragt selbst an: etwa jede zweite gewonnen; Neukundin ohne Anfrage: etwa jede 23.",
     "Eine Zeile Begründung pro Fall in unseren Wenn-dann-Worten («etwa jede zweite gewonnen»); Abschnitt «Woran man gute Chancen erkennt»",
     "Eine Liste ohne Erklärung, der die Account Manager nicht folgen"],
    ["240 von 320 Opportunitäten pro Quartal bekommen keine Offerte; kleine Gemeinden haben weder Zeit noch Geld für Ausschreibungen",
     "«Kein Fall fällt durch»: Weg für jeden Fall unter dem Schnitt (Standardpaket, Partner, bewusst nicht, Wiedervorlage)",
     "Still absagen – ein Rufrisiko für eine Firma, die «näher an jeder Gemeinde» sein will"],
    ["Offertwert-Schätzung (Schritt 6): 8 von 10 Fehlern zwischen −42 und +43 (CHF 1'000); Typ C im Mittel 37 zu tief",
     "Offertwert als Bandbreite, erwarteter Auftragswert als Spalte, Hinweis «eher höher» bei Typ C",
     "Eine einzelne Zahl, die genauer wirkt, als sie ist – oder nach Wert sortieren, obwohl grosse Aufträge seltener gewonnen werden"],
    ["Das Modell kennt nur Fälle, bei denen bisher etwas unternommen wurde (Projektfile Schritt 5). Im Rückblick kosten 10 Entdeckungsplätze im Schnitt 0,6 Aufträge und bringen 15 statt 6 Neukunden pro Quartal",
     "10 von 80 Plätzen für Entdeckung: Neukunden mit der besten Chance unter dem Schnitt (einstellbar)",
     "Eine Liste, die sich selbst bestätigt und nie Neues lernt"],
    ["Gewinnchancen der Fälle direkt unter dem Schnitt",
     "Hinweis «10 Offerten mehr brächten …» beim Festlegen der Anzahl Offerten – Grundlage für die Kapazitätsfrage",
     "Die 80 als unverrückbar behandeln, statt die Grenze als Entscheid zu zeigen"],
    ["Strategie 2030 «Gesamtpartner»; aus dem CRM: welche Gemeinde welches Produkt schon hat; aus den Typen: was zu ihr passt",
     "«Nächstes Produkt» pro Gemeinde und Filter «Kundinnen: nächstes Produkt»",
     "Jedes Produkt einzeln verkaufen und die Bestandskunden nicht als Gesamtpartner behandeln"],
    ["Der Gewinn 34 statt 14 gilt gegenüber Zufall – nicht gegenüber der Erfahrung der Account Manager. Wert in Franken: CHF 1,7–2,2 Mio. Mehrumsatz pro Jahr, ebenfalls gegenüber Zufall",
     "Pilotjahr: Status jeder Offerte, Fortschritt pro Quartal, Gewinnquote der Liste gegenüber der bisherigen Gewinnquote (Auswahl nach Erfahrung)",
     "Einen Nutzen versprechen, der gegenüber heute vermutlich kleiner ist – und ihn im Pilot nicht messen können"],
    ["Vergangenheit ist nicht Zukunft: ab 2027 kommen wegen E-ID andere Opportunitäten",
     "Warnung, wenn der Mix eines Quartals stark von den Trainingsdaten abweicht",
     "Das Modell blind weiterverwenden, obwohl sich der Markt verschoben hat"],
  ],

  grenzen: [
    "Eine Gewinnchance von 70 % heisst: Unter vielen solchen Fällen wird etwa bei sieben von zehn ein Auftrag daraus – keine Vorhersage für den einzelnen Fall.",
    "Das Modell zeigt Zusammenhänge, keine Ursachen: Mehr Kontakte gehen mit mehr Aufträgen einher, aber mehr Anrufe bringen nicht nachweislich mehr Aufträge.",
    "Im Tessin gibt es nur 75 bisherige Offerten – dort deuten wir die Zahlen nicht und zeigen nur einen Hinweis.",
    "Die Offertwert-Schätzung kennt den Gemeindetyp nicht; bei Typ C liegt sie im Mittel CHF 37'000 zu tief.",
    "Bestandskunden gewinnen auch ohne Liste oft. Diesen Vorsprung schreiben wir nicht dem Modell gut – darum messen wir im Pilot gegen die bisherige Gewinnquote, nicht gegen Zufall.",
    "Das Schulbau-Signal (viele Neubauten, viele Kinder und Jugendliche) ist ein Hinweis auf Bedarf, kein Wissen über geplante Schulhäuser.",
    "Der Radar vergibt eine Priorität für unsere interne Planung. Gemeinden sehen nie eine Zahl.",
  ],

  // ---------------------------------------------------------------
  // Rollen und Zuständigkeiten (Stufe A: im Browser simuliert, ohne Login)
  // ---------------------------------------------------------------
  rollen: {
    am: "Account Manager",
    ot: "Offert-Team",
    vl: "Vertriebsleitung",
    gl: "Geschäftsleitung",
  },
  // 10 Regionen, je ein Account Manager. Zuständig nach Kanton.
  // Keine Personennamen – Regionen statt Personen.
  regionen: [
    ["Zürich", ["ZH"]],
    ["Ostschweiz", ["SG", "AR", "AI", "GL"]],
    ["Thurgau und Schaffhausen", ["TG", "SH"]],
    ["Graubünden und Tessin", ["GR", "TI"]],
    ["Zentralschweiz", ["LU", "ZG", "SZ", "UR", "OW", "NW"]],
    ["Aargau", ["AG"]],
    ["Bern", ["BE"]],
    ["Solothurn und Basel", ["SO", "BS", "BL"]],
    ["Romandie West", ["GE", "VD"]],
    ["Romandie Nord", ["NE", "JU", "FR", "VS"]],
  ],
  // Vorab mit der Geschäftsleitung vereinbarte Entscheidungsregel
  entscheidRegel: {
    vorsprung: 0.05,
    text: "Der Pilot gilt als erfolgreich, wenn die Offerten der Liste nach vier Quartalen mindestens 5 Prozentpunkte öfter gewonnen werden als bisher (2017–2025 rund 17 %, ausgewählt nach Erfahrung).",
  },

  // Kurze Einführung pro Rolle (erscheint beim ersten Besuch, jederzeit über «So funktioniert's»)
  hilfe: {
    ot: ["Offert-Team", [
      "<b>Übersicht</b> zeigt, was überfällig ist, was in den nächsten 7 Tagen fällig wird und wo ihr bei der Gemeinde nachfassen solltet.",
      "<b>Offertliste:</b> Status direkt in der Liste nachführen. Mit «Region» und «Status» findet ihr eure Fälle schnell.",
      "<b>Details</b> zu jeder Offerte: Begründung, Offertwert, Frist, Notizen und Verlauf.",
    ]],
    vl: ["Vertriebsleitung", [
      "<b>Übersicht</b> zeigt, wo ihr eingreifen solltet: Stand pro Region und Verzug.",
      "<b>Offertliste:</b> vor Beginn des Quartals die Anzahl Offerten und Plätze für Neukunden festlegen (unter «Einstellungen und Daten») und die Liste mit den Account Managern besprechen.",
      "<b>Übersicht:</b> dazu das Pilotjahr im Detail – Fortschritt pro Quartal, Gewinnquote und Verlauf.",
    ]],
    gl: ["Geschäftsleitung", [
      "<b>Übersicht:</b> ein Satz mit Ampel und sechs Zahlen – liegt der Pilot im Plan, was bringt er an Umsatz, und wie viele neue Kundinnen gewinnen wir?",
      "<b>Offertliste und Gemeinden</b> sehen für alle gleich aus – nur die Übersicht ist auf euch zugeschnitten.",
      "<b>So rechnet der Radar:</b> woher die Zahlen kommen und wo ihre Grenzen liegen.",
    ]],
  },

  // So läuft das Pilotjahr (Cockpit)
  pilotSchritte: [
    "<b>Ein Jahr, vier Quartale:</b> Q1 bis Q4 2027, je 80 Offerten – rund 320 Offerten. Das reicht, damit Zufallsschwankungen (etwa ±5 Aufträge pro Quartal) das Ergebnis nicht verdecken, und auch spät entscheidende Gemeinden fliessen ein.",
    "<b>Zu Beginn jedes Quartals</b> legt die Vertriebsleitung die Anzahl Offerten fest (80, davon 10 Plätze für Neukunden). Die Account Manager können Fälle mit Begründung hinzufügen oder herausnehmen; jede Änderung steht im Verlauf.",
    "Jede Offerte hat einen Status: <b>Geplant → In Bearbeitung → Offeriert → Gewonnen oder Verloren</b>. Das Offert-Team pflegt ihn laufend; die Übersicht zeigt den Stand für Team und Geschäftsleitung.",
    "<b>Gemessen wird</b>, wie oft die Offerten der Liste gewonnen werden – gegenüber der bisherigen Gewinnquote (rund 17 %, ausgewählt nach Erfahrung) und gegenüber dem, was das Modell erwartet.",
    "Nach zwei Quartalen Zwischenbilanz, nach vier Quartalen Entscheid über den Betrieb – an der vorab vereinbarten Zahl.",
  ],

  // Was wir von der Geschäftsleitung brauchen (Antrag)
  antrag: [
    "Freigabe für einen Pilot über ein Jahr: Q1 bis Q4 2027, je 80 Offerten pro Quartal – Start mitten in der E-ID-Welle.",
    "Zugang zu den CRM-Daten der Opportunitäten und Ergebnissen, ohne Personendaten.",
    "Zeit der Account Manager und des Offert-Teams: Liste zu Beginn des Quartals besprechen und den Status jeder Offerte laufend nachführen.",
    "Vorab vereinbart: Entscheidungszahl nach dem Pilotjahr – Gewinnquote der Liste gegenüber der bisherigen Gewinnquote; nach zwei Quartalen eine Zwischenbilanz.",
  ],
};
