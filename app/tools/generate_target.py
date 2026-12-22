"""
Ģenerē ArUco mērķus (līdz 4 šāvējiem) un atsevišķos marķierus.
Katram šāvējam ir savs 4 ArUco kodu komplekts, lai vienā kamerā varētu
atšķirt vairākus mērķus.

Nepieciešams: pip install opencv-python pillow
Palaišana:    python tools/generate_target.py
"""
from pathlib import Path
import base64, io
import cv2
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / "targets"
OUT.mkdir(exist_ok=True)

DICT_NAME = "DICT_4X4_250"

# Jāsakrīt ar src/config.js -> TARGET_CONFIG.targets
# Katram mērķim UNIKĀLS ID komplekts (drošs risinājums vairākiem mērķiem).
TARGETS = [
    {"name": "Mērķis 1", "ids": {"TL": 10, "TR": 20, "BR": 30, "BL": 40}},
    {"name": "Mērķis 2", "ids": {"TL": 50, "TR": 60, "BR": 70, "BL": 80}},
    {"name": "Mērķis 3", "ids": {"TL": 90, "TR": 100, "BR": 110, "BL": 120}},
    {"name": "Mērķis 4", "ids": {"TL": 130, "TR": 140, "BR": 150, "BL": 160}},
]

W_MM, H_MM = 210, 297
MARGIN_MM = 12
MARKER_MM = 35
PADDING_MM = 4

# Brenda attēls (PNG). Norādi ceļu, lai to iekļautu mērķī, vai atstāj None.
BRAND_IMAGE = None
BRAND_W_MM, BRAND_H_MM = 55, 16

dictionary = cv2.aruco.getPredefinedDictionary(getattr(cv2.aruco, DICT_NAME))


def make_marker(marker_id, pixels=800):
    return cv2.aruco.generateImageMarker(dictionary, marker_id, pixels, borderBits=1)


def png_b64(arr):
    im = Image.fromarray(arr)
    bio = io.BytesIO()
    im.save(bio, format="PNG")
    return base64.b64encode(bio.getvalue()).decode("ascii")


pos_xy = {
    "TL": (MARGIN_MM, MARGIN_MM),
    "TR": (W_MM - MARGIN_MM - MARKER_MM, MARGIN_MM),
    "BR": (W_MM - MARGIN_MM - MARKER_MM, H_MM - MARGIN_MM - MARKER_MM),
    "BL": (MARGIN_MM, H_MM - MARGIN_MM - MARKER_MM),
}
# Kalibrācija balstās uz marķieru ĀRĒJIEM stūriem (rāmis = lapa - 2*malu).
frame_x0, frame_y0 = MARGIN_MM, MARGIN_MM
frame_w = W_MM - 2 * MARGIN_MM   # 186 mm
frame_h = H_MM - 2 * MARGIN_MM   # 273 mm
cx, cy = W_MM / 2, H_MM / 2
ring_step = frame_w * 0.045      # jāsakrīt ar config.ringStep


def build_target(target):
    ids = target["ids"]
    markers = {pos: make_marker(mid) for pos, mid in ids.items()}

    # Atsevišķie marķieru PNG.
    for pos, mid in ids.items():
        Image.fromarray(markers[pos]).save(OUT / f"aruco_{DICT_NAME.lower()}_id{mid}_{pos}.png")

    images = []
    for key, (x, y) in pos_xy.items():
        images.append(f'<rect x="{x-PADDING_MM}" y="{y-PADDING_MM}" width="{MARKER_MM+PADDING_MM*2}" height="{MARKER_MM+PADDING_MM*2}" fill="#ffffff"/>')
        images.append(f'<image x="{x}" y="{y}" width="{MARKER_MM}" height="{MARKER_MM}" href="data:image/png;base64,{png_b64(markers[key])}"/>')
        images.append(f'<text x="{x+MARKER_MM/2}" y="{y+MARKER_MM+7}" font-size="4" font-family="Arial" fill="#555" text-anchor="middle">{key} ID {ids[key]}</text>')

    rings = []
    for k in range(10, 0, -1):
        stroke = "#f0f0f0" if k <= 4 else "#1b1b1b"
        rings.append(f'<circle cx="{cx}" cy="{cy}" r="{ring_step*k}" fill="none" stroke="{stroke}" stroke-width="0.5"/>')
    numbers = []
    fs = ring_step * 0.62
    for s in range(1, 10):
        r = ring_step * ((10 - s) + 0.5)
        fill = "#f0f0f0" if s >= 7 else "#1b1b1b"
        numbers.append(f'<text x="{cx-r}" y="{cy+fs*0.35}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="{fs}" fill="{fill}">{s}</text>')
        numbers.append(f'<text x="{cx+r}" y="{cy+fs*0.35}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="{fs}" fill="{fill}">{s}</text>')
    numbers.append(f'<text x="{cx}" y="{cy+fs*0.35}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="{fs}" fill="#f0f0f0">X</text>')

    id_str = f"TL={ids['TL']}, TR={ids['TR']}, BR={ids['BR']}, BL={ids['BL']}"

    # Brenda attēls (PNG) augšā centrā vai vietturis.
    brand_x = (W_MM - BRAND_W_MM) / 2
    if BRAND_IMAGE:
        b64 = base64.b64encode(Path(BRAND_IMAGE).read_bytes()).decode("ascii")
        brand = f'<image x="{brand_x}" y="26" width="{BRAND_W_MM}" height="{BRAND_H_MM}" preserveAspectRatio="xMidYMid meet" href="data:image/png;base64,{b64}"/>'
    else:
        brand = (f'<rect x="{brand_x}" y="26" width="{BRAND_W_MM}" height="{BRAND_H_MM}" rx="1.5" fill="none" stroke="#bbb" stroke-width="0.5" stroke-dasharray="2 2"/>'
                 f'<text x="{W_MM/2}" y="{26+BRAND_H_MM/2+1}" text-anchor="middle" font-family="Arial" font-size="3" fill="#bbb">Brenda logo (PNG)</text>')

    svg = f"""<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="{W_MM}mm" height="{H_MM}mm" viewBox="0 0 {W_MM} {H_MM}">
  <rect width="{W_MM}" height="{H_MM}" fill="#c0c0c0"/>
  <rect x="{frame_x0}" y="{frame_y0}" width="{frame_w}" height="{frame_h}" fill="none" stroke="#777" stroke-width="0.3" stroke-dasharray="2 2"/>
  <text x="{W_MM/2}" y="14" text-anchor="middle" font-family="Arial" font-size="5.0" fill="#222">ŠAUŠANAS SIMULATORS — {target['name'].upper()}</text>
  <text x="{W_MM/2}" y="20" text-anchor="middle" font-family="Arial" font-size="3.2" fill="#444">ArUco {DICT_NAME}; {id_str}</text>
  {brand}
  {''.join(images)}
  <circle cx="{cx}" cy="{cy}" r="{ring_step*4}" fill="#2b2b2b"/>
  {''.join(rings)}
  {''.join(numbers)}
  <text x="{W_MM/2}" y="{H_MM-7}" text-anchor="middle" font-family="Arial" font-size="3.0" fill="#444">Ārējais rāmis: {frame_w:.0f} × {frame_h:.0f} mm. Drukāt 100% mērogā (A4).</text>
</svg>"""
    fname = "target_A4_" + "_".join(str(ids[p]) for p in ("TL", "TR", "BR", "BL")) + ".svg"
    (OUT / fname).write_text(svg, encoding="utf-8")
    return fname


made = [build_target(t) for t in TARGETS]
print("Gatavs:", OUT)
for f in made:
    print("  -", f)
