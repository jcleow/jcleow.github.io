/* Drawing helpers shared by every OMSCS course, built on the K toolkit (load after notes-core.js, or a course's own notes.js).
 * A lesson script imports what it uses with: const {pr,scale,chip,B,seq}=NOTES_KIT;
 *   pr(i,s,t)     progress of step s while the animation shows step i, t being the transition (0 to 1): 1 if past, t if current, 0 if future
 *   scale(w,u0,u1,L,R)  maps u0..u1 to pixels L..w-R
 *   chip(c,text,x,y,col,o)  a rounded label with a panel background; o.align ('left'|'right'), o.size
 *   B(c,x,y,w,h,label,col,o)  a box with a tinted fill when o.hot
 *   seq(id,cfg)   a message-sequence chart: lanes [key,name,sub], and steps(k) returning frames with
 *                 m: [from,to,x1,x2,label,colour,dashed,labelAt] and n: [lane,x,label,colour,dy,align]
 * Any course can use these, so a change must keep every existing lab frame identical. */
const NOTES_KIT = (() => {
const {P,A,txt,box,line,send,dot,lerp,clamp,rr}=K;
const pr=(i,s,t)=>s<i?1:s===i?t:0;
const scale=(w,u0,u1,L,R=26)=>u=>L+(u-u0)/(u1-u0)*(w-L-R);
const chip=(c,s,x,y,col,o={})=>{const sz=o.size||11; c.font=`700 ${sz}px Inter,system-ui,sans-serif`; const wd=c.measureText(s).width+12, x0=o.align==='left'?x:o.align==='right'?x-wd:x-wd/2; rr(c,x0,y-10,wd,20,5); c.fillStyle=P.panel; c.fill(); c.strokeStyle=col; c.lineWidth=1.3; c.stroke(); txt(c,s,x0+wd/2,y,{size:sz,w:700,col});};
const B=(c,x,y,w,h,label,col,o={})=>box(c,x,y,w,h,Object.assign({label,fill:o.hot?A(col,.18):P.panel,stroke:col,lw:o.hot?2.4:1.4,size:o.size||12.5},o));
/* a message-sequence chart: one lane per actor, time runs right, each step adds messages (m) and notes (n); labels show on the current step only */
function seq(id,cfg){K.steps(id,{dur:1.1,
  build(k){return cfg.steps(k);},
  draw(c,w,h,F,Pv,t,i){const L=cfg.L||150, X=scale(w,0,100,L,30), n=cfg.lanes.length, top=40, gap=(h-top-44)/(n-1), Y={};
    cfg.lanes.forEach(([k,nm,sub],j)=>{const y=top+j*gap; Y[k]=y; line(c,L-12,y,w-18,y,P.edge,1.6); txt(c,nm,14,y-(sub?8:0),{align:'left',size:13,w:700}); if(sub)txt(c,sub,14,y+9,{align:'left',size:11,col:P.mute});});
    txt(c,'time →',w-18,h-14,{align:'right',size:11,col:P.mute});
    this.frames.forEach((S,j)=>{const p=pr(i,j,t); if(p<=0)return; const on=j===i;
      (S.m||[]).forEach(([a,b,x1,x2,l,col,dash,at0])=>{const C=P[col||'blue'],A1=[X(x1),Y[a]],B1=[X(x2),Y[b]]; send(c,[A1,B1],p,on?C:A(C,.45),null,{lw:on?2.4:1.6,dash:dash?[6,4]:null}); dot(c,A1[0],A1[1],3.5,on?C:A(C,.45));
        if(l&&on&&p>.35){const at=at0??.5; chip(c,l,lerp(A1[0],B1[0],at),lerp(A1[1],B1[1],at),C,{size:10.5});}});
      (S.n||[]).forEach(([a,x,l,col,dy,al])=>{const C=P[col||'ink']; c.save(); c.globalAlpha=(on?1:.6)*Math.min(1,p*1.6); chip(c,l,X(x),Y[a]+(dy??-21),C,{align:al}); c.restore();});});}});}
return {pr,scale,chip,B,seq};
})();
