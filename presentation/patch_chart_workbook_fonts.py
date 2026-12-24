"""Give the embedded chart workbooks the deck's explicit Arial font.

Artifact Tool writes valid editable workbooks with an empty Excel default font.
This small package-level adjustment changes only styles.xml in each embedded
workbook. It leaves all chart values, formulas, and series references intact.
"""

from __future__ import annotations

import io
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
ET.register_namespace("x", MAIN)
NS = {"x": MAIN}


def add_explicit_font(workbook_bytes: bytes) -> bytes:
    source = zipfile.ZipFile(io.BytesIO(workbook_bytes), "r")
    output = io.BytesIO()
    with source, zipfile.ZipFile(output, "w") as target:
        for info in source.infolist():
            content = source.read(info.filename)
            if info.filename == "xl/styles.xml":
                root = ET.fromstring(content)
                fonts = root.find("x:fonts", NS)
                if fonts is None:
                    fonts = ET.Element(f"{{{MAIN}}}fonts", {"count": "1"})
                    root.insert(0, fonts)
                font_nodes = fonts.findall("x:font", NS)
                if not font_nodes:
                    font_nodes = [ET.SubElement(fonts, f"{{{MAIN}}}font")]
                for font in font_nodes:
                    name = font.find("x:name", NS)
                    if name is None:
                        name = ET.SubElement(font, f"{{{MAIN}}}name")
                    name.set("val", "Arial")
                fonts.set("count", str(len(font_nodes)))
                cell_formats = root.find("x:cellXfs", NS)
                if cell_formats is not None:
                    for cell_format in cell_formats.findall("x:xf", NS):
                        cell_format.set("fontId", "0")
                        cell_format.set("applyFont", "1")
                content = ET.tostring(root, encoding="utf-8", xml_declaration=True)
            target.writestr(info, content)
    return output.getvalue()


def patch_presentation(source_path: Path, destination_path: Path) -> int:
    with zipfile.ZipFile(source_path, "r") as source, zipfile.ZipFile(destination_path, "w", zipfile.ZIP_DEFLATED) as target:
        patched = 0
        for info in source.infolist():
            content = source.read(info.filename)
            if info.filename.startswith("ppt/slides/charts/embeddings/") and info.filename.endswith(".xlsx"):
                content = add_explicit_font(content)
                patched += 1
            target.writestr(info.filename, content, compress_type=zipfile.ZIP_DEFLATED)
    return patched


def main() -> int:
    if len(sys.argv) != 3:
        raise SystemExit("usage: patch_chart_workbook_fonts.py INPUT.pptx OUTPUT.pptx")
    source = Path(sys.argv[1])
    destination = Path(sys.argv[2])
    count = patch_presentation(source, destination)
    if count < 1:
        raise RuntimeError("No embedded chart workbooks found")
    print(f"Applied Arial workbook styles to {count} embedded chart workbooks")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
