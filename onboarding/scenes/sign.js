/* Lesson 12, "Put your initials in it": a slab to write on. Strokes are kept as points from 0 to 1 on this device only, and the
   learning record draws them again with C.groove(). */
(()=>{
const C=window.__obCourse;if(!C)return;const {K,PAL,G,INK,f,times,rr,at,fir,back,turf,person,stand}=C;
C.reseed(67);const BOX=[190,250,520,220];
C.groove=(c,strokes,x,y,w,h,s=1)=>{c.lineCap=c.lineJoin='round';for(const [dx,dy,col,lw] of [[2.2,2.6,'rgb(255 255 255/.75)',9],[-1.6,-1.8,'rgb(60 70 65/.55)',9],[0,0,'#7C8681',8],[.4,.6,'#8B958F',4]])for(const q of strokes){if(!q.length)continue;c.strokeStyle=col;c.lineWidth=lw*s;c.beginPath();q.forEach((p,i)=>{const X=x+p[0]*w+dx*s,Y=y+p[1]*h+dy*s;i?c.lineTo(X,Y):c.moveTo(X,Y)});if(q.length===1)c.lineTo(x+q[0][0]*w+dx*s+.1,y+q[0][1]*h+dy*s);c.stroke()}};
C.scenes.sign={W:900,H:520,box:BOX,
 art:()=>`${back(900,176)}${fir(60,196,120,0)}${fir(110,192,84,1)}${fir(812,194,130,1)}${fir(860,196,90,0)}${person('g1',700,232,.82,'mason',-1)}${person('g2',766,236,.82,'newbie',-1)}
<path d="M120 500H790L742 218H168z" fill="#AEB6B0"/><path d="M120 500H790L742 218H168z" fill="url(#hs-shine)" opacity=".2"/>${times(420,()=>{const y=rr(226,494),k=(y-218)/282,a=172-48*k,b=738+48*k;return`<circle cx="${f(rr(a,b))}" cy="${f(y)}" r="${f(rr(.6,1.5))}" fill="${C.rnd()<.5?'#8F9893':'#C9CFC9'}" opacity=".7"/>`})}<g stroke="#C4CAC4" stroke-width="2" fill="none" opacity=".8">${times(5,i=>`<path d="M${182-i*9} ${250+i*54}Q460 ${232+i*54} ${728+i*9} ${250+i*54}"/>`)}</g>
<path d="M168 218H742" stroke="${PAL.wood[2]}" stroke-width="7"/><path d="M168 216L120 500L106 504L158 214z" fill="${G('wood')}"/><path d="M742 216L790 500L804 504L752 214z" fill="${G('wood')}"/><path d="M104 498H806V516H104z" fill="${G('wood')}"/><path d="M104 498H806" stroke="#F0CD9A" stroke-width="2.4"/>${turf(-10,100,500,1.2)}${turf(816,910,500,1.2)}`,
 draw(c,t,s){C.groove(c,s.strokes,...BOX)},
 tick(t,s){const n=Math.sin(t*1.5);stand('g1',{hf:[24,-112],hb:[-6,-72],head:6+2*n});stand('g2',{hf:[10,-74],hb:[-8,-72],head:8-2*n})}
};
})();
