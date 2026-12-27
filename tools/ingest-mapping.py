#!/usr/bin/env python3
"""Load the OpenBatch mapping sheet into OpenMap.

    python3 tools/ingest-mapping.py master.csv --checks checks.csv --audit audit.csv           # report only
    python3 tools/ingest-mapping.py master.csv --checks checks.csv --audit audit.csv --write

The sheet is read, never changed. Its header must match SCHEMA exactly, in the same order.
The sheet, the checks file and the audit file hold internal notes, so keep all three out of
this repository. Notes, parent company, confidence and the flags are never published.

Pins       Strict_V1_Publish_Ready is Yes, Pin_Role is Physical_Pin, Geocodable_Pin is Yes
           and Address_Flag is OK. With --likely, Publish_Ready is Yes stands in for the first.
Reference  Pin_Role is Reference_Only. Goes to map/reference.csv, which has no coordinates.
Left out   Excluded_Placeholder and Merged_Duplicate. They appear only in the audit file.

The checks file holds what was looked up for a row: its position, and anything that differs
from the sheet. It has the columns company and location (as in the sheet), then any of name,
place, type, address, city, state, zip, lat, lon, pin, website, phone, about, source, same_as,
omit and why. An empty cell keeps the sheet's value and a "-" clears it. same_as names the entry on the
map that is the same place. omit leaves a reference row off the list.

A row that matches an open data listing replaces it. A row that matches an entry checked by
hand in map/locations.csv leaves that entry as it is. Pins are kept in
tools/directory-additions.csv, so they survive a rebuild of the open data.
"""
import argparse, collections, csv, hashlib, importlib.util, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("build_directory", os.path.join(HERE, "build-directory.py"))
d = importlib.util.module_from_spec(spec)
spec.loader.exec_module(d)

REFERENCE = os.path.join(HERE, "..", "map", "reference.csv")
REFERENCE_FIELDS = ["id", "category", "type", "name", "address", "city", "state", "phone", "website", "about", "also", "tags", "confirmed"]
NAME, PLACE, ALSO = "Company or organization name", "Location name", "Other categories that also apply"
ABOUT = "What they do at this location, in one short sentence"
SCHEMA = [NAME, PLACE, "Parent company", "Main category", "Subcategory", ALSO, "Street address", "City", "County", "State",
          "Website", "Public business phone", ABOUT, "Low-carbon work", "Status", "Source link", "Date checked", "Confidence",
          "Notes", "CA_Subregion", "Secondary_Tags", "Pin_Type", "Pin_Role", "Address_Flag", "Geocodable_Pin",
          "Publish_Ready", "Strict_V1_Publish_Ready", "Resolution_Action"]
ROLES = ("Physical_Pin", "Reference_Only", "Excluded_Placeholder", "Merged_Duplicate")
REGIONS = ("", "Northern CA", "Central CA", "Southern CA")
# West, south, east, north. Alaska's is the whole state.
BOUNDS = {"WA": (-124.9, 45.5, -116.9, 49.1), "OR": (-124.7, 41.9, -116.4, 46.3), "ID": (-117.3, 41.9, -111, 49.1),
          "MT": (-116.1, 44.3, -104, 49.1), "UT": (-114.1, 36.9, -109, 42.1), "NV": (-120.1, 35, -114, 42.1),
          "CA": (-124.5, 32.5, -114.1, 42.1), "AK": (-180, 51, -129.9, 71.5)}
# The sheet's subcategories in the map's own words, where the two mean the same thing.
TYPES = {"Ready-mix batch plants": "Ready-mix concrete", "Precast and prestressed": "Precast concrete",
         "Volumetric and on-site batching": "On-site and volumetric mixing", "Sand, gravel and quarry sites": "Quarry, sand and gravel",
         "Cement plants and terminals": "Cement plant or terminal", "Cement import & barge terminals": "Cement plant or terminal",
         "Slag, fly ash and other cement replacements": "Admixtures, SCMs and fibers",
         "Chemical admixture & curing-compound bulk distributors": "Admixtures, SCMs and fibers", "Pumps": "Concrete pumping",
         "Formwork and shoring": "Forms, shoring and accessories", "Flatwork and paving": "Concrete and flatwork",
         "Structural concrete": "Structural concrete contractor", "Decorative and polishing": "Decorative, polishing and coatings",
         "Structural engineers": "Structural engineering", "Materials testing labs": "Materials testing and inspection",
         "DOT materials labs & mix-design certification": "State materials lab", "Concrete recyclers": "Concrete recycling",
         "Industry associations": "Industry association", "Universities": "University program", "Transit agencies": "Transit agency"}


def rows_of(path):
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def parts(cell):
    return list(dict.fromkeys(p.strip() for p in cell.split(";") if p.strip()))


def load(path):
    with open(path, encoding="utf-8-sig", newline="") as f:
        table = list(csv.reader(f))
    if table[0] != SCHEMA:
        sys.exit(f"The header doesn't match the schema.\nMissing: {[c for c in SCHEMA if c not in table[0]]}\n"
                 f"Not expected: {[c for c in table[0] if c not in SCHEMA]}\nThe order matters too.")
    rows, problems = [], []
    for n, cells in enumerate(table[1:], 2):
        if len(cells) != len(SCHEMA):
            problems.append(f"line {n}: {len(cells)} cells instead of {len(SCHEMA)}")
            continue
        r = {k: v.strip() for k, v in zip(SCHEMA, cells)}
        r["line"] = n
        for c in [r["Main category"], *parts(r[ALSO])]:
            if c not in d.CATEGORIES:
                problems.append(f"line {n}: category {c!r} is not one of the nine")
        if r["State"] not in BOUNDS:
            problems.append(f"line {n}: state {r['State']!r} is not on the map")
        if r["Pin_Role"] not in ROLES:
            problems.append(f"line {n}: Pin_Role {r['Pin_Role']!r}")
        if r["CA_Subregion"] not in REGIONS or bool(r["CA_Subregion"]) != (r["State"] == "CA"):
            problems.append(f"line {n}: CA_Subregion {r['CA_Subregion']!r} for {r['State']}")
        rows.append(r)
    if problems:
        sys.exit("\n".join(problems))
    return rows


def why_not(r, likely):
    """The pin rules this row doesn't meet."""
    ready = "Publish_Ready" if likely else "Strict_V1_Publish_Ready"
    want = {ready: "Yes", "Pin_Role": "Physical_Pin", "Geocodable_Pin": "Yes", "Address_Flag": "OK"}
    return [f"{k} is {r[k] or 'blank'}" for k, v in want.items() if r[k] != v]


def public(r, check):
    """The parts of a row that visitors see, with the looked-up values on top."""
    out = {"name": r[NAME], "place": r[PLACE], "category": r["Main category"], "type": TYPES.get(r["Subcategory"], r["Subcategory"]),
           "address": r["Street address"], "city": r["City"], "county": r["County"], "state": r["State"], "website": r["Website"],
           "phone": r["Public business phone"], "about": r[ABOUT], "lowcarbon": r["Low-carbon work"], "source": r["Source link"],
           "checked": r["Date checked"][:10], "region": r["CA_Subregion"], "zip": "", "lat": "", "lon": "", "pin": "exact",
           "also": "; ".join(c for c in parts(r[ALSO]) if c != r["Main category"]), "tags": "; ".join(parts(r["Secondary_Tags"]))}
    out.update({k: "" if v == "-" else v for k, v in check.items() if k in out and v})
    out["company"] = out["name"]  # the company alone, for matching
    if out["place"]:
        out["name"] += ", " + out["place"]
    return out


def street(a):
    a = d.plain(a)
    for long, short in (("street", "st"), ("avenue", "ave"), ("road", "rd"), ("highway", "hwy"), ("drive", "dr"), ("boulevard", "blvd"),
                        ("north", "n"), ("south", "s"), ("east", "e"), ("west", "w"), ("northeast", "ne"), ("northwest", "nw"),
                        ("southeast", "se"), ("southwest", "sw"), ("lane", "ln"), ("court", "ct"), ("place", "pl")):
        a = re.sub(rf"\b{long}\b", short, a)
    a = re.sub(r"\b(suite|ste|unit|bldg|building|floor|fl|m s)\b.*", "", a).strip()
    return a if re.match(r"\d", a) else ""


def same_place(a, b):
    if a["state"] != b["state"]:
        return False
    ka, kb = d.key(a["company"]), d.key(b["name"])
    alike = ka == kb or (min(len(ka), len(kb)) > 5 and (ka.startswith(kb) or kb.startswith(ka)))
    site = a["website"] and d.domain(a["website"]) == d.domain(b.get("website", ""))
    if not (alike or site):
        return False
    town = d.plain(a["city"]) == d.plain(b["city"])
    doors = street(a["address"]), street(b["address"])
    if all(doors):
        return doors[0] == doors[1] and (town or a["zip"] and a["zip"] == b.get("zip")) or d.metres(spot(a), spot(b)) < 200
    return town


spot = lambda r: {"lat": float(r["lat"]), "lon": float(r["lon"])}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("sheet")
    ap.add_argument("--checks", required=True)
    ap.add_argument("--audit", required=True)
    ap.add_argument("--likely", action="store_true", help="also pin rows that are Publish_Ready but not Strict_V1")
    ap.add_argument("--write", action="store_true", help="save the map's files; without it, only the audit file is written")
    a = ap.parse_args()

    sheet = load(a.sheet)
    checks = {(c["company"], c["location"]): c for c in rows_of(a.checks)}
    unknown = set(checks) - {(r[NAME], r[PLACE]) for r in sheet}
    if unknown:
        sys.exit(f"The checks file names rows that aren't in the sheet: {sorted(unknown)}")
    # Rows from an earlier run are taken out first. If one replaced an open data listing, a rebuild brings that listing back.
    earlier = {r["id"] for r in rows_of(d.ADDITIONS)} if os.path.exists(d.ADDITIONS) else set()
    listed = [r for r in rows_of(d.OUT) if r["id"] not in earlier]
    curated = [{**r, "website": "", "state": "WA"} for r in rows_of(d.CURATED) if r["layer"] != "projects"]
    by_id = {r["id"]: r for r in listed + curated}

    pins, reference, audit, taken = [], [], [], set()
    for r in sheet:
        check = checks.get((r[NAME], r[PLACE]), {})
        p, missed, note = public(r, check), why_not(r, a.likely), check.get("why", "")
        p["id"] = "add-" + hashlib.sha1(f"{d.key(p['company'])}{p['address']}{p['city']}".encode()).hexdigest()[:10]
        if r["Pin_Role"] in ("Excluded_Placeholder", "Merged_Duplicate"):
            outcome = "Left out"
            note = note or r["Pin_Role"]
        elif r["Pin_Role"] == "Reference_Only":
            outcome = "Reference list"
            if check.get("omit"):
                outcome = "Left out"
            else:
                doubt = re.search("unsure", r["Status"] + r["Confidence"], re.I)
                reference.append({**p, "id": p["id"].replace("add-", "ref-"), "confirmed": "" if doubt else "yes"})
        elif missed:
            outcome = "No pin"
            note = "; ".join([*missed, *([note] if note else [])])
        elif not p["lat"]:
            outcome = "No position"
        else:
            west, south, east, north = BOUNDS[p["state"]]
            if not (west <= float(p["lon"]) <= east and south <= float(p["lat"]) <= north):
                sys.exit(f"line {r['line']}: {p['name']} is outside {p['state']}")
            old = by_id.get(check.get("same_as")) or next((o for o in curated + listed
                                                           if o["id"] not in taken and same_place(p, o)), None)
            if old and "layer" in old:
                outcome, note = "Already on the map, checked by hand", note or f"Shown as {old['name']}"
            else:
                outcome = "Pin, updates an open data listing" if old else "Pin, new"
                if old:
                    taken.add(old["id"])
                    p["id"], p["zip"], p["website"] = old["id"], p["zip"] or old["zip"], p["website"] or old["website"]
                if p["category"] in ("Builders", "Designers") and not p["website"]:  # see soften() in build-directory.py
                    p.update(pin="approximate", address="", zip="", lat=round(float(p["lat"]), 2), lon=round(float(p["lon"]), 2))
                p["lat"], p["lon"] = f"{float(p['lat']):.5f}", f"{float(p['lon']):.5f}"
                pins.append(p)
        audit.append({"Row": r["line"], NAME: r[NAME], PLACE: r[PLACE], "Main category": r["Main category"], "City": r["City"], "State": r["State"],
                      "Result": outcome, "Reason or note": note, "Address in the file": r["Street address"],
                      "Address found": ", ".join(filter(None, (check.get("address", "").strip("-"), check.get("city", ""), check.get("zip", "")))) if check.get("address") else "",
                      "Same address as": "", "Source": check.get("source", "").strip("-") or r["Source link"]})

    # Two firms at one door each keep their own pin. The map sets them side by side.
    doors = collections.defaultdict(list)
    for r, x in zip(sheet, audit):
        if street(r["Street address"]):
            doors[(re.sub(r" (n|s|e|w|ne|nw|se|sw)\b", "", street(r["Street address"])), r["City"], r["State"])].append(x)
    for group in doors.values():
        for x in group:
            x["Same address as"] = "; ".join(f"{y[NAME]} (row {y['Row']})" for y in group if y is not x)

    for outcome, n in collections.Counter(x["Result"] for x in audit).most_common():
        print(f"{n:5} {outcome}")
    for x in audit:
        if x["Result"] == "No position":
            print("      no position:", x[NAME], x[PLACE])
    print(f"{sum(len(g) > 1 for g in doors.values()):5} addresses shared by two or more rows")
    save(a.audit, audit, list(audit[0]))
    if a.write:
        save(d.ADDITIONS, pins, d.FIELDS)
        save(d.OUT, [r for r in listed if r["id"] not in taken] + pins, d.FIELDS)
        reference.sort(key=lambda r: (d.CATEGORIES.index(r["category"]), r["name"].lower()))
        save(REFERENCE, reference, REFERENCE_FIELDS)


def save(path, rows, fields):
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fields, lineterminator="\n", extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)


if __name__ == "__main__":
    main()
