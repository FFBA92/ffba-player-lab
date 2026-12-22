/* =====================================================================
   ANALYSE VIDÉO D'UNE ACTION
   Joueur : 1. il choisit une vidéo  2. il s'arrête sur l'action  3. il pose sa question.
   Les fichiers sont dans un espace privé (Supabase Storage, « videos ») et s'ouvrent par une adresse valable une heure.
   Coach de l'Académie : il regarde, ralentit, dessine, remplit la grille, écrit UNE prochaine étape et valide.
   Le joueur ne voit l'analyse qu'après la validation du coach.
   Base : supabase/2026-12-22-videos.sql. Lecteur : video-atelier.js. Ce fichier se charge après le script de index.html.
   ===================================================================== */
let VID=[],ACC=[],canalV=null,vidOk=false;
const VG=[['placement','Placement','Où il est, où il regarde'],['decision','Décision','Tirer, passer, pénétrer'],['geste','Geste','Appuis, ballon, finition']];
const VN={bien:"C'est bien",travail:'À travailler',nv:'Pas visible'};
const VQ=['Mon placement est bon ?',"J'ai fait le bon choix ?",'Mon geste est bon ?'];
const VMO=50,VSEC=30; // taille et durée maximales d'une vidéo
const VMAX=3; // vidéos en attente par joueur, pour ne pas noyer les coachs
Object.assign(IC,{film:'<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 10l6-3v10l-6-3z"/>'});
document.head.insertAdjacentHTML('beforeend',`<style>
.vap{width:100%;max-height:52vh;background:#0f0f0f;border-radius:var(--r);display:block;margin-top:16px}.vgr{padding:14px 0;border-top:1px solid var(--li)}.vgr:first-of-type{border-top:0;padding-top:0}
.vgr .sg{margin-top:8px}.vlig{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--li)}.vlig:last-child{border:0}
.vcoach{display:grid;gap:18px}@media(min-width:1000px){.vcoach{grid-template-columns:minmax(0,1.4fr) minmax(320px,1fr);align-items:start}}
.vlarge{max-width:1180px;margin:0 auto;padding:18px 16px 60px}
.vetroit{max-width:560px;margin:0 auto;padding:22px 16px 60px}
.vfl:focus-within{outline:3px solid var(--orf);outline-offset:2px}
</style>`);

const academie=()=>!!MOI&&MOI.role==='coach'&&MOI.fonction!=='Coach de club';
const vAttente=jid=>VID.filter(v=>!v.repondu_le&&(!jid||v.joueur_id===jid));
const vNouv=()=>VID.filter(v=>v.repondu_le&&!v.lu);
const vidLab=jid=>{const n=vAttente(jid).length;return'Vidéos'+(n?` (${n})`:'')};
const nomJ=id=>(S.players[id]||{profil:{}}).profil.prenom||(NOMS[id]||{}).prenom||'Joueur';
const lecteur=v=>`<div data-atelier="${v.id}"><p class="mu">La vidéo arrive…</p></div>`;
let lienVideo=async v=>{const{data,error}=await SB.storage.from('videos').createSignedUrl(v.chemin,3600);if(error)throw error;return data.signedUrl};
async function monterLecteur(n){const v=VID.find(x=>x.id===+n.dataset.atelier);if(!v)return;const co=V.sur===fAna,des=co?V.va.dessins:v.dessins;
 try{const url=await lienVideo(v);if(n.isConnected)PLAtelier.monter(n,{url,debut:+v.debut||0,dessins:des||[],edit:co})}
 catch(e){console.error(e);if(n.isConnected)n.innerHTML='<p class="note">La vidéo ne s\'ouvre pas. Vérifie ta connexion et réessaie.</p>'}}
// Le fichier d'abord, puis la ligne : on ne garde jamais une vidéo que l'appli ne montre plus.
async function effacerFichiers(l){if(!l.length)return;const{error}=await SB.storage.from('videos').remove(l);if(error)throw error}

/* ---------- Données ---------- */
async function chargerVid(){VID=[];ACC=[];vidOk=false;if(MOI.role==='coach'&&!academie())return;
 const[a,b]=await Promise.all([SB.from('videos').select('*').order('created_at',{ascending:false}).limit(1000),SB.from('accords_video').select('*')]);
 if(a.error||b.error){console.error(a.error||b.error);return}VID=a.data||[];ACC=b.data||[];vidOk=true}
const poserVid=v=>{const i=VID.findIndex(x=>x.id===v.id);if(i>=0)VID[i]=v;else VID.unshift(v)};
// Un souci avec les vidéos ne doit jamais empêcher quelqu'un de se connecter.
{const o=chargerMsgs;chargerMsgs=async()=>{await o();try{await chargerVid()}catch(e){console.error(e)}}}
{const o=ecouter;ecouter=()=>{o();if(canalV)SB.removeChannel(canalV);canalV=null;if(!vidOk)return;
 canalV=SB.channel('plv-'+MOI.id).on('postgres_changes',{event:'*',schema:'public',table:'videos'},p=>{
  if(p.eventType==='DELETE')VID=VID.filter(x=>x.id!==p.old.id);else{const av=VID.find(x=>x.id===p.new.id);poserVid(p.new);if(MOI.role==='joueur'&&p.new.repondu_le&&(!av||!av.repondu_le))toast("Ton coach a analysé ton action.")}
  if(V.sur===fVideos)ouvrir(fVideos);if(!V.d)render()}).subscribe()}}
{const o=quitter;quitter=()=>{if(canalV){SB.removeChannel(canalV);canalV=null}VID=[];ACC=[];vidOk=false;oublier();V.va=null;o()}}

const plein=(t,h)=>`<div class="plein" role="dialog" aria-modal="true" aria-label="${t}"><div class="barh"><b style="font:700 16px var(--t)">${t}</b><button class="x" data-a="fermer" aria-label="Fermer">${ic('x')}</button></div>${h}</div>`;
function montrer(f){if(V.sur)fermer();ouvrir(f);document.querySelectorAll('[data-atelier]').forEach(monterLecteur)}

/* ---------- Joueur ---------- */
const corpsVideos=()=>{if(!vidOk)return'<div class="vetroit"><p>Les vidéos ne sont pas disponibles pour le moment.</p></div>';const ok=ACC.some(a=>a.joueur_id===MOI.id),n=vAttente().length;
 return`<div class="vetroit">${!ok?`<div class="carte"><h2>Pas encore activé</h2><p style="margin-top:8px">Demande à ton coach d'activer la vidéo pour toi.</p></div>`:n>=VMAX?`<div class="carte"><p>${n} vidéos attendent ton coach. Tu pourras en envoyer une autre après sa réponse.</p></div>`:bt('vnouv','Envoyer une action','w','plus')}
 <div style="margin-top:20px">${VID.map(v=>`<button class="carte" style="width:100%" data-a="vvoir" data-v="${v.id}"><div class="li ent"><b>${esc(v.question)}</b>${ic('dr')}</div><p class="mu pt" style="margin-top:6px">${esc(quand(v.created_at))}</p><p style="margin-top:8px"><span class="tag ${v.repondu_le?'d':''}">${v.repondu_le?(v.lu?'Analyse du coach':'Nouvelle analyse'):'Ton coach va regarder'}</span></p></button>`).join('')||(ok?'<p class="mu">Aucune vidéo pour l\'instant.</p>':'')}</div></div>`};
const fVideos=()=>plein('Mes vidéos',corpsVideos());
ACT.videos=()=>{if(window.ffin)ffin();montrer(fVideos)};
function oublier(){if(V.vi&&V.vi.url)URL.revokeObjectURL(V.vi.url);V.vi=null}
const fNouv=()=>{const d=V.vi,e=d.n;let h;
 if(e===1)h=`<h1>Choisis ta vidéo</h1><p class="mu" style="margin-top:8px">Une seule action. 10 à 20 secondes.</p><label class="bt w vfl" style="margin-top:20px;cursor:pointer"><input type="file" class="vh" id="vfic" accept="video/*">${ic('film','s')}<span>Choisir une vidéo</span></label><p class="note">${ic('lock')}<span>Seuls toi et tes coachs de l'Académie la verrez.</span></p>`;
 else if(e===2)h=`<h1>Arrête-toi sur l'action</h1><video id="vap" class="vap" src="${d.url}#t=0.1" controls playsinline muted preload="auto"></video>`;
 else h=`<h1>Ta question</h1><div class="chips" style="margin-top:16px">${VQ.map((q,i)=>`<button class="chip ${d.q===q?'on':''}" data-a="vq" data-v="${i}" aria-pressed="${d.q===q}">${q}</button>`).join('')}</div>${chp('V.vi.q','Ou écris la tienne',{max:200})}`;
 return plein('Envoyer une action',`<div class="vetroit"><p class="cap" style="margin-bottom:8px">${e} sur 3</p>${h}${d.err?`<p class="note" role="alert">${ic('alert')}<span>${esc(d.err)}</span></p>`:''}<div class="li wrap" style="margin-top:22px">${e===1?'':bt('vsuite',d.envoi?'Envoi en cours…':e===3?'Envoyer à mon coach':"C'est ici",'',e===3?'dr':'check')}<button class="lien" data-a="vretour">Retour</button></div>${d.envoi?'<p class="mu pt" role="status" style="margin-top:10px">Garde l\'appli ouverte.</p>':''}</div>`)};
ACT.vnouv=()=>{oublier();V.vi={n:1,fic:null,url:'',debut:0,q:'',err:'',envoi:false};montrer(fNouv)};
ACT.vretour=()=>{const d=V.vi;if(d.envoi)return;d.err='';if(d.n===1)return montrer(fVideos);d.n--;montrer(fNouv)};
ACT.vq=v=>{V.vi.q=VQ[+v];V.vi.err='';montrer(fNouv)};
const extV=f=>({'video/mp4':'mp4','video/quicktime':'mov','video/webm':'webm'})[f.type]||null;
const dureeV=url=>new Promise((ok,ko)=>{const x=document.createElement('video');x.preload='metadata';x.muted=true;x.onloadedmetadata=()=>ok(x.duration);x.onerror=ko;setTimeout(ko,15000);x.src=url});
document.addEventListener('change',async ev=>{if(ev.target.id!=='vfic'||!ev.target.files[0]||!V.vi)return;const d=V.vi,f=ev.target.files[0];d.err='';
 if(!extV(f))d.err='Ce fichier ne marche pas ici. Choisis une vidéo MP4 ou MOV.';
 else if(f.size>VMO*1048576)d.err=`Vidéo trop lourde (${VMO} Mo maximum). Coupe-la autour de l'action.`;
 if(d.err)return montrer(fNouv);
 const url=URL.createObjectURL(f);let s;try{s=await dureeV(url)}catch(e){URL.revokeObjectURL(url);if(V.vi===d){d.err='Cette vidéo ne se lit pas sur ton appareil. Essaies-en une autre.';montrer(fNouv)}return}
 if(V.vi!==d)return URL.revokeObjectURL(url);
 if(isFinite(s)&&s>VSEC+1){URL.revokeObjectURL(url);d.err=`Vidéo trop longue (${VSEC} secondes maximum). Coupe-la autour de l'action.`;return montrer(fNouv)}
 if(d.url)URL.revokeObjectURL(d.url);d.fic=f;d.url=url;d.n=2;montrer(fNouv)});
ACT.vsuite=async()=>{const d=V.vi;if(d.envoi)return;d.err='';
 if(d.n===2){const x=document.getElementById('vap');d.debut=x?Math.max(0,Math.round(x.currentTime*10)/10):0;d.n=3;return montrer(fNouv)}
 const q=String(d.q||'').trim();if(q.length<3){d.err='Choisis ou écris une question.';return montrer(fNouv)}
 d.envoi=true;montrer(fNouv);occupe(true);const chemin=`${MOI.id}/${crypto.randomUUID()}.${extV(d.fic)}`;let ligne=null;
 try{const{error}=await SB.storage.from('videos').upload(chemin,d.fic,{contentType:d.fic.type,upsert:false});if(error)throw error;
  const r=await SB.from('videos').insert({joueur_id:MOI.id,chemin,debut:d.debut,question:q}).select().single();
  if(r.error){await effacerFichiers([chemin]).catch(console.error);throw r.error}ligne=r.data}catch(e){console.error(e)}
 occupe(false);d.envoi=false;
 if(!ligne){if(V.vi===d){d.err="L'envoi n'a pas marché. Vérifie ta connexion et réessaie. Si ça continue, supprime une ancienne vidéo.";if(V.sur===fNouv)montrer(fNouv)}return}
 poserVid(ligne);if(V.vi===d)oublier();render();montrer(fVideos);toast("C'est envoyé à ton coach.")};
const fVoir=()=>{const v=VID.find(x=>x.id===V.vv);if(!v)return plein('Mon action','<div class="vetroit"><p>Cette vidéo n\'existe plus.</p></div>');const c=(NOMS[v.coach_id]||{}).prenom;
 return plein('Mon action',`<div class="vetroit">${lecteur(v)}<h2 style="margin:18px 0 12px">${esc(v.question)}</h2>${v.repondu_le?`<div class="carte noir"><p class="cap">Ma prochaine étape</p><p class="gros" style="margin-bottom:0">${esc(v.etape)}</p></div><div class="carte">${VG.map(g=>`<div class="vlig"><span>${g[1]}</span><span class="tag ${(v.grille||{})[g[0]]==='bien'?'d':''}">${VN[(v.grille||{})[g[0]]]||''}</span></div>`).join('')}</div>${v.mot?`<div class="carte"><p>${esc(v.mot)}</p></div>`:''}<p class="mu pt" style="margin-top:10px">Analyse validée par ${esc(c||'ton coach')}, le ${esc(quand(v.repondu_le))}.</p>`:`<div class="carte"><p>Ton coach va regarder ton action.</p></div>`}<div class="li wrap" style="margin-top:18px">${bt('videos','Mes vidéos','l')}<button class="lien" data-a="vsup" data-v="${v.id}">Supprimer</button></div></div>`)};
ACT.vvoir=async v=>{V.vv=+v;const x=VID.find(y=>y.id===+v);montrer(fVoir);if(x&&x.repondu_le&&!x.lu){x.lu=true;render();await SB.rpc('lire_video',{vid:x.id})}};
ACT.vsup=v=>{fermer();confirmer('Supprimer cette vidéo ?',"La vidéo et l'analyse seront effacées pour toujours.",'vsup2','Supprimer',v)};
ACT.vsup2=async v=>{const x=VID.find(y=>y.id===+v);fermer();if(!x)return;try{await effacerFichiers([x.chemin]);const{error}=await SB.from('videos').delete().eq('id',x.id);if(error)throw error}catch(e){console.error(e);return toast("La vidéo n'a pas été supprimée. Réessaie.")}VID=VID.filter(x=>x.id!==+v);render();toast('Vidéo supprimée.')};
// Avec l'espace joueur simplifié (joueur.js), la vidéo est un volet de l'onglet « Coach ».
window.PL_VOLETS=window.PL_VOLETS||[];
PL_VOLETS.push({id:'video',nom:'Montrer une action',phrase:'Ta vidéo, ta question',icone:'film',place:'coach',vue:corpsVideos});
// Sans lui, l'entrée est dans « Mon match ». Tout bouton data-a="videos" ouvre l'espace vidéo.
function carteVideo(){if(!vidOk||NAV.some(n=>n[0]==='coach'))return'';const n=vNouv().length;return`<section class="bloc"><div class="carte li wrap"><div class="g"><h3>Montre une action à ton coach</h3>${n?`<p style="margin-top:6px"><span class="tag d">${n} nouvelle${n>1?'s':''} analyse${n>1?'s':''}</span></p>`:''}</div>${bt('videos',n?"Voir l'analyse":'Mes vidéos','','film')}</div></section>`}
{const o=vMatch;vMatch=()=>{const h=o();return V.d&&V.form==='match'?h:h.replace('<div class="in"><section','<div class="in">'+carteVideo()+'<section')}}

/* ---------- Coach ---------- */
const ligneV=(v,nom)=>`<button class="carte" style="width:100%" data-a="vana" data-v="${v.id}"><div class="li ent"><h3>${nom?esc(nomJ(v.joueur_id)):esc(v.question)}</h3><span class="tag ${v.repondu_le?'':'d'}">${v.repondu_le?'Validée':'À analyser'}</span></div>${nom?`<p style="margin-top:6px">${esc(v.question)}</p>`:''}<p class="mu pt" style="margin-top:6px">${esc(quand(v.created_at))}${v.repondu_le&&v.lu?' · lue par le joueur':''}</p></button>`;
const triV=l=>l.filter(v=>!v.repondu_le).reverse().concat(l.filter(v=>v.repondu_le));
function vVideos(){return`<h1 style="margin:10px 0 16px">Vidéos à analyser</h1>${!vidOk?'<div class="carte"><p>Les vidéos ne sont pas disponibles pour le moment.</p></div>':VID.length?`<div class="cols d">${triV(VID).map(v=>ligneV(v,1)).join('')}</div>`:`<div class="carte"><p>Aucune vidéo pour l'instant. Pour qu'un joueur puisse en envoyer, note l'accord de ses parents dans son suivi, onglet Vidéos.</p></div>`}`}
function cVideos(P){const a=ACC.find(x=>x.joueur_id===P.id),l=VID.filter(v=>v.joueur_id===P.id);
 return`<section class="bloc"><h2>Accord des parents</h2><div class="carte li wrap"><div class="g"><p>${a?`<b>Accord écrit reçu</b>, noté le ${esc(quand(a.recu_le))}.`:`Vérifie que l'accord signé couvre les vidéos, puis active l'envoi pour ${esc(P.profil.prenom)}.`}</p></div>${a?`<button class="lien" data-a="vretire" data-v="${esc(P.id)}">Retirer l'accord</button>`:bt('vaccord',"Accord vérifié, activer",'p','check',`data-v="${esc(P.id)}"`)}</div></section><section class="bloc"><h2>Ses actions</h2><div class="cols d">${triV(l).map(v=>ligneV(v)).join('')||'<p class="mu">Aucune vidéo.</p>'}</div></section>`}
ACT.vaccord=async v=>{occupe(true);const{data,error}=await SB.from('accords_video').insert({joueur_id:v,coach_id:MOI.id}).select().single();occupe(false);if(error)return toast("L'accord n'a pas été enregistré.");ACC.push(data);render();toast('Accord noté.')};
ACT.vretire=v=>confirmer("Retirer l'accord ?","Toutes ses vidéos et leurs analyses seront effacées pour toujours.",'vretire2','Retirer et effacer',v);
ACT.vretire2=async v=>{fermer();try{const{data:l,error:e1}=await SB.storage.from('videos').list(v,{limit:100});if(e1)throw e1;await effacerFichiers(l.map(f=>v+'/'+f.name));const{data,error}=await SB.from('accords_video').delete().eq('joueur_id',v).select();if(error||!data.length)throw error||new Error('Accord non retiré')}catch(e){console.error(e);return toast("L'accord n'a pas été retiré. Réessaie.")}ACC=ACC.filter(x=>x.joueur_id!==v);VID=VID.filter(x=>x.joueur_id!==v);render()};
const fAna=()=>{const v=VID.find(x=>x.id===V.vv),d=V.va;if(!v)return plein('Analyse','<div class="vetroit"><p>Cette vidéo a été supprimée.</p></div>');
 return plein('Analyser une action',`<div class="vlarge"><p class="cap">${esc(nomJ(v.joueur_id))} demande</p><h2 style="margin:2px 0 16px">${esc(v.question)}</h2><div class="vcoach"><div>${lecteur(v)}</div><div class="carte">${VG.map(g=>`<div class="vgr"><b>${g[1]}</b> <span class="mu pt">${g[2]}</span><div class="sg" role="group" aria-label="${g[1]}">${Object.entries(VN).map(([k,n])=>`<button data-a="vnote" data-k="${g[0]}" data-v="${k}" class="${d.g[g[0]]===k?'on':''}" aria-pressed="${d.g[g[0]]===k}">${n}</button>`).join('')}</div></div>`).join('')}${chp('V.va.etape','Sa prochaine étape',{max:200,aide:'une seule, courte'})}${chp('V.va.mot','Un mot au joueur',{long:1,max:600,aide:'facultatif'})}<div style="margin-top:16px">${bt('vvalid','Valider et envoyer','w','check')}</div></div></div></div>`)};
ACT.vana=v=>{const x=VID.find(y=>y.id===+v);if(!x)return;V.vv=x.id;V.va={g:Object.assign({},x.grille),etape:x.etape||'',mot:x.mot||'',dessins:JSON.parse(JSON.stringify(x.dessins||[]))};montrer(fAna)};
// Sans tout redessiner : la vidéo ne doit pas repartir au début à chaque appui.
ACT.vnote=(v,e)=>{V.va.g[e.dataset.k]=v;e.parentNode.querySelectorAll('button').forEach(b=>{const on=b===e;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})};
ACT.vvalid=async()=>{const d=V.va;if(VG.some(g=>!d.g[g[0]]))return toast('Remplis les trois lignes de la grille.');if(d.etape.trim().length<3)return toast('Écris sa prochaine étape.');
 occupe(true);const{data,error}=await SB.rpc('repondre_video',{vid:V.vv,g:d.g,prochaine:d.etape,un_mot:d.mot||null,traits:d.dessins.filter(x=>x.s.length)});occupe(false);
 if(error)return toast("L'analyse n'est pas partie. Réessaie.");poserVid(Array.isArray(data)?data[0]:data);V.va=null;fermer();render();toast('Analyse envoyée au joueur.')};
