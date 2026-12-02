/* GovTech-Marktradar · Ansichten für die tägliche Arbeit:
   Übersicht pro Rolle, Offertliste, Detailansicht, Gemeinde-Profil.
   Nutzt die Fachlogik aus app.js unverändert. */
"use strict";

// ------------------------------------------------------------ Fristen
// «Heute»: im Demo-Pilotjahr der Demo-Stand, sonst das echte Datum
function heute() {
  const s = lies("radar:stand");
  const m = s && /(\d{2})\.(\d{2})\.(\d{4})/.exec(s);
  const d = m ? new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])) : new Date();
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}
function fristInfo(r, z) {
  const f = z?.frist?.[r.id];
  if (!f) return {};
  const st = normStatus(z.erg[r.id]), offen = st === "" || st === "bearbeitung";
  const tage = Math.round((Date.parse(f + "T00:00:00Z") - heute()) / 86400000);
  return { f, tage, offen, ueber: offen && tage < 0, bald: offen && tage >= 0 && tage <= 14 };
}
const kurzDatum = (iso) => { const [j, m, t] = iso.split("-"); return `${+t}.${+m}.${j.slice(2)}`; };
function fristMarke(r, z) {
  const i = fristInfo(r, z);
  if (!i.f || !i.offen) return "";
  if (i.ueber) return `<span class="frist rot">überfällig seit ${-i.tage} ${-i.tage === 1 ? "Tag" : "Tagen"}</span>`;
  if (i.bald) return `<span class="frist gelb">fällig ${i.tage === 0 ? "heute" : `in ${i.tage} ${i.tage === 1 ? "Tag" : "Tagen"}`}</span>`;
  return `<span class="frist">Frist ${kurzDatum(i.f)}</span>`;
}

// ------------------------------------------------------------ Nächster Schritt («Weiter →»)
const NAECHSTER = { "": ["bearbeitung", "In Bearbeitung →"], bearbeitung: ["offeriert", "Offeriert →"] };
function weiterKnoepfe(r, z, q) {
  if (!darf("status", r, z)) return "";
  const st = normStatus(z.erg[r.id]), d = `data-wid="${esc(r.id)}" data-wq="${esc(q)}"`;
  if (NAECHSTER[st]) return `<button class="mini weiter" type="button" ${d} data-zu="${NAECHSTER[st][0]}">${NAECHSTER[st][1]}</button>`;
  if (st === "offeriert") return `<button class="mini weiter gruen" type="button" ${d} data-zu="gewonnen">Gewonnen</button><button class="mini weiter rot" type="button" ${d} data-zu="verloren">Verloren</button>`;
  return "";
}
function zeileVon(q, id) {
  const z = q === quartal.name ? zustand : zustandVon(q);
  const rows = q === quartal.name ? quartal.rows : (lies("radar:rows:" + q) || []).map(rechne);
  const { sortiert } = auswahlFuer(rows, z);
  return { z, r: sortiert.find((x) => x.id === id), n: sortiert.length };
}
function aktualisiereAlles() {
  if (quartal.rows.length) zeigeListe();
  zeigeCockpit(); zeigeStart();
  if ($("#detail").open && detailKontext) oeffneDetail(detailKontext.q, detailKontext.id, true);
}

// ------------------------------------------------------------ Kompakte Liste
function zeigeKompakt(oben, unten, ansicht, kap) {
  const zeile = (r) => {
    const drin = DRIN.has(r.status), name = esc(r.gemeindename);
    const platz = PLATZ[r.status] && r.status !== "liste" ? ` <span class="marke ${PLATZ[r.status][0]}">${PLATZ[r.status][1]}</span>` : "";
    const status = drin ? `${darf("status", r) ? statusWahl(r.id, name) : statusText(normStatus(zustand.erg[r.id]))}${fristMarke(r, zustand)}`
      : `<span class="weg">${esc(weg(r))}</span>`;
    return `<tr class="${drin ? "" : "unter"}">
      <td class="n nur-gross">${r.rang}</td>
      <td class="voll"><span class="nur-klein klein">Priorität ${r.rang} · </span><button class="link gem-name" type="button" data-detail="${esc(r.id)}">${name}</button> <span class="klein">${esc(r.kanton || "")}</span>${platz}
        <span class="meta">${chip(r.gemeindetyp)} ${esc(r.produktlinie)} · ${r.bestandskunde === "ja" ? "Bestandskunde" : "Neukunde"} · ${esc(zustaendig(r))}</span></td>
      <td data-label="Chance">${chanceBalken(r.chance)}</td>
      <td data-label="Offertwert">${rundCHF(r.wert).replace("rund ", "")}<span class="meta">Wert × Chance: ${rundCHF(r.erwartet).replace("rund ", "")}</span></td>
      <td class="begr voll" data-label="Warum?">${esc(grund(r))}${hinweise(r).length ? `<span class="warnzeile">⚠ ${hinweise(r).length === 1 ? esc(hinweise(r)[0]) : hinweise(r).length + " Hinweise – siehe Details"}</span>` : ""}</td>
      <td class="voll" data-label="Status">${status}</td>
      <td class="nur-gross"><button class="mini" type="button" data-detail="${esc(r.id)}" aria-label="Details ${name}">Details</button></td>
    </tr>`;
  };
  const sp = 7;
  const schnitt = `<tr class="schnitt"><td colspan="${sp}"><div>Schnitt bei ${kap} Offerten – darunter bekommt jeder Fall einen Weg, keiner fällt durch</div></td></tr>`;
  const leer = !oben.length && !unten.length
    ? `<tr class="leer"><td colspan="${sp}">Keine Opportunität passt zu diesen Filtern. <button class="mini" type="button" id="filter-zurueck">Filter zurücksetzen</button></td></tr>` : "";
  $("#liste").classList.add("kompakt");
  $("#liste").innerHTML = `<thead><tr><th scope="col">Prio.</th><th scope="col">Gemeinde</th><th scope="col">Chance</th><th scope="col">Offertwert<span class="th-sub">5 Jahre, geschätzt</span></th><th scope="col">Warum?</th><th scope="col">Status</th><th scope="col"><span class="sr-only">Details</span></th></tr></thead><tbody>`
    + oben.map(zeile).join("") + (ansicht === "alle" && oben.length && unten.length ? schnitt : "") + unten.map(zeile).join("") + leer + "</tbody>";
}

// ------------------------------------------------------------ Detailansicht einer Offerte
let detailKontext = null;
function oeffneDetail(q, id, nurNeu = false) {
  const { z, r, n } = zeileVon(q, id);
  if (!r) return;
  detailKontext = { q, id };
  const drin = DRIN.has(r.status), st = normStatus(z.erg[r.id]), fi = fristInfo(r, z), aktuell = q === quartal.name;
  const T = I.typen[r.gemeindetyp], bfs = r.bfs_nr || GEM.find((g) => g.name === r.gemeindename)?.bfs;
  const notizen = z.notiz?.[r.id] || [], verlauf = (z.log || []).filter((l) => l.id === r.id).slice().reverse();
  const kannNotiz = true;
  const ab = abschlussVon(z, r.id), darfAendern = darf("status", r, z);
  // Abschluss: bei «Verloren» der Grund, bei «Gewonnen» der echte Auftragswert – jederzeit änderbar
  const abschluss = st === "verloren" ? `<div class="stand-zeile"><label class="klein" for="d-grund">Grund</label>
      ${darfAendern ? `<select class="feld" id="d-grund"><option value="">– noch nicht erfasst –</option>${I.verlustgruende.map(([k, n]) => `<option value="${k}" ${ab.grund === k ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>` : `<span>${esc(VERLUST[ab.grund] || "–")}</span>`}</div>`
    : st === "gewonnen" ? `<div class="stand-zeile"><label class="klein" for="d-wert">Auftragswert (CHF, 5 Jahre)</label>
      ${darfAendern ? `<input class="feld" id="d-wert" inputmode="numeric" autocomplete="off" placeholder="noch nicht erfasst" value="${ab.wert != null ? zahl(Math.round(ab.wert * 1000)) : ""}">` : `<span>${ab.wert != null ? chf(ab.wert) : "–"}</span>`}
      <span class="klein">Schätzung: ${rundCHF(r.wert)}</span></div>` : "";
  $("#detail-inhalt").innerHTML = `
    <div class="blatt-kopf"><div><p class="klein">${esc(q)} · Priorität ${r.rang} von ${n}</p><h2 id="detail-titel">${esc(r.gemeindename)} <span class="klein">${esc(r.kanton || "")}</span></h2>
      <p class="meta">${chip(r.gemeindetyp, true)} · ${zahl(r.einwohner)} Einwohner · ${r.bestandskunde === "ja" ? "Bestandskunde" : "Neukunde"} · zuständig: ${esc(zustaendig(r))}</p></div>
      <button class="schliessen" type="button" data-schliessen aria-label="Schliessen">×</button></div>
    <div class="blatt-chance">${chanceBalken(r.chance)}<p class="klein">Unter vielen Fällen wie diesem wird etwa bei ${r.chance < 0.05 ? "weniger als 1" : Math.round(r.chance * 10)} von 10 ein Auftrag daraus.</p></div>
    <h3>Warum?</h3><p>${esc(grund(r))}</p>${hinweise(r).map((h) => `<p class="warnzeile">⚠ ${esc(h)}</p>`).join("")}
    <h3>Eckdaten</h3>
    <dl class="fakten">
      <dt>Produkt</dt><dd>${esc(r.produktlinie)}</dd><dt>Quelle</dt><dd>${esc(r.quelle)}</dd><dt>Verfahren</dt><dd>${esc(r.verfahren)}</dd>
      <dt>Kontakte (12 Monate)</dt><dd>${r.kontakte_12m}</dd>
      <dt>Offertwert</dt><dd>${rundCHF(r.wert)} <span class="klein">– ${r.unten < 10 ? `wahrscheinlich höchstens CHF ${zahl(Math.round(r.oben) * 1000)}` : `wahrscheinlich zwischen CHF ${zahl(Math.round(r.unten) * 1000)} und ${zahl(Math.round(r.oben) * 1000)}`} (5 Jahre)</span></dd>
      <dt>Wert × Chance</dt><dd>${rundCHF(r.erwartet)}</dd>
      <dt>Platz</dt><dd>${PLATZ[r.status] ? `<span class="marke ${PLATZ[r.status][0]}">${PLATZ[r.status][1]}</span>` : `unter dem Schnitt – Weg: ${esc(weg(r))}`}</dd>
    </dl>
    ${drin ? `<h3>Stand</h3>
      <div class="stand-zeile">${darf("status", r, z) ? `<select class="feld status-wahl" id="d-status" data-st="${st || "geplant"}" aria-label="Status">${STATUS.map(([k, t]) => `<option value="${k}" ${st === k ? "selected" : ""}>${t}</option>`).join("")}</select>` : statusText(st)}
        ${weiterKnoepfe(r, z, q)}</div>
      <div class="stand-zeile"><label class="klein" for="d-frist">Eingabefrist</label>
        ${darf("status", r, z) ? `<input type="date" class="feld" id="d-frist" value="${fi.f || ""}">` : `<span>${fi.f ? kurzDatum(fi.f) : "–"}</span>`} ${fristMarke(r, z)}</div>
      ${abschluss}` : ""}
    <h3>Notizen</h3>
    ${notizen.length ? `<ul class="verlauf">${notizen.slice().reverse().map((x) => `<li><span class="klein">${new Date(x.t).toLocaleDateString("de-CH")} · ${esc(x.wer)}</span><br>${esc(x.text)}</li>`).join("")}</ul>` : '<p class="klein">Noch keine Notizen.</p>'}
    ${kannNotiz ? `<label class="sr-only" for="d-notiz">Neue Notiz</label><textarea id="d-notiz" class="feld" rows="2" maxlength="300" placeholder="Notiz für das Team, z. B. «Gemeinderat entscheidet im März». Keine Personendaten."></textarea>
      <p><button class="knopf klein-k" type="button" id="d-notiz-ok">Notiz speichern</button></p>` : ""}
    <h3>Verlauf dieser Offerte</h3>
    ${verlauf.length ? `<ul class="verlauf">${verlauf.map((l) => `<li><span class="klein">${new Date(l.t).toLocaleString("de-CH", { dateStyle: "short", timeStyle: "short" })} · ${esc(l.wer)}</span><br><b>${esc(l.was)}</b> ${esc(l.text)}</li>`).join("")}</ul>` : '<p class="klein">Noch keine Änderungen.</p>'}
    ${bfs ? `<p><button class="knopf sek" type="button" data-profil="${bfs}">Gemeinde-Profil öffnen</button></p>` : ""}`;
  const d = $("#detail");
  if (!d.open) { d.showModal(); if (!nurNeu) d.querySelector("[data-schliessen]").focus(); }
}
$("#detail").addEventListener("change", async (e) => {
  if (!detailKontext) return;
  const { q, id } = detailKontext, { z, r } = zeileVon(q, id);
  if (e.target.id === "d-status") { await aendereStatus(q, id, e.target.value, r); aktualisiereAlles(); $("#d-status")?.focus(); }
  if (e.target.id === "d-grund" && darf("status", r, z)) { speichereAbschluss(q, z, r, { grund: e.target.value }); aktualisiereAlles(); $("#d-grund")?.focus(); }
  if (e.target.id === "d-wert" && darf("status", r, z)) {
    const w = leseFranken(e.target.value);
    if (e.target.value.trim() && w == null) { e.target.setCustomValidity("Bitte einen Betrag in Franken eingeben, z. B. 120000."); e.target.reportValidity(); return; }
    e.target.setCustomValidity("");
    speichereAbschluss(q, z, r, { wert: w }); aktualisiereAlles(); $("#d-wert")?.focus();
  }
  if (e.target.id === "d-frist" && darf("status", r, z)) {
    if (e.target.value) z.frist[id] = e.target.value; else delete z.frist[id];
    protokolliere(z, "Frist", `${r.gemeindename}: ${e.target.value ? kurzDatum(e.target.value) : "entfernt"}`, id);
    schreib("radar:" + q, z); aktualisiereAlles(); $("#d-frist")?.focus();
  }
});
$("#detail").addEventListener("click", (e) => {
  if (e.target.closest("[data-schliessen]")) { schliesseBlatt($("#detail")); return; }
  if (e.target.id === "d-notiz-ok" && detailKontext) {
    const text = $("#d-notiz").value.trim(); if (!text) return;
    const { q, id } = detailKontext, { z, r } = zeileVon(q, id);
    z.notiz = z.notiz || {}; (z.notiz[id] = z.notiz[id] || []).push({ t: new Date().toISOString(), wer: rolleText(), text });
    protokolliere(z, "Notiz", `${r.gemeindename}: ${text}`, id);
    schreib("radar:" + q, z); oeffneDetail(q, id, true);
  }
});
$("#detail").addEventListener("close", () => { detailKontext = null; });

// ------------------------------------------------------------ Gemeinde-Profil
function oeffneProfil(bfs) {
  const g = GEM_BFS.get(+bfs); if (!g) return;
  const T = I.typen[g.typ];
  const zust = REGION_VON[g.kanton] || "–";
  const pilot = register().flatMap((q) => {
    const z = q.name === quartal.name ? zustand : zustandVon(q.name);
    const rows = (lies("radar:rows:" + q.name) || []).filter((r) => +r.bfs_nr === g.bfs);
    if (!rows.length) return [];
    const { sortiert } = auswahlFuer((lies("radar:rows:" + q.name) || []).map(rechne), z);
    return sortiert.filter((r) => +r.bfs_nr === g.bfs).map((r) => ({ q: q.name, r, z }));
  });
  const st = { kunde: "Kundin", offerte: "Offerte, aber noch kein Auftrag", nie: "noch nie offeriert" }[gStatus(g)];
  $("#profil-inhalt").innerHTML = `
    <div class="blatt-kopf"><div><p class="klein">Gemeinde-Profil</p><h2 id="profil-titel">${esc(g.name)} <span class="klein">${esc(g.kanton)}</span></h2>
      <p class="meta">${esc(g.sprache)}${g.einwohner ? ` · ${zahl(g.einwohner)} Einwohner` : ""} · zuständig: ${esc(zust)}</p></div>
      <button class="schliessen" type="button" data-schliessen aria-label="Schliessen">×</button></div>
    <div class="karte typkarte" style="border-top-color:${T.farbe}"><b class="t">Typ ${g.typ} · ${esc(T.name)}</b>${esc(T.handlung)}</div>
    <dl class="fakten">
      <dt>Kundenstatus</dt><dd>${st}</dd>
      <dt>Hat bereits</dt><dd>${g.produkte.map(esc).join(", ") || "noch kein Gemanda-Produkt"}</dd>
      <dt>Nächstes Produkt</dt><dd><b>${esc(naechstes(g))}</b></dd>
      <dt>Schulbau-Signal</dt><dd>${g.signal ? `ja – ${zahl(g.neubau, 1)} neue Wohnungen pro 1'000 Einwohner, ${zahl(g.jung, 1)} % Kinder und Jugendliche` : "nein"}</dd>
      <dt>Bisherige Offerten</dt><dd>${g.offerten} (2017–2025)</dd>
    </dl>
    <h3>Im Pilotjahr</h3>
    ${pilot.length ? `<ul class="verlauf">${pilot.map(({ q, r, z }) => `<li><b>${esc(q)}</b> · ${esc(r.produktlinie)} · ${chanceText(r.chance)}<br>
      ${DRIN.has(r.status) ? `${statusText(normStatus(z.erg[r.id]))} ${fristMarke(r, z)}` : `<span class="klein">nicht auf der Liste – ${esc(weg(r))}</span>`}
      <button class="mini" type="button" data-cdetail="${esc(r.id)}" data-dq="${esc(q)}">Details</button></li>`).join("")}</ul>` : '<p class="klein">Keine Opportunität in den erfassten Quartalen.</p>'}
    <p class="klein">${esc(I.datenhinweis)}</p>`;
  if ($("#detail").open) $("#detail").close();
  const d = $("#profil"); if (!d.open) d.showModal();
  d.querySelector("[data-schliessen]").focus();
}
$("#profil").addEventListener("click", (e) => {
  if (e.target.closest("[data-schliessen]")) schliesseBlatt($("#profil"));
  const d = e.target.closest("[data-cdetail]"); if (d) { $("#profil").close(); oeffneDetail(d.dataset.dq, d.dataset.cdetail); }
});

// ------------------------------------------------------------ Übersicht pro Rolle
function jahrKennzahlen(Q) {
  const alle = Q.flatMap((q) => q.drin), z = zaehle(alle);
  const entsch = alle.filter((r) => r.st === "gewonnen" || r.st === "verloren");
  const erw = entsch.reduce((s, r) => s + r.chance, 0);
  const verh = erw ? z.gewonnen / erw : null;
  const gewonnen = alle.filter((r) => r.st === "gewonnen"), neu = gewonnen.filter((r) => r.bestandskunde === "nein");
  return { alle, z, entsch, erw, R: regelStand(entsch), ueber: alle.filter((r) => fristInfo(r, r.z).ueber),
    wertGew: gewonnen.reduce((s, r) => s + wertVon(r, r.z), 0), neuGew: neu.length,
    wertEcht: gewonnen.filter((r) => abschlussVon(r.z, r.id).wert != null).length,
    offenAbschluss: alle.filter((r) => (r.st === "gewonnen" && abschlussVon(r.z, r.id).wert == null) || (r.st === "verloren" && !abschlussVon(r.z, r.id).grund)).length,
    neuGemeinden: new Set(neu.map((r) => r.gemeindename + "|" + r.kanton)).size, neuPlaetze: neu.filter((r) => r.status === "entd").length,
    bestandGew: gewonnen.length - neu.length,
    bisherAuftraege: entsch.length * M.kennzahlen.ja_anteil,   // so viele Aufträge mit der bisherigen Gewinnquote
    ampel: verh === null ? null : verh >= 0.9 ? ["#1a8a5f", "im Plan"] : verh >= 0.75 ? ["#c9962b", "knapp unter Plan"] : ["#b3261e", "unter Plan"] };
}
// Aufgaben des Offert-Teams: überfällig, bald fällig, nachfassen
const TAG_MS = 86400000;
function seitOfferiert(r) {   // Tage seit «→ Offeriert» laut Verlauf
  const l = (r.z.log || []).filter((x) => x.id === r.id && x.was === "Status" && x.text.includes("→ Offeriert")).pop();
  return l ? Math.floor((heute() - Date.parse(l.t)) / TAG_MS) : null;
}
function otAufgaben(k) {
  const bald = k.alle.filter((r) => { const f = fristInfo(r, r.z); return f.offen && f.tage >= 0 && f.tage <= 7; });
  const nachfassen = k.alle.filter((r) => r.st === "offeriert" && (seitOfferiert(r) ?? 0) > 30).sort((a, b) => seitOfferiert(b) - seitOfferiert(a));
  return { bald, nachfassen };
}
// Pilotkalender: Zwischenbilanz nach dem zweiten, Entscheid nach dem vierten Quartal
const quartalEnde = (n) => { const m = /Q([1-4])\D*(\d{4})/i.exec(n); return m ? Date.UTC(+m[2], +m[1] * 3, 1) : Infinity; };
function bilanzFaellig(Q) {
  if (Q.length >= 4 && heute() >= quartalEnde(Q[3].name)) return ["Entscheid über den Betrieb", "Das Pilotjahr ist vorbei – an der vereinbarten Entscheidungsregel entscheiden."];
  if (Q.length >= 2 && heute() >= quartalEnde(Q[1].name)) return ["Zwischenbilanz nach zwei Quartalen", "Stand besprechen: Pilot wie geplant weiterführen?"];
  return null;
}
function fazitSatz(k, Q = [], t = rolle.typ) {
  if (!k.alle.length) return "Noch keine Offerte geplant. Sobald ein Quartal erfasst ist, erscheint hier der Stand.";
  if (t === "ot") {
    const a = otAufgaben(k);
    if (!k.ueber.length && !a.bald.length && !a.nachfassen.length) return "Alles im Takt: nichts überfällig, nichts in den nächsten 7 Tagen fällig.";
    return `${k.ueber.length} Offerten überfällig, ${a.bald.length} in den nächsten 7 Tagen fällig, ${a.nachfassen.length} warten seit über 30 Tagen auf einen Entscheid der Gemeinde.`;
  }
  if (!k.entsch.length) return `Noch keine Offerte entschieden. ${k.alle.length} Offerten sind geplant, ${k.z.bearbeitung + k.z.offeriert} davon in Arbeit.`;
  return `${k.z.gewonnen} Aufträge gewonnen – erwartet waren rund ${zahl(k.erw)}. Der Pilot liegt ${k.ampel[1]}.`
    + ` Die Liste gewinnt ${pct(k.R.q)} ihrer entschiedenen Offerten – bisher waren es ${pct(k.R.bisher)}.`
    + (t === "vl" && k.ueber.length ? ` ${k.ueber.length} Offerten sind überfällig.` : "");
}
const aufgabe = (r, q, z, extra = "") => `<li class="aufgabe">
  <div><button class="link gem-name" type="button" data-cdetail="${esc(r.id)}" data-dq="${esc(q)}">${esc(r.gemeindename)}</button>
    <span class="meta">${esc(q)} · ${esc(r.produktlinie)} · ${chanceText(r.chance)} · ${esc(zustaendig(r))}</span></div>
  <div class="aufgabe-rechts">${statusText(normStatus(z.erg[r.id]))}${fristMarke(r, z)}${extra}${weiterKnoepfe(r, z, q)}</div></li>`;
const mio = (k) => `CHF ${zahl(k / 1000, 1)} Mio.`;   // k in CHF 1'000

// Stand pro Region – wo muss die Vertriebsleitung eingreifen?
function regionTabelle(k) {
  const zeilen = I.regionen.map(([n]) => {
    const rs = k.alle.filter((r) => zustaendig(r) === n);
    const g = rs.filter((r) => r.st === "gewonnen").length, v = rs.filter((r) => r.st === "verloren").length;
    return { n, arbeit: rs.filter((r) => r.st === "bearbeitung" || r.st === "offeriert").length, ueber: rs.filter((r) => fristInfo(r, r.z).ueber).length, g, v };
  }).sort((a, b) => b.ueber - a.ueber || a.n.localeCompare(b.n, "de"));
  return { zeilen, html: `<div class="tabelle-wrap"><table class="t"><thead><tr><th scope="col">Region</th><th scope="col" class="n">In Arbeit</th><th scope="col" class="n">Überfällig</th>
    <th scope="col" class="n">Gewonnen</th><th scope="col" class="n">Gewinnquote</th><th scope="col"><span class="sr-only">Offertliste</span></th></tr></thead><tbody>
    ${zeilen.map((z) => `<tr><td class="voll"><b>${esc(z.n)}</b></td><td class="n" data-label="In Arbeit">${z.arbeit}</td>
      <td class="n" data-label="Überfällig">${z.ueber ? `<b style="color:var(--rot)">${z.ueber}</b>` : "0"}</td>
      <td class="n" data-label="Gewonnen">${z.g}</td><td class="n" data-label="Gewinnquote"><b>${quote(z.g, z.v)}</b></td>
      <td><button class="mini" type="button" data-region="${esc(z.n)}">Liste</button></td></tr>`).join("")}</tbody></table></div>` };
}

function zeigeStart() {
  if (!M) return;
  const Q = jahrDaten(), k = jahrKennzahlen(Q), t = rolle.typ;
  const sortFrist = (a, b) => (fristInfo(a, a.z).tage ?? 999) - (fristInfo(b, b.z).tage ?? 999) || b.chance - a.chance;
  const farbe = t === "ot" ? (k.ueber.length ? "#b3261e" : "#1a8a5f") : k.ampel ? k.ampel[0] : "#8a96a3";
  const kopf = `${lies("radar:stand") ? `<p class="klein">Demo-Stand ${esc(lies("radar:stand"))} – simulierter Ablauf.</p>` : ""}
    <div class="fazit" style="border-left-color:${farbe}">${t === "ot" || k.ampel ? `<span class="ampel-punkt" style="background:${farbe}"></span>` : ""}<p>${esc(fazitSatz(k, Q, t))}</p></div>`;
  const liste = (rs, leer, extra) => rs.length ? `<ul class="aufgaben">${rs.map((r) => aufgabe(r, r.q, r.z, extra ? extra(r) : "")).join("")}</ul>` : `<p class="klein">${leer}</p>`;
  const bilanz = bilanzFaellig(Q);
  const kachelGewonnen = `<div class="kachel"><span class="kachel-titel">Aufträge gewonnen</span><b>${k.z.gewonnen}</b><span>erwartet laut Modell rund ${zahl(k.erw)}</span></div>`;
  const kachelQuote = `<div class="kachel"><span class="kachel-titel">Gewinnquote der Liste</span><b>${k.R.q === null ? "–" : pct(k.R.q)} <small>bisher</small> ${pct(k.R.bisher)}</b>
        <span>Ziel: mindestens ${Math.round(I.entscheidRegel.vorsprung * 100)} Prozentpunkte über bisher</span></div>`;
  let inhalt = "";

  if (t === "gl") {
    // Lohnt sich der Pilot? Erfolg, Umsatz, Wachstum
    const mehr = k.z.gewonnen - k.bisherAuftraege, proJahr = k.wertGew / 5;
    inhalt = `<h3 class="kachel-gruppe">Erfolg des Pilots</h3>
    <div class="drei-kacheln">${kachelGewonnen}${kachelQuote}
      <div class="kachel"><span class="kachel-titel">Mehr Aufträge als bisher</span><b>${k.entsch.length ? (mehr >= 0 ? "+" : "−") + zahl(Math.abs(mehr)) : "–"}</b>
        <span>${k.entsch.length ? `mit der bisherigen Gewinnquote wären es bei gleich vielen Offerten rund ${zahl(k.bisherAuftraege)} gewesen` : "noch keine Offerte entschieden"}</span></div></div>
    <h3 class="kachel-gruppe">Umsatz und Wachstum</h3>
    <div class="drei-kacheln">
      <div class="kachel"><span class="kachel-titel">Umsatz pro Jahr</span><b>${mio(proJahr)}</b>
        <span>aus den gewonnenen Aufträgen${k.z.gewonnen ? (k.wertEcht === k.z.gewonnen ? " (alle mit echtem Vertragswert)" : ` (${k.wertEcht} von ${k.z.gewonnen} mit echtem Vertragswert, die übrigen geschätzt)`) : ""} · über 5 Jahre: ${mio(k.wertGew)}${I.umsatzVorjahrMio ? ` · ≈ ${zahl(proJahr / 10 / I.umsatzVorjahrMio, 1)} % des Umsatzes 2025 (CHF ${I.umsatzVorjahrMio} Mio.)` : ""}</span></div>
      <div class="kachel"><span class="kachel-titel">Neue Kundinnen</span><b>${k.neuGemeinden} <small>Gemeinden</small></b>
        <span>haben zum ersten Mal ein Gemanda-Produkt gekauft${k.neuPlaetze ? ` – ${k.neuPlaetze} davon über die Plätze für Neukunden` : ""}</span></div>
      <div class="kachel"><span class="kachel-titel">Bestehende Kundinnen</span><b>${k.bestandGew} <small>Aufträge</small></b>
        <span>bei Gemeinden, die schon Gemanda-Kundin sind – Schritt zum Gesamtpartner (Strategie 2030)</span></div></div>
`;
  } else if (t === "vl") {
    // Läuft der Pilot sauber – und wo muss ich eingreifen?
    const reg = regionTabelle(k);
    const entscheide = [];
    if (bilanz) entscheide.push(`<li><b>${esc(bilanz[0])}</b> für die Geschäftsleitung vorbereiten.</li>`);
    if (k.R.stufe === "nein") entscheide.push(`<li><b>Entscheidungsregel zurzeit nicht erfüllt</b> – Ursachen klären, bevor die Geschäftsleitung fragt.</li>`);
    if (k.offenAbschluss >= 3) entscheide.push(`<li><b>${k.offenAbschluss} Abschlüsse ohne Verlustgrund oder Auftragswert</b> – nachtragen lassen, sonst fehlen sie in der Auswertung.</li>`);
    reg.zeilen.filter((z) => z.ueber >= 3).slice(0, 3).forEach((z) => entscheide.push(`<li><b>${esc(z.n)}: ${z.ueber} Offerten überfällig</b> – mit dem Account Manager klären.</li>`));
    inhalt = `<div class="drei-kacheln">${kachelGewonnen}${kachelQuote}
      <div class="kachel${k.ueber.length ? " rot" : ""}"><span class="kachel-titel">Überfällig</span><b>${k.ueber.length}</b><span>Frist verpasst, noch nicht offeriert</span></div></div>
    <div class="karte"><b class="t">Wo eingreifen?</b>${entscheide.length ? `<ul class="liste-einfach">${entscheide.join("")}</ul>` : '<p class="klein">Zurzeit nichts – der Pilot läuft nach Plan.</p>'}</div>
    <h3>Stand pro Region</h3>${reg.html}`;
  } else {
    // Was muss ich heute tun?
    const a = otAufgaben(k);
    const dringend = [...k.ueber, ...a.bald.filter((r) => !k.ueber.includes(r))].sort(sortFrist);
    inhalt = `<div class="drei-kacheln">
      <div class="kachel${k.ueber.length ? " rot" : ""}"><span class="kachel-titel">Überfällig</span><b>${k.ueber.length}</b><span>Frist verpasst, noch nicht offeriert</span></div>
      <div class="kachel"><span class="kachel-titel">Bald fällig</span><b>${a.bald.length}</b><span>Frist in den nächsten 7 Tagen</span></div>
      <div class="kachel"><span class="kachel-titel">Nachfassen</span><b>${a.nachfassen.length}</b><span>offeriert seit über 30 Tagen, noch kein Entscheid</span></div></div>
    <h3>Überfällig und bald fällig</h3>
    ${liste(dringend.slice(0, 10), "Nichts dringend.")}
    <h3>Nachfassen bei der Gemeinde</h3>
    ${liste(a.nachfassen.slice(0, 8), "Keine Offerte wartet länger als 30 Tage.", (r) => `<span class="frist gelb">offeriert vor ${seitOfferiert(r)} Tagen</span>`)}
    <p><button class="knopf" type="button" data-zum="liste">Zur Offertliste</button></p>`;
  }
  $("#start").innerHTML = kopf + inhalt;
  zeigeCockpit();
}

// ------------------------------------------------------------ Demo-Zeitpunkte und Zurücksetzen
// Menü «Demo-Stand» oben im Kopf – gilt für Übersicht und Offertliste
function zeigeDemoLeiste() {
  const aktiv = lies("radar:demo"), eintrag = DEMO_STAENDE.find(([d]) => d === aktiv);
  $("#demo-knopf").innerHTML = eintrag ? `Demo: <b>${esc(eintrag[1])}</b>` : "Demo-Stand";
  $("#demo-knopf").classList.toggle("an", !!eintrag);
  $("#demo-pop").innerHTML = `<p class="demo-titel">Demo-Stand für den Pitch</p>
    <p class="klein">Zeigt das Pilotjahr zu einem Zeitpunkt – in der Übersicht und in der Offertliste.</p>
    <div class="demo-knoepfe" role="group" aria-label="Demo-Zeitpunkt">${DEMO_STAENDE.map(([d, n, t]) =>
      `<button type="button" class="demo-knopf${d === aktiv ? " an" : ""}" data-demo="${d}" aria-pressed="${d === aktiv}"><b>${n}</b><span>${t}</span></button>`).join("")}</div>
    <button type="button" class="knopf sek klein-k" id="zuruecksetzen">Zurücksetzen: leeres Q1</button>
    <p class="klein demo-hinweis">Simuliert: Ausgang aus echten bisherigen Offerten, Bearbeitungsstand erfunden.</p>`;
}
function demoMenue(offen) {
  $("#demo-pop").hidden = !offen;
  $("#demo-knopf").setAttribute("aria-expanded", offen);
  if (offen) ($("#demo-pop .demo-knopf.an") || $("#demo-pop .demo-knopf")).focus();
}
$("#demo-knopf").addEventListener("click", () => demoMenue($("#demo-pop").hidden));
document.addEventListener("click", (e) => { if (!$("#demo-pop").hidden && !e.target.closest(".demo-menue")) demoMenue(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#demo-pop").hidden) { demoMenue(false); $("#demo-knopf").focus(); } });
$("#demo-pop").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-demo]");
  if (b) {
    const eigeneAenderungen = !lies("radar:demo") && register().some((q) => (zustandVon(q.name).log || []).length);
    if (eigeneAenderungen && !confirm("Den Demo-Stand laden? Eure eigenen Änderungen in diesem Browser werden ersetzt.")) return;
    b.classList.add("laedt");
    await ladeDemoJahr(b.dataset.demo);
    zeigeDemoLeiste(); zeigeStart(); demoMenue(false);
    return;
  }
  if (e.target.id === "zuruecksetzen") { demoMenue(false); if (await setzeZurueck()) { zeigeDemoLeiste(); zeigeStart(); } }
});

// ------------------------------------------------------------ Seitenblätter schliessen
// Mit ×, Esc oder einem Klick daneben – das Blatt fährt kurz wieder hinaus
function schliesseBlatt(d) {
  if (!d.open || d.classList.contains("zu")) return;
  if (!d.classList.contains("seitenblatt") || matchMedia("(prefers-reduced-motion: reduce)").matches) { d.close(); return; }
  d.classList.add("zu");
  setTimeout(() => { d.classList.remove("zu"); d.close(); }, 180);
}
["#detail", "#profil"].forEach((sel) => {
  const d = $(sel);
  d.addEventListener("click", (e) => {   // ein Klick auf den abgedunkelten Hintergrund trifft das Dialog-Element selbst
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) schliesseBlatt(d);
  });
  d.addEventListener("cancel", (e) => { e.preventDefault(); schliesseBlatt(d); });
});

// ------------------------------------------------------------ Gemeinsame Klicks
document.addEventListener("click", (e) => {
  const det = e.target.closest("[data-detail]");
  if (det && !e.target.closest("#detail")) { oeffneDetail(quartal.name, det.dataset.detail); return; }
  const cd = e.target.closest("[data-cdetail]");
  if (cd && e.target.closest("#start")) { oeffneDetail(cd.dataset.dq, cd.dataset.cdetail); return; }
  const pr = e.target.closest("[data-profil]");
  if (pr) { oeffneProfil(pr.dataset.profil); return; }
  const w = e.target.closest("[data-wid]");
  if (w) {
    const { r } = zeileVon(w.dataset.wq, w.dataset.wid);
    aendereStatus(w.dataset.wq, w.dataset.wid, w.dataset.zu, r).then(aktualisiereAlles);
    return;
  }
  const rg = e.target.closest("[data-region]");   // Stand pro Region → Offertliste dieser Region
  if (rg) { $("#f-zust").value = rg.dataset.region; waehleTab($("#t-liste")); if (quartal.rows.length) zeigeListe(); scrollTo(0, 0); return; }
  const oq = e.target.closest("[data-oeffne-q]");
  if (oq) { zeigeQuartal(oq.dataset.oeffneQ); waehleTab($("#t-liste")); scrollTo(0, 0); return; }
  const zum = e.target.closest("[data-zum]");
  if (zum) {
    waehleTab($("#t-" + zum.dataset.zum));
    scrollTo(0, 0);
  }
});

// Starten
start().then(() => { zeigeStart(); zeigeDemoLeiste(); });
