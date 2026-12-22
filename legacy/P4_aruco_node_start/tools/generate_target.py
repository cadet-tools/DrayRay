"""
Ģenerē ArUco mērķi un atsevišķos marķierus.
Nepieciešams: pip install opencv-python pillow
"""
from pathlib import Path
import base64, io
import cv2
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / "targets"
OUT.mkdir(exist_ok=True)

DICT_NAME = "DICT_4X4_50"
IDS = {"TL": 10, "TR": 20, "BR": 30, "BL": 40}

W_MM, H_MM = 210, 297
MARGIN_MM = 12
MARKER_MM = 35
PADDING_MM = 4

dictionary = cv2.aruco.getPredefinedDictionary(getattr(cv2.aruco, DICT_NAME))

def make_marker(marker_id, pixels=800):
    return cv2.aruco.generateImageMarker(dictionary, marker_id, pixels, borderBits=1)

markers = {pos: make_marker(marker_id) for pos, marker_id in IDS.items()}

for pos, marker_id in IDS.items():
    Image.fromarray(markers[pos]).save(OUT / f"aruco_{DICT_NAME.lower()}_id{marker_id}_{pos}.png")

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
centers = {k: (x + MARKER_MM / 2, y + MARKER_MM / 2) for k, (x, y) in pos_xy.items()}
cal_w = centers["TR"][0] - centers["TL"][0]
cal_h = centers["BL"][1] - centers["TL"][1]
cx = (centers["TL"][0] + centers["TR"][0]) / 2
cy = (centers["TL"][1] + centers["BL"][1]) / 2
ring_step = cal_w * 0.045

images = []
for key, (x, y) in pos_xy.items():
    images.append(f'<rect x="{x-PADDING_MM}" y="{y-PADDING_MM}" width="{MARKER_MM+PADDING_MM*2}" height="{MARKER_MM+PADDING_MM*2}" fill="#ffffff"/>')
    images.append(f'<image x="{x}" y="{y}" width="{MARKER_MM}" height="{MARKER_MM}" href="data:image/png;base64,{png_b64(markers[key])}"/>')
    images.append(f'<text x="{x+MARKER_MM/2}" y="{y+MARKER_MM+7}" font-size="4" font-family="Arial" fill="#555" text-anchor="middle">{key} ID {IDS[key]}</text>')

rings = []
for k in range(10, 0, -1):
    rings.append(f'<circle cx="{cx}" cy="{cy}" r="{ring_step*k}" fill="none" stroke="#25282b" stroke-width="0.55"/>')

svg = f"""<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="{W_MM}mm" height="{H_MM}mm" viewBox="0 0 {W_MM} {H_MM}">
  <rect width="{W_MM}" height="{H_MM}" fill="#d7dadd"/>
  <text x="{W_MM/2}" y="18" text-anchor="middle" font-family="Arial" font-size="5.2" fill="#222">ŠAUŠANAS SIMULATORA MĒRĶIS</text>
  <text x="{W_MM/2}" y="24" text-anchor="middle" font-family="Arial" font-size="3.4" fill="#555">ArUco {DICT_NAME}; TL={IDS['TL']}, TR={IDS['TR']}, BR={IDS['BR']}, BL={IDS['BL']}</text>
  {''.join(images)}
  {''.join(rings)}
  <circle cx="{cx}" cy="{cy}" r="{ring_step*4}" fill="#8e9294" opacity="0.9"/>
  <circle cx="{cx}" cy="{cy}" r="{ring_step*2}" fill="none" stroke="#e5e5e5" stroke-width="0.5"/>
  <circle cx="{cx}" cy="{cy}" r="{ring_step}" fill="none" stroke="#e5e5e5" stroke-width="0.5"/>
  <text x="{W_MM/2}" y="{H_MM-8}" text-anchor="middle" font-family="Arial" font-size="3.2" fill="#555">Kalibrācijas platums: {cal_w:.1f} mm ({cal_w/10:.1f} cm). Drukāt 100% mērogā.</text>
</svg>"""
(OUT / "target_A4_aruco_4x4_50_ids_10_20_30_40.svg").write_text(svg, encoding="utf-8")
print("Gatavs:", OUT)
