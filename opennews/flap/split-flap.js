"use strict";var SplitFlapLib=(()=>{var A=Object.defineProperty;var j=Object.getOwnPropertyDescriptor;var I=Object.getOwnPropertyNames;var K=Object.prototype.hasOwnProperty;var U=(r,t)=>{for(var e in t)A(r,e,{get:t[e],enumerable:!0})},W=(r,t,e,s)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of I(t))!K.call(r,i)&&i!==e&&A(r,i,{get:()=>t[i],enumerable:!(s=j(t,i))||s.enumerable});return r};var X=r=>W(A({},"__esModule",{value:!0}),r);var it={};U(it,{SplitFlap:()=>b,SplitFlapBoard:()=>k,SplitFlapElement:()=>y,alphabets:()=>x,closeAudio:()=>D,createClicker:()=>z,deaccent:()=>m,defineSplitFlapElement:()=>_,ensureStyles:()=>v,flapColors:()=>P,playClick:()=>C,resolveAlphabet:()=>w,styles:()=>B});var x={letters:" ABCDEFGHIJKLMNOPQRSTUVWXYZ",digits:" 0123456789",alphanumeric:" ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",full:` ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:'"!?-+/()&@#%*\u20AC$`,hex:" 0123456789ABCDEF",mixedCase:" ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:'!?-"};function w(r){return r in x?x[r]:r}var $=new RegExp("[\\u0300-\\u036f]","g");function m(r){return r.normalize("NFD").replace($,"")}var P={red:{bg:"#a32b22",bgBottom:"#8f261e",color:"#fdeceb"},orange:{bg:"#b0530c",bgBottom:"#9b490b",color:"#fff6f0"},amber:{bg:"#d9a406",bgBottom:"#bf9005",color:"#241802"},green:{bg:"#1c7a45",bgBottom:"#196b3d",color:"#eefaf1"},blue:{bg:"#1d6a86",bgBottom:"#1a5d76",color:"#eef8fc"},slate:{bg:"#39404a",bgBottom:"#323841",color:"#eceff4"}};function F(r){if(!r)return null;if(typeof r=="string"){let t=r.trim();return t?{bg:t}:null}return r.bg||r.bgBottom||r.color?r:null}var R=["pointerdown","keydown","touchend"],g=null,S=!1,E=!1;function G(){if(typeof window>"u")return null;let r=window;return r.AudioContext??r.webkitAudioContext??null}function V(r){let t=Math.floor(r.sampleRate*.05),e=r.createBuffer(1,t,r.sampleRate),s=e.getChannelData(0);for(let i=0;i<t;i+=1)s[i]=(Math.random()*2-1)*(1-i/t)**2;return e}function q(){if(E||typeof document>"u")return;E=!0;let r=()=>{for(let t of R)document.removeEventListener(t,r,!0);E=!1;try{g?.ctx.resume()}catch{}};for(let t of R)document.addEventListener(t,r,!0)}function J(){if(g)return g;if(S)return null;let r=G();if(!r)return S=!0,null;try{let t=new r;return g={ctx:t,noise:V(t)},q(),g}catch{return S=!0,null}}function L(r){return Math.min(1,Math.max(0,r))}function C(r=.25){let t=J();if(!t)return;let{ctx:e,noise:s}=t;try{if(e.state==="suspended"&&e.resume(),e.state!=="running")return;let i=e.currentTime,o=e.createBufferSource();o.buffer=s,o.playbackRate.value=.85+Math.random()*.3;let n=e.createBiquadFilter();n.type="bandpass",n.frequency.value=1800+Math.random()*900,n.Q.value=1.1;let a=e.createGain();a.gain.setValueAtTime(L(r),i),a.gain.exponentialRampToValueAtTime(1e-4,i+.05),o.connect(n).connect(a).connect(e.destination),o.start(i),o.stop(i+.06)}catch{}}function D(){let r=g;if(g=null,S=!1,!!r)try{r.ctx.close()}catch{}}function z(r=.25){let t=L(r),e=!1;return{tick(){e||C(t)},setVolume(s){t=L(s)},close(){e=!0}}}var T=`/*!
 * @sn0wfr/split-flap \u2014 stylesheet
 * Every visual aspect is driven by custom properties, so a theme is just a
 * handful of variable overrides. Nothing here is \`!important\`.
 */

.sf {
  /* --- geometry ------------------------------------------------------- */
  --sf-size: 3rem;
  --sf-flap-width: 0.76em;
  --sf-flap-height: 1.18em;
  --sf-gap: 0.07em;
  --sf-radius: 0.07em;
  --sf-perspective: 6em;
  --sf-char-offset: 0em;

  /* --- colours -------------------------------------------------------- */
  --sf-color: #f2f2f4;
  --sf-bg: #191a1f;
  --sf-bg-top: var(--sf-bg);
  --sf-bg-bottom: #141519;
  --sf-divider: rgba(0, 0, 0, 0.6);
  --sf-divider-size: 0.02em;
  --sf-border: 0 0 0 0.01em rgba(255, 255, 255, 0.05) inset;
  --sf-shadow: 0 0.03em 0.09em rgba(0, 0, 0, 0.45);
  --sf-shade: #000;
  --sf-shade-max: 0.5;

  /* --- typography ----------------------------------------------------- */
  --sf-font:
    ui-monospace, "SF Mono", "Cascadia Mono", "Roboto Mono", Menlo, Consolas,
    monospace;
  --sf-weight: 600;
  --sf-tracking: 0;

  font-size: var(--sf-size);
  font-family: var(--sf-font);
  font-weight: var(--sf-weight);
  letter-spacing: var(--sf-tracking);
  line-height: 1;
  display: inline-block;
  color: var(--sf-color);
  /* Glyph halves must not be selectable or the copy buffer doubles them. */
  user-select: none;
  -webkit-user-select: none;
}

.sf__track {
  display: flex;
  gap: var(--sf-gap);
  align-items: stretch;
}

/* --------------------------------------------------------------------- */
/* Flap                                                                    */
/* --------------------------------------------------------------------- */

.sf__flap {
  position: relative;
  display: block;
  flex: 0 0 auto;
  width: var(--sf-flap-width);
  height: var(--sf-flap-height);
  /* Perspective lives on the parent of the rotating leaves. */
  perspective: var(--sf-perspective);
  border-radius: var(--sf-radius);
  box-shadow: var(--sf-shadow);
}

/* The hairline where the two halves meet. Drawn above the static panels but
   below the leaves so a falling leaf covers it. */
.sf__flap::after {
  content: "";
  position: absolute;
  inset: auto 0 calc(50% - (var(--sf-divider-size) / 2)) 0;
  height: var(--sf-divider-size);
  background: var(--sf-divider);
  z-index: 3;
  pointer-events: none;
}

.sf__panel,
.sf__leaf {
  position: absolute;
  left: 0;
  width: 100%;
  height: 50%;
  overflow: hidden;
  box-shadow: var(--sf-border);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.sf__panel--top,
.sf__leaf--front {
  top: 0;
  background: var(--sf-bg-top);
  border-radius: var(--sf-radius) var(--sf-radius) 0 0;
}

.sf__panel--bottom,
.sf__leaf--back {
  bottom: 0;
  background: var(--sf-bg-bottom);
  border-radius: 0 0 var(--sf-radius) var(--sf-radius);
}

.sf__leaf {
  z-index: 2;
  /* Hidden until a flip needs them; the JS toggles visibility per step. */
  visibility: hidden;
}

.sf__leaf--front {
  transform-origin: 50% 100%;
}

.sf__leaf--back {
  transform-origin: 50% 0%;
  transform: rotateX(90deg);
}

/* --------------------------------------------------------------------- */
/* Glyph                                                                   */
/* --------------------------------------------------------------------- */

/* A full-height line box clipped by its half-height parent: the top half
   shows the upper part of the glyph, the bottom half the lower part. */
.sf__char {
  position: absolute;
  left: 0;
  width: 100%;
  height: var(--sf-flap-height);
  line-height: var(--sf-flap-height);
  text-align: center;
  white-space: pre;
  transform: translateY(var(--sf-char-offset));
}

.sf__panel--top .sf__char,
.sf__leaf--front .sf__char {
  top: 0;
}

.sf__panel--bottom .sf__char,
.sf__leaf--back .sf__char {
  bottom: 0;
}

/* Shading overlay: a leaf darkens as it rotates away from the light. */
.sf__shade {
  position: absolute;
  inset: 0;
  background: var(--sf-shade);
  opacity: 0;
  pointer-events: none;
}

/* --------------------------------------------------------------------- */
/* States                                                                  */
/* --------------------------------------------------------------------- */

.sf.is-flipping {
  cursor: default;
}

.sf__flap.is-flipping .sf__leaf {
  visibility: visible;
}

/* Safety net: if JS animation is skipped for reduced motion the leaves must
   never sit frozen mid-rotation over the panels. */
@media (prefers-reduced-motion: reduce) {
  .sf--respect-motion .sf__leaf {
    display: none;
  }
}

/* --------------------------------------------------------------------- */
/* Board                                                                   */
/* --------------------------------------------------------------------- */

.sfb {
  --sfb-column-gap: 1rem;
  --sfb-row-gap: 0.45rem;
  --sfb-label-color: currentColor;

  display: block;
  overflow-x: auto;
}

.sfb__grid {
  display: grid;
  /* max-content: every column takes the width of its widest display, so a
     word module and a five-flap clock still line up with their headings. */
  grid-template-columns: repeat(var(--sfb-columns, 1), max-content);
  column-gap: var(--sfb-column-gap);
  row-gap: var(--sfb-row-gap);
  align-items: center;
  min-width: max-content;
}

.sfb__label {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--sfb-label-color);
  opacity: 0.55;
  padding-bottom: 0.35rem;
}

/* --------------------------------------------------------------------- */
/* Themes                                                                  */
/* --------------------------------------------------------------------- */

/* Solari-style board: the default, listed for completeness. */
.sf--airport {
  --sf-color: #f2f2f4;
  --sf-bg-top: #1b1c22;
  --sf-bg-bottom: #141519;
}

.sf--amber {
  --sf-color: #ffb44a;
  --sf-bg-top: #221a0e;
  --sf-bg-bottom: #1a1409;
  --sf-divider: rgba(0, 0, 0, 0.75);
  --sf-border: 0 0 0 0.01em rgba(255, 180, 74, 0.12) inset;
}

.sf--vintage {
  --sf-color: #24211c;
  --sf-bg-top: #f0e9d8;
  --sf-bg-bottom: #e2dac6;
  --sf-divider: rgba(90, 80, 60, 0.45);
  --sf-border: 0 0 0 0.01em rgba(0, 0, 0, 0.08) inset;
  --sf-shade: #6b5f45;
  --sf-shade-max: 0.35;
}

.sf--terminal {
  --sf-color: #6bf29a;
  --sf-bg-top: #0d1712;
  --sf-bg-bottom: #0a120e;
  --sf-divider: rgba(0, 0, 0, 0.8);
  --sf-border: 0 0 0 0.01em rgba(107, 242, 154, 0.14) inset;
}

.sf--paper {
  --sf-color: #1a1a1a;
  --sf-bg-top: #ffffff;
  --sf-bg-bottom: #f1f1ef;
  --sf-divider: rgba(0, 0, 0, 0.18);
  --sf-border: 0 0 0 0.01em rgba(0, 0, 0, 0.07) inset;
  --sf-shadow: 0 0.02em 0.06em rgba(0, 0, 0, 0.16);
  --sf-shade: #7a7a7a;
  --sf-shade-max: 0.3;
}
`;var B=T,N="data-split-flap",M=!1;function v(r=globalThis.document??null){if(!r||M&&r===globalThis.document)return;if(r.head.querySelector(`style[${N}]`)){M=!0;return}let t=r.createElement("style");t.setAttribute(N,""),t.textContent=T,r.head.prepend(t),M=!0}var Y={value:"",chars:"alphanumeric",align:"left",padChar:" ",duration:110,stagger:55,jitter:.18,minSteps:1,extraLoops:0,uppercase:!0,normalize:!0,injectStyles:!0,sound:!1,volume:.25,respectReducedMotion:!0,ariaLive:"off"},Z="(prefers-reduced-motion: reduce)";function tt(){return typeof matchMedia=="function"&&matchMedia(Z).matches}function f(r,t){let e=document.createElement(r);return e.className=t,e}var b=class{constructor(t,e={}){this.flaps=[];this.settleResolvers=[];this.pending=0;this.destroyed=!1;this.shade=null;this.palette=null;this.canAnimate=typeof Element<"u"&&typeof Element.prototype.animate=="function";let s=typeof t=="string"?document.querySelector(t):t;if(!s)throw new Error(`[split-flap] no element matched ${String(t)}`);this.root=s,this.opts={...Y,...e},this.alphabet=this.buildAlphabet(),this.buildPalette(),this.opts.injectStyles&&v(),this.root.classList.add("sf"),this.root.setAttribute("role","img"),this.opts.respectReducedMotion&&this.root.classList.add("sf--respect-motion"),this.applyTheme(void 0,this.opts.theme),this.opts.size&&this.root.style.setProperty("--sf-size",this.opts.size),this.opts.ariaLive!=="off"&&this.root.setAttribute("aria-live",this.opts.ariaLive),this.track=f("div","sf__track"),this.track.setAttribute("aria-hidden","true"),this.root.replaceChildren(this.track),this.target=this.pad(this.prepare(this.opts.value)),this.build(this.target.length),this.sizeToWords(),this.paint(this.target)}sizeToWords(){if(!this.wordMode)return;let t=this.alphabet.reduce((e,s)=>Math.max(e,s.length),0);this.root.style.setProperty("--sf-flap-width",`${t+1}ch`)}text(t=this.target){return t.join("")}get value(){return this.text().replace(/\s+$/,"")}set value(t){this.set(t)}get isAnimating(){return this.pending>0}get length(){return this.flaps.length}set(t,e={}){if(this.destroyed)return Promise.resolve();let s=this.text(),i=this.prepare(t),o=this.pad(i),n=this.text(o);if(o.length!==this.flaps.length)return this.cancelAll(),this.build(o.length),this.target=o,this.paint(o),this.resolveSettle(),this.emit("start",{from:s,to:n}),this.emit("settle",{value:n}),Promise.resolve();if(this.target=o,this.root.setAttribute("aria-label",n.trim()),e.immediate||this.opts.respectReducedMotion&&tt())return this.cancelAll(),this.paint(o),this.resolveSettle(),this.emit("start",{from:s,to:n}),this.emit("settle",{value:n}),Promise.resolve();this.emit("start",{from:s,to:n});let h=this.flaps.map((p,d)=>{let c=(this.indexOf(o[d])-p.index+this.alphabet.length)%this.alphabet.length;if(c>0||this.opts.extraLoops>0){for(;c<this.opts.minSteps;)c+=this.alphabet.length;c+=this.alphabet.length*this.opts.extraLoops}return c});if(h.every(p=>p===0))return this.emit("settle",{value:n}),Promise.resolve();let l=new Promise(p=>{this.settleResolvers.push(p)});return this.pending=0,this.root.classList.add("is-flipping"),this.flaps.forEach((p,d)=>{this.cancelFlap(p,d);let u=h[d];if(u===0)return;p.remaining=u,this.pending+=1;let c=d*this.opts.stagger;p.timer=setTimeout(()=>this.step(p,d),Math.max(0,c))}),this.pending===0&&(this.resolveSettle(),this.emit("settle",{value:n})),l}setOptions(t){if(this.destroyed)return;let e=this.opts.theme,s="chars"in t&&t.chars!==this.opts.chars||"words"in t&&this.text(t.words??[])!==this.text(this.opts.words??[])||"length"in t&&t.length!==this.opts.length||"align"in t&&t.align!==this.opts.align||"padChar"in t&&t.padChar!==this.opts.padChar||"uppercase"in t&&t.uppercase!==this.opts.uppercase;this.opts={...this.opts,...t},this.shade=null;let i="colors"in t||"uppercase"in t||"normalize"in t;if(i&&this.buildPalette(),"theme"in t&&this.applyTheme(e,t.theme),"size"in t&&(t.size?this.root.style.setProperty("--sf-size",t.size):this.root.style.removeProperty("--sf-size")),"ariaLive"in t&&(!t.ariaLive||t.ariaLive==="off"?this.root.removeAttribute("aria-live"):this.root.setAttribute("aria-live",t.ariaLive)),"respectReducedMotion"in t&&this.root.classList.toggle("sf--respect-motion",!!t.respectReducedMotion),s){this.cancelAll();let o=this.value;this.alphabet=this.buildAlphabet();let n=this.pad(this.prepare(o));this.build(n.length),this.sizeToWords(),this.target=n,this.paint(n),this.resolveSettle()}else i&&this.recolor()}stop(){this.cancelAll(),this.target=this.flaps.map(t=>this.alphabet[t.index]),this.root.setAttribute("aria-label",this.text().trim()),this.resolveSettle()}randomize(){let t=this.alphabet.filter(i=>i.trim()!==""),e=t.length?t:this.alphabet,s=Array.from({length:this.flaps.length},()=>e[Math.floor(Math.random()*e.length)]);return this.set(s.join(""))}destroy(){this.destroyed||(this.cancelAll(),this.resolveSettle(),this.flaps=[],this.root.replaceChildren(),this.root.classList.remove("sf","sf--respect-motion","is-flipping"),this.opts.theme&&this.root.classList.remove(`sf--${this.opts.theme}`),this.root.removeAttribute("role"),this.root.removeAttribute("aria-label"),this.root.removeAttribute("aria-live"),this.destroyed=!0)}buildAlphabet(){let t=this.opts.words?["",...this.opts.words]:[...w(this.opts.chars)],e=this.opts.uppercase?t.map(o=>o.toUpperCase()):t,s=new Set,i=[];for(let o of e)s.has(o)||(s.add(o),i.push(o));return i.length?i:[" "]}get wordMode(){return this.opts.words!==void 0}prepare(t){let e=t??"";if(this.opts.uppercase&&(e=e.toUpperCase()),this.wordMode)return[this.matchWord(e)];let s=[];for(let i of e){if(this.alphabet.includes(i)){s.push(i);continue}if(this.opts.normalize){let n=[...m(i)].find(a=>this.alphabet.includes(a));if(n){s.push(n);continue}}s.push(this.fallbackEntry())}return s}matchWord(t){if(this.alphabet.includes(t))return t;if(this.opts.normalize){let e=m(t),s=this.alphabet.find(i=>m(i)===e);if(s!==void 0)return s}return this.fallbackEntry()}fallbackEntry(){return this.wordMode?this.alphabet.includes("")?"":this.alphabet[0]:this.alphabet.includes(this.opts.padChar)?this.opts.padChar:this.alphabet[0]}pad(t,e=this.wordMode?1:this.opts.length??t.length){let s=this.fallbackEntry();if(t.length>=e)return t.slice(0,e);let i=e-t.length,o=Array.from({length:i},()=>s);switch(this.opts.align){case"right":return[...o,...t];case"center":{let n=Math.floor(i/2);return[...o.slice(0,n),...t,...o.slice(n)]}default:return[...t,...o]}}indexOf(t){let e=this.alphabet.indexOf(t??this.fallbackEntry());return e===-1?0:e}build(t){this.flaps=[];let e=document.createDocumentFragment();for(let s=0;s<t;s+=1){let i=f("span","sf__flap"),o=f("span","sf__panel sf__panel--top"),n=f("span","sf__char");o.append(n);let a=f("span","sf__panel sf__panel--bottom"),h=f("span","sf__char");a.append(h);let l=f("span","sf__leaf sf__leaf--front"),p=f("span","sf__char"),d=f("span","sf__shade");l.append(p,d);let u=f("span","sf__leaf sf__leaf--back"),c=f("span","sf__char"),O=f("span","sf__shade");u.append(c,O),i.append(o,a,l,u),e.append(i),this.flaps.push({root:i,topPanel:o,topChar:n,bottomPanel:a,bottomChar:h,frontLeaf:l,frontChar:p,frontShade:d,backLeaf:u,backChar:c,backShade:O,index:0,remaining:0,timer:0,anims:[]})}this.track.replaceChildren(e)}paint(t){this.flaps.forEach((e,s)=>{let i=this.indexOf(t[s]);e.index=i,e.remaining=0;let o=this.alphabet[i];e.topChar.textContent=o,e.bottomChar.textContent=o,this.opts.colors&&this.tintFlap(e,s,o),e.root.classList.remove("is-flipping")}),this.root.classList.remove("is-flipping"),this.root.setAttribute("aria-label",this.text(t).trim())}buildPalette(){let t=this.opts.colors;if(!t||typeof t=="function"){this.palette=null;return}let e={};for(let[s,i]of Object.entries(t)){let o=F(i);if(!o)continue;let n=this.opts.uppercase?s.toUpperCase():s;if(this.opts.normalize){let a=m(n);a!==n&&!(a in e)&&(e[a]=o)}e[n]=o}this.palette=e}colorsFor(t,e){let s=this.opts.colors;if(!s)return null;if(typeof s=="function")return F(s(t,e));let i=this.palette?.[t];return i||(this.opts.normalize?this.palette?.[m(t)]??null:null)}tint(t,e,s){let i=s==="top"?"--sf-bg-top":"--sf-bg-bottom",o=s==="top"?e?.bg:e?.bgBottom??e?.bg;o?t.style.setProperty(i,o):t.style.removeProperty(i),e?.color?t.style.color=e.color:t.style.removeProperty("color")}tintFlap(t,e,s){let i=this.colorsFor(s,e);this.tint(t.topPanel,i,"top"),this.tint(t.frontLeaf,i,"top"),this.tint(t.bottomPanel,i,"bottom"),this.tint(t.backLeaf,i,"bottom")}recolor(){this.flaps.forEach((t,e)=>this.tintFlap(t,e,this.alphabet[t.index]))}step(t,e){if(this.destroyed||t.remaining<=0)return;let s=this.alphabet[t.index],i=(t.index+1)%this.alphabet.length,o=this.alphabet[i];t.topChar.textContent=o,t.bottomChar.textContent=s,t.frontChar.textContent=s,t.backChar.textContent=o;let n=null;if(this.opts.colors){n=this.colorsFor(o,e);let l=this.colorsFor(s,e);this.tint(t.topPanel,n,"top"),this.tint(t.frontLeaf,l,"top"),this.tint(t.bottomPanel,l,"bottom"),this.tint(t.backLeaf,n,"bottom")}t.root.classList.add("is-flipping");let a=this.jittered(this.opts.duration);t.anims=this.rotate(t,a/2),t.index=i,t.remaining-=1;let h=t.remaining===0;this.opts.sound&&C(this.opts.volume),this.emit("flip",{index:e,char:o,final:h}),t.timer=setTimeout(()=>{t.bottomChar.textContent=o,this.opts.colors&&this.tint(t.bottomPanel,n,"bottom"),this.clearAnimations(t),t.root.classList.remove("is-flipping"),h?this.finish():this.step(t,e)},a)}rotate(t,e){if(!this.canAnimate)return[];let s=this.readShadeMax();return[t.frontLeaf.animate([{transform:"rotateX(0deg)"},{transform:"rotateX(-90deg)"}],{duration:e,easing:"ease-in",fill:"forwards"}),t.frontShade.animate([{opacity:0},{opacity:s}],{duration:e,easing:"ease-in",fill:"forwards"}),t.backLeaf.animate([{transform:"rotateX(90deg)"},{transform:"rotateX(0deg)"}],{duration:e,delay:e,easing:"ease-out",fill:"both"}),t.backShade.animate([{opacity:s},{opacity:0}],{duration:e,delay:e,easing:"ease-out",fill:"both"})]}jittered(t){let e=this.opts.jitter;if(!e)return t;let s=1+(Math.random()*2-1)*e;return Math.max(16,t*s)}readShadeMax(){if(this.shade!==null)return this.shade;if(typeof getComputedStyle!="function")return this.shade=.5;let t=getComputedStyle(this.root).getPropertyValue("--sf-shade-max"),e=Number.parseFloat(t);return this.shade=Number.isFinite(e)?e:.5}finish(){this.pending-=1,!(this.pending>0)&&(this.root.classList.remove("is-flipping"),this.resolveSettle(),this.emit("settle",{value:this.text()}))}clearAnimations(t){for(let e of t.anims)e.cancel();t.anims=[]}cancelFlap(t,e){t.timer&&clearTimeout(t.timer),t.timer=0,t.remaining=0,this.clearAnimations(t),t.root.classList.remove("is-flipping");let s=this.alphabet[t.index];t.topChar.textContent=s,t.bottomChar.textContent=s,this.opts.colors&&this.tintFlap(t,e,s)}cancelAll(){this.flaps.forEach((t,e)=>this.cancelFlap(t,e)),this.pending=0,this.root.classList.remove("is-flipping")}resolveSettle(){let t=this.settleResolvers;this.settleResolvers=[];for(let e of t)e()}applyTheme(t,e){t&&this.root.classList.remove(`sf--${t}`),e&&this.root.classList.add(`sf--${e}`)}emit(t,e){t==="start"?this.opts.onStart?.(e):t==="flip"?this.opts.onFlip?.(e):t==="settle"&&this.opts.onSettle?.(e),this.root.dispatchEvent(new CustomEvent(`splitflap:${t}`,{detail:e,bubbles:!0}))}};function et(r){let t=r.trim();if(!t)return{};if(t.startsWith("{"))try{let s=JSON.parse(t);return!s||typeof s!="object"?{}:s}catch{return{}}let e={};for(let s of t.split(";")){let i=s.indexOf(":");if(i===-1)continue;let o=s.slice(0,i).trim(),n=s.slice(i+1).trim();o&&n&&(e[o]=n)}return e}var y=class extends HTMLElement{constructor(){super(...arguments);this.display=null;this.booted=!1}connectedCallback(){if(this.booted)return;this.booted=!0;let e=this.readOptions(),s=this.takeInlineText();e.value===void 0&&s&&(e.value=s),this.display=new b(this,e),e.value===void 0&&(queueMicrotask(()=>this.adoptInlineText()),this.ownerDocument.readyState==="loading"&&this.ownerDocument.addEventListener("DOMContentLoaded",()=>this.adoptInlineText(),{once:!0}))}disconnectedCallback(){this.display?.destroy(),this.display=null,this.booted=!1}attributeChangedCallback(e,s,i){if(!(!this.display||s===i)){if(e==="value"){this.display.set(i??"");return}this.display.setOptions(this.readOptions())}}get value(){return this.display?.value??this.getAttribute("value")??""}set value(e){this.setAttribute("value",e)}set(e,s){return this.display?.set(e,s)??Promise.resolve()}takeInlineText(){let e="";for(let s of[...this.childNodes])s.nodeType===Node.TEXT_NODE&&(e+=s.textContent??"",s.remove());return e.trim()}adoptInlineText(){if(!this.display||this.hasAttribute("value"))return;let e=this.takeInlineText();e&&this.display.set(e,{immediate:!0})}readOptions(){let e={},s=l=>this.getAttribute(l)??void 0,i=l=>{let p=this.getAttribute(l);if(p===null||p.trim()==="")return;let d=Number(p);return Number.isFinite(d)?d:void 0},o=l=>{let p=this.getAttribute(l);if(p!==null)return p!=="false"&&p!=="0"},n=(l,p)=>{p!==void 0&&(e[l]=p)};n("value",s("value")),n("length",i("length")),n("chars",s("chars"));let a=s("words");a!==void 0&&(e.words=a.split(",").map(l=>l.trim()).filter(Boolean)),n("align",s("align")),n("padChar",s("pad-char")),n("duration",i("duration")),n("stagger",i("stagger")),n("jitter",i("jitter")),n("minSteps",i("min-steps")),n("extraLoops",i("extra-loops")),n("uppercase",o("uppercase")),n("normalize",o("normalize")),n("theme",s("theme"));let h=s("colors");return h!==void 0&&(e.colors=et(h)),n("size",s("size")),n("sound",o("sound")),n("volume",i("volume")),n("ariaLive",s("live")),e}};y.observedAttributes=["value","length","chars","words","align","pad-char","duration","stagger","jitter","min-steps","extra-loops","uppercase","normalize","theme","colors","size","sound","volume","live"];function _(r="split-flap"){typeof customElements>"u"||customElements.get(r)||customElements.define(r,y)}var st=90,H={simultaneous:()=>0,rows:({row:r})=>r,columns:({column:r})=>r,cells:({row:r,column:t,columns:e})=>r*e+t},k=class{constructor(t,e){this.cells=[];this.labelCells=[];this.rowCount=0;this.timers=[];this.destroyed=!1;let s=typeof t=="string"?document.querySelector(t):t;if(!s)throw new Error(`[split-flap] no element matched ${String(t)}`);if(!e.columns?.length)throw new Error("[split-flap] a board needs at least one column");this.root=s,this.opts=e,v(),this.root.classList.add("sfb"),this.root.style.setProperty("--sfb-columns",String(e.columns.length)),this.grid=document.createElement("div"),this.grid.className="sfb__grid",this.root.replaceChildren(this.grid),this.build(e.rows??0)}get length(){return this.rowCount}get isAnimating(){return this.timers.length>0||this.cells.some(t=>t.display.isAnimating)}get rows(){let t=Array.from({length:this.rowCount},()=>[]);for(let e of this.cells)t[e.row][e.column]=e.display.value;return t}cell(t,e){return this.cells.find(s=>s.row===t&&s.column===e)?.display??null}async set(t,e={}){if(this.destroyed)return;this.clearTimers(),!this.opts.rows&&t.length!==this.rowCount&&this.build(t.length);let s=this.ranker(),i=e.immediate?0:this.opts.cascade??st,o=this.cells.map(a=>{let h=t[a.row]?.[a.column]??"",l=i*s({row:a.row,column:a.column,rows:this.rowCount,columns:this.opts.columns.length});return l<=0?a.display.set(h,e):new Promise(p=>{let d=setTimeout(()=>{this.timers=this.timers.filter(u=>u!==d),a.display.set(h,e).then(p)},l);this.timers.push(d)})});if(await Promise.all(o),this.destroyed)return;let n={rows:this.rows};this.opts.onSettle?.(n),this.root.dispatchEvent(new CustomEvent("splitflap:board-settle",{detail:n,bubbles:!0}))}setOptions(t){if(this.destroyed)return;let e="labels"in t&&(t.labels?.length??0)===this.labelCells.length,s="columns"in t&&t.columns!==this.opts.columns||"labels"in t&&!e||"defaults"in t&&t.defaults!==this.opts.defaults,i=this.rows;this.opts={...this.opts,...t},e&&this.applyLabels(),s?(this.clearTimers(),this.root.style.setProperty("--sfb-columns",String(this.opts.columns.length)),this.build(this.opts.rows??this.rowCount),this.set(i,{immediate:!0})):"rows"in t&&t.rows!==void 0&&(this.build(t.rows),this.set(i,{immediate:!0}))}stop(){this.clearTimers();for(let t of this.cells)t.display.stop()}destroy(){if(!this.destroyed){this.clearTimers();for(let t of this.cells)t.display.destroy();this.cells=[],this.rowCount=0,this.root.replaceChildren(),this.root.classList.remove("sfb"),this.root.style.removeProperty("--sfb-columns"),this.destroyed=!0}}ranker(){let t=this.opts.order??"simultaneous";if(typeof t=="function")return t;if(t==="random"){let e=this.rowCount*this.opts.columns.length,s=Array.from({length:e},(i,o)=>o);for(let i=s.length-1;i>0;i-=1){let o=Math.floor(Math.random()*(i+1));[s[i],s[o]]=[s[o],s[i]]}return({row:i,column:o,columns:n})=>s[i*n+o]??0}return H[t]??H.simultaneous}build(t){for(let a of this.cells)a.display.destroy();this.cells=[],this.rowCount=Math.max(0,t);let e=document.createDocumentFragment(),{columns:s,labels:i,defaults:o}=this.opts;if(this.labelCells=[],i?.length)for(let a=0;a<s.length;a+=1){let h=document.createElement("div");h.className="sfb__label",e.append(h),this.labelCells.push(h)}let n=[];for(let a=0;a<this.rowCount;a+=1)for(let h=0;h<s.length;h+=1){let l=document.createElement("div");l.className="sfb__cell",e.append(l),n.push({host:l,row:a,column:h})}this.grid.replaceChildren(e),this.applyLabels();for(let{host:a,row:h,column:l}of n){let p={...o,...s[l],value:""};this.cells.push({display:new b(a,p),row:h,column:l})}}applyLabels(){let t=this.opts.labels??[];this.labelCells.forEach((e,s)=>{e.textContent=t[s]??""})}clearTimers(){for(let t of this.timers)clearTimeout(t);this.timers=[]}};_();return X(it);})();
