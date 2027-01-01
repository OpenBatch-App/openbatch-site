"""Makes the picture of each OpenMap project's site from above: map/aerial/<id>.webp and map/aerial/aerial.json.

  python3 tools/map-aerials.py            the projects that have no picture yet
  python3 tools/map-aerials.py --all      every project, for example when newer photos come out
  python3 tools/map-aerials.py <id> ...   only these

The photos are public domain, from the USDA National Agriculture Imagery Program, which flies each state every two
or three years. This takes the newest one in the copy that Microsoft Planetary Computer keeps. Ground heights come from
the U.S. Geological Survey. Look at each new picture before publishing it. Needs Pillow and a connection.
"""
import csv, io, json, math, pathlib, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'map/aerial'
PHOTOS = 'https://planetarycomputer.microsoft.com/api/'
HEIGHT = 'https://epqs.nationalmap.gov/v1/json?'
SIZE = (720, 480)
WIDE = {'exact': 360, 'approximate': 900}  # meters across the picture
WIDER = {'Highway paving': 1500, 'Industrial building': 700}


def get(url, **q):
    for wait in (2, 5, None):
        try:
            with urllib.request.urlopen(url + urllib.parse.urlencode(q), timeout=40) as r:
                return r.read()
        except OSError:
            if wait is None:
                raise
            time.sleep(wait)


def picture(p):
    lat, lon = float(p['lat']), float(p['lon'])
    wide = WIDER.get(p['type'], WIDE[p['pin']])
    dx = wide / 2 / (111320 * math.cos(math.radians(lat)))
    dy = wide / 2 * SIZE[1] / SIZE[0] / 111320
    box = (lon - dx, lat - dy, lon + dx, lat + dy)
    found = json.loads(get(PHOTOS + 'stac/v1/search?', collections='naip', bbox=','.join(map(str, box)), limit=60))['features']
    # The photos come in tiles. Lay the newest year's tiles together, the one that holds the site on top.
    newest = max(f['properties']['datetime'][:4] for f in found)
    near = lambda f: abs((f['bbox'][0] + f['bbox'][2]) / 2 - lon) + abs((f['bbox'][1] + f['bbox'][3]) / 2 - lat)
    tiles = sorted((f for f in found if f['properties']['datetime'][:4] == newest), key=near)
    done = None
    for f in tiles:
        raw = get(f"{PHOTOS}data/v1/item/bbox/{','.join(f'{v:.6f}' for v in box)}/{SIZE[0]}x{SIZE[1]}.png?", collection='naip',
                  item=f['id'], assets='image', asset_bidx='image|1,2,3')
        layer = Image.open(io.BytesIO(raw)).convert('RGBA')
        done = layer if done is None else Image.alpha_composite(layer, done)
        if done.getchannel('A').getextrema()[0] == 255:
            break
    gaps = done.getchannel('A').getextrema()[0] < 255
    done.convert('RGB').save(OUT / f"{p['id']}.webp", quality=80, method=6)
    ground = float(json.loads(get(HEIGHT, x=lon, y=lat, wkid=4326, units='Meters', includeDate='false'))['value'])
    return {'taken': tiles[0]['properties']['datetime'][:7], 'wide': wide, 'ground': round(ground)}, gaps


OUT.mkdir(exist_ok=True)
index = OUT / 'aerial.json'
have = json.loads(index.read_text()) if index.exists() else {}
projects = {r['id']: r for r in csv.DictReader(open(ROOT / 'map/locations.csv', encoding='utf-8')) if r['layer'] == 'projects'}
args = sys.argv[1:]
wanted = list(projects) if '--all' in args else args or [i for i in projects if i not in have]


def one(i):
    try:
        have[i], gaps = picture(projects[i])
        print(i, have[i], '  PART OF THIS PICTURE IS EMPTY' if gaps else '', flush=True)
    except Exception as e:
        print(i, 'FAILED:', e, flush=True)
        return i


with ThreadPoolExecutor(6) as pool:
    failed = [i for i in pool.map(one, wanted) if i]
index.write_text('{\n' + ',\n'.join(f'  {json.dumps(i)}: {json.dumps(have[i])}' for i in projects if i in have) + '\n}\n')
sys.exit(f'Run it again for: {" ".join(failed)}' if failed else 0)
