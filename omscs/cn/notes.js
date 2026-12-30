/* The CN lab kit. Loaded after ../shared/notes-core.js, which defines K. */
/* Lab kit shared by the CN lesson pages. Each lesson script imports what it uses with
   const {TN,tone,tw,chip,drawn,NET,SEQ,PLOT}=CN_KIT; */
const CN_KIT = (() => {
/* ---- shared lab kit: NET (boxes, links, numbered messages, tables), SEQ (time runs down), PLOT (curves) ---- */
const {P,A,box,txt,line,arrow,send,num,path,dot,lerp,clamp,mixp}=K;
const TN={b:'blue',t:'teal',g:'gold',r:'red',v:'violet',n:'mute',k:'ink'}, tone=t=>P[TN[t]||'mute'];
const tw=(c,s,z,w=600)=>{c.font=`${w} ${z}px Inter,system-ui,sans-serif`; return c.measureText(s).width;};
/* a text chip with an optional step number in front */
function chip(c,s,x,y,col,n,z=11){const L=String(s||'').split('\n').filter(Boolean), W=(L.length?Math.max(...L.map(l=>tw(c,l,z))):0), nw=n?20:0, tot=W+nw+(L.length?6:0), h=Math.max(18,L.length*14+4);
  if(L.length){c.fillStyle=A(P.panel,.93); c.fillRect(x-tot/2,y-h/2,tot,h);}
  if(n)num(c,x-tot/2+10,y,n,col); L.forEach((l,i)=>txt(c,l,x-tot/2+nw+(n?3:3)+W/2,y+(i-(L.length-1)/2)*14,{size:z,w:600,col}));}
const drawn=(c,pts,cur,t,col,o={})=>{if(cur)send(c,pts,t,col,null,{lw:o.lw||2.3,dash:o.dash}); else{path(c,pts,A(col,.85),o.lw||2,o.dash);}};
function NET(id,S){
  const geo=(w,h,n,st)=>{const q=S.nodes[n], o=Object.assign({},q[3]||{},st||{}), W=o.w||(o.txt?22:96), H=o.h||38; return {x:clamp(q[0]*w,W/2+3,w-W/2-3),y:q[1]*h,w:W,h:H,o,l:o.l!=null?o.l:q[2]};};
  const exit=(b,px,py,ux,uy,g=2)=>{ /* leave box b from (px,py) in direction u */
    if(b.o.c){const dx=px-b.x,dy=py-b.y,r=b.w/2+g,B=dx*ux+dy*uy,C=dx*dx+dy*dy-r*r,k=-B+Math.sqrt(Math.max(0,B*B-C)); return [px+ux*k,py+uy*k];}
    const tx=ux?((ux>0?b.x+b.w/2:b.x-b.w/2)-px)/ux:1e9, ty=uy?((uy>0?b.y+b.h/2:b.y-b.h/2)-py)/uy:1e9, k=Math.max(0,Math.min(tx,ty))+g; return [px+ux*k,py+uy*k];};
  K.steps(id,{dur:S.dur,
    build(){let N={},Lk={},T={},ms=[],nn=0; Object.keys(S.nodes).forEach(k=>N[k]={}); Object.keys(S.tb||{}).forEach(k=>T[k]=S.tb[k].rows||[]);
      return S.steps.map((s,i)=>{if(s.clr){ms=[];nn=0;} N=Object.assign({},N); for(const k in s.set||{})N[k]=Object.assign({},N[k],s.set[k]); Lk=Object.assign({},Lk); for(const k in s.lk||{})Lk[k]=s.lk[k]; T=Object.assign({},T,s.tb||{});
        ms=ms.concat((s.m||[]).map(m=>{const o=m[2]||{}; let n=0; if(o.n!==0){n=o.same?nn:++nn;} return {p:m[0],l:m[1],o,n,i};}));
        const cnt={}; ms=ms.map(m=>{const k=m.p.join('>'); cnt[k]=(cnt[k]||0)+1; return Object.assign({},m,{rep:cnt[k]-1});});
        return {cap:s.c,N,Lk,T,ms,h:s.h||[],th:s.th||{},x:s.x,st:s.st};});},
    stat:S.steps.some(s=>s.st)?F=>F.st||'':undefined,
    draw(c,w,h,F,Pv,t,i){
      const st=n=>F.N[n], G=n=>geo(w,h,n,st(n));
      (S.zones||[]).forEach(z=>{const [x,y,zw,zh,l,tn]=z; box(c,x*w,y*h,zw*w,zh*h,{fill:A(tone(tn||'n'),.06),stroke:A(tone(tn||'n'),.7),lw:1.2,dash:[5,4],r:10}); if(l)txt(c,l,z[6]==='l'?x*w+8:(x+zw/2)*w,z[7]==='b'?(y+zh)*h-11:y*h+12,{size:11,w:600,col:tone(tn||'n'),align:z[6]==='l'?'left':'center'});});
      (S.links||[]).forEach(([a,b,o])=>{o=Object.assign({},o,F.Lk[a+'-'+b]); if(o.hide)return; const p=G(a),q=G(b); if(p.o.hide||q.o.hide)return; const col=o.t?tone(o.t):P.mute; let m=[(p.x+q.x)/2,(p.y+q.y)/2];
        if(o.bend){const cx=m[0]+o.bend[0]*w,cy=m[1]+o.bend[1]*h; c.beginPath(); c.moveTo(p.x,p.y); c.quadraticCurveTo(cx,cy,q.x,q.y); c.strokeStyle=col; c.lineWidth=o.w||1.6; c.setLineDash(o.d?[5,4]:[]); c.stroke(); c.setLineDash([]); m=[(m[0]+cx)/2,(m[1]+cy)/2];}
        else if(o.a){const d=Math.hypot(q.x-p.x,q.y-p.y),u=[(q.x-p.x)/d,(q.y-p.y)/d],s=exit(p,p.x,p.y,...u),e=exit(q,q.x,q.y,-u[0],-u[1],3); arrow(c,s[0],s[1],e[0],e[1],col,o.w||1.6,o.d?[5,4]:null);}
        else line(c,p.x,p.y,q.x,q.y,col,o.w||1.6,o.d?[5,4]:null);
        if(o.x){c.save(); c.translate(...m); line(c,-6,-6,6,6,P.red,2.6); line(c,-6,6,6,-6,P.red,2.6); c.restore();}
        else if(o.l!=null){const at=o.at??.5; if(!o.bend)m=[lerp(p.x,q.x,at),lerp(p.y,q.y,at)]; chip(c,o.l,m[0]+(o.lx||0),m[1]+(o.ly||0),o.t?col:P.ink,0,o.z||12);}});
      for(const n in S.nodes){const g=G(n),o=g.o; if(o.hide)continue; const hot=F.h.includes(n), col=tone(o.t||'n'), z=o.z||12.5;
        if(o.txt){const Z=String(g.l).split('\n'),W=Math.max(...Z.map(q=>tw(c,q,z,o.b?700:500)))+8; if(!o.bare){c.fillStyle=P.panel;c.fillRect(g.x-W/2,g.y-10,W,Z.length*15+4);} String(g.l).split('\n').forEach((s,k)=>txt(c,s,g.x,g.y+k*15,{size:z,w:o.b?700:500,col:o.t?col:P.ink}));continue;}
        const f=o.off?P.card:A(col,hot?.42:o.t&&o.t!=='n'?.15:.06);
        if(o.c){dot(c,g.x,g.y,g.w/2,P.panel); dot(c,g.x,g.y,g.w/2,f,col); if(hot){c.beginPath();c.arc(g.x,g.y,g.w/2,0,7);c.strokeStyle=col;c.lineWidth=3;c.stroke();} txt(c,g.l,g.x,g.y+(o.s?-6:0),{size:z,w:700}); if(o.s)txt(c,o.s,g.x,g.y+8,{size:10,col:P.mute});}
        else{K.rr(c,g.x-g.w/2,g.y-g.h/2,g.w,g.h,o.r??7);c.fillStyle=P.panel;c.fill(); box(c,g.x-g.w/2,g.y-g.h/2,g.w,g.h,{fill:f,stroke:o.off?P.line:col,lw:hot?2.8:1.5,dash:o.d||o.off?[4,4]:[],r:o.r??7});
          const L=String(g.l).split('\n'), U=o.s?String(o.s).split('\n'):[], tot=L.length*15+U.length*13, top=o.top?g.y-g.h/2+4:g.y-tot/2; L.forEach((s,k)=>txt(c,s,g.x,top+7.5+k*15,{size:z,w:600,col:o.off?P.mute:P.ink})); U.forEach((s,k)=>txt(c,s,g.x,top+L.length*15+6.5+k*13,{size:10.5,col:P.mute}));}}
      const labs=[]; F.ms.forEach(m=>{const cur=m.i===i&&Pv!==F, o=m.o, col=tone(o.c||'b'); for(let k=0;k+1<m.p.length;k++){const p=G(m.p[k]),q=G(m.p[k+1]), d=Math.hypot(q.x-p.x,q.y-p.y)||1,u=[(q.x-p.x)/d,(q.y-p.y)/d],nv=[-u[1],u[0]],off=(o.o??6)+m.rep*12;
          const s=exit(p,p.x+nv[0]*off,p.y+nv[1]*off,...u), e=exit(q,q.x+nv[0]*off,q.y+nv[1]*off,-u[0],-u[1],3); let E=e; if(o.lost){E=mixp(s,e,o.lost);} drawn(c,[s,E],cur,t,col,{dash:o.d?[5,4]:null,lw:o.w});
          if(o.lost&&(!cur||t>.9)){line(c,E[0]-6,E[1]-6,E[0]+6,E[1]+6,P.red,3);line(c,E[0]-6,E[1]+6,E[0]+6,E[1]-6,P.red,3);}
          if(k===(o.k||0)&&(m.n||m.l)){const L=String(m.l||'').split('\n'),W=(m.l?Math.max(...L.map(l=>tw(c,l,11)))+6:0)+(m.n?20:0),H=Math.max(18,L.length*14+4),at=o.at??.5; const mx=lerp(s[0],e[0],at)+nv[0]*(W/2*Math.abs(nv[0])+4)+(o.lx||0), my=lerp(s[1],e[1],at)+nv[1]*(H/2*Math.abs(nv[1])+3)+(o.ly||0); labs.push([m.l,clamp(mx,W/2+1,w-W/2-1),my,col,m.n]);}}});
      labs.forEach(l=>chip(c,...l));
      for(const k in S.tb||{}){const T=S.tb[k]; let x=T.x*w,y=T.y*h; const R=F.T[k], rh=T.rh||22, z=T.z||11, cw=T.cw.map(v=>v<1?v*w:v), W=cw.reduce((a,b)=>a+b,0); x=Math.min(x,w-W-3); if(T.title)txt(c,T.title,x+W/2,y-11,{size:12,w:700});
        const all=(T.head?[T.head]:[]).concat(R); while(all.length<(T.n||0)+(T.head?1:0))all.push(null);
        all.forEach((r,j)=>{let cx=x; const hd=T.head&&j===0, ri=j-(T.head?1:0), on=!hd&&(F.th[k]||[]).some(v=>v===ri||(Array.isArray(v)&&v[0]===ri&&v.length===1)); cw.forEach((q,m)=>{const cellOn=on||(!hd&&(F.th[k]||[]).some(v=>Array.isArray(v)&&v[0]===ri&&v[1]===m)); box(c,cx,y+j*rh,q,rh,{label:r?(T.em&&r[m]===''?'empty':String(r[m]??'')):(m===0||cw.length<4?'empty':''),fill:hd?A(P.gold,.25):cellOn?A(P.gold,.42):r?P.panel:P.card,stroke:hd?P.gold:P.line,lw:1,r:0,size:r&&!(T.em&&r[m]==='')?z:10,dash:r?[]:[3,3],col:r&&!(T.em&&r[m]==='')?P.ink:P.mute}); cx+=q;});});}
      if(S.extra)S.extra.call(this,c,w,h,F,G,t,i,Pv!==F);
    }});
}
function SEQ(id,S){
  K.steps(id,{
    build(){let y=S.y0||58; const ms=[]; let nn=0; return S.steps.map((s,i)=>{(s.m||[]).forEach(m=>{const o=m[3]||{}; if(o.gap)y+=o.gap; const sl=o.sl??(S.sl||24); ms.push({a:m[0],b:m[1],l:m[2],o,y0:o.y??y,i,sl,n:o.n===0?0:(o.n||++nn)}); if(o.y==null)y+=o.dy??(S.dy||34);}); const nt=(s.nt||[]).map(z=>[z[0],z[1],z[2]==null?y-14:z[2],z[3]]); return {cap:s.c,ms:ms.slice(),nt,st:s.st,h:s.h||[]};}).map((f,i,a)=>Object.assign(f,{nts:a.slice(0,i+1).flatMap(q=>q.nt)}));},
    stat:S.steps.some(s=>s.st)?F=>F.st||'':undefined,
    draw(c,w,h,F,Pv,t,i){const X=S.actors.map((a,k)=>S.x?S.x[k]*w:w*(S.actors.length===2?[.3,.7][k]:(k+.5)/S.actors.length)), aw=S.aw||110;
      X.forEach((x,k)=>{line(c,x,38,x,h-22,P.edge,2); arrow(c,x,h-24,x,h-18,P.mute,2); box(c,x-aw/2,6,aw,30,{label:S.actors[k],fill:A(tone((S.t||'vtgr')[k]),F.h.includes(k)?.42:.16),stroke:tone((S.t||'vtgr')[k]),size:12.5});});
      txt(c,'time',X[0]-22,h-24,{size:11,col:P.mute});
      F.ms.forEach(m=>{const col=tone(m.o.c||(m.a<m.b?'b':'t')), s=X[m.a],e=X[m.b],sg=Math.sign(e-s)||1; let p=[[s+sg*3,m.y0],[e-sg*4,m.y0+m.sl]]; const cur=m.i===i&&Pv!==F; if(m.a===m.b){p=[[s+3,m.y0],[s+46,m.y0],[s+46,m.y0+m.sl],[s+4,m.y0+m.sl]];} const full=p; if(m.o.lost)p=[p[0],mixp(p[0],p[1],m.o.lost===1?.8:m.o.lost)]; drawn(c,p,cur,t,col,{dash:m.o.d?[5,4]:null,lw:m.o.w||2});
        if(m.o.lost&&(!cur||t>.9)){const E=p[1];line(c,E[0]-6,E[1]-6,E[0]+6,E[1]+6,P.red,3);line(c,E[0]-6,E[1]+6,E[0]+6,E[1]-6,P.red,3);}
        const at=m.o.at??.5, q=m.a===m.b?[s+50+tw(c,m.l,11)/2+14,m.y0+m.sl/2]:mixp(full[0],full[1],at); if(m.l||m.n)chip(c,m.l,q[0],q[1]-(m.a===m.b||m.o.on?0:(S.up??10)),col,m.n);});
      F.nts.forEach(([a,s,y,tn])=>{const L=s.split('\n'), W=Math.max(...L.map(l=>tw(c,l,11)))+14, left=a===0, x=left?X[0]-12-W:X[a]+12, H=L.length*14+8; box(c,Math.max(2,Math.min(x,w-W-2)),y-H/2,W,H,{fill:A(tone(tn||'g'),.18),stroke:tone(tn||'g'),lw:1,r:5}); L.forEach((l,k)=>txt(c,l,Math.max(2,Math.min(x,w-W-2))+W/2,y+(k-(L.length-1)/2)*14,{size:11,w:600}));});
      if(S.extra)S.extra.call(this,c,w,h,F,X,t,i);}
  });
}
/* steps:[{c, s:[[points,tone,dash]], a:[[x,y,text,dx,dy,tone]], g:[[y,label,tone]]}]; everything added stays */
function PLOT(id,S){
  K.steps(id,{
    build(){return S.steps.map((s,i)=>({cap:s.c,st:s.st,i}));}, stat:S.steps.some(s=>s.st)?F=>F.st||'':undefined,
    draw(c,w,h,F,Pv,t,i){const L=S.l||64,R=w-(S.r||20),T=S.t||20,B=h-46,[x0,x1]=S.x,[y0,y1]=S.y, X=v=>L+(v-x0)/(x1-x0)*(R-L), Y=v=>B-(v-y0)/(y1-y0)*(B-T);
      arrow(c,L,B,R+8,B,P.ink,1.6); arrow(c,L,B,L,T-8,P.ink,1.6); txt(c,S.xl,(L+R)/2,h-10,{size:12,w:600}); c.save(); c.translate(13,(T+B)/2); c.rotate(-Math.PI/2); txt(c,S.yl,0,0,{size:12,w:600}); c.restore();
      (S.xt||[]).forEach(v=>{const [a,b]=Array.isArray(v)?v:[v,v]; line(c,X(a),B,X(a),B+5,P.ink,1.2); txt(c,String(b),X(a),B+15,{size:11,col:P.mute});}); (S.yt||[]).forEach(v=>{const [a,b]=Array.isArray(v)?v:[v,v]; line(c,L-5,Y(a),L,Y(a),P.ink,1.2); txt(c,String(b),L-9,Y(a),{size:11,align:'right',col:P.mute});});
      for(let k=0;k<=i;k++){(S.steps[k].g||[]).forEach(([y,l,tn])=>{line(c,L,Y(y),R,Y(y),A(tone(tn||'n'),.8),1.3,[5,4]); if(l)txt(c,l,R-4,Y(y)-9,{size:11,align:'right',col:tone(tn||'n'),w:600});});}
      for(let k=0;k<=i;k++){(S.steps[k].s||[]).forEach(([pts,tn,ds,ar])=>{let q=pts.map(p=>[X(p[0]),Y(p[1])]); if(k===i&&Pv!==F){const n=q.length; let tot=0;const d=q.slice(1).map((p,j)=>{const z=Math.hypot(p[0]-q[j][0],p[1]-q[j][1]);tot+=z;return z;}); let r=tot*t; const o=[q[0]]; for(let j=0;j<d.length&&r>0;j++){if(d[j]<=r){o.push(q[j+1]);r-=d[j];}else{o.push(mixp(q[j],q[j+1],r/d[j]));r=0;}} q=o;}
          c.beginPath(); q.forEach((p,j)=>j?c.lineTo(...p):c.moveTo(...p)); c.strokeStyle=tone(tn||'b'); c.lineWidth=2.6; c.setLineDash(ds?[6,5]:[]); c.stroke(); c.setLineDash([]); if(ar&&q.length>1){const a=q[q.length-2],b=q[q.length-1]; arrow(c,a[0],a[1],b[0],b[1],tone(tn||'b'),2.4);}});
        if(k<i||t>.8)(S.steps[k].a||[]).forEach(([x,y,s,dx,dy,tn])=>{const px=X(x),py=Y(y); dot(c,px,py,4.5,tone(tn||'r')); const W=Math.max(...s.split('\n').map(l=>tw(c,l,11)))+8; chip(c,s,clamp(px+(dx||0),W/2+L+2,w-W/2-2),py+(dy??-16),tone(tn||'r'),0);});}
      if(S.extra)S.extra.call(this,c,w,h,F,X,Y,i);}
  });
}
return {TN,tone,tw,chip,drawn,NET,SEQ,PLOT};
})();
