#!/usr/bin/env python3
"""Build map/basemap.pmtiles, the base map behind /map/, from Overture Maps open data.

    pip install pyarrow fsspec aiohttp shapely tippecanoe
    python3 tools/build-basemap.py [--release 2026-12-16.0] [--work /tmp/basemap]

Water, main roads, county lines and towns for the states in REGIONS, with street
detail only around the larger Pacific Northwest cities and the places OpenMap lists in
the other states (DETAIL below). To add street detail somewhere else, add a box to
DETAIL and run it again with an empty --work folder. Keep the result under 100 MB.

Data: Overture Maps Foundation, OpenStreetMap contributors (ODbL).
"""
import argparse, concurrent.futures as cf, json, os, re, subprocess, urllib.request

import fsspec
import pyarrow as pa
import pyarrow.compute as pc
import pyarrow.parquet as pq
import shapely

BUCKET = "https://overturemaps-us-west-2.s3.amazonaws.com/"
REGIONS = {
    "US-WA": (-124.95, 45.5, -116.9, 49.1), "US-OR": (-124.95, 41.9, -116.4, 46.35), "US-ID": (-117.3, 41.9, -110.9, 49.1),
    "US-MT": (-116.1, 44.3, -103.95, 49.1), "US-UT": (-114.1, 36.95, -109.0, 42.05), "US-NV": (-120.05, 34.95, -114.0, 42.05),
    "US-CA": (-124.5, 32.5, -114.1, 42.05), "US-AK": (-170.0, 54.4, -129.9, 71.5)}
# These states also get rivers and secondary roads outside the DETAIL boxes.
FULL = {"US-WA", "US-OR", "US-ID"}
# Ocean and large lakes only, so the coast doesn't stop at a state's edge.
AROUND = [(-136.0, 28.0, -100.0, 54.4), (-180.0, 50.0, -122.0, 73.0)]
DETAIL = [
    (-123.6, 46.65, -121.4, 49.02),    # Puget Sound
    (-123.4, 43.9, -122.2, 45.95),     # Portland, Salem and Eugene
    (-123.1, 46.0, -122.7, 46.65),     # Longview to Centralia
    (-117.7, 47.45, -116.6, 47.95),    # Spokane and Coeur d'Alene
    (-117.0, 43.35, -116.05, 43.8),    # Boise and Nampa
    (-120.75, 46.05, -118.95, 46.75),  # Yakima and the Tri-Cities
    (-120.5, 47.3, -120.1, 47.55),     # Wenatchee
    (-121.5, 43.95, -121.05, 44.35),   # Bend and Redmond
    (-123.45, 42.1, -122.7, 42.55),    # Medford and Grants Pass
    (-112.6, 42.8, -111.7, 43.9),      # Pocatello, Idaho Falls and Rexburg
    (-114.65, 42.45, -114.3, 42.75),   # Twin Falls
    (-117.15, 46.3, -116.9, 46.8),     # Lewiston, Clarkston, Pullman and Moscow
    (-112.25, 40.2, -111.6, 41.35),    # Salt Lake City, Ogden and Provo
    (-112.0, 39.75, -111.6, 40.2),     # Payson and Mona
    (-112.25, 41.6, -111.75, 41.8),    # Logan and Tremonton
    (-112.15, 46.45, -111.85, 46.7),   # Helena
    (-114.25, 46.2, -114.1, 46.35),    # Hamilton
    (-111.3, 45.6, -110.95, 45.8),     # Bozeman
    (-115.34, 36.0, -115.05, 36.25),   # Las Vegas
    (-119.95, 39.4, -119.65, 39.65),   # Reno
    (-122.53, 37.7, -122.35, 37.83),   # San Francisco
    (-122.05, 37.25, -121.75, 37.45),  # San Jose
    (-118.35, 33.72, -118.1, 34.1),    # Los Angeles and Long Beach
    (-117.9, 33.6, -117.7, 33.75),     # Irvine
    (-117.25, 32.65, -117.02, 33.0),   # San Diego
    (-121.6, 38.5, -121.35, 38.65),    # Sacramento
    (-150.05, 61.05, -149.7, 61.25),   # Anchorage
    (-149.55, 61.52, -149.0, 61.65),   # Wasilla and Palmer
    (-151.35, 60.45, -151.0, 60.75),   # Kenai and Nikiski
    (-147.9, 64.7, -147.2, 64.9),      # Fairbanks and North Pole
]

COLUMNS = {
    "water": ["geometry", "bbox", "subtype", "class", "names"],
    "land_use": ["geometry", "bbox", "subtype", "class", "names"],
    "segment": ["geometry", "bbox", "subtype", "class", "subclass", "names", "routes"],
    "division": ["geometry", "bbox", "subtype", "class", "names", "population", "region"],
    "division_boundary": ["geometry", "bbox", "subtype", "class"],
    "division_area": ["geometry", "bbox", "subtype", "class", "region", "country"],
}
THEMES = {"water": "base", "land_use": "base", "segment": "transportation",
          "division": "divisions", "division_boundary": "divisions", "division_area": "divisions"}

ROAD_ZOOM = {"motorway": 5, "trunk": 6, "primary": 8, "secondary": 9, "tertiary": 11,
             "residential": 13, "unclassified": 12, "living_street": 13}
MAIN_ROADS = {"motorway", "trunk", "primary", "secondary"}
MAIN_WATER = {"Salish Sea", "Puget Sound", "Hood Canal", "Strait of Juan de Fuca", "Lake Washington", "Columbia River Estuary"}
PARKS = {"park", "protected", "golf", "cemetery"}


def list_files(release, kind):
    prefix = f"release/{release}/theme={THEMES[kind]}/type={kind}/"
    xml = urllib.request.urlopen(f"{BUCKET}?list-type=2&prefix={prefix}").read().decode()
    return re.findall(r"<Key>([^<]*\.parquet)</Key>", xml)


def useful(t, kind, boxes):
    """Rows in the region that convert() can use. Small water and side streets matter only near DETAIL."""
    v = lambda n: pc.struct_field(t["bbox"].combine_chunks(), n)
    x0, x1, y0, y1 = (v(n) for n in ("xmin", "xmax", "ymin", "ymax"))

    def touches(areas):
        found = None
        for w, s, e, n in areas:
            hit = pc.and_(pc.and_(pc.less_equal(x0, e), pc.greater_equal(x1, w)), pc.and_(pc.less_equal(y0, n), pc.greater_equal(y1, s)))
            found = hit if found is None else pc.or_(found, hit)
        return found

    keep, is_in = touches(boxes), lambda c, values: pc.fill_null(pc.is_in(t[c].combine_chunks(), pa.array(sorted(values))), False)
    if kind == "segment":
        keep = pc.and_(keep, pc.or_(is_in("class", MAIN_ROADS), touches(DETAIL)))
    elif kind == "land_use":
        keep = touches(DETAIL)
    elif kind == "water":
        size = pc.multiply(pc.subtract(x1, x0), pc.subtract(y1, y0))
        large = pc.or_(pc.greater(size, 0.0004), pc.or_(is_in("class", {"river"}), is_in("subtype", {"ocean"})))
        keep = pc.and_(keep, pc.or_(large, touches(DETAIL)))
    elif kind == "division_area":
        keep = pc.and_(keep, is_in("region", REGIONS))
        keep = pc.and_(keep, is_in("subtype", {"region"}))
    return keep


def fetch(release, kind, work):
    """Download only the row groups that touch the region, once."""
    out = os.path.join(work, f"{kind}.parquet")
    if os.path.exists(out):
        return out
    fs = fsspec.filesystem("https")
    boxes = [*AROUND, *REGIONS.values()] if kind == "water" else list(REGIONS.values())

    def one(key):
        f = pq.ParquetFile(fs.open(BUCKET + key, block_size=2**20))
        meta, tables = f.metadata, []
        col = {meta.row_group(0).column(i).path_in_schema: i for i in range(meta.num_columns)}
        for g in range(meta.num_row_groups):
            stat = lambda n: meta.row_group(g).column(col["bbox." + n]).statistics
            if not any(stat("xmin").min <= e and stat("xmax").max >= w and stat("ymin").min <= n and stat("ymax").max >= s
                       for w, s, e, n in boxes):
                continue
            t = f.read_row_group(g, columns=COLUMNS[kind])
            tables.append(t.filter(useful(t, kind, boxes)))
        return tables

    with cf.ThreadPoolExecutor(8) as pool:
        tables = [t for group in pool.map(one, list_files(release, kind)) for t in group]
    pq.write_table(pa.concat_tables(tables, promote_options="permissive"), out)
    return out


def rows(path):
    names = set(pq.read_schema(path).names)
    want = [c for c in names if c not in ("id", "road_flags", "level_rules", "is_salt", "is_intermittent")]
    for batch in pq.ParquetFile(path).iter_batches(20000, columns=want):
        yield from batch.to_pylist()


def in_detail(b):
    return any(b["xmin"] <= d[2] and b["xmax"] >= d[0] and b["ymin"] <= d[3] and b["ymax"] >= d[1] for d in DETAIL)


def name(r):
    return (r.get("names") or {}).get("primary")


class Layers:
    def __init__(self, work):
        self.work, self.files = work, {}

    def add(self, layer, geom, minzoom, **props):
        if layer not in self.files:
            self.files[layer] = open(os.path.join(self.work, layer + ".geojsonl"), "w")
        f = self.files[layer]
        props = {k: v for k, v in props.items() if v is not None}
        f.write('{"type":"Feature","tippecanoe":{"minzoom":%d},"properties":%s,"geometry":%s}\n'
                % (minzoom, json.dumps(props), shapely.to_geojson(geom)))

    def close(self):
        for f in self.files.values():
            f.close()


def load(r, loose=0.0003):
    """The shape, with fewer points where there is no street detail to line up with."""
    g = shapely.from_wkb(r["geometry"])
    if in_detail(r["bbox"]):
        return g
    return g.simplify(0.003 if r["bbox"]["ymin"] > 54.4 else loose)  # Alaska's coast alone is larger than the rest


def convert(paths, work):
    out, around = Layers(work), shapely.union_all([shapely.box(*a) for a in AROUND])
    areas = [(r["region"], load(r)) for r in rows(paths["division_area"])]
    outline = lambda keep: shapely.union_all([g for region, g in areas if region in keep]).simplify(0.002).buffer(0.03)
    states, full = outline(REGIONS), outline(FULL)
    shapely.prepare(states)
    shapely.prepare(full)
    inside = lambda shape, b: shapely.intersects_xy(shape, (b["xmin"] + b["xmax"]) / 2, (b["ymin"] + b["ymax"]) / 2)
    in_region = lambda b: inside(states, b)

    for r in rows(paths["water"]):
        cls, sub, b = r["class"], r["subtype"], r["bbox"]
        if cls in ("swimming_pool", "wastewater", "spring", "waterfall", "fish_pass", "basin"):
            continue
        if not in_region(b) and sub != "ocean" and (b["xmax"] - b["xmin"]) * (b["ymax"] - b["ymin"]) < 0.02:
            continue
        g = load(r, 0.001)
        kind = g.geom_type
        if sub == "physical":
            # Named bays and straits: outlines run over islands, so keep only the name.
            if cls in ("bay", "strait") and name(r) and in_detail(b):
                out.add("water_name", g.representative_point(), 5 if name(r) in MAIN_WATER else 13, name=name(r))
        elif "Polygon" in kind:
            size = (b["xmax"] - b["xmin"]) * (b["ymax"] - b["ymin"])
            z = 3 if sub == "ocean" or size > 0.004 else 7 if size > 0.0004 else 10 if size > 0.00003 else 12
            if in_detail(b) or z < (7 if b["ymin"] > 54.4 else 10):
                out.add("water", g.intersection(around) if sub == "ocean" else g, z)
                if name(r) and sub in ("lake", "reservoir", "water") and z < 12:
                    out.add("water_name", g.representative_point(), max(z + 2, 8), name=name(r))
        elif "Line" in kind and cls == "river":
            if not (in_detail(b) or name(r) and inside(full, b)):
                continue
            out.add("waterway", g, 8 if name(r) else 11, name=name(r))
        elif "Line" in kind and cls in ("stream", "canal") and name(r) and in_detail(b):
            out.add("waterway", g, 12, name=name(r))

    for r in rows(paths["land_use"]):
        b, g = r["bbox"], None
        if not in_detail(b):
            continue
        size = (b["xmax"] - b["xmin"]) * (b["ymax"] - b["ymin"])
        z = 6 if size > 0.02 else 9 if size > 0.0005 else 11 if size > 0.00002 else 13
        if r["subtype"] in PARKS and r["class"] not in ("tee", "fairway", "green", "bunker", "rough", "water_hazard"):
            g = shapely.from_wkb(r["geometry"]).simplify(0.001 if size > 0.02 else 0.0001)
            if "Polygon" in g.geom_type:
                out.add("park", g, z)
        elif r["class"] in ("industrial", "quarry"):
            g = load(r)
            if "Polygon" in g.geom_type:
                out.add("industrial", g, max(z, 9))

    for r in rows(paths["segment"]):
        cls, sub, b = r["class"], r["subtype"], r["bbox"]
        near = in_detail(b)
        if not in_region(b):
            continue
        if sub == "road":
            z = ROAD_ZOOM.get(cls)
            if z is None or not (near or cls in MAIN_ROADS and (cls != "secondary" or inside(full, b))):
                continue
            ref = next((x["ref"] for x in (r.get("routes") or [])
                        if x.get("ref") and (x.get("network") or "").startswith("US:")), None)
            net = next((x["network"] for x in (r.get("routes") or [])
                        if x.get("ref") and (x.get("network") or "").startswith("US:")), None)
            link = 1 if r.get("subclass") == "link" else None
            out.add("road", load(r), max(z, 10) if link else z, c=cls, link=link,
                    name=name(r) if z > 6 else None, ref=None if link else ref, net=None if link else net)
        elif sub == "rail" and near and cls in ("standard_gauge", "light_rail"):
            out.add("rail", load(r), 10)
        elif sub == "water" and near:
            out.add("ferry", load(r), 8)

    for r in rows(paths["division_boundary"]):
        if r["class"] == "land" or r["subtype"] == "country":
            out.add("boundary", load(r).intersection(states), 3 if r["subtype"] != "county" else 6, kind=r["subtype"])

    for r in rows(paths["division"]):
        if r["subtype"] != "locality" or r["region"] not in REGIONS or not name(r):
            continue
        pop, near = r.get("population") or 0, in_detail(r["bbox"])
        z = 3 if pop > 600000 else 4 if pop > 190000 else 7 if pop > 60000 else 8 if pop > 30000 else 9 if pop > 12000 else 10 if pop > 3000 else 12
        if near or z < 12:
            out.add("place", load(r), z, name=name(r), pop=pop)
    out.close()
    return list(out.files)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--release", default="2026-12-16.0")
    ap.add_argument("--work", default="/tmp/basemap")
    ap.add_argument("--out", default=os.path.join(os.path.dirname(__file__), "..", "map", "basemap.pmtiles"))
    a = ap.parse_args()
    os.makedirs(a.work, exist_ok=True)
    paths = {k: fetch(a.release, k, a.work) for k in COLUMNS}
    layers = convert(paths, a.work)
    subprocess.run(["tippecanoe", "-o", a.out, "--force", "-Z3", "-z13", "--read-parallel",
                    "--coalesce", "--reorder", "--simplification=6", "--no-tile-size-limit", "--no-feature-limit",
                    "--drop-rate=1", "--detect-shared-borders",
                    "--name=OpenMap base map",
                    "--attribution=Overture Maps Foundation, OpenStreetMap contributors",
                    *[f"-L{n}:{os.path.join(a.work, n + '.geojsonl')}" for n in layers]], check=True)
    print(a.out, round(os.path.getsize(a.out) / 1e6, 1), "MB")


if __name__ == "__main__":
    main()
