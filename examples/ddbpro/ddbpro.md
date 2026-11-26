---
marp: true
theme: ddb-pro
size: 16:9
paginate: true
title: DDBpro · Daten & Schnittstellen
author: Deutsche Digitale Bibliothek
footer: 'DDBpro · Daten & Schnittstellen'
---

<!-- _class: titel foto-portraet -->

<!-- _paginate: false -->
<!-- _footer: '' -->

# Aus Daten<br>**werden<br>Zugänge.**

DDBpro · Datenpartnerschaft<br>Formate. Qualität. Schnittstellen.

![Sternkarte aus Seiffart's astronomischen Jugendabenden. Vollständiges bereitgestelltes Digitalisat.](../assets/ddb-sternkarte-berlin.jpg)

<div class="quelle">Sternkarte · Seiffart’s astronomische Jugendabende.<br>Digitalisierung: Staatsbibliothek zu Berlin.<br><a href="https://creativecommons.org/publicdomain/mark/1.0/">PDM 1.0</a> · <a href="https://www.deutsche-digitale-bibliothek.de/item/DH5IH3O6LVGYZDHLLB3CNPLWV72HGLQ7">Objekt und Nachweis in der DDB ↗</a></div>

---

<!-- _class: ueberblick -->

## Vom Quellsystem zur gemeinsamen Recherche

DDBpro ist der Einstieg für Datenpartner: fachlich, organisatorisch und technisch.

- **Liefern** Bestände, Format und Übergabe abstimmen.
- **Abgleichen** Metadaten auf ein gemeinsames Modell abbilden.
- **Nutzen** Daten über Portale und Schnittstellen erschließen.

<div class="quelle">Grundlage: <a href="https://pro.deutsche-digitale-bibliothek.de/teilnehmen">DDBpro · Teilnahme und Datenmodell</a> · Stand: 22. November 2026</div>

---

<!-- _class: fakten -->

## Ein Netzwerk. Millionen Zugänge.

<div class="fakten-raster">
<div><h3>859</h3><p>Datenpartner der DDB</p></div>
<div><h3>5.008</h3><p>registrierte Einrichtungen</p></div>
<div><h3>63,6 Mio.</h3><p>DDB-Objekte</p></div>
<div><h3>24,5 Mio.</h3><p>Objekte mit Digitalisat</p></div>
</div>

<p class="quelle">DDB-API: <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=*:*&amp;rows=0&amp;facet=on&amp;facet.field=dataprovider_id&amp;f.dataprovider_id.facet.matches=.%7B32%7D&amp;facet.limit=-1&amp;facet.mincount=1">Datenpartner</a> · <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/organization/select?q=type:ddb-institution&amp;rows=0">Einrichtungen</a> · <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=*:*&amp;rows=0">Objekte</a> · <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=digitalisat:true&amp;rows=0">Digitalisate</a>.<br>Zahlen des DDB-Netzwerks · Stand: 23.11.2026 · Millionenwerte gerundet.</p>

<!-- Keine separate DDBpro-Zählung. API-Abrufstand 23.11.2026: 859 unterschiedliche dataprovider_id, 5.008 registrierte Einrichtungen, 63.645.050 Objekte, 24.547.202 mit Digitalisat. -->

---

<!-- _class: bild-text -->

## Beziehungen sind Teil der Daten.

![Sternkarte aus einer Beschreibung der Finsternisse des Jahres 1816. Vollständiges Digitalisat.](../assets/ddb-sternkarte-dresden.jpg)

### Orientierung<br>braucht Kontext.

Die Karte ist Teil eines Werks zu den Finsternissen von 1816. Die Beziehung zum Werk gehört zum Datensatz.

Titel, Identifikatoren und Verknüpfungen machen den Fund anschlussfähig.

<div class="quelle">Sternkarte · Beschreibung der Finsternisse des Jahres 1816.<br>Digitalisierung: SLUB Dresden.<br><a href="https://creativecommons.org/publicdomain/mark/1.0/">PDM 1.0</a> · <a href="https://www.deutsche-digitale-bibliothek.de/item/GASNTS5HMD6RDZZ44GKBIWDGP3MYBNDM">Objekt und Nachweis in der DDB ↗</a></div>

---

<!-- _class: abschnitt positiv -->

# Strukturieren.<br>Verbinden.

Unterschiedliche Lieferformate. Ein gemeinsamer Recherchezugang.

---

<!-- _class: prozess -->

## Von der Lieferung zur Publikation

Der Weg für Datenpartner – in vier Schritten.

1. **Registrieren** Einrichtung bei der DDB anmelden.
2. **Abstimmen** Fachstelle und Lieferweg klären.
3. **Aufbereiten** Bestand und Format gemeinsam prüfen.
4. **Publizieren** Darstellung im Testsystem freigeben.

<div class="quelle">Grundlage: <a href="https://pro.deutsche-digitale-bibliothek.de/teilnehmen">DDBpro · Gemeinsamer Lieferprozess</a> · Stand: 22. November 2026</div>

---

<!-- _class: tabelle -->

## Formate verbinden, Kontext erhalten

| Lieferformat: Beispiele | Typischer Kontext | Im Clearing klären |
| :--- | :--- | :--- |
| LIDO | Museums- und Sammlungsdaten | Ereignisse, Akteure, Rechte |
| EAD | Archivische Erschließung | Hierarchien und Verzeichnung |
| METS/MODS | Bibliothekarische Digitalisate | Werk- und Medienbeziehungen |

<div class="quelle">Auswahl, keine vollständige Formatliste. Profile mit der Fachstelle abstimmen.<br><a href="https://www.slub-dresden.de/ueber-uns/projekte/ddb-fachstelle-mediathek-fotografie-und-ton/der-weg-in-die-ddb">SLUB · Schritte in die DDB</a> · Internes Datenmodell: <a href="https://pro.deutsche-digitale-bibliothek.de/teilnehmen">DDB-Anwendungsprofil von EDM</a></div>

<!-- Typische Kontexte und Prüffragen sind redaktionelle Einordnung. Unterstützte Formate und notwendige Profile sind mit der Fachstelle zu vereinbaren. -->

---

<!-- _class: vollbild -->

<!-- _footer: '' -->

# Sammlungen öffnen.<br>Kontexte bewahren.

Metadaten sind das Interface zur Sammlung.

![Wunderkammer im Kloster Strahov in Prag. Historische Aufnahme; Folienansicht als Ausschnitt mit Textverlauf.](../assets/ddb-wunderkammer.jpg)

<div class="quelle">Wunderkammer, Kloster Strahov, Prag · Bildarchiv Foto Marburg, fm73045.<br>Fotokampagne Böhmen 1935 · Ausschnitt mit Verlauf; bearbeitete Bildfassung: CC BY-SA 4.0.<br><a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · <a href="https://www.deutsche-digitale-bibliothek.de/item/Q2J4SFIBCVKUCQY53UYT7BJ2BGOOBG76">Objekt und Nachweis in der DDB ↗</a></div>

---

<!-- _class: text -->

## Eine Infrastruktur, mehrere Zugänge

<div class="ddb-netz"><div class="netz-spalte"><div>LIDO</div><div>EAD</div><div>METS/MODS</div></div><div class="netz-pfeil">→</div><div class="netz-zentrale"><strong>Gemeinsames<br>Datenmodell</strong><span>DDB-Anwendungsprofil von EDM</span></div><div class="netz-pfeil">→</div><div class="netz-spalte"><div>DDB-Portal</div><div>Subportale</div><div>REST-API</div></div></div>

<div class="quelle">Grundlage: <a href="https://pro.deutsche-digitale-bibliothek.de/teilnehmen">DDBpro · Datenmodell</a> · Stand: 22. November 2026</div>

<!-- Vereinfachte konzeptionelle Darstellung, keine vollständige Systemarchitektur und keine automatische Zusage einer Subportalaufnahme. API: https://deutsche-digitale-bibliothek.atlassian.net/wiki/spaces/DDBDOK/pages/47831240/DDB-Backend+API -->

---

<!-- _class: tabelle -->

## Objekt finden. Medium auflösen. Bild abrufen.

| Aufgabe | Schnittstelle | Ergebnis |
| :--- | :--- | :--- |
| Beschreibung lesen | REST v2: /items/{id}/view | Metadaten zum Objekt |
| Medien ermitteln | REST v2: /items/{id}/binaries | Aktuelle ref und MIME-Typ |
| Bild ausliefern | IIIF Image API 2.1 | Größe, Ausschnitt, Bilddatei |

<div class="quelle">REST-Basis: <a href="https://api.deutsche-digitale-bibliothek.de/2/q/openapi">api.deutsche-digitale-bibliothek.de/2</a> · <a href="https://deutsche-digitale-bibliothek.atlassian.net/wiki/spaces/DDBDOK/pages/47830189/Binaries+Service">DDB-Bild- und Binärdienst</a><br>Bildbasis: iiif.deutsche-digitale-bibliothek.de/image/2/{ref} · Referenz als einzelnes URL-Pfadsegment kodieren.</div>

<!-- DDB-API v2 ist öffentlich. Medienreferenzen frisch über binaries ermitteln; nach 404 einmal neu auflösen. Bei anderen Medientypen den Binärendpunkt verwenden. https://deutsche-digitale-bibliothek.atlassian.net/wiki/spaces/DDBDOK/pages/47831240/DDB-Backend+API -->

---

<!-- _class: statement negativ -->

# Stabile IDs.<br>Saubere Metadaten.

Objekt-ID als Bezug speichern.<br>Medienreferenzen vor dem Abruf aktuell auflösen.

---

<!-- _class: liste -->

## Vor dem Go-live: vier technische Checks

- **Identifikatoren:** eindeutig und bei Aktualisierungen wiedererkennbar.
- **Links:** erreichbar und dem richtigen Objekt zugeordnet.
- **Rechte:** Metadaten und Medien getrennt beschreiben.
- **Qualität:** Testdarstellung prüfen; Korrekturen abstimmen.

<div class="quelle">Grundlage: <a href="https://www.slub-dresden.de/ueber-uns/projekte/ddb-fachstelle-mediathek-fotografie-und-ton/der-weg-in-die-ddb">SLUB · Testdaten, Mapping und Prüfung</a> · Stand: 22. November 2026</div>

<!-- Redaktionelle Checkliste, kein vollständiger Pflichtfeldkatalog. Maßgeblich sind die vereinbarten Lieferprofile. -->

---

<!-- _class: schluss positiv -->

# Daten liefern.<br>Zugänge schaffen.

Fachstelle einbeziehen.<br>Lieferung gemeinsam planen.

[Datenpartnerschaft starten ↗](https://pro.deutsche-digitale-bibliothek.de/teilnehmen)

---

<!-- _class: quellen -->

## Technische Quellen

1. [DDBpro · Teilnehmen](https://pro.deutsche-digitale-bibliothek.de/teilnehmen): Lieferprozess, Testsystem und DDB-Anwendungsprofil des Europeana Data Model.
2. [SLUB · Schritte in die DDB](https://www.slub-dresden.de/ueber-uns/projekte/ddb-fachstelle-mediathek-fotografie-und-ton/der-weg-in-die-ddb): Lieferformate, Testdaten, Mapping und Prüfung.
3. [DDB-Backend / API](https://deutsche-digitale-bibliothek.atlassian.net/wiki/spaces/DDBDOK/pages/47831240/DDB-Backend+API) · [OpenAPI v2](https://api.deutsche-digitale-bibliothek.de/2/q/openapi): öffentliche REST-Schnittstelle und Endpunkte.
4. [DDB-Bild- und Binärdienst](https://deutsche-digitale-bibliothek.atlassian.net/wiki/spaces/DDBDOK/pages/47830189/Binaries+Service) · [IIIF Image API 2.1](https://iiif.io/api/image/2.1/): aktuelle Medienreferenzen, Bildabruf und Größenparameter.

Stand: 22. November 2026. Schaubild, Prüffragen und Go-live-Checkliste sind redaktionell verdichtet. Datenformat und Lieferprofil jeweils mit der zuständigen Fachstelle vereinbaren.

---

<!-- _class: quellen -->

## Bildnachweise

1. [Sternkarte · Berlin](https://www.deutsche-digitale-bibliothek.de/item/DH5IH3O6LVGYZDHLLB3CNPLWV72HGLQ7): aus Seiffart’s astronomischen Jugendabenden. Digitalisierung: Staatsbibliothek zu Berlin.
2. [Sternkarte · Dresden](https://www.deutsche-digitale-bibliothek.de/item/GASNTS5HMD6RDZZ44GKBIWDGP3MYBNDM): aus einer Beschreibung der Finsternisse des Jahres 1816. Digitalisierung: SLUB Dresden.
3. [Wunderkammer · Kloster Strahov, Prag](https://www.deutsche-digitale-bibliothek.de/item/Q2J4SFIBCVKUCQY53UYT7BJ2BGOOBG76): Bildarchiv Foto Marburg, fm73045, Fotokampagne Böhmen 1935. Fotograf/in nicht in den DDB-Bilddaten benannt.

Sternkarten: [PDM 1.0](https://creativecommons.org/publicdomain/mark/1.0/), vollständige bereitgestellte Digitalisate. Wunderkammer: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); Folienansicht mit Ausschnitt und Verlauf, bearbeitete Bildfassung unter derselben Lizenz. Stand: 22. November 2026.
