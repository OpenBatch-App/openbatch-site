/* OpenSCM material profiles. Each entry makes its own page at /open-scm/<id>/ and a card on /open-scm/.
   Every statement about how a material behaves names the published source it came from (src, by key).
   These are summaries of other people's work, not OpenBatch results. Checked December 27, 2026. */
const SRC = {
  fhwa: ['Supplementary Cementitious Materials, tech brief HIF-16-001', 'Federal Highway Administration, 2016', 'https://www.fhwa.dot.gov/pavement/concrete/pubs/hif16001.pdf'],
  nas: ['Use of Supplementary Cementitious Materials for Concrete', 'National Academies, 2025', 'https://www.nationalacademies.org/read/29140/chapter/4'],
  sca: ['Slag cement: frequently asked questions', 'Slag Cement Association (industry group)', 'https://www.slagcement.org/faqs'],
  cptech: ['Cementitious Materials', 'National Concrete Pavement Technology Center', 'https://cptechcenter.org/cementitious-materials'],
  usgsSlag: ['Iron and Steel Slag, Mineral Commodity Summaries 2026', 'U.S. Geological Survey, 2026', 'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-iron-steel-slag.pdf'],
  acaa: ['Coal Ash Production and Use, 2025', 'American Coal Ash Association (industry group), December 2026', 'https://acaa-usa.org/wp-content/uploads/2026/12/News-Release-Coal-Ash-Production-and-Use-2025.pdf'],
  ashwork: ['ASH at Work, 2026 issue 1', 'American Coal Ash Association (industry group), 2026', 'https://acaa-usa.org/wp-content/uploads/2026/04/ASH-2026-1.pdf'],
  sfa: ['Silica Fume User’s Manual', 'Silica Fume Association (industry group)', 'https://www.silicafume.org/pdf/silicafume-users-manual.pdf'],
  lc3road: ['Performance and Limitations of Limestone Calcined Clay Cement Concrete for Pavement Applications', 'Luo and others, 2026', 'https://journals.sagepub.com/doi/10.1177/03611981261467329'],
  mnroad: ['Constructability report on the 2024 lower-carbon concrete test sections at MnROAD', 'Minnesota Department of Transportation, 2026', 'https://edocs-public.dot.state.mn.us/edocs_public/DMResultSet/download?docId=39173702'],
  chloride: ['Calcined clay in a chloride-rich environment: a review', 'RILEM committee TC 282-CCL, 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11266254'],
  rmi: ['Advance market commitments and the cement industry', 'RMI, December 2026', 'https://rmi.org/resources/how-advance-market-commitments-can-help-reduce-emissions-from-the-cement-industry'],
  uwblend: ['Increasing Blended Cement Use in Washington State', 'University of Washington, 2026', 'https://digital.lib.washington.edu/server/api/core/bitstreams/bf5daaa9-7eeb-4524-80e8-f6e381fbf97c/content'],
  txdot: ['Evaluating the Performance of Alternative Supplementary Cementing Material in Concrete, 0-6717-1', 'University of Texas for the Texas Department of Transportation', 'https://library.ctr.utexas.edu/ctr-publications/0-6717-1.pdf'],
  ucprc: ['Likely Alternative Supplementary Cementitious Materials in California', 'University of California for Caltrans', 'https://dot.ca.gov/-/media/dot-media/programs/research-innovation-system-information/documents/final-reports/final-stage-6-4-84-alternative-scm-sources-ucprc-tim-2023-04-tr0003-3775-rev-v2-a11y.pdf'],
  np: ['A Limited Performance Evaluation of Natural Pozzolans', 'National Ready Mixed Concrete Association', 'https://www.nrmca.org/wp-content/uploads/NPfinal-report.pdf'],
  specs: ['Updates on Cementitious Material Specifications', 'National Concrete Consortium, spring 2026', 'https://www.cptechcenter.org/wp-content/uploads/sites/7/2026/04/04a-Standards_NCC_Spring2026.pdf'],
  uwzeo: ['Zeolite Concrete', 'University of Washington, Laboratory for Advanced Materials and Processes', 'https://depts.washington.edu/lampr/projects/concrete'],
  deng: ['Improving the strength and reliability of mortar composites with zeolite substitution', 'Deng and others, 2024', 'https://doi.org/10.1016/j.cscm.2024.e04037'],
  fhwaBy: ['Use of Industrial Byproducts in Concrete Paving Applications, HIF-24-049', 'Federal Highway Administration, 2024', 'https://www.fhwa.dot.gov/pavement/concrete/pubs/hif24049.pdf'],
  glassLab: ['Lab Evaluation: Ground Glass Pozzolan', 'National Ready Mixed Concrete Association, 2024', 'https://www.nrmca.org/wp-content/uploads/Ground_Glass_Pozzolan.pdf'],
  glassWalk: ['Field Applications of Ground-Glass Concrete in Cold Climatic Region', 'American Concrete Institute, 2024', 'https://www.concrete.org/publications/internationalconcreteabstractsportal.aspx?id=51740781&m=details'],
  massdot: ['Recycled Ground-Glass Pozzolan for Use in Cement Concrete', 'Massachusetts Department of Transportation, 2025', 'https://www.mass.gov/doc/recycled-ground-glass-pozzolan-rggp-for-use-in-cement-concrete-and-comparison-with-other-alternative-constituent-materials-research-summary/download'],
  tip26: ['TIP 26: Evaluation of Cementitious Materials', 'National Ready Mixed Concrete Association, 2026', 'https://www.cptechcenter.org/wp-content/uploads/sites/7/2026/10/NRMCA_TIP26h-Evaluation-of-Cementitious-Materials.pdf'],
  revisions: ['Significant Recent Revisions to Cement and Concrete Standards', 'American Cement Association, 2026', 'https://www.cement.org/wp-content/uploads/2026/10/CI4810Giannini.pdf'],
  c1709: ['C1709, Guide for Evaluation of Alternative Supplementary Cementitious Materials', 'ASTM International, 2022', 'https://store.astm.org/c1709-22.html'],
  caltrans: ['Further Development Towards Implementation of Likely SCMs: research results', 'Caltrans, September 2026', 'https://dot.ca.gov/-/media/dot-media/programs/research-innovation-system-information/documents/research-results/task4392-rrs-09-26-a11y.pdf']
};

/* text, then the keys of its sources */
const list = [
  { id: 'slag-cement', name: 'Slag cement', art: 'slag',
    card: 'Ground blast-furnace slag. It can replace more of the cement than most other SCMs, but it sets more slowly.',
    title: 'Slag Cement in Concrete: Benefits and Field Questions',
    description: 'What slag cement does in concrete: later strength, lower heat and tighter paste, slower setting in the cold, and what a field trial could still answer.',
    what: 'When iron is made, the molten slag can be cooled quickly with water into glassy grains. Ground to a powder, those grains react with water and with portland cement and become part of the binder.',
    does: [
      ['Strength', 'Slower at first, then equal or higher later on.', ['fhwa', 'cptech']],
      ['Heat', 'Much less heat as it cures, which helps in thick placements. Mixes for those use up to 80% slag cement.', ['fhwa']],
      ['Durability', 'Water and salt move through the concrete more slowly.', ['cptech', 'sca']],
      ['Color', 'A lighter, more reflective surface.', ['cptech']]],
    offers: 'It’s well understood, it has had its own ASTM specification for decades, and it’s often used at 35% or more of the binder in paving mixes. That makes it one of the most direct ways to cut the cement in a mix.',
    offersSrc: ['cptech'],
    watch: ['Setting can be delayed once slag passes about 25% of the binder, and cold makes it slower.', 'Curing matters even more than usual. Poor curing can lead to surface scaling.', 'Supply is tight. The U.S. had granulators at only three operations in 2025, and much of the rest is imported and ground here.'],
    watchSrc: ['nas', 'fhwa', 'usgsSlag'],
    ask: ['How long does the crew wait before finishing at 45°F, 60°F and 80°F?', 'Which curing method gives the best surface?', 'How early can the slab be sawed, loaded or opened?'],
    spec: 'ASTM C989, with strength grades 80, 100 and 120.', specSrc: ['fhwa'],
    more: ['/research/binders/sulfated-slag/', 'We’ve placed concrete with a different slag-based product, a sulfated slag cement. Read that profile'] },

  { id: 'coal-ash', name: 'Fly ash and harvested coal ash', art: 'ash',
    card: 'The most widely used SCM. Newer supplies are dug up from old disposal sites and processed.',
    title: 'Fly Ash and Harvested Coal Ash in Concrete',
    description: 'How fly ash and harvested coal ash affect workability, strength, air and durability, how the ASTM C618 rules changed, and what crews still need to find out.',
    what: 'Fly ash is the fine powder caught in the exhaust of coal power plants. Harvested ash is older ash dug out of landfills and ponds, then dried and processed. Since 2023, ASTM C618 has covered both, along with ground bottom ash.',
    whatSrc: ['fhwa', 'ashwork'],
    does: [
      ['Workability', 'The round particles help the mix flow and can lower the water it needs.', ['nas']],
      ['Bleeding', 'Usually less bleed water.', ['nas']],
      ['Strength', 'Class F ash is slower early and equal or higher later. Class C ash gains strength faster.', ['fhwa']],
      ['Durability', 'Lower permeability. Class F ash is also very good at holding back alkali-silica reaction, which cracks concrete from the inside.', ['fhwa', 'nas']]],
    offers: 'Crews and plants already know how to work with it. Harvesting could also steady the supply: the industry counted 31 harvesting projects in 2026, with capacity approaching 7 million tons a year.',
    offersSrc: ['acaa'],
    watch: ['Leftover carbon can soak up the admixture that puts air in the concrete, so air content needs watching.', 'Ash from one source won’t always behave like ash from another. FHWA says it shouldn’t be treated as interchangeable.', 'Slow early strength can hold up cold-weather work.'],
    watchSrc: ['fhwa', 'nas'],
    ask: ['Does air content hold from the plant to the slab?', 'Does harvested ash finish like the fly ash the crew is used to?', 'How much do loads differ from one another?'],
    spec: 'ASTM C618, Class F or Class C.', specSrc: ['fhwa', 'nas'] },

  { id: 'silica-fume', name: 'Silica fume', art: 'fume',
    card: 'Extremely fine and fast to react. Makes strong, dense concrete that hardly bleeds.',
    title: 'Silica Fume in Concrete: Strength, Salt and Finishing',
    description: 'Silica fume makes strong, dense concrete for bridge decks and marine work. It also nearly stops bleeding, which changes how a crew has to finish and cure.',
    what: 'Silica fume is collected from the furnaces that make silicon alloys. Its particles average 0.1 to 0.2 microns across, far finer than cement, so they fill the gaps between cement grains and react quickly.',
    whatSrc: ['fhwa'],
    does: [
      ['Strength', 'Higher, and early. Most other SCMs slow a mix down; this one doesn’t.', ['fhwa']],
      ['Durability', 'Very low permeability, so it’s widely used in bridge decks.', ['fhwa']],
      ['Water', 'It needs more, which is usually handled with a strong water reducer.', ['fhwa']],
      ['Bleeding', 'Little or none. Most mixes stop bleeding at about 5% silica fume.', ['sfa']]],
    offers: 'A small amount does a lot. It suits decks, parking structures and marine work, and it can make up for the slow early strength of slag or fly ash when they’re used together.',
    offersSrc: ['fhwa', 'nas'],
    watch: ['With no bleed water, the surface can dry, crust and crack before it sets. Protection has to start right away.', 'Clumps that don’t break up in the mixer can cause the very reaction it’s meant to prevent.', 'It costs more than cement, so it’s used where it’s really needed.'],
    watchSrc: ['sfa', 'fhwa'],
    ask: ['How soon can the crew finish, and with which tools?', 'What keeps the surface from drying in wind or sun?', 'Does the batching method fully break up the powder?'],
    spec: 'ASTM C1240.', specSrc: ['nas'] },

  { id: 'calcined-clay', name: 'Calcined clay and LC3', art: 'clay',
    card: 'Clay heated until it reacts with cement. Clay is common, but U.S. field experience is still limited.',
    title: 'Calcined Clay, Metakaolin and LC3 Concrete',
    description: 'Calcined clay and LC3 can replace a large share of cement. What the lab shows, what pavement trials found about placing it, and what is still unknown.',
    what: 'Certain clays, heated far below cement-kiln temperatures, turn into a reactive powder. The purest form is called metakaolin. LC3 is a cement that blends calcined clay with ground limestone.',
    whatSrc: ['nas'],
    does: [
      ['Strength', 'Results differ. One 2026 pavement study found LC3 only slightly weaker in the first week. On Minnesota’s test road, it stayed below the standard mix through 56 days.', ['lc3road', 'mnroad']],
      ['Salt', 'Strong resistance to chlorides in laboratory studies. The reviewers asked for field checks.', ['chloride']],
      ['Water', 'It needs more water for the same slump, so mixes often rely on a water reducer.', ['lc3road', 'np']],
      ['Winter', 'The same pavement study found its test sections in good condition after one winter.', ['lc3road']]],
    offers: 'Suitable clay is found across much of the country, so supply doesn’t depend on coal plants or blast furnaces.',
    offersSrc: ['rmi'],
    watch: ['On the Minnesota test road, the LC3 mix needed more water and admixture on the day, and parts of the surface had to be ground for texture. It was placed successfully in the end.', 'It’s hard to buy locally. A 2026 University of Washington report says no calcined clay is made in Washington.', 'Clays differ, so results from one source may not carry over to another.'],
    watchSrc: ['mnroad', 'uwblend', 'chloride'],
    ask: ['Does it stick to the tools, and what fixes that?', 'How fast does it lose slump between the truck and the slab?', 'Which admixture keeps it workable without slowing it down?'],
    spec: 'ASTM C1945 for the clay itself, and ASTM C595 for blended cements.', specSrc: ['specs'] },

  { id: 'volcanic-pozzolans', name: 'Pumice and volcanic ash', art: 'pumice',
    card: 'Natural glassy rock, ground fine. Mined rather than made, with deposits across the West.',
    title: 'Pumice, Perlite and Volcanic Ash in Concrete',
    description: 'Ground pumice, perlite and volcanic ash can replace part of the cement. What laboratory tests show about strength, durability and water, and what crews could test.',
    what: 'These are natural pozzolans: glassy volcanic rock that reacts with cement once it’s ground into a powder. The Romans used volcanic ash the same way.',
    does: [
      ['Strength', 'Lower early on. In Texas lab tests, pumice concrete reached about 90% of the plain mix at 28 days, and perlite about 78%.', ['txdot']],
      ['Alkali-silica reaction', 'The pumice and perlite in that study controlled it at 15% replacement.', ['txdot']],
      ['Salt', 'Better resistance to chlorides than the plain mix.', ['txdot']],
      ['Water', 'Little change at modest amounts, more at high ones.', ['ucprc']],
      ['Finishing', 'A Minnesota road mix with a natural pozzolan, slag and fly ash placed and finished much like the standard mix.', ['mnroad']]],
    offers: 'It comes out of the ground, so supply isn’t tied to another industry. For western producers it may also be closer than imported slag.',
    offersSrc: ['ucprc'],
    watch: ['Deposits differ, so each source needs its own testing.', 'Early strength is lower, which matters in cold weather and on fast schedules.', 'The rules are changing. ASTM C1945 now covers natural pozzolans, and the plan is to remove them from C618.'],
    watchSrc: ['np', 'ucprc', 'specs'],
    ask: ['Does the crew notice a difference in how it pumps, screeds or closes?', 'How does the finishing window compare with the producer’s usual fly ash mix?', 'Does strength catch up on a real slab as it does in the lab?'],
    spec: 'ASTM C1945, or ASTM C618 Class N while both are in use.', specSrc: ['specs', 'tip26'] },

  { id: 'zeolite', name: 'Zeolite', art: 'zeolite',
    card: 'A natural mineral full of tiny pores, being studied at the University of Washington.',
    title: 'Natural Zeolite in Concrete: Lab Results So Far',
    description: 'Natural zeolite raised mortar strength in University of Washington tests, but it soaks up mixing water. What the lab shows and what a field trial could settle.',
    what: 'Zeolite forms when volcanic ash reacts with groundwater. It’s made mostly of silica and alumina and is full of microscopic pores, so it has a very large surface to react with. The type studied most for concrete is clinoptilolite.',
    whatSrc: ['uwzeo', 'deng'],
    does: [
      ['Strength in mortar', 'University of Washington researchers replaced 10% of the cement and got up to 12% more strength at 28 days. At 15% and 20%, mortar was weaker.', ['deng']],
      ['Strength in concrete', 'In separate Texas tests, one zeolite reached 126% of the plain mix at 28 days at 15% replacement, and 105% at 25%.', ['txdot']],
      ['Salt', 'A review of published studies reports better chloride resistance.', ['ucprc']],
      ['Water', 'The pores soak up mixing water. At 15%, the Texas concrete took about six times as much superplasticizer as the plain mix. All three zeolites in that study failed the ASTM C618 screen, mostly over water.', ['txdot']]],
    offers: 'It’s a mined mineral with promising strength at modest amounts, and there’s an active research group in Seattle.',
    offersSrc: ['uwzeo'],
    watch: ['Much of the Washington research is on small mortar samples. A slab is a different test.', 'The Texas report flagged workability problems at high amounts.', 'Type, purity and grind change the result.'],
    watchSrc: ['deng', 'txdot'],
    ask: ['How much water reducer does it need, and does the slump last to the end of the load?', 'Does it bleed enough to protect the surface on a dry day?', 'Does the strength seen in mortar show up in a slab placed by a crew?'],
    spec: 'ASTM C1945 for natural pozzolans, if the source meets it. ASTM C1912 is a performance-based route for materials that don’t fit.', specSrc: ['specs', 'tip26'] },

  { id: 'ground-glass', name: 'Ground glass', art: 'glass',
    card: 'Bottles and other waste glass, ground to a powder. Already used in sidewalks.',
    title: 'Ground-Glass Pozzolan in Concrete',
    description: 'Ground glass can replace part of the cement and has been used in sidewalks. What tests show about strength, salt and reactive aggregate, and what is left to learn.',
    what: 'Ground finer than sand, waste glass stops acting like an aggregate and starts reacting with cement. It can come from bottles, windows or glass fiber.',
    whatSrc: ['fhwaBy'],
    does: [
      ['Strength', 'Close to a comparable fly ash mix in one 20% lab trial: the same at 28 days, slightly lower at 56.', ['glassLab']],
      ['Durability', 'Denser paste. The same trial measured about twice the electrical resistivity at 56 days, a sign that salt will move through it more slowly.', ['glassLab']],
      ['Winter', 'Canadian sidewalks with 10% to 20% glass performed well after 5 to 8 years.', ['glassWalk']],
      ['Workability', 'It can stiffen the mix, so a water reducer may be needed.', ['massdot']]],
    offers: 'It gives cities a local use for glass that’s hard to recycle, and it has its own ASTM specification.',
    offersSrc: ['fhwaBy'],
    watch: ['Bottle glass is high in alkalis. FHWA advises testing it first with any aggregate prone to alkali-silica reaction.', 'It has to be clean and ground very fine.', 'Few regions have a processing plant, so check freight and supply early.'],
    watchSrc: ['fhwaBy', 'massdot'],
    ask: ['Does it finish and broom like the crew’s usual sidewalk mix?', 'Does it change the color or how the surface wears?', 'Is every delivery ground to the same fineness?'],
    spec: 'ASTM C1866.', specSrc: ['fhwaBy'] },

  { id: 'new-materials', name: 'New and engineered SCMs', art: 'new',
    card: 'Manufactured powders, plant ashes, recovered concrete fines and materials we haven’t heard of yet.',
    title: 'New SCMs: How to Get From the Lab to the Field',
    description: 'Have a new supplementary cementitious material? See the ASTM routes open to it, what published screening has found and what to bring to a field trial.',
    what: 'Some companies make SCMs on purpose from common rock or minerals. Others recover them from biomass power plants, mines or crushed concrete. Most have promising lab data and very little time on a jobsite.',
    does: [
      ['Plant ashes', 'Caltrans researchers recommended 15 biomass ashes for testing in concrete.', ['caltrans']],
      ['Rock dust', 'The same study moved rock dust from asphalt plants to the next stage.', ['caltrans']],
      ['Recovered concrete fines', 'That study didn’t recommend them because they performed poorly. Other labs are testing whether heat and carbon dioxide can help.', ['caltrans', 'rcf']],
      ['Reactivity', 'ASTM C1897 measures in about seven days whether a powder reacts at all. It’s a screen, not proof of performance.', ['tip26', 'review']]],
    offers: 'A new material could be made close to where it’s used, without relying on coal or steel. The rules have also opened up: ASTM C1912, published in 2025, judges an SCM by performance and doesn’t limit where it comes from. The highway version, AASHTO M 363, followed in August 2026.',
    offersSrc: ['revisions', 'specs'],
    watch: ['Meeting a specification doesn’t show that a crew can finish it.', 'A plant needs a steady supply, a silo and the same powder every time.', 'Lab strength alone won’t convince an engineer. They’ll ask about air, setting, shrinkage and winter performance.'],
    ask: ['Can a normal plant batch it without special handling?', 'How does it place, bleed and finish next to the producer’s usual mix?', 'What happens when the weather or the delivery changes?'],
    spec: 'ASTM C1912, or the ASTM C1709 guide for materials with no specification of their own. C1709 is a way to evaluate a material, not an approval.', specSrc: ['revisions', 'c1709'] }
];
SRC.rcf = ['Thermal reactivation and CO2 carbonation of recycled concrete fines', 'Journal of Cleaner Production, 2026', 'https://www.sciencedirect.com/science/article/abs/pii/S0959652626016872'];
SRC.review = ['Opportunities and Challenges for Next-Generation Cementitious Materials', 'Review article, October 2026', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13707024'];

/* ---------- the card pictures: each powder as it might look under a magnifier. Drawings, not to scale. ---------- */
const LOOK = { slag: ['#DDE6DF', '#F7F8F3', '#C3CFC6'], ash: ['#C9CFD1', '#8D979B', '#6F7A7F'], fume: ['#B9BEC2', '#4B5357', '#383F43'], clay: ['#EBD6C4', '#D79A78', '#C07F5C'],
  pumice: ['#E6DFCB', '#F6F0DE', '#D2C6A6'], zeolite: ['#CFE0D2', '#8FB79C', '#6B9A7C'], glass: ['#CFE4E4', '#A5D6D3', '#7DBDBB'], new: ['#E3E8D2', '#BDEB73', '#D79A78'] };
const INK = '#123B32';
const picture = kind => {
  let s = [...kind].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7);
  const r = () => ((s = s * 1103515245 + 12345 & 0x7fffffff) >> 8) % 10000 / 10000, n = v => v.toFixed(1);
  const [bg, a, b] = LOOK[kind], poly = (x, y, q, k, squash = 1) => { const t = r() * 6.3; return Array.from({ length: k }, (_, i) => { const g = t + (i + r() * .5) / k * 6.283, d = q * (.72 + r() * .4); return n(x + Math.cos(g) * d) + ',' + n(y + Math.sin(g) * d * squash) }).join(' ') };
  const shape = (kd, x, y, q, f) => ({
    slag: () => `<polygon points="${poly(x, y, q, 5)}" fill="${f}"/>`, glass: () => `<polygon points="${poly(x, y, q * 1.15, 3 + (r() > .6), .8)}" fill="${f}" fill-opacity=".85"/>`,
    ash: () => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(q * .85)}" fill="${f}"/><circle cx="${n(x - q * .28)}" cy="${n(y - q * .3)}" r="${n(q * .2)}" fill="#fff" fill-opacity=".7" stroke="none"/>`,
    fume: () => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(q * .8)}" fill="${f}"/>`,
    clay: () => `<g transform="rotate(${n(r() * 70 - 35)} ${n(x)} ${n(y)})">${[0, 1, 2].map(i => `<rect x="${n(x - q)}" y="${n(y - q * .55 + i * q * .4)}" width="${n(q * 2)}" height="${n(q * .4)}" rx="1.5" fill="${f}"/>`).join('')}</g>`,
    pumice: () => `<polygon points="${poly(x, y, q * 1.1, 8)}" fill="${f}"/>` + [[-.35, -.2, .2], [.3, -.3, .14], [.1, .3, .22], [-.3, .4, .11]].map(h => `<circle cx="${n(x + h[0] * q)}" cy="${n(y + h[1] * q)}" r="${n(h[2] * q)}" fill="#B7A982" stroke="none"/>`).join(''),
    zeolite: () => { const hex = (cx, cy, d) => Array.from({ length: 6 }, (_, i) => n(cx + Math.cos(i * 1.0472) * d) + ',' + n(cy + Math.sin(i * 1.0472) * d)).join(' '); return `<polygon points="${hex(x, y, q)}" fill="${f}"/><polygon points="${hex(x, y, q * .5)}" fill="#EDF5EE"/>` }
  })[kd]();
  const kinds = ['slag', 'ash', 'clay', 'zeolite'], size = kind === 'fume' ? 7 : 17, step = kind === 'fume' ? 13 : 32, bits = [];
  for (let y = 75 - 72, row = 0; y < 150; y += step * .86, row++) for (let x = 180 - 84 + (row % 2) * step / 2; x < 270; x += step) {
    if (Math.hypot(x - 180, y - 75) > 80) continue;
    bits.push(shape(kind === 'new' ? kinds[Math.floor(r() * 4)] : kind, x + (r() - .5) * step * .24, y + (r() - .5) * step * .24, size * (.78 + r() * .3), r() > .45 ? a : b));
  }
  return `<span class="tl-pic sc-lens" data-lens="${kind}"><svg viewBox="0 0 360 150" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs><clipPath id="lens-${kind}"><circle cx="180" cy="75" r="62"/></clipPath></defs><rect width="360" height="150" fill="${bg}"/><path d="M226 119l44 40" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><circle cx="180" cy="75" r="62" fill="#fff"/><g clip-path="url(#lens-${kind})" stroke="${INK}" stroke-width="${kind === 'fume' ? 1 : 1.8}" stroke-linejoin="round">${bits.join('')}</g><circle cx="180" cy="75" r="62" fill="none" stroke="${INK}" stroke-width="7"/></svg></span>`;
};

/* the small moving drawing beside each entry of `does`, chosen by its heading (src/_includes/scm-icons.njk) */
const ICON = { Strength: 'strength', 'Strength in concrete': 'strength', 'Strength in mortar': 'strength', Heat: 'heat', Durability: 'salt', Salt: 'salt', 'Alkali-silica reaction': 'crack', Color: 'color', Workability: 'slump',
  Bleeding: 'bleed', Water: 'water', Winter: 'winter', Finishing: 'finish', Reactivity: 'react', 'Plant ashes': 'plant', 'Recovered concrete fines': 'rubble', 'Rock dust': 'rock' };
const icon = (m, h) => { if (!ICON[h]) throw new Error(`scm.js: no drawing for "${h}" in ${m.id}; add one to ICON and scm-icons.njk`); return ICON[h] };

module.exports = list.map(m => {
  const keys = [...new Set([...(m.whatSrc || []), ...m.does.flatMap(d => d[2]), ...(m.offersSrc || []), ...(m.watchSrc || []), ...m.specSrc])];
  const ref = ks => (ks || []).map(k => { if (!SRC[k]) throw new Error(`scm.js: ${m.id} names an unknown source "${k}"`); return keys.indexOf(k) + 1 }).sort((x, y) => x - y);
  return { ...m, picture: picture(m.art), icons: m.does.map(d => icon(m, d[0])), sources: keys.map(k => SRC[k]), refs: { what: ref(m.whatSrc), does: m.does.map(d => ref(d[2])), offers: ref(m.offersSrc), watch: ref(m.watchSrc), spec: ref(m.specSrc) } };
});
