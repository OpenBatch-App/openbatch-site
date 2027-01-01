/* OpenOnboarding (/onboarding/): the course for people new to concrete. Every word of the twelve lessons is here; the pages, the
   narration (tools/narrate-onboarding.py) and the learning record are all made from it.
   "back" is the question that opens a lesson. It comes from an earlier one ("from"), so that people have to remember it.
   Keep the right answer about as long as the wrong ones, and give each question the lesson's main point to test.
   In a paragraph, [word](slug) marks a word that is explained under "Words to know"; the slug is also its address in OpenTerms.
   Facts were checked against the sources listed with each lesson on December 27, 2026. No outside expert has reviewed them yet:
   when one does, set "reviewed" below. Safety wording follows OSHA and NIOSH; don't loosen it. */
const S = {
  usgs: ['Cement, Mineral Commodity Summaries 2026', 'U.S. Geological Survey', 'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-cement.pdf'],
  about: ['About Concrete', 'National Ready Mixed Concrete Association', 'https://www.nrmca.org/about-concrete/'],
  faq: ['Cement and concrete questions', 'American Cement Association', 'https://www.cement.org/cement-concrete/cement-concrete-faq/'],
  made: ['How Cement Is Made', 'American Cement Association', 'https://www.cement.org/cement-concrete/how-cement-is-made/'],
  aggregates: ['Aggregates', 'American Cement Association', 'https://cement.org/cement-concrete/concrete-materials/aggregates'],
  clinker: ['Value Chain: Clinker', 'American Cement Association', 'https://www.cement.org/wp-content/uploads/2025/09/ACA-Value-Chain-1-Clinker.pdf'],
  order: ['CIP 31, Ordering Ready Mixed Concrete', 'National Ready Mixed Concrete Association', 'https://www.nrmca.org/wp-content/uploads/2021/01/31pr.pdf'],
  curing: ['CIP 11, Curing In-Place Concrete', 'National Ready Mixed Concrete Association', 'https://www.nrmca.org/wp-content/uploads/2021/01/11pr.pdf'],
  admix: ['CIP 15, Chemical Admixtures for Concrete', 'National Ready Mixed Concrete Association', 'https://www.nrmca.org/wp-content/uploads/2021/01/15pr.pdf'],
  strength: ['CIP 35, Testing Compressive Strength of Concrete', 'National Ready Mixed Concrete Association', 'https://www.nrmca.org/wp-content/uploads/2021/01/35pr.pdf'],
  cylinders: ['CIP 34, Making Cylinders in the Field', 'National Ready Mixed Concrete Association', 'https://www.nrmca.org/wp-content/uploads/2021/01/34pr.pdf'],
  pervious: ['CIP 38, Pervious Concrete', 'National Ready Mixed Concrete Association', 'https://www.nrmca.org/wp-content/uploads/2021/01/38pr.pdf'],
  precast: ['This Is Precast', 'National Precast Concrete Association', 'https://precast.org/this-is-precast/'],
  skin: ['Preventing Skin Problems from Working with Portland Cement (OSHA 3351)', 'Occupational Safety and Health Administration', 'https://www.osha.gov/sites/default/files/publications/OSHA-3351-PORTLAND-CEMENT.pdf'],
  silica: ['Respirable crystalline silica in construction, 29 CFR 1926.1153', 'Occupational Safety and Health Administration', 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.1153'],
  niosh: ['Silica and Worker Health', 'National Institute for Occupational Safety and Health', 'https://www.cdc.gov/niosh/silica/about/index.html'],
  rebar: ['Concrete construction, general requirements, 29 CFR 1926.701', 'Occupational Safety and Health Administration', 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.701'],
  struck: ['Construction eTool: Struck-by hazards', 'Occupational Safety and Health Administration', 'https://www.osha.gov/etools/construction/struck-by'],
  pump: ['Concrete Pump Truck Operator Electrocuted When Boom Contacts Overhead Power Line', 'National Institute for Occupational Safety and Health', 'https://www.cdc.gov/niosh/face/stateface/ak/97ak013.html'],
  rights: ['Worker Rights and Protections', 'Occupational Safety and Health Administration', 'https://www.osha.gov/workers'],
  field: ['Concrete Field Testing Technician, Grade I training', 'American Concrete Institute', 'https://www.concrete.org/Portals/0/Files/PDF/CustomTrainingFlyer-FieldGrade1.pdf'],
  epd: ['Industry-average ready mixed concrete EPD, Version 4 (2026)', 'National Ready Mixed Concrete Association', 'https://www.nrmca.org/wp-content/uploads/NRMCA_EPD_V4_20261010.pdf']
};

/* what a new hire might be doing. The keys are used in links an employer sends (?job=crew). */
const jobs = [
  { id: 'plant', name: 'Ready-mix plant or truck', who: 'Batching, dispatch, driving' },
  { id: 'crew', name: 'Placing and finishing', who: 'Forming, pumping, placing, finishing' },
  { id: 'precast', name: 'Precast plant', who: 'Forms, reinforcement, casting, yard' },
  { id: 'lab', name: 'Testing and quality', who: 'Field testing, laboratory, inspection' },
  { id: 'office', name: 'Office, sales or design', who: 'Orders, estimating, engineering' }
];

const parts = [
  { name: 'Day one', note: 'What it is, what it’s made of and how to stay safe near it.', ids: [1, 2, 3] },
  { name: 'The material', note: 'Where the powder comes from and why it turns to stone.', ids: [4, 5] },
  { name: 'The work', note: 'How concrete is supplied, placed, adjusted and tested.', ids: [6, 7, 8, 9] },
  { name: 'The industry', note: 'Who does what, what is changing and where to go next.', ids: [10, 11, 12] }
];

const lessons = [
{
  id: 'everywhere', title: 'You’re already standing on it', short: 'Where concrete is, and why it matters',
  lede: 'Roads, foundations, pipes, tanks. Start by finding the concrete in one ordinary town.',
  scene: { name: 'town', kind: 'find', title: 'Find the concrete', hint: 'Seven things in this town are made with concrete. Tap the ones you see.', alt: 'Illustration of a small town below mountains, with a bridge over a river, a house, a warehouse, a sidewalk and a cutaway showing a pipe under the street',
    items: [
      ['Bridge', 'The piers that stand in the river and the deck you drive on. A bridge has to carry traffic and stand up to water and weather for decades.'],
      ['Water tank', 'Concrete tanks store drinking water on a hill above town, so gravity can push it to every tap.'],
      ['House foundation', 'Most of it is out of sight. It carries the house and keeps the wood up off wet ground.'],
      ['Sidewalk', 'The lines across it are joints. They’re put there on purpose, so that if the slab cracks, it tends to crack in a straight line.'],
      ['Warehouse walls', 'Some walls are cast lying flat on the floor slab, then lifted upright by a crane. That’s called tilt-up.'],
      ['Sewer pipe', 'Under the street, concrete pipe carries wastewater and stormwater away.'],
      ['Retaining wall', 'It holds back the hillside. The soil pushes on it all day, every day.']
    ] },
  read: [
    ['It’s under almost everything', ['Look around on your way to work. There’s concrete in the road, the curb, the foundation of the building you walk into and the pipe that carries its water away. People notice it mostly when it’s cracked, or when it isn’t there yet.', 'Each of those jobs asks for something different. A sidewalk has to survive winters. A bridge has to carry trucks. A tank has to hold water. So there isn’t one concrete. There are thousands of [mixtures](concrete-mixture), each worked out for a job.']],
    ['How big is this industry?', ['Big enough that it’s counted by its powder. The U.S. Geological Survey estimates that the world made about 3.8 billion metric tons of [cement](cement) in 2025. Cement is only one ingredient of concrete, and a small one, so the amount of concrete is far larger.', 'In the United States, about 70 to 75 percent of that year’s cement went to [ready-mixed concrete](ready-mixed-concrete), the kind that arrives in a truck with a turning drum.']],
    ['Where you come in', ['A slab may last longer than the careers of the people who placed it. Whatever your job is, somebody will drive on, live in or drink from the result.']]
  ],
  job: { plant: 'Every load you batch or drive goes into one of these. Ask where today’s loads are headed.', crew: 'You’ll be able to point at your work for years. Ask to see something your crew placed five winters ago.', precast: 'Pipe, vaults and bridge beams are often made in plants like yours, then trucked to the site.', lab: 'Your numbers help decide whether a load is right for the job it’s going to.', office: 'Every order or drawing you handle ends up as one of these. Ask to visit one while it’s being built.' },
  remember: 'There isn’t one concrete. There are thousands of mixtures, each made for a job.',
  ask: [
    { q: 'A contractor says, “Just send the usual.” It’s a new kind of job. Why isn’t that enough?', o: [['Concrete is ordered by brand', 'No. It’s ordered by what it has to do, and how much of it you need.'], ['The mixture has to suit the job', 'Yes. What worked on the last job may be wrong for this one.'], ['The usual mix is always too strong', 'Not always. It might be too weak, too stiff or wrong for the weather.']], a: 1 },
    { q: 'Why does a bridge need a different concrete from a sidewalk?', o: [['They have different jobs to do', 'Yes. Loads, weather and water all shape the mixture.'], ['Bridges use cement and sidewalks don’t', 'No. Both use cement. What changes is the mixture as a whole.'], ['It doesn’t, concrete is all the same', 'It’s a common idea, but mixtures are worked out for each kind of job.']], a: 0 }
  ],
  words: [['Concrete mixture', 'concrete-mixture', 'The set of ingredients, and how much of each, chosen for a job. People also say mix, or mix design.'], ['Cement', 'cement', 'The powder that reacts with water and glues everything else together.']],
  src: ['usgs', 'about']
},
{
  id: 'cement-or-concrete', title: 'Cement is not concrete', short: 'What goes in, and what each thing does',
  lede: 'Mix these two words up and somebody on site will correct you by lunch. Here’s the difference.',
  scene: { name: 'mixer', kind: 'mix', title: 'Make some concrete', hint: 'Add the ingredients in any order. Watch what the mix is called as you go.', alt: 'Illustration of a clear cylinder being filled with cement, water, sand and stone',
    items: [
      ['Cement', 'The gray powder. On its own it does nothing. With water, it becomes the glue.'],
      ['Water', 'It does two jobs: it reacts with the cement, and it lets the fresh concrete move.'],
      ['Sand', 'Fine aggregate. It fills the gaps between the stones.'],
      ['Stone', 'Coarse aggregate, such as gravel or crushed rock. It takes up a lot of the space.']
    ] },
  read: [
    ['Cement is an ingredient', ['Cement is a powder. Add water and you get [paste](cement-paste), which slowly turns hard. Paste is the glue. Concrete is what you get when that glue holds sand and stone together.', 'So a “cement truck” with a turning drum is really a concrete truck. A real cement truck is a sealed tanker that carries dry powder.']],
    ['Most of it is rock', ['The sand and stone are called [aggregate](aggregate), and they do most of the filling. By volume, a typical mixture is about 60 to 75 percent aggregate, 15 to 20 percent water and 10 to 15 percent cement. Mixtures made for freezing weather also hold 5 to 8 percent tiny air bubbles, put there on purpose.']],
    ['Leave out the stone and it has another name', ['Paste plus sand, without the stone, is [mortar](mortar). It’s what sits between bricks. [Grout](grout) is made to flow into gaps and fill them.', 'Many mixtures have more in them. Some of the cement may be replaced with materials such as [slag cement or fly ash](supplementary-cementitious-material). Small doses of liquid [admixture](chemical-admixture) change how the concrete behaves. Lesson 8 covers those.']]
  ],
  job: { plant: 'You’ll handle each ingredient on its own: powder in silos, stone and sand in bins, liquid in tanks. Learn which silo is which before anything else.', crew: 'When someone asks for “more mud,” they mean concrete. When they ask for mortar or grout, they mean something else, so ask if you’re not sure.', precast: 'Your plant probably mixes its own concrete. Ask to watch one batch from the bins to the form.', lab: 'You may test the stone and sand by themselves, as well as the concrete they go into.', office: 'Customers often say “cement” when they mean concrete. Check which one they want before you price it.' },
  remember: 'Cement is one ingredient. Concrete is the whole thing.',
  ask: [
    { q: 'A bucket holds cement, water and sand, but no stone. What is it?', o: [['Concrete', 'Close. Concrete has stone in it too.'], ['Cement', 'Cement is only the powder. Once water goes in, it’s paste.'], ['Mortar', 'Yes. Add stone and it becomes concrete.']], a: 2 },
    { q: 'A customer asks for “six yards of cement” for a patio. What do they need?', o: [['Concrete', 'Yes. People often say cement when they mean concrete, so check before you order.'], ['Cement', 'That’s only the powder. A patio needs the sand and stone too.'], ['Mortar', 'Mortar has no stone in it. It’s what goes between bricks.']], a: 0 }
  ],
  words: [['Aggregate', 'aggregate', 'Sand, gravel or crushed stone. Fine aggregate is sand. Coarse aggregate is the stone.'], ['Cement paste', 'cement-paste', 'Cement and water. The glue.'], ['Mortar', 'mortar', 'Paste and sand, without stone.'], ['Grout', 'grout', 'A mixture made to flow into gaps and fill them.'], ['SCM', 'supplementary-cementitious-material', 'Supplementary cementitious material. Something that does part of the cement’s job, such as slag cement or fly ash.'], ['Admixture', 'chemical-admixture', 'A liquid or powder added in small amounts to change how concrete behaves.']],
  src: ['about', 'aggregates', 'faq', 'pervious']
},
{
  id: 'stay-safe', title: 'Know what can hurt you', short: 'Wet concrete, dust, trucks and when to stop',
  lede: 'Read this one before your first day on site. Some of these injuries don’t hurt until it’s too late.',
  scene: { name: 'hazards', kind: 'find', title: 'Spot the danger', hint: 'Five things here could hurt someone, and one person has the right idea. Tap each one you see.', alt: 'Illustration of a jobsite with several dangers in it: a worker kneeling in wet concrete, a saw making a cloud of dust, someone standing behind a reversing truck, bare reinforcing bars, and a pump boom near a power line',
    items: [
      ['Kneeling in wet concrete', 'Wet concrete is caustic. It can burn skin badly, and it may not hurt at first. Use waterproof boots, the right gloves and kneeboards, and wash it off straight away with clean water.'],
      ['Cutting without dust control', 'Cutting, grinding or drilling concrete lets out silica dust fine enough to reach deep into your lungs. Tools need water or a vacuum on them. If you see a dry cloud, step away and tell someone.'],
      ['Standing behind a truck', 'A driver backing up may not be able to see you. Stay out of the path, wear high-visibility clothing and make eye contact before you cross.'],
      ['Bare steel bars', 'A fall onto upright reinforcing steel can kill. Where someone could fall onto the bars, they have to be guarded.'],
      ['A boom near a power line', 'Electricity can travel from the line through the boom and the truck to the person holding the controls. Stay well clear and never guide a boom near a line on your own.'],
      ['Not sure what to do', 'This person has the right idea. They stopped and asked. Nobody good at this job will mind.']
    ] },
  read: [
    ['Wet concrete burns', ['It looks like mud. It isn’t. Fresh concrete is [caustic](caustic), and OSHA warns that workers can’t rely on pain to tell them they’re being burned. It gets worse when concrete soaks into clothing or runs down inside a boot or glove and stays there.', 'Wear waterproof boots, well-fitting gloves made for caustic materials, and eye protection. Wash skin promptly with clean water. If it gets in your eyes, flush them with water right away and get medical help. See a health professional about any cement burn, even a small one.']],
    ['The dust you can’t see is the worst', ['Sand, stone and concrete contain [crystalline silica](respirable-crystalline-silica). Cut, grind, drill or sweep them dry, and the finest dust hangs in the air. Breathing it can cause silicosis, a lung disease that can’t be reversed, and it can cause lung cancer.', 'It is preventable. Water on the blade or a vacuum on the tool keeps most of the dust out of the air. On U.S. construction sites, your employer has to have a written plan for this and has to train you before you do the work.']],
    ['Machines don’t see you', ['Trucks back up. Booms swing. Chutes and mixers have places that can crush a hand. Know where the equipment is going before you walk, and never reach into a machine to clear it unless you’ve been trained and it’s been [locked out](lockout-tagout).']],
    ['You’re allowed to stop', ['In the United States you have the right to safety training in a language you understand, and to raise a safety concern without being punished for it. If you haven’t been shown how to do something, say so. OSHA answers questions at 1-800-321-6742.']]
  ],
  job: { plant: 'Your big ones are cement dust, moving loaders and trucks, and the mixer drum. Nobody goes inside a drum without specific training and permission.', crew: 'You’ll be closest to the wet concrete. Ask where the clean water for washing is before the first truck arrives.', precast: 'Lifting is a daily risk here. Never stand under a load, and learn which signals the crane operator uses.', lab: 'You’ll work near trucks and chutes to take samples. Tell the driver where you’ll be standing.', office: 'On a visit, you’re the least experienced person there. Wear what you’re given and stay with your guide.' },
  remember: 'Pain comes late. Don’t wait for it. If you’re not sure, stop and ask.',
  ask: [
    { q: 'Concrete got inside your glove an hour ago. It doesn’t hurt. What now?', o: [['Finish the pour, then check it', 'No. A cement burn may not hurt until the damage is done.'], ['Take the glove off, wash with clean water and tell your supervisor', 'Yes. Wash now, whether or not it hurts, and get any burn looked at.'], ['Shake the glove out and carry on', 'No. What’s left on your skin and in the glove will keep burning.']], a: 1 },
    { q: 'You’re handed a saw to cut a slab. It has no water and no vacuum. What’s right?', o: [['Hold your breath and cut quickly', 'No. The finest dust stays in the air long after you stop.'], ['Cut it outdoors, where the wind takes the dust', 'Being outdoors isn’t dust control. The tool still needs water or a vacuum.'], ['Don’t cut. Ask for the right setup and training', 'Yes. Your employer has to provide both.']], a: 2 },
    { q: 'A mixer truck is backing toward the forms, and you need to get past it. What do you do?', o: [['Go behind it quickly', 'No. A driver backing up may not be able to see you, however fast you are.'], ['Cross farther back, where there’s more room', 'More room doesn’t help if the driver doesn’t know you’re there.'], ['Wait until the driver has seen you', 'Yes. Stay out of its path, and make eye contact before you cross.']], a: 2 },
    { q: 'You’re asked to guide a pump boom in. There’s a power line beside it. What do you do?', o: [['Stop, stay clear and get the supervisor', 'Yes. Never guide a boom near a line on your own.'], ['Guide it in slowly and keep watching the line', 'No. Going slowly doesn’t make it safe. Stop, and get the supervisor.'], ['Guide it from beside the truck', 'No. Electricity can travel through the boom and the truck to a person.']], a: 0 },
    { q: 'Bare steel bars are sticking up beside the walkway. What do you do?', o: [['Walk past them carefully', 'Careful people trip too. A fall onto those bars can kill.'], ['Keep clear and report them', 'Yes. Where someone could fall onto the bars, they have to be guarded.'], ['Bend them down and out of the way', 'No. Never move steel yourself. Keep clear and report it.']], a: 1 },
    { q: 'Wet concrete splashes into your eye. What do you do?', o: [['Wipe it with a clean glove', 'No. Wiping won’t get it out. Flush it with water.'], ['Flush it later, if it starts to sting', 'Don’t wait for pain. It can come after the damage is done.'], ['Flush it now and get medical help', 'Yes. Use clean water right away, and have someone get help.']], a: 2 }
  ],
  words: [['Respirable crystalline silica', 'respirable-crystalline-silica', 'Dust from sand, stone and concrete that is fine enough to reach deep into your lungs.'], ['Caustic', 'caustic', 'Able to burn or eat into skin by a chemical reaction. Lye is caustic. So is wet cement.'], ['PPE', 'personal-protective-equipment', 'Personal protective equipment: boots, gloves, glasses, hard hat, high-visibility vest and whatever else the task needs.'], ['Lockout', 'lockout-tagout', 'Shutting off a machine’s power and locking it off, so nobody can start it while someone is working on it.']],
  src: ['skin', 'order', 'silica', 'niosh', 'struck', 'rebar', 'pump', 'rights']
},
{
  id: 'rock-to-powder', title: 'From a mountain to a powder', short: 'How cement is made',
  lede: 'Cement starts as rock in a quarry. It takes a flame hotter than lava to change it.',
  scene: { name: 'plant', kind: 'steps', title: 'Follow the rock', hint: 'Go through the cement plant one stop at a time.', alt: 'Illustration of a cement plant from the quarry on the left, through grinding and a long turning kiln, to silos and a tanker truck on the right',
    items: [
      ['Quarry', 'Limestone is blasted or dug out and crushed, first to pieces about the size of a baseball and then smaller.'],
      ['Grind and blend', 'The rock is ground with materials such as clay, sand and iron ore. The blend is checked and corrected, because the chemistry has to be right.'],
      ['Kiln', 'The powder goes through a long, turning kiln with a roaring flame at one end. At about 2,700 °F it partly melts and becomes something new.'],
      ['Clinker', 'Out come hard gray balls about the size of marbles. This is clinker. It’s cooled quickly.'],
      ['Grind again', 'The clinker is ground with a little gypsum, and often limestone or other materials, into the fine powder called cement.'],
      ['Ship', 'The powder travels by truck, train or ship to the people who make concrete.']
    ] },
  read: [
    ['It’s cooked, not just crushed', ['You can grind limestone as fine as you like and it still won’t set like cement. The change happens in the [kiln](kiln). Heat drives carbon dioxide out of the limestone, and what’s left joins with the other minerals to make [clinker](clinker).', 'That detail matters later. Making cement releases carbon dioxide twice: once from the fuel, and once from the rock itself.']],
    ['Why there’s gypsum in it', ['Clinker on its own can stiffen almost as soon as it gets wet. A little [gypsum](gypsum), ground in at the end, slows the first reaction, so a crew has time to work.']],
    ['Two plants, two jobs', ['A cement plant makes powder. A [batch plant](batch-plant) uses that powder to make concrete. People outside the industry mix them up all the time. There are only a limited number of cement plants, and they’re enormous. There’s probably a batch plant within a short drive of you.']]
  ],
  job: { plant: 'Powder arrives by tanker and is blown into your silos. Putting it in the wrong silo is a serious mistake, so ask how yours are marked and checked.', crew: 'You won’t see a kiln, but cement from a different source can make concrete act differently. That’s one reason a familiar mix may feel different.', precast: 'Many precasters choose a cement that gains strength early, so the forms can be used again the next day.', lab: 'Each shipment of cement can come with a mill certificate that reports its chemistry and test results. Ask to see one.', office: 'Cement types have names such as Type IL and Type I/II. A specification often says which ones are allowed.' },
  remember: 'The cement plant makes the powder. The batch plant makes the concrete.',
  back: { from: 3, q: 'Wet concrete has soaked through at your knees. It doesn’t hurt. When do you deal with it?', o: [['At the next break', 'No. It keeps burning until it’s washed off.'], ['If it starts to sting', 'No. A cement burn may not hurt until the damage is done.'], ['Now, with clean water', 'Yes. Get the wet clothing off your skin, wash, and tell your supervisor.']], a: 2 },
  ask: [
    { q: 'What comes out of the kiln?', o: [['Clinker', 'Yes. Hard gray balls about the size of marbles.'], ['Finished cement', 'Not yet. Clinker still has to be cooled and ground with gypsum.'], ['Concrete', 'No. Concrete is made later, somewhere else, by mixing cement with water, sand and stone.']], a: 0 },
    { q: 'Someone says, “The cement plant is sending four trucks of concrete.” Where are they really coming from?', o: [['The plant with the kiln', 'No. That plant makes the powder and ships it to people who make concrete.'], ['The quarry', 'No. The quarry is where the limestone starts out.'], ['A batch plant', 'Yes. The batch plant takes the powder and makes concrete with it.']], a: 2 }
  ],
  words: [['Clinker', 'clinker', 'Hard gray balls that come out of the kiln. Ground up, they become cement.'], ['Gypsum', 'gypsum', 'A soft mineral, also used in drywall. A little is ground in to control setting.'], ['Batch plant', 'batch-plant', 'Where concrete ingredients are stored, measured and loaded.'], ['Kiln', 'kiln', 'A very long, very hot, slowly turning steel tube.']],
  src: ['made', 'clinker', 'faq']
},
{
  id: 'why-it-hardens', title: 'It doesn’t dry. It reacts.', short: 'Setting, hardening and curing',
  lede: 'Concrete will even harden under water. Look inside the glue and you’ll see why.',
  scene: { name: 'hydration', kind: 'time', title: 'Watch the glue grow', hint: 'Drag the slider through time. Then try it again without keeping it damp.', alt: 'Close-up drawing of gray cement grains in water, with fine crystals growing from them until they lock together, beside a small picture of a crew placing, finishing and curing a slab',
    items: [
      ['Just mixed', 'Cement grains float in water. The concrete is soft, and you can move it.'],
      ['The first hours', 'The grains start to react with the water. New material grows on their surfaces. It gives off heat.'],
      ['Setting', 'Growth from one grain meets growth from the next. The concrete stiffens and stops moving.'],
      ['The first days', 'The gaps keep filling. It’s hard now, but nowhere near finished.'],
      ['Weeks and months', 'As long as there’s water and cement left to react, it can keep getting stronger.']
    ] },
  read: [
    ['A reaction, not evaporation', ['When cement meets water, they react and grow new solid material that locks the sand and stone together. This is [hydration](hydration). The water isn’t just leaving. Much of it becomes part of the solid.', 'That’s why concrete can harden under water, and why letting it dry out too early is bad for it. No water, no reaction.']],
    ['Set, hard and strong are three different things', ['[Setting](setting) is when it stops being workable. That usually takes a few hours. Hardening is the long climb in strength afterwards. Most of the strength arrives in the first few weeks, which is why strength is so often checked at 28 days.', 'So a slab you can walk on isn’t a slab you can park a truck on. Someone qualified decides when it can take a load.']],
    ['Curing is part of the work', ['[Curing](curing) means keeping new concrete damp and at a good temperature so the reaction can carry on. Crews use wet coverings, plastic sheets, sprayed-on compounds or insulated blankets. It’s often kept up for three to seven days, or as long as the project says.', 'It looks like nothing is happening. But concrete left in a dry place can lose as much as half the strength it could have had.']],
    ['Heat and cold change the clock', ['Warm concrete reacts faster and cold concrete reacts slower. Fresh concrete that freezes can be ruined. That’s why crews talk about the weather so much.']]
  ],
  job: { plant: 'Once water touches cement, the clock is running. That’s why dispatch cares about traffic.', crew: 'Curing usually falls to you, at the end of a long day. Ask what this job uses and who checks it.', precast: 'Many plants add gentle heat or steam to speed the reaction. Ask how your plant controls it.', lab: 'Test cylinders have to be kept at the right temperature and moisture too, or the result says more about storage than about the concrete.', office: 'When a schedule skips curing time, somebody has to notice. That can be you.' },
  remember: 'Concrete needs water to harden. Curing keeps it there.',
  back: { from: 2, q: 'A truck with a turning drum drives past. What’s in the drum?', o: [['Dry cement', 'No. Dry cement travels in a sealed tanker.'], ['Concrete', 'Yes. People call it a cement truck, but it carries concrete.'], ['Cement paste', 'No. There’s sand and stone in there too.']], a: 1 },
  ask: [
    { q: 'It’s hot and windy, and a new slab is drying fast on top. Is that good?', o: [['Yes, it’s hardening faster', 'It looks that way, but losing water early stops the reaction and can crack the surface.'], ['No, it’s losing water it needs', 'Yes. That water should stay in, which is what curing is for.'], ['It makes no difference', 'It makes a big one. Dry air can cost concrete much of its strength.']], a: 1 },
    { q: 'You can walk on a slab the next morning. What do you know?', o: [['It has set', 'Yes. It has set and begun to harden. It has a long way to go.'], ['It’s at full strength', 'No. Strength keeps climbing for weeks.'], ['It’s finished curing', 'No. Curing usually goes on for days after it’s hard enough to walk on.']], a: 0 }
  ],
  words: [['Hydration', 'hydration', 'The chemical reaction between cement and water.'], ['Setting', 'setting', 'The change from soft and workable to stiff.'], ['Curing', 'curing', 'Keeping new concrete damp and at a good temperature while it gains strength.']],
  src: ['faq', 'curing', 'order']
},
{
  id: 'ready-mix-or-precast', title: 'Poured here or made there?', short: 'Ready-mix, cast-in-place and precast',
  lede: 'Three words you’ll hear every day. One question sorts them out: where did it harden?',
  scene: { name: 'sort', kind: 'sort', title: 'Where did it harden?', hint: 'Send each one to the place where it usually turns hard.', alt: 'Illustration with a precast plant on the left and a jobsite on the right', bins: ['In a precast plant', 'On the jobsite'],
    items: [
      ['Sidewalk', 'It’s placed as fresh concrete between forms on the ground, and it stays where it hardened.', 1],
      ['Manhole', 'The rings are usually made in a plant and stacked on site. Installing hardened pieces keeps the hole open for less time.', 0],
      ['Basement wall', 'It’s most often poured between tall forms right where the wall will stand. Precast wall panels exist too.', 1],
      ['Bridge beam', 'Many are cast in a plant around stretched steel cables, then trucked in and lifted into place.', 0],
      ['Warehouse floor', 'A slab this big has to be cast in place, usually in sections over several days.', 1],
      ['Concrete pipe', 'It’s made in a plant in standard lengths and joined together in the trench.', 0]
    ] },
  read: [
    ['Ready-mix is about delivery', ['[Ready-mixed concrete](ready-mixed-concrete) is measured out at a plant and delivered soft, usually in a truck with a turning drum. A typical truck carries 8 to 12 cubic yards. A full one weighs around 80,000 pounds, which is why drivers care so much about soft ground.']],
    ['Cast-in-place is about where', ['If fresh concrete goes into [forms](formwork) and hardens where it will stay, it’s [cast-in-place](cast-in-place-concrete). Most ready-mix ends up this way. So a floor can be both ready-mix and cast-in-place, with no contradiction.', 'Not all of it comes by truck. Where a plant is too far away, some jobs mix concrete right on site.']],
    ['Precast arrives hard', ['[Precast](precast-concrete) is made in a plant, in forms that are used again and again, then trucked out and set in place. The plant controls the temperature and works through bad weather. The trade-off is that you’re now moving something very heavy.']],
    ['What the steel is for', ['Concrete is very good at being squeezed and poor at being pulled. Steel [reinforcement](reinforcement) carries the pull. In [prestressed](prestressed-concrete) concrete, the steel is stretched so that it squeezes the concrete from the start. An engineer decides what goes where, so never move or cut steel because it’s in your way.']]
  ],
  job: { plant: 'Your concrete is judged at the end of the chute, not at the plant gate. The trip in between is part of the product.', crew: 'You’re the last people to touch it while it’s soft. After that, changes are made with a jackhammer.', precast: 'You make the finished piece. Its size, its lifting points and its label all have to be right before it leaves.', lab: 'On site you test each delivery. In a plant you may check forms and steel as well, before anything is cast.', office: 'Ask early which parts are precast. They’re ordered well ahead, and they can’t be trimmed to fit on the day.' },
  remember: 'Ready-mix says how it arrived. Cast-in-place and precast say where it hardened.',
  back: { from: 5, q: 'Why do crews keep new concrete damp?', o: [['So it keeps reacting', 'Yes. Concrete needs water to go on gaining strength.'], ['So it dries evenly', 'It isn’t meant to dry yet. It needs that water to react.'], ['So it stays soft', 'No. It hardens either way. Water lets it get stronger.']], a: 0 },
  ask: [
    { q: 'A truck delivers fresh concrete for a basement wall. Which words fit?', o: [['Precast', 'No. Precast would arrive already hard.'], ['Ready-mix and cast-in-place', 'Yes. It came by truck, and it hardened where it stands.'], ['Ready-mix, but not cast-in-place', 'It’s both. One word is about delivery, the other about where it hardened.']], a: 1 },
    { q: 'A steel bar is in the way of the pipe you’re fitting. What do you do?', o: [['Cut it, since concrete is strong enough', 'No. Concrete is weak when it’s pulled. That bar may be doing the work.'], ['Bend it aside', 'No. Moving steel can matter as much as cutting it.'], ['Leave it and ask', 'Yes. An engineer put it there for a reason, and an engineer has to agree to a change.']], a: 2 }
  ],
  words: [['Ready-mixed concrete', 'ready-mixed-concrete', 'Concrete delivered soft and ready to place. Everyone says ready-mix.'], ['Cast-in-place', 'cast-in-place-concrete', 'Poured and hardened in its final position.'], ['Precast', 'precast-concrete', 'Made and hardened somewhere else, then brought in and installed.'], ['Reinforcement', 'reinforcement', 'Steel bars, mesh or fibers inside concrete. The bars are called rebar.'], ['Prestressed concrete', 'prestressed-concrete', 'Concrete squeezed by steel that was stretched, so it can carry more.'], ['Formwork', 'formwork', 'The mold that holds fresh concrete in shape.']],
  src: ['order', 'precast']
},
{
  id: 'one-load', title: 'The life of one load', short: 'From the phone call to the cured slab',
  lede: 'Ride along with a single truckload. Six handoffs, and every one can go wrong.',
  scene: { name: 'journey', kind: 'steps', title: 'Ride along', hint: 'Move from stop to stop. Each one is somebody’s job.', alt: 'Illustration of a ready-mix truck’s trip from a dispatch office past a batch plant to a jobsite, where the concrete is tested, placed, finished and covered',
    items: [
      ['Order', 'The contractor says what’s needed: which mixture, how much, when, how fast and how the truck gets in.'],
      ['Batch', 'The plant weighs out each ingredient for this load. The amounts are recorded.'],
      ['Haul', 'The drum keeps turning. The clock is running, and the driver is thinking about traffic.'],
      ['Check', 'Someone reads the ticket to make sure it’s the right mixture. A technician may take a sample.'],
      ['Place and finish', 'The crew puts it where it belongs, shakes out trapped air, levels it and finishes the surface.'],
      ['Cure and record', 'It’s covered and kept damp. The cylinders go to the lab, and the paperwork gets filed.']
    ] },
  read: [
    ['It starts with a good order', ['Concrete can’t wait on a shelf. The plant needs to know the mixture, the amount, the time, the pace and the address, and whether a loaded truck can get in. A vague order turns into a truck idling at the gate.']],
    ['The ticket is the load’s ID', ['Every load comes with a [delivery ticket](delivery-ticket). It says which mixture is in the drum, how much, and when it was [batched](batch). Somebody has to read it before the concrete goes in the form. Once it’s placed, there’s no swapping it.']],
    ['Don’t add water because it looks stiff', ['More water makes it easier to push around. It also makes it weaker, more likely to crack and less durable. Water can sometimes be added on site, but only up to the amount the mix design allows, and only by someone with the authority to say so. It gets written down.']],
    ['Then place, consolidate, finish, cure', ['Fresh concrete holds trapped air. Crews use vibrators to [consolidate](consolidation) it, so it fills every corner and wraps around the steel. Then it’s leveled and finished. Timing matters: finish too early and you can trap water under the surface.', 'After that comes [curing](curing), and the test results days or weeks later. The load isn’t done when the truck leaves.']]
  ],
  job: { plant: 'You own the first three stops. If something changed, such as a delay or added water, say so and write it on the ticket.', crew: 'Be ready before the truck is. Forms checked, tools out, enough people and somewhere to wash.', precast: 'Your trip is shorter, from the mixer to the form, but the steps are the same. So is the paperwork.', lab: 'You’re stop four. Your sample has to come from the right part of the load, taken the right way, or the numbers mean little.', office: 'You’re stop one. The best thing you can do for everyone after you is to write a complete order.' },
  remember: 'Read the ticket. Don’t add water unless the right person says so.',
  back: { from: 3, q: 'A truck is standing still with its engine running. You need to walk behind it. What first?', o: [['Go, since it isn’t moving', 'No. It could start backing up at any moment.'], ['Make sure the driver sees you', 'Yes. Make eye contact before you cross.'], ['Listen for the backup alarm', 'Quiet doesn’t mean safe. The driver has to know you’re there.']], a: 1 },
  ask: [
    { q: 'The concrete looks stiff, and someone reaches for the hose. What should happen first?', o: [['Add a little and see', 'A little is how it usually goes wrong. Extra water costs strength and durability.'], ['Check with the person who has the authority, and check what the mix allows', 'Yes. If water is added, the amount gets recorded.'], ['Send the truck back', 'Maybe in the end, but that isn’t the first step. Ask first.']], a: 1 },
    { q: 'Why does somebody read the ticket before unloading?', o: [['To confirm it’s the right mixture for this spot', 'Yes. Wrong concrete is very hard to take back out.'], ['To see how much it costs', 'That’s for later. Right now the question is whether it’s the right load.'], ['To find out if it’s hard yet', 'The ticket can’t tell you that. It shows what’s in the drum and when it was batched.']], a: 0 }
  ],
  words: [['Delivery ticket', 'delivery-ticket', 'The paper or digital record that travels with a load: mixture, amount and time.'], ['Consolidation', 'consolidation', 'Getting trapped air out of fresh concrete, usually with a vibrator.'], ['Batch', 'batch', 'One measured load of concrete, made together.']],
  src: ['order', 'curing']
},
{
  id: 'the-mix', title: 'Why there’s no single recipe', short: 'Choosing a mixture for the job',
  lede: 'Same ingredients, different problem. Pick what helps in each case.',
  scene: { name: 'mixes', kind: 'match', title: 'Fix the mix', hint: 'Four jobs, five things you could reach for. One of them is nearly always a mistake.', alt: 'Illustration of the job being solved, with the concrete and the weather drawn beside it',
    tools: [
      ['Air-entraining admixture', 'It makes millions of tiny bubbles that give freezing water room to expand. It doesn’t change the timing or make concrete flow around tight steel.'],
      ['Water reducer', 'It makes concrete flow more easily without adding water. It won’t protect against freezing.'],
      ['Retarder', 'It delays setting, which buys time. That’s the opposite of what you want when you need strength early.'],
      ['Accelerator', 'It speeds up setting and early strength. In hot weather or on a long haul, that’s the last thing you need.'],
      ['Extra water', 'It’s easy and it’s free, and it makes the concrete weaker, more likely to crack and less durable. Reach for something else.']
    ],
    items: [
      ['An outdoor slab where it freezes every winter', 'Air bubbles too small to notice give freezing water somewhere to go, so the surface doesn’t break up.', 0],
      ['A wall so packed with steel that concrete can’t get through', 'Now it flows between the bars without the extra water that would weaken it. Special mixtures can even settle into place on their own.', 1],
      ['A big pour on a very hot day', 'Setting is held back, so the crew has time to place and finish it.', 2],
      ['A cold morning, and the forms have to come off early', 'It sets sooner and gains strength earlier. It doesn’t stop fresh concrete from freezing, so it still needs protection.', 3]
    ] },
  read: [
    ['Start with the job', ['Someone works out a mixture by asking what this concrete has to do. Can it be pumped? How long until it has to carry weight? Will it freeze, or sit in salt water? Does the surface have to look perfect? The answers pull against each other, so every mixture is a compromise.']],
    ['The ratio people argue about', ['The [water-cementitious materials ratio](water-cementitious-materials-ratio), written w/cm, compares the weight of the water with the weight of the cement and the materials that work like it. In general, a lower number means stronger and more watertight concrete. It also means stiffer concrete, unless something else helps it flow.']],
    ['That something is an admixture', ['[Admixtures](chemical-admixture) are measured in ounces, not tons. They can make concrete flow better, set later, set sooner or stand up to freezing. The dose matters, and so does the mixture it goes into. A product that worked last week may act differently with a new cement.']],
    ['Swapping part of the cement', ['Slag cement, fly ash, silica fume and other [SCMs](supplementary-cementitious-material) can replace some of the cement. They can make concrete more [durable](durability), and they often lower its carbon footprint. Many also slow the early strength, so the schedule has to allow for that.']]
  ],
  job: { plant: 'You’re trusted to hit the numbers, not to invent them. If a scale or a dose looks off, stop and tell someone before the load leaves.', crew: 'You’ll feel the difference in your tools before anyone measures it. Say what you notice, and say it early.', precast: 'Your mixtures are often built around one question: can the form be opened tomorrow morning?', lab: 'When a mixture changes, you find out whether it still does its job. Write down exactly what changed.', office: 'If a customer asks for “a stronger mix,” ask what the concrete is for. The answer may not be strength.' },
  remember: 'Ask what the concrete has to do. The mixture follows from that.',
  back: { from: 7, q: 'A load looks stiff. Who can decide to add water?', o: [['Whoever has the hose', 'No. That’s how loads get spoiled.'], ['Anyone on the crew', 'No. It has to be someone with the authority to say so.'], ['Someone with that authority', 'Yes. They can add only what the mix design allows, and it gets written down.']], a: 2 },
  ask: [
    { q: 'What does a lower w/cm generally give you?', o: [['Stronger, more watertight concrete', 'Yes, as long as it can still be placed and compacted properly.'], ['Concrete that’s easier to spread', 'The opposite. With less water it’s stiffer, unless an admixture helps.'], ['Cheaper concrete', 'Not necessarily. It’s about performance, not price.']], a: 0 },
    { q: 'A customer wants “your strongest mix” for a sidewalk in a town where it freezes. What do you ask first?', o: [['How strong it should be', 'That comes later. Strength alone won’t protect it from freezing.'], ['What it has to stand up to', 'Yes. Here that means freezing, and air bubbles may matter more than extra strength.'], ['When they want it delivered', 'You’ll need to know, but it won’t tell you which mixture to send.']], a: 1 }
  ],
  words: [['w/cm', 'water-cementitious-materials-ratio', 'The weight of the water divided by the weight of the cement and the materials that work like it.'], ['Workability', 'workability', 'How easily fresh concrete can be moved, placed and finished.'], ['Durability', 'durability', 'How well concrete stands up over the years to weather, salt, wear and whatever else it meets.']],
  src: ['admix', 'order', 'about']
},
{
  id: 'proving-it', title: 'How do we know it’s good?', short: 'Slump, air, temperature and strength',
  lede: 'You can’t see strength. So the industry breaks things on purpose, and writes it all down.',
  scene: { name: 'tests', kind: 'pick', title: 'Run a test', hint: 'Choose one. See what it tells you, and what it can’t.', alt: 'Illustration of a technician at a jobsite testing bench with a slump cone, a thermometer, an air meter and a press for breaking cylinders',
    items: [
      ['Slump', 'Fill a metal cone, lift it off and measure how far the concrete sinks.', 'How stiff or runny this load is', 'How strong it will be'],
      ['Temperature', 'Put a thermometer in the fresh concrete and wait for a steady reading.', 'How fast it’s likely to set, and whether it’s inside the project’s limits', 'Anything about strength by itself'],
      ['Air content', 'Seal a sample in a pressure meter and read the gauge.', 'How much air is in it, which matters where it freezes', 'Whether the bubbles are the right size'],
      ['Cylinder strength', 'Fill a mold, cure it properly, then crush it in a press at a set age, often 28 days.', 'How much load that sample took before it broke', 'The exact strength of the concrete in the building']
    ] },
  read: [
    ['Fresh tests happen fast', ['When a truck arrives, a technician may check [slump](slump), temperature, [air content](air-content) and density. This takes minutes, and it has to, because the truck is waiting. The results show whether this load is what was ordered.', 'Slump is the one you’ll hear about most. It tells you how the concrete moves. People often treat it as a measure of quality. It isn’t.']],
    ['Strength takes weeks', ['The same technician fills small [cylinder](cylinder) molds. They’re cured under controlled conditions, then crushed. The result is given in pounds per square inch, or [psi](psi). Concrete for a house might be about 2,500 psi. Commercial buildings often call for 4,000 psi or more.', 'One result is the average of at least two cylinders. And a cylinder isn’t the building. It tells you about the concrete that was delivered, made and stored the standard way.']],
    ['A bad test can fail good concrete', ['Leave cylinders in the sun, knock them about or let them dry out, and they’ll usually break low. When a result looks wrong, people check the testing as well as the concrete.']],
    ['Who is allowed to test', ['Project rules usually call for certified people. The American Concrete Institute runs the best-known program, [Concrete Field Testing Technician, Grade I](https://www.concrete.org/Portals/0/Files/PDF/CustomTrainingFlyer-FieldGrade1.pdf). Reading this lesson doesn’t qualify you to run a test or to accept a load.']]
  ],
  job: { plant: 'Results come back to you. A run of low or high numbers is a clue about something at the plant.', crew: 'Leave the cylinder box alone. Moving it in the first day can spoil the results for everybody.', precast: 'You’ll often break a cylinder early, to find out whether a piece is strong enough to lift.', lab: 'This is your craft. Do it the same way every time, especially when people are in a hurry.', office: 'When you read a report, look for the age, the method and who did the test, as well as the number.' },
  remember: 'A number means little without its age, its method and the person who measured it.',
  back: { from: 8, q: 'Extra water makes concrete easier to move. What else does it do?', o: [['Makes it weaker', 'Yes. It’s also more likely to crack, and less durable.'], ['Makes it set faster', 'No. It doesn’t speed things up. It costs strength.'], ['Nothing, it dries out', 'No. The harm stays after the water has gone.']], a: 0 },
  ask: [
    { q: 'A load has exactly the slump that was ordered. What do you know?', o: [['It will be strong enough', 'Slump can’t tell you that. Strength is tested separately, later.'], ['It’s about as stiff or runny as they wanted', 'Yes. That’s all slump measures.'], ['The right cement was used', 'Slump can’t show that. The batch record can.']], a: 1 },
    { q: 'One cylinder breaks low. What’s the sensible next step?', o: [['Tear out the slab', 'Far too soon. One low result may not mean the concrete fails the requirement.'], ['Ignore it, since cylinders are unreliable', 'No. It has to be looked at.'], ['Look at how the cylinder was made, stored and tested, along with the other results', 'Yes. The fault may be in the testing, the concrete or neither.']], a: 2 },
    { q: 'A report says 3,900 psi. What else do you need before you know what that means?', o: [['Its age and how it was tested', 'Yes. The same concrete gives a different number at 7 days and at 28.'], ['The slump of that load', 'Slump tells you how it moved. It doesn’t explain a strength result.'], ['Which cement was in it', 'That may help later. First find out how old it was and how it was tested.']], a: 0 }
  ],
  words: [['Slump', 'slump', 'How far a cone of fresh concrete sinks when the mold is lifted. It measures how the concrete moves.'], ['Air content', 'air-content', 'How much of the concrete’s volume is air.'], ['Cylinder', 'cylinder', 'A small molded sample of concrete, crushed later to measure strength.'], ['psi', 'psi', 'Pounds per square inch. How strength is reported in the United States.']],
  src: ['strength', 'cylinders', 'field', 'order']
},
{
  id: 'who-does-what', title: 'Who’s who', short: 'The people behind one pour',
  lede: 'You’ll meet most of these people in your first month. Here’s who they are and what they need from you.',
  scene: { name: 'people', kind: 'explore', title: 'Meet the people on one job', hint: 'Tap someone to see what they do and who they count on.', alt: 'Illustration of eight people standing along a jobsite, from a plant operator to an engineer',
    items: [
      ['Batch operator', 'Runs the plant and weighs out every load.', 'Clear orders from dispatch, and scales they can trust.'],
      ['Dispatcher', 'Decides which truck goes where, and when.', 'Honest updates when a job is running late.'],
      ['Driver', 'Delivers the concrete, and is often the one person every side talks to.', 'A safe way in, firm ground and somewhere to wash out.'],
      ['Pump operator', 'Moves concrete by hose or boom to where a truck can’t reach.', 'A mixture that will pump, and clear hand signals.'],
      ['Superintendent', 'Runs the site day to day for the contractor.', 'Bad news early.'],
      ['Cement mason', 'Levels and finishes the surface. It’s a skilled trade that takes years to learn.', 'Concrete that behaves the way it did yesterday.'],
      ['Testing technician', 'Samples and tests what arrives.', 'Time and space to do it properly.'],
      ['Engineer', 'Decides what the concrete has to do and signs the design.', 'Questions before the pour, not after.']
    ] },
  read: [
    ['It’s a chain of people', ['Behind them are more: quarry crews, cement makers, chemists, mechanics, salespeople, inspectors and the owner who is paying for it all. Most problems on a pour aren’t about chemistry. They’re about something one person knew and didn’t pass on.']],
    ['People move around', ['Drivers become dispatchers. Laborers become [masons](cement-mason), and masons become [superintendents](superintendent). Technicians go into quality control, sales or research. Some of those steps need a license, an apprenticeship or a certification. Many begin with someone noticing that you ask good questions.']],
    ['The groups behind the letters', ['You’ll hear a lot of initials. [ACI](aci) writes many of the standards for concrete and certifies people. [ASTM](astm) publishes the test methods. NRMCA is the ready-mix producers’ association, NPCA is for precast manufacturers and PCI is for precast and prestressed concrete. You don’t have to learn them today.']]
  ],
  job: { plant: 'The driver is often the only person from your company the customer ever meets.', crew: 'Learn the technician’s and the driver’s names. The day goes better.', precast: 'Your customer is often a crew you’ll never see. What they get is the piece, and the label on it.', lab: 'You may have to give people news they don’t want. Be exact, be calm and give it to everyone at the same time.', office: 'You talk to people who can’t see the site. Go and look, so that you can describe it.' },
  remember: 'If you know something the next person needs, tell them.',
  back: { from: 3, q: 'Someone starts cutting a slab dry. A cloud of dust drifts your way. What do you do?', o: [['Turn away and hold your breath', 'No. The finest dust hangs in the air long after that.'], ['Step away and tell someone', 'Yes. The saw needs water or a vacuum before anyone carries on.'], ['Wait for the wind to clear it', 'No. Being outdoors isn’t dust control.']], a: 1 },
  ask: [
    { q: 'You’re on site and the pour is running an hour late. Who needs to know first?', o: [['Dispatch', 'Yes. Trucks may already be loaded or on the road.'], ['Nobody yet, you might catch up', 'That’s how trucks end up lined up with concrete getting old in the drum.'], ['The testing lab', 'They’ll want to know, but trucks on the road are more urgent.']], a: 0 },
    { q: 'The concrete has felt different since the second truck. You’re new. What do you do?', o: [['Leave it to the technician', 'They may not have noticed. They sample some of the concrete, and you’re handling it.'], ['Mention it at the end of the day', 'By then it’s in place and getting hard. Say it while something can be done.'], ['Tell your supervisor now', 'Yes. What you notice helps, and it helps most when it’s early.']], a: 2 }
  ],
  words: [['Superintendent', 'superintendent', 'The contractor’s person in charge of the site each day. Often called the super.'], ['Cement mason', 'cement-mason', 'The person who places and finishes concrete. Also called a finisher.'], ['ACI', 'aci', 'American Concrete Institute. Writes standards and certifies people.'], ['ASTM', 'astm', 'ASTM International. Publishes standard test methods and material specifications.']],
  src: ['order', 'precast', 'field']
},
{
  id: 'lower-carbon', title: 'The carbon question', short: 'Where it comes from, and what’s being tried',
  lede: 'Customers will ask you about this. Guess first, then look at the numbers.',
  scene: { name: 'carbon', kind: 'guess', title: 'Where does most of it come from?', hint: 'By the time a load of concrete is ready, which part has released the most greenhouse gas? Pick one.', alt: 'Illustration of three stages side by side: making the ingredients, hauling them to the plant, and running the plant and its trucks',
    items: [
      ['Making the ingredients', 'Mostly cement. In the 2026 industry averages, raw materials account for 78 to 93.5 percent.', 78, 93.5],
      ['Hauling them to the plant', 'Trucks, trains and ships bringing in stone, sand and cement: 5 to 15.5 percent.', 5, 15.5],
      ['Running the plant and mixer trucks', 'Electricity, heat and diesel: 1.5 to 6.5 percent.', 1.5, 6.5]
    ] },
  read: [
    ['It’s mostly the cement', ['Remember the kiln in lesson 4. Turning limestone into [clinker](clinker) releases carbon dioxide from the rock itself, on top of the fuel. The American Cement Association puts the rock’s share at more than 60 percent of cement’s emissions. Cleaner fuel helps, but on its own it can’t get rid of that part.']],
    ['What people are doing about it', ['Use less clinker, by blending in limestone, slag, ash or heated clay. Use less cement, by designing mixtures more carefully. Don’t ask for more strength, or ask for it sooner, than the job needs. Build things that last. And try new kinds of [binder](binder), which is where much of OpenBatch’s [field research](/field/) comes in.']],
    ['How a claim gets checked', ['An [environmental product declaration](environmental-product-declaration), or EPD, reports a product’s impacts using published rules. It’s a bit like a nutrition label. It doesn’t say the product is good, and two EPDs can only be compared if they follow the same rules and cover the same stages.', 'And low carbon isn’t enough on its own. The concrete still has to be placed, finished and trusted for decades. That’s why a new material needs lab tests first, and then a real crew on a real site.']]
  ],
  job: { plant: 'Accurate batch records are what a producer’s carbon numbers are built on. Yours count.', crew: 'New mixtures can finish differently. What you notice is evidence, so ask how to get it written down.', precast: 'Plants can often use mixtures that would be hard to place on a jobsite. That makes yours a good place to try things.', lab: 'Some lower-carbon mixtures gain strength slowly. A test at 56 days may be fairer than one at 28, if the project allows it.', office: 'If a customer asks for “green concrete,” ask what they need to show: an EPD, a limit or a comparison.' },
  remember: 'Most of the carbon is in the cement. Every claim needs evidence, and so does the concrete.',
  back: { from: 4, q: 'Where does limestone turn into something new?', o: [['In the quarry', 'No. There it’s only dug out and crushed.'], ['In the kiln', 'Yes. The heat drives carbon dioxide out of the rock. Keep that in mind for this lesson.'], ['In the mixer truck', 'No. By then it’s already cement.']], a: 1 },
  ask: [
    { q: 'A plant switches entirely to clean electricity. What happens to its concrete’s footprint?', o: [['It drops to nearly nothing', 'Running the plant is one of the smallest parts. Most of the footprint is in the cement.'], ['It drops a little', 'Yes. It helps, but the plant itself is a small share.'], ['It goes up', 'No. It helps, only not as much as people expect.']], a: 1 },
    { q: 'Two products both have an EPD. Can you compare them?', o: [['Yes, that’s what EPDs are for', 'Only sometimes. The rules, the unit and the stages have to match first.'], ['Only if they follow the same rules and cover the same stages', 'Yes. Check that before you look at the numbers.'], ['No, never', 'You can, once you know they were made the same way.']], a: 1 }
  ],
  words: [['EPD', 'environmental-product-declaration', 'Environmental product declaration. A checked report of a product’s environmental impacts, made to published rules.'], ['Embodied carbon', 'embodied-carbon', 'The greenhouse gases released in making, moving and building with a material.'], ['Binder', 'binder', 'Whatever holds the concrete together. Usually cement, often with something blended in.']],
  src: ['epd', 'clinker', 'faq']
},
{
  id: 'whats-next', title: 'Your first month', short: 'Make a plan and leave your mark',
  lede: 'You know more than most people who walk past concrete every day. Here’s how to keep going.',
  scene: { name: 'sign', kind: 'sign', title: 'Put your initials in it', hint: 'Every slab gets signed by somebody. This one is yours. Draw with a finger or a mouse.', alt: 'Illustration of a freshly finished slab with room to write in the wet concrete', items: [] },
  read: [
    ['The first week: learn names', ['Learn the names of the people around you, where the water and the first-aid kit are, and who to call if something goes wrong. Write down every word you don’t know. Three a day is plenty, and [OpenTerms](/terms/) has thousands of them.']],
    ['The first month: follow something all the way through', ['With permission, follow one thing from start to finish: an order, a load, a test [cylinder](cylinder) or a [precast](precast-concrete) piece. You’ll see where your part fits, and the people along the way will remember you.']],
    ['After that: pick a direction', ['Ask your employer what training they support. If testing interests you, look at ACI’s certifications. If you’re on the tools, ask about an apprenticeship. If you like plants or trucks, NRMCA runs courses for operators, dispatchers and drivers. For precast, see NPCA and PCI. Many ACI chapters welcome newcomers at their meetings, and [OpenCalendar](/calendar/) lists what’s coming up.']],
    ['What this course is, and isn’t', ['It’s an introduction. It isn’t a certification or a license, and it doesn’t replace the safety training your employer has to give you. If anything here differs from what you’re told on site, follow your site and ask why.']]
  ],
  job: { plant: 'Ask to ride along with a driver, or to sit in dispatch for a morning.', crew: 'Ask a mason to show you how they know when a slab is ready to finish. Then ask a second one.', precast: 'Ask to follow one piece from drawing to truck.', lab: 'Ask when the next field testing class is, and what your employer covers.', office: 'Ask to be on site for a pour. Go early, and stay until it’s covered.' },
  remember: 'Nobody expects you to know everything. They’ll remember if you asked.',
  back: { from: 9, q: 'A cylinder broke at 4,200 psi. What does that tell you?', o: [['How strong that sample was', 'Yes. It’s good evidence about the load, but it isn’t the slab itself.'], ['How strong the slab is', 'Not exactly. The slab was placed and cured in its own conditions.'], ['That trucks can drive on it', 'No. Someone qualified decides when a slab can take a load.']], a: 0 },
  ask: [
    { q: 'You’ve finished this course. What are you qualified to do?', o: [['Test concrete on site', 'Not yet. That usually takes certification, and always your employer’s approval.'], ['Operate a batch plant with supervision', 'Only once your employer has trained you and said so.'], ['Ask much better questions', 'Yes. That was the plan.']], a: 2 },
    { q: 'Something in this course doesn’t match your site’s rule. Which do you follow?', o: [['The course', 'No. We don’t know your site.'], ['Your site’s rule, and then ask why', 'Yes. You may learn something, and so may we.'], ['Whichever is faster', 'No. The fast way is how people get hurt.']], a: 1 }
  ],
  words: [],
  src: ['field', 'rights']
}
];

/* places to go next, shown on the last lesson and on the page for employers */
const next = [
  ['ACI University', 'American Concrete Institute', 'https://www.concrete.org/education', 'Courses and certificates, from basics to design', ['lab', 'office', 'crew']],
  ['Contractor training', 'American Concrete Institute', 'https://www.concrete.org/contractors/trainingoptions.aspx', 'For crews, foremen and finishers', ['crew']],
  ['Concrete in Practice', 'National Ready Mixed Concrete Association', 'https://www.nrmca.org/association-resources/research-and-engineering/cip/', 'Free two-page explainers on everyday concrete problems', ['plant', 'crew', 'lab', 'office']],
  ['NRMCA courses', 'National Ready Mixed Concrete Association', 'https://www.nrmca.org/wp-content/uploads/NRMCA_Course_Catalog.pdf', 'For plant operators, dispatchers, drivers and sales', ['plant', 'office']],
  ['NPCA Onboarding Program', 'National Precast Concrete Association', 'https://precast.org/onboarding/', 'A paid video program for precast plants, in English and Spanish', ['precast']],
  ['NPCA training', 'National Precast Concrete Association', 'https://precast.org/training/', 'Quality, safety and production for precast plants', ['precast']]
];

/* what a search result says about each lesson, in order */
const DESC = [
  'Lesson 1 of a free course for people new to concrete. Find the concrete in one small town and see how big the industry behind it is.',
  'What’s the difference between cement and concrete? Mix the four ingredients yourself and see what each one does. Lesson 2 of a free course.',
  'Wet concrete burns, silica dust, reversing trucks and when to stop. Safety basics for a first day around concrete, checked against OSHA and NIOSH.',
  'How is cement made? Follow the rock from a quarry through a 2,700 °F kiln to the powder that holds concrete together. Lesson 4 of a free course.',
  'Concrete doesn’t dry, it reacts. Watch cement grains lock together and see why curing matters. Lesson 5 of a free course for new hires.',
  'Ready-mix, cast-in-place and precast, explained by one question: where did it harden? Lesson 6 of a free course for people new to concrete.',
  'Ride along with one load of concrete, from the order and the batch plant to placing, finishing and curing. Lesson 7 of a free course.',
  'Why is there no single recipe for concrete? Match admixtures to four real jobs and learn what w/cm means. Lesson 8 of a free course.',
  'What slump, air, temperature and cylinder tests tell you about concrete, and what they can’t. Lesson 9 of a free course for new hires.',
  'Batch operator, dispatcher, driver, mason, technician, engineer: who does what on a concrete pour and what each needs from you. Lesson 10.',
  'Where does concrete’s carbon footprint come from, and what is being tried? Guess first, then see the 2026 industry figures. Lesson 11.',
  'A plan for your first month in the concrete industry, the training to look at next and a slab to sign. The last lesson of a free course.'
];

/* the employer page: five days, and the questions an employer would ask */
const week = [
  { day: 'Day one', ids: [1, 2, 3], do: 'Walk the site or plant. Fill in the site sheet as you go, and fit their protective equipment.', ask: 'What’s the first thing you’d do if concrete got inside your boot?' },
  { day: 'Day two', ids: [4, 5], do: 'Show them your cement, sand and stone. If there’s fresh concrete, let them watch it set.', ask: 'Why do we keep new concrete damp?' },
  { day: 'Day three', ids: [6, 7], do: 'Follow one order or one piece, from the paperwork to the finished work.', ask: 'Who would you call if a truck was running late?' },
  { day: 'Day four', ids: [8, 9], do: 'Watch a test being taken. Look at a real delivery ticket or batch record together.', ask: 'Why don’t we just add water?' },
  { day: 'Day five', ids: [10, 11, 12], do: 'Introduce them to someone in every job they’ve read about. Look at their learning record together.', ask: 'What would you like to learn next?' }
];
/* asked in person after the first week: what people had to go and remember is what they keep */
const later = [
  { when: 'One week later', ask: ['Concrete got inside your boot, and it doesn’t hurt. What do you do?', 'Show me the ticket for this load. What does it tell you?', 'Somebody wants to add water. Who can say yes?'] },
  { when: 'One month later', ask: ['Which dangers on this site could hurt you today?', 'How do we look after new concrete here, and why?', 'What have you noticed that the next person should know?'] }
];
const employerQuestions = [
  ['What does it cost?', 'Nothing. There’s no account and no limit on how many people you send.'],
  ['Does it count as safety training?', 'No. It introduces the main hazards, but you still have to train people on your site, your equipment and your written plans. It isn’t an OSHA card or a certification.'],
  ['Can I see who has finished?', 'Not from here. Progress stays in each person’s own browser. Ask them to print their <a href="/onboarding/record/">learning record</a> or save it as a PDF. They fill it in themselves, so treat it as a conversation starter, not as proof.'],
  ['Can people use it on a phone?', 'Yes. Every lesson works on a phone and can be listened to. Progress is kept on the device they used, so it’s best to stay on one.'],
  ['Is it in Spanish?', 'Not yet. If your crew needs it, <a href="/get-involved/#join">tell us</a>, and tell us which language comes first. If someone doesn’t read English well, don’t rely on this course for safety.'],
  ['Who checked it?', 'Every lesson lists its sources, mostly OSHA, NIOSH, the National Ready Mixed Concrete Association, the American Cement Association and the American Concrete Institute. If you spot something that’s wrong in the field, <a href="/get-involved/#join">write to us</a>.']
];

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/* the sound file, its length and when each sentence group starts: written by tools/narrate-onboarding.py */
let voice = {};
try { voice = require('../../onboarding/voice/voice.json') } catch {}
const terms = new Set(require('./openTerms.json').map(t => t.slug)), paged = new Set(require('./openTermsPilot.json').map(t => t.slug));

module.exports = (() => {
  const strip = s => s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  const book = new Map(lessons.flatMap(l => l.words).filter(w => w[1]).map(w => [w[1], w]));
  const out = lessons.map((l, i) => {
    /* a word explained in an earlier lesson is listed again wherever it is marked */
    const n = i + 1, known = new Set(l.words.map(w => w[1]).filter(Boolean)), words = [...l.words], marked = new Set();
    const rich = s => esc(s).replace('1-800-321-6742', '<span style="white-space:nowrap">1-800-321-6742</span>').replace(/\[([^\]]+)\]\(([^)]*)\)/g, (_, t, to) => {
      if (/^(\/|https:)/.test(to)) return `<a href="${to}">${t}</a>`;
      if (!book.has(to)) throw new Error(`onboarding.js, lesson ${n}: "${to}" is marked in the text but no lesson explains it`);
      if (!known.has(to)) { known.add(to); words.push(book.get(to)) }
      /* opens the card (openterms/define.js) the first time; without scripts it goes to the list beside the lesson */
      if (marked.has(to)) throw new Error(`onboarding.js, lesson ${n}: "${to}" is marked twice`);
      marked.add(to); return `<a class="otd" href="#w-${to}" data-term="${to}">${t}</a>`;
    });
    if (l.scene.kind !== 'sign' && !l.scene.items.length) throw new Error(`onboarding.js, lesson ${n}: no items`);
    if (l.back && !(l.back.from < n)) throw new Error(`onboarding.js, lesson ${n}: the opening question has to come from an earlier lesson`);
    for (const q of l.back ? [l.back, ...l.ask] : l.ask) if (!q.o[q.a]) throw new Error(`onboarding.js, lesson ${n}: a question has no right answer`);
    for (const s of l.src) if (!S[s]) throw new Error(`onboarding.js, lesson ${n}: no source called ${s}`);
    return { ...l, n, url: `/onboarding/${l.id}/`,
      read: l.read.map(([h, ps]) => ({ h, ps: ps.map(rich) })),
      say: [l.lede, ...l.read.flatMap(([h, ps]) => [h, ...ps.map(strip)]), l.remember],
      words: words.map(([w, slug, d]) => ({ w, slug, d, link: paged.has(slug) ? `/terms/${slug}/` : terms.has(slug) ? `/terms/#term-${slug}` : '' })),
      marked: [...marked],
      src: l.src.map(k => S[k]), voice: voice[l.id] || null,
      scene: voice[l.id + '-ride'] ? { ...l.scene, ride: { ...voice[l.id + '-ride'], file: `/onboarding/voice/${voice[l.id + '-ride'].file}` } } : l.scene,
      description: DESC[i] };
  });
  return { reviewed: null, jobs, parts, next, week, later, employerQuestions, lessons: out, count: out.length, minutes: out.length * 5 };
})();
