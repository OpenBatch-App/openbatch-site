/* The four questions under the project card on the home page: one answer shows at a time.
   Without this script every answer is listed, each under its own question. */
(()=>{
const box=document.getElementById('explore');if(!box)return;
const list=box.querySelector('[role=tablist]'),tabs=[...list.children],panels=tabs.map(t=>document.getElementById(t.getAttribute('aria-controls')));
const show=i=>{tabs.forEach((t,j)=>{t.setAttribute('aria-selected',j===i);t.tabIndex=j===i?0:-1;panels[j].hidden=j!==i})};
panels.forEach((p,i)=>{p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',tabs[i].id)});
list.hidden=false;box.classList.add('js');show(0);
list.addEventListener('click',e=>{const i=tabs.indexOf(e.target.closest('button'));if(i>=0)show(i)});
list.addEventListener('keydown',e=>{const at=tabs.indexOf(document.activeElement),n=tabs.length,to={ArrowRight:(at+1)%n,ArrowDown:(at+1)%n,ArrowLeft:(at+n-1)%n,ArrowUp:(at+n-1)%n,Home:0,End:n-1}[e.key];
 if(at<0||to===undefined)return;e.preventDefault();show(to);tabs[to].focus()});
})();
