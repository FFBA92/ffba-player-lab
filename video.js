/* =====================================================================
   ANALYSE VIDÉO D'UNE ACTION
   Joueur : 1. il colle un lien  2. il donne le moment  3. il pose sa question.
   Coach de l'Académie : il regarde, remplit la grille, écrit UNE prochaine étape et valide.
   Le joueur ne voit l'analyse qu'après la validation du coach.
   Base : supabase/2026-12-22-videos.sql. Ce fichier se charge après le script de index.html.
   ===================================================================== */
let VID=[],ACC=[],canalV=null,vidOk=false;
const VG=[['placement','Placement','Où il est, où il regarde'],['decision','Décision','Tirer, passer, pénétrer'],['geste','Geste','Appuis, ballon, finition']];
const VN={bien:"C'est bien",travail:'À travailler',nv:'Pas visible'};
const VQ=['Mon placement est bon ?',"J'ai fait le bon choix ?",'Mon geste est bon ?'];
const VMAX=3; // vidéos en attente par joueur, pour ne pas noyer les coachs
Object.assign(IC,{film:'<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 10l6-3v10l-6-3z"/>'});
document.head.insertAdjacentHTML('beforeend',`<style>
.vlec{position:relative;background:#0f0f0f;border-radius:var(--r);overflow:hidden;aspect-ratio:16/9}.vlec iframe{width:100%;height:100%;border:0;display:block}
.vtem{display:grid;grid-template-columns:1fr 1fr;gap:12px}.vgr{padding:14px 0;border-top:1px solid var(--li)}.vgr:first-of-type{border-top:0;padding-top:0}
.vgr .sg{margin-top:8px}.vlig{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--li)}.vlig:last-child{border:0}
.vcoach{display:grid;gap:18px}@media(min-width:1000px){.vcoach{grid-template-columns:minmax(0,1.4fr) minmax(320px,1fr);align-items:start}}
.vlarge{max-width:1180px;margin:0 auto;padding:18px 16px 60px}.vetroit{max-width:560px;margin:0 auto;padding:22px 16px 60px}
</style>`);

const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const academie=()=>!!MOI&&MOI.role==='coach'&&MOI.fonction!=='Coach de club';
const vAttente=jid=>VID.filter(v=>!v.repondu_le&&(!jid||v.joueur_id===jid));
const vNouv=()=>VID.filter(v=>v.repondu_le&&!v.lu);
const vidLab=jid=>{const n=vAttente(jid).length;return'Vidéos'+(n?` (${n})`:'')};
const nomJ=id=>(S.players[id]||{profil:{}}).profil.prenom||(NOMS[id]||{}).prenom||'Joueur';
// On accepte seulement YouTube et Google Drive, et on ne garde que l'identifiant de la vidéo.
function lireLien(t){let u;t=String(t||'').trim();try{u=new URL(/^https?:/i.test(t)?t:'https://'+t)}catch(e){return null}
 const h=u.hostname.replace(/^(www|m|music)\./,''),p=u.pathname.split('/').filter(Boolean);let src,ref;
 if(h==='youtu.be'){src='yt';ref=p[0]}
 else if(h==='youtube.com'||h==='youtube-nocookie.com'){src='yt';ref=u.searchParams.get('v')||(['shorts','embed','live'].includes(p[0])?p[1]:null)}
 else if(h==='drive.google.com'){src='drive';const i=p.indexOf('d');ref=i>=0?p[i+1]:u.searchParams.get('id')}
 if(!ref||!(src==='yt'?/^[\w-]{11}$/:/^[\w-]{15,100}$/).test(ref))return null;
 const m=/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(u.searchParams.get('t')||u.searchParams.get('start')||'');
 return{src,ref,debut:m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):0}}
const lienDe=v=>v.src==='yt'?`https://www.youtube.com/watch?v=${v.ref}&t=${v.debut}s`:`https://drive.google.com/file/d/${v.ref}/view`;
function lecteur(v){
 if(window.PLAtelier&&PLAtelier.pour(v))return`<div data-atelier="${v.id}"></div>`;
 const dehors=`<a class="lien" href="${lienDe(v)}" target="_blank" rel="noopener noreferrer">Ouvrir la vidéo</a>`;
 if(v.src==='drive')return`<div class="vlec"><iframe src="https://drive.google.com/file/d/${v.ref}/preview" allow="fullscreen" allowfullscreen title="Vidéo de l'action"></iframe></div><div class="li ent wrap"><b>Va à ${mmss(v.debut)}</b>${dehors}</div>`;
 return`<div class="vlec"><iframe id="vyt" src="https://www.youtube-nocookie.com/embed/${v.ref}?start=${v.debut}&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" allow="fullscreen; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="Vidéo de l'action"></iframe></div><div class="li wrap" style="margin-top:10px">${bt('vrevoir',"Revoir l'action",'p','repeat',`data-v="${v.debut}"`)}${bt('vvit','Normal','l p','','data-v="1"')}${bt('vvit','Ralenti','l p','','data-v="0.5"')}${bt('vvit','Très lent','l p','','data-v="0.25"')}${dehors}</div>`}
const ytCmd=(f,...a)=>{const n=document.getElementById('vyt');if(n)n.contentWindow.postMessage(JSON.stringify({event:'command',func:f,args:a}),'https://www.youtube-nocookie.com')};
ACT.vrevoir=v=>{ytCmd('seekTo',+v,true);ytCmd('playVideo')};
ACT.vvit=v=>ytCmd('setPlaybackRate',+v);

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
{const o=quitter;quitter=()=>{if(canalV){SB.removeChannel(canalV);canalV=null}VID=[];ACC=[];vidOk=false;V.vi=null;V.va=null;o()}}

const plein=(t,h)=>`<div class="plein" role="dialog" aria-modal="true" aria-label="${t}"><div class="barh"><b style="font:700 16px var(--t)">${t}</b><button class="x" data-a="fermer" aria-label="Fermer">${ic('x')}</button></div>${h}</div>`;
function montrer(f){if(V.sur)fermer();ouvrir(f);document.querySelectorAll('[data-atelier]').forEach(n=>{const v=VID.find(x=>x.id===+n.dataset.atelier);if(v)PLAtelier.monter(n,v,MOI.role==='coach')})}

/* ---------- Joueur ---------- */
const corpsVideos=()=>{if(!vidOk)return'<div class="vetroit"><p>Les vidéos ne sont pas disponibles pour le moment.</p></div>';const ok=ACC.some(a=>a.joueur_id===MOI.id),n=vAttente().length;
 return`<div class="vetroit">${!ok?`<div class="carte"><h2>Il manque l'accord de tes parents</h2><p style="margin-top:8px">Demande la feuille à ton coach.</p></div>`:n>=VMAX?`<div class="carte"><p>${n} vidéos attendent ton coach. Tu pourras en envoyer une autre après sa réponse.</p></div>`:bt('vnouv','Envoyer une action','w','plus')}
 <div style="margin-top:20px">${VID.map(v=>`<button class="carte" style="width:100%" data-a="vvoir" data-v="${v.id}"><div class="li ent"><b>${esc(v.question)}</b>${ic('dr')}</div><p class="mu pt" style="margin-top:6px">${esc(quand(v.created_at))}</p><p style="margin-top:8px"><span class="tag ${v.repondu_le?'d':''}">${v.repondu_le?(v.lu?'Analyse du coach':'Nouvelle analyse'):'Ton coach va regarder'}</span></p></button>`).join('')||(ok?'<p class="mu">Aucune vidéo pour l\'instant.</p>':'')}</div></div>`};
const fVideos=()=>plein('Mes vidéos',corpsVideos());
ACT.videos=()=>{if(window.ffin)ffin();montrer(fVideos)};
let fNouv=()=>{const d=V.vi,e=d.n;let h;
 if(e===1)h=`<h1>Colle ton lien</h1><p class="mu" style="margin-top:8px">YouTube ou Google Drive.</p><label class="ch"><span class="vh">Lien de la vidéo</span><input id="vlien" data-b="V.vi.lien" type="url" inputmode="url" autocomplete="off" placeholder="https://" value="${esc(d.lien)}"></label><p class="note">${ic('lock')}<span>Jamais en « Public ». Sur YouTube, choisis « Non répertoriée ».</span></p>`;
 else if(e===2)h=`<h1>L'action commence quand ?</h1><p class="mu" style="margin-top:8px">Regarde le temps sur la vidéo.</p><div class="vtem">${chp('V.vi.min','Minutes',{num:1,max:239})}${chp('V.vi.sec','Secondes',{num:1,max:59})}</div>`;
 else h=`<h1>Ta question</h1><div class="chips" style="margin-top:16px">${VQ.map((q,i)=>`<button class="chip ${d.q===q?'on':''}" data-a="vq" data-v="${i}" aria-pressed="${d.q===q}">${q}</button>`).join('')}</div>${chp('V.vi.q','Ou écris la tienne',{max:200})}`;
 return plein('Envoyer une action',`<div class="vetroit"><p class="cap" style="margin-bottom:8px">${e} sur 3</p>${h}${d.err?`<p class="note" role="alert">${ic('alert')}<span>${esc(d.err)}</span></p>`:''}<div class="li wrap" style="margin-top:22px">${bt('vsuite',e===3?'Envoyer à mon coach':'Suivant','','dr')}<button class="lien" data-a="vretour">Retour</button></div></div>`)};
ACT.vnouv=()=>{V.vi={n:1,lien:'',min:0,sec:0,q:'',err:''};montrer(fNouv);const n=document.getElementById('vlien');if(n)n.focus()};
ACT.vretour=()=>{const d=V.vi;d.err='';if(d.n===1)return montrer(fVideos);d.n--;montrer(fNouv)};
ACT.vq=v=>{V.vi.q=VQ[+v];V.vi.err='';montrer(fNouv)};
ACT.vsuite=async()=>{const d=V.vi;d.err='';
 if(d.n===1){const l=lireLien(d.lien);if(!l){d.err='Ce lien ne marche pas ici. Copie un lien YouTube ou Google Drive.';return montrer(fNouv)}if(d.ref!==l.ref&&l.debut){d.min=Math.floor(l.debut/60);d.sec=l.debut%60}d.src=l.src;d.ref=l.ref;d.n=2;return montrer(fNouv)}
 if(d.n===2){const m=num(d.min)||0,s=num(d.sec)||0;if(m<0||m>239||s<0||s>59){d.err='Vérifie les minutes et les secondes.';return montrer(fNouv)}d.debut=Math.round(m)*60+Math.round(s);d.n=3;return montrer(fNouv)}
 const q=String(d.q||'').trim();if(q.length<3){d.err='Choisis ou écris une question.';return montrer(fNouv)}
 occupe(true);const{data,error}=await SB.from('videos').insert({joueur_id:MOI.id,src:d.src,ref:d.ref,debut:d.debut,question:q}).select().single();occupe(false);
 if(error){d.err="L'envoi n'a pas marché. Réessaie.";return montrer(fNouv)}
 poserVid(data);V.vi=null;render();montrer(fVideos);toast("C'est envoyé à ton coach.")};
const fVoir=()=>{const v=VID.find(x=>x.id===V.vv);if(!v)return plein('Mon action','<div class="vetroit"><p>Cette vidéo n\'existe plus.</p></div>');const c=(NOMS[v.coach_id]||{}).prenom;
 return plein('Mon action',`<div class="vetroit">${lecteur(v)}<h2 style="margin:18px 0 12px">${esc(v.question)}</h2>${v.repondu_le?`<div class="carte noir"><p class="cap">Ma prochaine étape</p><p class="gros" style="margin-bottom:0">${esc(v.etape)}</p></div><div class="carte">${VG.map(g=>`<div class="vlig"><span>${g[1]}</span><span class="tag ${(v.grille||{})[g[0]]==='bien'?'d':''}">${VN[(v.grille||{})[g[0]]]||''}</span></div>`).join('')}</div>${v.mot?`<div class="carte"><p>${esc(v.mot)}</p></div>`:''}<p class="mu pt" style="margin-top:10px">Analyse validée par ${esc(c||'ton coach')}, le ${esc(quand(v.repondu_le))}.</p>`:`<div class="carte"><p>Ton coach va regarder ton action.</p></div>`}<div class="li wrap" style="margin-top:18px">${bt('videos','Mes vidéos','l')}<button class="lien" data-a="vsup" data-v="${v.id}">Supprimer</button></div></div>`)};
ACT.vvoir=async v=>{V.vv=+v;const x=VID.find(y=>y.id===+v);montrer(fVoir);if(x&&x.repondu_le&&!x.lu){x.lu=true;render();await SB.rpc('lire_video',{vid:x.id})}};
ACT.vsup=v=>{fermer();confirmer("Supprimer cette vidéo de l'appli ?","Elle reste sur YouTube ou Google Drive : supprime-la aussi là-bas si besoin.",'vsup2','Supprimer',v)};
ACT.vsup2=async v=>{const{error}=await SB.from('videos').delete().eq('id',+v);fermer();if(error)return toast("La vidéo n'a pas été supprimée.");VID=VID.filter(x=>x.id!==+v);render();toast('Vidéo supprimée.')};
// Avec l'espace joueur simplifié (joueur.js), la vidéo est un volet de l'onglet « Coach ».
window.PL_VOLETS=window.PL_VOLETS||[];
PL_VOLETS.push({id:'video',nom:'Montrer une action',phrase:'Un lien, un moment, une question',icone:'film',place:'coach',vue:corpsVideos});
// Sans lui, l'entrée est dans « Mon match ». Tout bouton data-a="videos" ouvre l'espace vidéo.
function carteVideo(){if(!vidOk||NAV.some(n=>n[0]==='coach'))return'';const n=vNouv().length;return`<section class="bloc"><div class="carte li wrap"><div class="g"><h3>Montre une action à ton coach</h3>${n?`<p style="margin-top:6px"><span class="tag d">${n} nouvelle${n>1?'s':''} analyse${n>1?'s':''}</span></p>`:''}</div>${bt('videos',n?"Voir l'analyse":'Mes vidéos','','film')}</div></section>`}
{const o=vMatch;vMatch=()=>{const h=o();return V.d&&V.form==='match'?h:h.replace('<div class="in"><section','<div class="in">'+carteVideo()+'<section')}}

/* ---------- Coach ---------- */
const ligneV=(v,nom)=>`<button class="carte" style="width:100%" data-a="vana" data-v="${v.id}"><div class="li ent"><h3>${nom?esc(nomJ(v.joueur_id)):esc(v.question)}</h3><span class="tag ${v.repondu_le?'':'d'}">${v.repondu_le?'Validée':'À analyser'}</span></div>${nom?`<p style="margin-top:6px">${esc(v.question)}</p>`:''}<p class="mu pt" style="margin-top:6px">${esc(quand(v.created_at))}${v.repondu_le&&v.lu?' · lue par le joueur':''}</p></button>`;
const triV=l=>l.filter(v=>!v.repondu_le).reverse().concat(l.filter(v=>v.repondu_le));
function vVideos(){return`<h1 style="margin:10px 0 16px">Vidéos à analyser</h1>${!vidOk?'<div class="carte"><p>Les vidéos ne sont pas disponibles pour le moment.</p></div>':VID.length?`<div class="cols d">${triV(VID).map(v=>ligneV(v,1)).join('')}</div>`:`<div class="carte"><p>Aucune vidéo pour l'instant. Pour qu'un joueur puisse en envoyer, note l'accord de ses parents dans son suivi, onglet Vidéos.</p></div>`}`}
function cVideos(P){const a=ACC.find(x=>x.joueur_id===P.id),l=VID.filter(v=>v.joueur_id===P.id);
 return`<section class="bloc"><h2>Accord des parents</h2><div class="carte li wrap"><div class="g"><p>${a?`<b>Accord écrit reçu</b>, noté le ${esc(quand(a.recu_le))}.`:`Sans leur accord écrit, ${esc(P.profil.prenom)} ne peut pas envoyer de vidéo.`}</p></div>${a?`<button class="lien" data-a="vretire" data-v="${esc(P.id)}">Retirer l'accord</button>`:bt('vaccord',"J'ai reçu l'accord écrit",'p','check',`data-v="${esc(P.id)}"`)}</div></section><section class="bloc"><h2>Ses actions</h2><div class="cols d">${triV(l).map(v=>ligneV(v)).join('')||'<p class="mu">Aucune vidéo.</p>'}</div></section>`}
ACT.vaccord=async v=>{occupe(true);const{data,error}=await SB.from('accords_video').insert({joueur_id:v,coach_id:MOI.id}).select().single();occupe(false);if(error)return toast("L'accord n'a pas été enregistré.");ACC.push(data);render();toast('Accord noté.')};
ACT.vretire=v=>confirmer("Retirer l'accord ?","Toutes ses vidéos et leurs analyses seront effacées de l'appli.",'vretire2','Retirer et effacer',v);
ACT.vretire2=async v=>{const{error}=await SB.from('accords_video').delete().eq('joueur_id',v);fermer();if(error)return toast("L'accord n'a pas été retiré.");ACC=ACC.filter(x=>x.joueur_id!==v);VID=VID.filter(x=>x.joueur_id!==v);render()};
const fAna=()=>{const v=VID.find(x=>x.id===V.vv),d=V.va;if(!v)return plein('Analyse','<div class="vetroit"><p>Cette vidéo a été supprimée.</p></div>');
 return plein('Analyser une action',`<div class="vlarge"><p class="cap">${esc(nomJ(v.joueur_id))} demande</p><h2 style="margin:2px 0 16px">${esc(v.question)}</h2><div class="vcoach"><div>${lecteur(v)}</div><div class="carte">${VG.map(g=>`<div class="vgr"><b>${g[1]}</b> <span class="mu pt">${g[2]}</span><div class="sg" role="group" aria-label="${g[1]}">${Object.entries(VN).map(([k,n])=>`<button data-a="vnote" data-k="${g[0]}" data-v="${k}" class="${d.g[g[0]]===k?'on':''}" aria-pressed="${d.g[g[0]]===k}">${n}</button>`).join('')}</div></div>`).join('')}${chp('V.va.etape','Sa prochaine étape',{max:200,aide:'une seule, courte'})}${chp('V.va.mot','Un mot au joueur',{long:1,max:600,aide:'facultatif'})}<div style="margin-top:16px">${bt('vvalid','Valider et envoyer','w','check')}</div></div></div></div>`)};
ACT.vana=v=>{const x=VID.find(y=>y.id===+v);if(!x)return;V.vv=x.id;V.va={g:Object.assign({},x.grille),etape:x.etape||'',mot:x.mot||''};montrer(fAna)};
// Sans tout redessiner : la vidéo ne doit pas repartir au début à chaque appui.
ACT.vnote=(v,e)=>{V.va.g[e.dataset.k]=v;e.parentNode.querySelectorAll('button').forEach(b=>{const on=b===e;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})};
ACT.vvalid=async()=>{const d=V.va;if(VG.some(g=>!d.g[g[0]]))return toast('Remplis les trois lignes de la grille.');if(d.etape.trim().length<3)return toast('Écris sa prochaine étape.');
 occupe(true);const{data,error}=await SB.rpc('repondre_video',{vid:V.vv,g:d.g,prochaine:d.etape,un_mot:d.mot||null});occupe(false);
 if(error)return toast("L'analyse n'est pas partie. Réessaie.");poserVid(Array.isArray(data)?data[0]:data);V.va=null;fermer();render();toast('Analyse envoyée au joueur.')};
