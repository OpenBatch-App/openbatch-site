/* The practice on /onboarding/words/. Each question is a moment on the job with a word left out and three words to choose from. A wrong pick says what
   that word does mean, and the question comes back a little later. A round also brings back a word or two from other sets, missed ones first.
   What a visitor knows stays in this browser with the rest of the course (course.js); nothing is sent. Without this script the words and pictures are all there. */
(()=>{
const O=window.__ooCourse,data=document.getElementById('owData');if(!O||!data)return;
const {S,save,day}=O,W=JSON.parse(data.textContent),by=Object.fromEntries(W.map(w=>[w.id,w])),$$=q=>[...document.querySelectorAll(q)];
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* S.words[id] is the day a word was first picked right straight away, or 0 after a miss */
const got=w=>!!S.words[w.id],el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const low=w=>/^(SCM|psi)$/.test(w.w)?w.w:w.w.toLowerCase(),list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const paint=()=>{for(const e of $$('[data-got]')){const s=W.filter(w=>w.set===e.dataset.got),n=s.filter(got).length;e.textContent=n?`You know ${n} of ${s.length}`:`${s.length} words`}for(const w of W)document.getElementById(w.id)?.classList.toggle('got',got(w))};
for(const box of $$('.ow-try')){
 const set=box.dataset.set,all=set==='all',out=box.querySelector('.ow-box');box.hidden=false;
 const button=(t,on,c='btn lime')=>{const b=el('button',c,t);b.type='button';b.onclick=on;return b};
 const idle=()=>out.replaceChildren(el('p','',all?'Ten questions from all six groups. The ones you don’t know yet come first.':'What would you call it? Pick the word that fits. Nobody sees your answers.'),button(all?'Start':'Start practicing',start));
 function start(){
  const order=a=>mix(a).sort((a,b)=>got(a)-got(b)),mine=W.filter(w=>w.set===set),back=order(W.filter(w=>w.set!==set&&w.id in S.words)).slice(0,2);
  const queue=all?mix(order(W).slice(0,10)):[...mix(mine),...back],missed=new Set();
  const next=()=>{const w=queue.shift();if(!w)return end();
   const [a,b]=w.ask.split('___'),q=el('p','ow-q'),gap=el('span','ow-gap');gap.append(el('span','sr','blank'));q.append(a,gap,b);q.tabIndex=-1;
   const say=el('div','ow-fb');say.setAttribute('role','status');const opts=el('div','ow-os');let wrong=false;
   for(const o of mix([w,...w.not.map(i=>by[i])])){const k=button(o.w,()=>{
     if(o!==w){k.disabled=true;k.classList.add('no');if(!wrong){wrong=true;missed.add(w.id);S.words[w.id]=0;save();paint();queue.splice(Math.min(2,queue.length),0,w)}say.replaceChildren(el('b','',`Not ${low(o)}`),el('p','',o.d));return}
     gap.textContent=low(w);gap.classList.add('in');for(const x of opts.children){x.disabled=true;x.classList.toggle('ok',x===k)}
     if(!missed.has(w.id)){S.words[w.id]=S.words[w.id]||day();save();paint()}
     const go=button(queue.length?'Next':'Finish',next);say.replaceChildren(el('b','',`Yes, ${low(w)}`),el('p','',w.d));opts.after(say);say.after(go);go.focus({preventScroll:true})},'ow-o');opts.append(k)}
   out.replaceChildren(el('p','ow-n',queue.length?`${queue.length+1} to go`:'Last one'),q,opts,say);q.focus({preventScroll:true})};
  const end=()=>{const m=[...missed].map(i=>low(by[i])),p=el('p','ow-q',m.length?'Done. Look at these once more:':'Done. You knew every one.');p.tabIndex=-1;
   const near=box.closest('.ow-set'),pick=$$('.pk a'),n=pick.findIndex(a=>a.dataset.show===set),to=all?null:pick[n+1],row=el('div','ow-end');
   if(to){const a=el('a','btn lime',`Next: ${to.querySelector('span').textContent}`);a.href=to.getAttribute('href');row.append(a)}row.append(button('Go again',start,near?'btn line':'btn lime'));
   out.replaceChildren(p,...(m.length?[el('p','',list(m).replace(/^./,c=>c.toUpperCase())+'.')]:[]),row);p.focus({preventScroll:true})};
  next()}
 idle()}
const pr=document.getElementById('owPrint');pr.hidden=false;pr.onclick=()=>{for(const i of $$('.ow-w img'))i.loading='eager';Promise.all($$('.ow-w img').map(i=>i.decode().catch(()=>{}))).then(()=>print())};
paint();
})();
