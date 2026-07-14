#!/usr/bin/env python3
"""
Generate a Microsoft Visio (.vsdx) file from a DiagramSpec JSON.

Uses python-vsdx. Loads the bundled media.vsdx template which contains
example shapes (rectangle, circle, straight connector), copies them,
positions/resizes/recolors them, and connects with dynamic connectors.

For non-rectangular shapes (diamond, hexagon, triangle, parallelogram,
shield, cylinder, cloud), we inject custom Visio Geometry formulas via
the Shape's cells so Visio renders the correct silhouette.

Coordinate system notes:
- Our spec uses px with top-left origin (y down).
- python-vsdx Shape.x/y is the CENTER of the shape (in inches).
- Visio y axis goes UP from bottom. So center_y_inch = (canvas_h - top - h/2) / 96.

Usage:
    python3 vsdx_gen.py <input.json> <output.vsdx>
"""

import argparse
import json
import math
import os
import shutil
import sys
from typing import Dict, List, Tuple, Optional

try:
    from vsdx import VisioFile, Shape, Page
except ImportError:
    print("ERROR: python-vsdx not installed. Run: pip install vsdx", file=sys.stderr)
    sys.exit(1)


TEMPLATE_PATH = "/home/z/.venv/lib/python3.12/site-packages/vsdx/media/media.vsdx"
PIXELS_PER_INCH = 96.0


# ─── Color helpers ─────────────────────────────────────────────────────
def _hex_to_rgb(h: str) -> Tuple[int, int, int]:
    h = (h or "").lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        return (255, 255, 255)
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def _rgb_to_visio(rgb: Tuple[int, int, int]) -> str:
    r, g, b = rgb
    return f"RGB({r},{g},{b})"


# ─── Shape kind mapping ───────────────────────────────────────────────
# Maps our internal shape types to Visio base + custom geometry
SHAPE_TYPES = {
    "rect":          ("rect",     None),
    "cylinder":      ("rect",     "cylinder"),
    "cloud":         ("ellipse",  None),
    "circle":        ("ellipse",  None),
    "diamond":       ("rect",     "diamond"),
    "hexagon":       ("rect",     "hexagon"),
    "shield":        ("ellipse",  "shield"),
    "triangle":      ("rect",     "triangle"),
    "parallelogram": ("rect",     "parallelogram"),
}


# ─── Custom geometry formulas (in Visio's local coordinate system) ────
# Visio shapes use a local coord system: (0,0) to (Width, Height).
# We define geometry by setting Geo1..GeoN cells via set_cell_value.

def _apply_geometry(shape: Shape, kind: str):
    """Apply custom geometry by setting the Visio Geometry cells."""
    if kind is None:
        return  # use the template's native geometry

    try:
        if kind == "diamond":
            # 4 vertices: top, right, bottom, left
            _set_geometry(shape, [
                ("0", "Height*0.5"),    # top center
                ("Width*0.5", "Height"), # right center
                ("Width", "Height*0.5"), # bottom center
                ("Width*0.5", "0"),      # left center
            ])
        elif kind == "hexagon":
            # 6 vertices
            _set_geometry(shape, [
                ("Width*0.15", "0"),
                ("Width*0.85", "0"),
                ("Width", "Height*0.5"),
                ("Width*0.85", "Height"),
                ("Width*0.15", "Height"),
                ("0", "Height*0.5"),
            ])
        elif kind == "triangle":
            # 3 vertices: top center, bottom right, bottom left
            _set_geometry(shape, [
                ("Width*0.5", "Height"),
                ("Width", "0"),
                ("0", "0"),
            ])
        elif kind == "parallelogram":
            sk = "Width*0.18"
            _set_geometry(shape, [
                (sk, "0"),
                ("Width", "0"),
                (f"Width-{sk}", "Height"),
                ("0", "Height"),
            ])
        elif kind == "shield":
            # Approx shield with 8 vertices
            _set_geometry(shape, [
                ("Width*0.5", "Height"),
                ("Width", "Height*0.78"),
                ("Width", "Height*0.45"),
                ("Width*0.95", "Height*0.15"),
                ("Width*0.5", "0"),
                ("Width*0.05", "Height*0.15"),
                ("0", "Height*0.45"),
                ("0", "Height*0.78"),
            ])
        elif kind == "cylinder":
            # Cylinder: rectangle with top/bottom ellipse hints
            # We'll just use rect with rounded corners for simplicity in Visio
            try:
                shape.set_cell_value("Rounding", "Height*0.1")
            except Exception:
                pass
    except Exception as e:
        print(f"Geometry apply warn ({kind}): {e}", file=sys.stderr)


def _set_geometry(shape: Shape, vertices: List[Tuple[str, str]]):
    """Set the Geo1 section with the given vertices (X, Y formulas in local coords)."""
    # We need to manipulate the XML directly since python-vsdx doesn't expose
    # high-level geometry APIs. Each vertex becomes a Geo row with X, Y cells.
    try:
        from vsdx.shapes import Cell
        # Ensure Geometry1 section exists
        # python-vsdx's set_cell_value will create cells if missing in some cases,
        # but for geometry sections we need to add the Section element manually.
        _ensure_geometry_section(shape, len(vertices))
        for i, (x_formula, y_formula) in enumerate(vertices):
            row_idx = i + 1  # 1-based
            try:
                shape.set_cell_value(f"Geometry1.X{row_idx}", x_formula)
                shape.set_cell_value(f"Geometry1.Y{row_idx}", y_formula)
            except Exception:
                pass
        # Set the geometry type to Polyline (1) for path-based, or LineTo (2)
        try:
            shape.set_cell_value("Geometry1.GeometryType", "1")  # 1 = Polyline
        except Exception:
            pass
    except Exception as e:
        print(f"Set geometry warn: {e}", file=sys.stderr)


def _ensure_geometry_section(shape: Shape, vertex_count: int):
    """Ensure the shape XML has a Geometry1 section with the needed rows."""
    import xml.etree.ElementTree as ET
    # Access the underlying XML element
    xml_elem = shape.xml
    ns = "http://schemas.microsoft.com/office/visio/2012/main"
    # Find existing Geometry1
    geo = xml_elem.find(f"{{{ns}}}Section[@N='Geometry1']")
    if geo is None:
        # Create it
        geo = ET.SubElement(xml_elem, f"{{{ns}}}Section")
        geo.set("N", "Geometry1")
    # Remove existing rows
    for row in list(geo):
        geo.remove(row)
    # Add rows: first row is MoveTo (type 0), subsequent are LineTo (type 1)
    for i in range(vertex_count):
        row = ET.SubElement(geo, f"{{{ns}}}Row")
        row.set("T", "MoveTo" if i == 0 else "LineTo")
        # Add X and Y cells
        x_cell = ET.SubElement(row, f"{{{ns}}}Cell")
        x_cell.set("N", "X")
        y_cell = ET.SubElement(row, f"{{{ns}}}Cell")
        y_cell.set("N", "Y")
    # Set the shape's XML back
    shape.xml = xml_elem


# ─── Coordinate conversion ────────────────────────────────────────────
def px_to_in(px: float) -> float:
    return px / PIXELS_PER_INCH


def top_left_to_center_in(x_px: float, y_px: float, w_px: float, h_px: float, canvas_h_px: float) -> Tuple[float, float]:
    cx_px = x_px + w_px / 2
    cy_px = canvas_h_px - (y_px + h_px / 2)
    return (px_to_in(cx_px), px_to_in(cy_px))


# ─── Main generator ────────────────────────────────────────────────────
def generate(spec: Dict, out_path: str):
    title = spec.get("title", "Diagram")
    canvas_w_px = max(spec.get("width", 1400), 800)
    canvas_h_px = max(spec.get("height", 900), 600)

    work_path = out_path + ".tmp.vsdx"
    shutil.copy(TEMPLATE_PATH, work_path)
    visio = VisioFile(work_path)

    try:
        page = visio.pages[0]
    except Exception:
        page = visio.add_page()

    try:
        page.name = title[:60]
    except Exception:
        pass

    try:
        page.width = px_to_in(canvas_w_px)
        page.height = px_to_in(canvas_h_px)
    except Exception:
        pass

    rect_template = None
    ellipse_template = None
    connector_template = None

    for s in page.child_shapes:
        text = (s.text or "").strip().upper()
        if text == "RECTANGLE" and rect_template is None:
            rect_template = s
        elif text == "CONNECTED_SHAPE" and rect_template is None:
            rect_template = s
        elif text == "CIRCLE" and ellipse_template is None:
            ellipse_template = s
        elif text == "STRAIGHT_CONNECTOR" and connector_template is None:
            connector_template = s

    if connector_template is None:
        for mp in visio.master_pages:
            for s in mp.child_shapes:
                connector_template = connector_template or s

    templates_to_remove = list(page.child_shapes)

    # Title banner
    if rect_template is not None:
        try:
            banner = rect_template.copy(page)
            banner.width = px_to_in(canvas_w_px)
            banner.height = px_to_in(50)
            banner.x = px_to_in(canvas_w_px / 2)
            banner.y = px_to_in(canvas_h_px - 25)
            banner.text = title
            banner.fill_color = _rgb_to_visio(_hex_to_rgb("#2F5597"))
            banner.line_color = _rgb_to_visio(_hex_to_rgb("#2F5597"))
        except Exception as e:
            print(f"Banner warn: {e}", file=sys.stderr)

    # Build shapes
    created_shapes: Dict[str, Shape] = {}
    for node in spec.get("nodes", []):
        shape_kind, geom_kind = SHAPE_TYPES.get(node.get("shape_id", ""), ("rect", None))
        template = ellipse_template if shape_kind == "ellipse" else rect_template
        if template is None:
            continue

        try:
            s = template.copy(page)
        except Exception as e:
            print(f"Copy failed for node {node.get('id')}: {e}", file=sys.stderr)
            continue

        cx_in, cy_in = top_left_to_center_in(
            node["x"], node["y"], node["width"], node["height"], canvas_h_px
        )
        try:
            s.x = cx_in
            s.y = cy_in
            s.width = px_to_in(node["width"])
            s.height = px_to_in(node["height"])
        except Exception as e:
            print(f"Pos failed for node {node.get('id')}: {e}", file=sys.stderr)

        # Apply custom geometry (diamond/hexagon/triangle/parallelogram/shield/cylinder)
        if geom_kind:
            _apply_geometry(s, geom_kind)

        # Text
        label = node.get("label", "")
        sublabel = node.get("sublabel", "")
        try:
            text = label if not sublabel else f"{label}\n{sublabel}"
            s.text = text
        except Exception:
            pass

        # Colors
        fill_hex = node.get("fill", "#D6E5F4")
        stroke_hex = node.get("stroke", "#2F5597")
        try:
            s.fill_color = _rgb_to_visio(_hex_to_rgb(fill_hex))
        except Exception:
            pass
        try:
            s.line_color = _rgb_to_visio(_hex_to_rgb(stroke_hex))
        except Exception:
            pass
        try:
            s.line_weight = 1.0
        except Exception:
            pass

        created_shapes[node["id"]] = s

    # Connectors
    for edge in spec.get("edges", []):
        src = created_shapes.get(edge["source"])
        tgt = created_shapes.get(edge["target"])
        if not src or not tgt or connector_template is None:
            continue
        try:
            conn = connector_template.copy(page)
        except Exception:
            continue
        try:
            conn.begin_x = src.x
            conn.begin_y = src.y
            conn.end_x = tgt.x
            conn.end_y = tgt.y
        except Exception as e:
            print(f"Connector endpoints warn: {e}", file=sys.stderr)

        lbl = edge.get("label", "")
        if lbl:
            try:
                conn.text = lbl
            except Exception:
                pass

        color_hex = edge.get("color", "#404040")
        try:
            conn.line_color = _rgb_to_visio(_hex_to_rgb(color_hex))
        except Exception:
            pass

        kind = edge.get("kind", "solid")
        if kind in ("dashed", "dotted"):
            try:
                conn.set_cell_value("LinePattern", "2" if kind == "dashed" else "3")
            except Exception:
                pass

        target_end = edge.get("targetEnd", "arrow")
        source_end = edge.get("sourceEnd", "none")
        end_map = {"none": "0", "arrow": "1", "open-arrow": "13", "diamond": "6"}
        try:
            conn.set_cell_value("EndArrow", end_map.get(target_end, "1"))
            conn.set_cell_value("BeginArrow", end_map.get(source_end, "0"))
        except Exception:
            pass

    for s in templates_to_remove:
        try:
            s.remove()
        except Exception:
            pass

    out_dir = os.path.dirname(out_path)
    if out_dir and not os.path.exists(out_dir):
        os.makedirs(out_dir, exist_ok=True)
    visio.save_vsdx(out_path)
    visio.close_vsdx()

    try:
        if os.path.exists(work_path):
            os.remove(work_path)
    except Exception:
        pass

    print(f"VSDX written to {out_path}", file=sys.stderr)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input", help="Path to DiagramSpec JSON")
    ap.add_argument("output", help="Output .vsdx path")
    args = ap.parse_args()

    with open(args.input) as f:
        spec = json.load(f)
    generate(spec, args.output)


if __name__ == "__main__":
    main()
