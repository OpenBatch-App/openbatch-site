/* The opening in opening/ no longer plays by itself: the front page opens on the Point Edwards photographs.
   It plays when someone presses the "Watch the 10-second opening" button (#obPlay), under the film on the home page. To remove the button, delete it from src/pages/home.html. */
(function(){
 var d=document.documentElement;
 function off(){d.classList.remove('ob-cover')}
 document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('#obPlay');if(!b)return;
  if(window.obOpening){window.obOpening();return}
  d.classList.add('ob-cover');
  var s=document.createElement('script');s.type='module';s.src='/opening/opening.js';s.onerror=off;document.head.append(s);
  setTimeout(off,5000); /* never leave the page covered if the opening can't load */
 });
})();
