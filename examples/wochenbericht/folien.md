---
marp: true
theme: ddb-rot
# Zentrales Theme zur Registrierung in Marp: https://mbuechner.github.io/ddb-werkzeuge/ddb-rot.css
size: 16:9
paginate: true
lang: de
title: Die DDB-Portale im Wochenrückblick
description: Bearbeitungen vom 16. bis 22. November 2026. Bestandszahlen vom 26. November 2026.
footer: Deutsche Digitale Bibliothek · KW 47/2026
style: |
  section .zahlenbelege {display:grid;grid-template-columns:88px 1fr;column-gap:16px;position:absolute;left:64px;right:64px;bottom:65px;margin:0;color:var(--ddb-muted);font-size:18px;line-height:1.44}
  section .zahlenbelege p {font:inherit;margin:0}
  section .zahlenbelege a {white-space:nowrap}
  section.fakten .fakten-raster {top:230px;grid-auto-rows:145px;gap:18px 32px}
  section.fakten .fakten-raster h3 {font-variant-numeric:normal}
  section.fakten .seitenhinweis {position:absolute;left:64px;right:64px;bottom:139px;margin:0;font-size:22px}
  section.daten {padding-top:139px}
  section.daten h2 {max-width:1152px;font-size:45px;line-height:1.12;margin:0 0 24px}
  section.daten>p {font-size:24px;line-height:1.35;max-width:1110px;margin:0 0 15px}
  section.daten>table+p {margin-top:20px}
  section.wochenvergleich>table+p {margin-top:37px}
  section.daten table {table-layout:fixed;width:100%;margin:0;line-height:1.2}
  section.daten table th {font-size:20px;padding:10px 13px}
  section.daten table td {font-size:24px;padding:11px 13px;line-height:1.2}
  section.wochenvergleich th:nth-child(1) {width:30%}
  section.wochenvergleich th:nth-child(2) {width:18%}
  section.wochenvergleich th:nth-child(3) {width:24%}
  section.wochenvergleich th:nth-child(4) {width:28%}
  section.sammlungen th:nth-child(1) {width:34%}
  section.sammlungen th:nth-child(2) {width:25%}
  section.sammlungen th:nth-child(3) {width:41%}
  section.zeitungswoche th:nth-child(1) {width:49%}
  section.zeitungswoche th:nth-child(2) {width:24%}
  section.netzwerk th:first-child {width:66%}
  section.netzwerk td {font-size:23px;padding:11px 13px}
  section.wortsuche h2 {max-width:1152px;font-size:42px}
  section.wortsuche>h3 {padding:8px 0 18px}
  section.wortsuche>h3 strong {font-size:165px}
  section.wortsuche>h3+p {max-width:1110px;font-size:32px;line-height:1.25}
  section.wortsuche>h3+p+p {max-width:1100px;font-size:22px}
---

<!-- _class: titel negativ -->
<!-- _paginate: false -->
<!-- _footer: '' -->

# Die Woche in den<br>DDB-Portalen

Kalenderwoche 47 · 16. bis 22. November 2026

Bestandszahlen vom 26. November 2026

---

<!-- _class: fakten -->
<!-- _header: "Bestand am 26. November 2026" -->

## Die Deutsche Digitale Bibliothek

<div class="fakten-raster">
<div><h3>63.662.849</h3><p>Kulturobjekte in der DDB</p></div>
<div><h3>24.547.569</h3><p>davon mit Digitalisat (38,6 %)</p></div>
<div><h3>5.008</h3><p>registrierte Kultur- und Wissenseinrichtungen</p></div>
<div><h3>859</h3><p>Datenpartner mit Objekten in der DDB</p></div>
</div>

<div class="zahlenbelege"><p>Quellen</p><p><a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=%2A%3A%2A&amp;rows=0&amp;wt=json&amp;omitHeader=false">Alle Kulturobjekte</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=digitalisat%3Atrue&amp;rows=0&amp;wt=json&amp;omitHeader=false">Objekte mit Digitalisat</a><br><a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/organization/select?q=type%3Addb-institution&amp;rows=0&amp;wt=json&amp;omitHeader=false">Registrierte Einrichtungen</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=%2A%3A%2A&amp;facet=on&amp;facet.field=dataprovider_id&amp;facet.limit=-1&amp;facet.mincount=1&amp;json.nl=map&amp;f.dataprovider_id.facet.matches=.%7B32%7D&amp;rows=0&amp;wt=json&amp;omitHeader=false">Liefernde Einrichtungen</a></p></div>

---

<!-- _class: tabelle daten wochenvergleich -->
<!-- _header: "Letzte Bearbeitung · 16. bis 22. November 2026" -->

## 116.558 DDB-Objekte zuletzt in KW 47 bearbeitet

| Letzte Bearbeitung | DDB insgesamt | davon Archivobjekte | davon Sammlungsgut aus kolonialen Kontexten |
| :--- | ---: | ---: | ---: |
| Mittwoch, 18. November | 20.112 | 0 | 0 |
| Donnerstag, 19. November | 96.446 | 81.010 | 0 |
| **Ganze Woche** | **116.558** | **81.010** | **0** |

Die Objekte stammen von **5 Datenpartnern**, darunter **3** mit Archivobjekten.
Die API zeigt pro Objekt die zuletzt gespeicherte Bearbeitung. Eine Erstaufnahme lässt sich daraus nicht ableiten.

<div class="zahlenbelege"><p>Quellen</p><p><a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=%2A%3A%2A&amp;fq=last_update%3A%5B%222026-11-16%22+TO+%222026-11-23%22%7D&amp;facet=on&amp;facet.field=dataprovider_id&amp;facet.limit=-1&amp;facet.mincount=1&amp;json.nl=map&amp;f.dataprovider_id.facet.matches=.%7B32%7D&amp;rows=0&amp;wt=json&amp;omitHeader=false">DDB-Objekte und Datenpartner der Woche</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=sector_fct%3Asec_01&amp;fq=last_update%3A%5B%222026-11-16%22+TO+%222026-11-23%22%7D&amp;facet=on&amp;facet.field=dataprovider_id&amp;facet.limit=-1&amp;facet.mincount=1&amp;json.nl=map&amp;f.dataprovider_id.facet.matches=.%7B32%7D&amp;rows=0&amp;wt=json&amp;omitHeader=false">Archivobjekte der Woche</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=md_format%3Accc-lido&amp;fq=last_update%3A%5B%222026-11-16%22+TO+%222026-11-23%22%7D&amp;facet=on&amp;facet.field=dataprovider_id&amp;facet.limit=-1&amp;facet.mincount=1&amp;json.nl=map&amp;f.dataprovider_id.facet.matches=.%7B32%7D&amp;rows=0&amp;wt=json&amp;omitHeader=false">Sammlungsgut der Woche</a><br><a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=%2A%3A%2A&amp;fq=last_update%3A%5B%222026-11-14%22+TO+%222026-11-25%22%7D&amp;facet=on&amp;facet.field=last_update&amp;facet.limit=-1&amp;facet.mincount=1&amp;json.nl=map&amp;rows=0&amp;wt=json&amp;omitHeader=false">Bearbeitungstage der DDB-Objekte</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=sector_fct%3Asec_01&amp;fq=last_update%3A%5B%222026-11-14%22+TO+%222026-11-25%22%7D&amp;facet=on&amp;facet.field=last_update&amp;facet.limit=-1&amp;facet.mincount=1&amp;json.nl=map&amp;rows=0&amp;wt=json&amp;omitHeader=false">Bearbeitungstage der Archivobjekte</a></p></div>

---

<!-- _class: tabelle daten sammlungen -->
<!-- _header: "Bestand am 26. November 2026" -->

## Digitalisate in zwei Fachportalen

| Bestand | Archivportal-D | Sammlungsgut aus kolonialen Kontexten |
| :--- | ---: | ---: |
| Objekte | 37.265.307 | 117.404 |
| Davon mit Digitalisat | 3.618.838 | 116.380 |
| Anteil mit Digitalisat | **9,7 %** | **99,1 %** |
| Datenpartner | 338 | 32 |

Beide Fachportale zeigen Ausschnitte des DDB-Gesamtbestands. „Mit Digitalisat“ bedeutet, dass zu einem Objekt mindestens ein digitales Medium in der DDB vorliegt.

<div class="zahlenbelege"><p>Quellen</p><p><a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=sector_fct%3Asec_01&amp;rows=0&amp;wt=json&amp;omitHeader=false">Archivobjekte</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=sector_fct%3Asec_01+AND+digitalisat%3Atrue&amp;rows=0&amp;wt=json&amp;omitHeader=false">Archivobjekte mit Digitalisat</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=sector_fct%3Asec_01&amp;facet=on&amp;facet.field=dataprovider_id&amp;facet.limit=-1&amp;facet.mincount=1&amp;json.nl=map&amp;f.dataprovider_id.facet.matches=.%7B32%7D&amp;rows=0&amp;wt=json&amp;omitHeader=false">Datenpartner im Archivportal-D</a><br><a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=md_format%3Accc-lido&amp;rows=0&amp;wt=json&amp;omitHeader=false">Sammlungsobjekte</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=md_format%3Accc-lido+AND+digitalisat%3Atrue&amp;rows=0&amp;wt=json&amp;omitHeader=false">Sammlungsobjekte mit Digitalisat</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=md_format%3Accc-lido&amp;facet=on&amp;facet.field=dataprovider_id&amp;facet.limit=-1&amp;facet.mincount=1&amp;json.nl=map&amp;f.dataprovider_id.facet.matches=.%7B32%7D&amp;rows=0&amp;wt=json&amp;omitHeader=false">Datenpartner im Sammlungsportal</a></p></div>

---

<!-- _class: fakten -->
<!-- _header: "Bestand am 26. November 2026" -->

## Deutsches Zeitungsportal

<div class="fakten-raster">
<div><h3>3.239</h3><p>Zeitungstitel mit verfügbaren Ausgaben</p></div>
<div><h3>5.891.048</h3><p>Zeitungsausgaben</p></div>
<div><h3>37.243.869</h3><p>für die Volltextsuche erfasste Seiten</p></div>
<div><h3>30</h3><p>Datenpartner im Zeitungsportal</p></div>
</div>

<p class="seitenhinweis">Die Seitenzahl umfasst die im Zeitungsindex erfassten Seiten. Der Gesamtumfang der digitalisierten Ausgaben bleibt offen.</p>

<div class="zahlenbelege"><p>Quellen</p><p><a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper/select?q=hasLoadedIssues%3Atrue&amp;rows=0&amp;wt=json&amp;omitHeader=false">Zeitungstitel im Portal</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=type%3Aissue&amp;rows=0&amp;wt=json&amp;omitHeader=false">Zeitungsausgaben im Portal</a><br><a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=type%3Apage&amp;rows=0&amp;wt=json&amp;omitHeader=false">Für die Volltextsuche erfasste Seiten</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=md_format%3Anewspaper-mets&amp;rows=0&amp;facet=on&amp;facet.limit=-1&amp;facet.mincount=1&amp;json.nl=map&amp;facet.field=dataprovider_id&amp;f.dataprovider_id.facet.matches=.%7B32%7D&amp;wt=json&amp;omitHeader=false">Datenpartner des Zeitungsportals</a></p></div>

---

<!-- _class: kennzahlen wortsuche -->
<!-- _header: "Bestand am 26. November 2026 · Deutsches Zeitungsportal" -->

## In wie vielen Ausgaben kann man nach Wörtern suchen?

### **87,8 %**

5.170.576 von 5.891.048 Ausgaben enthalten mindestens eine Seite mit durchsuchbarem Text.

Jede Ausgabe zählt einmal. Die Wortsuche kann auch dann Treffer liefern, wenn nur ein Teil der Seiten einer Ausgabe als Text vorliegt.

<div class="zahlenbelege"><p>Quellen</p><p><a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=type%3Aissue&amp;rows=0&amp;fq=%7B%21join+from%3Dissue_id+to%3Did+v%3D%24seiten%7D&amp;seiten=type%3Apage+AND+filter%28plainpagefulltext%3A%2A%29&amp;wt=json&amp;omitHeader=false">Ausgaben mit mindestens einer durchsuchbaren Seite</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=type%3Aissue&amp;rows=0&amp;wt=json&amp;omitHeader=false">Alle Zeitungsausgaben</a></p></div>

---

<!-- _class: tabelle daten zeitungswoche -->
<!-- _header: "Letzte Bearbeitung · November 2026" -->

## 19. November · Ausgaben eines Zeitungstitels

| Zeitungstitel | ZDB-ID | Bearbeitete Ausgaben |
| :--- | :--- | ---: |
| [Der Bürgerfreund](https://www.deutsche-digitale-bibliothek.de/newspaper/3251623-X) | 3251623-X | 16.574 |

**Maulbronn** · Das Kreisarchiv des Enzkreises lieferte die Ausgaben. In jeder ist mindestens eine Seite nach Wörtern durchsuchbar. Alle 16.574 zählen zugleich zu den Archivobjekten dieser Woche.

Der 19. November ist der letzte Bearbeitungstag dieser Ausgaben. Wann der Zeitungstitel erstmals im Portal erschien, bleibt offen.

<div class="zahlenbelege"><p>Quellen</p><p><a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=md_format%3Anewspaper-mets+AND+last_update%3A%5B%222026-11-15%22+TO+%222026-11-24%22%7D&amp;rows=0&amp;facet=on&amp;facet.limit=-1&amp;facet.mincount=1&amp;json.nl=map&amp;facet.field=dataset_id&amp;wt=json&amp;omitHeader=false">Zeitungspakete im Suchzeitraum</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=dataset_id%3A%22198854284428161BSXq%22+AND+md_format%3Anewspaper-mets&amp;rows=0&amp;facet=on&amp;facet.limit=-1&amp;facet.mincount=1&amp;json.nl=map&amp;facet.field=last_update&amp;wt=json&amp;omitHeader=false">Bearbeitungstage der Ausgaben</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper/select?q=id%3A%223251623-X%22+AND+hasLoadedIssues%3Atrue&amp;rows=1&amp;fl=id%2Ctitle%2Clocation%2ChasLoadedIssues&amp;wt=json&amp;omitHeader=false">Zeitungstitel und Erscheinungsort</a><br><a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=dataset_id%3A%22198854284428161BSXq%22+AND+type%3Aissue&amp;rows=1&amp;fl=zdb_id%2Cpaper_title%2Cprovider%2Cprovider_ddb_id&amp;facet=on&amp;facet.limit=-1&amp;facet.mincount=1&amp;json.nl=map&amp;facet.field=zdb_id&amp;wt=json&amp;omitHeader=false">Ausgaben und Datenpartner</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/newspaper-issues/select?q=type%3Aissue+AND+dataset_id%3A%22198854284428161BSXq%22+AND+zdb_id%3A%223251623-X%22+AND+provider_ddb_id%3A%22L3CWGT7C45REVSMVN5ANWAI2SHDYU4ZQ%22&amp;rows=0&amp;fq=%7B%21join+from%3Dissue_id+to%3Did+v%3D%24seiten%7D&amp;seiten=type%3Apage+AND+filter%28plainpagefulltext%3A%2A%29&amp;wt=json&amp;omitHeader=false">Durchsuchbare Ausgaben des Titels</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=sector_fct%3Asec_01+AND+md_format%3Anewspaper-mets+AND+dataprovider_id%3AL3CWGT7C45REVSMVN5ANWAI2SHDYU4ZQ&amp;fq=last_update%3A%5B%222026-11-19%22+TO+%222026-11-20%22%7D&amp;rows=0&amp;facet=on&amp;facet.field=dataset_id&amp;facet.limit=-1&amp;facet.mincount=1&amp;json.nl=map&amp;wt=json&amp;omitHeader=false">Archivobjekte des Kreisarchivs</a></p></div>

---

<!-- _class: tabelle daten netzwerk -->
<!-- _header: "DDB-Netzwerk · 16. bis 22. November 2026" -->

## Bearbeitete Objekte nach Datenpartner

| Datenpartner | Zuletzt in KW 47 bearbeitete Objekte |
| :--- | ---: |
| Landeskirchliches Archiv der Evangelisch-Lutherischen Kirche in Norddeutschland | 61.394 |
| Universitäts- und Landesbibliothek Münster | 20.112 |
| Kreisarchiv des Enzkreises | 16.574 |
| Bayerisches Nationalmuseum | 15.436 |
| Stadtarchiv Frankenthal (Pfalz) | 3.042 |

<div class="zahlenbelege"><p>Quellen</p><p><a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/search/select?q=%2A%3A%2A&amp;fq=last_update%3A%5B%222026-11-16%22+TO+%222026-11-23%22%7D&amp;facet=on&amp;facet.field=dataprovider_id&amp;facet.limit=-1&amp;facet.mincount=1&amp;json.nl=map&amp;f.dataprovider_id.facet.matches=.%7B32%7D&amp;rows=0&amp;wt=json&amp;omitHeader=false">Objekte je Datenpartner in der Berichtswoche</a> &nbsp;·&nbsp; <a href="https://api.deutsche-digitale-bibliothek.de/2/search/index/organization/select?q=id%3A%284EV676FQPACNVNHFEJHGKUY55BXC3QMB+OR+7TQCEO6XOA4WNL5KU55PNZX3K4PLYFQG+OR+FUWFVTNAD22HJOK4LAWCMXFDT3P7PPH2+OR+H6TKDLAIWE6TF6PEXF3NDI4AUX6VZMBV+OR+L3CWGT7C45REVSMVN5ANWAI2SHDYU4ZQ%29&amp;fl=id%2CpreferredName%2Clabel%2Ctype&amp;rows=5&amp;wt=json&amp;omitHeader=false">Namen der fünf Einrichtungen</a></p></div>
