/* The DC lab kit. Loaded after ../shared/notes-core.js, which defines K. */
/* Lab kit shared by the DC lesson pages L01 to L09: subscripts, lane and tick helpers, and the TL (timeline) and NL (box-and-arrow) engines.
   Each lesson script imports what it uses with const {SUB,SUP,E_,SG,pr,scale,proc,tick,go,tag,poly,area,fv,live,TL,NLd,NL}=DC_KIT; */
const DC_KIT = (() => {
const SUB='₀₁₂₃', SUP='⁰¹²³⁴⁵⁶';
const E_=(p,k)=>'e'+SUB[p]+SUP[k], SG=(a,b)=>'Σ'+SUP[a]+SUP[b];
const {P,A,txt,box,line,send,num,dot,lerp,clamp}=K;
const pr=(i,s,t)=>s<i?1:s===i?t:0;
const scale=(w,u0,u1,L=62,R=26)=>u=>L+(u-u0)/(u1-u0)*(w-L-R);
const proc=(c,w,y,name)=>{line(c,46,y,w-12,y,P.edge,1.6); txt(c,name,12,y,{align:'left',size:16,w:700});};
const tick=(c,x,y,lab,up,col,b,dx=0)=>{line(c,x,y-6,x,y+6,col||P.ink,b?2.4:1.6); txt(c,lab,x+dx,y+(up?-20:21),{size:16,w:b?700:500,col:col||P.ink});};
const go=(c,a,b,p,col,lw=1.8,dash)=>{if(p>0.01)send(c,[a,b],p,col,null,{lw,dash});};
const tag=(c,s,x,y,col,size=12)=>{const m=/^(\d)\s{2}(.*)/.exec(s), wd=K.mw(c,m?m[2]:s,size,700)+(m?32:10); K.rr(c,x-wd/2,y-10,wd,20,5); c.fillStyle=P.panel; c.fill(); txt(c,s,x,y,{size,w:700,col});};
const poly=(c,pts,p,col,lw=2.6)=>{const L=[pts[0]]; for(let i=1;i<pts.length;i++){const q=clamp(p*(pts.length-1)-(i-1),0,1); if(q<=0)break; L.push([lerp(pts[i-1][0],pts[i][0],q),lerp(pts[i-1][1],pts[i][1],q)]);} c.beginPath(); L.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])); c.strokeStyle=col; c.lineWidth=lw; c.stroke();};
const area=(c,x0,pts,col)=>{c.beginPath(); c.moveTo(x0,pts[0][1]); pts.forEach(q=>c.lineTo(q[0],q[1])); c.lineTo(x0,pts[pts.length-1][1]); c.closePath(); c.fillStyle=col; c.fill();};

const fv=(v,i)=>typeof v==='function'?v(i):v;
const live=(o,i)=>i>=(o.s||0)&&(o.e==null||i<o.e);
/* timeline engine: horizontal lanes, items appear at step s and may leave at step e */
function TL(id,cfg){K.steps(id,{dur:1.1,build(k){this.C=cfg(k.k);return this.C.steps.map(c=>({cap:c}));},
 draw(c,w,h,F,Pv,t,i){if(this.C.nodes)return NLd.call(this,c,w,h,F,Pv,t,i);const C=this.C,Lf=C.left||62,X=scale(w,0,100,Lf,C.right||30),Y=j=>C.y0+j*C.dy;
  C.lanes.forEach((n,j)=>{line(c,Lf-16,Y(j),w-12,Y(j),P.edge,1.6); String(n).split('\n').forEach((q,m,a)=>txt(c,q,10,Y(j)+(m-(a.length-1)/2)*15,{align:'left',size:m?11.5:15,w:m?500:700,col:m?P.mute:P.ink}));});
  if(C.axis)txt(c,C.axis,w-14,h-10,{align:'right',size:11,col:P.mute});
  C.items.forEach(o=>{if(!live(o,i))return; const s=o.s||0,on=i===s||(o.hot||[]).includes(i),p=i===s&&s>0?t:1,base=P[fv(o.col,i)||'blue'],col=on||o.keep?base:A(base,.6),y=o.p!=null?Y(o.p):0;
   if(o.k==='msg'){const a=[X(o.u),Y(o.f)],q=[X(o.v),Y(o.t)],z=o.lost?.62:1,b=[lerp(a[0],q[0],z),lerp(a[1],q[1],z)]; go(c,a,b,p,col,on?2.6:1.7,o.dash?[6,4]:null);
     if(o.lost&&p>.9){line(c,b[0]-6,b[1]-6,b[0]+6,b[1]+6,P.red,2.6);line(c,b[0]+6,b[1]-6,b[0]-6,b[1]+6,P.red,2.6);}
     if(o.l&&p>.55)tag(c,o.l,lerp(a[0],q[0],o.at??.5)+(o.dx||0),lerp(a[1],q[1],o.at??.5)+(o.dy||0),on||o.keep?base:P.mute,12);}
   else if(o.k==='ev'){c.save();c.globalAlpha=p; dot(c,X(o.u),y,on?6:4.5,col); if(o.l)txt(c,fv(o.l,i),X(o.u)+(o.dx||0),y+(o.up?-19:20)+(o.dy||0),{size:o.size||14.5,w:on?700:600,col:on||o.keep?base:P.ink,align:o.al||'center'}); c.restore();}
   else if(o.k==='bar'){const v=lerp(o.u,fv(o.v,i),p),H=o.h||12; c.fillStyle=A(base,o.a||.35); c.fillRect(X(o.u),y-H/2,X(v)-X(o.u),H); if(o.l&&p>.7)txt(c,fv(o.l,i),(X(o.u)+X(fv(o.v,i)))/2+(o.dx||0),y+(o.dy??-16),{size:11.5,w:700,col:base});}
   else if(o.k==='ck'){c.save();c.globalAlpha=p; c.fillStyle=base; c.fillRect(X(o.u)-4,y-12,8,24); if(o.l)txt(c,o.l,X(o.u)+(o.dx||0),y+(o.up?-22:24),{size:13.5,w:700,col:base,align:o.al||'center'}); c.restore();}
   else if(o.k==='x'){const x=X(o.u); c.save();c.globalAlpha=p; line(c,x-9,y-9,x+9,y+9,P.red,3);line(c,x+9,y-9,x-9,y+9,P.red,3); if(o.l)txt(c,o.l,x+(o.dx||0),y+(o.dy??24),{size:12,w:700,col:P.red,align:o.al||'center'}); c.restore();}
   else if(o.k==='v'){c.save();c.globalAlpha=p; line(c,X(o.u),o.y1??20,X(o.u),o.y2??h-24,base,o.lw||2,o.dash?[5,4]:null); if(o.l)txt(c,fv(o.l,i),X(o.u)+(o.dx||0),(o.ly??12),{size:12,w:700,col:base,align:o.al||'center'}); c.restore();}
   else if(o.k==='cut'){poly(c,o.pts.map(q=>[X(q[0]),Y(q[1])+(q[2]||0)]),p,base,2.8); if(o.l&&p>.8){const q=o.pts[o.pts.length-1]; txt(c,o.l,X(q[0])+(o.dx||0),Y(q[1])+(q[2]||0)+12,{size:12,w:700,col:base,align:o.al||'center'});}}
   else if(o.k==='roll'){const a=fv(o.pos,i),b=fv(o.pos,Math.max(0,i-1)),x=lerp(b,a,i===0?1:t); if(a<o.end){c.fillStyle=A(P.red,.22); c.fillRect(X(x),y-15,X(o.end)-X(x),30); line(c,X(x),y-18,X(x),y+18,P.red,2.4);}}
   else if(o.k==='txt'){c.save();c.globalAlpha=p; txt(c,fv(o.l,i),X(o.u),(o.p!=null?y:0)+(o.dy||0),{size:o.size||12,w:o.w||700,col:base,align:o.al||'center'}); c.restore();}
  });}});}
/* box-and-arrow engine: x is a fraction of the width, y is in pixels */
function NLd(c,w,h,F,Pv,t,i){const C=this.C,N={}; C.nodes.forEach(n=>{N[n.id]={x:fv(n.x,i)*w,y:fv(n.y,i),w:n.w||84,h:n.h||38};});
  const rim=(a,b,g)=>{const dx=b.x-a.x,dy=b.y-a.y,s=Math.min(dx?(a.w/2+g)/Math.abs(dx):9,dy?(a.h/2+g)/Math.abs(dy):9);return [a.x+dx*s,a.y+dy*s];};
  (C.edges||[]).forEach(o=>{if(!live(o,i))return; const a=N[o.a],b=N[o.b],s=o.s||0,on=i===s||(o.hot||[]).includes(i),p=i===s&&s>0?t:1,d=Math.hypot(b.x-a.x,b.y-a.y)||1,ox=-(b.y-a.y)/d*(o.off||0),oy=(b.x-a.x)/d*(o.off||0); const q=rim(a,b,3),r=rim(b,a,4),A1=[q[0]+ox,q[1]+oy],B1=[r[0]+ox,r[1]+oy],base=P[fv(o.col,i)||'blue'];
   go(c,A1,B1,p,on||o.keep?base:A(base,.6),on?2.8:1.8,o.dash?[6,4]:null); if(o.l&&fv(o.l,i)&&p>.5)tag(c,fv(o.l,i),lerp(A1[0],B1[0],o.at??.5)+(o.dx||0),lerp(A1[1],B1[1],o.at??.5)+(o.dy||0),on||o.keep?base:P.mute,12.5);});
  C.nodes.forEach(n=>{if(!live(n,i))return; const q=N[n.id],s=n.s||0,p=i===s&&s>0?t:1,col=fv(n.col,i),dead=fv(n.dead,i); c.save(); c.globalAlpha=p*(dead?.45:1); const base=P[col||'edge'];
   K.rr(c,q.x-q.w/2,q.y-q.h/2,q.w,q.h,n.r??8); c.fillStyle=P.panel; c.fill(); if(col){c.fillStyle=A(base,.17); c.fill();} c.strokeStyle=dead?P.red:base; c.lineWidth=col?2:1.4; c.setLineDash(dead||fv(n.dash,i)?[5,4]:[]); c.stroke(); c.setLineDash([]);
   const S=[fv(n.l,i),fv(n.sub,i),fv(n.sub2,i)].filter(z=>z!=null&&z!==''); S.forEach((z,m)=>txt(c,z,q.x,q.y+(m-(S.length-1)/2)*18,{size:m?(n.ss||12.5):(n.size||15.5),w:m?500:700,col:m?P.mute:P.ink}));
   if(dead){line(c,q.x-14,q.y-14,q.x+14,q.y+14,P.red,3);line(c,q.x+14,q.y-14,q.x-14,q.y+14,P.red,3);} c.restore();});
  (C.texts||[]).forEach(o=>{if(!live(o,i))return; const s=o.s||0; c.save(); c.globalAlpha=i===s&&s>0?t:1; txt(c,fv(o.l,i),o.x*w,o.y,{size:o.size||12.5,w:o.w||700,col:P[fv(o.col,i)||'mute'],align:o.al||'center'}); c.restore();});}
function NL(id,cfg){K.steps(id,{dur:1,build(k){this.C=cfg(k.k);return this.C.steps.map(c=>({cap:c}));},draw:NLd});}
return {SUB,SUP,E_,SG,pr,scale,proc,tick,go,tag,poly,area,fv,live,TL,NLd,NL};
})();
