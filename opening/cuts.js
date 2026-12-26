// The words and timing of each version of the opening. Change text here; search.js draws it.
// Times are seconds. The search phrases are examples, not live traffic or search volumes.
// place: [longitude, latitude] on the globe. at / phone: where the box sits, as fractions of the screen (no phone = not shown there).
const BASE={first:'low carbon concrete',seattle:[-122.3,47.6],tagline:'Open science. Batch concrete anywhere.'};
const quiet=(t,list)=>list.map(([text,lon,lat,at,phone],i)=>({text,place:[lon,lat],at,phone,quiet:true,in:t+i*.13,type:0}));

// 8 seconds, the short website cut
export const WEBSITE={...BASE,fade:.3,type:[.2,1.15],press:1.3,pull:[1.4,2.35],firstAt:[.27,.20],firstPhone:[.5,.17],firstOut:3.4,
  spin:[[0,-104],[1.4,-101],[2.4,-52],[4.2,-44]],flat:null,
  searches:[
    {text:'on-site concrete batching',place:[-98,39],at:[.27,.50],phone:[.5,.335],in:1.75,type:.5,out:3.55},
    {text:'béton bas carbone',place:[2.35,48.9],at:[.73,.36],phone:[.5,.69],in:2.0,type:0,out:3.45},
    ...quiet(2.15,[['CO₂-armer Beton',13.4,52.5,[.80,.18],null],['concreto de baixo carbono',-46.6,-23.5,[.60,.86],[.40,.84]],['hormigón bajo en carbono',-3.7,40.4,[.83,.60],[.62,.775]],['fiber-reinforced concrete',-79.4,43.7,[.20,.80],null]]).map(q=>({...q,out:3.4}))],
  toCentre:true,rush:3.45,gather:.85,cast:4.85,go:7,end:8};

// 14 seconds, for presentations and social posts
export const FILM={...BASE,fade:1,type:[.5,1.5],press:1.62,pull:[1.75,2.65],firstAt:[.24,.19],firstPhone:null,firstOut:3.6,
  spin:[[0,-108],[1.75,-102],[2.6,-50],[3.65,-46],[4.25,112],[5,118],[5.8,0]],flat:[5.05,5.85],
  searches:[
    {text:'on-site concrete batching',place:[-98,39],at:[.26,.47],in:2.3,type:.35,out:3.75},
    {text:'béton bas carbone',place:[2.35,48.9],at:[.74,.33],in:2.55,type:0,out:3.8},
    {text:'concrete supply for remote locations',place:[133,-24],at:[.29,.66],in:3.9,type:.35,out:5.15},
    {text:'低碳混凝土',place:[116.4,39.9],at:[.73,.34],in:4.1,type:0,out:5.1},
    ...quiet(2.65,[['CO₂-armer Beton',13.4,52.5,[.86,.17]],['concreto de baixo carbono',-46.6,-23.5,[.70,.85]],['hormigón bajo en carbono',-3.7,40.4,[.88,.52]]]).map(q=>({...q,out:3.7})),
    ...quiet(4.2,[['低炭素コンクリート',139.7,35.7,[.87,.55]],['저탄소 콘크리트',127,37.6,[.84,.18]],['concrete finishability',151.2,-33.9,[.68,.87]],['slag cement concrete',77.2,28.6,[.17,.30]]]).map(q=>({...q,out:5.05}))],
  toCentre:false,links:[5.4,6.8],line:{text:'The world is searching for better concrete.',in:5.05,full:5.5,out:7.55},
  rush:7.3,gather:.95,cast:8.95,go:11,end:12.3,address:{text:'openbatch.app',in:12.45,full:13.0},total:14};

// the same film with the question for a project delivery audience
export const FILM_PLANT={...FILM,line:{...FILM.line,text:'What if the concrete plant came to us?',box:true}};

// 10 seconds, played live on the front page: the short cut with the plant question held before the logo
export const WEBSITE_PLANT={...WEBSITE,line:{text:'What if the concrete plant came to us?',in:3.55,full:4,out:5.7,box:true},rush:5.4,cast:6.8,go:8.9,end:9.9};
