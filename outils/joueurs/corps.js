/* Pose un des six joueurs (corps en volume) d'après une pose de dessins.js, l'habille et lui met le ballon ou l'objet en main. */
import * as T from 'three';
const v3=(a)=>new T.Vector3(...a),D2=Math.PI/180;
const meta=await(await fetch('corps.json')).json(),buf=await(await fetch('corps.bin')).arrayBuffer();
const F32=([o,n])=>new Float32Array(buf,o,n),U32=([o,n])=>new Uint32Array(buf,o,n),U8=([o,n])=>new Uint8Array(buf,o,n);
const OS=meta.os,ix=n=>OS.indexOf(n);
const logo=await new T.TextureLoader().loadAsync('/img/logo-maillot.webp');logo.colorSpace=T.SRGBColorSpace;logo.anisotropy=8;
const num=n=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.font='800 190px Arial Narrow, Arial';g.textAlign='center';g.fillStyle='#fff';g.fillText(n,128,195);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
export const OUVERT=/^(defense|mainHaute|brasHauts|mainsPretes|recoit|rebond|vertical|defFace|glisse2?|passe\w*|envol|tir\w*|fige|mainCible|posteCible|lance\w*|plonge|bouge|deuxDirections|freine)$/;
export const LOOKS=[
 {peau:'#6a4029',ch:'#17110e',coupe:'fade',bas:'#c8402c',bandeau:'#f4f1ea'},
 {peau:'#d9a27c',ch:'#3b2417',coupe:'court',bas:'#2f6f8f'},
 {peau:'#7d4d31',ch:'#15100d',coupe:'afro',bas:'#e9e6df'},
 {peau:'#b98058',ch:'#1c120d',coupe:'ras',bas:'#6d4a93'},
 {peau:'#93603f',ch:'#1a120e',coupe:'boucles',bas:'#d97b26'},
 {peau:'#5b3522',ch:'#14100d',coupe:'ras',bas:'#2b8a6c'}];
export const EQ={toi:{m:'#bf9d55',l:'#191716',s:'#201e1d',b:'#bf9d55'},eq:{m:'#f3f1ec',l:'#bf9d55',s:'#efece5',b:'#bf9d55'},df:{m:'#2a2b2e',l:'#cfc9bc',s:'#2a2b2e',b:'#cfc9bc'}};
const NOISE=`float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const ZONES=`
float mlim(vec3 p){float x=abs(p.x);float a=mix(1.80,1.22,smoothstep(3.55,4.7,p.y));float d=a-x; // emmanchure
 float av=4.55+1.25*pow(min(x/.80,1.4),2.2),ar=5.25+.6*pow(min(x/.80,1.4),2.);float s=smoothstep(-.1,.35,p.z);
 return min(d,mix(ar,av,s)-p.y);}
float ligne(vec3 p){float z=p.z;return z>.95?7.98:z>.62?mix(7.42,7.98,(z-.62)/.33):z>.45?mix(6.95,7.42,(z-.45)/.17):z>-.1?mix(6.75,6.95,(z+.1)/.55):mix(6.2,6.75,clamp((z+.7)/.6,0.,1.));}
`;
function mat(o,frag,u={}){const m=new T.MeshStandardMaterial({roughness:.75,side:T.DoubleSide,...o});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 canon;varying vec3 vC;').replace('#include <begin_vertex>','#include <begin_vertex>\nvC=canon;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vC;'+NOISE+ZONES+Object.keys(u).map(k=>`uniform ${u[k].value.isTexture?'sampler2D':u[k].value.isColor?'vec3':'float'} ${k};`).join('')).replace('#include <color_fragment>','#include <color_fragment>\n{vec3 p=vC;vec3 c=diffuseColor.rgb;'+frag+'diffuseColor.rgb=c;}')};m.customProgramCacheKey=()=>frag;return m}
const col=c=>({value:new T.Color(c)});
function rubanMat(K,E,df,chaussettes){
 const tex={value:df?num(df):logo};
 return{
 peau:mat({color:K.peau,roughness:.62},`
  if(mlim(p)>.10&&p.y<6.&&p.y>.6&&abs(p.x)<1.9)discard; if(p.y<1.1&&p.y>-2.6&&abs(p.x)<2.35)discard; if(p.y<-6.9)discard;
  float n=vn(p*3.);c*=.96+.08*n;
  if(p.z>1.){float x=abs(p.x);float yb=7.555+.055*sin(clamp((x-.12)/.5,0.,1.)*2.4);float e=smoothstep(.05,.015,abs(p.y-yb))*smoothstep(.10,.16,x)*smoothstep(.62,.52,x);c=mix(c,ch,e*.7);
   float l=length(vec2(p.x/.27,(p.y-6.70)/.095));c=mix(c,c*vec3(.80,.60,.58),smoothstep(1.1,.8,l)*.7*step(1.3,p.z));}
  if(p.y>6.3&&p.y>ligne(p)-.1){c=mix(c,ch,.55*smoothstep(ligne(p)-.1,ligne(p)+.05,p.y));}
 `,{ch:col(K.ch)}),
 maillot:mat({color:E.m,roughness:.85},`
  float d=mlim(p);if(d<0.)discard;if(p.y<1.12)discard;if(d<.13)c=l;
  if(p.z>.2){vec2 q=vec2(p.x/${df?'1.5':'2.15'}+.5,(p.y-${df?'2.35':'2.15'})/${df?'1.7':'1.85'});if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture2D(tx,q);c=mix(c,t.rgb,t.a);}}
  c*=.97+.05*vn(p*vec3(1.2,.5,1.2)*2.);`,{l:col(E.l),tx:tex}),
 short:mat({color:E.s,roughness:.85},`
  if(p.y<-3.05||p.y>1.42)discard;if(p.y<-2.86)c=l;if(p.y>1.14)c*=.75;float s=abs(p.z-.12);if(p.y<.9&&abs(p.x)>1.55&&s<.16)c=l;`,{l:col(E.b)}),
 chaus:mat({color:'#f4f2ee',roughness:.95},`if(${chaussettes?'':'p.y<-7.6||'}p.y>-5.55)discard;if(p.y>-5.85&&p.y<-5.72)c=l;c*=.96+.05*sin(p.y*60.);`,{l:col(E.l)}),
 basket:mat({color:K.bas,roughness:.55},`if(p.x>5.){c=p.y<.05?vec3(.25):vec3(.88);if(p.y>.15&&p.y<.2)c=vec3(.6);}else{float x=p.x,h=p.y,t=p.z;
   if(h>1.24&&t<.4)c*=.55; if(t<.12&&h<.95)c=mix(c,vec3(.93),.9);
   if(t>.40&&t<.70&&abs(x)<.52){c*=.5;if(fract((t-.40)*20.)<.5&&abs(x)<.46)c=vec3(.93);}
   if(t>.80)c*=.84; float v=abs(h-.42-.55*smoothstep(.62,.16,t));if(t>.14&&t<.60&&v<.075&&abs(x)>.4)c=vec3(.95);}`),
 cheveux:mat({color:K.ch,roughness:.95},`float g=ligne(p)+.05*(vn(p*9.)-.5);if(p.y<g)discard;if(abs(p.x)>.80&&p.y<7.50&&p.z>-.35&&p.z<.5)discard;
  c*=.7+.6*vn(p*${K.coupe==='court'?'vec3(14.,5.,5.)':'16.'});`),
 yeux:mat({color:'#f3efe8',roughness:.25},`vec2 q=vec2(abs(p.x)-.31,p.y-7.285);float r=length(q);if(p.z>1.2){if(r<.075)c=vec3(.16,.09,.05);if(r<.035)c=vec3(.02);}`),
 uni:c=>new T.MeshStandardMaterial({color:c,roughness:.9})}}
// chaussure de basket façonnée dans le repère du pied (coupes successives du talon à la pointe)
function chaussure(sg,an,sol,K){ // an : cheville au repos
 const N=44,Mm=28,pt=[],co=[],id=[];const z0=an.z-.78,z1=an.z+2.28,cx=an.x;
 const larg=t=>{const e=Math.pow(Math.max(0,1-Math.pow(Math.abs(2*t-1),t<.5?5:3.2)),.5);return e*(.40+.16*Math.exp(-Math.pow((t-.70)/.24,2)))};
 const haut=t=>t<.40?1.42-.12*Math.pow(Math.max(0,.18-t)/.18,2):.60+.82*Math.pow(1-T.MathUtils.smoothstep(t,.36,.82),1.15)-.12*T.MathUtils.smoothstep(t,.75,1);
 for(let i=0;i<=N;i++){const t=.002+.996*i/N,z=z0+(z1-z0)*t,w=larg(t),dx=sg*(.10*Math.sin(t*3.1)-.06*T.MathUtils.smoothstep(t,.75,1)),h=haut(t),fin=Math.min(1,Math.min(t/.05,(1-t)/.10));
  for(let k=0;k<=Mm;k++){const a=k/Mm*Math.PI,c=Math.cos(a),s=Math.sin(a);const ex=Math.sign(c)*Math.pow(Math.abs(c),.62),hy=Math.pow(s,.72),serre=1-.28*T.MathUtils.smoothstep(hy*h,.55,1.4);
   pt.push(cx+dx+ex*w*serre,sol+.2+(h-.2)*hy*(.35+.65*Math.sqrt(fin)),z);co.push(ex,hy*h,t)}}
 const tour=Mm+1;for(let i=0;i<N;i++)for(let k=0;k<Mm;k++){const a=i*tour+k;id.push(a,a+1,a+tour,a+1,a+tour+1,a+tour)}
 // semelle
 const b0=pt.length/3,cont=[];for(let i=0;i<=N;i++)cont.push([i,1]);for(let i=N;i>=0;i--)cont.push([i,-1]);
 const R=[[.02,.98],[0,1.06],[.24,1.10],[.30,1.03]];R.forEach(([y,k])=>cont.forEach(([i,s])=>{const t=.002+.996*i/N,w=larg(t)*k+.02,dx=sg*(.10*Math.sin(t*3.1)-.06*T.MathUtils.smoothstep(t,.75,1));pt.push(cx+dx+s*w,sol+y+.10*T.MathUtils.smoothstep(t,.86,1),z0+(z1-z0)*(.5+(t-.5)*(1+(k-1)*.35)));co.push(9,y,t)}));
 const n=cont.length;for(let r=0;r<3;r++)for(let i=0;i<n;i++){const a=b0+r*n+i,b=b0+r*n+(i+1)%n;id.push(a,b,a+n,b,b+n,a+n)}
 for(let i=1;i<n-1;i++)id.push(b0,b0+i,b0+i+1);
 return{p:new Float32Array(pt),c:new Float32Array(co),i:id}}
// ---- squelette ----
const quatBase=(d,h)=>{const z=d.clone().normalize(),x=h.clone().addScaledVector(z,-h.dot(z)).normalize(),y=new T.Vector3().crossVectors(z,x);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))};
const aligne=(d0,h0,d,h)=>quatBase(d,h).multiply(quatBase(d0,h0).invert());
export const U=7;
/* P : pose 2D de dessins.js. Repère du joueur : +x sa gauche, +y haut, +z devant. */
export function joueur(P,o){
 const K=LOOKS[o.look],E=EQ[o.eq],L=meta.looks[o.look],B=L.os.map(q=>q.map(v3)),R=OS.map(()=>new T.Quaternion()),Pos=OS.map((_,i)=>B[i][0].clone());
 const pere=meta.parent.map(ix);
 const X=new T.Vector3(1,0,0),rx=a=>new T.Quaternion().setFromAxisAngle(X,a*D2),dir=(a,lat=0)=>new T.Vector3(lat,-Math.cos(a*D2),Math.sin(a*D2)).normalize();
 if(P.F===2)P={F:2,bas:P.bas,a:[90,90],b:P.bas?[30,-60]:[92,90],cote:1,j:[-6,-6],k:[-5,-5]};
 const face=!!P.F,cote=P.F===2,S=(n,q)=>{R[ix(n)].copy(q)};
 let TT=face?(P.pench??((P.j[0]+P.k[0])/2>30?22:3)):P.T,HH=face?TT*.2:P.T+(P.H||0);
 const droit=Math.abs(TT)>55;
 S('pelvis',rx(droit?TT:TT*.6));S('spine_01',rx(droit?TT:TT*.8));S('spine_02',rx(TT));S('spine_03',rx(TT*(droit?1:1.08)));
 S('neck_01',rx((TT+HH)/2));S('head',rx(HH));
 if(P.F===2){const e=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),(P.bas?-14:0)*D2);R[ix('spine_01')].premultiply(e);R[ix('spine_02')].premultiply(e);R[ix('spine_03')].premultiply(e);R[ix('neck_01')].premultiply(e)}
 const suit=n=>{const i=ix(n),p=pere[i];if(p<0){Pos[i].copy(B[i][0]);return}Pos[i].copy(B[i][0]).sub(B[p][0]).applyQuaternion(R[p]).add(Pos[p])};
 ['pelvis','spine_01','spine_02','spine_03','neck_01','head'].forEach(suit);
 const mains={},balle=o.balle;const g={l:1,r:-1};
 const C={};
 for(const s of ['r','l']){ // a = bras proche de la caméra
  const near=s===(o.gauche?'l':'r'),q=face?(near^o.gauche?P.b:P.a):near?P.a:P.b,sg=g[s];
  const qq=face?(s==='r'?P.b:P.a):q;
  let u,f;
  if(face){const lat=a=>new T.Vector3(sg*Math.sin(a*D2),-Math.cos(a*D2),.18);u=lat(qq[0]).normalize();f=lat(qq[1]);f.z=.35;f.normalize();if(P.F===2&&s==='l'){u.set(1,-.05,.05).normalize();f.set(.12,.05,1).normalize()}}
  else{const ab=P.serre?.02:(Math.abs(TT)>55?.10:.17);u=dir(qq[0],sg*ab);f=dir(qq[1],sg*(Math.abs(qq[1])>60?-.05:.06))}
  // clavicule : l'épaule monte avec le bras
  const el=Math.acos(T.MathUtils.clamp(-u.clone().applyQuaternion(R[ix('spine_03')].clone().invert()).y,-1,1))/D2;
  const cl=ix('clavicle_'+s);R[cl].copy(R[ix('spine_03')]).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),sg*Math.max(0,el-60)*.28*D2));suit('clavicle_'+s);suit('upperarm_'+s);
  C[s]={u,f,sg,near}}
 // ballon tenu : centre entre les deux mains 2D
 const la=n=>L.os[ix(n)],lon=(a)=>v3(la(a)[1]).distanceTo(v3(la(a)[0]));
 const bout=s=>Pos[ix('upperarm_'+s)].clone().addScaledVector(C[s].u,lon('upperarm_'+s)).addScaledVector(C[s].f,lon('lowerarm_'+s));
 let ball=null;const RB=1.18;
 if(balle){const pr=o.gauche?'l':'r',un=balle==='une';let c=un?bout(pr):bout('l').add(bout('r')).multiplyScalar(.5);
  const f=C[pr].f,tir=o.tir;
  if(!un)c.x=0;
  const av=tir?new T.Vector3(0,.95,.35):f.clone().setX(0).multiplyScalar(1.05);ball=c.clone().add(av);
  if(un){ball.x=C[pr].sg*.9}
  for(const s of un?[pr]:['l','r']){const sg=g[s];let n,d;
   if(tir&&s===pr){n=new T.Vector3(sg*.25,.62,.75).normalize();d=new T.Vector3(-sg*.1,.9,-.25).normalize()}
   else if(un){n=f.clone().setX(0).normalize();d=new T.Vector3(0,1,.1).addScaledVector(f,-.2).normalize()}
   else{n=new T.Vector3(-sg,tir?.05:.12,.22).normalize();d=f.clone().multiplyScalar(.75).add(new T.Vector3(0,.55,.1)).normalize()}
   d.addScaledVector(n,-d.dot(n)).normalize();
   C[s].cible=ball.clone().addScaledVector(n,-RB-.12).addScaledVector(d,-.85);C[s].hd=d;C[s].hn=n;C[s].pli=12}}
 for(const s of ['r','l']){const c=C[s],sg=c.sg,iu=ix('upperarm_'+s),il=ix('lowerarm_'+s),ih=ix('hand_'+s),a=lon('upperarm_'+s),b=lon('lowerarm_'+s);let{u,f}=c;
  if(c.cible){const o0=Pos[iu],t=c.cible.clone().sub(o0);let d=Math.min(t.length(),(a+b)*.995);t.normalize();const po=u.clone().add(new T.Vector3(sg*.35,-.15,0));po.addScaledVector(t,-po.dot(t)).normalize();const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x));u=t.clone().multiplyScalar(x).addScaledVector(po,h).normalize();const co=o0.clone().addScaledVector(u,a);f=o0.clone().addScaledVector(t,d).sub(co).normalize()}
  const u0=B[iu][1].clone().sub(B[iu][0]).normalize(),f0=B[il][1].clone().sub(B[il][0]).normalize(),h0=new T.Vector3().crossVectors(u0,f0).normalize();
  let h=new T.Vector3().crossVectors(u,f);const def=face?new T.Vector3(-1,0,0).applyQuaternion(new T.Quaternion()):new T.Vector3(-1,0,0);if(h.length()<.12)h.addScaledVector(def,.25);h.normalize();
  R[iu].copy(aligne(u0,h0,u,h));
  suit('lowerarm_'+s);
  // main : direction et paume
  const i1=B[ix('index_01_'+s)][0],p1=B[ix('pinky_01_'+s)][0],m1=B[ix('middle_01_'+s)][0],w0=B[ih][0];const d0=m1.clone().sub(w0).normalize();let n0=new T.Vector3().crossVectors(i1.clone().sub(p1),d0).normalize();if(n0.x*sg>0)n0.negate();
  let hd=c.hd||f.clone(),hn=c.hn||new T.Vector3(-sg,0,0);
  if(o.sol&&o.sol[s]){hd=new T.Vector3(-sg*.1,-.02,1).normalize();hn=new T.Vector3(0,-1,0)}
  if(o.main==='mur'){hd=new T.Vector3(0,1,.12).normalize();hn=new T.Vector3(0,0,1)}
  if(o.dribble&&(c.near||o.dribble==='deux')){hd=f.clone().add(new T.Vector3(0,-.35,.25)).normalize();hn=new T.Vector3(0,-1,-.15)}
  if(o.main==='haut'&&!c.hd){hn=new T.Vector3(-sg*.3,0,1)}
  hn=hn.clone().addScaledVector(hd,-hn.dot(hd));if(hn.length()<.05)hn.set(-sg,0,.2).addScaledVector(hd,-hn.dot(hd));hn.normalize();
  const Rh=aligne(d0,n0,hd,hn);
  // avant-bras : la moitié de la torsion de la main
  const Rf=aligne(f0,h0,f,h),nb=n0.clone().applyQuaternion(Rf),n2=hn.clone().addScaledVector(f,-hn.dot(f)).normalize();nb.addScaledVector(f,-nb.dot(f)).normalize();let tw=Math.atan2(new T.Vector3().crossVectors(nb,n2).dot(f),nb.dot(n2));if(!isFinite(tw))tw=0;
  R[il].copy(new T.Quaternion().setFromAxisAngle(f,tw*.5).multiply(Rf));suit('hand_'+s);R[ih].copy(Rh);
  const pose=o.sol&&o.sol[s];const pli=c.pli??(pose||o.main==='sol'||o.main==='mur'||o.main==='haut'?4:o.poing?68:o.dribble&&c.near?6:o.ouvert?6:12);
  for(const fi of ['index','middle','ring','pinky','thumb'])for(let k=1;k<4;k++){const n=`${fi}_0${k}_${s}`,i=ix(n);suit(n);const d=B[i][1].clone().sub(B[i][0]).normalize(),axe=new T.Vector3().crossVectors(d,fi==='thumb'?n0.clone().add(d0.clone().multiplyScalar(.3)):n0).normalize();const cu=(fi==='thumb'?(k===1?0:pli*.5):pli*(k===1?.9:1.05)+({ring:3,pinky:6}[fi]||0)-(c.pli?0:0));R[i].copy(R[pere[i]]).multiply(new T.Quaternion().setFromAxisAngle(axe,cu*D2))}
  C[s].paume=hn;C[s].main=hd;mains[s]=Pos[ih].clone().addScaledVector(hd,.9)}
 for(const s of ['r','l']){const near=s===(o.gauche?'l':'r'),q=face?(s==='r'?P.k:P.j):near?P.j:P.k,sg=g[s],it=ix('thigh_'+s),ic=ix('calf_'+s),io=ix('foot_'+s),ib=ix('ball_'+s);let u,f,pd,yaw=sg*.12;
  if(face){const a=q[0]*D2,b=q[1]*D2,av=Math.max(0,(Math.abs(q[0])-22)/60);u=new T.Vector3(sg*Math.sin(a),-Math.cos(a),av*.9).normalize();f=new T.Vector3(sg*Math.sin(b),-Math.cos(b),-av*.75).normalize();yaw=sg*(.15+av*.7)}
  else{u=dir(q[0],sg*.07);f=dir(q[1],sg*.02)}
  suit('thigh_'+s);const u0=B[it][1].clone().sub(B[it][0]).normalize(),f0=B[ic][1].clone().sub(B[ic][0]).normalize();const lat0=new T.Vector3(1,0,0);let lat=face?new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw)):lat0;
  R[it].copy(aligne(u0,lat0,u,lat));suit('calf_'+s);R[ic].copy(aligne(f0,lat0,f,lat));suit('foot_'+s);
  const ta=q[2]===undefined?90:q[2];R[io].copy(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw)).multiply(rx(-(ta-90)));suit('ball_'+s);
  R[ib].copy(R[io]);if(!face&&ta<75&&ta>35)R[ib].copy(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw).multiply(rx(-(Math.min(90,ta+40)-90))))}
 // ---- peau du squelette ----
 const G=new T.Group(),Mt=rubanMat(K,E,o.num,o.pose==='allonge'),M4=OS.map((_,i)=>new T.Matrix4().makeRotationFromQuaternion(R[i]).setPosition(Pos[i]).multiply(new T.Matrix4().makeTranslation(-B[i][0].x,-B[i][0].y,-B[i][0].z)));
 let bas=1e9;const relief=Float32Array.from(F32(L.cheveux)),nh=F32(L.nCheveux),cc=F32(meta.couches.cheveux.canon);
 for(let i=0;i<relief.length;i+=3){const x=cc[i],y=cc[i+1],z=cc[i+2],top=T.MathUtils.smoothstep(y,7.5,8.2);const bord=T.MathUtils.smoothstep(y-(z>.95?7.98:z>.62?7.42+.56*(z-.62)/.33:z>.45?6.95+.47*(z-.45)/.17:z>-.1?6.75+.2*(z+.1)/.55:6.2+.55*Math.max(0,Math.min(1,(z+.7)/.6))),0,.42);let e={fade:.05+.26*top,court:.10+.17*top+.10*top*Math.max(0,z),afro:.22+.62*T.MathUtils.smoothstep(y,6.7,7.7),ras:.045,boucles:.10+.30*top+.10*Math.sin(x*11)*Math.sin(y*9+z*8)*top}[K.coupe];for(let k=0;k<3;k++)relief[i+k]+=nh[i+k]*(.02+e*(.12+.88*bord))}
 const deforme=(P0,M,pt)=>{const A=U8(M.os),W=F32(M.poids),out=new Float32Array(P0.length),v=new T.Vector3(),r=new T.Vector3();for(let i=0;i<M.n;i++){r.set(0,0,0);for(let k=0;k<4;k++){const w=W[i*4+k];if(w>0){v.set(P0[i*3],P0[i*3+1],P0[i*3+2]).applyMatrix4(M4[A[i*4+k]]);r.addScaledVector(v,w)}}out[i*3]=r.x;out[i*3+1]=r.y;out[i*3+2]=r.z}return out};
 if(o.pose!=='allonge')for(const s of ['l','r']){const i=ix('foot_'+s),b=ix('ball_'+s),q=chaussure(g[s],B[i][0],L.sol,K),v=new T.Vector3(),r=new T.Vector3(),zb=B[b][0].z;for(let k=0;k<q.p.length;k+=3){v.set(q.p[k],q.p[k+1],q.p[k+2]);const w=T.MathUtils.smoothstep(v.z,zb-.35,zb+.35);r.copy(v).applyMatrix4(M4[i]).multiplyScalar(1-w).addScaledVector(v.applyMatrix4(M4[b]),w);q.p[k]=r.x;q.p[k+1]=r.y;q.p[k+2]=r.z;bas=Math.min(bas,r.y)}
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(q.p,3));ge.setAttribute('canon',new T.BufferAttribute(q.c,3));ge.setIndex(q.i);ge.computeVertexNormals();const m=new T.Mesh(ge,Mt.basket);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;G.add(m)}
 for(const k of ['peau','maillot','short','chaus','cheveux','yeux']){const M=meta.couches[k],p=deforme(k==='cheveux'?relief:F32(L[k]),M),ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(p,3));ge.setAttribute('canon',new T.BufferAttribute(F32(M.canon),3));ge.setIndex(new T.BufferAttribute(U32(M.tri),1));ge.computeVertexNormals();const m=new T.Mesh(ge,Mt[k]);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;G.add(m);
  const cy=F32(M.canon);if(k==='peau'||k==='basket')for(let i=0;i<M.n;i++){if(k==='peau'&&cy[i*3+1]<-6.9)continue;bas=Math.min(bas,p[i*3+1])}}
 const tete=new T.Group();tete.applyMatrix4(M4[ix('head')]);const te=B[ix('head')][0];
 if(K.coupe==='queue'||K.coupe==='chignon'){const pel=new T.MeshStandardMaterial({color:K.ch,roughness:.95}),H=B[ix('head')][1].y;const a=K.coupe==='queue'?[[0,H-.75,-1.05,.30],[0,H-.95,-1.35,.30],[0,H-1.35,-1.52,.29],[0,H-1.8,-1.55,.26],[0,H-2.2,-1.5,.2],[0,H-2.5,-1.42,.12]]:[[0,H-.25,-.78,.52]];a.forEach(q=>{const m=new T.Mesh(new T.SphereGeometry(q[3],20,16),pel);m.position.set(q[0],q[1],q[2]);if(K.coupe==='queue')m.scale.y=1.35;m.castShadow=true;tete.add(m)})}
 G.add(tete);
 const Bm=ballon=>{const m=new T.Mesh(new T.SphereGeometry(RB,48,32),matBallon);m.position.copy(ballon);m.castShadow=m.receiveShadow=true;return m};
 if(ball)G.add(Bm(ball));
 const pr=o.gauche?'l':'r',ob=[];const mt=(c,ro=.6)=>new T.MeshStandardMaterial({color:c,roughness:ro}),aj=(geo,c,p,q)=>{const m=new T.Mesh(geo,mt(c));m.position.copy(p);if(q)m.quaternion.copy(q);m.castShadow=m.receiveShadow=true;G.add(m);ob.push(m);return m};
 const cyl=(a,b,ra)=>{const d=b.clone().sub(a);return[new T.CylinderGeometry(ra,ra,d.length(),20),a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize())]};
 const prise=s=>Pos[ix('middle_01_'+s)].clone().addScaledVector(C[s].paume,.32);
 if(o.objet==='haltere')for(const s of o.deux?['l','r']:[pr]){const c=prise(s),d=new T.Vector3(0,0,1);const dir=Math.abs(C[s].f.z)>.7?new T.Vector3(1,0,0):d;const[g1,p1,q1]=cyl(c.clone().addScaledVector(dir,-1),c.clone().addScaledVector(dir,1),.13);aj(g1,'#8d8f92',p1,q1);for(const e of[-1,1]){const[g2,p2,q2]=cyl(c.clone().addScaledVector(dir,e*.62),c.clone().addScaledVector(dir,e*1.12),.52);aj(g2,'#26272a',p2,q2)}}
 if(o.objet==='baton'){let a,b;if(o.pose==='charnierebaton'){const d=Pos[ix('head')].clone().sub(Pos[ix('pelvis')]).normalize(),n=new T.Vector3(0,d.z,-d.y).negate().normalize();if(n.z>0)n.negate();a=Pos[ix('pelvis')].clone().addScaledVector(d,-2).addScaledVector(n,1.55);b=a.clone().addScaledVector(d,11.5)}else{const m1=prise('l'),m2=prise('r'),d=new T.Vector3(1,0,0);const c=m1.add(m2).multiplyScalar(.5);a=c.clone().addScaledVector(d,-6.5);b=c.clone().addScaledVector(d,6.5)}const[g1,p1,q1]=cyl(a,b,.16);aj(g1,'#9a6a38',p1,q1)}
 if(o.objet==='balle')aj(new T.SphereGeometry(.45,24,18),'#c9d84a',prise(pr).addScaledVector(C[pr].paume,.2));
 if(o.objet==='pomme')aj(new T.SphereGeometry(.55,24,18),'#b5342e',prise(pr).addScaledVector(C[pr].paume,.2));
 if(o.objet==='gourde'){const c=prise(pr),d=C[pr].main.clone().multiplyScalar(-.1).add(new T.Vector3(0,1,.25)).normalize();if(o.pose==='assisBoit'){const bo=new T.Vector3(0,6.72,1.62).applyMatrix4(M4[ix('head')]);d.copy(bo).sub(c).normalize();c.copy(bo).addScaledVector(d,-1.45)}let[g1,p1,q1]=cyl(c.clone().addScaledVector(d,-.9),c.clone().addScaledVector(d,1),.42);aj(g1,'#3f86ad',p1,q1);[g1,p1,q1]=cyl(c.clone().addScaledVector(d,1),c.clone().addScaledVector(d,1.45),.22);aj(g1,'#222',p1,q1)}
 if(o.objet==='telephone'||o.objet==='carnet'){const te=o.objet==='telephone',c=prise(pr),n=new T.Vector3(0,.35,-.94).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),n);if(o.pose==='assisEcrit'){n.set(o.gauche?.55:-.55,.8,-.15).normalize();q.setFromUnitVectors(new T.Vector3(0,0,1),n);c.set(0,bas+7.6,c.z+.1)}else c.addScaledVector(new T.Vector3(0,1,0),.5);aj(new T.BoxGeometry(te?.8:1.7,te?1.6:2.2,.12),te?'#18181a':'#fbfaf6',c,q);if(te)aj(new T.BoxGeometry(.68,1.4,.14),'#9ccbe4',c.clone().addScaledVector(n,.02),q)}
 let balles=[];if(o.dribble){for(const s of o.dribble==='deux'?['r','l']:[pr])balles.push({s,m:mains[s]})}
 // appuis : les pieds et les mains (ou les coudes) touchent le sol ensemble
 const rot=new T.Matrix4();const pts=[];G.children.forEach(m=>{if(m.isMesh&&!ob.includes(m)&&m.geometry.attributes.canon&&m.material!==Mt.maillot&&m.material!==Mt.cheveux){const p=m.geometry.attributes.position,c=m.geometry.attributes.canon,pe=m.material===Mt.peau;for(let i=0;i<p.count;i+=pe?3:2){if(pe&&(c.getY(i)<-6.9||(Math.abs(c.getX(i))<2&&c.getY(i)<6&&c.getY(i)>-2)))continue;pts.push([p.getX(i),p.getY(i),p.getZ(i)])}}});
 const nzb=o.niveau?4:0;for(let t=0;t<nzb;t++){const A=[1e9,0],B1=[1e9,0],zc=Pos[ix('pelvis')].z;const e=rot.elements;for(const q of pts){const y=e[5]*q[1]+e[9]*q[2],z=e[6]*q[1]+e[10]*q[2];const X=z>zc?A:B1;if(y<X[0]){X[0]=y;X[1]=z}}const an=Math.atan2(A[0]-B1[0],A[1]-B1[1]);rot.premultiply(new T.Matrix4().makeRotationX(an-Math.asin((o.niveau===true?0:o.niveau)/Math.max(6,Math.abs(A[1]-B1[1])))))}
 if(P.F===2){rot.makeRotationZ((P.bas?90:74)*-D2);for(let t=0;t<4;t++){const A=[1e9,0],B1=[1e9,0],e=rot.elements,hx=Pos[ix('pelvis')].clone().applyMatrix4(rot).x;for(const q of pts){const x=e[0]*q[0]+e[4]*q[1]+e[8]*q[2],y=e[1]*q[0]+e[5]*q[1]+e[9]*q[2],X=x>hx?A:B1;if(y<X[0]){X[0]=y;X[1]=x}}rot.premultiply(new T.Matrix4().makeRotationZ(-Math.atan2(A[0]-B1[0],A[1]-B1[1])))}}
 if(o.niveau||P.F===2){G.applyMatrix4(rot);bas=1e9;const e=rot.elements;for(const q of pts)bas=Math.min(bas,e[1]*q[0]+e[5]*q[1]+e[9]*q[2]);for(const s of'lr')mains[s].applyMatrix4(rot)}
 for(const b of balles){const sol=bas+RB,h=b.m.y-.45-RB,y=Math.max(sol,sol+(h-sol)*.42);const c=new T.Vector3(b.m.x+g[b.s]*.1,y,b.m.z+.35);const m=Bm(c);G.add(m);b.c=c;b.sol=bas}
 G.userData={bas,mains,ball,balles,cadre:pts,tete:Pos[ix('head')].clone().add(new T.Vector3(0,.5,.4).applyQuaternion(R[ix('head')])),bassin:Pos[ix('pelvis')]};return G}
export const matBallon=(()=>{const m=new T.MeshStandardMaterial({color:'#c8642a',roughness:.8});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=normalize(position);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB;').replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 b=normalize(vB*mat3(.8,.36,.48,-.6,.48,.64,0.,-.8,.6));float w=.028;float d=min(abs(b.x),abs(b.y));d=min(d,abs(length(vec2(abs(b.x)-1.02,b.z))-.62));if(d<w)diffuseColor.rgb=vec3(.07,.05,.04);}`)};return m})();
export{T};
