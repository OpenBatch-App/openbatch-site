/* OpenVote pages: a question picked here starts the message on the form, kept in this tab only and never in the address.
   A vote button goes away once its closing time passes, even if the page hasn't been rebuilt since. */
(()=>{
document.querySelectorAll('a[data-ask]').forEach(a=>a.addEventListener('click',()=>{try{sessionStorage.setItem('obAsk',a.dataset.ask)}catch{}}));
/* the plain "Suggest a question" links start with an empty message */
document.querySelectorAll('a[href*="for=openvote"]:not([data-ask])').forEach(a=>a.addEventListener('click',()=>{try{sessionStorage.removeItem('obAsk')}catch{}}));
const check=()=>document.querySelectorAll('[data-closes]').forEach(e=>{if(Date.now()<new Date(e.dataset.closes))return;e.removeAttribute('data-closes');e.querySelector('[data-vote]')?.remove();
 const s=e.querySelector('.ov-st')||document.querySelector('[data-status]');if(s)s.innerHTML='<b>Closed, votes being checked</b>'});
check();setInterval(check,30000);
})();
