/* =====================================================================
   FFBA PLAYER LAB · CE QUE LE JOUEUR GARDE POUR LUI
   Tout ce qui est dans la fiche du joueur (P, table « joueurs ») arrive sur l'appareil des coachs,
   même si l'écran le cache. Ce qui est privé va donc ici, dans la table « prive » :
   les règles de la base la réservent au joueur (voir supabase/2026-12-22-prive.sql).

   Pour un autre volet :
     PRIVE.pret()                 vrai quand les données privées sont lues ; ne rien afficher ni écrire avant
     PRIVE.d.cle                  lire
     PRIVE.changer(d=>{d.cle=…})  modifier et enregistrer tout de suite ; renvoie une promesse vraie si c'est gardé
     PRIVE.plusTard()             enregistrer dans un instant, après une saisie directe dans PRIVE.d
     PRIVE.lire()                 relire ; prévient PRIVE.apres
   Pour montrer une page au coach, on en COPIE le contenu dans P ; pour la cacher, on retire la copie.

   Contenu actuel : mot, routine, reussites (préparation mentale) et ig (carnet Inner Game).
   ===================================================================== */
const PRIVE={d:null,base:null,id:null,ko:false,apres:[],t:null,file:Promise.resolve(),
 neuf(d){d=objet(d)?d:{};const g=objet(d.ig)?d.ig:{};return Object.assign({},d,{mot:String(d.mot||''),routine:Array.isArray(d.routine)?d.routine:[],reussites:Array.isArray(d.reussites)?d.reussites:[],ig:Object.assign({},g,{days:objet(g.days)?g.days:{},quests:Array.isArray(g.quests)?g.quests:[]})})},
 qui(){return SB?(MOI&&MOI.role==='joueur'?MOI.id:null):(V.mode==='joueur'?S.cur:null)},
 pret(){return!!this.d&&this.id!==null&&this.id===this.qui()},
 vider(){clearTimeout(this.t);this.t=null;this.d=this.base=this.id=null;this.ko=false},
 enAttente(){return this.pret()&&JSON.stringify(this.d)!==this.base},
 async chercher(id){const{data,error}=await SB.from('prive').select('data').eq('id',id).maybeSingle();if(error)throw error;return this.neuf(data&&data.data)},
 // Reprend ce qui a changé ici depuis la dernière lecture, et ce qui a changé sur un autre appareil.
 poser(id,r){this.d=this.pret()&&this.base?fusion(JSON.parse(this.base),this.d,r):r;this.base=JSON.stringify(r);this.id=id;this.ko=false},
 lire(){return this.enfile(async()=>{const id=this.qui();if(!id)return false;
   try{if(SB){const r=await this.chercher(id);if(this.qui()!==id)return false;this.poser(id,r)}else if(!this.pret())this.poser(id,this.neuf())}
   catch(e){console.error(e);if(this.qui()===id)this.ko=true;this.apres.forEach(f=>f());return false}
   this.reprendre();this.apres.forEach(f=>f());return true})},
 // Anciennes notes encore rangées dans la fiche : on les met à l'abri, puis on les retire de la fiche.
 async reprendre(){const P=S.players[this.id],cles=['days','quests','repere','prive','pin','motcle','routine','selftalk'];if(!P||!objet(P.ig)||!cles.some(k=>k in P.ig))return;const id=this.id,a={};
  cles.forEach(k=>{const v=P.ig[k];if(k in P.ig&&v&&(!objet(v)||Object.keys(v).length)&&(!Array.isArray(v)||v.length))a[k]=v});
  const ok=!Object.keys(a).length||await this.changer(d=>{Object.keys(a).forEach(k=>{const x=d.ig[k];if(k==='days')d.ig.days=Object.assign({},a.days,x);else if(k==='quests'?!x.length:!x)d.ig[k]=a[k]})});
  const Q=S.players[id];if(!ok||!Q||this.id!==id)return;cles.forEach(k=>delete Q.ig[k]);garder()},
 enfile(f){const p=this.file.then(f);this.file=p.catch(()=>{});return p},
 changer(fn){if(!this.pret())return Promise.resolve(false);fn(this.d);return this.envoyer()},
 plusTard(){clearTimeout(this.t);this.t=setTimeout(()=>this.envoyer(),800)},
 envoyer(){clearTimeout(this.t);this.t=null;garder();return this.enfile(async()=>{if(!this.enAttente())return this.pret();const id=this.id;
   if(!SB){this.base=JSON.stringify(this.d);return true}
   try{const r=await this.chercher(id);if(this.id!==id)return false;const n=fusion(JSON.parse(this.base),JSON.parse(JSON.stringify(this.d)),r),avant=JSON.stringify(this.d);
    const{error}=await SB.from('prive').upsert({id,data:n});if(error)throw error;if(this.id!==id)return true;
    this.d=JSON.stringify(this.d)===avant?JSON.parse(JSON.stringify(n)):fusion(JSON.parse(avant),this.d,n);this.base=JSON.stringify(n);garder();if(this.enAttente())this.plusTard();return true}
   catch(e){console.error(e);if(this.id===id){clearTimeout(this.t);this.t=setTimeout(()=>this.envoyer(),5000)}return false}})}
};
// Carnet Inner Game. Tant que les données ne sont pas lues, on montre un carnet vide et rien n'est écrit.
function IG(){return PRIVE.pret()?PRIVE.d.ig:PRIVE.neuf().ig}
// Copie pour les coachs : seulement ce que le joueur a coché. Décocher retire la copie.
function PLvu(){const id=PRIVE.id;if(!PRIVE.pret()||!S.players[id])return;const p=S.players[id].ig,c=p.part||{},g=IG(),q=g.quests[g.quests.length-1];
 p.vu={repere:c.repere?g.repere||'':null,jours:c.jours?ig14():null,quest:c.quest&&q?q:null}}
{const o=quitter;quitter=function(){PRIVE.vider();o()}}
{const o=ACT.entrer;ACT.entrer=(...a)=>{o(...a);PRIVE.lire()}}
{const o=ACT.tab;ACT.tab=(v,e)=>{o(v,e);if(v==='inner'||v==='mental')PRIVE.lire()}}
// Avant de se déconnecter, on enregistre ce qui attend. Sans réseau, on n'attend pas plus de quatre secondes.
{const o=ACT.deco;ACT.deco=async()=>{if(PRIVE.enAttente())await Promise.race([PRIVE.envoyer(),new Promise(r=>setTimeout(r,4000))]);return o()}}
addEventListener('beforeunload',ev=>{if(SB&&PRIVE.enAttente()){PRIVE.envoyer();ev.preventDefault()}});
PRIVE.apres.push(()=>{if((V.tab==='inner'||V.tab==='mental')&&V.mode==='joueur'&&!V.sur&&!V.d&&!V.igo)render()});
