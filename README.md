# GovTech-Marktradar · Gemanda AG (MVP)

Leistungsnachweis 2 · CAS AI in Product Management HS 26 · Gruppe 3 (Hunkeler, Suelzle, Vanz)

**Live:** https://vanzpas.github.io/gemanda/

> Kennzahlen für den Unterricht verändert – keine Aussagen über einzelne Gemeinden.
> Gemanda AG und alle Offerten sind frei erfunden.

## Was das Tool macht

| Ansicht | Zweck |
|---|---|
| Übersicht | Startseite pro Rolle mit einem Fazit-Satz. Geschäftsleitung: Erfolg (gewonnen gegen erwartet, Gewinnquote gegen bisher, mehr Aufträge als bisher) sowie Umsatz und Wachstum (Umsatz pro Jahr und über 5 Jahre, neue Kundinnen, Aufträge bei bestehenden Kundinnen). Vertriebsleitung: dazu Überfälliges, Stand pro Region, das Pilotjahr im Detail. Offert-Team: überfällig, bald fällig, nachfassen. |
| Offertliste | Welche 80 von 320 Opportunitäten offerieren wir? Ein Satz zur Auswahl, eine Liste nach Gewinnchance (70 Listen- + 10 Plätze für Neukunden) mit Offertwert, Begründung und Status; bei «Verloren» wird der Grund, bei «Gewonnen» der echte Auftragswert erfasst; Filter nach Region und Status. «Alle Opportunitäten» zeigt auch die Fälle unter dem Schnitt mit ihrem Weg. Account Manager können Fälle mit Grund hinzufügen oder herausnehmen (in den Details). Anzahl Offerten, Hochladen und Export eingeklappt unter «Einstellungen und Daten». |
| (Pilotjahr) | Seit V1.5 auf «Übersicht» (Jahressicht) und «Offertliste» (Demo-Zeitpunkte, Zurücksetzen, Import/Export) verteilt. Früher: Cockpit für Team und Geschäftsleitung: vier Quartale à 80 Offerten, Status jeder Offerte (geplant, in Bearbeitung, offeriert, gewonnen, verloren), Fortschritt pro Quartal, Gewinnquote, Liste gegen Account Manager. Stand als Datei exportieren und laden; «Demo-Pilotjahr laden» zeigt einen simulierten Stand per 30.09.2027. |
| Anspruchsgruppen | Die Rollenwahl «Übersicht für» steht nur in der Übersicht und passt nur sie an: Geschäftsleitung (knapp), Vertriebsleitung (mit Pilotjahr im Detail und Verlauf), Offert-Team (operativ). Offertliste, Gemeinden und «So rechnet der Radar» sind für alle gleich; Rechte regelt im Betrieb das Login (Stufe B). |
| Gemeinden | Alle 2'172 Gemeinden mit Typ, Kundenstatus, nächstem Produkt, Schulbau-Signal und Handlung. Filter nach Typ, Kundenstatus, Sprache und Kanton. |
| Rückblick & Pilot | Was die Liste auf 900 Prüf-Offerten gebracht hätte (≈ 34 statt 14 Aufträge, CHF 1,7–2,2 Mio. Mehrumsatz pro Jahr gegenüber Zufall), Kosten der Plätze für Neukunden, Ablauf des Pilotjahrs und Entscheidungsregel (Gewinnquote der Liste gegenüber der bisherigen Gewinnquote), Antrag an die Geschäftsleitung. Exportierte Listen mit Status lassen sich wieder hochladen. |
| So rechnet der Radar | Tabelle «Von der Analyse zum Tool», Modelle, Grenzen. |

## Aufbau

```
index.html, style.css, app.js   Webtool (statisch, läuft auf GitHub Pages) – Fachlogik
ansichten.js                    Übersicht, Offertliste, Detailansicht, Gemeinde-Profil, Einführung
inhalte.js                      alle Texte – hier eigene Formulierungen eintragen
daten/                          gespeicherte Modelle, Demo-Quartal, Gemeindeliste
analyse/trainieren.py           rechnet alles einmal nach den Vorgaben im Projektfile
analyse/rohdaten/               Datensätze von Moodle (nicht im Repo)
```

## Modelle neu rechnen

```bash
pip install pandas scikit-learn numpy
python analyse/trainieren.py
```

Das Skript druckt eine Prüftabelle mit den Kontrollwerten der Musterlösungen.
Hochgeladene Quartalsdateien bleiben im Browser und werden nirgends hingeschickt.
