/* OpenBinder profiles (/research/binders/). Each entry is a card there and, apart from Point Edwards, its own page at /research/binders/<id>/.
   The Point Edwards profile is a project record: it stays in OB.research.binders in src/js/data.js and is drawn by src/js/research.js.
   Every statement names the published source it came from (by key, in the last place). These sum up other people's work and are not
   OpenBatch results. Never add a strength, a carbon saving or a ranking here. Sources opened and checked December 27, 2026;
   for journal papers behind a paywall, only the public abstract, highlights and introduction were read. */
const picture = require('../lens-picture.js');
const SRC = {
  plcVar: ['Portland Limestone Cement Variability, FHWA-HRT-25-116', 'Federal Highway Administration, 2025', 'https://highways.fhwa.dot.gov/sites/fhwa.dot.gov/files/FHWA-HRT-25-116.pdf', 'Government report'],
  aca: ['Blended Cements', 'American Cement Association (industry group)', 'https://www.cement.org/cement-concrete/blended-cements/', 'Industry guidance'],
  c595: ['C595/C595M, Specification for Blended Hydraulic Cements', 'ASTM International. Public summary only', 'https://store.astm.org/standards/c595_c595m', 'Standard'],
  c1157: ['C1157/C1157M, Performance Specification for Hydraulic Cement', 'ASTM International. Public summary only', 'https://store.astm.org/c1157_c1157m-25.html', 'Standard'],
  c989: ['C989/C989M, Specification for Slag Cement', 'ASTM International. Public summary only', 'https://store.astm.org/c0989_c0989m-26.html', 'Standard'],
  c1945: ['C1945, Specification for Natural Pozzolan for Use in Concrete', 'ASTM International. Public summary only', 'https://store.astm.org/c1945-26b.html', 'Standard'],
  c1912: ['C1912/C1912M, Specification for Supplementary Cementitious Material', 'ASTM International. Public summary only', 'https://store.astm.org/c1912_c1912m-26.html', 'Standard'],
  c1709: ['C1709, Guide for Evaluation of Alternative Supplementary Cementitious Materials', 'ASTM International. Public summary only', 'https://store.astm.org/c1709-22.html', 'Standard'],
  en15743: ['EN 15743:2010+A1:2015, Supersulfated cement', 'European standard. Public preview only', 'https://preview.sist.si/sist-preview/59508/8a4adcf985154a6083b4f089f3eeb8f0/SIST-EN-15743-2010-A1-2015.pdf', 'Standard'],
  fhwaScm: ['Supplementary Cementitious Materials, tech brief HIF-16-001', 'Federal Highway Administration, 2016', 'https://www.fhwa.dot.gov/pavement/concrete/pubs/hif16001.pdf', 'Government report'],
  sca: ['Why Slag Cement?', 'Slag Cement Association (industry group)', 'https://www.slagcement.org/why-slag-cement', 'Industry guidance'],
  sca13: ['Suggested Specifications for Slag Cement in Concrete, Information Sheet 13', 'Slag Cement Association (industry group)', 'https://www.slagcement.org/_files/ugd/8d54fa_d0ae4889f4eb4df8bf72abd3d77f19e7.pdf', 'Industry guidance'],
  sscRole: ['Exploring the role of calcium sulfate in supersulfated cement', 'De Ré and others, 2024. Public summary read', 'https://doi.org/10.1016/j.conbuildmat.2024.138535', 'Journal paper'],
  sscTemp: ['Influence of curing temperature on the process of hydration of supersulfated cements at early age', 'Angulski da Luz and Hooton, 2015. Public summary read', 'https://www.sciencedirect.com/science/article/pii/S0008884615001908', 'Journal paper'],
  rashad: ['Hydration and properties of sodium sulfate activated slag', 'Rashad and others, 2013. Public summary read', 'https://doi.org/10.1016/j.cemconcomp.2012.12.010', 'Journal paper'],
  duan: ['Sodium sulfate promotes alkali-activated steel slag and granulated blast furnace slag', 'Duan and others, 2025. Public summary read', 'https://doi.org/10.1016/j.conbuildmat.2025.143484', 'Journal paper'],
  liPlank: ['Superplasticizers for Calcined Clay Blended Cements', 'Li and others, American Concrete Institute, 2022. Abstract read', 'https://www.concrete.org/publications/internationalconcreteabstractsportal.aspx?ID=51736013&m=details', 'Journal paper'],
  pce: ['Effectiveness of PCE superplasticizers in calcined clay blended cements', 'Li and others, 2021. Public summary read', 'https://doi.org/10.1016/j.cemconres.2020.106334', 'Journal paper'],
  mnroad: ['Constructability report on the 2024 lower-carbon concrete test sections at MnROAD', 'Minnesota Department of Transportation, 2026', 'https://edocs-public.dot.state.mn.us/edocs_public/DMResultSet/download?docId=39173702', 'Government report'],
  lc3: ['The Material', 'LC3 Project (research group behind LC3)', 'https://lc3.ch/the-material/', 'Research group'],
  lc3guide: ['Limestone Calcined Clay Cement: A sustainable alternative for the cement industry', 'LC3 Project, 2023', 'https://lc3.ch/wp-content/uploads/2023/02/LC3-A-sustainable-alternative-FINAL-EN-WEB2-2023.pdf', 'Research group'],
  lc3pave: ['Application of Industrially Produced LC3 to Pavements, AAC Blocks and Other Products', 'Conference paper, 2017', 'https://lc3.ch/wp-content/uploads/2023/03/Application-of-Industrially-Produced-LC3-of-pavements-AAC-Blocks-and-Other-Products_00160077.pdf', 'Conference paper'],
  vc3: ['The hydration, microstructure, and mechanical properties of vaterite calcined clay cement (VC3)', 'Cement and Concrete Research, 2024. Public summary read', 'https://www.sciencedirect.com/science/article/pii/S0008884623002880', 'Journal paper'],
  vatStable: ['Stabilizing mechanisms of metastable vaterite in cement systems', 'Zhao and others, 2024. Public summary read', 'https://doi.org/10.1016/j.cemconres.2024.107441', 'Journal paper'],
  forteraDoc: ['ReAct brochure for cement producers', 'Fortera (the maker), 2023', 'https://forteraglobal.com/wp-content/uploads/2024/11/cement_producers_brochure.pdf', 'Supplier'],
  fortera: ['ReCarb Cement Plant, Redding, California', 'Fortera (the maker), 2026', 'https://forteraglobal.com/fortera-recarb-cement-plant-redding-ca-usa/', 'Supplier'],
  alonso: ['Alkali-activated mortars: Workability and rheological behaviour', 'Alonso and others, 2017. Public summary read', 'https://doi.org/10.1016/j.conbuildmat.2017.04.020', 'Journal paper'],
  onepart: ['One-Part Alkali-Activated Materials: State of the Art and Perspectives', 'Qin and others, Polymers, 2022. Free to read', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9698974/', 'Journal paper'],
  sydney: ['Sustainable concrete road trial', 'City of Sydney', 'https://www.cityofsydney.nsw.gov.au/improving-streets-public-spaces/sustainable-concrete-road-trial', 'Project owner'],
  np: ['A Limited Performance Evaluation of Natural Pozzolans', 'National Ready Mixed Concrete Association (industry group)', 'https://www.nrmca.org/wp-content/uploads/NPfinal-report.pdf', 'Industry guidance'],
  uwzeo: ['Zeolite Concrete', 'University of Washington, Laboratory for Advanced Materials and Processes', 'https://depts.washington.edu/lampr/concrete/', 'Research group'],
  zajac: ['Supplementary cementitious materials based on recycled concrete paste', 'Zajac and others, 2023. Public summary read', 'https://doi.org/10.1016/j.jclepro.2022.135743', 'Journal paper'],
  dunant: ['Electric recycling of Portland cement at scale', 'Dunant and others, Nature, 2024', 'https://doi.org/10.1038/s41586-024-07338-8', 'Journal paper'],
  peProfile: ['Sulfated slag at Point Edwards', 'OpenBatch project record', '/research/binders/sulfated-slag/', 'OpenBatch record']
};

/* what a binder can be made from: name, colour in the drawings, and a few words on what it is */
const INGREDIENTS = {
  clinker: ['Portland clinker', '#6F7A7F', 'The part of cement that comes out of the kiln'],
  limestone: ['Ground limestone', '#EDE6D2', 'Finely ground rock'],
  gypsum: ['Gypsum or another sulfate', '#F3C9B4', 'Controls setting. In some binders, it starts the reaction'],
  slag: ['Slag', '#A9C2B8', 'Glassy grains left over from making iron'],
  clay: ['Heated clay', '#CB7F58', 'Clay heated until it becomes reactive'],
  pozzolan: ['Natural pozzolan', '#CDB98A', 'Volcanic ash, pumice, zeolite and similar'],
  ash: ['Fly ash', '#8D979B', 'Fine ash from burning coal'],
  alkali: ['Alkaline activator', '#7FB2C9', 'A chemical that starts the reaction in place of cement'],
  vaterite: ['Vaterite', '#BDEB73', 'A reactive form of calcium carbonate'],
  paste: ['Recovered cement paste', '#B3A79C', 'Fine material separated from old concrete']
};
const ROLES = { cement: ['Complete cement', 'Used on its own as the binder'], ingredient: ['Ingredient', 'Blended with cement or an activator'], family: ['Family', 'Several products under one name'] };
const STAGES = { everyday: 'In everyday use', projects: 'Placed on real projects', early: 'Mostly lab evidence so far' };

/* paste: which close-up in binder-lab/paste.js. lens: which powder in scm-lens/lens.js. watch and hard: [text, sources].
   parts: share of the cement by weight, [ingredient, low, high] */
const list = [
  { id: 'sulfated-slag', name: 'Sulfated slag at Point Edwards', aka: 'The binder in our first pour', role: 'cement', stage: 'projects', lens: 'b-point', ours: true,
    words: 'amrize super slag phase 1 woodway ggbfs sulfate',
    card: 'The binder we placed in October 2026. We’re still waiting for its exact makeup from the supplier.',
    makes: ['slag', 'gypsum'], makesNote: 'Exact makeup not confirmed', hardShort: 'Not described until the supplier confirms the makeup', proof: 'Roadway pavement, placed October 2, 2026. Some values are under review.', evidence: ['peProfile'],
    standard: 'Not assessed against any cement standard yet.', site: ['How fast does it gain strength in the cold?', 'Does the air stay in the mix?', 'How does the surface handle deicers?'],
    related: ['supersulfated-cement', 'sulfate-activated', 'slag-cement'] },

  { id: 'portland-limestone', name: 'Portland-limestone cement', aka: 'PLC, Type IL', role: 'cement', stage: 'everyday', lens: 'b-plc', paste: 'portland',
    words: 'ordinary portland cement opc type 1l il blended limestone',
    title: 'Portland-Limestone Cement (Type IL) Explained', description: 'What Type IL cement is made of, how it hardens, how much it varies from plant to plant, and what to record when you use it as the comparison mix.',
    card: 'Most of the cement used in the U.S. today. It’s portland cement with 5% to 15% ground limestone.',
    what: 'Portland-limestone cement is ordinary portland cement with more finely ground limestone in it. Bags and mill reports call it Type IL. It’s now the majority of the cement used in the United States.', whatSrc: ['aca', 'plcVar'],
    makes: ['clinker', 'limestone', 'gypsum'], parts: [['clinker', 85, 95, 'and gypsum'], ['limestone', 5, 15]], partsNote: 'The range allowed for Type IL. The number on the mill report, such as Type IL(10), is the limestone share.', partsSrc: ['plcVar', 'aca'],
    hard: [['The clinker reacts with water and forms calcium silicate hydrate, the glue that gives concrete its strength.', ['fhwaScm']], ['It also forms calcium hydroxide, which adds little strength. Many of the other binders here work by using it up.', ['fhwaScm']]],
    hardShort: 'Reacts with water by itself',
    watch: [['Limestone content can vary by 2.5 points either way, so Type IL(10) can hold 7.5% to 12.5%.', ['plcVar']], ['Four samples from one plant over 15 months reacted much the same in the first week, though the purity of the limestone changed.', ['plcVar']]],
    site: ['Does this lot need more water or set differently from the last one?', 'How do the usual water reducer and air entrainer respond to it?', 'What were the actual test ages when we compare it with another binder?'],
    standard: 'ASTM C595 and AASHTO M 240, as Type IL.', standardSrc: ['plcVar', 'c595'],
    proof: 'National surveys and everyday use.', evidence: ['plcVar', 'aca'],
    role2: 'It’s the natural comparison mix. A new binder means more when it’s placed next to the cement a crew already knows.',
    related: ['lc3', 'slag-cement', 'calcined-clay'] },

  { id: 'slag-cement', name: 'Slag cement', aka: 'GGBFS, ground granulated blast-furnace slag', role: 'ingredient', stage: 'everyday', lens: 'slag', paste: 'pozzolan',
    words: 'ggbs blast furnace grade 100 120',
    title: 'Slag Cement as a Binder Ingredient', description: 'How slag cement hardens, why it isn’t the same as sulfated slag or supersulfated cement, and which binders on OpenBinder are built from it.',
    card: 'Glassy slag from ironmaking, ground to a powder. Several other binders here are built from it.',
    what: 'Molten slag from a blast furnace is chilled fast, so it turns to glassy grains, then ground as fine as cement. It replaces part of the portland cement in a mix.', whatSrc: ['sca'],
    makes: ['slag'],
    hard: [['Slag reacts with water, but slowly. Portland cement gives it a push by releasing calcium hydroxide, which breaks down the glass.', ['fhwaScm']], ['It then forms the same kind of glue as portland cement does.', ['fhwaScm']]],
    hardShort: 'Reacts slowly, and needs cement or an activator to start it',
    watch: [['It can set much later than plain cement.', ['fhwaScm']], ['Slag cement is one ingredient. Sulfated slag and supersulfated cement are finished binders made with slag, so their results can’t be swapped.', ['en15743', 'c989']], ['The industry’s own guide asks for trial batches, because results change with temperature and the rest of the mix.', ['sca13']]],
    site: ['How much later can the crew start finishing in cold weather?', 'Does the air content hold with this cement and admixture?', 'How long was it cured, and how?'],
    standard: 'ASTM C989, in Grades 80, 100 and 120.', standardSrc: ['c989'],
    proof: 'Made in the United States since 1896.', evidence: ['sca', 'fhwaScm'],
    scm: ['slag-cement', 'Slag cement on OpenSCM'], related: ['supersulfated-cement', 'sulfate-activated', 'alkali-activated', 'sulfated-slag'] },

  { id: 'supersulfated-cement', name: 'Supersulfated cement', aka: 'SSC', role: 'cement', stage: 'early', lens: 'b-sulfate', paste: 'sulfate',
    words: 'ssc sulphated en 15743 ettringite calcium sulfate',
    title: 'Supersulfated Cement: What It Is and How It Hardens', description: 'Supersulfated cement is mostly slag, started by calcium sulfate. What it’s made of, why it gains strength slowly in the cold, and what isn’t known on site.',
    card: 'Mostly slag, with calcium sulfate to start the reaction and very little portland cement.',
    what: 'Supersulfated cement turns the usual recipe around. Slag does most of the work, and calcium sulfate, such as gypsum, sets it off. Europe has a standard for it.', whatSrc: ['en15743', 'sscRole'],
    makes: ['slag', 'gypsum', 'clinker'], parts: [['slag', 75, 85], ['gypsum', 10, 20], ['clinker', 0, 5, 'or another activator']], partsNote: 'The usual range in published studies. It isn’t the makeup of the Point Edwards binder, which hasn’t been confirmed.', partsSrc: ['sscRole'],
    hard: [['A little portland cement or another activator reacts first and helps the slag dissolve.', ['sscTemp']], ['The slag then reacts with the sulfate. Needle-shaped crystals called ettringite grow between the grains, along with the usual glue.', ['sscTemp']]],
    hardShort: 'Sulfate starts the slag reacting, and needle-shaped crystals grow',
    watch: [['It gives off less heat and has lower early strength than common cements.', ['en15743']], ['With one of the slags tested, mortar cured at 122°F was almost twice as strong as mortar cured at 55°F. Cold weather matters.', ['sscTemp']], ['It resists sulfates and other aggressive surroundings.', ['en15743']]],
    site: ['How long is the wait before finishing on a cold morning?', 'Does the surface stay sound as it dries?', 'Does a different source of calcium sulfate change how it flows?'],
    standard: 'EN 15743 in Europe. U.S. projects would need their own approval.', standardSrc: ['en15743'],
    proof: 'A European standard and laboratory studies.', evidence: ['en15743', 'sscRole', 'sscTemp'],
    related: ['sulfated-slag', 'sulfate-activated', 'slag-cement'] },

  { id: 'sulfate-activated', name: 'Sulfate-activated binders', aka: 'The wider family', role: 'family', stage: 'early', lens: 'b-activated', paste: 'sulfate',
    words: 'sodium sulfate steel slag activated family',
    title: 'Sulfate-Activated Binders: A Family, Not One Product', description: 'Different sulfates start slag reacting in different ways. How sodium sulfate and calcium sulfate systems compare, and why results from one don’t cover another.',
    card: 'Any binder where a sulfate starts the reaction. The type of sulfate changes the chemistry.',
    what: 'This is the whole family of binders where a sulfate helps slag or a similar powder react. Supersulfated cement, which uses calcium sulfate, is one member. Others use sodium sulfate.', whatSrc: ['en15743', 'rashad'],
    makes: ['slag', 'gypsum', 'alkali'], makesNote: 'Depends on the product',
    hard: [['With sodium sulfate, the mix becomes more alkaline as it reacts, and that’s what makes the slag form its glue.', ['duan']], ['Ettringite crystals form too, in amounts that depend on the dose.', ['duan']]],
    hardShort: 'Sulfate starts the slag reacting, in more than one way',
    watch: [['Early strength is usually low with sodium sulfate.', ['rashad']], ['Grinding the slag finer raised strength more than adding extra sodium sulfate did.', ['rashad']], ['Two products in this family can behave very differently, so ask which sulfate is in the bag.', ['duan', 'en15743']]],
    site: ['Which sulfate is it, and how much of it dissolves?', 'How does setting change between 40°F and 70°F?', 'Does it swell or shrink over the first months?'],
    standard: 'No single standard covers the family.', standardSrc: [],
    proof: 'Laboratory studies on paste and mortar.', evidence: ['rashad', 'duan'],
    related: ['supersulfated-cement', 'sulfated-slag', 'alkali-activated'] },

  { id: 'calcined-clay', name: 'Calcined clay', aka: 'Heated clay, metakaolin', role: 'ingredient', stage: 'projects', lens: 'clay', paste: 'pozzolan',
    words: 'metakaolin kaolinite cc heated',
    title: 'Calcined Clay as a Binder Ingredient', description: 'Clay heated to about 1,300 to 1,500°F becomes reactive. How it works with cement, why it makes a mix stiffer, and what to check on site.',
    card: 'Clay heated until it becomes reactive. It’s the key ingredient in LC3.',
    what: 'Some clays, mainly those with kaolinite, become reactive when they’re heated to about 1,300 to 1,500°F. A cement kiln runs near 2,600°F. The purest form is called metakaolin.', whatSrc: ['lc3guide', 'lc3'],
    makes: ['clay'],
    hard: [['It doesn’t harden with water alone. It uses up the calcium hydroxide that portland cement releases and turns it into more glue.', ['fhwaScm']]],
    hardShort: 'Uses up what portland cement releases, and makes more glue',
    watch: [['It makes a mix stiffer. In one study, replacing 40% of the cement with a clay rich in metakaolin raised the water demand by 85%.', ['pce']], ['It takes more water reducer, and slump is harder to hold. The authors called that a real challenge for ready-mix.', ['liPlank']], ['Clays differ, and the effect is milder with less metakaolin.', ['liPlank']]],
    site: ['How much slump is left when the truck reaches the slab?', 'Which water reducer works with this clay?', 'Does it feel sticky under the tools?'],
    standard: 'ASTM C1945, as a natural pozzolan.', standardSrc: ['c1945'],
    proof: 'Many laboratory studies and some paved sections.', evidence: ['liPlank', 'pce', 'mnroad'],
    scm: ['calcined-clay', 'Calcined clay and LC3 on OpenSCM'], related: ['lc3', 'natural-pozzolans', 'portland-limestone'] },

  { id: 'lc3', name: 'LC3', aka: 'Limestone calcined clay cement', role: 'cement', stage: 'projects', lens: 'b-lc3', paste: 'lc3',
    words: 'limestone calcined clay cement lc3-50 ternary',
    title: 'LC3 Cement: Limestone Calcined Clay Cement Explained', description: 'LC3 swaps up to half the clinker for calcined clay and limestone. See what goes in, how the two work together and what a crew would need to find out.',
    card: 'Clinker, heated clay and limestone. The clay and limestone react together, so half the clinker can go.',
    what: 'LC3 is a blended cement. Heated clay and ground limestone take the place of up to half of the clinker, the part that needs the hottest kiln.', whatSrc: ['lc3', 'lc3guide'],
    makes: ['clinker', 'clay', 'limestone', 'gypsum'], parts: [['clinker', 50, 50], ['clay', 30, 30], ['limestone', 15, 15], ['gypsum', 5, 5]], partsNote: 'LC3-50, the best-known published blend. Others exist. This is the cement powder, not a concrete mix design.', partsSrc: ['lc3guide'],
    hard: [['Alumina from the clay reacts with the limestone and helps fill the pores.', ['lc3']], ['The clay also reacts with what the clinker releases, as it does in other mixes. Together they make up for much of the missing clinker.', ['lc3', 'fhwaScm']]],
    hardShort: 'Clay and limestone react together and fill the pores',
    watch: [['It can be weak on the first day, which researchers name as a limit on wider use.', ['vc3']], ['In India, plain, reinforced and fiber-reinforced pavements were placed with LC3 using the usual methods.', ['lc3pave']], ['On Minnesota’s test road, the LC3 mix needed extra water and admixture on the day.', ['mnroad']]],
    site: ['How long does it stay workable from the truck to the broom?', 'Can it be pumped without extra water?', 'When is it strong enough to saw or open?'],
    standard: 'ASTM C595 or C1157, if the actual cement meets the requirements.', standardSrc: ['aca', 'c1157'],
    proof: 'Pavements in India and a test section in Minnesota.', evidence: ['lc3pave', 'mnroad'],
    scm: ['calcined-clay', 'Calcined clay and LC3 on OpenSCM'], related: ['calcined-clay', 'portland-limestone', 'vaterite'] },

  { id: 'vaterite', name: 'Vaterite-based binders', aka: 'Reactive calcium carbonate', role: 'family', stage: 'projects', lens: 'b-vaterite', paste: 'vaterite',
    words: 'fortera react calcium carbonate carbon capture mineralization co2',
    title: 'Vaterite-Based Cement: Reactive Calcium Carbonate', description: 'Vaterite is limestone’s more reactive cousin and can be made with captured CO₂. How it hardens, what its maker reports and what independent studies show.',
    card: 'The same compound as limestone in a more reactive form. It can be made with captured CO₂.',
    what: 'Vaterite is calcium carbonate, like limestone, but its crystals are less stable, so it reacts more readily. It can be blended into cement, and one maker also offers it as a binder by itself.', whatSrc: ['vatStable', 'vc3', 'forteraDoc'],
    makes: ['vaterite', 'clinker'], makesNote: 'Some products use no clinker',
    hard: [['In water, vaterite can dissolve and grow back as calcite, the stable form found in limestone.', ['vatStable']], ['Inside portland cement, it has been seen to stay as vaterite even after long curing. How it works depends on the blend.', ['vatStable']]],
    hardShort: 'Dissolves and grows back as calcite, or reacts inside a blend',
    watch: [['In a laboratory study, a cement with vaterite and calcined clay hydrated faster and was stronger than LC3 made with ordinary limestone.', ['vc3']], ['Fortera, the maker, reports a 15,000 ton per year plant in Redding, California, and several finished projects. We haven’t checked those results.', ['fortera']]],
    site: ['Is it a blend or the whole binder?', 'How does it set and finish with the usual admixtures?', 'How does its environmental declaration count the captured CO₂?'],
    standard: 'Depends on the product. The maker names ASTM C595 and C1157 for blends.', standardSrc: ['forteraDoc'],
    proof: 'Projects reported by the maker, and independent lab studies.', evidence: ['fortera', 'vc3', 'vatStable'],
    scm: ['new-materials', 'New and engineered SCMs on OpenSCM'], related: ['lc3', 'recycled-cement', 'portland-limestone'] },

  { id: 'alkali-activated', name: 'Alkali-activated binders', aka: 'AAM, includes geopolymers', role: 'family', stage: 'projects', lens: 'b-alkali', paste: 'alkali',
    words: 'geopolymer aam waterglass sodium silicate hydroxide fly ash slag',
    title: 'Alkali-Activated Binders and Geopolymer Concrete', description: 'Slag or fly ash hardened with an alkaline activator in place of portland cement. How it works, why admixtures behave differently, and a Sydney road trial.',
    card: 'Slag, fly ash or clay hardened by an alkaline chemical in place of portland cement.',
    what: 'These binders can do without portland cement. An alkaline chemical dissolves slag, fly ash or heated clay, which then sets into a solid. Geopolymers are part of this family, but not all of it.', whatSrc: ['onepart'],
    makes: ['slag', 'ash', 'clay', 'alkali'], makesNote: 'Slag, fly ash or both, plus an activator',
    hard: [['The activator breaks the grains down, and what dissolves links up into a gel.', ['onepart']], ['Powders with more calcium, such as slag, form one kind of gel. Low-calcium ones, such as fly ash, form another and often need heat.', ['onepart']]],
    hardShort: 'An alkaline chemical dissolves the grains, and they set as a gel',
    watch: [['Slag-based versions can set very quickly.', ['onepart', 'alonso']], ['Admixtures made for portland cement often don’t work as expected.', ['alonso']], ['Traditional activators are corrosive, so crews need protection and training.', ['duan']]],
    site: ['How many minutes are there between mixing and finishing?', 'What safety gear and wash-out plan does the activator need?', 'How much does it shrink in the first weeks?'],
    standard: 'Usually approved project by project, on performance.', standardSrc: [],
    proof: 'Sydney paved a street section next to ordinary concrete in 2019, and researchers followed it for three months.', evidence: ['sydney', 'onepart'],
    scm: ['coal-ash', 'Fly ash and harvested coal ash on OpenSCM'], related: ['slag-cement', 'sulfate-activated', 'calcined-clay'] },

  { id: 'natural-pozzolans', name: 'Natural pozzolans', aka: 'Volcanic ash, pumice, zeolite', role: 'ingredient', stage: 'projects', lens: 'pumice', paste: 'pozzolan',
    words: 'class n perlite tuff roman diatomaceous zeolite volcanic',
    title: 'Natural Pozzolans as a Binder Ingredient', description: 'Volcanic ash, pumice and zeolite can replace part of the cement. How the reaction works, why every deposit is different and where Northwest research stands.',
    card: 'Volcanic ash, pumice, zeolite and similar minerals. Each deposit behaves differently.',
    what: 'These minerals come out of the ground able to react with cement. Some only need grinding or drying, and others need heat. Volcanic ash and pumice are examples.', whatSrc: ['fhwaScm'],
    makes: ['pozzolan'],
    hard: [['A pozzolan needs water and the calcium hydroxide that portland cement releases. It turns that into more glue, which makes the paste denser.', ['fhwaScm']]],
    hardShort: 'Uses up what portland cement releases, and makes more glue',
    watch: [['Being a zeolite or a volcanic rock isn’t enough. Deposits differ, so each source has to be tested.', ['np']], ['The University of Washington is studying how natural zeolite affects strength and durability, including freezing and salt water.', ['uwzeo']]],
    site: ['How much more water does this source need?', 'Does it change how the surface closes?', 'Does strength catch up on the slab as it does in the lab?'],
    standard: 'ASTM C1945.', standardSrc: ['c1945'],
    proof: 'Laboratory studies and some paved sections.', evidence: ['uwzeo', 'mnroad'],
    scm: ['volcanic-pozzolans', 'Pumice and volcanic ash on OpenSCM'], scm2: ['zeolite', 'Zeolite on OpenSCM'], related: ['calcined-clay', 'portland-limestone', 'lc3'] },

  { id: 'recycled-cement', name: 'Recycled cement', aka: 'Recovered paste and fines', role: 'family', stage: 'early', lens: 'b-recycled', paste: 'pozzolan',
    words: 'recycled concrete fines rcp paste reclinker electric arc furnace steel circular carbonation',
    title: 'Recycled Cement From Old Concrete', description: 'Old cement paste can be treated to react again or melted back into clinker. What each route makes, what the research shows and what still needs a field test.',
    card: 'Old cement paste, treated so it reacts again. Crushed concrete used as gravel is something else.',
    what: 'When old concrete is broken up carefully, the fine cement paste can be separated from the stone and sand. Untreated, it’s mostly a filler. The research is about making it react again.', whatSrc: ['zajac'],
    makes: ['paste', 'clinker'], makesNote: 'Depends on the route',
    hard: [['Exposed to CO₂, the paste turns into a pozzolan, which reacts with fresh cement.', ['zajac']], ['Melted into glass, it behaves more like slag.', ['zajac']], ['Melted in a steel-recycling furnace, it can become portland clinker again.', ['dunant']]],
    hardShort: 'Depends on the treatment: a pozzolan, a slag-like glass or new clinker',
    watch: [['The three routes make three different materials, so “recycled” by itself doesn’t tell you how it will behave.', ['zajac', 'dunant']], ['The furnace route worked in industrial equipment, but it’s sensitive to how much silica comes in with the old paste.', ['dunant']]],
    site: ['Which concrete did it come from, and what was in it?', 'How much does one batch differ from the next?', 'How much more water does it need?'],
    standard: 'ASTM C1912 is one route for a treated powder. New clinker would follow the cement standards.', standardSrc: ['c1912', 'c1709'],
    proof: 'Laboratory studies and furnace trials.', evidence: ['zajac', 'dunant'],
    scm: ['new-materials', 'New and engineered SCMs on OpenSCM'], related: ['vaterite', 'portland-limestone', 'natural-pozzolans'] }
];

/* the picture of what's in the bag: one coloured layer for each ingredient, as deep as its share (the middle of a range) */
const sack = parts => {
  const mid = parts.map(p => (p[1] + p[2]) / 2), sum = mid.reduce((a, b) => a + b, 0), H = 190; let y = 226;
  const layers = parts.map((p, i) => { const h = mid[i] / sum * H; y -= h; return `<rect class="obd-layer" style="--i:${i}" x="30" y="${y.toFixed(1)}" width="180" height="${(h + .6).toFixed(1)}" fill="${INGREDIENTS[p[0]][1]}"/>` });
  return `<svg class="obd-sack" viewBox="0 0 240 250" aria-hidden="true"><defs><clipPath id="obd-sk"><path d="M52 36C44 90 46 170 50 214Q52 226 66 226H174Q188 226 190 214C194 170 196 90 188 36z"/></clipPath></defs><ellipse cx="122" cy="230" rx="84" ry="9" fill="#182523" opacity=".16"/><path d="M52 36C44 90 46 170 50 214Q52 226 66 226H174Q188 226 190 214C194 170 196 90 188 36z" fill="#F7F7F2"/><g clip-path="url(#obd-sk)">${layers.join('')}<path d="M62 30Q56 130 64 230" stroke="#fff" stroke-width="9" opacity=".3" fill="none"/></g><path d="M52 36C44 90 46 170 50 214Q52 226 66 226H174Q188 226 190 214C194 170 196 90 188 36" fill="none" stroke="#123B32" stroke-width="4" stroke-linejoin="round"/><path d="M44 20H196L188 38H52z" fill="#E8E7DF" stroke="#123B32" stroke-width="4" stroke-linejoin="round"/><path d="M60 29H180" stroke="#8D8673" stroke-width="2.4" stroke-dasharray="6 4"/></svg>`;
};
const share = p => p[1] === p[2] ? `${p[1]}%` : p[1] === 0 ? `up to ${p[2]}%` : `${p[1]}% to ${p[2]}%`;

const byId = Object.fromEntries(list.map(b => [b.id, b])), need = (o, k, b) => { if (!o[k]) throw new Error(`binders.js: ${b.id} names "${k}", which doesn't exist`); return o[k] };
const items = list.map(b => {
  const keys = [...new Set([...(b.whatSrc || []), ...(b.partsSrc || []), ...(b.hard || []).flatMap(h => h[1]), ...(b.watch || []).flatMap(h => h[1]), ...(b.standardSrc || []), ...b.evidence])];
  keys.forEach(k => need(SRC, k, b));
  const ref = ks => (ks || []).map(k => keys.indexOf(k) + 1).sort((x, y) => x - y);
  return { ...b, url: `/research/binders/${b.id}/`, roleName: need(ROLES, b.role, b)[0], stageName: need(STAGES, b.stage, b), sources: keys.map(k => SRC[k]),
    makesList: b.makes.map(k => ({ id: k, name: need(INGREDIENTS, k, b)[0], color: INGREDIENTS[k][1] })), relatedList: b.related.map(k => ({ id: k, name: need(byId, k, b).name })),
    sack: b.parts && sack(b.parts), picture: picture(b.lens), partsList: b.parts && b.parts.map(p => ({ name: INGREDIENTS[p[0]][0] + (p[3] ? ' ' + p[3] : ''), color: INGREDIENTS[p[0]][1], share: share(p) })),
    refs: { what: ref(b.whatSrc), parts: ref(b.partsSrc), standard: ref(b.standardSrc), evidence: ref(b.evidence) },
    hardList: (b.hard || []).map(h => ({ text: h[0], refs: ref(h[1]) })), watchList: (b.watch || []).map(h => ({ text: h[0], refs: ref(h[1]) })) };
});
/* every source once, with the binders that use it, grouped by kind */
const used = Object.values(SRC).map(s => ({ title: s[0], by: s[1], url: s[2], kind: s[3], binders: items.filter(b => b.sources.includes(s)).map(b => ({ name: b.name, url: b.url })) })).filter(s => s.binders.length);
const unused = Object.keys(SRC).filter(k => !items.some(b => b.sources.includes(SRC[k])));
if (unused.length) throw new Error('binders.js: no profile uses ' + unused.join(', '));

module.exports = {
  items, pages: items.filter(b => !b.ours), roles: Object.entries(ROLES).map(([id, r]) => ({ id, name: r[0], note: r[1] })), stages: Object.entries(STAGES).map(([id, name]) => ({ id, name })),
  ingredients: Object.entries(INGREDIENTS).map(([id, i]) => ({ id, name: i[0], color: i[1], note: i[2], binders: items.filter(b => b.makes.includes(id)).map(b => b.id) })),
  sources: used, sourceKinds: [...new Set(used.map(s => s.kind))],
  /* what the comparison needs in the browser */
  compare: JSON.stringify(items.map(b => ({ id: b.id, name: b.name, url: b.url, role: b.roleName, makes: b.makesList.map(m => [m.id, m.name, m.color]), note: b.makesNote || '', hard: b.hardShort, stage: b.stageName, proof: b.proof, standard: b.standard, site: b.site }))).replace(/</g, '\\u003c')
};
