/* Aperçu seulement : une fausse base en mémoire, des personnes et des vidéos fictives. Rien n'est envoyé. */
window.PL_CONFIG={url:'https://apercu.invalid',cle:'apercu'};
const DEMO=(()=>{const il=h=>new Date(Date.now()-h*36e5).toISOString();
 const T={profils:[{id:'lucas',role:'joueur',prenom:'Lucas'},{id:'ines',role:'joueur',prenom:'Inès'},{id:'adam',role:'joueur',prenom:'Adam'},{id:'coach',role:'coach',fonction:'Coach Académie',prenom:'Coach fictif'}],
 invitations:[],messages:[],joueurs:[],partage:[{id:1,data:{}}],
 accords_video:[{joueur_id:'lucas',coach_id:'coach',recu_le:il(300)},{joueur_id:'ines',coach_id:'coach',recu_le:il(280)}],
 videos:[
  {id:1,joueur_id:'lucas',chemin:'demo/1',debut:0,question:"J'ai fait le bon choix ?",created_at:il(50),coach_id:'coach',repondu_le:il(20),lu:false,grille:{placement:'bien',decision:'travail',geste:'bien'},etape:"Quand l'aide vient, cherche le coin.",mot:"Ton premier pas est très bon. Regarde le 11 : son défenseur vient sur toi, il est libre.",dessins:[{t:4,s:[{o:'cercle',p:[[1062,20],[1180,134]]},{o:'fleche',p:[[920,330],[1080,140]]}]}]},
  {id:2,joueur_id:'ines',chemin:'demo/2',debut:0,question:'Est-ce que je devais passer ?',created_at:il(5),coach_id:null,repondu_le:null,lu:false,grille:null,etape:null,mot:null,dessins:[]},
  {id:3,joueur_id:'ines',chemin:'demo/3',debut:0,question:'Mon placement est bon ?',created_at:il(2),coach_id:null,repondu_le:null,lu:false,grille:null,etape:null,mot:null}]};
 const FIC={};let cb,qui='lucas',sid=10;const cp=x=>x===undefined?x:JSON.parse(JSON.stringify(x));
 class Q{constructor(t){this.t=t;this.f=[];this.op='select'}select(){return this}order(){return this}limit(){return this}
  upsert(p){return this.insert(p)}neq(k,v){this.f.push(r=>r[k]!==v);return this}eq(k,v){this.f.push(r=>r[k]===v);return this}is(k,v){this.f.push(r=>(r[k]??null)===v);return this}in(k,l){this.f.push(r=>l.includes(r[k]));return this}
  insert(p){this.op='insert';this.p=p;return this}update(p){this.op='update';this.p=p;return this}delete(){this.op='delete';return this}single(){this.u=1;return this}maybeSingle(){this.u=1;return this}
  then(ok,ko){return Promise.resolve().then(()=>{const R=T[this.t]||(T[this.t]=[]);let l;
   if(this.op==='insert'){const n=Object.assign({id:++sid,created_at:il(0),recu_le:il(0),version:1,repondu_le:null,lu:false},cp(this.p));R.push(n);l=[n]}
   else{const moi=r=>qui==='coach'||!r.joueur_id||r.joueur_id===qui;l=R.filter(r=>moi(r)&&this.f.every(f=>f(r)));if(this.op==='update')l.forEach(r=>Object.assign(r,cp(this.p),r.version?{version:r.version+1}:{}));if(this.op==='delete'){T[this.t]=R.filter(r=>!l.includes(r));if(this.t==='accords_video')T.videos=T.videos.filter(v=>!l.some(a=>a.joueur_id===v.joueur_id))}}
   const s=cp(l);return{data:this.u?(s[0]||null):this.t==='videos'?s.sort((a,b)=>b.id-a.id):s,error:null}}).then(ok,ko)}}
 const canal={on(){return canal},subscribe(){return canal}};
 window.supabase={createClient:()=>({from:t=>new Q(t),channel:()=>canal,removeChannel(){},
  rpc:async(n,a)=>{const v=T.videos.find(x=>x.id===a.vid);if(n==='lire_video'){if(v)v.lu=true;return{data:null,error:null}}Object.assign(v,{dessins:cp(a.traits),grille:cp(a.g),etape:a.prochaine,mot:a.un_mot,coach_id:'coach',repondu_le:il(0),lu:false});return{data:cp(v),error:null}},
  storage:{from:()=>({upload:async(c,f)=>{FIC[c]=f;return{data:{},error:null}},createSignedUrl:async c=>({data:{signedUrl:FIC[c]?URL.createObjectURL(FIC[c]):''},error:null}),remove:async l=>{l.forEach(c=>delete FIC[c]);return{data:l,error:null}},list:async j=>({data:Object.keys(FIC).filter(c=>c.startsWith(j+'/')).map(c=>({name:c.split('/')[1]})),error:null})})},
  auth:{onAuthStateChange(f){cb=f;setTimeout(()=>f('INITIAL_SESSION',{user:{id:qui}}),0)},signOut:async()=>DEMO.aller('lucas')}})};
 const D={T,
  aller(q){qui=q;fermer();quitter();if(q==='coach')V.ct='videos';demarrer({id:q}).then(()=>{if(q!=='coach'){V.tab='match';render(1)}});D.barre()},
  barre(){document.querySelectorAll('#demo button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.q===qui))},
  pret(){dire=()=>{};Object.values(demo().players).forEach(p=>T.joueurs.push({id:p.id,data:p,version:1}));T.partage[0].data={fred:demo().fred,custom:[]};
   document.body.insertAdjacentHTML('afterbegin',`<div id="demo"><span>Aperçu, tout est fictif. Tu es :</span><button data-q="lucas">Lucas, joueur</button><button data-q="coach">Coach</button></div>`);
   document.getElementById('demo').addEventListener('click',e=>{const b=e.target.closest('button');if(b)D.aller(b.dataset.q)});D.barre();
   // Une vidéo choisie sur l'appareil se lit vraiment ; les autres montrent l'action dessinée.
   const m=PLAtelier.monter;PLAtelier.monter=(el,v)=>m(el,v.url?v:Object.assign(v,{film:FILM}));
   const nf=ACT.vnouv;ACT.vnouv=()=>{nf();const n=document.querySelector('.vetroit .note span');if(n)n.textContent="Dans cet aperçu, ta vidéo reste sur ton appareil. Elle n'est envoyée nulle part."};
   V.tab='match';const en=ACT.entrer;ACT.entrer=v=>{en(v);V.tab='match';render(1)}}};
 return D})();
