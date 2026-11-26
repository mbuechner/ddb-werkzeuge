import importlib.util
import unittest
from pathlib import Path


SCRIPT = (
    Path(__file__).resolve().parents[1] / "plugins/ddb-praesentationen"
    / "skills/ddb-iiif-bilder/scripts/issue-pages.py"
)
spec = importlib.util.spec_from_file_location("issue_pages", SCRIPT)
issue_pages = importlib.util.module_from_spec(spec)
spec.loader.exec_module(issue_pages)

ISSUE = "A6EUHMGZKNZLYI2DUOFA42IGNUJQIGSO"
DDB = "https://www.deutsche-digitale-bibliothek.de/newspaper/item/"
SOURCE = "https://api.deutsche-digitale-bibliothek.de/2/items/" + ISSUE + "/source/record"
HOST = "https://sammlung.example.org/"


def manifest_xml():
    # Files arrive in a different order from the pages. Only pages 1 and 3 have OCR.
    groups = {
        "MAX": [("img3", "image/tiff"), ("img1", "image/tiff")],
        "DEFAULT": [("alt1", "image/jpeg"), ("img2", "image/png")],
        "DDB_FULLTEXT": [("ocr3", "application/xml")],
        "FULLTEXT": [("ocr1", "text/xml"), ("alt3", "text/xml")],
        "DOWNLOAD": [("issuepdf", "application/pdf")],
    }
    parts = []
    for use, files in groups.items():
        parts.append(f'<m:fileGrp USE="{use}">')
        for file_id, mime in files:
            parts.append(
                f'<m:file ID="{file_id}" MIMETYPE="{mime}">'
                f'<m:FLocat l:href="{HOST}{file_id}"/></m:file>'
            )
        parts.append("</m:fileGrp>")
    return ('''
        <record xmlns="http://www.openarchives.org/OAI/2.0/">
          <metadata><m:mets xmlns:m="http://www.loc.gov/METS/"
                            xmlns:l="http://www.w3.org/1999/xlink">
            <m:fileSec>''' + "".join(parts) + '''</m:fileSec>
            <m:structMap TYPE="LOGICAL"><m:div TYPE="article">
              <m:fptr FILEID="img3"/>
            </m:div></m:structMap>
            <m:structMap TYPE="PHYSICAL"><m:div TYPE="physSequence" ID="phys">
              <m:fptr FILEID="issuepdf"/>
              <m:div TYPE="page" ID="p1" ORDER="1" ORDERLABEL="Titelblatt">
                <m:fptr FILEID="alt1"/><m:fptr FILEID="ocr1"/><m:fptr FILEID="img1"/>
              </m:div>
              <m:div TYPE="page" ID="p2" ORDER="2" ORDERLABEL="I">
                <m:fptr FILEID="img2"/>
              </m:div>
              <m:div TYPE="page" ID="p3" ORDER="3" ORDERLABEL="II">
                <m:fptr FILEID="alt3"/><m:fptr FILEID="img3"/><m:fptr FILEID="ocr3"/>
              </m:div>
            </m:div></m:structMap>
          </m:mets></metadata>
        </record>''').encode()


def candidate_ids(section):
    return {entry["fileId"] for entry in section["candidates"]}


class IssuePagesTest(unittest.TestCase):
    def test_physical_links_and_page_specific_fallbacks(self):
        result = issue_pages.build_manifest(manifest_xml(), ISSUE)
        first, second, third = result["pages"]
        self.assertEqual(result["issueId"], ISSUE)
        self.assertEqual(result["sourceUrl"], SOURCE)
        self.assertEqual(result["pageCount"], 3)
        self.assertEqual([page["id"] for page in result["pages"]], ["p1", "p2", "p3"])
        self.assertEqual(first["image"]["status"], "available")
        self.assertEqual(candidate_ids(first["image"]), {"img1"})
        self.assertEqual(candidate_ids(first["ocr"]), {"ocr1"})
        self.assertEqual(second["position"], 2)
        self.assertEqual(second["orderLabel"], "I")
        self.assertEqual(second["portalUrl"], DDB + ISSUE + "?issuepage=2")
        self.assertEqual(candidate_ids(second["image"]), {"img2"})
        self.assertEqual(second["ocr"]["status"], "missing")
        self.assertEqual(candidate_ids(second["ocr"]), set())
        self.assertEqual(candidate_ids(third["ocr"]), {"ocr3"})
        self.assertEqual({f["fileId"] for f in first["files"]}, {"alt1", "img1", "ocr1"})
        image = first["image"]["candidates"][0]
        self.assertEqual((image["use"], image["mimeType"], image["url"]),
                         ("MAX", "image/tiff", HOST + "img1"))
        containers = {node["id"]: node for node in result["containerFiles"]}
        self.assertEqual(set(containers), {"phys"})
        self.assertEqual({f["fileId"] for f in containers["phys"]["files"]}, {"issuepdf"})
        for page in result["pages"]:
            self.assertNotIn("issuepdf", {f["fileId"] for f in page["files"]})

    def test_ambiguous_same_rank_variants_stay_on_their_page(self):
        xml = manifest_xml().replace(
            b'<m:fptr FILEID="alt1"/>', b'<m:fptr FILEID="img3"/><m:fptr FILEID="alt1"/>'
        )
        first = issue_pages.build_manifest(xml, ISSUE, page=1)["pages"][0]
        self.assertEqual(first["image"]["status"], "ambiguous")
        self.assertEqual(candidate_ids(first["image"]), {"img1", "img3"})
        self.assertEqual(candidate_ids(first["ocr"]), {"ocr1"})

    def test_pdf_in_max_is_preserved_but_cannot_replace_the_page_image(self):
        xml = manifest_xml().replace(b'ID="img1" MIMETYPE="image/tiff"',
                                     b'ID="img1" MIMETYPE="application/pdf"')
        first = issue_pages.build_manifest(xml, ISSUE, page=1)["pages"][0]
        self.assertEqual(first["image"]["status"], "available")
        self.assertEqual(candidate_ids(first["image"]), {"alt1"})
        self.assertIn("img1", {f["fileId"] for f in first["files"]})

    def test_page_selection_preserves_total_position_and_source(self):
        result = issue_pages.build_manifest(manifest_xml(), ISSUE, page=3)
        self.assertEqual(result["pageCount"], 3)
        self.assertEqual(len(result["pages"]), 1)
        self.assertEqual(result["pages"][0]["position"], 3)
        self.assertEqual(result["pages"][0]["portalUrl"], DDB + ISSUE + "?issuepage=3")
        for page in (0, 4):
            with self.subTest(page=page), self.assertRaises(ValueError):
                issue_pages.build_manifest(manifest_xml(), ISSUE, page=page)

    def test_conflicting_order_does_not_create_a_definitive_portal_link(self):
        xml = manifest_xml().replace(b'ID="p2" ORDER="2"', b'ID="p2" ORDER="3"')
        result = issue_pages.build_manifest(xml, ISSUE)
        self.assertFalse(result["pages"][1]["portalUrl"])
        self.assertFalse(result["pages"][2]["portalUrl"])
        self.assertTrue(result["warnings"] or result["pages"][1]["warnings"])

    def test_mixed_physical_leaves_preserve_unclassified_files_and_flag_numbering(self):
        xml = manifest_xml().replace(b'TYPE="page" ID="p2"', b'ID="p2"')
        result = issue_pages.build_manifest(xml, ISSUE)
        self.assertEqual(result["pageCount"], 2)
        self.assertTrue(result["warnings"])
        self.assertEqual(
            [(page["id"], page["inferred"]) for page in result["pages"]],
            [("p1", False), ("p3", False)],
        )
        self.assertEqual([node["id"] for node in result["unclassifiedLeaves"]], ["p2"])
        self.assertEqual({f["fileId"] for f in result["unclassifiedLeaves"][0]["files"]}, {"img2"})
        self.assertTrue(all(page["portalUrl"] is None for page in result["pages"]))

    def test_physical_structure_without_page_types_marks_all_inferred_pages(self):
        xml = manifest_xml().replace(b'TYPE="page" ID=', b'ID=')
        result = issue_pages.build_manifest(xml, ISSUE)
        self.assertEqual(result["pageCount"], 3)
        self.assertTrue(result["warnings"])
        self.assertTrue(all(page["inferred"] for page in result["pages"]))
        self.assertTrue(all(page["portalUrl"] is None for page in result["pages"]))

    def test_rejects_dtd_and_malformed_or_unusable_sources(self):
        forbidden = b'<!DOCTYPE record [<!ENTITY injected "not a METS source">]>'
        for xml in (forbidden + manifest_xml(), b"<record></bad>", b"<record/>",
                    manifest_xml().replace(b'TYPE="PHYSICAL"', b'TYPE="OTHER"')):
            with self.subTest(xml=xml[:70]), self.assertRaises(ValueError):
                issue_pages.build_manifest(xml, ISSUE)
        with self.assertRaises(ValueError):
            issue_pages.build_manifest(manifest_xml(), "../example")


if __name__ == "__main__":
    unittest.main()
