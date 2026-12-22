import re, sys, json
import numpy as np, cv2
src = open(sys.argv[1], encoding='utf8').read()
bits = {int(a): np.array(json.loads(b)) for a, b in re.findall(r'^\s+(\d+):(\[\[.*?\]\])', src, re.M)}
D = cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_250)
allb = []
for i in range(250):
    img = cv2.aruco.generateImageMarker(D, i, 6)
    allb.append((img[1:5, 1:5] > 0).astype(int))
for i, b in bits.items():
    ham = min(((np.rot90(allb[j], r) != b).sum(), j, r) for j in range(250) for r in range(4))
    print(i, 'atšķiras no OpenCV biti:', int((allb[i] != b).sum()), 'tuvākais (attālums,ID,rot):', tuple(map(int, ham)))
print('maxCorrectionBits', D.maxCorrectionBits)
for p in sys.argv[2:]:
    im = cv2.imread(p)
    d = cv2.aruco.ArucoDetector(D)
    c, ids, _ = d.detectMarkers(im)
    print(p.split('/')[-1], im.shape, sorted(int(x) for x in ids.ravel()) if ids is not None else None)
