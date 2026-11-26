"""Listet Seiten und Medienverweise einer DDB-Zeitungsausgabe als JSON auf."""

import argparse
import json
import re
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from datetime import datetime, timezone
from urllib.error import URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener


METS = "{http://www.loc.gov/METS/}"
HREF = "{http://www.w3.org/1999/xlink}href"
PORTAL = "https://www.deutsche-digitale-bibliothek.de/newspaper/item/"


def source_url(issue_id):
    if not re.fullmatch(r"[A-Z2-7]{32}", issue_id):
        raise ValueError("Erwartet wird die 32-stellige DDB-ID einer Ausgabe.")
    return f"https://api.deutsche-digitale-bibliothek.de/2/items/{issue_id}/source/record"


class NoDoctype(ET.TreeBuilder):
    def doctype(self, name, pubid, system):
        raise ValueError("XML mit DTD wird nicht verarbeitet.")


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def get_mets(xml_bytes):
    try:
        root = ET.fromstring(xml_bytes, parser=ET.XMLParser(target=NoDoctype()))
    except ET.ParseError as error:
        raise ValueError(f"Ungültiges XML: {error}") from error
    records = list(root.iter(METS + "mets"))
    if len(records) != 1:
        raise ValueError("Die Antwort muss genau einen METS-Datensatz enthalten.")
    return records[0]


def file_index(mets):
    entries = defaultdict(list)
    seen = set()
    duplicates = set()

    def visit(group, inherited_use=None):
        use = group.get("USE", inherited_use)
        for file in group.findall(METS + "file"):
            file_id = file.get("ID")
            if not file_id:
                continue
            if file_id in seen:
                duplicates.add(file_id)
            seen.add(file_id)
            for location in file.findall(METS + "FLocat") or [None]:
                entries[file_id].append({
                    "fileId": file_id, "use": use, "mimeType": file.get("MIMETYPE"),
                    "url": location.get(HREF) if location is not None else None,
                })
        for subgroup in group.findall(METS + "fileGrp"):
            visit(subgroup, use)

    for group in mets.findall(f"{METS}fileSec/{METS}fileGrp"):
        visit(group)
    return entries, duplicates


def page_files(node, entries, duplicates):
    files = []
    warnings = []
    linked = set()
    for pointer in node.findall(METS + "fptr"):
        file_id = pointer.get("FILEID")
        if not file_id:
            warnings.append("Dateiverweis ohne direkte FILEID.")
        elif file_id in linked:
            continue
        elif file_id in duplicates:
            warnings.append(f"Mehrdeutige Datei-ID in fileSec: {file_id}")
        elif file_id not in entries:
            warnings.append(f"Unbekannte Datei-ID: {file_id}")
        else:
            files.extend(entries[file_id])
        linked.add(file_id)
    return files, warnings


def choose(files, uses, image):
    for use in uses:
        candidates = []
        for file in files:
            if (file["use"] or "").strip().upper() != use:
                continue
            mime = (file["mimeType"] or "").split(";", 1)[0].strip().lower()
            is_xml = mime in ("application/xml", "text/xml") or mime.endswith("+xml")
            if image:
                suitable = mime.startswith("image/")
            else:
                suitable = mime == "text/plain" or (is_xml and not mime.startswith("image/"))
            if suitable and is_http_url(file["url"]):
                candidates.append(file)
        if candidates:
            return {"status": "available" if len(candidates) == 1 else "ambiguous", "candidates": candidates}
    return {"status": "missing", "candidates": []}


def is_http_url(url):
    try:
        parsed = urlsplit(url or "")
        return parsed.scheme in ("http", "https") and bool(parsed.hostname)
    except ValueError:
        return False


def build_manifest(xml_bytes, issue_id, page=None):
    url = source_url(issue_id)
    mets = get_mets(xml_bytes)
    physical = [s for s in mets.findall(METS + "structMap") if s.get("TYPE", "").strip().upper() == "PHYSICAL"]
    if len(physical) != 1:
        raise ValueError("Es wird genau eine PHYSICAL-Struktur benötigt.")
    divs = list(physical[0].iter(METS + "div"))
    explicit = {d for d in divs if d.get("TYPE", "").strip().lower() == "page"}
    inside_pages = {d for node in explicit for d in node.iter(METS + "div")}
    inferred = {d for d in divs if d not in inside_pages and d.find(METS + "div") is None
                and d.find(METS + "fptr") is not None
                and d.get("TYPE", "").strip().lower() not in ("physsequence", "issue")}
    selected = explicit or inferred
    pages = [d for d in divs if d in selected]
    if not pages:
        raise ValueError("Keine physischen Seiten mit erkennbarer Struktur.")
    warnings = []
    if explicit and inferred:
        warnings.append("Die Seitenzahl umfasst die expliziten Seiten. Weitere physische Blattknoten stehen unter unclassifiedLeaves.")
    elif inferred:
        warnings.append(f"{len(inferred)} physische Blattknoten ohne Seitentyp als mögliche Seiten mitgezählt. Seitenfolge prüfen.")
    if page is not None and not 1 <= page <= len(pages):
        raise ValueError(f"Die physische Position muss zwischen 1 und {len(pages)} liegen.")

    entries, duplicates = file_index(mets)
    # Mark only enclosing physical nodes, so unrelated sections cannot supply issue-level files.
    ancestors = set()
    for node in reversed(divs):
        if any(child in selected or child in ancestors for child in node.findall(METS + "div")):
            ancestors.add(node)
    containers = []
    unclassified = []
    for node in divs:
        if node in selected or node.find(METS + "fptr") is None:
            continue
        if node in ancestors or node in inferred:
            files, notes = page_files(node, entries, duplicates)
            group = containers if node in ancestors else unclassified
            group.append({"id": node.get("ID"), "type": node.get("TYPE"), "files": files, "warnings": notes})
    orders = [int(d.get("ORDER")) if re.fullmatch(r"[0-9]+", d.get("ORDER", "")) else None for d in pages]
    order_counts = Counter(orders)
    result = []
    for position, (node, order) in enumerate(zip(pages, orders), start=1):
        if page is not None and position != page:
            continue
        files, notes = page_files(node, entries, duplicates)
        portal_url = None
        if not inferred and order == position and order_counts[order] == 1:
            portal_url = f"{PORTAL}{issue_id}?issuepage={position}"
        else:
            notes.append("Seitenposition für den Portallink am Seitentreffer oder im Viewer prüfen.")
        result.append({
            "position": position, "id": node.get("ID"), "order": node.get("ORDER"),
            "nodeType": node.get("TYPE"), "inferred": node in inferred,
            "orderLabel": node.get("ORDERLABEL"), "label": node.get("LABEL"), "portalUrl": portal_url,
            "image": choose(files, ("MAX", "DEFAULT", "PRESENTATION"), image=True),
            "ocr": choose(files, ("DDB_FULLTEXT", "FULLTEXT"), image=False),
            "files": files, "warnings": notes,
        })
    return {"issueId": issue_id, "sourceUrl": url, "pageCount": len(pages),
            "containerFiles": containers, "unclassifiedLeaves": unclassified, "pages": result, "warnings": warnings}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("issue_id", help="DDB-ID der Ausgabe, z. B. 2AU5PMM66LWSDB4IHJNF4OR5MNPKCVQM")
    parser.add_argument("--page", type=int, help="Nur diese 1-basierte physische Position ausgeben.")
    args = parser.parse_args()
    try:
        url = source_url(args.issue_id)
        if args.page is not None and args.page < 1:
            raise ValueError("--page muss eine positive Zahl sein.")
        request = Request(url, headers={"Accept": "application/xml"})
        with build_opener(NoRedirect()).open(request, timeout=30) as response:
            manifest = build_manifest(response.read(), args.issue_id, args.page)
        manifest["retrievedAt"] = datetime.now(timezone.utc).isoformat()
        print(json.dumps(manifest, indent=2))
    except (ValueError, URLError, OSError) as error:
        parser.exit(1, f"Fehler: {error}\n")


if __name__ == "__main__":
    main()
