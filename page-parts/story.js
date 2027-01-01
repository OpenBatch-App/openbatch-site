/* "On the job" on /field/: the photographs of the pour stay in view and change as their captions scroll past.
   Scrollama 3.2.0 (vendor/, MIT, https://github.com/russellsamora/scrollama) says which caption is being read.
   Without this script, or on a short screen, each photograph sits with its own caption. */
(()=>{
const box=document.querySelector('[data-story]');if(!box||!window.scrollama||!('IntersectionObserver'in window))return;
const steps=[...box.querySelectorAll('li')],figs=steps.map(s=>s.querySelector('figure')),stage=box.querySelector('.st-stage'),tall=matchMedia('(min-height:560px)'),sc=scrollama();
const on=i=>{steps.forEach((s,k)=>s.classList.toggle('on',k===i));figs.forEach((f,k)=>f.classList.toggle('on',k===i))};
const lay=()=>{const live=tall.matches;box.classList.toggle('live',live);stage.hidden=!live;figs.forEach((f,i)=>{const to=live?stage:steps[i];if(f.parentElement!==to)to.prepend(f)});if(live){for(const f of figs)stage.append(f);stage.append(box.querySelector('.pausebtn'))}sc.resize()};
on(0);lay();sc.setup({step:steps,offset:innerWidth<821?.72:.55}).onStepEnter(e=>on(e.index));
tall.addEventListener('change',lay);addEventListener('resize',()=>sc.offset(innerWidth<821?.72:.55));
})();
