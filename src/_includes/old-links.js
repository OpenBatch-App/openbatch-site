/* Until December 2026 every page was one file with addresses like /#/field/carbon. Those links are in emails, posts and slides,
   so they are sent to the page's own address before anything is drawn. */
(function(){
 /* sections that left the home page in December 2026 for a page of their own */
 var moved={start:'/start/','field-record':'/in-development/#field-record','smart-glasses':'/in-development/#smart-glasses','merch-home':'/merch/','platform-entry':'/platform/'},
  was=location.pathname==='/'&&moved[location.hash.replace(/^#\/?/,'')];
 if(was){location.replace(was);return}
 /* the form had a place at the bottom of the About page until then */
 if(location.pathname==='/partners/'&&location.hash==='#join'){location.replace('/get-involved/'+location.search+'#join');return}
 if(location.hash.slice(0,2)!=='#/')return;
 var s=location.hash.slice(2).split('?'),q=s[1]?'?'+s[1]:'',a=s[0].split('/').filter(Boolean),to='/',h='';
 if(!a.length);
 else if(!/^(field|research|constructability|products|partners|speaking|field-record-guide|merch)$/.test(a[0]))h=a[0];
 else if(a[0]==='research'&&/^(library|programs|questions|binders|opportunities|insights|notes|publications)$/.test(a[1])){to='/research/'+a[1]+'/'+(a[2]?a[2]+'/':'');h=a[3]}
 else if(a[0]==='partners'&&a[1]==='join'){to='/get-involved/';if(a[2])q='?for='+a[2]+(a[3]?'&ref='+a[3]:'');h='join'}
 else{to='/'+a[0]+'/';h=a[1]}
 location.replace(to+q+(h?'#'+h:''));
})();
