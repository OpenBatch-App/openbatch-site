/* Lesson 12, "Put your initials in it": a slab to write on. Strokes are kept as points from 0 to 1 on this device only, and the
   learning record draws them again with C.groove(). */
(()=>{
const C=window.__obCourse;if(!C)return;const {f,times,rnd,rr,at,fine:F}=C,{P,Ln,R,U,fir,shrub,tuft}=F;
const BOX=[190,250,520,220];
C.groove=(c,strokes,x,y,w,h,s=1)=>{c.lineCap=c.lineJoin='round';for(const [dx,dy,col,lw] of [[2.2,2.6,'rgb(255 255 255/.75)',9],[-1.6,-1.8,'rgb(60 70 65/.55)',9],[0,0,'#7C8681',8],[.4,.6,'#8B958F',4]])for(const q of strokes){if(!q.length)continue;c.strokeStyle=col;c.lineWidth=lw*s;c.beginPath();q.forEach((p,i)=>{const X=x+p[0]*w+dx*s,Y=y+p[1]*h+dy*s;i?c.lineTo(X,Y):c.moveTo(X,Y)});if(q.length===1)c.lineTo(x+q[0][0]*w+dx*s+.1,y+q[0][1]*h+dy*s);c.stroke()}};
const stake=(x,y,k)=>at(x,y,k,P('M-5 -4H5V24L0 32L-5 24z','#A2743F')+P('M1 -4H5V24L1 31z','#735230'));
C.scenes.sign={W:900,H:520,box:BOX,
 defs:F.defs+F.lin('sgn',1,'#A9B1AA','#B7BEB6','#C2C8BF'),
 art:()=>{C.reseed(67);return`${at(0,-176,1,F.vista(900))}${[[34,196,118,0],[92,190,84,1],[132,188,58,0],[800,190,76,1],[846,198,126,0],[892,192,88,1]].map(a=>fir(...a)).join('')}${[[170,190,9],[560,188,8],[420,187,7],[640,190,10]].map(([x,y,r],i)=>shrub(x,y,r,[0,2,0][i%3])).join('')}
${P('M-20 196Q300 186 560 190T920 188V900H-20z',U('dirt'))}${Ln('M-20 199Q300 189 560 193T920 191','#EBDDB8',3,'opacity=".8"')}${times(170,()=>{const y=rr(204,518);return`<ellipse cx="${f(rr(0,900))}" cy="${f(y)}" rx="${f(rr(.8,1.800)*(y-90)/160)}" ry="${f(rr(.5,.9)*(y-90)/160)}" fill="${['#A08A62','#EFE3C2','#8E7A56'][Math.floor(rnd()*3)]}" opacity=".7"/>`})}
${F.worker('g1',694,216,.92,{skin:'c',hair:'#6C6A63',beard:1,hat:'white',shirt:'check',pants:'khaki',radio:1,grip:'grip'},-1)}${F.worker('g2',596,218,.92,{skin:'b',hair:'#1D1411',cut:'tie',hat:'lime',shirt:'teal',pants:'denim',vest:'orange',grip:'grip',tool:`${P('M-3 -3H13V3H-3z','#8F661C')}${Ln('M13 0H20','#59645F',2.400)}${P('M18 -5H42Q48 0 42 5H18z','#D8DCD4')}`})}
${P('M120 500H790L742 218H168z',U('sgn'))}${P('M168 218H742L748 252Q460 236 162 256z','#fff','opacity=".16"')}${times(420,()=>{const y=rr(226,494),k=(y-218)/282,a=172-48*k,b=738+48*k;return`<circle cx="${f(rr(a,b))}" cy="${f(y)}" r="${f(rr(.5,1.300))}" fill="${rnd()<.5?'#929B95':'#D3D8D0'}" opacity=".7"/>`})}<g fill="none" stroke-linecap="round">${times(5,i=>`<path d="M${184-i*9} ${246+i*54}Q460 ${228+i*54} ${726+i*9} ${246+i*54}" stroke="#D3D8D0" stroke-width="2" opacity=".75"/><path d="M${184-i*9} ${249+i*54}Q460 ${231+i*54} ${726+i*9} ${249+i*54}" stroke="#8F9A93" stroke-width="1" opacity=".45"/>`)}</g>
${P('M168 221H742L743 227H167z','#59645F','opacity=".3"')}${P('M168 214H742V221H168z','#8A6844')}${P('M168 211H742V215.500H168z','#D3A66E')}
${stake(139,330,.8)}${stake(113,460,1)}${stake(769,330,.8)}${stake(796,460,1)}
${P('M168 211L120 498L104 502L156 211z','#D3A66E')}${P('M156 211L104 502V512L153 220z','#8A6844')}${P('M170 216L122 498L128 498L175 216z','#59645F','opacity=".28"')}${P('M742 211L790 498L806 502L754 211z','#C2935C')}${P('M754 211L806 502V512L757 220z','#735230')}
${stake(210,506,1.1)}${stake(455,506,1.1)}${stake(700,506,1.1)}${P('M104 497H806V502H104z','#E3BC86')}${P('M104 501H806V517H104z',U('form'))}${Ln('M130 507Q300 504 470 508T790 507','#8A6844',1,'opacity=".5"')}${[150,330,580,760].map(x=>`<circle cx="${x}" cy="509" r="1.700" fill="#59645F"/>`).join('')}
${at(846,476,1,`${P('M-22 0Q0 -5 26 0T52 4Q10 9 -18 5z','#3A2E1C','opacity=".22"')}${P('M-21 -44H21L16 1Q0 6 -16 1z',U('steelh'))}<ellipse cy="-44" rx="21" ry="5.500" fill="#C9CFC8"/><ellipse cy="-43.500" rx="18" ry="4.200" fill="#5890AC"/>${Ln('M-21 -43Q-24 -20 0 -18T21 -43','#59645F',2)}${Ln('M4 -45L14 -78','#A2743F',4.600)}${Ln('M3 -45L13 -78','#D3A66E',1.600)}`)}
${at(50,470,1,`${P('M-30 6L-18 -8H36L26 6z','#D8DCD4')}${P('M-30 6H26V9H-30z','#7F8983')}${Ln('M-6 -4V-15H18V-4','#59645F',3)}${Ln('M-10 -17H22','#A2743F',7)}${Ln('M-10 -18.500H22','#D3A66E',2.200)}`)}${times(26,()=>tuft(rr(-10,96),rr(494,519),rr(1.200,2.200),['#8FA867','#7A9657','#A3B67A'][Math.floor(rnd()*3)]))}${times(24,()=>tuft(rr(814,910),rr(494,519),rr(1.200,2.200),['#8FA867','#7A9657','#A3B67A'][Math.floor(rnd()*3)]))}`},
 draw(c,t,s){C.groove(c,s.strokes,...BOX)},
 tick(t){const n=Math.sin(t*1.5);F.pose('g1',{hf:[26,-84+2*n],hb:[-6,-79],head:12+2*n,lean:3});F.pose('g2',{hf:[24,-92],hb:[-6,-79],head:14-2*n,lean:3,tool:[3,0,52]})}
};
})();
