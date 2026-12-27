/* OpenTerminology voting, sign-in and contributions. Runs only when the page names a service (src/_data/openTermsService.json); without one,
   window.OTcommunity is never made and the pages work as before. Everything goes through the ot_ functions in openterms-engine/supabase.
   The service decides who may do what. Text from people is always shown as text, never as HTML. */
(()=>{
const conf=document.getElementById('otService');if(!conf)return;
const URL0=conf.dataset.url.replace(/\/$/,''),KEY=conf.dataset.key,STORE='ot-session',DOWN='Feedback is temporarily unavailable.';
const TYPES=[['suggested_improvement','Suggest better wording'],['technical_correction','Correct a technical error'],['alternative_or_regional_usage','Add another or regional meaning'],['source_reference','Add a source'],['general_comment','Comment']];
const NEWTYPES=[['suggested_improvement','Propose a definition'],['alternative_or_regional_usage','Describe how my crew uses it'],['source_reference','Add a source'],['general_comment','Comment']];
const REASONS=[['','No reason given'],['inaccurate','Inaccurate'],['incomplete','Incomplete'],['ambiguous','Unclear'],['nonstandard','Not the usual term'],['not_applicable','Doesn’t apply to my work'],['other','Something else']];
const ROLES=[['not_disclosed','Rather not say'],['concrete_finisher','Concrete finisher'],['contractor','Contractor'],['concrete_producer','Concrete producer'],['cement_producer','Cement producer'],['engineer','Engineer'],['architect','Architect'],['specifier','Specifier'],['qc_lab_technician','QC or lab technician'],['inspector','Inspector'],['researcher_educator','Researcher or educator'],['equipment_operator','Equipment operator'],['other','Other']];
const STATES={pending:'Waiting for a moderator',held:'On hold',visible:'Published',under_review:'Being looked at',accepted:'Accepted',partially_accepted:'Partly accepted',declined:'Not adopted',duplicate:'Already covered',withdrawn:'Withdrawn'};
const nameOf=(list,k)=>(list.find(x=>x[0]===k)||[,''])[1];

/* el('p.sm','text',child,{attr:value,onclick:fn}) */
const el=(tag,...kids)=>{const [t,...c]=tag.split('.'),e=document.createElement(t);if(c.length)e.className=c.join(' ');for(const k of kids.flat()){if(k==null||k===false)continue;if(typeof k==='object'&&!(k instanceof Node))for(const [a,v] of Object.entries(k)){if(v==null||v===false)continue;if(a.startsWith('on'))e.addEventListener(a.slice(2),v);else if(a==='value')e.value=v;else e.setAttribute(a,v===true?'':v)}else e.append(k)}return e};
let count=0;
const field=(label,input,hint)=>{input.id=input.id||'otf'+(++count);const h=hint&&el('small',{id:input.id+'h'},hint);if(h)input.setAttribute('aria-describedby',h.id);return el('div.ot-f',el('label',{for:input.id},label),input,h)};
const select=(list,value)=>{const s=el('select',list.map(([v,n])=>el('option',{value:v},n)));if(value!=null)s.value=value;return s};
const link=u=>{let h;try{const x=new URL(u);if(!/^https?:$/.test(x.protocol))return document.createTextNode(u);h=x.hostname.replace(/^www\./,'')}catch(e){return document.createTextNode(u)}return el('a',{href:u,target:'_blank',rel:'nofollow ugc noopener noreferrer'},h)};
const day=d=>new Date(d).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'});

/* ---------- the session ---------- */
let ses=null,me=null;try{ses=JSON.parse(localStorage.getItem(STORE))}catch(e){}
const keep=s=>{ses=s&&{a:s.access_token,r:s.refresh_token,t:Date.now()+(s.expires_in||3600)*1000};if(!ses)me=null;try{ses?localStorage.setItem(STORE,JSON.stringify(ses)):localStorage.removeItem(STORE)}catch(e){}};
class Problem extends Error{constructor(m,status){super(m);this.status=status}}
async function send(path,body,token){
 let r,d=null;const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),15000);
 try{r=await fetch(URL0+path,{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY,...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body||{}),signal:stop.signal});const t=await r.text();d=t?JSON.parse(t):null}catch(e){throw new Problem(DOWN,0)}finally{clearTimeout(timer)}
 if(!r.ok)throw new Problem(r.status>=500?DOWN:(d&&(d.message||d.msg||d.error_description))||DOWN,r.status);return d}
let renewing=null;
async function token(){if(!ses)return null;if(ses.t-Date.now()>60000)return ses.a;
 renewing=renewing||send('/auth/v1/token?grant_type=refresh_token',{refresh_token:ses.r}).then(keep,e=>{if(e.status>=400&&e.status<500)keep(null);else throw e}).finally(()=>{renewing=null});
 await renewing;return ses&&ses.a}
async function rpc(name,args){const t=await token();try{return await send('/rest/v1/rpc/'+name,args,t)}catch(e){if(e.status===401&&t)keep(null);throw e}}
async function whoami(force){if(!ses)return null;if(!me||force)me=await rpc('ot_me');return me}
async function signOut(){const t=ses&&ses.a;keep(null);if(t)send('/auth/v1/logout?scope=local',{},t).catch(()=>{});changed()}
const listeners=new Set(),changed=()=>[...listeners].forEach(f=>f());

/* sign in with a code sent by email: no password, and nothing to click in an email on a different phone. then() runs once signed in. */
function signIn(box,why,then){
 const out=el('p.ot-out',{role:'status'}),mail=el('input',{type:'email',autocomplete:'email',inputmode:'email',maxlength:160,required:true}),code=el('input',{inputmode:'numeric',autocomplete:'one-time-code',maxlength:10,required:true});
 const say=(t,bad)=>{out.textContent=t;out.classList.toggle('err',!!bad)};
 const busy=async(f,go)=>{const b=f.querySelector('button');b.disabled=true;try{await go()}catch(e){say(e.status===429?'Please wait a minute before asking for another code.':e.message,true)}b.disabled=false};
 const second=el('form',{hidden:true,novalidate:true,onsubmit:e=>{e.preventDefault();busy(second,async()=>{if(!code.value.trim()){code.focus();return say('Type the code from the email.',true)}
  let s;try{s=await send('/auth/v1/verify',{type:'email',email:mail.value.trim(),token:code.value.replace(/\D/g,'')})}catch(x){throw x.status>=400&&x.status<500?new Problem('That code didn’t work. Check it, or ask for a new one.',x.status):x}
  keep(s);await whoami(true);changed();await then()})}},field('Code from the email',code),el('button.btn.dark',{type:'submit'},'Sign in'));
 const first=el('form',{novalidate:true,onsubmit:e=>{e.preventDefault();const bad=OBform.emailErr(mail.value.trim());if(bad){say(bad,true);mail.focus();return}busy(first,async()=>{await send('/auth/v1/otp',{email:mail.value.trim(),create_user:true});say('We sent a code to '+mail.value.trim()+'.');second.hidden=false;code.focus()})}},field('Your email',mail,'Never shown to anyone. Signing in makes a free account.'),el('button.btn.dark',{type:'submit'},'Email me a code'));
 box.replaceChildren(el('div.ot-sign',el('b',why),first,second,out));mail.focus({preventScroll:true})}

/* ---------- one term ---------- */
function mount(root,term){
 const mine=root._ot=Symbol();const live=()=>root._ot===mine&&root.isConnected;
 let data=null,list=[],more=false;
 const wait=el('p.sm.mut',{role:'status'},'Loading votes and comments…');root.className='ot-com';root.replaceChildren(wait);
 const load=async()=>{try{[data,list]=await Promise.all([rpc('ot_term',{p_term:term.id}),rpc('ot_feedback',{p_term:term.id})]);if(ses)await whoami()}catch(e){if(live())root.replaceChildren(el('p.sm.mut',{role:'status'},DOWN+' You can still read everything here.'));return}
  more=list.length===10;if(live())draw()};
 const need=(box,why,then)=>ses?then():signIn(box,why,then);

 function votes(){const v=data.version,t=data.votes,out=el('p.ot-out',{role:'status'}),gate=el('div'),mark=data.myVote;
  const press=(vote,reason)=>need(gate,'Sign in to vote. One vote per person.',async()=>{const b=[...row.children];b.forEach(x=>{x.disabled=true});out.textContent='Saving…';
   try{const r=await rpc('ot_vote',{p_version:v.id,p_vote:vote,p_reason:reason||null});data.votes=r.votes;data.myVote=r.myVote;if(live())draw(vote===null?'Your vote was taken back.':'Your vote was saved.')}
   catch(e){b.forEach(x=>{x.disabled=false});out.textContent=e.message;out.classList.add('err');if(e.status===409)load()}});
  const btn=(vote,label,path)=>{const on=mark&&mark.vote===vote,b=el('button.ot-vote',{type:'button','aria-pressed':String(!!on),onclick:()=>press(on?null:vote)});b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';b.append(label);return b};
  const row=el('div.ot-votes',btn(1,'Accurate','<path d="M7 10v11M7 10l4-8a3 3 0 0 1 3 3v4h5.5a2 2 0 0 1 2 2.3l-1.3 8a2 2 0 0 1-2 1.7H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z"/>'),btn(-1,'Needs work','<path d="M17 14V3M17 14l-4 8a3 3 0 0 1-3-3v-4H4.5a2 2 0 0 1-2-2.3l1.3-8a2 2 0 0 1 2-1.7H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1z"/>'));
  const tally=!t.total?'No community votes yet. Be the first to provide input.':t.percent!=null?`Community agreement: ${t.percent}% of ${t.total} votes say accurate.`:`${t.up} accurate, ${t.down} needs work. A percentage appears after ${t.min} votes.`;
  const why=mark&&mark.vote===-1&&(()=>{const s=select(REASONS,mark.reason||'');s.addEventListener('change',()=>press(-1,s.value));return field('What’s wrong with it? (optional)',s)})();
  return el('section',el('h2','Does this definition accurately reflect industry usage?'),row,el('p.ot-tally',tally),t.supported&&el('p.ot-tag','Community supported'),why,gate,out,el('p.sm.mut','Votes show how people in the trade see this wording. They are not a technical review.'))}

 function comment(c,own){const box=el('div');return el('li',el('p.ot-by',el('b',own?'You':c.name),c.role&&c.role!=='not_disclosed'&&el('span',nameOf(ROLES,c.role)+' (self-reported)'),el('span',day(c.at)),el('span.ot-tag',STATES[c.state])),
  el('p.sm.mut',nameOf(TYPES,c.type)+(c.version?', about version '+c.version:'')),el('p',c.body),c.proposed&&el('blockquote',c.proposed),c.context&&el('p.sm','Where: '+c.context),c.urls.length>0&&el('p.sm','Source: ',c.urls.flatMap((u,i)=>[i?', ':'',link(u)])),c.reply&&el('p.ot-reply',el('b','OpenTerminology: '),c.reply),
  own&&['pending','held'].includes(c.state)?el('button.sbtn',{type:'button',onclick:async e=>{e.target.disabled=true;try{await rpc('ot_withdraw',{p_contribution:c.id});load()}catch(x){box.textContent=x.message}}},'Withdraw'):!own&&el('button.ot-link',{type:'button',onclick:()=>report('contribution',c.id,box)},'Report'),box)}

 function report(type,id,box){need(box,'Sign in to report a problem.',()=>{const why=el('textarea',{rows:2,maxlength:1000}),out=el('p.ot-out',{role:'status'});
  box.replaceChildren(el('form',{novalidate:true,onsubmit:async e=>{e.preventDefault();if(why.value.trim().length<3){out.textContent='Please say what’s wrong.';why.focus();return}try{await rpc('ot_report',{p_type:type,p_id:id,p_reason:why.value.trim()});box.replaceChildren(el('p.ot-out',{role:'status'},'Thank you. A moderator will look at it.'))}catch(x){out.textContent=x.message}}},field('What’s wrong?',why),el('button.btn.dark',{type:'submit'},'Send report'),out));why.focus()})}

 function form(){const kinds=data.version?TYPES:NEWTYPES,type=select(kinds),body=el('textarea',{rows:4,maxlength:1800}),prop=el('textarea',{rows:3,maxlength:1500}),ctx=el('input',{maxlength:300}),url=el('input',{type:'url',maxlength:500,placeholder:'https://'}),gate=el('div'),out=el('p.ot-out',{role:'status'}),btn=el('button.btn.dark',{type:'submit'},'Send for review');
  const p=field(data.version?'Your wording (optional)':'Your definition',prop),c=field('Trade, region or language',ctx),u=field('Link to a source',url),b=field('Tell us more',body);let k=crypto.randomUUID();
  const fit=()=>{const t=type.value;p.hidden=!['suggested_improvement','technical_correction','alternative_or_regional_usage'].includes(t);c.hidden=t!=='alternative_or_regional_usage';u.hidden=t==='general_comment'};type.addEventListener('change',fit);fit();
  const f=el('form',{novalidate:true,onsubmit:e=>{e.preventDefault();out.classList.remove('err');const bad=(t,i)=>{out.textContent=t;out.classList.add('err');i.focus()};
   if(body.value.trim().length<3)return bad('Please add a sentence or two.',body);if(!u.hidden&&url.value.trim()&&!/^https?:\/\/\S+\.\S+$/.test(url.value.trim()))return bad('Check the link. It should start with https://.',url);if(type.value==='source_reference'&&!url.value.trim())return bad('Please add the link to your source.',url);
   need(gate,'Sign in to send this. Your text is kept.',async()=>{gate.replaceChildren();btn.disabled=true;out.textContent='Sending…';
    try{await rpc('ot_contribute',{p_key:k,p_term:term.id,p_version:data.version?data.version.id:null,p_type:type.value,p_body:body.value.trim(),p_proposed:p.hidden?null:prop.value.trim()||null,p_context:c.hidden?null:ctx.value.trim()||null,p_urls:u.hidden||!url.value.trim()?[]:[url.value.trim()]});
     k=crypto.randomUUID();await load();const m=root.querySelector('.ot-mine');if(m){m.tabIndex=-1;m.focus()}}
    catch(x){btn.disabled=false;out.textContent=x.message+' Your text is still here.';out.classList.add('err')}})}},
   field('What would you like to do?',type),p,b,c,u,el('p.sm.mut','A moderator reads it before anyone else can see it. By sending it you confirm it’s your own wording and let OpenBatch publish it in OpenTerminology. Please don’t paste text from paid standards.'),btn,gate,out);
  return el('details.ot-give',el('summary','Contribute your expertise'),f)}

 function person(){if(!ses||!me)return null;const n=el('input',{maxlength:80,value:me.name||'',autocomplete:'nickname'}),r=select(ROLES,me.role),out=el('p.ot-out',{role:'status'}),sure=el('div');
  return el('details.ot-me',el('summary','Signed in'+(me.name?' as '+me.name:'')),el('form',{novalidate:true,onsubmit:async e=>{e.preventDefault();try{me=await rpc('ot_save_profile',{p_name:n.value.trim(),p_role:r.value});out.textContent='Saved.'}catch(x){out.textContent=x.message}}},field('Name to show',n,'Any name you like. Leave it empty to stay anonymous.'),field('Your work',r,'Shown beside your comments as self-reported.'),el('button.btn.dark',{type:'submit'},'Save'),out),
   el('p',me.access.length>0&&el('a',{href:'/terms/review/'},'Open the review desk'),el('button.ot-link',{type:'button',onclick:signOut},'Sign out'),el('button.ot-link',{type:'button',onclick:()=>{sure.replaceChildren(el('p','This deletes your profile, votes and unpublished contributions. Published ones stay without your name.'),el('button.sbtn',{type:'button',onclick:async()=>{try{await rpc('ot_leave');signOut()}catch(x){sure.textContent=x.message}}},'Yes, delete my data'))}},'Delete my data')),sure)}

 function draw(note){const v=data.version,box=el('div'),said=term.def!=null?v&&v.definition!==term.def:v&&term.version!==v.id;
  root.replaceChildren(...[data.revisionNeeded&&el('p.ot-note',el('b','Under revision. '),data.revisionReason||''),said&&el('p.ot-note',el('b','Newer wording (version '+v.number+'): '),v.definition),v&&votes(),form(),
   data.mine.length>0&&el('section.ot-mine',el('h2','Your contributions'),el('ul.ot-cs',data.mine.map(c=>comment(c,true)))),
   el('section',el('h2',data.feedbackCount?`Comments (${data.feedbackCount})`:'Comments'),list.length?el('ul.ot-cs',list.map(c=>comment(c))):el('p.mut','No published comments yet.'),more&&el('button.sbtn',{type:'button',onclick:async e=>{e.target.disabled=true;try{const n=await rpc('ot_feedback',{p_term:term.id,p_offset:list.length});list.push(...n);more=n.length===10;draw()}catch(x){e.target.textContent=x.message}}},'Show more')),
   v&&el('p',el('button.ot-link',{type:'button',onclick:()=>report('version',v.id,box)},'Report a problem with this definition')),box,person(),!ses&&el('p.sm.mut','Reading is open to everyone. Voting and commenting need a free account.')].filter(Boolean));
  if(note){const o=root.querySelector('.ot-out');if(o)o.textContent=note;const b=root.querySelector('.ot-vote[aria-pressed=true]')||root.querySelector('.ot-vote');if(b)b.focus({preventScroll:true})}}
 const again=()=>{if(live())load();else listeners.delete(again)};listeners.add(again);load()}

/* ---------- a new term, for people who are signed in or want to be ---------- */
function mountSuggest(root){
 const name=el('input',{maxlength:110}),ctx=el('textarea',{rows:3,maxlength:1800}),def=el('textarea',{rows:3,maxlength:1500}),url=el('input',{type:'url',maxlength:500,placeholder:'https://'}),gate=el('div'),out=el('p.ot-out',{role:'status'}),btn=el('button.btn.dark',{type:'submit'},'Send for review');let k=crypto.randomUUID();
 const f=el('form',{novalidate:true,onsubmit:e=>{e.preventDefault();out.classList.remove('err');const bad=(t,i)=>{out.textContent=t;out.classList.add('err');i.focus()};if(name.value.trim().length<2)return bad('Please add the term.',name);if(ctx.value.trim().length<3)return bad('Please say where you heard it.',ctx);
  const go=async()=>{gate.replaceChildren();btn.disabled=true;out.textContent='Sending…';try{const r=await rpc('ot_suggest_term',{p_key:k,p_label:name.value.trim(),p_context:ctx.value.trim(),p_definition:def.value.trim()||null,p_urls:url.value.trim()?[url.value.trim()]:[]});k=crypto.randomUUID();f.reset();out.textContent=r.duplicates.length?'Sent. A term with this name is already on the list, so an editor will compare the two.':'Sent. An editor will check it before it joins the list.'}catch(x){out.textContent=x.message+' Your text is still here.';out.classList.add('err')}btn.disabled=false};
  ses?go():signIn(gate,'Sign in to send this. Your text is kept.',go)}},field('Term',name),field('Where did you hear it?',ctx),field('What it means (optional)',def),field('Link to a source (optional)',url),btn,gate,out);
 root.className='ot-com';root.replaceChildren(el('details.ot-give',el('summary','Suggest a new term with an account'),f))}

window.OTcommunity={mount,mountSuggest,rpc,whoami,signIn,signOut,signedIn:()=>!!ses,onChange:f=>listeners.add(f),el,field,select,link,day,TYPES,ROLES,STATES,nameOf};
const own=document.querySelector('#otCom[data-term]');if(own)mount(own,{id:own.dataset.term,term:own.dataset.name,version:own.dataset.version});
})();
