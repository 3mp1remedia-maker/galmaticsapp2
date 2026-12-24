// Mesin 3D dan interaksi. Data warna dan tipe ada di artboard.
window.GalmaticsCase=(COLORS,TYPES,PAIRS,NAMES,COMBOS,PACKS)=>{
/* ---------- Helper ---------- */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,
ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,seg=(p,a,b)=>ease(clamp((p-a)/(b-a))),PI=Math.PI,
calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),blend=(a,b,t)=>{a=rgb(a);b=rgb(b);return`rgb(${a.map((v,i)=>Math.round(mix(v,b[i],t)))})`};

/* ---------- Mesin 3D: satu renderer, disalin ke tiap kanvas ---------- */
let R=null;
try{R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){R=null}
let W=.95;const H=2,mats=[],geo=[];let ENV,common={},D=.145;
// warna HP (seperti di foto) dan ketebalan tiap tipe
const PHONE=['#b9bbb4','#b4bcc4','#bab7c3','#d58f9a','#9fb494','#adaeb3','#69748c','#cdb9a2','#b3b0bd','#cf6a35','#2b3e64','#15181c','#cfd0d2'],THICK=[.145,.145,.15,.152,.115,.145,.145,.1,.1,.1],KAMERA=['kaca','kaca','kaca','alu','kaca','doff','kaca','alu','alu','alu'];
// kotak bersudut bulat dari titik eksplisit (tanpa titik ganda, supaya bevel rapi)
const rr=(x0,y0,x1,y1,r,P=THREE.Shape)=>{r=Math.min(r,(x1-x0)/2-.001,(y1-y0)/2-.001);const p=[],n=14;
 [[x1-r,y0+r,-.5],[x1-r,y1-r,0],[x0+r,y1-r,.5],[x0+r,y0+r,1]].forEach(([x,y,a])=>{for(let i=0;i<=n;i++){const t=(a+i/n/2)*PI;p.push(new THREE.Vector2(x+Math.cos(t)*r,y+Math.sin(t)*r))}});return new P(p)};
// haluskan normal di lengkungan, biarkan tepi tajam tetap tajam
const soft=g=>{const p=g.attributes.position,n=g.attributes.normal,m=new Map(),key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e4)).join();
 for(let i=0;i<p.count;i++){const k=key(i);m.has(k)?m.get(k).push(i):m.set(k,[i])}const o=new Float32Array(n.array);
 for(const l of m.values())for(const i of l){let x=0,y=0,z=0;for(const j of l){const d=n.getX(i)*n.getX(j)+n.getY(i)*n.getY(j)+n.getZ(i)*n.getZ(j);if(d>.75){x+=n.getX(j);y+=n.getY(j);z+=n.getZ(j)}}const q=Math.hypot(x,y,z)||1;o[i*3]=x/q;o[i*3+1]=y/q;o[i*3+2]=z/q}
 n.array.set(o);return g};
const ext=(s,depth,b,seg=5)=>soft(new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:seg}));
// tekstur diproyeksikan datar; sisi samping ditarik sedikit ke dalam supaya motifnya menyambung
const uv=g=>{g.computeBoundingBox();const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const d=Math.max(0,D/2-p.getZ(i));u.setXY(i,p.getX(i)*(1-d*2/W)/W+.5,p.getY(i)*(1-d*2/H)/H+.5)}return g};
if(R){
 R.outputColorSpace=THREE.SRGBColorSpace;R.setClearColor(0,0);R.autoClear=false;
 // studio cahaya sederhana untuk pantulan
 const st=new THREE.Scene();st.background=new THREE.Color(.62,.62,.64);
 const box=(x,y,z,w,h,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(i,i,i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);st.add(m)};
 box(0,6,2,8,4,5);box(-6,1,3,2,8,4);box(6,1,3,1.4,8,3);box(0,-6,0,10,6,.12);box(0,2.6,7,11,1.1,1.7);box(-3.6,2.5,5.5,1,5,2.6);box(4.2,2,5.2,.6,5,1.8);
 const pm=new THREE.PMREMGenerator(R);ENV=pm.fromScene(st,.03).texture;pm.dispose();
 const std=(c,r,m,o)=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,...o});
 // tekstur kecil yang digambar sendiri: butiran aluminium, elemen lensa, lampu kilat, bayangan
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 const rad=(x,w,st,cx=.5,cy=.5,q=.5)=>{const g=x.createRadialGradient(w*cx,w*cy,0,w*cx,w*cy,w*q);st.forEach(([o,c])=>g.addColorStop(o,c));x.fillStyle=g;x.fillRect(0,0,w,w)};
 const grain=cv(256,256,(x,w)=>{const d=x.createImageData(w,w);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=110+Math.random()*90;d.data[i+3]=255}x.putImageData(d,0,0)});grain.colorSpace='';grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.repeat.set(5,5);
 const lens=cv(256,256,(x,w)=>{rad(x,w,[[0,'#020308'],[.2,'#04050c'],[.24,'#0c1128'],[.42,'#141d44'],[.55,'#221d45'],[.68,'#0e182c'],[.8,'#0a0f1c'],[.83,'#23283a'],[.86,'#07090f'],[1,'#040507']]);
  x.globalCompositeOperation='lighter';rad(x,w,[[0,'rgba(110,130,230,.5)'],[.4,'rgba(60,60,160,.2)'],[1,'rgba(0,0,0,0)']],.36,.33,.2);rad(x,w,[[0,'rgba(120,235,200,.4)'],[1,'rgba(0,0,0,0)']],.66,.68,.17);rad(x,w,[[0,'rgba(255,255,255,.95)'],[.5,'rgba(200,215,255,.35)'],[1,'rgba(0,0,0,0)']],.39,.35,.05);rad(x,w,[[0,'rgba(220,200,255,.6)'],[1,'rgba(0,0,0,0)']],.6,.63,.035)});
 const flashT=cv(128,128,(x,w)=>{rad(x,w,[[0,'#fff6d8'],[.3,'#fff2cf'],[.45,'#f7f3e6'],[.8,'#eceae4'],[1,'#c9c6bd']]);x.strokeStyle='rgba(150,130,80,.28)';x.lineWidth=1.6;for(let i=8;i<62;i+=7){x.beginPath();x.arc(64,64,i,0,7);x.stroke()}});
 const shadeT=cv(128,128,(x,w)=>rad(x,w,[[0,'rgba(0,0,0,.3)'],[.76,'rgba(0,0,0,.24)'],[.86,'rgba(0,0,0,.08)'],[1,'rgba(0,0,0,0)']]));
 const add2={transparent:true,blending:THREE.AdditiveBlending,depthWrite:false};
 common={glass:std('#050608',.08,0,{envMapIntensity:.55}),barrel:std('#050507',.5,0,{envMapIntensity:.28,specularIntensity:.5,side:2}),dark:std('#08090b',.6,0,{envMapIntensity:.3}),
  lens:new THREE.MeshBasicMaterial({map:lens}),cover:std('#000',.04,0,{...add2,envMapIntensity:.42}),screenGlass:std('#000',.06,0,{...add2,envMapIntensity:.14,specularIntensity:.6}),
  flash:std('#fff',.3,0,{map:flashT,envMapIntensity:.4,clearcoat:.6}),shade:new THREE.MeshBasicMaterial({map:shadeT,transparent:true,depthWrite:false}),steel:std('#c3c5c9',.22,1,{side:2}),
  lubang:new THREE.MeshBasicMaterial({map:cv(128,128,(x,w)=>{rad(x,w,[[0,'rgba(0,0,0,.2)'],[.55,'rgba(0,0,0,.34)'],[1,'rgba(0,0,0,.78)']]);x.globalCompositeOperation='source-over';rad(x,w,[[0,'rgba(0,0,0,.4)'],[1,'rgba(0,0,0,0)']],.36,.22,.55)}),transparent:true,depthWrite:false}),
  pop:std('#fff',.34,0,{vertexColors:true,envMapIntensity:.55,clearcoat:.65,clearcoatRoughness:.2,side:2})};
 // layar kunci: wallpaper diambil dari motif case
 const lock=(im,c)=>cv(420,890,(x,w,h)=>{x.drawImage(im,im.width*.12,im.height*.1,im.width*.76,im.height*.76,0,0,w,h);x.globalCompositeOperation='multiply';x.fillStyle=c.dark?'#c8cad6':c.a;x.globalAlpha=.45;x.fillRect(0,0,w,h);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,.2)');g.addColorStop(.4,'rgba(0,0,0,.03)');g.addColorStop(1,'rgba(0,0,0,.3)');x.fillStyle=g;x.fillRect(0,0,w,h);
  const F='-apple-system,"SF Pro Display",Inter,"Helvetica Neue",Arial,sans-serif';x.fillStyle='#fff';x.textAlign='center';x.font='600 23px '+F;x.fillText('Jumat, 25 Desember',w/2,132);x.font='600 118px '+F;x.fillText('10.09',w/2,238);
  for(let i=0;i<4;i++){x.beginPath();x.roundRect(w-112+i*7,40-i*3.4,4.6,5+i*3.4,1.5);x.fill()}x.lineWidth=1.6;x.strokeStyle='rgba(255,255,255,.7)';x.beginPath();x.roundRect(w-72,29,31,16,5);x.stroke();x.beginPath();x.roundRect(w-69.500,31.500,22,11,3);x.fill();
  for(const q of[74,w-74]){x.fillStyle='rgba(20,20,26,.42)';x.beginPath();x.arc(q,h-88,33,0,7);x.fill()}
  x.fillStyle='#fff';x.beginPath();x.moveTo(65,h-103);x.lineTo(83,h-103);x.lineTo(83,h-98);x.lineTo(78.500,h-91);x.lineTo(78.500,h-73);x.lineTo(69.500,h-73);x.lineTo(69.500,h-91);x.lineTo(65,h-98);x.fill();
  x.beginPath();x.roundRect(w-91,h-98,34,23,6);x.roundRect(w-81,h-102,14,8,3);x.fill();x.fillStyle='rgba(30,30,38,.9)';x.beginPath();x.arc(w-74,h-86,7.500,0,7);x.fill();
  x.fillStyle='#fff';x.beginPath();x.roundRect(w/2-68,h-17,136,5,3);x.fill()});
 TEX.forEach((src,i)=>{const im=new Image(),t=new THREE.Texture(im),c=COLORS[i],P=PHONE[i];t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const screen=new THREE.MeshBasicMaterial({color:'#222'});im.onload=()=>{t.needsUpdate=true;screen.map=lock(im,c);screen.color.set('#fff');screen.needsUpdate=true;dirty=9};im.src=src;
  mats[i]={cloth:std('#fff',.46,0,{map:t,side:2,envMapIntensity:.62,clearcoat:.4,clearcoatRoughness:.32,specularIntensity:.75}), // karet silikon: mulus, kilap lembut
   kaca:std(P,.22,0,{envMapIntensity:i===11?.42:.85,clearcoat:1,clearcoatRoughness:.02,ior:1.7}),doff:std(P,.55,0,{envMapIntensity:.7}),punggung:std(P,.4,0,{envMapIntensity:.5}),
   alu:std(P,.33,.92,{envMapIntensity:1.05,bumpMap:grain,bumpScale:.5}),
   ring:std(new THREE.Color(P).lerp(new THREE.Color('#c9cbd0'),.35),.2,1,{envMapIntensity:1.15,side:2}),screen}});
}
// gabungkan geometri sejenis supaya ringan
const merge=gs=>{gs=gs.map(g=>g.index?g.toNonIndexed():g);const o=new THREE.BufferGeometry();for(const[k,n]of[['position',3],['normal',3],['uv',2],...(gs[0].attributes.color?[['color',3]]:[])]){const a=new Float32Array(gs.reduce((t,g)=>t+g.attributes.position.count*n,0));let i=0;for(const g of gs){a.set(g.attributes[k].array.subarray(0,g.attributes.position.count*n),i);i+=g.attributes.position.count*n}o.setAttribute(k,new THREE.BufferAttribute(a,n))}return o};
// lubang untuk Cloud Pops: baris selang-seling 4 dan 3, dari bawah ke atas, 21 lubang pertama ada di semua tipe
const S0=(T,r)=>r/T.box[2]*(H*T.box[2]/T.box[3]);const HR=.043,HRT=.025,hrOf=ti=>TYPES[ti].tab?HRT:HR,holes=ti=>{const T=TYPES[ti],[bx,by,bw,bh]=T.box,W=H*bw/bh,X=x=>((x-bx)/bw-.5)*W,Y=y=>H/2-(y-by)/bw*W,[a,c,d,e]=T.isl,hr=hrOf(ti),m=(T.tab?.012:.047)+hr+.022,o=[];
 if(T.tab){const st=.122,nr=Math.floor(1.7/st)+1;for(let r=0;r<nr;r++){const y=-.85+r*st,n=Math.floor((W-.28)/st)+1-(r%2);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*st;if((x>X(a)-m&&x<X(d)+m&&y>Y(e)-m&&y<Y(c)+m)||Math.hypot(x-X(T.fl[0]),y-Y(T.fl[1]))<S0(T,T.fl[2])+m)continue;o.push([x,y])}}return o}
 const sx=Math.max(1,W/.98);for(let r=0;r<9;r++){const y=-.79+r*.2,n=r%2?3:4;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.222*sx;if(y>.82||(x>X(a)-m&&x<X(d)+m&&y>Y(e)-m&&y<Y(c)+m)||Math.hypot(x-X(T.fl[0]),y-Y(T.fl[1]))<.13)continue;o.push([x,y])}}return o};
// geometri per tipe iPhone (menghadap belakang = +z)
const parts=ti=>{if(geo[ti])return geo[ti];const T=TYPES[ti],[bx,by,bw,bh]=T.box;W=H*bw/bh;const X=x=>((x-bx)/bw-.5)*W,Y=y=>H/2-(y-by)/bw*W,S=r=>r/bw*W,o=[];
 const add=(g,m)=>{o.push([g,m])};D=THICK[ti];
 const b=ti===4?.04:.045,w=W/2-b,h=H/2-b,z=D/2,cr=(T.tab?.135:.2)-b,HR=hrOf(ti),at=(g,x,y,zz)=>g.translate(x,y,zz);
 {// badan karet: tutup belakang diganti bidang berlubang, tiap lubang punya dinding membulat dan punggung HP di dasarnya
  const g=uv(at(ext(rr(-w,-h,w,h,cr),D-2*b,b,10),0,0,-z+b)),p=g.attributes.position,keep=[];for(let i=0;i<p.count;i+=3)if(!(p.getZ(i)>z-1e-5&&p.getZ(i+1)>z-1e-5&&p.getZ(i+2)>z-1e-5))keep.push(i,i+1,i+2);
  const q=new THREE.BufferGeometry();for(const k of['position','normal','uv']){const a=g.attributes[k],n=a.itemSize,v=new Float32Array(keep.length*n);keep.forEach((j,i)=>{for(let c=0;c<n;c++)v[i*n+c]=a.array[j*n+c]});q.setAttribute(k,new THREE.BufferAttribute(v,n))}add(q,'cloth');
  const cap=rr(-w,-h,w,h,cr),dp=.034;for(const[x,y]of holes(ti)){const c=new THREE.Path();c.absarc(x,y,HR+.011,0,PI*2,true);cap.holes.push(c);
   const l=new THREE.LatheGeometry([[HR+.0112,0],[HR+.006,-.0012],[HR+.002,-.0048],[HR,-.0105],[HR,-dp]].map(([a,c])=>new THREE.Vector2(a,c)),36);l.rotateX(PI/2);add(uv(at(l,x,y,z)),'cloth');
   add(at(new THREE.CircleGeometry(HR,32),x,y,z-dp),'punggung');add(at(new THREE.CircleGeometry(HR,32),x,y,z-dp+.0008),'lubang')}
  add(uv(at(new THREE.ShapeGeometry(cap,28),0,0,z)),'cloth')}
 // depan: bibir karet, rangka logam, kaca, layar
 const inset=(i,P)=>rr(-w+i,-h+i,w-i,h-i,cr-i,P),frame=(a,c)=>{const q=inset(a);q.holes.push(inset(c,THREE.Path));return q},turn=g=>g.rotateY(PI);
 add(uv(at(ext(frame(-.027,.012),.022,.009,6),0,0,-z-.013)),'cloth');
 add(at(ext(frame(.013,.029),.008,.0015,2),0,0,-z-.0085),'ring');
 add(at(ext(inset(.029),.008,0),0,0,-z-.009),'glass');
 const sw=w-.045,sh=h-.045,sg=new THREE.ShapeGeometry(inset(.045),20);{const p=sg.attributes.position,u=sg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/sw/2+.5,p.getY(i)/sh/2+.5)}
 add(at(turn(sg),0,0,-z-.0098),'screen');
 add(at(turn(new THREE.ShapeGeometry(rr(-.1,-.0275,.1,.0275,.0275),16)),0,h-.098,-z-.0104),'flat');
 add(at(turn(new THREE.CircleGeometry(.017,28)),-.07,h-.098,-z-.0108),'lens');
 add(at(turn(new THREE.ShapeGeometry(inset(.03),20)),0,0,-z-.0114),'screenGlass');
 // tombol
 const btn=(x,y,l,t=.012)=>{const g=ext(rr(-.021,-l/2,.021,l/2,.021),t,.006,4);g.rotateY(PI/2);g.translate(x>0?0:-t,0,0);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,x>0?.95:.05,(p.getY(i)+y)/H+.5);add(at(g,x,y,0),'cloth')};
 btn(-W/2,.3,.21);if(ti>0&&ti<5)btn(-W/2,-.24,.17,.003);btn(W/2,.55,.085);btn(W/2,.37,.14);btn(W/2,.19,.14);
 // bawah: port USB-C, lubang speaker, baut
 const low=(g,x)=>{g.rotateX(PI/2);return at(g,x,-H/2+.0012,0)},pr0=rr(-.066,-.0215,.066,.0215,.0215);pr0.holes.push(rr(-.058,-.0135,.058,.0135,.0135,THREE.Path));
 add(low(ext(rr(-.066,-.0215,.066,.0215,.0215),.003,0),0),'dark');add(low(ext(pr0,.0045,0),0),'ring');add(low(ext(rr(-.04,-.003,.04,.003,.003),.004,0),0),'steel');
 for(const s of[-1,1]){for(let i=0;i<5;i++)add(at(new THREE.CylinderGeometry(.0105,.0105,.004,16),s*(.135+i*.031),-H/2+.0012,0),'dark');add(at(new THREE.CylinderGeometry(.009,.009,.004,16),s*.098,-H/2+.0012,0),'steel')}
 // kamera
 const[a,c,d,e,r]=T.isl,x0=X(a),x1=X(d),y0=Y(e),y1=Y(c),q=S(r),zp=z+(T.tab?.0012:.004),LH=T.tab?.014:.036,L=LH/.036;
 // bingkai pelindung: disapu mengelilingi bukaan, puncaknya (.066) di atas kaca lensa (.047)
 const sweep=(pr,[ax,ay,bx,by,rr0])=>{const v=[],ix=[],n=pr.length;let m=0;for(const[of,dz]of pr){const q=rr(ax-of,ay-of,bx+of,by+of,Math.max(.004,rr0+of)).getPoints();if(q[0].distanceTo(q[q.length-1])<1e-6)q.pop();m=q.length;for(const k of q)v.push(k.x,k.y,z+dz)}
  for(let i=0;i<n-1;i++)for(let j=0;j<m;j++){const A=i*m+j,B=i*m+(j+1)%m;ix.push(A,B,A+m,B,B+m,A+m)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();return uv(g)};
 const wall=T.tab?[[.012,-.036],[.012,-.006],[.009,-.0005],[.005,.0005],[.001,-.0005],[-.002,-.004]]:[[.047,-.036],[.043,-.014],[.039,.006],[.036,.024],[.033,.040],[.029,.052],[.023,.061],[.016,.0655],[.009,.066],[.003,.063],[-.001,.056],[-.002,.044],[-.002,.02],[-.002,-.004]];
 add(sweep(wall.map(([o,d])=>[o>0&&ti===1?o*.72:o,d]),[x0,y0,x1,y1,q]),'cloth');
 add(at(new THREE.ShapeGeometry(rr(x0,y0,x1,y1,q),16),0,0,z+.0006),'dark');
 {const f=KAMERA[ti],pg=at(ext(rr(x0+.015,y0+.015,x1-.015,y1-.015,q-.015),.001,.007,6),0,0,z-.004);
  // kaca poles: permukaan dibuat sedikit cembung untuk pantulan, jadi kilaunya menyapu saat case berputar
  if(f==='kaca'){const p=pg.attributes.position,n=pg.attributes.normal,cx=(x0+x1)/2,cy=(y0+y1)/2,cx2=.4/Math.max(x1-cx,.24);for(let i=0;i<p.count;i++)if(n.getZ(i)>.9){const v=new THREE.Vector3((p.getX(i)-cx)*cx2,(p.getY(i)-cy)*1.5,1).normalize();n.setXYZ(i,v.x,v.y,v.z)}}
  add(pg,f)}
 const lathe=(pts,x,y,zz)=>{const g=new THREE.LatheGeometry(pts.map(([a,c])=>new THREE.Vector2(a,c)),56);g.rotateX(PI/2);return at(g,x,y,zz)},disc=(k,x,y,zz)=>at(new THREE.CircleGeometry(k,48),x,y,zz);
 for(const[lx,ly,l]of T.lens){const x=X(lx),y=Y(ly),k=S(l);
  add(disc(k*1.32,x,y,zp+.0006),'shade');
  add(lathe([[k,0],[k,.004],[k*.985,.007],[k*.982,LH-L*.009],[k*.97,LH-L*.004],[k*.95,LH-L*.001],[k*.925,LH],[k*.89,LH-L*.0005],[k*.87,LH-L*.004]],x,y,zp),'ring');
  add(lathe([[k*.875,LH-L*.004],[k*.7,LH-L*.0045]],x,y,zp),'barrel');
  add(lathe([[k*.7,LH-L*.0045],[k*.67,LH-L*.012],[k*.61,LH-L*.0125],[k*.6,LH-L*.019],[k*.53,LH-L*.0195],[k*.52,LH-L*.026],[k*.4,LH-L*.027]],x,y,zp),'barrel');
  add(disc(k*.52,x,y,zp+LH-L*.0262),'lens');
  const G=k*3.2,cg=new THREE.SphereGeometry(G,48,10,0,PI*2,0,Math.asin(.875/3.2));cg.rotateX(PI/2);add(at(cg,x,y,zp+LH-L*.004-Math.sqrt(G*G-k*k*.7656)),'cover')}
 {const[fx,fy,f0]=T.fl,x=X(fx),y=Y(fy),k=S(f0),out=fx>d;if(out){add(sweep(T.tab?[[.008,-.004],[.006,.0005],[.002,.0005],[-.001,-.004]]:[[.016,-.004],[.012,.004],[.006,.0085],[.001,.008],[-.001,.003],[-.001,-.006]],[x-k*1.14,y-k*1.14,x+k*1.14,y+k*1.14,k*1.14]),'cloth');add(disc(k*1.16,x,y,z+.0006),'dark')}
  add(lathe([[k*1.1,0],[k*1.09,.004],[k*1.03,.0045],[k,.003]],x,y,out?z:zp),'ring');add(disc(k*1.01,x,y,(out?z:zp)+.0032),'flash')}
 for(const[dx,dy,r2]of T.dot){const x=X(dx),y=Y(dy),k=S(r2);if(r2>1)add(lathe([[k*1.1,0],[k*1.08,.0025],[k,.0025]],x,y,zp),'ring');add(disc(k*1.02,x,y,zp+.0022),r2>1?'glass':'dark')}
 const by2={};for(const[g,m]of o)(by2[m]=by2[m]||[]).push(g);return geo[ti]=Object.entries(by2).map(([m,l])=>[merge(l),m])};
const flat=R&&new THREE.MeshBasicMaterial({color:'#000'});
// Cloud Pops: baca bentuk dari pops.js, timbulkan jadi karet 3D berlapis dengan kaki pengait
const PS=.117,popG=[],shapes=d=>d.trim().split(/(?=M)/).map((t,k)=>{const s=k?new THREE.Path():new THREE.Shape(),X=v=>(v-50)/50,Y=v=>(50-v)/50;for(const[,c,a]of t.matchAll(/([MLCQZ])([^MLCQZ]*)/g)){const n=(a.match(/-?\d*\.?\d+/g)||[]).map(Number),p=n.map((v,i)=>i%2?Y(v):X(v));if(c==='M')s.moveTo(...p);if(c==='L')s.lineTo(...p);if(c==='C')s.bezierCurveTo(...p);if(c==='Q')s.quadraticCurveTo(...p)}return s});
const popGeo=i=>{if(popG[i])return popG[i];const gs=[],paint=(g,c)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,a=new Float32Array(n*3),q=new THREE.Color(c);for(let k=0;k<n;k++){a[k*3]=q.r;a[k*3+1]=q.g;a[k*3+2]=q.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));gs.push(g)};
 // buang titik kembar supaya bevel rapi
 const clean=s=>{let p=s.getPoints(10).filter((v,k,l)=>!k||v.distanceTo(l[k-1])>1e-3);if(p.length>1&&p[0].distanceTo(p[p.length-1])<1e-3)p.pop();return p};
 for(const[d,c,l]of POPS[i]){const[o,...hs]=shapes(d),s=new THREE.Shape(clean(o));s.holes=hs.map(h=>new THREE.Path(clean(h)));const z=[0,.24,.38,.48][l],t=[.2,.1,.08,.06][l],b=l?.03:.05;
  const g=soft(new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelOffset:-b*.8,bevelSegments:4}));g.translate(0,0,z+(l?0:b));paint(g,c)}
 const leg=(r1,r2,h,z)=>{const g=new THREE.CylinderGeometry(r1,r2,h,24);g.rotateX(PI/2);g.translate(0,0,z);paint(g,'#eceef2')};leg(.3,.3,.3,-.13);leg(.36,.42,.07,-.3);
 return popG[i]=merge(gs)};
const newPop=i=>{const m=new THREE.Mesh(popGeo(i),common.pop);m.scale.setScalar(PS);m.pop=i;return m};
class Case{constructor(c,t,pops){this.g=new THREE.Group();this.b=new THREE.Group();this.pg=new THREE.Group();this.g.add(this.b,this.pg);this.set(c,t);if(pops)this.pops(pops)}
 set(c,t=COLORS[c].t){if(c===this.c&&t===this.t)return;
  if(t!==this.t){const B=TYPES[t].box;this.fit=Math.min(1,.98/(H*B[2]/B[3]));this.hk=hrOf(t)/HR;for(const m of this.pg.children)m.scale.setScalar(PS*this.hk);this.b.clear();this.m=parts(t).map(([g,m])=>{const o=new THREE.Mesh(g,common.dark);o.k=m;o.renderOrder=m==='shade'||m==='lubang'?1:m==='cover'||m==='screenGlass'?2:0;this.b.add(o);return o});this.h=holes(t);this.t=t;this.place()}
  this.c=c;for(const o of this.m)o.material=mats[c][o.k]||common[o.k]||flat}
 // pops: {nomorLubang: nomorPop}
 pops(p){for(const m of[...this.pg.children])if(p[m.hole]!==m.pop)this.pg.remove(m);const has=new Set(this.pg.children.map(m=>m.hole));for(const[h,i]of Object.entries(p))if(!has.has(+h)){const m=newPop(i);m.scale.setScalar(PS*(this.hk||1));m.hole=+h;m.born=performance.now();this.pg.add(m)}this.place()}
 place(){for(const m of this.pg.children){const h=this.h[m.hole];m.visible=!!h;if(h)m.position.set(h[0],h[1],THICK[this.t]/2+.001)}}
 // animasi pin dipencet masuk
 anim(){let on=0;const n=performance.now();for(const m of this.pg.children){const k=calm?1:clamp((n-m.born)/420),e=1-Math.pow(1-k,3);if(k<1)on=1;m.position.z=THICK[this.t]/2+.001+(1-e)*.55;m.scale.setScalar(PS*(this.hk||1)*(k<1?1+Math.sin(k*PI)*.35:1))}return on}
 pose(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){this.g.position.set(x,y,z);this.g.rotation.set(rx,ry,rz);this.g.scale.setScalar(s*(this.fit||1));this.g.visible=true}}
class View{constructor(id,fn){this.el=$(id);this.x=this.el.getContext('2d');this.fn=fn;this.on=false;this.cases=[];
  if(R){this.s=new THREE.Scene();this.s.environment=ENV;const k=new THREE.DirectionalLight('#fff',1.05);k.position.set(-2,3,4);const f=new THREE.DirectionalLight('#fff',.45);f.position.set(3,-1,3);this.s.add(k,f,new THREE.AmbientLight('#fff',.36));
  this.cam=new THREE.PerspectiveCamera(22,1,.1,60)}
  io.observe(this.el);views.push(this)}
 add(c,t,p){const k=new Case(c,t,p);this.cases.push(k);this.s.add(k.g);return k}
 // tinggi dunia yang terlihat di z=0
 frame(h){this.vh=h;this.vw=h*this.w/this.h;this.cam.position.set(0,0,h/2/Math.tan(11*PI/180))}
 draw(t){const e=this.el,w=e.clientWidth,h=e.clientHeight;if(!w||!h)return;this.w=w;this.h=h;
  const dpr=Math.min(devicePixelRatio||1,w>900?1.6:2,Math.max(1,Math.sqrt(6e6/(w*h)))),W2=Math.round(w*dpr),H2=Math.round(h*dpr);
  if(e.width!==W2||e.height!==H2){e.width=W2;e.height=H2}
  if(!R){this.fn(t);return}
  const cv=R.domElement;if(cv.width<W2||cv.height<H2)R.setSize(Math.max(cv.width,W2),Math.max(cv.height,H2),false);
  this.fn(t);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();
  R.setViewport(0,0,W2,H2);R.setScissor(0,0,W2,H2);R.setScissorTest(true);R.clear();R.render(this.s,this.cam);
  this.x.clearRect(0,0,W2,H2);this.x.drawImage(cv,0,cv.height-H2,W2,H2,0,0,W2,H2)}}
let dirty=9,off=false;const views=[];
const io=new IntersectionObserver(es=>es.forEach(e=>{const v=views.find(v=>v.el===e.target);if(v)v.on=e.isIntersecting;dirty=9}),{rootMargin:'80px'});
// kemajuan scroll 0..1 di section yang menempel, dihaluskan
const prog=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};
const smooth=(o,k,v,f=.14)=>{if(o[k]===undefined||calm)o[k]=v;const d=v-o[k];o[k]=Math.abs(d)<1e-4?v:o[k]+d*f;return o[k]};
const F=!R; // tanpa WebGL halaman tetap terbaca, case digambar datar
if(F)document.querySelectorAll('canvas').forEach(c=>c.style.background='none');

/* ---------- 1. Cerita ---------- */
const beats=[0,1,2,3].map(i=>$('#b'+i)),S1={};
const beat=(i,a,b,c,d,p)=>{const v=clamp(Math.min(a<0?1:(p-a)/(b-a),d>1?1:(d-p)/(d-c)));beats[i].style.opacity=v;beats[i].style.transform=calm?'':`translateY(${(p<b?1-v:v-1)*36}px)`;beats[i].style.visibility=v?'visible':'hidden'};
const vStory=new View('#cStory',t=>{
 const p=smooth(S1,'p',prog($('#story')));
 beat(0,-1,0,.05,.13,p);beat(1,.24,.31,.42,.48,p);beat(2,.52,.59,.68,.74,p);beat(3,.8,.88,2,2,p);
 if(F)return flatDraw(vStory,1,0);
 const v=vStory,nar=v.w<760;v.frame(3);
 const fan=seg(p,0,.2),mid=seg(p,.14,.32),edge=seg(p,.45,.6),cam=seg(p,.72,.9),idle=0,open=S1.in=calm?1:ease(clamp((t-(S1.t0??=t))/1500));
 const sp=nar?Math.min(.62,v.vw*.36):Math.min(1.06,v.vw/5.1),tp=beats[0].offsetTop+beats[0].offsetHeight+18,bs=Math.min(nar?.78:.92,(v.h-tp-14)*3/v.h/2.06),by=-(tp-14)/2*3/v.h;
 v.cases.forEach((k,i)=>{const j=i-2;if(!j)return;
  const s=bs*(1-.07*Math.abs(j));k.pose(j*sp*(1+fan*2.4)*open,by-Math.abs(j)*.03,-.35*Math.abs(j)-fan*.6,0,-j*.2-(1-open)*j*.9-Math.sign(j)*fan*2.4,0,s);k.g.visible=fan<.995});
 // case tengah: putar penuh, rebah tampak samping, lalu dekati kamera
 const side=nar?0:v.vw*.2,m=v.cases[2];
 let x=mix(0,side,mid),y=mix(by,nar?.42:-.03,mid),s=mix(bs,nar?.82:1.12,mid),ry=idle+mid*PI*2+(1-edge)*mid*-.38,rx=mid*.08,rz=0;
 x=mix(x,0,edge);y=mix(y,-.2,edge);rz=edge*PI/2;ry=mix(ry,PI*2+PI/2,edge);rx=mix(rx,.0,edge);s=mix(s,nar?Math.min(.95,v.vw*.44):Math.min(1.5,v.vw*.36),edge);
 const zs=nar?1.5:2.5;
 x=mix(x,nar?.12:-v.vw*.2,cam);y=mix(y,nar?-1.08:-1.5,cam);rz=mix(rz,0,cam);ry=mix(ry,PI*2+.42,cam);rx=mix(rx,-.12,cam);s=mix(s,zs,cam);
 // urutan rotasi: sumbu panjang dulu, baru rebah
 m.g.rotation.order='ZYX';m.pose(x,y,cam*-.4,rx,ry,rz,s)});
if(R){[[0,{14:14,16:2,12:17,8:18,4:15}],[3],[1],[9],[6,{19:10,14:11,17:12,12:1,8:9,5:4,10:5}]].forEach(([c,p])=>vStory.add(c,undefined,p));vStory.cases[2].set(1,3)}

/* ---------- 2. Galeri geser ---------- */
const rail=$('#rail'),cards=$$('#rail article');
rail.onclick=e=>{const b=e.target.closest('button');if(b){pick.c=+b.dataset.i;pick.t=COLORS[pick.c].t;sync();$('#pilih').scrollIntoView({behavior:calm?'auto':'smooth'})}};
const vRail=new View('#cRail',()=>{const v=vRail,cw=cards[0].offsetWidth,half=v.w/2,pos=rail.scrollLeft/cw;
 cards.forEach((a,i)=>{const d=clamp(Math.abs(i-pos),0,1);a.querySelector('div').style.opacity=1-d*.55;a.querySelector('div').style.transform=calm?'':`scale(${1-d*.08})`});
 if(F)return flatDraw(v,Math.round(pos),0);
 const top=parseFloat(getComputedStyle(cards[0]).paddingTop),u=2.35/top; // dunia per piksel
 v.frame(u*v.h);const cy=(v.h/2-top/2)*u;
 v.cases.forEach((k,i)=>{const px=cards[i].offsetLeft+cw/2-rail.scrollLeft-half,d=px/cw;if(Math.abs(px)>half+cw){k.g.visible=false;return}
  const n=clamp(Math.abs(d)),s=1-n*.16;k.pose(px*u*(1+n*.35/v.cam.position.z),cy,-n*.35,0,calm?0:clamp(d,-3,3)*-.62,0,s)})});
if(R)COLORS.forEach((c,i)=>vRail.add(i));

/* ---------- 3. Enam kamera ---------- */
const rail2=$('#rail2'),cams=$$('#rail2 article');
const vCam=new View('#cCam',()=>{const v=vCam;if(F)return;const u=1.6/Math.max(400,cams[0].offsetWidth);v.frame(u*v.h);
 v.x.save();v.cases.forEach((k,i)=>{const a=cams[i],px=a.offsetLeft+a.offsetWidth/2-rail2.scrollLeft-v.w/2,d=px/a.offsetWidth;
  k.g.visible=Math.abs(px)<v.w/2+a.offsetWidth;if(!k.g.visible)return;const r=calm?-.3:clamp(d*-.42,-.85,.85),s=1.12;
  k.pose(px*u,-1.12,0,-.1,r-.12,0,s)})});
// potong tiap case mengikuti kartu (sudut membulat)
function clipTo(v,cards,rl){const base=v.draw.bind(v);v.draw=t=>{base(t);const x=v.x,k=v.el.width/v.w;x.globalCompositeOperation='destination-in';x.beginPath();for(const a of cards)x.roundRect((a.offsetLeft-rl.scrollLeft)*k,0,a.offsetWidth*k,v.h*k,parseFloat(getComputedStyle(a).borderTopLeftRadius)*k);x.fill();x.globalCompositeOperation='source-over'}}
if(R){TYPES.forEach((T,i)=>vCam.add(T.c,i));clipTo(vCam,cams,rail2)}

/* ---------- 4. Cloud Pops: pin terbang lalu nancep ---------- */
const FLY={19:1,14:0,17:5,12:9,8:4,10:2,5:3,16:7,1:13,3:14},S7={},fly=Object.entries(FLY);
const vPops=new View('#cPops',()=>{const v=vPops,p=smooth(S7,'p',calm?1:prog($('#pops')),.12);if(F)return flatDraw(v,11,0);
 const nar=v.w<760,tx=$('#popsTxt'),tp=tx.offsetTop+tx.offsetHeight+16;v.frame(3);const s=Math.min(nar?.86:1,(v.h-tp-18)*3/v.h/2.1),k=v.cases[0];
 k.pose(0,-(tp-10)/2*3/v.h,0,.06,mix(-.42,.34,p),0,s);
 v.pins.forEach((m,j)=>{const e=seg(p,.06+j*.062,.3+j*.062),h=k.h[fly[j][0]],a=j*2.39996+.6,sd=j%2?1:-1,rx=v.vw*(nar?.3:.36)/s,l=j>>1,X=sd*rx*(l%2?.66:1),Y=(j%2?-.72:-.84)+l*.4,hop=Math.sin(e*PI)*.35;
  m.position.set(mix(X,h[0],e),mix(Y,h[1],e),mix(.35,THICK[k.t]/2+.001,Math.pow(e,1.6))+hop);m.rotation.set(mix(Math.sin(a)*.6,0,e),mix(Math.sin(a*2+p*5)*.6,0,e),mix(Math.sin(a*3)*.5,0,e));m.scale.setScalar(mix(nar?.15:.21,PS,e))})});
if(R){const k=vPops.add(11,2);vPops.pins=fly.map(([,i])=>{const m=newPop(i);k.g.add(m);return m})}

/* ---------- 5. Contoh kombinasi ---------- */
const rail3=$('#rail3'),combos=$$('#rail3 article');
const vCombo=new View('#cCombo',()=>{const v=vCombo;if(F)return;const cw=combos[0].offsetWidth,ch=combos[0].offsetHeight,u=2.62/ch;v.frame(u*v.h);
 v.cases.forEach((k,i)=>{const a=combos[i],px=a.offsetLeft+cw/2-rail3.scrollLeft-v.w/2,d=px/cw;k.g.visible=Math.abs(px)<v.w/2+cw;if(!k.g.visible)return;k.pose(px*u,-.08,0,.02,calm?.12:clamp(d*-.3,-.7,.7)-.1,.05,.82)})});
if(R){COMBOS.forEach(c=>vCombo.add(c.c,undefined,c.p));clipTo(vCombo,combos,rail3)}
const pakai=(c,t,p)=>{pick.c=c;pick.t=t;pick.p={...p};pick.sel=null;pick.goal=1;sync();$('#pilih').scrollIntoView({behavior:calm?'auto':'smooth'})};
rail3.onclick=e=>{const b=e.target.closest('button');if(b){const c=COMBOS[b.dataset.i];pakai(c.c,COLORS[c.c].t,c.p)}};

/* ---------- 6. Paket ---------- */
PACKS.forEach((P,n)=>{const v=new View('#pk'+n,()=>{if(F)return;v.frame(Math.max(2.3,3.4*v.h/v.w));const m=P.c.length,L=P.p.length;
  v.cases.forEach((k,i)=>k.pose(m===1?-.78:-1.06+i*.74,m===1?0:i?-.06:.06,i*.1,.03,.28,m===1?.1:i?-.07:.09,.92));
  const cols=!m?3:m===1?(L>4?2:1):3,sc=!m?.27:m===1?(L<4?.25:.195):.17,gx=sc*2.35,gy=sc*2.3,rows=Math.ceil(L/cols),x0=!m?0:m===1?(L>4?.55:.6):.98;
  v.pins.forEach((q,i)=>{const r=Math.floor(i/cols),inRow=Math.min(cols,L-r*cols),c=i%cols;q.position.set(x0+(c-(inRow-1)/2)*gx,((rows-1)/2-r)*gy,.1);q.rotation.set(-.18,.32+(i%3-1)*.12,(i%2?1:-1)*.12);q.scale.setScalar(sc)})});
 if(R){P.c.forEach(c=>v.add(c));v.pins=P.p.map(i=>{const q=newPop(i);v.s.add(q);return q})}});
const HOLE=[15,12,9,17,14,19,8,5,10,11,13,7,18,20,16,2,1,4,6,0,3];
$('#packs').onclick=e=>{const b=e.target.closest('button');if(b){const P=PACKS[b.dataset.i],c=P.c.length?P.c[0]:pick.c,o={};P.p.slice(0,8).forEach((i,k)=>o[HOLE[k]]=i);pakai(c,COLORS[c].t,o)}};

/* ---------- 7. Berdua ---------- */
let pr=0;const S5={};
const setPair=i=>{pr=i;S5.spin=calm?0:1;$('#pairTxt').textContent=PAIRS[i][2];$$('#pairs button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))};
$('#pairs').onclick=e=>{const b=e.target.closest('button');if(b)setPair(+b.dataset.i)};
const vPair=new View('#cPair',()=>{const v=vPair,[a,b]=PAIRS[pr];if(F)return flatDraw(v,a,0);
 const r=v.el.getBoundingClientRect(),p=smooth(S5,'p',calm?1:clamp((innerHeight-r.top)/(innerHeight*.32+r.height*.5))),e=ease(p);S5.spin*=.93;if(S5.spin<.002)S5.spin=0;
 v.frame(Math.max(2.5,2.35*v.h/v.w));const far=(1-e)*Math.min(2.2,v.vw*.5),sp=S5.spin*PI*2;
 v.cases[0].set(a);v.cases[1].set(b);
 v.cases[0].pose(-.5-far,0,.12,0,.32-(1-e)*2.6+sp,.09,1);v.cases[1].pose(.5+far,0,-.12,0,-.32+(1-e)*2.6-sp,-.09,1)});
if(R){vPair.add(1);vPair.add(9)}setPair(0);

/* ---------- 8. Pilih ---------- */
const pick={c:1,t:3,ry:-.25,rx:.05,vy:0,turn:0,p:{15:14,17:2,12:16,7:13,9:10,5:15},sel:null,goal:0};
$$('#sw i').forEach((e,i)=>e.style.backgroundImage=`url(${TEX[i]})`);
const sync=()=>{const c=COLORS[pick.c];$('#cName').textContent=c.n;$('#sum h3').textContent=`${c.n} untuk ${TYPES[pick.t].n}`;$('#sum p').textContent=c.m.join(' dan ')+'. '+c.d;$('#msg').textContent='';
 $('#view').style.background=c.bg;$('#view').style.color=c.dark?'#fff':'';
 [['#sw','c'],['#ty','t']].forEach(([s,k])=>$$(s+' button').forEach((b,i)=>b.setAttribute('aria-pressed',i===pick[k])));pick.turn=calm?0:1;dirty=9;pasang()};
// pasang, copot, acak
const isi=()=>{const n=holes(pick.t).length;return Object.entries(pick.p).filter(([h])=>+h<n)};
function pasang(){const l=isi();$('#nPop').textContent=l.length?l.length+' terpasang':'belum ada';$$('#tray button').forEach((b,i)=>b.setAttribute('aria-pressed',l.some(([,q])=>q===i)));$('#kosong').disabled=!l.length;$('#msg').textContent='';if(R&&vPick.cases[0])vPick.cases[0].pops(pick.p);dirty=60}
$('#tray').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=holes(pick.t).length;let h=pick.sel;if(h===null||pick.p[h]!==undefined)h=HOLE.find(q=>pick.p[q]===undefined)??[...Array(n).keys()].find(q=>pick.p[q]===undefined);
 if(h===undefined){$('#msg').textContent='Semua lubang sudah terisi. Ketuk pin di case untuk mencopotnya.';return}pick.p[h]=+b.dataset.i;pick.sel=null;pick.goal=1;pasang()};
$('#acak').onclick=()=>{const n=7+Math.floor(Math.random()*4),hs=HOLE.slice().sort(()=>Math.random()-.5).slice(0,n),q=POPS.map((_,i)=>i).sort(()=>Math.random()-.5);pick.p={};hs.forEach((h,i)=>pick.p[h]=q[i]);pick.sel=null;pick.goal=1;pasang()};
$('#kosong').onclick=()=>{pick.p={};pick.sel=null;pasang()};
const choose=(s,k)=>$(s).onclick=e=>{const b=e.target.closest('button');if(b){pick[k]=+b.dataset.i;sync()}};choose('#sw','c');choose('#ty','t');
const vPick=new View('#cPick',()=>{const v=vPick;if(F)return flatDraw(v,pick.c,0);v.frame(Math.max(2.55,1.35*v.h/v.w));
 pick.turn*=.92;if(pick.turn<.002)pick.turn=0;if(pick.goal&&!pick.down){const g=Math.round((pick.ry+.22)/PI/2)*PI*2-.22,d=g-pick.ry;pick.vy=0;pick.ry+=calm?d:d*.14;pick.rx+=(.05-pick.rx)*.14;if(Math.abs(d)<.003)pick.goal=0}if(!pick.down){pick.ry+=pick.vy;pick.vy*=.95;if(Math.abs(pick.vy)<.0004)pick.vy=0}
 if(pick.turn<.55)v.cases[0].set(pick.c,pick.t);
 const k=v.cases[0];k.pose(0,.04,0,pick.rx,pick.ry+pick.turn*PI*2,0,1);if(k.anim())dirty=3;const h=pick.sel===null?null:k.h[pick.sel];v.mark.visible=!!h;v.mark.scale.setScalar(k.hk||1);if(h)v.mark.position.set(h[0],h[1],THICK[k.t]/2+.006)});
if(R){const k=vPick.add(1,3);vPick.mark=new THREE.Mesh(new THREE.TorusGeometry(HR+.022,.009,12,40),new THREE.MeshBasicMaterial({color:'#0a84ff'}));k.g.add(vPick.mark)}sync();
{const e=vPick.el;let x=0,y=0;let mv=0;e.onpointerdown=v=>{pick.down=1;pick.goal=0;mv=0;x=v.clientX;y=v.clientY;pick.vy=0;e.setPointerCapture(v.pointerId)};
 e.onpointermove=v=>{if(!pick.down)return;const d=(v.clientX-x)*.011;mv+=Math.abs(v.clientX-x)+Math.abs(v.clientY-y);pick.ry+=d;pick.vy=calm?0:d;pick.rx=clamp(pick.rx+(v.clientY-y)*.005,-.6,.6);x=v.clientX;y=v.clientY};
 e.onpointercancel=()=>pick.down=0;
 // ketuk lubang untuk memilih tempat, ketuk pin untuk mencopot
 e.onpointerup=v=>{pick.down=0;if(mv>8||!R)return;const k=vPick.cases[0],b=e.getBoundingClientRect(),q=new THREE.Vector3();if(q.set(0,0,1).applyQuaternion(k.g.quaternion).z<.25)return;k.g.updateMatrixWorld();
  const P=(X,Y)=>{q.set(X,Y,THICK[k.t]/2);k.g.localToWorld(q).project(vPick.cam);return[b.left+(q.x+1)/2*b.width,b.top+(1-q.y)/2*b.height]},[ax]=P(0,0),[bx]=P(.111,0),lim=Math.max(16,Math.abs(bx-ax)*1.05);let best=-1,m=lim;k.h.forEach(([X,Y],i)=>{const[c,d]=P(X,Y),w=Math.hypot(c-v.clientX,d-v.clientY);if(w<m){m=w;best=i}});
  if(best<0)return;if(pick.p[best]!==undefined){delete pick.p[best];pick.sel=best}else pick.sel=pick.sel===best?null:best;pasang()};
 e.onkeydown=v=>{const d={ArrowLeft:-.3,ArrowRight:.3}[v.key];if(d){pick.ry+=d;v.preventDefault()}}}
$('#copy').onclick=async()=>{const hit={};isi().forEach(([,i])=>hit[i]=(hit[i]||0)+1);const ps=Object.entries(hit).map(([i,n])=>(n>1?n+' ':'')+NAMES[i]).join(', '),s=`Halo Galmatics, saya mau pesan case ${COLORS[pick.c].n} untuk ${TYPES[pick.t].n}${ps?', dengan Cloud Pops: '+ps:''}.`;try{await navigator.clipboard.writeText(s);$('#msg').textContent='Tersalin. Tinggal tempel di chat.'}catch(e){$('#msg').textContent=s}};

/* ---------- Tombol panah galeri ---------- */
document.querySelectorAll('.arrows[data-for]').forEach(a=>{const r=$('#'+a.dataset.for),it=r.querySelectorAll('article'),step=()=>it[1].offsetLeft-it[0].offsetLeft,go=d=>r.scrollBy({left:d*step(),behavior:calm?'auto':'smooth'});
 const[p,n]=a.querySelectorAll('button'),upd=()=>{p.disabled=r.scrollLeft<4;n.disabled=r.scrollLeft>r.scrollWidth-r.clientWidth-4};p.onclick=()=>go(-1);n.onclick=()=>go(1);r.addEventListener('scroll',upd,{passive:true});upd();
 r.addEventListener('keydown',e=>{if(e.target!==r)return;const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(d)}})});

rail.scrollLeft=cards[0].offsetWidth*2;

/* ---------- Gambar datar cadangan ---------- */
function flatDraw(v,i,dx){const im=flatDraw[i]||(flatDraw[i]=Object.assign(new Image(),{src:TEX[i]})),c=v.el,x=v.x,h=c.height*.6,w=h*.475;x.clearRect(0,0,c.width,c.height);x.save();x.beginPath();x.roundRect(c.width*(.5+(v.w>760?dx:0))-w/2,c.height*.3,w,h,w*.19);x.clip();if(im.complete)x.drawImage(im,c.width*(.5+(v.w>760?dx:0))-w/2,c.height*.3,w,h);x.restore()}

/* ---------- Gambar kecil tiap pin ---------- */
if(R){const sc=new THREE.Scene();sc.environment=ENV;const l=new THREE.DirectionalLight('#fff',1.1);l.position.set(-2,3,4);sc.add(l,new THREE.AmbientLight('#fff',.45));const cam=new THREE.PerspectiveCamera(22,1,.1,20);cam.position.z=6.1;
 const c0=R.domElement;if(c0.width<180||c0.height<180)R.setSize(Math.max(180,c0.width),Math.max(180,c0.height),false);
 $$('canvas.ch').forEach(c=>{const m=newPop(+c.dataset.i);m.scale.setScalar(1);m.rotation.set(-.22,.3,0);sc.add(m);c.width=c.height=180;R.setViewport(0,0,180,180);R.setScissor(0,0,180,180);R.setScissorTest(true);R.clear();R.render(sc,cam);c.getContext('2d').drawImage(R.domElement,0,R.domElement.height-180,180,180,0,0,180,180);sc.remove(m)})}

/* ---------- Loop: hanya kanvas yang terlihat ---------- */
const heads=[...document.querySelectorAll('.sec h2')];
let last='';
const loop=t=>{if(off)return;requestAnimationFrame(loop);if(document.hidden)return;
 // gambar ulang hanya kalau ada yang berubah
 const now=[$('#story').getBoundingClientRect().top,innerWidth,innerHeight,rail.scrollLeft,rail2.scrollLeft,S1.p,S1.in,S5.p,S7.p,rail3.scrollLeft,S5.spin,pr,...Object.values(pick)].join();
 if(now===last&&dirty<1)return;if(now!==last)dirty=Math.max(dirty,3);last=now;dirty--;
 for(const v of views)if(v.on)v.draw(t);
 if(!calm)for(const h of heads){const r=h.parentElement.getBoundingClientRect();if(r.top<innerHeight*1.2&&r.bottom>0)h.style.transform=`translateY(${ease(clamp((r.top-innerHeight*.45)/(innerHeight*.6)))*46}px)`}};
requestAnimationFrame(loop);
return()=>{off=true;io.disconnect();R&&R.dispose()};
};
