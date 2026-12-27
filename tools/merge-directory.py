#!/usr/bin/env python3
"""Merge a spreadsheet of companies into the concrete industry directory, without duplicates.

    python3 tools/merge-directory.py list.xlsx --places places.parquet          # report only
    python3 tools/merge-directory.py list.xlsx --places places.parquet --write

The sheet needs one row per location with a header row. It reads these columns, in any
order: Company or organization name, Location name, Main category, Subcategory, Street
address, City, County, State, Website, Public business phone, What they do at this
location, Low-carbon work, Status, Source link, Date checked, Confidence. ZIP, latitude
and longitude are used if they are there, and a Pin column can say "approximate". Notes, parent company and other categories
stay in the sheet and are not published.

Rows marked Closed or Unsure are never added, nor are PO boxes and rows whose Pin_Role is
Reference_Only (a dispatch desk or a directory page, not a place). They go to needs-check.csv next to the
sheet, with a note when the map currently shows that place.

Each row is compared with what the map already has. A match replaces the older entry and
keeps its position. A new row is added. A row with no position is looked up by its street
address in the places file (see build-directory.py) and otherwise goes to
needs-check.csv next to the sheet, so nothing is dropped without a trace.

Accepted rows are kept in tools/directory-additions.csv, so they survive a rebuild.
Needs: pip install openpyxl (for .xlsx) and pyarrow (for --places)
"""
import argparse, csv, datetime, hashlib, importlib.util, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("build_directory", os.path.join(HERE, "build-directory.py"))
d = importlib.util.module_from_spec(spec)
spec.loader.exec_module(d)

HEADERS = {
    "name": r"^(company|organi[sz]ation|business|entity|name)\b", "place": r"^location name", "group": r"^category|^group|^main",
    "type": r"sub-?\s?category|^type|specialty", "address": r"address|street|^location$", "county": r"^county",
    "phone": r"phone", "about": r"what they do|description", "lowcarbon": r"low-?\s?carbon", "status": r"^status",
    "confidence": r"^confidence", "role": r"^pin.?role", "pin": r"^pin$", "city": r"^city|town",
    "state": r"^state|province", "zip": r"zip|postal", "website": r"web|url|site$", "source": r"source|reference",
    "checked": r"date|checked|verified", "lat": r"^lat", "lon": r"^lon|^lng"}
# The nine main categories in the consultant's sheet, and the map groups each can fall into.
# With one group, everything in the category goes there. Otherwise the subcategory decides.
MAIN = [
    (r"^(\d\W*)?material", ["aggregates", "cement", "equipment"]), (r"producer", ["precast", "readymix", "aggregates"]),
    (r"distribut|equipment", ["contractors", "equipment"]), (r"builder|contractor", ["contractors"]), (r"^(\d\W*)?design|architect", ["design"]),
    (r"testing|inspection|\blab", ["labs"]), (r"sustainab", ["sustainability"]), (r"owner|agenc", ["agencies"]),
    (r"knowledge|labor|association|training", ["knowledge"])]
GROUPS = [  # first match wins; read against subcategory, then category
    ("sustainability", r"sustainab|green build|\blca\b|\bepd\b|recycl|carbon"),
    ("labs", r"\blab|testing|inspection"),
    ("knowledge", r"association|union|universit|college|training|apprentic|knowledge|labor\b"),
    ("agencies", r"agenc|owner|\bdot\b|transportation dep|\bport|transit|public works|cit(y|ies)|count(y|ies)|developer"),
    ("design", r"architect|engineer|design|geotech"),
    ("precast", r"precast|pre-cast|prestress|block|paver|pipe|masonry unit"),
    ("readymix", r"ready|redi|batch plant|volumetric|on-?site|mobile mix|concrete producer"),
    ("aggregates", r"aggregate|quarry|sand|gravel|\brock"),
    ("cement", r"cement(?! mason)|slag|\bscms?\b|fly ash|pozzolan|admixture|fiber"),
    ("equipment", r"suppl|distribut|equipment|rental|rebar|reinforc|form|tool"),
    ("contractors", r"contract|build|pump|flatwork|finish|decorat|polish|repair|masonry|paving"),
]
STATES = {"washington": "WA", "oregon": "OR", "idaho": "ID"}


def load(path):
    if path.lower().endswith((".xlsx", ".xlsm")):
        import openpyxl
        book = openpyxl.load_workbook(path, read_only=True, data_only=True)
        for sheet in book.worksheets:
            yield from table(sheet.title, [["" if c is None else str(c).strip() for c in r] for r in sheet.iter_rows(values_only=True)])
    else:
        with open(path, encoding="utf-8-sig", newline="") as f:
            yield from table("", [[c.strip() for c in r] for r in csv.reader(f)])


def table(title, rows):
    """Find the header row, then yield one dictionary per row."""
    for i, r in enumerate(rows[:15]):
        cols = {}
        for field in ("type", "group", "website", "source", "checked", "city", "county", "state", "zip", "lat", "lon", "place",
                      "phone", "about", "lowcarbon", "status", "confidence", "role", "pin", "address", "name"):
            for j, h in enumerate(r):
                if j not in cols.values() and h and re.search(HEADERS[field], h.lower()):
                    cols[field] = j
                    break
        if "name" in cols and ("address" in cols or "city" in cols):
            for row in rows[i + 1:]:
                item = {k: row[j] if j < len(row) else "" for k, j in cols.items()}
                if item.get("name"):
                    yield {**{k: "" for k in HEADERS}, "group": title, **item}
            return


def split_address(r):
    """'12 Main St, Tacoma, WA 98402' in one cell becomes four."""
    m = re.search(r"^(.*?),?\s*([^,]+),\s*(WA|OR|ID|Washington|Oregon|Idaho)\.?\s*(\d{5})?(-\d{4})?(,?\s*USA?)?$", r["address"], re.I)
    if m:
        r["address"], r["city"], r["state"], r["zip"] = m[1].strip(" ,"), r["city"] or m[2].strip(), r["state"] or m[3], r["zip"] or m[4] or ""
    r["state"] = STATES.get(r["state"].lower(), r["state"].upper()[:2])
    r["zip"] = r["zip"][:5]


def group_of(r):
    main = next((groups for p, groups in MAIN if re.search(p, r["group"].lower())), None)
    if main and len(main) == 1:
        return main[0]
    if main == ["contractors", "equipment"]:  # pumping firms are contractors on the map; everyone else here sells or rents
        return "contractors" if re.search(r"\bpump", r["type"].lower()) else "equipment"
    if main:
        return next((g for g, p in GROUPS if g in main and re.search(p, r["type"].lower())), "")
    known = {g for g, _, _ in d.RULES}
    for text in (r["type"].lower(), r["group"].lower()):
        if text in known:
            return text
        for g, p in GROUPS:
            if re.search(p, text):
                return g
    return ""


def type_of(r):
    """Use the map's own name for a specialty when the sheet means the same thing."""
    if re.search(r"\bpump", r["type"], re.I) and r["group"] == "contractors":
        return "Concrete pumping"
    ours = list(dict.fromkeys(t for g, t, _ in d.RULES if g == r["group"]))
    words = [w[:6] for w in d.plain(r["type"]).split() if len(w) > 4 and w not in ("concrete", "engineering", "contractor", "contractors")]
    return next((t for w in words for t in ours if w in d.plain(t)), r["type"] or (ours[0] if len(ours) == 1 else "Other"))


def street(a):
    a = d.plain(a)
    for long, short in (("street", "st"), ("avenue", "ave"), ("road", "rd"), ("highway", "hwy"), ("drive", "dr"), ("boulevard", "blvd"),
                        ("north", "n"), ("south", "s"), ("east", "e"), ("west", "w"), ("northeast", "ne"), ("northwest", "nw"),
                        ("southeast", "se"), ("southwest", "sw"), ("lane", "ln"), ("court", "ct"), ("place", "pl")):
        a = re.sub(rf"\b{long}\b", short, a)
    a = re.sub(r"\b(suite|ste|unit|bldg|building|floor|fl)\b.*", "", a).strip()
    return a if re.match(r"\d", a) else ""


def same_place(a, b):
    if a["state"] != b["state"]:
        return False
    if a.get("place") and b.get("place") and d.plain(a["place"]) != d.plain(b["place"]) \
            and not (street(a["address"]) and street(a["address"]) == street(b["address"])):
        return False  # two named sites of one firm in the same town
    town = d.plain(a["city"]) == d.plain(b["city"])
    ka, kb = d.key(a["name"]), d.key(b["name"])
    site = a["website"] and d.domain(a["website"]) == d.domain(b["website"])
    door = street(a["address"]) and street(a["address"]) == street(b["address"])
    alike = ka == kb or (min(len(ka), len(kb)) > 5 and (ka.startswith(kb) or kb.startswith(ka)))
    if door and (town or a["zip"] and a["zip"] == b["zip"]):
        return bool(alike or site)
    # Same firm, same town: one location, unless both give a street address and they differ.
    return town and (alike or site) and not (street(a["address"]) and street(b["address"]))


def locate(rows, path):
    """Positions by street address, from any place in the same town at the same address."""
    want = {}
    for r in rows:
        if street(r["address"]):
            want.setdefault((street(r["address"]), d.plain(r["city"])), []).append(r)
    if want:
        for p in d.read(path):
            for r in want.get((street(p["addr"]), d.plain(p["city"])), ()):
                r["lat"], r["lon"], r["pin"] = p["lat"], p["lon"], "exact"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("sheet")
    ap.add_argument("--places", help="places file from build-directory.py fetch")
    ap.add_argument("--write", action="store_true", help="save the result; without it, only report")
    a = ap.parse_args()

    listed = list(csv.DictReader(open(d.OUT, encoding="utf-8")))
    curated = [{**r, "website": "", "state": "WA", "zip": ""} for r in csv.DictReader(open(d.CURATED, encoding="utf-8")) if r["layer"] != "projects"]
    new, repeats, outside, unsure, checked_already, held = [], [], [], [], [], []
    for r in load(a.sheet):
        split_address(r)
        r["given"], r["group"] = r["group"] + " / " + r["type"], group_of(r)
        if r["website"] and not re.match(r"https?://", r["website"]):
            r["website"] = "https://" + r["website"]
        doubtful = [f"{k}: {r[k]}" for k in ("status", "confidence") if re.search(r"closed|unsure", r[k], re.I)]
        if re.search(r"reference", r["role"], re.I) or re.match(r"p\.?\s?o\.?\s?box", r["address"], re.I):
            doubtful.append("not a place people can visit: a mailing address, dispatch or reference row")
        if doubtful:
            shown = any(same_place(r, x) for x in listed + curated)
            r["why"] = ", ".join(doubtful) + (". The map shows this place now." if shown else "")
            held.append(r)
        elif r["state"] not in ("WA", "OR", "ID"):
            outside.append(r)
        elif not r["group"]:
            unsure.append(r)
        elif any(same_place(r, n) for n in new):
            repeats.append(r)
        elif any(same_place(r, c) for c in curated):
            checked_already.append(r)
        else:
            new.append(r)

    replaced = set()
    for r in new:
        old = next((o for o in listed if o["id"] not in replaced and same_place(r, o)), None)
        r["id"] = old["id"] if old else "add-" + hashlib.sha1(f"{d.key(r['name'])}{r['address']}{r['city']}".encode()).hexdigest()[:10]
        r["pin"] = r["pin"] or "exact"
        if old:
            replaced.add(old["id"])
            r["old"] = True
            for k in ("address", "zip", "website"):
                r[k] = r[k] or old[k]
            if not r["lat"]:
                r["lat"], r["lon"], r["pin"] = old["lat"], old["lon"], old["pin"]
    # A rough pin from the first list is worth improving if this one gives the address.
    if a.places:
        locate([r for r in new if not r["lat"] or r.get("old") and r["pin"] == "approximate"], a.places)
    # Same name within 200 m once both are placed: the same site under two street addresses.
    for r in [r for r in new if r["lat"] and not r.get("old")]:
        spot = lambda x: {"lat": float(x["lat"]), "lon": float(x["lon"])}
        old = next((o for o in listed if o["id"] not in replaced and d.key(o["name"]) == d.key(r["name"])
                    and d.metres(spot(o), spot(r)) < 200), None)
        if old:
            replaced.add(old["id"])
            r["id"], r["old"], r["website"] = old["id"], True, r["website"] or old["website"]
    ready, lost = [r for r in new if r["lat"]], [r for r in new if not r["lat"]]

    print(f"{sum(1 for r in ready if r.get('old')):5} matched an entry already on the map, and update it")
    print(f"{sum(1 for r in ready if not r.get('old')):5} new")
    print(f"{len(checked_already):5} already on the map as hand-checked entries, left as they are")
    print(f"{sum(1 for r in held if 'shows' in r['why']):5} of the closed or unsure rows are places the map shows now")
    for label, rows in (("marked closed or unsure, held back", held), ("repeated inside the sheet", repeats), ("have no position yet", lost), ("have a category this tool doesn't recognise", unsure), ("are outside Washington, Oregon and Idaho", outside)):
        print(f"{len(rows):5} {label}" + (": " + "; ".join(r["name"] for r in rows[:6]) if rows else ""))
    if not a.write:
        return

    today = datetime.date.today().isoformat()
    keep = {r["id"]: r for r in (csv.DictReader(open(d.ADDITIONS, encoding="utf-8")) if os.path.exists(d.ADDITIONS) else [])}
    for r in ready:
        name = r["name"]
        if r["place"] and d.plain(name) not in d.plain(r["place"]):
            name += ", " + r["place"]
        elif r["place"]:
            name = r["place"]
        if r["group"] in ("contractors", "design") and not r["website"]:  # see soften() in build-directory.py
            r.update(pin="approximate", address="", zip="", lat=round(float(r["lat"]), 2), lon=round(float(r["lon"]), 2))
        row = {**{k: r.get(k, "") for k in d.FIELDS}, "name": name, "type": type_of(r), "source": r["source"] or "Consultant list",
               "checked": r["checked"][:10] or today, "lat": f"{float(r['lat']):.5f}", "lon": f"{float(r['lon']):.5f}"}
        keep[r["id"]] = row
    save(d.ADDITIONS, keep.values())
    save(d.OUT, [r for r in listed if r["id"] not in keep] + list(keep.values()))
    for rows, why in ((lost, "No position found"), (unsure, "Category not recognised")):
        for r in rows:
            r["why"] = why
    if lost or unsure or held:
        path = os.path.join(os.path.dirname(os.path.abspath(a.sheet)), "needs-check.csv")
        save(path, [{**{k: r.get(k, "") for k in d.FIELDS}, "group": r["given"], "why": r["why"]} for r in held + lost + unsure], ["why"])
        print("Rows to look at are in", path)


def save(path, rows, extra=()):
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, [*extra, *d.FIELDS], lineterminator="\n")
        w.writeheader()
        w.writerows(rows)


if __name__ == "__main__":
    main()
