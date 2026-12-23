/* =====================================================================
   ESPACE JOUEUR SIMPLIFIÉ (12 à 17 ans)
   Cinq onglets : Aujourd'hui, Carnet, Bibliothèque, Coach, Plus.
   Règle : une seule action à la fois, des phrases courtes.
   Aucun exercice n'est imposé : les séances sont préparées par l'Académie. Le joueur ouvre la
   Bibliothèque quand il veut travailler quelque chose. Le lundi, il raconte son match du week-end
   et repart avec un ou deux axes tirés de ses réponses.

   AJOUTER UN VOLET (calendriers, préparation mentale, vidéo…) depuis un autre fichier :
     window.PL_VOLETS=window.PL_VOLETS||[];
     PL_VOLETS.push({id:'matchs',nom:'Matchs à voir',phrase:'NBA, EuroLeague, Betclic',icone:'play',place:'plus',vue:()=>'…html…'});
   place : 'plus' (onglet Plus) ou 'coach' (onglet Coach). L'écran s'ouvre avec data-a="tab" data-v="matchs".

   Données ajoutées à la fiche du joueur :
     P.carnet = {'2026-12-22':{f:'forme'|'ok'|'fatigue'|'mal', t:'…'}}   t = COPIE d'une page que le joueur a choisi de montrer
     PRIVE.d.carnet = {'2026-12-22':{t:'…'}, 'm-<id du match>':{t:'…',d:'2026-12-19'}}   toutes ses pages, lisibles par lui seul (prive.js)
     P.etat.date = jour de la dernière réponse à « Comment tu te sens ? »
     P.profil.jours = 'exemple' tant que le joueur n'a pas mis ses vrais jours d'entraînement
     P.matchs[].forts = temps forts du match (numéros de FORTS), partagés avec « Mes trois moments du match »
     P.week.sansm = samedi du week-end où le joueur dit qu'il n'a pas joué
     P.bienvenue = true quand le message d'accueil de Fred a été vu
   ===================================================================== */
window.PL_VOLETS=window.PL_VOLETS||[];
Object.assign(IC,{
 points:'<circle cx="5" cy="12" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="19" cy="12" r="1.500"/>',
 forme:'<circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.800 2.400 2.700 4 2.700s3-.900 4-2.700M9 9.500v.1M15 9.500v.1"/>',
 ok:'<circle cx="12" cy="12" r="9"/><path d="M8.500 15h7M9 9.500v.1M15 9.500v.1"/>',
 fatigue:'<circle cx="12" cy="12" r="9"/><path d="M8.500 16.500c1-1.300 2.200-1.900 3.500-1.900s2.500.600 3.500 1.900M7.500 10h3M13.500 10h3"/>',
 gauche:'<path d="M15 5l-7 7 7 7"/>'});
NAV.splice(0,NAV.length,['jour',"Aujourd'hui","Aujourd'hui",'target'],['carnet','Carnet','Mon carnet','book'],['exos','Bibliothèque','Bibliothèque','dumbbell'],['coach','Coach','Mon coach','chat'],['plus','Plus','Plus','points']);
Object.assign(ECR,Object.fromEntries(NAV.map(n=>[n[0],n[2]])),{progres:'Mes progrès'});
// D'où l'on vient : chaque écran complet a un bouton retour vers son onglet.
const PARENT={match:'carnet',progres:'plus',analyse:'progres',detail:'progres',profil:'plus',inner:'plus'};
const volet=id=>PL_VOLETS.find(v=>v.id===id);
const parentDe=t=>{const v=volet(t);return v?(v.place==='coach'?'coach':'plus'):PARENT[t]};

document.head.insertAdjacentHTML('beforeend',`<style>
body.j .nav{grid-template-columns:repeat(5,1fr)}body.j .nav button{font-size:12px}
.nav .pn{position:absolute;top:2px;left:calc(50% + 6px);background:var(--or);color:var(--noir);border-radius:999px;min-width:18px;height:18px;font:700 11px/18px var(--c);padding:0 5px}
.ret{display:inline-flex;align-items:center;gap:6px;padding:12px 16px 12px 10px;font-weight:600;min-height:48px;background:var(--noir);color:#fff;width:100%}
.jh{background:var(--noir);color:#fff;padding:24px 16px 86px;position:relative;overflow:hidden;isolation:isolate}.jh .court{position:absolute;right:-70px;top:-60px;width:300px;height:300px;color:var(--or);opacity:.3;z-index:-1}.jh p{color:#DAD4C8;font-size:17px;margin-top:6px}.jh .in{padding:0}
.une{background:#fff;border-radius:16px;padding:24px 20px;margin-top:-58px;position:relative;box-shadow:0 10px 30px rgba(26,26,26,.14)}
.une h2{font-size:27px;margin:4px 0 8px}.une>p{font-size:18px;line-height:1.45}.une .bt{margin-top:20px;min-height:58px;font-size:17px}.une .lien{display:block;width:100%;text-align:center;margin-top:8px}
.pas4{display:flex;gap:6px;margin-bottom:16px}.pas4 i{flex:1;height:7px;border-radius:4px;background:#E4DCCB}.pas4 i.on{background:var(--or)}
.choix{display:grid;gap:10px;margin-top:18px}.choix button{display:flex;gap:14px;align-items:center;min-height:62px;border:2px solid var(--li);border-radius:12px;padding:12px 16px;font:700 17px/1.25 var(--t);background:#fff}.choix button:hover{border-color:var(--orf)}.choix button.on{background:var(--noir);border-color:var(--noir);color:#fff}.choix .ic{width:28px;height:28px;color:var(--ort)}.choix .on .ic{color:var(--or)}
.sens{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:14px}.sens button{display:grid;justify-items:center;align-content:center;gap:5px;min-height:64px;border-radius:10px}.sens button:hover{background:#F6F1E7}.sens .ic{width:30px;height:30px;color:var(--ort)}.sens .vd{width:26px;height:26px;margin:2px;border-radius:50%;border:2px dashed #CFC5B0}
.rang{display:flex;gap:14px;align-items:center;width:100%;padding:16px;background:#fff;border:1px solid var(--li);border-radius:12px;margin-top:10px;min-height:68px}.rang>.ic:first-child{color:var(--ort)}.rang b{font:700 17px/1.2 var(--t)}.rang .g{flex:1;min-width:0}
.grand{font:800 60px/1 var(--t);letter-spacing:-.04em}
@media(max-width:369px){body.j .nav button{font-size:11px}}
@media(min-width:700px){.jh{padding:34px 24px 96px}.une{max-width:620px}}
@media(min-width:1000px){body.j .ret{margin-left:0}body.j .nav{grid-template-columns:1fr}body.j .nav button{font-size:16px}.nav .pn{position:static;margin-left:auto}}
</style>`);

/* ---------- Cadre : en-tête, retour, cinq onglets ---------- */
cadre=function(h){const P=P0(),n=nonLus()+(typeof vNouv==='function'?vNouv().length:0),pa=parentDe(V.tab),act=parentDe(pa)||pa||V.tab;
 return`<header class="tete"><img src="${LOGO}" alt="FFBA"><div class="nm">FFBA Player Lab<span>${esc(P.profil.prenom)}</span></div><button class="fdbt" data-a="fredliste" aria-label="Les messages de Fred" style="background-image:url('${TETE}')"></button></header><main class="page" id="page">${pa&&!V.d?`<button class="ret" data-a="tab" data-v="${pa}">${ic('gauche')}Retour</button>`:''}${h}</main>${V.neuf?'':`<nav class="nav" aria-label="Espaces"><img class="log" src="${LOGO}" alt="">${NAV.map(x=>`<button data-a="tab" data-v="${x[0]}" class="${act===x[0]?'on':''}" ${act===x[0]?'aria-current="page"':''} aria-label="${x[2]}${x[0]==='coach'&&n?`, ${n} réponse${n>1?'s':''} à lire`:''}">${ic(x[3])}<span class="court-n">${x[1]}</span><span class="long">${x[2]}</span>${x[0]==='coach'&&n?`<b class="pn">${n}</b>`:''}</button>`).join('')}</nav>`}`};
const tetiere=(t,p)=>`<div class="jh">${COURT}<div class="in"><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div></div>`;
const rang=(a,v,i,t,p)=>`<button class="rang" data-a="${a}" ${v?`data-v="${esc(v)}"`:''}>${ic(i)}<span class="g"><b>${t}</b>${p?`<br><span class="mu pt">${p}</span>`:''}</span>${ic('dr','s')}</button>`;
const choix=l=>`<div class="choix">${l.map(x=>`<button data-a="${x[0]}" data-v="${esc(x[1])}" class="${x[4]?'on':''}" ${x[4]!==undefined?`aria-pressed="${!!x[4]}"`:''}>${x[3]?ic(x[3]):''}<span>${x[2]}</span></button>`).join('')}</div>`;

/* ---------- Aujourd'hui : une seule chose à faire ---------- */
const FORME={forme:['En forme',1],ok:['Ça va',3],fatigue:['Fatigué{e}',4],mal:["J'ai mal quelque part",null]};
const noteJour=(P,o,d=today())=>{P.carnet=objet(P.carnet)?P.carnet:{};P.carnet[d]=Object.assign({},P.carnet[d],o)};
// Saisie depuis le carnet. Seule la réponse du jour change le programme ; un jour passé est une simple note.
const fSens=()=>{const P=P0(),d=V.sj,f=((objet(P.carnet)?P.carnet:{})[d]||{}).f;return feuille(d===today()?'Comment tu te sens ?':`Comment tu te sentais ${fr(d,{weekday:'long'})} ?`,choix(Object.entries(FORME).map(([k,x])=>['sensok',k,acc(x[0],P),k==='mal'?'alert':k,f===k])))};
// Les pages du carnet vivent dans l'espace privé (prive.js). P.carnet[k].t n'est qu'une copie, faite seulement si le joueur montre la page.
const privOk=()=>typeof PRIVE!=='undefined'&&PRIVE.pret(),pagesDe=()=>privOk()?PRIVE.d.carnet||{}:{},montree=(P,k)=>!!((P.carnet||{})[k]||{}).t;
function copiePage(P,k,x){P.carnet=objet(P.carnet)?P.carnet:{};const c=Object.assign({},P.carnet[k]);delete c.t;delete c.d;if(x)Object.assign(c,x);if(Object.keys(c).length)P.carnet[k]=c;else delete P.carnet[k];garder()}
async function garderPage(P,k,x,montrer){if(!privOk())return false;copiePage(P,k,x&&montrer?x:null);return PRIVE.changer(d=>{d.carnet=d.carnet||{};if(x)d.carnet[k]=x;else delete d.carnet[k]})}
const direPage=(ok,t)=>toast(ok?t:"Pas encore enregistré. Laisse l'application ouverte.");
const fermePage=()=>typeof PRIVE!=='undefined'&&PRIVE.ko?`<h2>Ton carnet ne s'ouvre pas.</h2><p>Vérifie ta connexion.</p>${bt('cnlire','Réessayer','w','rotate')}`:'<h2>Ton carnet s\'ouvre…</h2>';
// Du lundi au mercredi : le samedi du week-end à raconter, ou null si c'est fait ou si le joueur n'a pas joué.
function weekend(P){const l=monday(today()),sa=addD(l,-2);if(dow(today())>2||P.week.sansm===sa)return null;return P.matchs.some(m=>m.date>=addD(sa,-1)&&m.date<=today())?null:sa}
// Une semaine terminée est rangée sans rien demander. Elle n'entre dans l'historique que si des exercices avaient été cochés.
function rangerSemaine(P){if(!P||addD(P.week.start,6)>=today())return;const t=totals(P,programme(S,P));if(t.f)P.hist.push({start:P.week.start,p:t.p,f:t.f,m:Object.values(P.week.ms||{}).filter(Boolean).length});P.week={start:monday(today()),done:{},edits:{},ms:{}};garder()}

/* ---------- Après le match : un temps fort, un ou deux axes ---------- */
const FORTS=[['Mes tirs','shoot3'],['Mes passes','passe'],['Ma défense','defInd'],['Mes rebonds','rebond'],['Mes dribbles','dribble'],['Mon énergie','intensite'],["L'esprit d'équipe",'communication']];
const matchRecent=P=>{const m=tri(P)[0];return m&&m.date>=addD(today(),-7)?m:null};
// Les axes viennent des réponses du joueur sur ce match. Sans difficulté signalée, on garde son objectif.
function axesDe(P,A){const m=matchRecent(P),pt={};if(m){(m.diff||[]).forEach(i=>Object.entries((DIFF[i]||[0,{}])[1]).forEach(([k,n])=>pt[k]=(pt[k]||0)+n));const c=num((m.ress||{}).confiance);if(c!==null&&c<=2)pt.confiance=(pt.confiance||0)+10}
 const l=Object.keys(pt).filter(k=>SK[k]&&pt[k]>=8).sort((a,b)=>pt[b]-pt[a]).slice(0,2);return l.length?l:[A.ax1]}
function blocAxes(P,A){const m=matchRecent(P);if(!m)return'';const f=(m.forts||[]).filter(i=>FORTS[i]).map(i=>FORTS[i][0].toLowerCase());
 return`<section class="bloc"><h2>Après ton match</h2>${f.length?`<div class="carte noir"><p class="cap">Ton temps fort</p><p style="font-size:18px;margin-top:4px">${maj(f.join(', '))}. Continue !</p></div>`:''}${axesDe(P,A).map(k=>`<div class="carte"><p class="cap">À travailler cette semaine</p><h3 style="margin-top:4px">${SK[k].n}</h3><p style="margin-top:6px">${A$(SK[k].a)}</p>${SK[k].d==='cmp'&&volet('mental')?`<button class="lien" data-a="tab" data-v="mental">M'aider dans ${volet('mental').nom}</button>`:`<button class="lien" data-a="bibk" data-v="${k}">Je veux des exercices pour ça</button>`}</div>`).join('')}</section>`}

/* ---------- Une petite idée par jour, facultative. Jamais un exercice. ---------- */
const IDEES=[
 ['Choisis une seule chose à réussir.',"Dis-la dans ta tête en arrivant à l'entraînement."],
 ['Regarde une action de ton joueur préféré.',"Où sont ses pieds ? Où regarde-t-il ?"],
 ['Prépare ton sac et ta gourde.',"Tu pars tranquille, sans courir."],
 ['Pose une question à ton coach.',"Une seule. Il aime ça."],
 ['Encourage un partenaire.',"Surtout après son erreur."],
 ['Repense à ta meilleure action.',"Ferme les yeux et refais-la dans ta tête."],
 ['Parle en défense.',"Un mot fort, à chaque possession."],
 ['Respire trois fois, lentement.',"Juste avant d'entrer sur le terrain."],
 ['Range ton téléphone plus tôt ce soir.',"Bien dormir, ça fait progresser."],
 ["Après une erreur, passe à l'action suivante.","Souffle, relève la tête, repars."]];
const ideeDuJour=()=>IDEES[(Math.round(dt(today()).getTime()/864e5)+(V.idee||0))%IDEES.length];
function carteDuJour(P,A){
 if(P.etat.douleur)return`<p class="cap">Stop, on se repose</p><h2>Pas d'effort aujourd'hui.</h2><p>Tu as mal quelque part. Dis-le à ton coach et à un parent.</p>${bt('tab','Écrire à mon coach','w','chat','data-v="coach"')}`;
 const w=weekend(P);
 if(w)return`<p class="cap">Match du week-end</p><h2>Alors, ce match ?</h2><p>5 petites questions, 1 minute.</p>${bt('nmatch','Je raconte','w','trophy')}<button class="lien" data-a="pasjoue" data-v="${w}">Je n'ai pas joué</button>`;
 if(P.etat.date!==today())return`<h2>Comment tu te sens ?</h2>${choix(Object.entries(FORME).map(([k,x])=>['forme',k,acc(x[0],P),k==='mal'?'alert':k]))}`;
 if(A.stop)return`<p class="cap">Repos</p><h2>Aujourd'hui, tu récupères.</h2><p>Bois de l'eau, dors tôt. Dis à ton coach que tu es ${acc('fatigué{e}',P)}.</p>${bt('forme','Je me sens mieux','w l','','data-v="ok"')}`;
 const env=P.profil.jours==='exemple'?[]:semOf(P)[dow(today())];
 if(env.includes('match'))return`<p class="cap">Jour de match</p><h2>Une seule idée en tête</h2><p>${A$(SK[A.ax1].o)}</p>${bt('plan','Voir mon plan de match','w','target')}`;
 const[t,x]=ideeDuJour();return`<p class="cap">${env.includes('acad')?"Avant l'Académie, si tu veux":'Une petite idée, si tu veux'}</p><h2>${t}</h2><p>${x}</p><button class="lien" data-a="idee">Une autre idée</button>`}
function vJour(){const P=P0(),A=analyse(P);
 return tetiere(`Salut ${esc(P.profil.prenom)}`,maj(fr(today(),{weekday:'long',day:'numeric',month:'long'})))+`<div class="in"><section class="une">${carteDuJour(P,A)}</section>${typeof motDeFred==='function'?motDeFred():''}${P.etat.douleur?'':blocAxes(P,A)}</div>`}

/* ---------- Bibliothèque : le joueur choisit, rien n'est imposé ---------- */
function vBiblioJ(){const f=V.f,P=P0(),A=analyse(P),all=toutEx(),mx=nivMax(P),l=filtre(all,f).filter(e=>!f.k||e.lv<=mx&&!e.phys&&!(jeune(P)&&des14(e)));
 return tetiere('Bibliothèque','Tu veux travailler quoi ?')+`<div class="in"><section class="une">${recherche('V.f','rech')}</section>${A.stop?`<div class="stop bloc"><div class="li">${ic('alert')}<h3>Pas d'effort pour l'instant</h3></div><p style="margin-top:8px">Tu peux lire les fiches. Parle d'abord à ton coach.</p></div>`:''}
 ${f.k&&SK[f.k]?`<div class="bloc carte li ent"><span><span class="cap">Exercices pour</span><br><b>${SK[f.k].n}</b></span><button class="lien" data-a="bibk" data-v="">Tout voir</button></div>`:`<div class="bloc">${familles('V.f',all)}${rubriques('V.f',all)}</div>`}${actif(f)?listeEx(l,f):''}</div>`}
// La même bibliothèque dans la fiche du joueur, côté coach.
function cBiblio(P){const f=V.f,all=toutEx();return`<div class="bloc carte"><h2>Sa bibliothèque</h2><p class="mu" style="margin:6px 0 14px">${esc(P.profil.prenom)} a ces ${all.length} exercices dans son onglet Bibliothèque. Pour lui en conseiller un, écris-lui dans l'onglet Questions.</p>${recherche('V.f','rech')}</div><div class="bloc">${familles('V.f',all)}${rubriques('V.f',all)}</div>${actif(f)?listeEx(filtre(all,f),f):''}`}

/* ---------- Mon carnet ---------- */
const CONF={4:'Oui',3:'Un peu',2:'Non'};
const DCOURT=['Oser tirer','Garder le ballon','Défendre sur mon joueur','Finir près du cercle','Le physique','Rester positif{ve}','Comprendre les consignes','Trouver ma place',"Mettre de l'intensité",'Prendre le temps de choisir','Oublier mes erreurs','Le temps sur le banc'],DPREM=[0,1,2,3,8,10];
const dcourt=(i,P)=>DCOURT[i].replace('positif{ve}',P.profil.accord==='f'?'positive':'positif');
function vCarnetJ(){const P=P0(),C=objet(P.carnet)?P.carnet:{},G=pagesDe(),L=Object.entries(G).filter(([k,x])=>x.t&&!k.startsWith('m-')).map(([d,x])=>({d,x})).concat(P.matchs.map(m=>({d:m.date,m}))).sort((a,b)=>b.d<a.d?-1:b.d>a.d?1:0);
 if(privOk()&&(!V.cn||V.cn.d!==today()))V.cn={d:today(),t:(G[today()]||{}).t||'',p:montree(P,today())};
 const outils=k=>`<div class="li wrap" style="gap:0 20px"><button class="lien" data-a="cnmontre" data-v="${esc(k)}">${montree(P,k)?'Ne plus montrer au coach':'Montrer à mon coach'}</button><button class="lien" data-a="cnsup" data-v="${esc(k)}">Effacer</button></div>`;
 return tetiere('Mon carnet','Une phrase par jour, ça suffit.')+`<div class="in"><section class="une">${privOk()?`<label><h2>Aujourd'hui, j'ai appris…</h2><textarea data-b="V.cn.t" id="cnt" maxlength="300" placeholder="Ex. Je regarde avant de dribbler.">${esc(V.cn.t)}</textarea></label><label class="ck"><input type="checkbox" data-b="V.cn.p" ${V.cn.p?'checked':''}><span>Montrer à mon coach</span></label>${bt('cnok','Garder','w','check')}`:fermePage()}</section>
 <div class="bloc">${bt('nmatch','Raconter un match','n w','trophy')}</div>
 <section class="bloc"><h2>Mes sensations</h2><p class="mu" style="margin-bottom:10px">Touche un jour pour noter ou changer.</p><div class="carte sens">${[6,5,4,3,2,1,0].map(i=>{const d=addD(today(),-i),f=(C[d]||{}).f;return`<button data-a="sensj" data-v="${d}">${f?ic(f==='mal'?'alert':f):'<i class="vd"></i>'}<span class="vh">${f?acc(FORME[f][0],P):'Pas noté'}</span><span class="mu">${JOURS[dow(d)].slice(0,2)}</span></button>`}).join('')}</div></section>
 <section class="bloc"><h2>Mes pages</h2>${L.length?'':'<div class="carte"><p>Ton carnet est vide. Écris ta première phrase.</p></div>'}${L.slice(0,V.pages||6).map(({d,x,m})=>m?`<article class="carte"><div class="li ent"><b>${maj(fr(d,{weekday:'long',day:'numeric',month:'short'}))}</b><span class="tag ${m.res==='V'?'d':''}">${m.res==='V'?'Victoire':m.res==='D'?'Défaite':'Match'}</span></div>${(m.mom||{}).c?`<p style="margin-top:8px;font-size:17px">« ${esc(m.mom.c)} »</p>`:''}${(G['m-'+m.id]||{}).t?`<p style="margin-top:8px;font-size:17px">« ${esc(G['m-'+m.id].t)} »</p>${outils('m-'+m.id)}`:''}${(m.forts||[]).length?`<p class="mu" style="margin-top:6px">Temps forts : ${m.forts.filter(i=>FORTS[i]).map(i=>FORTS[i][0].toLowerCase()).join(', ')}</p>`:''}${m.diff.length?`<p class="mu" style="margin-top:6px">À travailler : ${m.diff.slice(0,2).filter(i=>DCOURT[i]).map(i=>dcourt(i,P).toLowerCase()).join(', ')}</p>`:''}<button class="lien" data-a="ematch" data-v="${esc(m.id)}">Modifier ou ajouter mes chiffres</button></article>`:`<article class="carte"><div class="li ent"><b>${maj(fr(d,{weekday:'long',day:'numeric',month:'short'}))}</b>${montree(P,d)?'<span class="tag">Montré au coach</span>':''}</div><p style="margin-top:8px;font-size:17px">« ${esc(x.t)} »</p>${outils(d)}</article>`).join('')}${L.length>(V.pages||6)?'<button class="lien" data-a="pagesplus">Voir plus de pages</button>':''}</section></div>`}
// Raconter un match : cinq questions, une par écran.
function vMatchCourt(){const d=V.d,P=P0(),e=V.em||0,T=5;let h='';
 if(e===0)h=`<h2>Tu as gagné ?</h2>${choix([['emr','V','Oui, victoire','trophy',d.res==='V'],['emr','D','Non, défaite','repeat',d.res==='D'],['emr','','Je ne sais plus','info',false]])}${V.we?`<p class="lab" style="margin-top:18px">C'était…</p>${seg('D.date',[[V.we,'Samedi'],[addD(V.we,1),'Dimanche']],{l:'Jour du match'})}<button class="lien" data-a="autrejour">Un autre jour</button>`:chp('D.date','Le jour du match',{type:'date'})}`;
 if(e===1)h=`<h2>Tes temps forts ?</h2>${choix(FORTS.map((x,i)=>['fort',i,x[0],(d.forts||[]).includes(i)?'check':'',(d.forts||[]).includes(i)]))}${privOk()?`<label><p class="lab" style="margin-top:20px">Ta plus belle action (si tu veux)</p><textarea data-b="V.ma.t" id="momc" maxlength="300" placeholder="Une phrase suffit.">${esc(V.ma.t)}</textarea></label><label class="ck"><input type="checkbox" data-b="V.ma.p" ${V.ma.p?'checked':''}><span>Montrer cette phrase à mon coach</span></label>`:''}${bt('ems','Continuer','w','dr')}`;
 if(e===2)h=`<h2>Qu'est-ce qui a été dur ?</h2>${choix((V.dtout?DCOURT.map((x,i)=>i):DPREM.concat(d.diff.filter(i=>!DPREM.includes(i)))).map(i=>['diff',i,dcourt(i,P),d.diff.includes(i)?'check':'',d.diff.includes(i)]))}${V.dtout?'':'<button class="lien" data-a="dtout">Autre chose</button>'}${bt('ems',d.diff.length?'Continuer':'Rien de tout ça','w','dr')}`;
 if(e===3)h=`<h2>Tu avais confiance en toi ?</h2>${choix([[4,'forme'],[3,'ok'],[2,'fatigue']].map(x=>['emc',x[0],CONF[x[0]],x[1],num((d.ress||{}).confiance)===x[0]]))}`;
 if(e===4)h=`<h2>Tu as mal quelque part ?</h2>${choix([['emd','false','Non, tout va bien','check'],['emd','true',"Oui, j'ai mal",'alert']])}<button class="lien" data-a="emplus">Ajouter mes points et mes tirs</button>`;
 return tetiere('Mon match',`Question ${e+1} sur ${T}`)+`<div class="in"><section class="une"><div class="pas4" aria-hidden="true">${[...Array(T)].map((_,i)=>`<i class="${i<=e?'on':''}"></i>`).join('')}</div>${h}${V.err?`<p class="note" role="alert">${ic('alert')}<span>${V.err}</span></p>`:''}<button class="lien" data-a="${e?'emp':'annuler'}">${e?'Question précédente':'Annuler'}</button></section></div>`}

/* ---------- Mes progrès ---------- */
function vProgresJ(){const P=P0(),A=analyse(P),ax=axesDe(P,A)[0],Z=parZone(P),n=somme(Z.map(x=>x.n)),av=somme(Z.map(x=>x.av)),p=pct(n.r,n.a),q=av.a?pct(av.r,av.a):null;
 return tetiere('Mes progrès',"Tu te compares à toi, jamais aux autres.")+`<div class="in"><section class="une"><p class="cap">Mon objectif du moment</p><h2>${SK[ax].n}</h2><p>${A$(SK[ax].a)}</p></section>
 <section class="bloc"><h2>Mes tirs</h2><div class="carte">${n.a?`<div class="li"><span class="grand">${p}&nbsp;%</span><span>${n.r} réussis sur ${n.a}<br><span class="mu">en 4 semaines</span></span></div>${q===null?'':`<p style="margin-top:12px">${p>q?'<b>Tu progresses.</b> ':''}Avant, tu étais à ${q} %.</p>`}${Z.map(x=>`<div class="barre"><span>${ZON[x.z]}</span><b>${pct(x.n.r,x.n.a)} %</b><div class="jauge"><i style="width:${pct(x.n.r,x.n.a)}%"></i></div></div>`).join('')}`:'<p>Note tes tirs : ton pourcentage s\'affiche ici.</p>'}<div style="margin-top:18px">${bt('noter','Noter mes tirs','w','target')}</div></div></section>
 <section class="bloc"><h2>Pour aller plus loin</h2>${rang('tab','analyse','scan','Mon analyse','Ma force, mes axes, et pourquoi')}${rang('tab','detail','trend','Tous mes chiffres','Courbes, radar, distinctions, bilan')}</section></div>`}
const fTir=()=>feuille('Noter mes tirs',`${choix(Object.entries(ZON).map(([k,x])=>['tirz',k,x,'',V.tr.z===k])).replace('class="choix"','class="choix" style="grid-template-columns:1fr 1fr;margin-top:4px"')}<div class="cols" style="grid-template-columns:1fr 1fr">${chp('V.tr.r','Réussis',{num:1,max:300})}${chp('V.tr.a','Tentés',{num:1,max:300})}</div><div style="margin-top:18px">${bt('tirlibre','Enregistrer','w','check')}</div><p class="pt mu" style="margin-top:10px">Tes coachs voient tes scores.</p>`);

/* ---------- Mon coach ---------- */
const DEBUTS=["Je n'ai pas compris…",'Je manque de confiance quand…','Comment faire pour…'];
function vCoachJ(){const vs=PL_VOLETS.filter(v=>v.place==='coach');
 return tetiere('Mon coach','Pose ta question. Il te répond ici.')+`<div class="in"><section class="une">${typeof choixDest==='function'?choixDest():''}<label><h2>Ma question</h2><textarea id="msgtxt" data-b="V.msg" maxlength="2000" placeholder="Écris ici">${esc(V.msg)}</textarea></label>${V.ecr?`<p class="mu pt" style="font-size:15px;margin-top:6px">À propos de : ${esc(V.ecr)}</p>`:''}<div class="chips" style="margin-top:12px">${DEBUTS.map(x=>`<button class="chip" data-a="debut" data-v="${esc(x)}">${x}</button>`).join('')}</div>${bt('envoyer','Envoyer','w','dr')}</section>
 ${vs.length?`<div class="bloc">${vs.map(v=>rang('tab',v.id,v.icone,v.nom,v.phrase)).join('')}</div>`:''}<section class="bloc"><h2>Nos échanges</h2>${fil(MOI.id)}</section></div>`}

/* ---------- Plus ---------- */
function vPlus(){return tetiere('Plus','')+`<div class="in" style="margin-top:-56px;position:relative">${PL_VOLETS.filter(v=>v.place!=='coach').map(v=>rang('tab',v.id,v.icone,v.nom,v.phrase)).join('')}${rang('tab','progres','trend','Mes progrès','Mes tirs et mes chiffres')}${volet('mental')?'':rang('tab','inner','heart','Inner Game','Mes outils pour la tête')}${rang('tab','profil','user','Mon profil','Mes infos et ce que je partage')}${rang('sortir','','lock','Se déconnecter','')}</div>`}

/* ---------- Fiche d'exercice : l'essentiel d'abord ---------- */
{const complet=fExo;fExo=function(id,k){if(V.mode!=='joueur')return complet(id,k);const e0=exo(S,id),P=P0();if(!e0)return'';const e=adapte(e0,P),alt=jeune(P)&&des14(e)?exo(S,des14(e)):null;const d=k?((P.week.done||{})[k]||null):null,bl=k&&e.phys&&!(P.week.valid&&V.W&&P.week.valid.sign===V.W.sign);
 return feuille(A$(e.n),`<p class="mu">${esc(e.m)} min · ${esc(e.mat)}</p>${e.eff&&analyse(P).stop?`<div class="stop"><div class="li">${ic('alert')}<h3>Pas maintenant</h3></div><p style="margin-top:8px">Tu as mal ou tu es très fatigué${P.profil.accord==='f'?'e':''}. Parle à ton coach d'abord.</p></div>`:''}${alt?`<div class="carte noir" style="margin-top:14px"><p class="cap">À partir de 14 ans</p><p>Garde-le pour plus tard. Essaie plutôt :</p><div style="margin-top:12px">${bt('exo',A$(alt.n),'','dr',`data-v="${esc(alt.id)}"`)}</div></div>`:''}${window.dessins?dessins(id,jeune(P)):''}${e.dg?`<div style="margin:14px 0">${terrain(e)}</div>`:''}${e.dose&&!alt?`<p style="font-size:18px;margin-top:12px"><b>${esc(e.dose)}</b></p>`:''}${jeune(P)&&!alt&&famDe(e)==='tir'&&zone(e)==='trois'?`<p class="note">${ic('target')}<span>Trop loin ? Avance d'un pas ou deux.</span></p>`:''}${num(P.profil.age)===null&&JEUNES[id]?`<p class="note">${ic('info')}<span>Quel âge as-tu ? <button class="lien" style="padding:0;min-height:0" data-a="monage">Indique-le</button> pour avoir le bon dosage.</span></p>`:''}<ol class="et" style="font-size:18px;margin-top:8px">${e.how.map(h=>`<li>${A$(h)}</li>`).join('')}</ol><p class="note">${ic('check')}<span><b>Réussi quand :</b> ${A$(e.ok)}</span></p>${e.phys||e.neuf&&e.fa==='phys'?`<p class="note">${ic('shield')}<span>${e.phys?'À faire avec un coach. ':''}Arrête-toi si tu as mal, et dis-le à un adulte.</span></p>`:''}
 ${/^https:\/\//.test(e.lien||'')?`<a class="bt n w" style="margin-top:14px" href="${esc(e.lien)}" target="_blank" rel="noopener">${ic('play','s')}Voir la vidéo</a>`:''}${compte(e)?carteTirs(e,P):''}${k?`<div style="margin-top:20px">${bl?`<p class="note">${ic('lock')}<span>Ton coach doit d'abord valider cet exercice.</span></p>`:`<p class="lab">C'était…</p>${seg('V.rt.diff',['facile','juste','difficile'])}<div style="margin-top:14px">${bt('valid',d?'Mettre à jour':"C'est fait",'w','check',`data-k="${esc(k)}"`)}</div>`}</div>`:alt||e.phys||e.eff&&analyse(P).stop?'':`<div style="margin-top:20px">${P.log.some(l=>l.ex===id&&l.date===today())?`<p class="note">${ic('check')}<span>Fait aujourd'hui. Bravo !</span></p>`:bt('jfait',"Je l'ai fait",'w','check',`data-v="${esc(id)}"`)}</div>`}
 <button class="lien" data-a="aide" data-v="${esc(id)}">Je n'ai pas compris, je demande à mon coach</button><details><summary>${ic('bas','s')}En savoir plus</summary><p><b>Objectif.</b> ${A$(e.obj)}</p>${e.err?`<p style="margin-top:8px"><b>À éviter.</b> ${A$(e.err)}</p>`:''}<p style="margin-top:8px"><b>Plus facile.</b> ${A$(e.fac)}</p><p style="margin-top:8px"><b>Plus dur.</b> ${A$(e.dur)}</p></details>`)}}

/* ---------- Création du profil : quatre questions, une par écran. Le reste se complète plus tard dans Mon profil. ---------- */
const OBJ=['shoot3','dribble','passe','defInd','finContact','confiance'];
function vNeuf(){const d=V.d,e=V.etape||0,T=4;let h='';
 if(e===0)h=`<label><h2>Ton prénom ?</h2><input data-b="D.prenom" id="nprenom" maxlength="20" autocomplete="given-name" value="${esc(d.prenom)}"></label><p class="lab" style="margin-top:18px">L'appli t'écrit…</p>${seg('D.accord',[['m','Au masculin'],['f','Au féminin']],{l:"L'appli t'écrit"})}${bt('nsuite','Continuer','w','dr')}`;
 if(e===1)h=`<h2>Ton âge ?</h2><p>Tes exercices sont adaptés à ton âge.</p>${choix([12,13,14,15,16,17,18].map(a=>['nage',a,a+' ans','',num(d.age)===a])).replace('class="choix"','class="choix" style="grid-template-columns:1fr 1fr"')}`;
 if(e===2)h=`<h2>Ton poste ?</h2>${choix(POSTES.map(x=>['nposte',x,poste({p:x,accord:d.accord},'p'),'',d.poste1===x&&!!d.vuposte]).concat([['nposte','','Je ne sais pas encore','info']]))}`;
 if(e===3)h=`<h2>Tu veux progresser en quoi ?</h2>${choix(OBJ.map(k=>['nobj',k,SK[k].n,'']).concat([['nobj','','Je ne sais pas','info']]))}`;
 return tetiere('Bienvenue !',`Question ${e+1} sur ${T}`)+`<div class="in"><section class="une"><div class="pas4" aria-hidden="true">${[...Array(T)].map((_,i)=>`<i class="${i<=e?'on':''}"></i>`).join('')}</div>${h}${V.err?`<p class="note" role="alert">${ic('alert')}<span>${V.err}</span></p>`:''}${e?`<button class="lien" data-a="nretour">Question précédente</button>`:''}</section></div>`}
{const o=vEdit;vEdit=function(){return V.neuf?vNeuf():o()}}
// Les qualités et les axes sont facultatifs : seuls le prénom, l'âge et une semaine non vide sont demandés.
{const o=verif;verif=function(i){if(i===2){V.err='';return true}return o(i)}}

/* ---------- Écrans ---------- */
Object.assign(VUES,{jour:vJour,semaine:vJour,exos:vBiblioJ,carnet:vCarnetJ,progres:vProgresJ,detail:()=>vProgres(),coach:vCoachJ,plus:vPlus,match:()=>V.d&&V.form==='match'&&V.neufm&&!V.complet?vMatchCourt():V.d&&V.form==='match'?vSaisie():vCarnetJ()});
const vueDe=t=>VUES[t]||(volet(t)||{}).vue||vJour;

/* ---------- Actions ---------- */
let ecoutePrive=false;
function ouvreCarnet(){if(ecoutePrive||typeof PRIVE==='undefined')return;ecoutePrive=true;PRIVE.apres.push(()=>{const a=document.activeElement;if(V.mode==='joueur'&&(V.tab==='carnet'||V.tab==='match'&&V.em===1)&&!V.sur&&!(a&&(a.id==='cnt'||a.id==='momc')))render()})}
const razBib=k=>Object.assign(V.f,{q:'',t:'',k:k||'',n:'',s:'',moi:false,fa:'',ss:'',l:''});
const suivre=(k,f)=>{const o=ACT[k];ACT[k]=(v,e)=>f(o,v,e)};
suivre('entrer',(o,v)=>{const P=S.players[v];if(P&&P.bienvenue)fvu.bienvenue=1;o(v);rangerSemaine(P);V.idee=0;razBib();V.tab='jour';V.cn=null;V.msg='';V.ecr='';ouvreCarnet();if(P&&!P.bienvenue){P.bienvenue=true;garder()}render(1)});
suivre('profok',(o,v,e)=>{const n=V.neuf;if(V.d&&!n&&JSON.stringify(V.d.sem)!==JSON.stringify(P0().profil.sem))delete V.d.jours;o(v,e);if(n&&!V.neuf&&!V.edit){V.tab='jour';render(1)}});
suivre('tab',(o,v,e)=>{rangerSemaine(P0());if(v==='exos'&&V.f.k)razBib();V.ecr='';V.err='';V.pages=0;if(v==='carnet')V.cn=null;o(v,e);if(v==='carnet'&&typeof PRIVE!=='undefined')PRIVE.lire();if(v==='coach')marquerLu()});
suivre('nmatch',(o,v,e)=>{V.em=0;V.dtout=false;V.ma={t:'',p:false};o(v,e);V.d.forts=[];const w=V.we=weekend(P0());if(w){const s=P0().profil;V.d.date=s.jours!=='exemple'&&s.sem[6].includes('match')&&!s.sem[5].includes('match')?addD(w,1):w;render(1)}});
suivre('matchok',async(o,v,e)=>{const P=P0(),d=V.d,a=V.neufm&&V.ma&&V.ma.t.trim();if(d&&!d.adv)d.adv='Match';o(v,e);if(V.d)return;V.tab=d.date>=addD(today(),-7)&&V.neufm?'jour':'carnet';render(1);const ok=a?await garderPage(P,'m-'+d.id,{t:a,d:d.date},V.ma.p):true;V.ma={t:'',p:false};if(a)render();direPage(ok,"C'est noté dans ton carnet.")});
suivre('matchsup2',(o,v,e)=>{const P=P0(),k='m-'+V.d.id;o(v,e);if(pagesDe()[k])garderPage(P,k,null);V.tab='carnet';render(1)});
suivre('annuler',(o,v,e)=>{const m=V.form==='match';o(v,e);if(m){V.tab='carnet';render(1)}});
Object.assign(ACT,{
 monage(){fermer();V.tab='profil';ACT.editer()},
 nsuite(){if(!(V.d.prenom||'').trim()){V.err='Écris ton prénom.';return render()}V.err='';V.etape=1;render(1)},
 nage(v){V.d.age=+v;V.err='';V.etape=2;render(1)},nposte(v){V.d.poste1=v;V.d.vuposte=true;V.etape=3;render(1)},
 nobj(v){V.d.axes=v?[v]:[];delete V.d.vuposte;V.d.jours='exemple';ACT.profok()},nretour(){V.err='';V.etape--;render(1)},
 forme(v){const P=P0(),f=()=>{P.etat.date=today();if(v!=='mal')P.etat.fatigue=FORME[v][1];noteJour(P,{f:v})};if(v==='mal'){f();ACT.mal()}else{change(f);render(1)}},
 sensj(v){V.sj=v;ouvrir(fSens)},
 sensok(v){const P=P0(),d=V.sj,stop=P.etat.douleur;fermer();if(d===today()){P.etat.date=d;noteJour(P,{f:v});change(()=>{if(v==='mal')P.etat.douleur=true;else P.etat.fatigue=FORME[v][1]});toast(v==='mal'?"Pas d'effort aujourd'hui. Dis-le à ton coach et à un parent.":stop?"C'est noté. Ton coach doit encore lever l'arrêt.":"C'est noté.")}else{noteJour(P,{f:v},d);garder();toast(v==='mal'?"C'est noté. Si tu as encore mal, touche le jour d'aujourd'hui.":"C'est noté.")}render()},
 pasjoue(v){P0().week.sansm=v;garder();render(1)},
 idee(){V.idee=(V.idee||0)+1;render()},
 bibk(v){V.tab='exos';razBib(v);render(1)},
 jfait(v){const P=P0();change(()=>{P.log.push({date:today(),ex:v,diff:null,com:'',k:'',w:P.week.start})});redes();toast("C'est noté.")},
 fort(v){const l=V.d.forts=V.d.forts||[],i=l.indexOf(+v);i>=0?l.splice(i,1):l.push(+v);render()},
 autrejour(){V.we=null;render()},
 async cnok(){const t=V.cn.t.trim(),P=P0(),k=today();if(!t&&!pagesDe()[k])return toast('Écris une phrase.');const p=garderPage(P,k,t?{t}:null,V.cn.p);render(1);direPage(await p,t?"C'est gardé.":'Page effacée.')},
 cnmontre(v){const P=P0(),m=montree(P,v);copiePage(P,v,m?null:pagesDe()[v]);V.cn=null;render();toast(m?'Ton coach ne la voit plus.':'Ton coach peut la lire.')},
 cnsup(v){confirmer('Effacer cette page ?','Tu ne pourras pas la retrouver.','cnsup2','Effacer',v)},async cnsup2(v){fermer();const p=garderPage(P0(),v,null);V.cn=null;render();direPage(await p,'Page effacée.')},
 cnlire(){PRIVE.lire()},
 pagesplus(){V.pages=(V.pages||6)+10;render()},
 emr(v){V.d.res=v||null;V.err='';V.em=1;render(1)},emc(v){V.d.ress.confiance=+v;V.em=4;render(1)},ems(){V.em++;render(1)},emp(){V.err='';V.em--;render(1)},dtout(){V.dtout=true;render()},
 emd(v){V.d.douleur=v==='true';ACT.matchok()},emplus(){V.complet=true;render(1)},
 noter(){V.tr={ex:'libre',r:null,a:null,z:'trois'};ouvrir(fTir)},tirz(v){V.tr.z=v;ouvrir(fTir)},tirlibre(){if(noterTir()){fermer();render();toast('Score enregistré.')}},
 debut(v){V.msg=v.replace('…',' ');render();const n=document.getElementById('msgtxt');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},
 aide(v){const e=exo(S,v);fermer();V.tab='coach';V.ecr=e?'Exercice « '+A$(e.n)+' »':'';render(1);marquerLu()}
});

/* ---------- Messages : la conversation est maintenant un onglet ---------- */
{const o=marquerLu;marquerLu=async function(){if(!MOI||MOI.role==='coach'||V.mode!=='joueur'||V.tab!=='coach'||!SB)return o();const ids=MSG.filter(m=>m.auteur_id!==MOI.id&&!m.lu).map(m=>m.id);if(!ids.length)return;MSG.forEach(m=>{if(ids.includes(m.id))m.lu=true});render();await SB.from('messages').update({lu:true}).in('id',ids)}}
{const o=rafraichir;rafraichir=function(){const t=document.getElementById('msgtxt'),p=V.mode==='joueur'&&V.tab==='coach'&&t&&document.activeElement===t?t.selectionStart:null;o();if(p!==null){const n=document.getElementById('msgtxt');if(n){n.focus({preventScroll:true});n.setSelectionRange(p,p)}}}}

/* ---------- Côté coach : les pages du carnet que le joueur a choisi de montrer ---------- */
{const o=cVue;cVue=function(P,Q){const L=Object.entries(objet(P.carnet)?P.carnet:{}).filter(x=>x[1].t).map(([k,x])=>[x.d||k,x]).sort((a,b)=>b[0]<a[0]?-1:1).slice(0,5);return o(P,Q)+(L.length?`<section class="bloc"><h2>Son carnet</h2><div class="carte"><p class="mu">Seulement les pages que ${esc(P.profil.prenom)} a choisi de montrer.</p>${L.map(([d,x])=>`<p style="margin-top:10px"><b>${fr(d)}.</b> « ${esc(x.t)} »</p>`).join('')}</div></section>`:'')}}
