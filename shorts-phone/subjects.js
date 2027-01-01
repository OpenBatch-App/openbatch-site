/* The subjects above the Shorts on /videos/: choosing one shows its videos. The subjects are in src/_data/shortSubjects.js.
   A link to one video (/videos/#video-...) opens its subject. Without this script every Short is listed. */
(()=>{
const bar=document.querySelector('.sf'),box=document.querySelector('[data-shorts]');if(!bar||!box)return;
const cards=[...box.querySelectorAll('.vd')].map(li=>({li,id:li.id.slice(6),tag:li.querySelector('.vd-tag').firstChild.data.trim()})),keys=[...bar.querySelectorAll('button')],say=bar.querySelector('[role=status]');
const fits=(b,c)=>'all'in b.dataset||(b.dataset.first?b.dataset.first.split(' ').includes(c.id):b.dataset.tags.split('|').includes(c.tag));
const pick=b=>{keys.forEach(k=>k.setAttribute('aria-pressed',k===b));let n=0;for(const c of cards){const on=fits(b,c);c.li.hidden=!on;n+=on}say.textContent=`Showing ${n} of ${cards.length} Shorts`};
const find=go=>{const c=cards.find(c=>'#video-'+c.id===location.hash);if(!c)return;if(c.li.hidden)pick(keys.find(b=>b.dataset.tags&&fits(b,c))||keys.at(-1));if(go)c.li.scrollIntoView()};
bar.hidden=false;bar.addEventListener('click',e=>{const b=e.target.closest('button');if(b)pick(b)});pick(keys[0]);find();addEventListener('load',()=>find(true),{once:true});addEventListener('hashchange',()=>find(true));
})();
