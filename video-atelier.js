/* Lecteur des actions : ralenti, image par image, arrêt sur image et dessins du coach.
   PLAtelier.monter(élément, {url, debut, dessins, edit}) ; « dessins » est complété sur place quand edit est vrai.
   Un dessin : {t: seconde, s: [{o:'fleche'|'cercle'|'libre', p:[[x,y],…]}]}, dans un cadre 1280 × 720. */
(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
.vlec{position:relative;background:#0f0f0f;border-radius:var(--r);overflow:hidden;aspect-ratio:16/9}.at .vlec canvas,.at .vlec video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.at .vlec .des{touch-action:none}.at .des.actif{cursor:crosshair}
.at input[type=range]{width:100%;min-height:44px;padding:0;border:0;background:none;accent-color:var(--orf)}.at .rg{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.at .rg .chip{border-radius:8px}.at .pause{position:absolute;left:12px;top:12px;background:var(--or);color:var(--noir);font:700 14px var(--c);padding:6px 10px;border-radius:6px;z-index:2}</style>`);
const OUT=[['fleche','Flèche'],['cercle','Cercle'],['libre','Trait']];
window.PLAtelier={
 monter(el,v){const edit=v.edit,F=v.film;
  el.innerHTML=`<div class="at"><div class="vlec">${v.url?`<video playsinline muted preload="auto" src="${esc(v.url)}"></video>`:'<canvas class="f" width="1280" height="720"></canvas>'}<canvas class="des" width="1280" height="720"></canvas></div><input type="range" min="0" max="1000" value="0" aria-label="Moment de la vidéo"><div class="li ent"><b class="tps"></b><span class="mu pt inf"></span></div>
   <div class="rg"><button class="bt p" data-x="jeu"></button><button class="bt l p" data-x="rev">Revoir l'action</button>${edit?`<button class="bt l p" data-x="-1" aria-label="Image précédente">− 1 image</button><button class="bt l p" data-x="1" aria-label="Image suivante">+ 1 image</button>`:''}</div>
   <div class="rg" role="group" aria-label="Vitesse">${[[1,'Normal'],[.5,'Ralenti'],[.25,'Très lent']].map(q=>`<button class="chip" data-vit="${q[0]}">${q[1]}</button>`).join('')}</div>
   ${edit?`<div class="rg" role="group" aria-label="Dessiner">${OUT.map(o=>`<button class="chip" data-o="${o[0]}">${o[1]}</button>`).join('')}<button class="lien" data-x="undo">Effacer le dernier dessin</button></div><p class="mu pt inv" style="margin-top:6px">Choisis un outil, puis dessine sur l'image. Le joueur verra l'arrêt sur image avec tes dessins.</p>`:''}</div>`;
  const q=s=>el.querySelector(s),vd=q('video'),fc=q('.f'),dc=q('.des'),rg=q('input'),dx=dc.getContext('2d');
  let t=v.debut||0,joue=false,vit=1,outil=null,tr=null,prev=0,arret=null,passe=null;
  const duree=()=>vd?(vd.duration||1):F.duree,pose=x=>{t=Math.max(0,Math.min(duree()-.01,x));if(vd)vd.currentTime=t};
  // L'arrêt sur image couvre une image (1/25 s) autour du moment dessiné.
  const ici=()=>arret||(!joue?v.dessins.find(d=>Math.abs(d.t-t)<.045):null);
  const trait=s=>{const p=s.p;if(p.length<2)return;dx.lineCap=dx.lineJoin='round';const a=p[0],b=p[p.length-1],tracer=()=>{dx.beginPath();if(s.o==='cercle')dx.ellipse((a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(b[0]-a[0])/2,Math.abs(b[1]-a[1])/2,0,0,7);else if(s.o==='fleche'){const g=Math.atan2(b[1]-a[1],b[0]-a[0]);dx.moveTo(...a);dx.lineTo(...b);[-.5,.5].forEach(k=>{dx.moveTo(...b);dx.lineTo(b[0]-38*Math.cos(g+k),b[1]-38*Math.sin(g+k))})}else p.forEach((c,i)=>i?dx.lineTo(...c):dx.moveTo(...c));dx.stroke()};
   dx.strokeStyle='#1A1A1A';dx.lineWidth=15;tracer();dx.strokeStyle='#FFD257';dx.lineWidth=9;tracer()};
  function peindre(){if(fc){const x=fc.getContext('2d');x.setTransform(2,0,0,2,0,0);F.peindre(x,t)}dx.clearRect(0,0,1280,720);const d=ici();if(d)d.s.forEach(trait);if(tr)trait(tr);
   rg.value=t/duree()*1000;q('.tps').textContent=t.toFixed(1).replace('.',',')+' s';q('.inf').textContent=v.dessins.length?v.dessins.length+(v.dessins.length>1?' arrêts sur image':' arrêt sur image'):'';
   q('[data-x=jeu]').textContent=joue?'Pause':arret?'Continuer':'Lecture';let b=q('.pause');if(arret&&!b)q('.vlec').insertAdjacentHTML('beforeend','<span class="pause">Arrêt sur image</span>');else if(!arret&&b)b.remove();
   el.querySelectorAll('[data-vit]').forEach(n=>{n.classList.toggle('on',+n.dataset.vit===vit);n.setAttribute('aria-pressed',+n.dataset.vit===vit)});el.querySelectorAll('[data-o]').forEach(n=>{n.classList.toggle('on',n.dataset.o===outil);n.setAttribute('aria-pressed',n.dataset.o===outil)});dc.classList.toggle('actif',!!outil)}
  const stop=()=>{joue=false;if(vd){vd.pause();t=vd.currentTime}};
  // « passe » : le dessin déjà montré, pour ne pas s'y arrêter deux fois de suite.
  const lire=rev=>{if(t>=duree()-.05){pose(v.debut||0);rev=true}passe=v.dessins.find(d=>Math.abs(d.t-t)<.045)||null;if(rev&&passe){arret=passe;return}arret=null;joue=true;prev=performance.now();if(vd){vd.playbackRate=vit;vd.play().catch(()=>{stop();peindre()})}requestAnimationFrame(tic)};
  function tic(n){if(!joue||!el.isConnected)return;const av=t;t=vd?vd.currentTime:t+(n-prev)/1000*vit;prev=n;
   const d=v.dessins.find(x=>x.s.length&&x!==passe&&x.t>av&&x.t<=t);if(d){stop();pose(d.t);arret=d}else if(t>=duree()-.03){stop();t=duree()-.02}
   peindre();if(joue)requestAnimationFrame(tic)}
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset.x;
   if(b.dataset.vit){vit=+b.dataset.vit;if(vd)vd.playbackRate=vit}
   else if(b.dataset.o){outil=outil===b.dataset.o?null:b.dataset.o;stop()}
   else if(x==='jeu')joue?stop():lire();else if(x==='rev'){stop();pose(v.debut||0);lire(true)}
   else if(x==='undo'){const d=ici()||v.dessins[v.dessins.length-1];if(d){d.s.pop();if(!d.s.length){v.dessins.splice(v.dessins.indexOf(d),1);if(arret===d)arret=null}}}
   else if(x){stop();arret=null;pose(t+ +x/25)}peindre()});
  rg.addEventListener('input',()=>{stop();arret=null;pose(rg.value/1000*duree());peindre()});
  const pt=e=>{const r=dc.getBoundingClientRect();return[Math.round((e.clientX-r.left)/r.width*1280),Math.round((e.clientY-r.top)/r.height*720)]};
  dc.addEventListener('pointerdown',e=>{if(!outil)return;stop();dc.setPointerCapture(e.pointerId);tr={o:outil,p:[pt(e)]};peindre()});
  dc.addEventListener('pointermove',e=>{if(!tr)return;if(tr.o==='libre')tr.p.push(pt(e));else tr.p[1]=pt(e);peindre()});
  const fin=()=>{if(tr&&tr.p.length>1){let d=ici();if(!d){d={t:Math.round(t*1000)/1000,s:[]};v.dessins.push(d);v.dessins.sort((a,b)=>a.t-b.t)}d.s.push(tr)}tr=null;peindre()};
  dc.addEventListener('pointerup',fin);dc.addEventListener('pointercancel',()=>{tr=null;peindre()});
  if(vd){vd.addEventListener('loadedmetadata',()=>{pose(v.debut||0);peindre()});vd.addEventListener('seeked',peindre);vd.addEventListener('error',()=>{q('.inf').textContent='Cette vidéo ne se lit pas sur cet appareil. Essaie sur un autre.'})}
  peindre()}};
})();
