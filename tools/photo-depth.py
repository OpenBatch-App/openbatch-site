"""Makes the depth maps for the moving photographs: the Speaking page and home page (field-photos/), and the top of OpenNews.
A depth map is a small grey picture: light is near, dark is far. The photographs themselves are never changed.
Model: Depth Anything V2 Small (Apache-2.0, https://github.com/DepthAnything/Depth-Anything-V2), ONNX copy from
https://huggingface.co/onnx-community/depth-anything-v2-small (onnx/model.onnx). It is only needed here, not on the site.
Run: pip install onnxruntime numpy opencv-python-headless; python3 tools/photo-depth.py path/to/model.onnx
For OpenNews, after tools/opennews-masthead.mjs: python3 tools/photo-depth.py path/to/model.onnx opennews [id ...]"""
import json, os, sys, cv2, numpy as np, onnxruntime as ort
net = ort.InferenceSession(sys.argv[1])
if sys.argv[2:3] == ['opennews']:
    # these have cables, railings and bars that tear or bend when near and far move too far apart: softer maps, and less depth ("depth" in the list, 1 is the most)
    depth = {p['id']: p.get('depth', .7) for p in json.load(open('src/_data/opennewsPhotos.json'))}
    names = sys.argv[3:] or list(depth)
    source, out, soft = 'opennews/masthead/{}-color-2000.webp', 'opennews/masthead/depth', 6
else:
    names, source, out = ['pe-blendplant', 'pe-screeding', 'pe-specimens', 'pe-completed'], 'img/{}.jpg', 'field-photos/depth'
    depth, soft = {}, 1.6
os.makedirs(out, exist_ok=True)
for name in names:
    img = cv2.cvtColor(cv2.imread(source.format(name)), cv2.COLOR_BGR2RGB)
    h, w = img.shape[:2]
    k = 770 / max(h, w)
    size = (round(w * k / 14) * 14, round(h * k / 14) * 14)
    x = cv2.resize(img, size, interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    x = ((x - [.485, .456, .406]) / [.229, .224, .225]).astype(np.float32).transpose(2, 0, 1)[None]
    d = net.run(None, {net.get_inputs()[0].name: x})[0].squeeze()
    lo, hi = np.percentile(d, [.5, 99.5])
    d = (np.clip((d - lo) / (hi - lo), 0, 1) ** .8 * 255).astype(np.uint8)
    d = cv2.resize(d, (round(w * 640 / max(h, w)), round(h * 640 / max(h, w))), interpolation=cv2.INTER_AREA)
    # near things grow by a pixel or two, so their edges don't smear when the view moves
    d = cv2.GaussianBlur(cv2.dilate(d, np.ones((5, 5), np.uint8)), (0, 0), soft)
    if name in depth:
        d = (127.5 + (d - 127.5) * depth[name]).astype(np.uint8)
    cv2.imwrite(f'{out}/{name}.webp', d, [cv2.IMWRITE_WEBP_QUALITY, 82])
    print(name, d.shape)
