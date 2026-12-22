/* Aperçu seulement : une fausse base en mémoire, des personnes et des vidéos fictives. Rien n'est envoyé. */
window.PL_CONFIG={url:'https://apercu.invalid',cle:'apercu'};
const DEMO=(()=>{const il=h=>new Date(Date.now()-h*36e5).toISOString();
 const T={profils:[{id:'lucas',role:'joueur',prenom:'Lucas'},{id:'ines',role:'joueur',prenom:'Inès'},{id:'adam',role:'joueur',prenom:'Adam'},{id:'coach',role:'coach',fonction:'Coach Académie',prenom:'Coach fictif'}],
 invitations:[],messages:[],joueurs:[],partage:[{id:1,data:{}}],
 accords_video:[{joueur_id:'lucas',coach_id:'coach',recu_le:il(300)},{joueur_id:'ines',coach_id:'coach',recu_le:il(280)}],
 videos:[
  {id:1,joueur_id:'lucas',src:'yt',ref:'apercu00001',debut:0,film:true,question:"J'ai fait le bon choix ?",created_at:il(50),coach_id:'coach',repondu_le:il(20),lu:false,grille:{placement:'bien',decision:'travail',geste:'bien'},etape:"Quand l'aide vient, cherche le coin.",mot:"Ton premier pas est très bon. Regarde le 11 : son défenseur vient sur toi, il est libre.",dessins:[{t:4,s:[{o:'cercle',p:[[1062,20],[1180,134]]},{o:'fleche',p:[[920,330],[1080,140]]}]}]},
  {id:2,joueur_id:'ines',src:'yt',ref:'apercu00002',debut:0,film:true,question:'Est-ce que je devais passer ?',created_at:il(5),coach_id:null,repondu_le:null,lu:false,grille:null,etape:null,mot:null,dessins:[]},
  {id:3,joueur_id:'ines',src:'yt',ref:'apercu00003',debut:84,question:'Mon placement est bon ?',created_at:il(2),coach_id:null,repondu_le:null,lu:false,grille:null,etape:null,mot:null}]};
 let cb,qui='lucas',sid=10;const cp=x=>x===undefined?x:JSON.parse(JSON.stringify(x));
 class Q{constructor(t){this.t=t;this.f=[];this.op='select'}select(){return this}order(){return this}limit(){return this}
  eq(k,v){this.f.push(r=>r[k]===v);return this}is(k,v){this.f.push(r=>(r[k]??null)===v);return this}in(k,l){this.f.push(r=>l.includes(r[k]));return this}
  insert(p){this.op='insert';this.p=p;return this}update(p){this.op='update';this.p=p;return this}delete(){this.op='delete';return this}single(){this.u=1;return this}maybeSingle(){this.u=1;return this}
  then(ok,ko){return Promise.resolve().then(()=>{const R=T[this.t];let l;
   if(this.op==='insert'){const n=Object.assign({id:++sid,created_at:il(0),recu_le:il(0),version:1,repondu_le:null,lu:false},cp(this.p));if(this.t==='videos'&&DEMO.fichier){n.fichier=DEMO.fichier;DEMO.fichier=null}R.push(n);l=[n]}
   else{const moi=r=>qui==='coach'||!r.joueur_id||r.joueur_id===qui;l=R.filter(r=>moi(r)&&this.f.every(f=>f(r)));if(this.op==='update')l.forEach(r=>Object.assign(r,cp(this.p),r.version?{version:r.version+1}:{}));if(this.op==='delete'){T[this.t]=R.filter(r=>!l.includes(r));if(this.t==='accords_video')T.videos=T.videos.filter(v=>!l.some(a=>a.joueur_id===v.joueur_id))}}
   // Les vidéos restent les mêmes objets, pour garder les dessins ; tout le reste est copié.
   const s=this.t==='videos'?l:cp(l);return{data:this.u?(s[0]||null):this.t==='videos'?s.slice().sort((a,b)=>b.id-a.id):s,error:null}}).then(ok,ko)}}
 const canal={on(){return canal},subscribe(){return canal}};
 window.supabase={createClient:()=>({from:t=>new Q(t),channel:()=>canal,removeChannel(){},
  rpc:async(n,a)=>{const v=T.videos.find(x=>x.id===a.vid);if(n==='lire_video'){if(v)v.lu=true;return{data:null,error:null}}Object.assign(v,{grille:cp(a.g),etape:a.prochaine,mot:a.un_mot,coach_id:'coach',repondu_le:il(0),lu:false});return{data:v,error:null}},
  auth:{onAuthStateChange(f){cb=f;setTimeout(()=>f('INITIAL_SESSION',{user:{id:qui}}),0)},signOut:async()=>DEMO.aller('lucas')}})};
 const D={fichier:null,T,
  aller(q){qui=q;fermer();quitter();if(q==='coach')V.ct='videos';demarrer({id:q}).then(()=>{if(q!=='coach'){V.tab='match';render(1)}});D.barre()},
  barre(){document.querySelectorAll('#demo button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.q===qui))},
  pret(){dire=()=>{};Object.values(demo().players).forEach(p=>T.joueurs.push({id:p.id,data:p,version:1}));T.partage[0].data={fred:demo().fred,custom:[]};
   document.body.insertAdjacentHTML('afterbegin',`<div id="demo"><span>Aperçu, tout est fictif. Tu es :</span><button data-q="lucas">Lucas, joueur</button><button data-q="coach">Coach</button></div>`);
   document.getElementById('demo').addEventListener('click',e=>{const b=e.target.closest('button');if(b)D.aller(b.dataset.q)});D.barre();
   // Un lien réel ne peut pas s'afficher dans l'aperçu ; une vidéo choisie sur l'appareil, oui.
   const o=lecteur;lecteur=v=>PLAtelier.pour(v)?o(v):`<div class="vlec" style="display:grid;place-items:center;color:#fff;text-align:center;padding:20px"><p>Dans la vraie appli, la vidéo ${v.src==='drive'?'Google Drive':'YouTube'} s'affiche ici, à ${mmss(v.debut)}.</p></div><p class="mu pt" style="margin-top:10px">Avec un simple lien : ralenti possible sur YouTube, mais pas de dessin ni d'image par image.</p>`;
   const f=fNouv;fNouv=()=>V.vi.n!==1?f():f().replace('<div class="li wrap" style="margin-top:22px">',`<div class="carte" style="margin-top:18px"><p><b>Ou essaie avec une vidéo de ton appareil</b></p><p class="mu pt">Dans cet aperçu, elle reste sur ton appareil et n'est envoyée nulle part.</p><input type="file" id="dfic" accept="video/*" aria-label="Choisir une vidéo" style="margin-top:10px;max-width:100%"></div><div class="li wrap" style="margin-top:22px">`);
   document.addEventListener('change',e=>{if(e.target.id!=='dfic'||!e.target.files[0])return;D.fichier=URL.createObjectURL(e.target.files[0]);Object.assign(V.vi,{src:'yt',ref:'apercu-local',n:2});montrer(fNouv)});
   const nv=ACT.vnouv;ACT.vnouv=()=>{D.fichier=null;nv()};V.tab='match';const en=ACT.entrer;ACT.entrer=v=>{en(v);V.tab='match';render(1)}}};
 return D})();
