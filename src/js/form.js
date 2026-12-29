/* Sends what people write to us. Every page has it inside /assets/site.js; OpenMap, which has its own layout, loads it alone as /assets/form.js. */
{
/* ---------- inquiry forms: sent through the service in src/_data/inquiry.json; with no key there, each form builds an email draft instead ---------- */
/* contact addresses are kept in pieces so the full address is never in the page source */
const OBaddr=window.OBaddr=k=>{const u={g:[98,117,105,108,100],t:[116,101,99,104,110,105,99,97,108]}[k];return String.fromCharCode(...u,64)+['openbatch','app'].join('.')};
window.OBform=(()=>{
 const emailErr=v=>{if(!v)return 'Please add your email address.';const m=/^[^@\s]+@([^@\s]+)$/.exec(v);if(!m)return 'Enter a complete email address, like name@example.com.';
  if(!/^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i.test(m[1].replace(/\.$/,'')))return 'Check the part after the @. It should look like example.com.';return ''};
 function fieldErr(inp,msg){let e=inp.parentElement.querySelector('.ferr');if(!e){e=document.createElement('span');e.className='ferr';e.id=inp.id+'-err';inp.insertAdjacentElement('afterend',e)}
  e.textContent=msg||'';inp.setAttribute('aria-invalid',msg?'true':'false');if(msg)inp.setAttribute('aria-describedby',e.id);else inp.removeAttribute('aria-describedby')}
 function say(out,msg,err){out.innerHTML='';const d=document.createElement('div');d.className='out-msg'+(err?' err':'');d.textContent=msg;out.appendChild(d);return d}
 function check(rules,out){let first=null;rules.forEach(([id,fn])=>{const inp=document.getElementById(id);const m=fn(inp.value.trim());fieldErr(inp,m);if(m&&!first)first=inp});
  if(first){say(out,'Please fix the highlighted field'+(rules.filter(([id])=>document.getElementById(id).getAttribute('aria-invalid')==='true').length>1?'s':'')+'. Your entries are kept.',true);first.focus();return false}return true}
 const text=(to,subject,lines)=>['To: '+to,'Subject: '+subject,'',...lines].join('\n');
 async function copy(t){let ok=false;try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(t);ok=true}}catch(e){}
  if(!ok){try{const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.top='0';ta.style.opacity='0';document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch(e){ok=false}}
  return ok}
 function manual(out,t){const ta=document.createElement('textarea');ta.className='copybox';ta.readOnly=true;ta.value=t;ta.setAttribute('aria-label','Inquiry text to copy');out.appendChild(ta);ta.focus();ta.select()}
 async function copyDraft(to,subject,lines,out,what='inquiry'){const t=text(to,subject,lines);if(await copy(t))say(out,what[0].toUpperCase()+what.slice(1)+' copied. Paste it into a new email to '+to+'.');else{say(out,'Copying isn’t available here. Select the text below and copy it, then paste it into an email to '+to+'.',true);manual(out,t)}}
 function open(to,subject,lines,out,cp='Copy inquiry'){const url='mailto:'+to+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\r\n'));
  say(out,'Your email app should open with a draft to '+to+'. Review it and press Send there. If nothing opened, or you use webmail, choose '+cp+' and paste it into an email to '+to+'.');
  if(url.length>1800){const d=out.firstChild;d.textContent+=' Your message is long, so some email apps may shorten the draft. '+cp+' keeps the full text.'}
  OBform.last=url;location.href=url}
 /* sends the inquiry without leaving the page. Entries are cleared only after the service confirms; otherwise they stay and email is offered. */
 async function submit(form,to,subject,lines,out){const key=form.dataset.key,what=form.dataset.what||'inquiry';if(!key){open(to,subject,lines,out,form.dataset.copy);return}
  if(form.getAttribute('aria-busy')==='true')return;
  const cut=lines.indexOf('Message:'),data={access_key:key,subject,from_name:'OpenBatch website',botcheck:form.elements.botcheck.checked};
  lines.slice(0,cut).forEach(l=>{const i=l.indexOf(': ');if(i<0)return;const k=l.slice(0,i),v=l.slice(i+2);if(v!=='—')data[k==='Name'||k==='Email'?k.toLowerCase():k]=v});
  data.message=lines.slice(cut+1).join('\n');
  const btn=form.querySelector('[type=submit]'),label=btn.textContent;form.setAttribute('aria-busy','true');btn.disabled=true;btn.textContent='Sending…';say(out,'Sending your '+what+'…');
  const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),20000);let ok=false,busy=false;
  try{const r=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data),signal:stop.signal});busy=r.status===429;ok=r.ok&&(await r.json()).success===true}catch(e){}
  clearTimeout(timer);form.removeAttribute('aria-busy');btn.disabled=false;btn.textContent=label;
  if(ok){form.reset();const d=say(out,form.dataset.sent||'Thank you. Your inquiry was sent, and we’ll reply to '+data.email+'.');d.tabIndex=-1;d.focus();return}
  const d=say(out,(busy?'The form is busy right now, so your '+what+' was not sent.':'We couldn’t confirm that your '+what+' was sent.')+' Your entries are kept. Try again, or send it from your own email.',true);
  const b=document.createElement('button');b.type='button';b.className='sbtn';b.textContent='Open email draft';b.addEventListener('click',()=>open(to,subject,lines,out,form.dataset.copy));d.append(document.createElement('br'),b)}
 /* email buttons: each address is put together only when a visitor clicks */
 const toast=document.getElementById('mailToast');let tt;
 const note=(m,keep)=>{toast.textContent=m;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('on'),keep?9000:3200)};
 document.addEventListener('click',async e=>{const m=e.target.closest('[data-mail]'),c=e.target.closest('[data-copymail]');if(!m&&!c)return;
  const a=OBaddr(m?m.dataset.mail:c.dataset.copymail);
  if(m){const u='mailto:'+a+(m.dataset.subj?'?subject='+encodeURIComponent(m.dataset.subj):'');OBform.lastMail=u;note('Opening your email app. If nothing opens, '+(m.dataset.subj?'use Copy address on the Get Involved page.':'choose Copy address.'));location.href=u;return}
  if(await copy(a))note('Email address copied');else note('Copying isn’t available here. The address is '+a,true)});
 /* for a page's own script: sends or copies to the general inbox without handling the address */
 const general=(how,form,subject,lines,out)=>how==='copy'?copyDraft(OBaddr('g'),subject,lines,out,form.dataset.what):submit(form,OBaddr('g'),subject,lines,out);
 return {emailErr,check,open,submit,copyDraft,general}})();
}
