
/* =====================================================================
   COMPTES, DONNÉES PARTAGÉES ET QUESTIONS AU COACH (Supabase)
   - Chaque personne se connecte avec son e-mail et son mot de passe.
   - Un compte se crée avec un code d'invitation donné par un coach (onglet « Accès »).
   - Le joueur ne voit que ses données ; les coachs voient celles de tous les joueurs.
   - « Question au coach » est disponible sur chaque écran du joueur.
   Réglages : fichier config.js (adresse et clé publique du projet Supabase).
   ===================================================================== */
const CFG=window.PL_CONFIG||{};
let SB=null,MOI=null,NOMS={},BASE={},BASEP=null,MSG=[],INV=[],tSync=null,enCours=false,encore=false,canal=null,alerteVue=0;
V.mode='accueil';V.auth='charge';V.err2='';V.lg={email:'',mdp:'',code:'',prenom:''};V.inv={role:'joueur',fonction:'Coach Académie',prenom:'',email:''};V.msg='';
IC.chat='<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>';
const eg=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const objet=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
// Fusion à trois : ce qui a changé de chaque côté depuis la dernière version commune est gardé.
function fusion(b,l,r){if(eg(l,b))return r;if(eg(r,b))return l;if(objet(l)&&objet(r)&&objet(b)){const o={};new Set([...Object.keys(l),...Object.keys(r)]).forEach(k=>{const v=fusion(b[k],l[k],r[k]);if(v!==undefined)o[k]=v});return o}return l}
function norme(id,p){const b=vide(id);p=objet(p)?p:{};return Object.assign(b,p,{id,profil:Object.assign(b.profil,p.profil),week:Object.assign(b.week,p.week),partage:Object.assign(b.partage,p.partage),radar:Object.assign(b.radar,p.radar),ig:Object.assign(b.ig,p.ig)})}
const quand=iso=>{const d=new Date(iso);return isNaN(d)?'':d.toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})};
const ECR=Object.fromEntries(NAV.map(n=>[n[0],n[2]]));
const partageDe=()=>({custom:S.custom||[],fred:S.fred,fredm:S.fredm||{}});
function poserPartage(r){const d=(r&&r.data)||{};if(Array.isArray(d.custom))S.custom=d.custom;if(objet(d.fred))S.fred=d.fred;if(objet(d.fredm))S.fredm=d.fredm;BASEP=JSON.stringify(partageDe())}
function poserJoueur(r){S.players[r.id]=norme(r.id,r.data);BASE[r.id]={s:JSON.stringify(S.players[r.id]),v:r.version}}
function occupe(b){document.querySelectorAll('#app button, #sur button').forEach(x=>x.disabled=b)}

/* ---------- Enregistrement ---------- */
window.PLsync=()=>{if(!SB||!MOI)return;clearTimeout(tSync);tSync=setTimeout(synchro,600)};
async function synchro(){if(!SB||!MOI)return;if(enCours){encore=true;return}enCours=true;let ok=true;
 try{const ids=MOI.role==='coach'?Object.keys(S.players):[MOI.id];
  for(const id of ids){const P=S.players[id];if(!P||!String(P.profil.prenom||'').trim())continue;const s=JSON.stringify(P),b=BASE[id];if(b&&b.s===s)continue;await ecrire(id,s)}
  if(MOI.role==='coach'){const ps=JSON.stringify(partageDe());if(ps!==BASEP){const{error}=await SB.from('partage').update({data:JSON.parse(ps)}).eq('id',1);if(error)throw error;BASEP=ps}}
 }catch(e){ok=false;console.error(e)}
 enCours=false;
 if(!ok&&Date.now()-alerteVue>30000){alerteVue=Date.now();toast("Connexion perdue : tes changements partiront dès qu'elle revient.")}
 if(encore){encore=false;synchro()}else if(!ok){clearTimeout(tSync);tSync=setTimeout(synchro,5000)}}
async function ecrire(id,s){let loc=JSON.parse(s),b=BASE[id];
 for(let k=0;k<4;k++){
  if(!b){const{data,error}=await SB.from('joueurs').insert({id,data:loc}).select('version').single();
   if(!error){BASE[id]={s:JSON.stringify(loc),v:data.version};reporte(id,s,loc);return}
   if(error.code!=='23505')throw error}
  else{const{data,error}=await SB.from('joueurs').update({data:loc}).eq('id',id).eq('version',b.v).select('version');
   if(error)throw error;
   if(data&&data.length){BASE[id]={s:JSON.stringify(loc),v:data[0].version};reporte(id,s,loc);return}}
  // Quelqu'un a enregistré entre-temps : on relit et on fusionne.
  const{data:r,error:e2}=await SB.from('joueurs').select('data,version').eq('id',id).single();if(e2)throw e2;
  const rem=norme(id,r.data);if(b)loc=fusion(JSON.parse(b.s),loc,rem);b={s:JSON.stringify(rem),v:r.version}}
 throw new Error('Conflit d\'enregistrement')}
function reporte(id,s,loc){const cur=S.players[id];if(!cur)return;const c=JSON.stringify(cur),l=JSON.stringify(loc);if(c===l||l===s)return;S.players[id]=c===s?loc:fusion(JSON.parse(s),cur,loc);if(!V.d)render()}
// Une modification arrive d'un autre appareil (le coach, ou le joueur sur son téléphone).
function distant(r){const b=BASE[r.id];if(b&&b.v>=r.version)return;const rem=norme(r.id,r.data),cur=S.players[r.id];
 if(MOI.role!=='coach'&&r.id!==MOI.id)return;
 S.players[r.id]=!cur||!b||JSON.stringify(cur)===b.s?rem:fusion(JSON.parse(b.s),cur,rem);
 BASE[r.id]={s:JSON.stringify(rem),v:r.version};if(!V.d)render()}

/* ---------- Connexion ---------- */
vAccueil=function(){const L=V.lg,a=V.auth;let h='';
 const f=(b,l,t,ac)=>`<label class="ch"><span>${l}</span><input data-b="V.lg.${b}" id="lg${b}" type="${t}" autocomplete="${ac}" ${t==='text'&&b==='code'?'autocapitalize="characters"':''} value="${esc(L[b])}"></label>`;
 if(a==='charge')h=`<p style="margin-top:22px;color:#DAD4C8">Connexion…</p>`;
 else if(a==='config')h=`<div class="carte" style="margin-top:22px;max-width:520px"><p>L'application n'est pas encore reliée à sa base de données. Renseigne le fichier config.js, comme expliqué dans le guide de mise en ligne.</p></div>`;
 else{const titre={login:'Connexion',signup:'Créer mon accès',oubli:'Mot de passe oublié',nouveau:'Nouveau mot de passe',attente:'Vérifie ta boîte mail'}[a]||'Connexion';let c='';
  if(a==='signup')c=`<p class="mu pt">Ton code t'a été donné par l'Académie.</p>${f('code',"Code d'invitation",'text','off')}${f('prenom','Prénom','text','given-name')}${f('email','Adresse e-mail','email','email')}${f('mdp','Mot de passe (8 caractères au moins)','password','new-password')}<p class="mu pt" style="margin-top:12px">Ce que tu écris dans l'application est visible par tes coachs de l'Académie, sauf ce que tu choisis de garder pour toi.</p><div class="li wrap" style="margin-top:16px">${bt('inscription','Créer mon accès','','check')}<button class="lien" data-a="auth" data-v="login">J'ai déjà un accès</button></div>`;
  else if(a==='oubli')c=`${f('email','Adresse e-mail','email','email')}<div class="li wrap" style="margin-top:16px">${bt('oubli','Recevoir un lien','','dr')}<button class="lien" data-a="auth" data-v="login">Retour</button></div>`;
  else if(a==='nouveau')c=`${f('mdp','Nouveau mot de passe (8 caractères au moins)','password','new-password')}<div class="li wrap" style="margin-top:16px">${bt('nouveaump','Enregistrer','','check')}</div>`;
  else if(a==='attente')c=`<p>Clique sur le lien reçu par e-mail pour activer ton accès, puis connecte-toi.</p><div style="margin-top:16px">${bt('auth','Me connecter','','dr','data-v="login"')}</div>`;
  else c=`${f('email','Adresse e-mail','email','email')}${f('mdp','Mot de passe','password','current-password')}<div class="li wrap" style="margin-top:16px">${bt('connexion','Me connecter','','dr')}</div><div class="li wrap" style="margin-top:12px;gap:18px"><button class="lien" data-a="auth" data-v="signup">J'ai un code d'invitation</button><button class="lien" data-a="auth" data-v="oubli">Mot de passe oublié</button></div>`;
  h=`<div class="carte" style="margin-top:22px;max-width:460px"><h2 style="margin-bottom:12px">${titre}</h2>${c}${V.err2?`<p class="note" role="alert">${ic('alert')}<span>${esc(V.err2)}</span></p>`:''}</div>`}
 return`<main class="acc" style="background-image:url('${IMG.hall}')"><div class="in"><img class="logo" src="${LOGO}" alt="Frédéric Fauthoux Basket Academy"><h1>Deviens acteur de ta progression.</h1><p class="sig">FFBA Player Lab</p>${h}</div></main>`};
const retour=()=>location.origin+location.pathname;
ACT.auth=v=>{V.auth=v;V.err2='';render(1)};
ACT.connexion=async()=>{const L=V.lg;V.err2='';if(!L.email.trim()||!L.mdp){V.err2='Indique ton e-mail et ton mot de passe.';return render()}
 occupe(true);const{error}=await SB.auth.signInWithPassword({email:L.email.trim(),password:L.mdp});occupe(false);
 if(error){V.err2=/confirm/i.test(error.message)?"Ton adresse n'est pas encore confirmée : clique sur le lien reçu par e-mail.":'E-mail ou mot de passe incorrect.';render()}};
ACT.inscription=async()=>{const L=V.lg,code=L.code.trim().toUpperCase();V.err2='';
 if(!code||!L.prenom.trim()||!L.email.trim())V.err2='Remplis tous les champs.';else if(L.mdp.length<8)V.err2='Choisis un mot de passe de 8 caractères au moins.';
 if(V.err2)return render();
 occupe(true);const{data:ok,error:e1}=await SB.rpc('verifier_code',{c:code,mail:L.email.trim()});
 if(e1||!ok){occupe(false);V.err2="Ce code n'est pas valable : il a déjà servi, ou il est réservé à une autre adresse e-mail.";return render()}
 const{data,error}=await SB.auth.signUp({email:L.email.trim(),password:L.mdp,options:{data:{code,prenom:L.prenom.trim()},emailRedirectTo:retour()}});occupe(false);
 if(error){const m=(error.code||'')+' '+error.message;V.err2=/registered|exists/i.test(m)?'Cette adresse a déjà un accès : connecte-toi.':/email_address_invalid|email.*invalid/i.test(m)?"Cette adresse e-mail n'est pas acceptée. Vérifie-la, ou utilise une autre adresse.":/weak_password|password/i.test(m)?'Ce mot de passe est trop simple : choisis-en un plus long.':/rate|too many/i.test(m)?'Trop de tentatives : attends quelques minutes puis réessaie.':"L'accès n'a pas pu être créé. Réessaie dans un instant.";return render()}
 if(!data.session){V.auth='attente';render(1)}};
ACT.oubli=async()=>{const e=V.lg.email.trim();V.err2='';if(!e){V.err2='Indique ton adresse e-mail.';return render()}
 occupe(true);await SB.auth.resetPasswordForEmail(e,{redirectTo:retour()});occupe(false);toast('Si un accès existe pour cette adresse, un lien vient de partir.');V.auth='login';render(1)};
ACT.nouveaump=async()=>{V.err2='';if(V.lg.mdp.length<8){V.err2='Choisis un mot de passe de 8 caractères au moins.';return render()}
 occupe(true);const{data,error}=await SB.auth.updateUser({password:V.lg.mdp});occupe(false);
 if(error){V.err2="Le mot de passe n'a pas été changé. Redemande un lien.";return render()}
 toast('Mot de passe changé.');V.lg.mdp='';if(data&&data.user)demarrer(data.user,true)};
document.addEventListener('keydown',ev=>{if(ev.key!=='Enter'||V.mode!=='accueil'||!ev.target.id||!ev.target.id.startsWith('lg'))return;ev.preventDefault();const a={login:'connexion',signup:'inscription',oubli:'oubli',nouveau:'nouveaump'}[V.auth||'login'];if(ACT[a])ACT[a]()});
ACT.sortir=()=>{ffin();confirmer('Te déconnecter ?','Tu pourras revenir avec ton e-mail et ton mot de passe.','deco','Me déconnecter')};
ACT.deco=async()=>{fermer();clearTimeout(tSync);await synchro();await SB.auth.signOut()};
function quitter(){MOI=null;NOMS={};BASE={};BASEP=null;MSG=[];INV=[];if(canal){SB.removeChannel(canal);canal=null}S={v:1,cur:null,custom:[],players:{},fred:demo().fred};libre();fermer();V.mode='accueil';V.pid=null;V.role=null;V.sub=null;V.ct=null;V.o=null;V.msg='';V.lg={email:'',mdp:'',code:'',prenom:''};V.auth='login';render(1)}

async function demarrer(u,force){if(MOI&&MOI.id===u.id&&!force)return;V.auth='charge';V.err2='';render(1);
 try{
  const{data:pr,error}=await SB.from('profils').select('*').eq('id',u.id).maybeSingle();
  if(error)throw error;
  if(!pr){await SB.auth.signOut();V.err2="Ce compte n'est relié à aucun accès de l'Académie.";V.auth='login';return render(1)}
  MOI=pr;
  const[ps,pa,js]=await Promise.all([SB.from('profils').select('id,prenom,role,fonction'),SB.from('partage').select('data').eq('id',1).maybeSingle(),pr.role==='coach'?SB.from('joueurs').select('id,data,version'):SB.from('joueurs').select('id,data,version').eq('id',u.id)]);
  NOMS={};(ps.data||[]).forEach(p=>NOMS[p.id]=p);poserPartage(pa.data);
  S.players={};BASE={};(js.data||[]).forEach(poserJoueur);
  await chargerMsgs();ecouter();
 }catch(e){console.error(e);MOI=null;V.auth='login';V.err2="La connexion à la base de données a échoué. Réessaie dans un instant.";return render(1)}
 V.lg.mdp='';
 if(MOI.role==='coach'){V.mode='coach';V.role=MOI.fonction==='Coach de club'?'Coach de club':(MOI.prenom||MOI.fonction||'Coach');V.pid=null;V.sub=null;V.ct=V.ct||'joueurs';if(V.ct==='acces')await chargerInv();render(1)}
 else if(S.players[MOI.id]&&String(S.players[MOI.id].profil.prenom||'').trim())ACT.entrer(MOI.id);
 else{const n=vide(MOI.id);n.profil.prenom=MOI.prenom||'';S.players[MOI.id]=n;S.cur=MOI.id;V.mode='joueur';V.tab='profil';V.edit=true;V.neuf=true;V.etape=0;V.err='';V.d=JSON.parse(JSON.stringify(n.profil));render(1)}}
// Un nouveau joueur doit finir son profil : « Annuler » ne le fait pas sortir.
{const o=ACT.annuler;ACT.annuler=()=>{if(V.neuf&&MOI&&MOI.role==='joueur'){toast('Complète ton profil pour accéder à ton programme.');return}o()}}

/* ---------- Questions au coach ---------- */
async function chargerMsgs(){let q=SB.from('messages').select('*').order('created_at',{ascending:true}).limit(2000);if(MOI.role!=='coach')q=q.eq('joueur_id',MOI.id);const{data,error}=await q;if(error)throw error;MSG=data||[]}
function ecouter(){if(canal)SB.removeChannel(canal);
 canal=SB.channel('pl-'+MOI.id)
  .on('postgres_changes',{event:'*',schema:'public',table:'messages'},p=>{const m=p.new;if(!m||!m.id)return;const i=MSG.findIndex(x=>x.id===m.id);if(i>=0)MSG[i]=m;else{MSG.push(m);MSG.sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at))}rafraichir()})
  .on('postgres_changes',{event:'*',schema:'public',table:'joueurs'},p=>{if(p.new&&p.new.id)distant(p.new)})
  .on('postgres_changes',{event:'UPDATE',schema:'public',table:'partage'},p=>{if(!p.new||JSON.stringify(partageDe())!==BASEP)return;poserPartage(p.new);if(!V.d)render()})
  .subscribe()}
function nonLus(jid){if(!MOI)return 0;return MSG.filter(m=>m.auteur_id!==MOI.id&&!m.lu&&(MOI.role==='coach'?m.auteur_id===m.joueur_id&&(!jid||m.joueur_id===jid):true)).length}
const nomDe=m=>m.auteur_id===MOI.id?'Toi':m.auteur_id===m.joueur_id?((S.players[m.joueur_id]||{profil:{}}).profil.prenom||(NOMS[m.auteur_id]||{}).prenom||'Joueur'):((NOMS[m.auteur_id]||{}).prenom||'Coach');
// Les coachs à qui un joueur peut adresser sa question (par fonction).
const DEST_FONCTIONS=['Coach Académie','Direction'];
function coachsDest(){return Object.values(NOMS).filter(p=>p.role==='coach'&&DEST_FONCTIONS.includes(p.fonction)).sort((a,b)=>(a.prenom||'').localeCompare(b.prenom||'','fr'))}
const pourQui=m=>m.pour?(m.pour===MOI.id?'toi':((NOMS[m.pour]||{}).prenom||'un coach')):'';
function destActuel(){const l=coachsDest();if(!l.length)return null;if(l.length===1)return l[0].id;if(V.dest==='tous')return null;if(V.dest&&l.some(c=>c.id===V.dest))return V.dest;
 const d=[...MSG].reverse().find(m=>m.auteur_id===MOI.id&&m.pour&&l.some(c=>c.id===m.pour));return d?d.pour:null}
function choixDest(){const l=coachsDest();if(!l.length)return'';if(l.length===1)return`<p class="mu pt" style="margin-top:6px">Ta question part à ${esc(l[0].prenom||'ton coach')}.</p>`;const d=destActuel()||'tous';
 return`<div class="ch" style="margin-top:14px"><span>À qui veux-tu écrire ?</span><div class="chips">${l.map(c=>[c.id,c.prenom||'Coach']).concat([['tous','Tous mes coachs']]).map(([k,n])=>`<button class="chip ${d===k?'on':''}" aria-pressed="${d===k}" data-a="dest" data-v="${esc(k)}">${esc(n)}</button>`).join('')}</div></div>`}
ACT.dest=v=>{V.dest=v;rafraichir()};
function fil(jid){const l=MSG.filter(m=>m.joueur_id===jid);
 if(!l.length)return`<p class="mu">${MOI.role==='coach'?"Pas encore de question de ce joueur.":"Pose ta première question : tes coachs la voient dans leur espace et te répondent ici."}</p>`;
 return`<div class="fil">${l.map(m=>`<div class="bul2 ${m.auteur_id===MOI.id?'moi':''}"><p class="qui2">${esc(nomDe(m))}${m.pour?' → '+esc(pourQui(m)):''} · ${esc(quand(m.created_at))}${m.ecran?' · depuis '+esc(m.ecran):''}</p><p>${esc(m.texte)}</p></div>`).join('')}</div>`}
const fQuestions=()=>feuille('Mes questions au coach',`${fil(MOI.id)}${choixDest()}<label class="ch" style="margin-top:16px"><span>Ta question</span><textarea id="msgtxt" data-b="V.msg" maxlength="2000" placeholder="Écris ta question à tes coachs">${esc(V.msg)}</textarea></label>${V.ecr?`<p class="mu pt" style="margin-top:6px">Envoyée depuis : ${esc(V.ecr)}</p>`:''}<div class="li wrap" style="margin-top:12px">${bt('envoyer','Envoyer','','dr')}</div>`);
function basFil(){const f=document.querySelector('#sur .fil, #app .fil');if(f&&f.lastElementChild)f.lastElementChild.scrollIntoView({block:'nearest'})}
ACT.questions=()=>{ffin();V.ecr=V.mode==='joueur'?(ECR[V.tab]||''):'';ouvrir(fQuestions);marquerLu();setTimeout(basFil,0)};
ACT.envoyer=async()=>{const t=String(V.msg||'').trim();if(!t)return toast(MOI.role==='coach'?'Écris ta réponse.':'Écris ta question.');
 const jid=MOI.role==='coach'?V.pid:MOI.id;if(!jid)return;occupe(true);
 const{data,error}=await SB.from('messages').insert({joueur_id:jid,auteur_id:MOI.id,texte:t,ecran:MOI.role==='coach'?null:(V.ecr||null),...(MOI.role==='coach'?{}:{pour:destActuel()})}).select().single();occupe(false);
 if(error)return toast("Le message n'est pas parti. Réessaie.");
 if(!MSG.some(x=>x.id===data.id))MSG.push(data);V.msg='';toast(MOI.role==='coach'?'Réponse envoyée.':(data.pour?'Question envoyée à '+((NOMS[data.pour]||{}).prenom||'ton coach')+'.':'Question envoyée à tes coachs.'));rafraichir();setTimeout(basFil,0)};
async function marquerLu(){if(!MOI)return;let ids;
 if(MOI.role==='coach'){if(V.mode!=='coach'||!V.pid||V.sub!=='questions')return;ids=MSG.filter(m=>m.joueur_id===V.pid&&m.auteur_id===m.joueur_id&&!m.lu).map(m=>m.id)}
 else{if(V.sur!==fQuestions)return;ids=MSG.filter(m=>m.auteur_id!==MOI.id&&!m.lu).map(m=>m.id)}
 if(!ids.length)return;MSG.forEach(m=>{if(ids.includes(m.id))m.lu=true});render();await SB.from('messages').update({lu:true}).in('id',ids)}
function rafraichir(){if(!MOI)return;if(V.sur===fQuestions){const t=document.getElementById('msgtxt'),p=t&&document.activeElement===t?t.selectionStart:null;ouvrir(fQuestions);if(p!==null){const n=document.getElementById('msgtxt');n.focus({preventScroll:true});n.setSelectionRange(p,p)}}if(!V.d)render();marquerLu()}
// Le bouton « Question au coach », présent sur chaque écran du joueur.
{const c0=cadre;cadre=h=>{if(!MOI||V.neuf)return c0(h);const n=nonLus();return c0(h)+`<button class="qfab" data-a="questions" aria-label="Poser une question à mon coach${n?`, ${n} réponse${n>1?'s':''} non lue${n>1?'s':''}`:''}">${ic('chat')}<span>Question au coach</span>${n?`<b>${n}</b>`:''}</button>`}}

/* ---------- Espace coach : questions et accès ---------- */
function qLab(){const n=nonLus();return'Questions'+(n?` (${n})`:'')}
const dern=id=>{const l=MSG.filter(m=>m.joueur_id===id);return l.length?Date.parse(l[l.length-1].created_at):0};
const pourMoi=id=>MSG.some(m=>m.joueur_id===id&&m.auteur_id===m.joueur_id&&!m.lu&&m.pour===MOI.id);
function vBoite(){const ids=[...new Set(MSG.map(m=>m.joueur_id))].sort((a,b)=>(pourMoi(b)-pourMoi(a))||(dern(b)-dern(a)));
 return`<h1 style="margin:10px 0 16px">Questions des joueurs</h1>${ids.length?'':`<div class="carte"><p>Aucune question pour l'instant. Les joueurs posent leurs questions depuis n'importe quel écran de leur application.</p></div>`}<div class="cols d">${ids.map(id=>{const l=MSG.filter(m=>m.joueur_id===id),d=l[l.length-1],n=nonLus(id),p=S.players[id];
  return`<button class="carte" style="width:100%;text-align:left" data-a="voirq" data-v="${esc(id)}"><div class="li ent"><h3>${esc(p?p.profil.prenom:(NOMS[id]||{}).prenom||'Joueur')}</h3><span class="li" style="gap:6px">${pourMoi(id)?'<span class="tag">Pour toi</span>':''}${n?`<span class="tag">${n} nouvelle${n>1?'s':''}</span>`:''}</span></div><p class="mu pt" style="margin-top:6px">${esc(nomDe(d))}${d.pour?' → '+esc(pourQui(d)):''} · ${esc(quand(d.created_at))}${d.ecran?' · depuis '+esc(d.ecran):''}</p><p style="margin-top:6px">${esc(d.texte.length>160?d.texte.slice(0,160)+'…':d.texte)}</p></button>`}).join('')}</div>`}
ACT.voirq=v=>{if(!S.players[v])return toast("Ce joueur n'a pas encore rempli son profil.");V.pid=v;V.sub='questions';V.o=null;V.msg='';render(1);marquerLu();setTimeout(basFil,0)};
function cQuestions(P){return`<section class="bloc"><h2>Questions de ${esc(P.profil.prenom)}</h2><div class="carte">${fil(P.id)}<label class="ch" style="margin-top:16px"><span>Ta réponse</span><textarea id="msgtxt" data-b="V.msg" maxlength="2000" placeholder="Réponds au joueur">${esc(V.msg)}</textarea></label><div class="li wrap" style="margin-top:12px">${bt('envoyer','Envoyer','','dr')}</div></div></section>`}
{const o=ACT.csub;ACT.csub=v=>{V.msg='';o(v);marquerLu();if(v==='questions')setTimeout(basFil,0)}}
{const o=ACT.pid;ACT.pid=v=>{V.msg='';o(v)}}
{const o=ACT.ct;ACT.ct=async v=>{o(v);if(v==='acces'){await chargerInv();render()}}}
async function chargerInv(){const[a,b]=await Promise.all([SB.from('invitations').select('*').order('created_at',{ascending:false}),SB.from('profils').select('id,prenom,role,fonction')]);INV=a.data||[];(b.data||[]).forEach(p=>NOMS[p.id]=p)}
function vAcces(){const I=V.inv;
 return`<h1 style="margin:10px 0 16px">Accès</h1><section class="carte"><h3>Créer un code d'invitation</h3><p class="mu pt" style="margin-top:6px">Un code sert une seule fois. La personne ouvre l'application, choisit « J'ai un code d'invitation » et crée son mot de passe.</p><div class="ch" style="margin-top:12px"><span>Pour</span>${seg('V.inv.role',[['joueur','Un académicien'],['coach','Un coach']],{l:'Pour qui'})}</div>${I.role==='coach'?chp('V.inv.fonction','Fonction',{opt:['Coach Académie','Direction','Coach de club']}):''}<div class="cols d">${chp('V.inv.prenom','Prénom (facultatif)',{max:40})}${chp('V.inv.email','E-mail (facultatif)',{type:'email',max:120,aide:'réserve le code à cette adresse'})}</div><div style="margin-top:14px">${bt('creercode','Créer le code','','plus')}</div></section>
 <section class="bloc"><h2>Codes créés</h2>${INV.length?INV.map(i=>`<div class="carte li wrap"><div class="g"><b style="font:800 20px var(--t);letter-spacing:.06em">${esc(i.code)}</b><p class="mu pt">${i.role==='coach'?esc(i.fonction||'Coach'):'Académicien'}${i.prenom?' · '+esc(i.prenom):''}${i.email?' · '+esc(i.email):''}</p><p class="pt">${i.utilise_par||i.utilise_le?'Utilisé par '+esc(i.utilise_par?((NOMS[i.utilise_par]||{}).prenom||'un compte'):'un compte supprimé')+', le '+esc(quand(i.utilise_le)):'En attente'}</p></div>${i.utilise_par||i.utilise_le?'':`${bt('copiercode','Copier le message','l','',`data-v="${esc(i.code)}"`)}<button class="lien" data-a="supcode" data-v="${esc(i.code)}">Supprimer</button>`}</div>`).join(''):`<div class="carte"><p>Aucun code pour l'instant.</p></div>`}<p class="mu pt" style="margin-top:12px">Pour retirer un accès, supprime le compte dans Supabase, rubrique Authentication.</p></section>`}
ACT.creercode=async()=>{const I=V.inv,al='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint32Array(8));const code=[...r].map(x=>al[x%al.length]).join('');
 const e=I.email.trim();if(e&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return toast("Cette adresse e-mail n'a pas l'air complète.");
 occupe(true);const{data,error}=await SB.from('invitations').insert({code,role:I.role,fonction:I.role==='coach'?I.fonction:null,prenom:I.prenom.trim(),email:e||null,cree_par:MOI.id}).select().single();occupe(false);
 if(error)return toast("Le code n'a pas été créé. Réessaie.");INV.unshift(data);V.inv=Object.assign({},I,{prenom:'',email:''});render();toast('Code créé : '+code)};
ACT.copiercode=async v=>{const i=INV.find(x=>x.code===v);if(!i)return;const t=`Bonjour${i.prenom?' '+i.prenom:''}, voici ton accès au FFBA Player Lab. Ouvre ${retour()}, choisis « J'ai un code d'invitation » et saisis le code ${i.code}.`;
 try{await navigator.clipboard.writeText(t);toast('Message copié : colle-le dans un SMS ou un e-mail.')}catch(e){toast('Code à transmettre : '+i.code)}};
ACT.supcode=v=>confirmer('Supprimer ce code ?',"Il ne pourra plus servir à créer un accès.",'supcode2','Supprimer',v);
ACT.supcode2=async v=>{fermer();const{error}=await SB.from('invitations').delete().eq('code',v).is('utilise_par',null).is('utilise_le',null);if(error)return toast("Le code n'a pas été supprimé.");INV=INV.filter(x=>x.code!==v);render()};

/* ---------- Démarrage ---------- */
if(window.supabase&&CFG.url&&CFG.cle&&!/COLLE/.test(CFG.url+CFG.cle)){
 SB=window.supabase.createClient(CFG.url,CFG.cle);
 SB.auth.onAuthStateChange((ev,ses)=>{setTimeout(()=>{
  if(ev==='PASSWORD_RECOVERY'){V.auth='nouveau';V.mode='accueil';V.err2='';return render(1)}
  if(ev==='SIGNED_OUT')return quitter();
  if(ev==='INITIAL_SESSION'||ev==='SIGNED_IN'){if(V.auth==='nouveau')return;if(ses&&ses.user)demarrer(ses.user);else if(!MOI){V.auth='login';render(1)}}},0)});
 addEventListener('beforeunload',ev=>{if(MOI&&(enCours||tSync&&Object.keys(S.players).some(id=>BASE[id]&&JSON.stringify(S.players[id])!==BASE[id].s))){synchro();ev.preventDefault()}});
}else V.auth='config';
