/* Decides, before anything is drawn, whether this visit gets the opening in opening/. It plays once per visit, only when someone
   arrives at the front page from outside. The page itself is always in the HTML underneath. To switch the opening off, delete this include. */
(function(){
 var d=document.documentElement,n=(performance.getEntriesByType('navigation')[0]||{}).type;
 try{
  if(location.hash||n==='back_forward'||sessionStorage.obOpening||(document.referrer&&new URL(document.referrer).origin===location.origin)
   ||matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator.connection||{}).saveData||/bot|crawl|spider|lighthouse/i.test(navigator.userAgent))return;
  sessionStorage.obOpening=1;
 }catch(e){return}
 d.classList.add('ob-cover');
 var s=document.createElement('script');s.type='module';s.src='/opening/opening.js';s.onerror=off;document.head.append(s);
 function off(){d.classList.remove('ob-cover')}
 setTimeout(off,5000); /* never leave the page covered if the opening can't load */
})();
