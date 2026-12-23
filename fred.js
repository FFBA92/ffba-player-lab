/* =====================================================================
   FFBA PLAYER LAB · LE MOT DE FRED
   Un mot par jour, le même pour tous, sur un thème différent de la veille.
   Les textes sont dans la table « mots_fred » (supabase/2026-12-23-mots-fred.sql), jamais dans ce fichier :
   le dépôt et le site sont publics, et rien ne doit paraître au nom de Fred avant son accord.
   La base n'envoie aux joueurs que les mots validés. Changer un texte retire sa validation.

     motDeFred()   la carte du jour pour l'espace joueur, ou '' s'il n'y a rien à montrer
     vMots()       la relecture, dans l'espace coach
   Fred répond lui-même sur fred.html (lien privé) : son « oui » met le texte en ligne,
   sa version réécrite attend ici qu'un coach l'accepte (table « avis_fred »).
   ===================================================================== */
const MF_THEMES={mindset:'Mindset',attaque:'Attaque',defense:'Défense',collectif:'Jeu collectif',plaisir:'Plaisir du basket',ambition:'Ambition'};
let MF=[],mfAvis={},mfEtat='attente';
document.head.insertAdjacentHTML('beforeend',`<style>
.motf{display:grid;grid-template-columns:56px 1fr;gap:4px 14px;align-items:center}.motf i{width:56px;height:56px;border-radius:50%;background:#EAE2D2 center/cover}.motf h2{font-size:21px;margin:2px 0 0}.motf .tx{grid-column:1/-1;font-size:17px;line-height:1.5;margin-top:8px}
</style>`);

async function chargerMots(){
 const{data,error}=await SB.from('mots_fred').select('id,theme,titre,texte,valide').order('id',{ascending:true});
 if(error){console.error(error);mfEtat='ko';return}
 MF=data||[];mfEtat='pret';
 if(MOI&&MOI.role==='coach'){const a=await SB.from('avis_fred').select('mot_id,avis,version,texte_vu');if(a.error)console.error(a.error);mfAvis=Object.fromEntries((a.data||[]).map(x=>[x.mot_id,x]))}}
// La réponse de Fred, si elle porte bien sur le texte actuel.
const mfReponse=m=>{const a=mfAvis[m.id];return a&&a.texte_vu===m.texte?a:null};
const mfVersion=m=>{const a=mfReponse(m);return a&&a.avis==='version'?a.version:''};
const mfFred=m=>{const a=mfReponse(m);if(!a)return'';if(a.avis==='version')return`<div class="note" style="display:block"><p><b>Fred propose :</b> « ${esc(a.version)} »</p><div style="margin-top:10px">${bt('mfversion','Mettre sa version en ligne','','check',`data-v="${m.id}"`)}</div></div>`;return`<p class="mu pt" style="margin-top:8px">Réponse de Fred : ${a.avis}</p>`};

// Chaque jour change de thème ; un thème sans mot validé est sauté.
function motDuJour(d=today()){
 const T=Object.keys(MF_THEMES).map(t=>MF.filter(m=>m.valide&&m.theme===t)).filter(l=>l.length);if(!T.length)return null;
 const n=Math.floor(Date.parse(d+'T00:00:00Z')/864e5),l=T[n%T.length];return l[Math.floor(n/T.length)%l.length]}
function motDeFred(){const m=motDuJour();
 return m?`<section class="bloc carte motf"><i style="background-image:url('${TETE}')"></i><div><p class="cap">Le mot de Fred · ${MF_THEMES[m.theme]}</p><h2>${esc(m.titre)}</h2></div><p class="tx">${esc(m.texte)}</p></section>`:''}

/* ---------- Espace coach : relire et valider ---------- */
const mfForm=()=>`<div class="carte">${chp('V.mf.titre','Titre',{max:60})}${chp('V.mf.texte','Le mot',{long:1,max:400})}<div class="li wrap" style="margin-top:12px">${bt('mfgarder','Enregistrer','','check')}<button class="lien" data-a="mfannuler">Annuler</button></div>${V.mf.id?'<p class="mu pt" style="margin-top:8px">Si tu changes le texte, il faudra le valider à nouveau.</p>':''}</div>`;
function vMots(){
 const h='<h1 style="margin:10px 0 16px">Le mot de Fred</h1>';
 if(mfEtat==='attente')return h+'<p class="mu">Chargement…</p>';
 if(mfEtat==='ko')return h+'<div class="carte"><p>Les mots de Fred ne sont pas disponibles pour le moment.</p></div>';
 const j=motDuJour(),t=V.mft||'mindset',att=MF.filter(mfVersion).length,nv=l=>l.filter(m=>m.valide).length;
 return h+`<section class="carte"><p><b>${nv(MF)} sur ${MF.length} validé${nv(MF)>1?'s':''}.</b> ${j?`Aujourd'hui, les joueurs lisent « ${esc(j.titre)} ».`:"Les joueurs ne voient rien tant qu'aucun mot n'est validé."}</p><p class="note">${ic('shield')}<span>Coche un mot seulement si Frédéric Fauthoux a donné son accord sur ce texte : il paraît sous son nom.</span></p>${att?`<p style="margin-top:12px"><b>${att} version${att>1?'s':''} de Fred à mettre en ligne :</b> ${[...new Set(MF.filter(mfVersion).map(m=>MF_THEMES[m.theme]))].join(', ')}.</p>`:''}</section>
 <section class="bloc"><div class="chips" style="margin-bottom:14px">${Object.entries(MF_THEMES).map(([k,n])=>{const l=MF.filter(m=>m.theme===k);return`<button class="chip ${t===k?'on':''}" aria-pressed="${t===k}" data-a="mftheme" data-v="${k}">${n} ${nv(l)}/${l.length}</button>`}).join('')}</div>
 <div class="fdl">${MF.filter(m=>m.theme===t).map(m=>V.mf&&V.mf.id===m.id?mfForm():`<div class="carte"><h3>${esc(m.titre)}</h3><p style="margin-top:6px">${esc(m.texte)}</p>${mfFred(m)}<div class="li wrap" style="margin-top:12px;gap:14px"><label class="ck"><input type="checkbox" data-a="mfvalide" data-v="${m.id}" ${m.valide?'checked':''}><span>Validé par Fred</span></label><button class="lien" data-a="mfmodifier" data-v="${m.id}">Modifier</button></div></div>`).join('')}${V.mf&&!V.mf.id?mfForm():bt('mfajouter','Ajouter un mot','l','plus')}</div></section>`}

const mfRange=r=>{const i=MF.findIndex(m=>m.id===r.id);if(i<0)MF.push(r);else MF[i]=r},MF_CH='id,theme,titre,texte,valide';
ACT.mftheme=v=>{V.mft=v;V.mf=null;render()};
ACT.mfannuler=()=>{V.mf=null;render()};
ACT.mfajouter=()=>{V.mf={titre:'',texte:''};render()};
ACT.mfmodifier=v=>{const m=MF.find(x=>String(x.id)===v);if(m){V.mf={id:m.id,titre:m.titre,texte:m.texte};render()}};
ACT.mfvalide=async v=>{const m=MF.find(x=>String(x.id)===v);if(!m)return;occupe(true);
 // La validation porte sur le texte affiché : s'il a changé entre-temps, rien n'est validé.
 const{data,error}=await SB.from('mots_fred').update({valide:!m.valide}).eq('id',m.id).eq('titre',m.titre).eq('texte',m.texte).select(MF_CH);occupe(false);
 if(error)toast("La validation n'est pas enregistrée. Réessaie.");
 else if(data.length)mfRange(data[0]);
 else{await chargerMots();toast('Ce texte vient de changer. Relis-le avant de valider.')}
 render()};
ACT.mfversion=async v=>{const m=MF.find(x=>String(x.id)===v),t=m&&mfVersion(m);if(!t)return;occupe(true);
 // Changer le texte retire la validation : on valide ensuite, sur ce texte exact.
 const a=await SB.from('mots_fred').update({texte:t}).eq('id',m.id).eq('texte',m.texte).select(MF_CH);
 const b=a.error||!a.data.length?a:await SB.from('mots_fred').update({valide:true}).eq('id',m.id).eq('texte',t).select(MF_CH);
 occupe(false);await chargerMots();toast(b.error||!b.data.length?"Sa version n'est pas en ligne. Réessaie.":'La version de Fred est en ligne.');render()};
ACT.mfgarder=async()=>{const f=V.mf,x={titre:f.titre.trim(),texte:f.texte.trim()};if(!x.titre||!x.texte)return toast('Écris un titre et un texte.');
 occupe(true);const q=SB.from('mots_fred'),{data,error}=await(f.id?q.update(x).eq('id',f.id):q.insert({...x,theme:V.mft||'mindset'})).select(MF_CH).single();occupe(false);
 if(error)return toast("Le mot n'est pas enregistré. Réessaie.");
 mfRange(data);V.mf=null;render()};

{const o=ACT.ct;ACT.ct=async v=>{V.mf=null;await o(v);if(v==='defi'){await chargerMots();render()}}}
{const o=demarrer;demarrer=async(u,force)=>{if(MOI&&MOI.id===u.id&&!force)return;await o(u,force);if(!MOI)return;await chargerMots();if(MOI&&!V.d)render()}}
{const o=quitter;quitter=()=>{MF=[];mfAvis={};mfEtat='attente';V.mf=null;o()}}
