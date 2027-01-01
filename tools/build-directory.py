#!/usr/bin/env python3
"""Build map/directory.csv, the concrete industry directory for the map.

    python3 tools/build-directory.py fetch  places.parquet     # about 200 MB, once per release
    python3 tools/build-directory.py build  places.parquet     # writes map/directory.csv

Source: Overture Maps places (https://docs.overturemaps.org/guides/places/).
Every row keeps the dataset it came from. See map/NOTICES.txt for the licences.

A business is listed only when its own name says what it does, or it is on a list
of known companies below. Overture's categories are used to throw things out, not
to put them in, because a restaurant named after a quarry is still "stone".

Needs: pip install pyarrow fsspec aiohttp
"""
import collections, csv, math, os, re, statistics, sys, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "map", "directory.csv")
CURATED = os.path.join(HERE, "..", "map", "locations.csv")
ADDITIONS = os.path.join(HERE, "directory-additions.csv")  # written by ingest-mapping.py
COMMUNITY = os.path.join(HERE, "..", "map", "community.csv")  # sent in by people and reviewed
RELEASE = "2026-12-16.0"
CHECKED = "2026-12-27"
BOX = (-124.95, 41.95, -110.9, 49.1)
FIELDS = ["id", "category", "type", "name", "address", "city", "state", "zip",
          "lat", "lon", "pin", "website", "source", "checked",
          # filled in only by ingest-mapping.py
          "county", "phone", "about", "lowcarbon", "also", "tags", "region"]
COLUMNS = ["id", "confidence", "names", "addresses", "websites", "sources",
           "operating_status", "taxonomy", "bbox"]

I = re.I
rx = lambda p: re.compile(p, I)

# ---------------------------------------------------------------- categories
# A match in one of these is never a concrete business.
BAD_CATEGORY = rx(
    r"restaurant|food|coffee|cafe|\bbar\b|_bar$|^bar|pub$|lounge|brewery|winery|bakery|pizz|grill|sandwich|"
    r"salon|spa$|barber|beauty|makeup|tattoo|gym|fitness|yoga|dance|pilates|"
    r"dent|doctor|medic|health|clinic|surg|physical_therapy|chiropract|massage|hospital|nurs|pediatr|orthodon|proctolog|gynecol|psych|"
    r"lodging|hotel|motel|resort|cabin|campground|rv_park|holiday_rental|apartment|condominium|mobile_home|"
    r"\bpark$|_park$|^park|trail|lake$|mountain|beach|river|cemetery|playground|arena|stadium|"
    r"museum|historic|library|place_of_worship|church|post_office|police|fire_station|"
    r"real_estate_agent|property_management|insurance|attorney|_law$|law_|accountant|tax_service|bank|mortgage|credit_union|financ|"
    r"clothing|jewel|gift|florist|flower|grocery|liquor|convenience|toy_|book|pet_|veterin|animal|"
    r"auto_|automotive|car_|tire|gas_station|motorcycle|"
    r"preschool|elementary|middle_school|high_school|religious|day_care|"
    r"theat|music|photograph|art_gallery|event_|wedding|funeral|septic|"
    r"software|information_technology|marketing|advertis|web_design|telecom|computer|employment")
# Listings whose name matched for the wrong reason.
BAD_NAME = rx(
    r"\bpark(way)?\b(?!.*(concrete|gravel|quarry))|apartment|condo\b|gem club|tattoo|coffee|butcher|roofing|electric\b|plumbing|hardware|"
    r"pool plaster|septic(?!.*(tank|precast))|realt|real estate|dental|pediatr|school(?! of (civil|constr))|credit union|"
    r"countertop|granite (&|and) (marble|quartz)|tile\b|jewel|landscap|lawn|\bfarms?\b|vineyard|winery|brew|"
    r"museum|memorial|lounge|grill|restaurant|cafe|\bpub\b|campground|cabins?\b|estates\b|village|subdivision|"
    r"attorney|closed|former|moved to|gravel delivery|\bnear me\b|\bpros?\b.*\bnear\b|\.com\b")


def named(pattern, but="$^"):
    p, b = rx(pattern), rx(but)
    return lambda r: bool(p.search(r["name"])) and not b.search(r["name"])


def cat(*names):
    return lambda r: r["cat"] in names


# ---------------------------------------------------------------- the groups
# The map's nine categories, and the one each group below belongs to.
CATEGORIES = ["Materials", "Producers", "Distributors and equipment", "Builders", "Designers",
              "Testing", "Sustainability", "Owners and agencies", "Knowledge and labor"]
CATEGORY = {"aggregates": "Materials", "cement": "Materials", "readymix": "Producers", "precast": "Producers",
            "equipment": "Distributors and equipment", "contractors": "Builders", "design": "Designers", "labs": "Testing",
            "sustainability": "Sustainability", "agencies": "Owners and agencies", "knowledge": "Knowledge and labor"}


def category(group, kind):
    """Reinforcing steel is a material, whichever group the name matched. So is an asphalt plant's mix."""
    return {"Reinforcing steel": "Materials", "Asphalt plant (not concrete)": "Materials"}.get(kind) or CATEGORY[group]


# Types a name alone can't settle, by listing. Each is (group, type).
RELABEL = {
    # Regional offices, not places that store cement
    "ov-8f8ea1084e63": ("cement", "Cement supplier"),      # Ash Grove, Boise
    "ov-fa77995575ac": ("cement", "Cement supplier"),      # Ash Grove, Bellevue
    "ov-203ba91f6469": ("cement", "Cement supplier"),      # Lehigh, Tacoma
    # Named "asphalt plant", so nobody takes them for concrete plants
    "ov-bf4337f13a9e": ("contractors", "Asphalt plant (not concrete)"),  # Poe, Grangeville
    "ov-46bbbe7e42a8": ("contractors", "Asphalt plant (not concrete)"),  # Lakeside, Aberdeen
    "ov-d59a50e7435e": ("contractors", "Asphalt plant (not concrete)"),  # Lakeside, Centralia
    "ov-dfbb41fb81df": ("contractors", "Asphalt plant (not concrete)"),  # Lakeside, Fremont
    "ov-120a37d0e8eb": ("contractors", "Asphalt plant (not concrete)"),  # Lakeside, Vancouver
    "ov-d195336a6149": ("contractors", "Asphalt plant (not concrete)"),  # Tucci and Sons, McChord
    "ov-d47f74ac01ee": ("contractors", "Deep foundations"),  # Pacific Pile & Marine, Seattle
    "ov-e52835d21678": ("contractors", "Shotcrete"),         # Johnson Western Gunite, Seattle
}
# Types that also count in a second category.
ALSO = {"Concrete recycling": "Materials", "Asphalt plant (not concrete)": "Builders"}


# (group, type, test). First match wins, so the specific kinds come first.
CONCRETE_WORK = ("contractor|construction|masonry|cement|paving|concrete|industrial|building|home_|engineer|"
                 "professional|excavat|floor|manufactur|b2b|rental|commercial|corporate|machine|handyman|remodel|foundation")
work = lambda r: r["cat"] is None or re.search(CONCRETE_WORK, r["cat"])
both = lambda *f: (lambda r: all(x(r) for x in f))
either = lambda *f: (lambda r: any(x(r) for x in f))
CIVIC = ("government_office", "government_department", "community_and_government", "building_or_construction_service",
         "paving_contractor", "contractor", "travel_and_transportation", "engineering_service", None)

RULES = [
    # Sustainability first, so a recycler named "... Aggregates" isn't a quarry.
    ("sustainability", "Concrete recycling", named(r"concrete recycl|recycled (aggregate|concrete)|asphalt recycl|crushed concrete|recycl.*(concrete|aggregate)|(concrete|aggregate).*recycl", r"recycled concrete art")),
    ("sustainability", "Green building group", named(r"built green|cascadia green building|living future|carbon leadership|earth advantage|ecobuilding|northwest ecobuilding|usgbc|energy trust of oregon", r"apartment|homes? for|greenhouse|interiors")),
    ("sustainability", "Sustainability consultant", named(r"o'?brien ?360|\bpaladino\b(?!.*(pizza|law))|brightworks sustain|sustainab.*(consult|design|solution)|life ?cycle assess|\bwap sustainab")),

    ("knowledge", "Industry association", named(r"concrete institute|aggregates? (&|and) concrete|concrete (&|and) aggregates? (prod|assoc)|concrete.*association|associated general contractors|\bagc (of|education|oregon|idaho|inland)|associated builders|building industry association|master builders assoc|home ?builders assoc|masonry institute|structural engineers assoc|asphalt pav.*assoc|american council of engineering|american society of civil", r"insurance|health")),
    ("knowledge", "Industry association", named(r"^pacific nw precast concrete$")),
    ("knowledge", "Union or training center", named(r"cement mason|cement finisher|plasterers|operating engineers|\blaborers\b|iron ?workers|carpenters.*(union|local|council|training|apprentice)|(union|local|council|training).*\bcarpenters|(construction|masonry|laborers|carpenter|knife river).*(apprentice|training center)", r"dental|health|apartment|pension|retire|trustees|^agc|steel and iron|day laborers?")),
    ("knowledge", "University program", named(r"college of (engineering|built)|(dept|department|school) of (civil|construction)|civil (and|&) (environmental|construction) engineering.*(dep|univ)|(univ|department).*civil (and|&) (environmental|construction)|wsu.*composite material|construction management.*(univ|depart|program)")),

    ("labs", "Materials testing and inspection", named(r"(construction|concrete|material|materials|soils?|geotechnical) (testing|inspect)|testing (&|and) (inspect|consult|engineer)|testing engineers|\bmayes testing|krazan|terracon|intertek.*psi|professional service industries|carlson testing|\bacs testing|northwest testing|\bfei testing|special inspection|soiltest|geotest|allwest testing|budinger|gn northern|otto rosenau|\baar testing|hayre mcelroy|^strata$|strata geotech|atlas technical|intermountain materials test|\bctl\b.*test|odot materials lab|watkins testing|satterlund|connect testing|cascade testing lab|kleinfelder|certerra", r"drug|mold|asbestos|water test|title|emission|backflow|simply soil|northwest testing center|environmental equip|strata (salon|law)")),
    ("design", "Geotechnical engineering", named(r"geo-?tech|geoengineers|geo ?design|geoscien|earth (solutions|engineers)|associated earth|shannon (&|and) wilson|hart ?crowser|haley (&|and) aldrich|aspect consulting|landau assoc|soils engin", r"concrete lifting|foundation company|environmental equipment|building$|university|isu |hydro2|willsmith|science building")),
    ("design", "Structural engineering", either(both(cat("structural_engineer"), named(r"engineer|struct|associates|consult|design|\bpe\b|\bs\.?e\.?\b|inc|llc|group", r"wright|global design|krazan|construction$")), named(r"structural (engineer|solution|design|consult)|magnusson klemencic|coughlin porter|\bkpff\b|degenkolb|ddc? ?structur|\bdci engineers|reid middleton|\bpcs structural|swenson say|holmes (struct|us)", r"steel|repair|foundation|pest"))),
    ("design", "Civil engineering", either(both(cat("civil_engineer"), named(r"engineer|civil|associates|consult|design|\bpe\b|group|survey", r"construction$|excavat")), named(r"civil (engineer|consult|design|solution)|david evans (&|and)|\bhdr\b.*(eng|inc)|\bhdr$|parametrix|\bpbs engineering|\bj-?u-?b engineers|otak|\bmurraysmith|\bconsor\b|keller associates|skillings|\bwsp\b|\bjacobs engineering|\baecom\b", r"air ?force|rights|war|society|court|bench"))),
    ("design", "Landscape architecture", either(cat("landscape_architect"), named(r"landscape archit"))),
    ("design", "Architecture", both(cat("architect", "architectural_designer"), named(r"archit", r"architectural (glass|metal|salvage|products|millwork|hardware|elements|supply|doors?|roof|sheet|precast|detail|stone|cast)|naval|archit.*(student|school)|information|landscape"))),

    ("cement", "Cement terminal", named(r"ash grove (cement|seattle)|\bcement (terminal|plant)|\blafarge (north|corp|cement)|\blafarge$|\bamrize\b|\bholcim\b|\bcement (company|corp|inc)|heidelberg.*cement|lehigh.*cement|cal ?portland.*(cement|terminal)|nevada cement|\bgcc\b.*cement|lone star northwest", r"finish|contractor|concrete (con|fin)|building$|bag|stucco|mason")),
    ("cement", "Admixtures, SCMs and fibers", named(r"\bsika (corp|usa|us)|\bsika$|master builders solutions|euclid chemical|\bchryso\b|gcp applied|fritz-?pak|\bforta\b|fly ash|eco material|\bboral (material|resource)|pozzolan|slag cement|c-?crete tech|\bfortera\b|solidia|admixture")),

    ("precast", "Precast concrete", named(r"pre-?cast|pre-?stress|oldcastle (infra|pre|enc)|jensen (precast|infra|water)|\bh2 pre-?cast|utility vault|\bcxt\b|concrete (vault|septic|tank)s?|(burial|concrete) vaults?|wilbert|knife river prestress|concrete tech(nology)?\b|bethlehem construction", r"software|countertop|repair|cleaning|pacific nw precast concrete")),
    ("precast", "Pipe and drainage", named(r"concrete pipe|\brinker (mat|pipe)|\bforterra\b|contech engineered|\bpipe (&|and) precast", r"pump")),
    ("precast", "Block, brick and pavers", named(r"concrete (block|products|brick|paver)|mutual materials|\bbasalite|willamette graystone|western interlock|block (co|company|plant|inc)\b|masonry products|interlocking (paver|concrete)|eastside masonry|\bbelgard\b|\bpumilite|abbotsford concrete|white block|\bblock works|ultrablock|ecology block", r"install|contractor|clean|engine|chain|union")),

    ("equipment", "Reinforcing steel", named(r"\brebar\b|reinforcing|\bcmc (steel|rebar)|cascade steel rolling|\bnucor\b|harris (rebar|supply)|\bfarwest steel|post[- ]?tension", r"install|contractor|placing|teacher|rebar (&|and) assoc")),
    ("equipment", "Forms, shoring and accessories", named(r"formwork|\bform(s|ing)? (rental|supply)|concrete (forms|accessor)|\bperi formwork|\bdoka\b|\bstegmeier|\bmeva\b|\befco (corp|form)|insulated concrete form|\bicf\b.*(supply|block|system)", r"tax|uni ?form|^formworks$")),
    ("equipment", "Batching and mixing equipment", named(r"cart-?away|\bcemen ?tech|blend ?plants?\b|concrete (mixer|batch|equipment)|batch(ing)? (plant|equip)|\bmixer (rental|sales)|concrete pump (parts|sales|repair)|\bput?zmeister|\bschwing\b")),
    ("equipment", "Concrete and masonry supply", named(r"masons? supply|white cap$|concrete (suppl|tool|construction supply)|masonry (suppl|center)|contractors?'? supply|conmas|construction supply|\bhilti\b|\bsalmon bay sand|masonry supply|a-?1 concrete suppl|cement supply|concrete (&|and) masonry supp", r"roof|safety|electric|floor|plumb|wire|insulation|pump|silgan|barricade")),
    ("equipment", "Equipment sales and rental", named(r"sunbelt rentals|united rentals|herc rentals|star rentals|\bh&e equipment|\bpape (machinery|material|rents)|\bpapé (machinery|material|rents)|peterson cat|\bn ?c machinery|western states (cat|equip)|modern machinery|\bpower ?screen|construction equipment (co|rental|sales)|\bbirch equipment|\bpetersen? machinery|\bcoastline equip|aggregate equipment", r"party|event|truck|portable (toilet|restroom)|climate|ladder|power (&|and) hvac")),

    ("readymix", "On-site and volumetric mixing", named(r"volumetric|mobile (mix|concrete)|short ?load|u-?cart|concrete on demand|mix(ed)? on site|mini ?mix|metered concrete")),
    ("contractors", "Asphalt and paving", named(r"heidelberg.*asphalt|lakeside industries")),
    ("aggregates", "Quarry, sand and gravel", named(r"(knife river|cal ?portland|baker rock|heidelberg).*(quarry|aggregate yard)")),
    # These companies run ready-mix plants, pits and yards under one name, and the
    # listing doesn't say which kind a site is, so the type doesn't guess.
    ("readymix", "Concrete and aggregate producer", named(r"^cal ?portland|^glacier (nw|northwest)|^(ltm )?knife river(?!.*(redi|ready|concrete$|prestress))|^baker rock|^miles (sand|resources)|^corliss resources|^sunroc|^cadman\b|^heidelberg materials$|^lehigh (nw|northwest|hanson)$", r"headquarters|training|cement")),
    ("readymix", "Ready-mix concrete", named(r"redi[- ]?mix|ready[- ]?mix|re-?mix concrete|pre-?mix(?!.*prestress)|batch plant|stoneway concrete|holroyd|heidelberg.*(concrete|rmc|ready)|knife river.*concrete|concrete delivery|sand (&|and) concrete|(gravel|aggregates?|rock|quarry),? (&|and) (ready|redi|concrete)|concrete (&|and) (gravel|aggregates?|sand|rock)|ab corliss|wilson concrete prod|\bwestroc\b|idaho concrete co|burnco|geneva rock|walters ready|smokey point concrete|skagit ready|cemex", r"pancake|bakery|asphalt|dance|pump|headquarters$|driver|demolition|training")),
    ("aggregates", "Quarry, sand and gravel", both(named(r"\bquarry|quarries|aggregates?\b|sand,? (&|and|n|'n'?) ?gravel|gravel (&|and) sand|rock products|gravel (pit|co|inc|llc|products|company|supply)|\bgravel$|rock (pit|crush)|crush(ing|ed rock)|\bmaterials,? a crh|heidelberg|storedahl|crushed (stone|rock)|sand (&|and) rock|rock (&|and) (sand|gravel)|lehigh (nw|northwest|hanson)", r"crystal|training|\bhay\b|church|pointe?\b|ridge$|hill$|(quarry|gravel) (road|rd|lane|house|run|heights|lake|cove|bay|tile|kitchen)|paint|stone creek|mortgage|driveway|heating|grain|grape|wine|can crush|car crush|auto|tacos?|climb|skate|bike|barn|senior|project central|quartz|sandbag|asphalt$"), work)),
    ("aggregates", "Quarry, sand and gravel", both(cat("b2b_quarry", "sand_and_gravel_supplier"), named(r"rock|stone|sand|gravel|material|crush|aggregate|quarry|pit\b", r"\bart|patio|topsoil|bark"))),

    ("contractors", "Concrete pumping", named(r"concrete (boom )?pump|brundage-?\s?bone|\bpumping.*concrete|\bconco (co|pump)|theconco|conco companies", r"parts|sales|repair")),
    ("contractors", "Cutting, coring and demolition", both(named(r"concrete (cut|saw|coring|drill|demol|break|remov)|(cutting|coring|sawing) (&|and) (cor|drill|saw|break).*|penhall|cut-?all"), work)),
    ("contractors", "Repair, lifting and restoration", both(named(r"concrete (repair|lift|level|raising|restor|resurf|rehab|protect)|(slab|mud) ?jack|foam ?jack|shotcrete|gunite|structural (concrete )?repair"), work)),
    ("contractors", "Decorative, polishing and coatings", both(named(r"(decorative|stamped|polished|custom|architectural|artistic) concrete|concrete (polish|coat|design|art|stain|grind|floor|finish|creation|surfac|seal)|terrazzo", r"finishers? local"), work)),
    ("contractors", "Asphalt and paving", both(either(named(r"\bpaving\b|\basphalt\b"), cat("paving_contractor")), named(r"pav|asphalt|concrete", r"seal ?coat only|public works|paver|brick|stone|recycl|assoc"), work)),
    ("contractors", "Masonry", both(named(r"\bmasonry\b|\bmasons?\b.*(llc|inc|construct)", r"suppl|lodge|temple|chimney|jar|bee"), work)),
    ("contractors", "Concrete and flatwork", both(named(r"\bconcrete\b|\bflatwork|curb (&|and) gutter|foundations? (&|and) flat", r"^concrete$|suppl|museum|herald|town of|post office|concrete (treehouse|wa\b|jungle|rose|cowboy|studio|jewel|records)|statu|furniture|curbside"), work)),
    ("contractors", "Commercial and civil contractor", both(named(
        r"\bsellen con|\bgly con|skanska|^turner construction|hoffman construction co|^mortenson( company| construction)?$|lease crutcher|bnbuilders|andersen construction|howard s\.? wright(?!.*fountain)|"
        r"swinerton|walsh (group|construction)|^kiewit|absher con|lydig con|garco con|graham (contracting ltd|construction (&|and) man)|fortis construction|exxel pacific|korsmo con|\bpcl con|dpr construction|"
        r"^clark construction group|j\.?e\.? dunn|hensel phelps|layton constr|mcalvain con|mcalvain comp|engineered structures,? inc|kirby nagelhout|perlo construction|r ?& ?h construction( co\.?)?$|emerick construction|"
        r"bremik|lcg pence|wildish (construction|standard|building)|okland|\bbig-d con|guy f\.? atkinson|flatiron con|max j\.? kuney|imco general|scarsella|tapani (inc|under)|rotschy|selland con|goodfellow bros|interwest construction, inc|"
        r"ceccanti|manson constr|pacific pile|hamilton construction co|foushee|\brafn co|abbott construction|w\.?g\.? clark|venture general|berschauer (group|phillips)|bouten|leone (&|and) keeble|"
        r"fowler general|chervenell|stacy (&|and)? ?witbeck|sundt con|colas construction|walen con|poe construction|starline con|granite construction|acme concrete paving|"
        r"concrete placing co|nw construction gen|condon-?johnson|malcolm drilling|chinn construction|howard s wright|gordon n\.? ball|central washington asphalt|apollo (inc|mech)|ideal contracting|k ?& ?e excav|kerr contractors|slayden", r"roof|glass|real estate|podcast|mechanical|warehouse|job office|shop facility|joint venture"), lambda r: not re.search(r"podcast|abbottremodels|andersenhomes", r["web"] or ""))),

    ("agencies", "Port", both(named(r"^the port of |^port of ", r"subs|call\b|entry|play|hope|market|rv |trail|park|police|fire|restaurant|camp|tocama|badg|terminal|pier|dock|cruise|wash|business|museum|visitor|yacht|cold|boardwalk|shipyard|railroad|cenex|commissary|airport|riverfront|term "), lambda r: r["cat"] not in ("sandwich_shop",))),
    ("agencies", "State transportation department", both(named(r"(washington|oregon|idaho).*(department of transportation|transportation dep)|^wsdot|^odot\b", r"library|puc|good to go|parking|blocks|geometr|port of entry|repair|moving|museum|mech|rest area|camera|ferry|connor|dmv"), lambda r: r["cat"] in CIVIC or r["cat"] == "travel_service")),
    ("agencies", "Transit agency", both(named(r"^sound transit$|^trimet$|^tri-met|sound transit (head|admin|union)|^valley regional transit$|^community transit$|^pierce transit$|^intercity transit$|^c-tran$|^king county metro( transit)?$|^spokane transit authority$|^lane transit district$|^cherriots$"), lambda r: r["cat"] not in ("bus_station",))),
    ("agencies", "City, county or highway district", both(named(r"public works|highway district|county road dep|bureau of transportation|seattle department of transportation|\bsdot\b", r"school|association|parallel|recycl|annex|fleet|library|police"), cat(*CIVIC))),
]

# ---------------------------------------------------------------- names
SUFFIX = rx(r"[,.]?\s*\b(inc|llc|l\.l\.c|co|corp|corporation|company|ltd|incorporated|pllc|p\.?s|p\.?c|lp|llp)\b\.?")
ALIAS = [  # today's name for companies that changed theirs
    (rx(r"^(cadman|lehigh (hanson|northwest|nw)|heidelberg)\b"), "heidelberg"),
    (rx(r"^(glacier (northwest|nw)|cal ?portland)\b"), "calportland"),
    (rx(r"^(lafarge|holcim|amrize)\b"), "amrize"),
    (rx(r"^oldcastle (precast|infra)"), "oldcastle infrastructure"),
    (rx(r"^(ltm|knife river)\b"), "knife river"),
    (rx(r"^central pre-?mix\b(?!.*prestress)"), "central premix"),
    (rx(r"^brundage"), "brundage bone"),
    (rx(r"\bconco (comp|pump)"), "conco"),
    (rx(r"^howard s\.? wright"), "howard s wright"),
]
STOP = set("the and of a at inc llc co company services service northwest nw pacific washington oregon idaho seattle portland boise "
           "concrete construction engineering engineers architects architecture group associates design consulting products materials supply sand gravel".split())
KNOWN_SITES = {"heidelberg": ("heidelbergmaterials", "cadman", "lehighhanson"), "calportland": ("calportland",),
               "amrize": ("amrize", "holcim", "lafarge"), "central premix": ("cpminland", "centralpremix", "cprestress"),
               "knife river": ("kniferiver",), "oldcastle infrastructure": ("oldcastle",), "conco": ("conco",)}


def plain(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]+", " ", s.replace("&", " and ").replace("'", ""))).strip()


def key(name):
    """The name with company endings and spelling differences removed."""
    for p, k in ALIAS:
        if p.search(name):
            return k
    k = plain(SUFFIX.sub(" ", re.sub(r"\([^)]*\)?", " ", name)))
    k = re.sub(r"\bredi mix\b", "ready mix", k)
    return re.sub(r"\b(the|and)\b ?", "", k).strip()


def domain(url):
    return re.sub(r"^www\d?\.", "", re.sub(r"^https?://", "", (url or "").lower()).split("/")[0].split("?")[0])


def website(name, url, public=False):
    """The site's home address, only when the domain visibly belongs to the name."""
    d = domain(url)
    if d.count(".") > 1 and not re.search(r"\.(gov|us|edu)$", d):
        d = ".".join(d.split(".")[-2:])
    if any(w in d for w in KNOWN_SITES.get(key(name), ())):
        return "https://" + d + "/"
    if re.search(r"\.(ca|ae|uk|au)$", d) or (re.search(r"\.(gov|us)$", d) and not public):
        return ""
    if not d or re.search(r"facebook|instagram|linkedin|yelp|google|yellowpages|buildzoom|dexknows|business\.site|lni\.wa|ccb|linktr|houzz|angi|bbb\.org|mapquest|square\.site", d):
        return ""
    host = plain(d.rsplit(".", 1)[0]).replace(" ", "")
    words = plain(SUFFIX.sub(" ", name)).split()
    long = [w for w in words if len(w) > 3 and w not in STOP]
    initials = "".join(w[0] for w in words if w not in ("and", "of", "the"))
    first = words[0] if words else ""
    if any(w in host for w in long) or (len(initials) > 2 and initials[:3] == host[:3]) or (len(first) in (2, 3) and host.startswith(first)):
        return "https://" + d + "/"
    if re.search(r"\.(gov|us|edu)$", d):
        return "" if d == "dot.gov" else "https://" + d + "/"
    return ""


def tidy(name):
    n = re.sub(r"\s+", " ", name).strip(" -|,")
    n = re.split(r"\s+\|\s+", n)[0]
    n = re.sub(r"\s*\((not|formal|form)[^)]*\)?", "", n, flags=I)
    if len(n) > 60:
        n = re.split(r"\s+[-–—]\s+", n)[0]
    if n.isupper() and len(n) > 8:
        n = n.title()
    n = re.sub(r"\b(Llc|LLc)\b", "LLC", n); n = re.sub(r"\bPllc\b", "PLLC", n); n = re.sub(r"\bA Crh\b", "A CRH", n)
    n = re.sub(r"'S\b", "'s", n)
    return n


def metres(a, b):
    k = math.cos(math.radians(a["lat"]))
    return 111320 * math.hypot(a["lat"] - b["lat"], (a["lon"] - b["lon"]) * k)


def state_of(r):
    z = (r["zip"] or "")[:3]
    if z.isdigit():
        n = int(z)
        return "WA" if 980 <= n <= 994 else "OR" if 970 <= n <= 979 else "ID" if 832 <= n <= 838 else ""
    return {"US-WA": "WA", "US-OR": "OR", "US-ID": "ID"}.get(r["region"], "")


def classify(r):
    if r["cat"] and BAD_CATEGORY.search(r["cat"]):
        return None
    if BAD_NAME.search(r["name"]):
        return None
    for group, kind, test in RULES:
        if test(r):
            return group, kind
    return None


# ---------------------------------------------------------------- reading
def fetch(path):
    import concurrent.futures as cf, urllib.request
    import fsspec, pyarrow as pa, pyarrow.compute as pc, pyarrow.parquet as pq
    bucket = "https://overturemaps-us-west-2.s3.amazonaws.com/"
    listing = urllib.request.urlopen(f"{bucket}?list-type=2&prefix=release/{RELEASE}/theme=places/type=place/").read().decode()
    fs = fsspec.filesystem("https")

    def one(name):
        f = pq.ParquetFile(fs.open(bucket + name, block_size=2**21))
        meta, tables = f.metadata, []
        col = {meta.row_group(0).column(i).path_in_schema: i for i in range(meta.num_columns)}
        for g in range(meta.num_row_groups):
            stat = lambda n: meta.row_group(g).column(col["bbox." + n]).statistics
            if stat("xmin").min > BOX[2] or stat("xmax").max < BOX[0] or stat("ymin").min > BOX[3] or stat("ymax").max < BOX[1]:
                continue
            t = f.read_row_group(g, columns=COLUMNS)
            b = t["bbox"].combine_chunks()
            v = lambda n: pc.struct_field(b, n)
            tables.append(t.filter(pc.and_(pc.and_(pc.less_equal(v("xmin"), BOX[2]), pc.greater_equal(v("xmax"), BOX[0])),
                                           pc.and_(pc.less_equal(v("ymin"), BOX[3]), pc.greater_equal(v("ymax"), BOX[1])))))
        return tables

    with cf.ThreadPoolExecutor(6) as pool:
        t = pa.concat_tables([t for ts in pool.map(one, re.findall(r"<Key>([^<]*\.parquet)<", listing)) for t in ts],
                             promote_options="permissive")
    pq.write_table(t, path)
    print(t.num_rows, "places written to", path)


def read(path):
    import pyarrow.parquet as pq
    for batch in pq.ParquetFile(path).iter_batches(50000, columns=COLUMNS):
        for p in batch.to_pylist():
            a = (p["addresses"] or [{}])[0]
            if (a.get("country") or "US") != "US" or p["operating_status"] not in (None, "open"):
                continue
            source = (p["sources"] or [{}])[0]
            yield dict(id=p["id"], conf=p["confidence"] or 0, name=(p["names"] or {}).get("primary") or "",
                       addr=a.get("freeform") or "", city=a.get("locality") or "", region=a.get("region") or "",
                       zip=a.get("postcode") or "", web=(p["websites"] or [None])[0], cat=(p["taxonomy"] or {}).get("primary"),
                       set=source.get("dataset"), lat=p["bbox"]["ymin"], lon=p["bbox"]["xmin"])


def score(r):
    return (r["conf"] >= .75, bool(r["addr"]), bool(r["site"]), r["conf"])


def merge(rows):
    """One row per location: same name close by, same name at the same address, or same name with no address."""
    groups = collections.defaultdict(list)
    for r in sorted(rows, key=score, reverse=True):
        kept = groups[(r["key"], r["state"])]
        twin = next((k for k in kept if metres(k, r) < 600
                     or (plain(k["addr"]) and plain(k["addr"])[:12] == plain(r["addr"])[:12])
                     or (k["city"].lower() == r["city"].lower() and (not r["addr"] or metres(k, r) < 2500 or r["conf"] < .8))), None)
        if twin:
            twin["site"] = twin["site"] or r["site"]
        else:
            kept.append(r)
    rows = [r for g in groups.values() for r in g]
    # The same firm under two spellings: same website, same city, one name inside the other.
    kept, seen = [], collections.defaultdict(list)
    for r in sorted(rows, key=score, reverse=True):
        near = seen[(r["site"], r["city"].lower(), r["state"])] if r["site"] else []
        if any((k["key"].startswith(r["key"][:9]) or r["key"].startswith(k["key"][:9]))
               and (metres(k, r) < 1000 or not r["addr"]) for k in near):
            continue
        near.append(r)
        kept.append(r)
    return kept


# Listings in the open data that turned out to be closed, with the reason and the date it was found.
CLOSED = {
    "ov-cbd3caea9096": "Harris Rebar, Auburn WA: state stormwater permit ended Aug 2026, site reported empty (Dec 2026)",
}


def short_id(r):
    return "ov-" + r["id"].replace("-", "")[:12]


def already_listed(rows):
    """Drop anything we already hold, checked by hand, in locations.csv, directory-additions.csv or community.csv."""
    ours = []
    for path in (CURATED, ADDITIONS, COMMUNITY):
        if os.path.exists(path):
            for r in csv.DictReader(open(path, encoding="utf-8")):
                if r.get("layer") != "projects" and r.get("category") != "Projects" and r.get("action", "add") == "add":
                    ours.append(dict(key=key(r["name"]), lat=float(r["lat"]), lon=float(r["lon"]), addr=r["address"],
                                     id=r["id"]))
    street = lambda a: plain(a)[:14]
    same = lambda a, b: (a["key"] == b["key"] or a["key"][:7] == b["key"][:7]) and metres(a, b) < 1500 \
        or (len(street(a["addr"])) > 9 and street(a["addr"]) == street(b["addr"]) and metres(a, b) < 800)
    taken = {o["id"] for o in ours}
    return [r for r in rows if short_id(r) not in taken and short_id(r) not in CLOSED and not any(same(o, r) for o in ours)]


def soften(r):
    """Small firms are often registered at someone's home. Without a website of its own to point to,
    a contractor or design office is shown by city, with a pin that is only roughly right."""
    r["pin"] = "exact"
    if r["group"] in ("contractors", "design") and not r["site"]:
        r["pin"], r["addr"], r["zip"] = "approximate", "", ""
        r["lat"], r["lon"] = round(r["lat"], 2), round(r["lon"], 2)
    return r


def build(path, floor=.6):
    rows, towns = [], collections.defaultdict(list)
    for r in read(path):
        towns[(r["city"].lower(), state_of(r))].append((r["lat"], r["lon"]))
        if r["conf"] < floor or not r["name"]:
            continue
        r["state"] = state_of(r)
        if not r["state"] or not r["city"]:
            continue
        found = classify(r)
        if not found:
            continue
        r["group"], r["type"] = RELABEL.get(short_id(r), found)
        r["name"] = tidy(r["name"])
        r["key"], r["site"] = key(r["name"]), website(r["name"], r["web"], r["group"] in ("agencies", "knowledge", "labs"))
        rows.append(r)

    def near_town(r):
        """A pin far from the town in its own address is a mistake in the source."""
        spots = towns[(r["city"].lower(), r["state"])]
        middle = {"lat": statistics.median(p[0] for p in spots), "lon": statistics.median(p[1] for p in spots)}
        return len(spots) < 6 or metres(r, middle) < 30000

    return [soften(r) for r in already_listed(merge([r for r in rows if near_town(r)]))], len(rows)


def write(rows, out=OUT):
    rows.sort(key=lambda r: (CATEGORIES.index(category(r["group"], r["type"])), r["type"], r["state"], r["name"].lower(), r["city"], r["id"]))
    with open(out, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(FIELDS)
        for r in rows:
            city = r["city"].title() if r["city"].isupper() or r["city"].islower() else r["city"]
            w.writerow([short_id(r), category(r["group"], r["type"]), r["type"], r["name"], r["addr"], city, r["state"], r["zip"][:5],
                        f"{r['lat']:.5f}", f"{r['lon']:.5f}", r["pin"], r["site"], "Overture Maps, " + {"meta": "Meta"}.get(r["set"], str(r["set"])), CHECKED, "", "", "", "", ALSO.get(r["type"], ""), "", ""])
        if os.path.exists(ADDITIONS):
            w.writerows([r[k] for k in FIELDS] for r in csv.DictReader(open(ADDITIONS, encoding="utf-8")))


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("fetch", "build"):
        sys.exit(__doc__)
    if sys.argv[1] == "fetch":
        fetch(sys.argv[2])
    else:
        kept, found = build(sys.argv[2])
        write(kept, sys.argv[3] if len(sys.argv) > 3 else OUT)
        for (g, t), n in sorted(collections.Counter((r["group"], r["type"]) for r in kept).items()):
            print(f"{n:5} {g:15} {t}")
        print(found, "listings matched,", len(kept), "after removing duplicates")
