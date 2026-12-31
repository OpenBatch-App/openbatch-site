/* OpenSpecs (/open-specs/): the wording a master specification often still carries, why it is worth a second look, and what could
   replace it. One list for three readers: the page prints it, the checker in app.js searches with it, tools/openspecs.test.mjs tests it.
   "find" runs on one sentence or line at a time. Sources are keys in SOURCES. The replacement wording is ours: never paste text from
   ACI, ASTM, AIA MasterSpec, NRMCA or NCSEA documents here, they are copyrighted. Read against the sources December 31, 2026. */
((root, make) => { if (typeof module === 'object' && module.exports) module.exports = make(); else root.OBSpecRules = make(); })(typeof self === 'object' ? self : this, () => {
  'use strict';
  const SOURCES = {
    nrmca: ['Guide to Improving Specifications for Ready Mixed Concrete, 2PE004-26', 'National Ready Mixed Concrete Association, 2026', 'https://www.nrmca.org/wp-content/uploads/Guide-to-Spec-2026-final.pdf'],
    expo: ['Guide to selecting exposure classes, for ACI 318-19(22)', 'National Ready Mixed Concrete Association, in Concrete International, May 2023', 'https://www.nrmca.org/wp-content/uploads/NRMCA_GuideToSelectingExposureClasses.pdf'],
    ncsea: ['Performance-Based Concrete Specification Guidance, version 1.0', 'NCSEA Sustainable Design Committee, August 2024', 'https://www.ncsea.com/app/uploads/2024/09/NCSEA-Sustainable-Design-Committee-Performance-Based-Concrete_V1.0.pdf'],
    c94: ['C94/C94M-26d, Specification for Ready-Mixed Concrete', 'ASTM International. Public summary only', 'https://store.astm.org/c0094_c0094m-26d.html'],
    aci323: ['ACI CODE-323-24, Low-Carbon Concrete', 'American Concrete Institute. Public preview only', 'https://www.concrete.org/Portals/0/Files/PDF/Previews/323-24_preview.pdf']
  };
  const CEM = '(?:cement(?:itious)?(?: materials?)?|binder)', SCM = '(?:fly ash|coal ash|slag|pozzolans?|silica fume|supplementary cementitious|SCMs?)', PCT = '\\d+(?:\\.\\d+)?\\s*(?:%|percent)';
  const re = s => new RegExp(s, 'i');
  /* shown: printed on the page as well as used by the checker */
  const RULES = [
    { id: 'min-cement', shown: true, who: 'engineer', src: ['nrmca'], title: 'A minimum cement content', old: 'Minimum cementitious content: 564 lb per cubic yard.',
      find: re(`(?<!\\bno )(?:minimum|min\\.?|not less than|at least)\\b[^.;]{0,30}${CEM}\\b(?: materials?)? content|${CEM} content\\b[^.;]{0,30}(?:minimum|min\\b|not less than|at least)|(?:minimum|not less than|at least)\\s*(?:of )?\\d{3}\\s*(?:lbs?|pounds)\\b[^;]{0,40}${CEM}`),
      why: 'It adds cement, cost, heat and carbon whether or not the job needs them. ACI 318-25 and ACI 301-20 set no minimum.', now: 'Delete it. State the strength, the age it’s needed by, and the exposure class for each use.' },
    { id: 'scm-cap', shown: true, who: 'engineer', src: ['nrmca', 'expo'], title: 'A cap or ban on fly ash and slag', old: 'Fly ash shall not exceed 25 percent of cementitious material.',
      find: re(`${SCM}[^.;]{0,90}(?:not (?:to )?exceed|maximum|no more than|not more than|up to|limited to)[^.;]{0,25}${PCT}|(?:maximum|no more than|not more than|up to)\\s*(?:of )?${PCT}[^.;]{0,60}${SCM}|${SCM}[^.;]{0,50}(?:(?:is|are|shall) not (?:be )?(?:permitted|allowed|used)|prohibited)|(?:do not|shall not) use\\b[^.;]{0,30}${SCM}`),
      why: 'ACI 318-25 no longer sets a maximum. ACI 318-19 sets one only for concrete that freezes while wet and gets deicing salt (class F3).', now: 'Remove the general cap. If your code is ACI 318-19, keep its limits for class F3 concrete only.' },
    { id: 'cement-type', shown: true, who: 'engineer', src: ['nrmca'], title: 'One cement type and nothing else', old: 'Portland cement: ASTM C150, Type I or II.',
      find: /ASTM\s*C\s*-?150\b/i, unless: /C\s*-?(?:595|1157)\b/i,
      why: 'Many plants now stock blended cement such as Type IL instead. A line that names only C150 can rule out what’s in the silo.', now: 'Allow ASTM C150, C595 or C1157 cement, and restrict the type only where sulfate or heat calls for it.' },
    { id: 'slump', shown: true, who: 'engineer', src: ['nrmca', 'ncsea'], title: 'A slump limit from the designer', old: 'Slump: 4 inches maximum.',
      find: /\bslump\b(?! flow)[^.;]{0,60}?(?:\d+(?:[- ]\d\/\d)?\s*(?:"|”|in\b|inch))/i,
      why: 'Slump no longer shows how much water is in a mix, because admixtures change it. The crew has to pump, place and finish it.', now: 'Have the contractor choose the target slump and state it in the mix submittal. Test each load against that.' },
    { id: 'time', shown: true, who: 'engineer', src: ['nrmca'], title: 'The 90-minute rule', old: 'Discharge concrete within 90 minutes or 300 revolutions.',
      find: /\b(?:90|ninety|60|75)[- ]?min(?:ute)?s?\b|\b1[- ]?(?:1\/2|½)[- ]?hours?\b|\b1\.5 hours?\b|\b300\s*(?:drum )?revolutions?\b/i,
      why: 'ASTM C94 took out its 90-minute limit. The purchaser and the producer now agree on one that fits the job.', now: 'Have the contractor and producer propose a time limit with the mix, backed by how the mix behaves.' },
    { id: 'age', shown: true, who: 'engineer', src: ['nrmca', 'ncsea'], title: 'Twenty-eight days for everything', old: 'Compressive strength of all concrete: 4,000 psi at 28 days.',
      find: /(?<!later than )\b28[- ]?days?\b/i, unless: /\b(?:56|90)[- ]?days?\b/i,
      why: 'Footings and columns often carry little load at 28 days. A later age lets a slower, lower-carbon mix qualify.', now: 'Give each concrete class its own test age. Consider 56 or 90 days where the schedule allows it.' },
    { id: 'wcm', shown: true, who: 'engineer', src: ['nrmca', 'ncsea'], title: 'A water limit on every mix', old: 'Maximum water-cement ratio: 0.45 for all concrete.',
      find: /(?:w\/cm?\b|water[-– ]*(?:to[-– ]*)?cement(?:itious)?(?: materials?)?(?: \(?w\/cm?\)?)? ratio)[^;]{0,40}?0?\.\d\d/i,
      why: 'ACI 318 sets a maximum only for certain exposures. Elsewhere it can raise paste, heat and cracking.', now: 'Set a maximum w/cm only where the exposure class requires it, and match the strength to it.' },
    { id: 'code-ref', shown: true, who: 'architect', src: ['nrmca'], title: '“Comply with ACI 318”', old: 'Concrete work shall comply with ACI 318.',
      find: /(?:compl(?:y|ies|iance)|conform|accordance|requirements of)[^.;]{0,60}\bACI\s*(?:CODE-?)?\s*318\b|\bACI\s*(?:CODE-?)?\s*318\b[^.;]{0,40}(?:shall govern|governs)/i,
      why: 'The code is written to the designer, and the contractor can’t make design decisions. ACI 301 is the one written to the contractor.', now: 'Write the project’s own requirements in the section, and cite ACI SPEC-301 with its date.' },
    { id: 'guides', shown: true, who: 'architect', src: ['nrmca'], title: 'Guides cited as requirements', old: 'Comply with ACI 302.1R, 304R and 305R.',
      find: /\bACI\s*(?:PRC-?)?\s*(?:302|304|347)(?!\d)|\bACI\s*(?:PRC-?)?\s*(?:305|306)(?!\d|\.1(?!R))|\bACI\s*(?:PRC-?)?\s*311(?!\d|\.[67])/i,
      why: 'Guides offer advice and choices, so nobody can enforce “comply with” one.', now: 'Take the points you want from the guide and write each as its own requirement. Cite specifications such as ACI 301 and 305.1.' },
    { id: 'ash-tests', shown: true, who: 'engineer', src: ['nrmca'], title: 'Extra limits on coal ash', old: 'Fly ash: Class F only, loss on ignition 3 percent maximum.',
      find: /loss on ignition|\bLOI\b|available alkali|class F (?:fly ash )?only|only class F\b/i,
      why: 'ASTM C618 already limits loss on ignition to 6 percent, and it dropped the available-alkali limit. Tighter limits mostly shrink supply.', now: 'Cite ASTM C618 as written. List ASTM C989, C1945, C1866 and C1912 materials beside it.' },
    { id: 'low-alkali', shown: true, who: 'engineer', src: ['nrmca'], title: 'Low-alkali cement', old: 'Provide low-alkali cement to control alkali-silica reaction.',
      find: /low[- ]alkali|alkali content[^.;]{0,30}0?\.6\d?\s*(?:%|percent)/i,
      why: 'ASTM C150 removed its low-alkali option. The cement alone was never a dependable fix for reactive aggregate.', now: 'Ask for aggregate test results, or tests of the aggregate with the proposed cement and SCMs, using ASTM C1778.' },
    { id: 'scm-min', shown: true, who: 'owner', src: ['nrmca', 'ncsea'], title: 'Carbon goals set by recipe', old: 'Replace at least 30 percent of cement with fly ash or slag.',
      find: re(`(?:minimum|at least|not less than)\\s*(?:of )?${PCT}[^.;]{0,60}(?:${SCM}|recycled)|replace[^.;]{0,30}${PCT}[^.;]{0,20}cement|${SCM}[^.;]{0,40}(?:minimum|at least|not less than)\\s*(?:of )?${PCT}|(?:maximum|not more than|no more than)[^.;]{0,20}(?:portland )?cement content`),
      why: 'A percentage doesn’t say what the footprint is, and it can clash with strength or schedule.', now: 'Set a carbon budget for all the concrete on the project, and ask for an EPD for each mix.' },
    { id: 'potable', who: 'engineer', src: ['nrmca'], title: 'Drinking water only', find: /\bpotable\b/i, unless: /C\s*-?1602\b/i,
      why: 'ASTM C1602 covers recycled plant water as well as drinking water, with tests for it.', now: 'Cite ASTM C1602 for mixing water.' },
    { id: 'grading', who: 'engineer', src: ['nrmca'], title: 'A combined aggregate grading rule', find: /\b8[-– ]18\b|coarseness factor|combined (?:aggregate )?grad(?:ing|ation)/i,
      why: 'It’s a useful tool for whoever designs the mix, but it can’t be checked on site and doesn’t guarantee low shrinkage.', now: 'If shrinkage matters, set an ASTM C157 limit for the mix submittal.' },
    { id: 'trial-lab', who: 'architect', src: ['nrmca'], title: 'Mixes designed by an outside laboratory', find: /independent (?:testing )?(?:laboratory|agency|lab)\b[^.;]{0,60}(?:mix(?:ture)? design|design mix|trial (?:mix|batch))|(?:mix(?:ture)? designs?|design mix(?:es)?|trial (?:mix(?:es|tures)?|batch(?:es)?))[^.;]{0,60}independent (?:testing )?(?:laboratory|agency|lab)\b/i,
      why: 'The producer knows its materials best, and a good field record is stronger evidence than a new trial batch.', now: 'Accept the producer’s own laboratory data or field test records.' },
    { id: 'air-all', who: 'engineer', src: ['nrmca'], title: 'Air in all concrete', find: /all (?:cast-in-place |structural |exterior and interior )?concrete[^.;]{0,50}(?:air[- ]entrain|entrained air)/i,
      why: 'Air is for concrete that freezes. It lowers strength, and a hard-troweled floor with added air can peel.', now: 'Require air only for classes F1 and above, at the level for the aggregate size.' }
  ];
  /* things a current section would normally say: reported only when a long enough text never mentions them */
  const MISSING = [
    { id: 'm-exposure', who: 'engineer', src: ['nrmca'], title: 'Exposure classes', has: /exposure (?:class|categor)/i, now: 'List the freezing, sulfate, water and corrosion class for each use of concrete.' },
    { id: 'm-carbon', who: 'owner', src: ['nrmca', 'aci323'], title: 'Carbon reporting', has: /environmental product declaration|\bEPDs?\b|global warming potential|\bGWP\b|embodied carbon/i, now: 'Ask for an environmental product declaration (EPD) with each mix, even if there’s no limit yet.' },
    { id: 'm-blended', who: 'engineer', src: ['nrmca'], title: 'Blended cement', has: /C\s*-?(?:595|1157)\b|blended (?:hydraulic )?cement/i, now: 'Allow ASTM C595 blended cement and ASTM C1157 performance cement.' },
    { id: 'm-new', who: 'engineer', src: ['nrmca'], title: 'A way in for newer materials', has: /C\s*-?(?:1157|1912|1945|1866|1709)\b/i, now: 'Say what a supplier has to show before a newer cement or SCM can be proposed.' },
    { id: 'm-curing', who: 'architect', src: ['nrmca'], title: 'Who looks after the test cylinders', has: /initial curing|C\s*-?31\b/i, now: 'Name who provides the cylinder box, power and temperature record for the first days on site.' },
    { id: 'm-meeting', who: 'architect', src: ['nrmca'], title: 'A meeting before the first pour', has: /pre-?(?:installation|construction|placement|pour) (?:meeting|conference)/i, now: 'Require one, with the producer, the testing lab and the crew’s foreman in the room.' }
  ];
  const MIN_WORDS = 250;
  /* sentences and lines, so that a quote is short and a match can't run from one clause into the next */
  const pieces = text => String(text).replace(/\r/g, '').split(/\n+/).flatMap(l => l.replace(/\s+/g, ' ').trim().split(/(?<=[a-z)%”"][.;])\s+(?=[A-Z0-9“"])/)).map(s => s.trim()).filter(Boolean);
  const check = text => {
    const lines = pieces(text), all = lines.join('\n'), words = (all.match(/\S+/g) || []).length;
    const found = RULES.flatMap(r => {
      if (r.unless && r.unless.test(all)) return [];
      const quotes = lines.filter(l => r.find.test(l));
      return quotes.length ? [{ rule: r, quotes }] : [];
    });
    return { words, found, missing: words >= MIN_WORDS ? MISSING.filter(m => !m.has.test(all)) : [], short: words < MIN_WORDS };
  };
  return { SOURCES, RULES, MISSING, MIN_WORDS, check, pieces };
});
