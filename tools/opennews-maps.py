#!/usr/bin/env python3
"""Makes the street map beside each OpenNews story: opennews/maps/<lat>_<lon>.webp

    pip install pyarrow fsspec aiohttp shapely
    python3 tools/opennews-maps.py                 the story places that have no map yet
    python3 tools/opennews-maps.py --all           every place, for example with newer map data
    python3 tools/opennews-maps.py 29.62_-95.56    only these
    OPENNEWS_FILE=drafts.json ... --out <folder>   private drafts, kept out of this repository

Look at each new map before publishing it. One place takes about a minute. The pictures are saved here, so readers
load no map code and visit no other site. tools/opennews-map-draw.cjs holds the colors and draws them in Chrome.
A place with "wide": true is a whole state, and gets a map about 430 miles across.

Data: Overture Maps Foundation, OpenStreetMap contributors (ODbL). The credit under each map must stay.
"""
import argparse, concurrent.futures as cf, gc, importlib.util, json, os, pathlib, subprocess, tempfile
import fsspec, pyarrow as pa, pyarrow.compute as pc, pyarrow.parquet as pq, shapely

ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('basemap', ROOT / 'tools/build-basemap.py')
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)  # shares its list of files, themes and columns
base.THEMES['land_cover'] = 'base'
COLUMNS = {**base.COLUMNS, 'land_cover': ['geometry', 'bbox', 'subtype']}
ROADS, FAR_ROADS = {'motorway', 'trunk', 'primary', 'secondary', 'tertiary'}, {'motorway', 'trunk'}
NEAR, WIDE = (.19, .13), (4.3, 2.5)  # degrees from the pin to the edges, a little more than the picture shows
KINDS = ['land_cover', 'land_use', 'water', 'segment', 'division_boundary', 'division']

key = lambda p: '_'.join(str(p[k]).removesuffix('.0') for k in ('lat', 'lon'))  # as JavaScript writes them
name = lambda p: '' if p.get('wide') else p['name'].split(',')[0].removeprefix('Near ')


def box(p):
    dx, dy = WIDE if p.get('wide') else NEAR
    return p['lon'] - dx, p['lat'] - dy, p['lon'] + dx, p['lat'] + dy


def touching(t, b):
    v = lambda n: pc.struct_field(t['bbox'].combine_chunks(), n)
    return pc.and_(pc.and_(pc.less_equal(v('xmin'), b[2]), pc.greater_equal(v('xmax'), b[0])),
                   pc.and_(pc.less_equal(v('ymin'), b[3]), pc.greater_equal(v('ymax'), b[1])))


def wanted(t, kind, p):
    """The rows a map of this place can show."""
    keep, has = touching(t, box(p)), lambda c, values: pc.fill_null(pc.is_in(t[c].combine_chunks(), pa.array(sorted(values))), False)
    if kind == 'segment':
        return pc.and_(keep, has('class', FAR_ROADS if p.get('wide') else ROADS))
    if kind == 'division' and p.get('wide'):
        return pc.and_(keep, pc.fill_null(pc.greater(t['population'].combine_chunks(), 60000), False))
    if kind in ('water', 'land_use', 'land_cover'):
        v = lambda n: pc.struct_field(t['bbox'].combine_chunks(), n)
        big = pc.greater(pc.multiply(pc.subtract(v('xmax'), v('xmin')), pc.subtract(v('ymax'), v('ymin'))), .02 if p.get('wide') else 2e-5)
        return pc.and_(keep, big if p.get('wide') or kind != 'water' else pc.or_(big, has('class', {'river'})))
    return keep


def fetch(release, kind, places):
    """Downloads only the blocks of the worldwide files that touch these places, a few at a time."""
    fs = fsspec.filesystem('https')

    def blocks(name):
        f = pq.ParquetFile(fs.open(base.BUCKET + name, block_size=2**20))
        meta, out = f.metadata, []
        col = {meta.row_group(0).column(i).path_in_schema: i for i in range(meta.num_columns)}
        for g in range(meta.num_row_groups):
            stat = lambda n: meta.row_group(g).column(col['bbox.' + n]).statistics
            x0, x1, y0, y1 = stat('xmin').min, stat('xmax').max, stat('ymin').min, stat('ymax').max
            near = [p for p in places if x0 <= box(p)[2] and x1 >= box(p)[0] and y0 <= box(p)[3] and y1 >= box(p)[1]]
            if near:
                out.append((name, g, near))
        return out

    def read(job):
        t = pq.ParquetFile(fs.open(base.BUCKET + job[0], block_size=2**22)).read_row_group(job[1], columns=COLUMNS[kind])
        return [(key(p), t.filter(wanted(t, kind, p)).combine_chunks()) for p in job[2]]

    with cf.ThreadPoolExecutor(8) as pool:
        jobs = [j for found in pool.map(blocks, base.list_files(release, kind)) for j in found]
    parts = {key(p): [] for p in places}
    for i in range(0, len(jobs), 24):
        with cf.ThreadPoolExecutor(6) as pool:
            for group in pool.map(read, jobs[i:i + 24]):
                for k, t in group:
                    if t.num_rows:
                        parts[k].append(t)
        gc.collect()
    return parts


def shapes(tables, kind, p):
    """The rows as GeoJSON, cut to the picture. Small roads of one class, and a state's highways by number, become one shape, which draws much faster."""
    edge, loose, out, small = shapely.box(*box(p)), .008 if p.get('wide') else .00015, [], {}
    for r in (r for t in tables for r in t.to_pylist()):
        g = shapely.from_wkb(r['geometry'])
        if kind in ('water', 'land_use', 'land_cover') and 'Point' in g.geom_type:
            continue
        g = shapely.intersection(shapely.make_valid(g) if 'Polygon' in g.geom_type else g, edge).simplify(loose)
        if g.is_empty:
            continue
        names = r.get('names') or {}
        d = {'c': r.get('class'), 's': r.get('subtype'), 'n': names.get('primary'), 'en': dict(names.get('common') or []).get('en')}
        if kind == 'segment':
            d['link'] = r.get('subclass') == 'link'
            signs = [s for s in (r.get('routes') or []) if s.get('ref')]
            if signs:
                d.update(ref=signs[0]['ref'].split(';')[0], net=signs[0].get('network') or '')
            if p.get('wide') or d['c'] in ('secondary', 'tertiary'):
                if not (p.get('wide') and d['link']):
                    sign = (d.get('ref'), d.get('net')) if p.get('wide') else (None, None)
                    small.setdefault((d['c'], *sign), []).extend(l for l in shapely.get_parts(g) if l.geom_type == 'LineString')
                continue
        if kind == 'division':
            d['pop'] = r.get('population') or 0
        if kind == 'water' and g.area > (.3 if p.get('wide') else .0015):
            d['big'] = 1
        out.append({'type': 'Feature', 'properties': {k: v for k, v in d.items() if v is not None}, 'geometry': json.loads(shapely.to_geojson(g))})
    for (c, ref, net), lines in small.items():
        joined = shapely.set_precision(shapely.line_merge(shapely.multilinestrings(lines)), 1e-5).simplify(loose)
        out.append({'type': 'Feature', 'properties': {'c': c, **({'ref': ref, 'net': net} if ref else {})}, 'geometry': json.loads(shapely.to_geojson(joined))})
    return {'type': 'FeatureCollection', 'features': out}


def main():
    a = argparse.ArgumentParser()
    a.add_argument('only', nargs='*')
    a.add_argument('--all', action='store_true')
    a.add_argument('--release', default='2026-12-16.0')
    a.add_argument('--out', default=str(ROOT / 'opennews/maps'))
    a = a.parse_args()
    briefs = json.loads(pathlib.Path(os.environ.get('OPENNEWS_FILE', ROOT / 'src/_data/opennewsBriefs.json')).read_text())
    places = {key(b['place']): b['place'] for b in briefs}
    saved = lambda k: (pathlib.Path(a.out) / f'{k}.webp').exists() or (ROOT / f'opennews/maps/{k}.webp').exists()
    todo = [p for k, p in places.items() if (k in a.only if a.only else a.all or not saved(k))]
    print(f'{len(todo)} to draw')
    if not todo:
        return
    with tempfile.TemporaryDirectory() as work:
        cut = {key(p): {'at': [p['lon'], p['lat']], 'name': name(p), 'wide': bool(p.get('wide'))} for p in todo}
        for kind in KINDS:
            parts = fetch(a.release, kind, [p for p in todo if kind != 'land_use' or not p.get('wide')])
            for p in todo:
                cut[key(p)][kind] = shapes(parts.pop(key(p), []), kind, p)
            print(kind, flush=True)
        for k, d in cut.items():
            pathlib.Path(work, f'{k}.json').write_text(json.dumps(d))
        del cut
        subprocess.run(['node', ROOT / 'tools/opennews-map-draw.cjs', work, a.out], check=True)


if __name__ == '__main__':  # a negative longitude looks like an option, so a name such as 29.62_-95.56 is safe but -33.9_151.2 needs "--" before it
    main()
