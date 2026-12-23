/* =====================================================================
   FFBA PLAYER LAB · PRÉPARATION MENTALE
   Le joueur dit comment il se sent et lit une phrase. L'exercice ne vient que s'il le demande :
   une à deux minutes, une seule consigne par écran. Rien n'est conseillé d'office.
   Pour modifier une consigne : change son texte dans MENT ci-dessous.

   mot:['phrase','suite']                   ce que le joueur lit en premier
   Étapes possibles :
     {t:'consigne', s:'précision courte'}   un écran simple
     g:1 ou g:2 dans une consigne                le dessin à montrer (m_… dans dessins.js)
     {souffle:1}                            une minute de respiration guidée
     {mot:1}                                le joueur choisit son mot
     {reussite:1}                           le joueur garde une réussite (facultatif)
     {phrase:1}                             une phrase dure devient une consigne
     {routine:1}                            le joueur construit sa routine de lancer franc (voir LANCER)

   Qui voit quoi :
     - les conseils Inner Game (CONSEILS) : tous les joueurs, et les coachs dans leur onglet Inner Game ;
     - mot, routine et réussites : le joueur seul (table « prive », voir prive.js) ;
     - les coachs voient seulement le nombre d'exercices faits (P.mental.jours),
       jamais lesquels, car le choix de l'exercice dit déjà comment le joueur se sent.

   Ce volet n'est pas un soin. Le bouton « Ça ne va pas ? » reste affiché partout.
   Numéros vérifiés sur sante.fr et sante.gouv.fr le 22 décembre 2026.
   ===================================================================== */
const MENT=[
{id:'doute',ic:'flame',n:'Je doute',m:1,mot:["Douter, ça arrive à tout le monde.","Tu as déjà réussi des actions difficiles. Elles comptent toujours."],e:[
 {g:1,t:'Pense à une action que tu as réussie.',s:"Même petite. Même à l'entraînement."},
 {g:2,t:'Ferme les yeux et revois-la.',s:'Le bruit, le parquet, le ballon. Rouvre les yeux quand tu as fini.'},
 {reussite:1}],fin:'Relis tes réussites avant ton prochain match.'},
{id:'trac',ic:'heart',n:"J'ai le trac",m:2,mot:["Le trac, c'est normal.","Ton corps se prépare à jouer. Souffle lentement."],e:[
 {g:1,t:'Pose tes deux pieds au sol.',s:"Le trac est normal : ton corps se prépare à jouer."},
 {souffle:1},
 {g:2,t:'Dis-toi : « Je suis prêt{e}. »',s:'Une fois, dans ta tête.'}],fin:'Tu peux le refaire sur le banc ou dans le vestiaire.'},
{id:'rate',ic:'rotate',n:"J'ai raté",m:1,mot:["Une erreur, c'est une seule action.","La prochaine compte plus. Souffle et reviens défendre."],e:[
 {g:1,t:'Souffle longuement par la bouche.',s:'Relâche les épaules.'},
 {mot:1},
 {g:2,t:'Fais une action simple.',s:'En match : reviens défendre et annonce ton joueur.'}],fin:"Souffle, mot, action. Essaie-le à ton prochain entraînement."},
{id:'tete',ic:'eye',n:'Je pense à autre chose',m:1,mot:["Ça arrive à tout le monde.","Choisis une seule chose à faire, et fais-la."],e:[
 {g:1,t:'Regarde un seul point pendant dix secondes.',s:'Le cercle, ou un objet devant toi.'},
 {g:1,t:'Écoute un seul bruit.',s:'Le ballon, les baskets, une voix.'},
 {g:2,t:'Choisis une seule chose à faire maintenant.',s:'Exemple : « Je défends bas. »'}],fin:'Une seule chose à la fois. Tu y es.'},
{id:'dur',ic:'ear',n:'Je me parle mal',m:1,mot:["Parle-toi comme à ton coéquipier.","S'il ratait, tu l'encouragerais."],e:[{phrase:1}],fin:'Garde cette phrase pour ton prochain entraînement.'},
{id:'match',ic:'trophy',n:'Je joue bientôt',m:2,mot:["Tu t'es entraîné{e} pour ça.","Garde une seule idée en tête, et amuse-toi."],e:[
 {g:1,t:'Assieds-toi et ferme les yeux.',s:'Respire trois fois, puis rouvre-les.'},
 {g:2,t:'Imagine une action que tu réussis.',s:'Comme si tu y étais.'},
 {g:2,t:'Imagine une erreur. Tu souffles et tu continues.',s:'Tu joues déjà la suivante.'},
 {mot:1}],fin:'Tu as déjà commencé ton match.'}
];
// La routine de lancer franc se range avec les exercices de tir : elle s'ouvre depuis la fiche « bl2 » (index.html).
const LANCER={id:'lf',n:'Ma routine de lancer franc',fiche:'bl2',e:[{routine:1}],fin:'Fais-la avant chaque lancer, à l\'entraînement comme en match.'};
// Inner Game : les conseils que chaque joueur lit librement. [icône, situation, trois phrases au plus]
const CONSEILS=[
['cal','Avant le match',['Le trac veut dire que le match compte pour toi.','Choisis une seule chose à bien faire.','Souffle lentement trois fois avant d\'entrer.']],
['play','Pendant le match',['Joue l\'action en cours, pas la précédente.','Regarde le ballon, ton joueur, le cercle. Pas le score.','Parle à tes partenaires : ça te garde dans le match.']],
['rotate','Après une erreur',['Souffle.','Dis-toi un mot, par exemple « suivante ».','Reviens défendre tout de suite.']],
['users','Sur le banc',['Regarde le joueur que tu vas défendre.','Encourage ceux qui jouent.','Prépare ta première action.']],
['ear','Quand le coach te corrige',['Il parle de ton geste, pas de toi.','Regarde-le et écoute jusqu\'au bout.','Pas compris ? Demande-lui de te montrer.']],
['flame','Quand tu manques de confiance',['La confiance revient avec les actions simples.','Fais une bonne passe, un bon repli, un bon écran.','Repense à une action que tu as réussie.']],
['trophy','Après une défaite',['Tu as le droit d\'être déçu{e}.','Trouve une chose que tu as bien faite.','Trouve une chose à travailler. Ensuite, passe à autre chose.']],
['dumbbell','À l\'entraînement',['Viens avec une seule idée à travailler.','Rater fait partie de l\'apprentissage.','Compte tes efforts, pas seulement tes paniers.']],
['heart','Garder le plaisir',['Rappelle-toi pourquoi tu aimes jouer.','Ne te compare pas aux autres. Compare-toi à toi, il y a un mois.','Se reposer fait aussi progresser.']]
];
const MOTS=['Suivante','Reviens','Défense','Calme'];
const GESTES=['Pieds sur la ligne','Deux dribbles','Trois dribbles','Je souffle','Je regarde le cercle','Je dis mon mot','Je tire'];
const PHRASES=[['Je suis mauvais{e}','Je finis mon geste.'],['Je vais rater','Je regarde le cercle.'],["C'est ma faute",'Je défends la prochaine.'],['Les autres sont meilleurs','Je fais mon travail.']];
const AIDES=[
['3114','3114','Tu as des idées noires ou tu penses à te faire du mal','Jour et nuit'],
['119','119','On te fait du mal, ou tu es en danger chez toi ou ailleurs','Jour et nuit'],
['3018','3018','On te harcèle, en ligne ou en vrai','Tous les jours, de 9 h à 23 h'],
['0800235236','0 800 235 236','Tu veux parler de ce qui te pèse. Fil Santé Jeunes, 12-25 ans','Tous les jours, de 9 h à 23 h']];

document.head.insertAdjacentHTML('beforeend',`<style>
.mt{display:flex;flex-direction:column;min-height:100%;color:#fff}
.mt .pts{display:flex;gap:6px;flex:1}.mt .pts i{height:6px;border-radius:3px;background:#4a463e;flex:1;max-width:60px}.mt .pts i.on{background:var(--or)}
.mt .cor{flex:1;display:flex;flex-direction:column;justify-content:center;gap:14px;width:100%;max-width:560px;margin:0 auto;padding:24px 20px;text-align:center}
.mt .des{border-radius:14px;overflow:hidden;background:#F1EADC;width:min(100%,340px,42vh);margin:0 auto}.mt .des svg{display:block;width:100%}.fam .vig{width:100%;margin-bottom:6px}
.mt h2{font-size:clamp(28px,8vw,40px);line-height:1.15;color:#fff}.mt .pr{font-size:18px;color:#DAD4C8}
.mt .bas{position:sticky;bottom:0;background:#0f0f0f;padding:12px 20px calc(20px + env(safe-area-inset-bottom));display:grid;gap:4px;width:100%;max-width:560px;margin:0 auto}
.mt .bas .bt{width:100%;justify-content:center;min-height:56px;font-size:18px}.mt .bas .lien{color:#DAD4C8;justify-self:center}
.mt .chx{display:grid;gap:10px}.mt .chx button{min-height:54px;border:1.5px solid #5b564b;border-radius:12px;padding:12px 16px;font-size:18px;font-weight:600;color:#fff;text-align:center}
.mt .chx button.on{background:var(--or);border-color:var(--or);color:var(--noir)}.mt .chx.g2{grid-template-columns:1fr 1fr}
.mt input,.mt textarea{color:var(--noir);font-size:18px}
.mtaide{width:100%;display:flex;gap:12px;align-items:center;text-align:left;background:#fff;border:1.5px solid var(--orf);border-radius:var(--r);padding:14px 16px;font-weight:600;min-height:56px}
.mttel{display:block;background:#fff;border:1px solid var(--li);border-radius:var(--r);padding:14px 16px;margin-top:10px;color:inherit;text-decoration:none}.mttel b{font:800 24px var(--t)}
.mtre{padding:0;list-style:none}.mtre li{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #F0E9DA}.mtre span{min-width:0;overflow-wrap:anywhere}
</style>`);

const priv=()=>PRIVE.pret()?PRIVE.d:PRIVE.neuf();
{const o=quitter;quitter=function(){V.mt=null;V.mi='';o()}}

/* ---------- L'écran ---------- */
const mental7=P=>{const j=(P.mental||{}).jours||{};let n=0;for(let i=0;i<7;i++)n+=j[addD(today(),-i)]||0;return n};
const btAide=()=>`<button class="mtaide" data-a="mtaide">${ic('users')}<span style="flex:1">Ça ne va pas ? Trouve de l'aide</span>${ic('dr')}</button>`;
// Une rubrique repliée ; elle reste ouverte quand l'écran se redessine (V.ot, index.html).
const pli=(k,t,h,i)=>`<details class="carte" data-d="${k}" ${V.ot===k?'open':''} style="margin-top:12px"><summary style="padding:0">${ic(i||'bas',i?'':'s')}<span style="flex:1">${t}</span>${i?ic('bas','s'):''}</summary><div style="margin-top:14px">${h}</div></details>`;
// Une seule rubrique ouverte à la fois, sinon celle où l'on répond se refermerait au prochain dessin de l'écran.
document.addEventListener('toggle',ev=>{const n=ev.target;if(n.open&&n.dataset&&n.dataset.d)app.querySelectorAll('details[data-d][open]').forEach(x=>{if(x!==n)x.open=false})},true);
const lien=(v,i,t,p)=>`<button class="carte li" data-a="mi" data-v="${v}" style="width:100%;margin-top:12px;text-align:left">${ic(i)}<span class="g"><b>${t}</b><br><span class="mu pt">${p}</span></span>${ic('dr')}</button>`;
const conseils=()=>CONSEILS.map(([i,t,l],n)=>pli('c'+n,t,`<ul style="padding-left:20px;font-size:18px">${l.map(x=>`<li style="margin-bottom:8px">${A$(x)}</li>`).join('')}</ul>`,i)).join('');
function vMindset(P){const d=priv();
 return hero('Mindset','','',IMG.hall)+`<div class="in"><section class="bloc"><h2>Comment tu te sens ?</h2><div class="fams" style="margin-top:12px">${MENT.map(x=>`<button class="fam" data-a="mt" data-v="${x.id}">${window.vignette?vignette('m_'+x.id):ic(x.ic)}<b>${x.n}</b></button>`).join('')}</div></section>
 <section class="bloc">${lien('ig','book','Inner Game','Des conseils pour ta tête')}
 <div style="margin-top:12px">${btAide()}</div>
 ${PRIVE.ko&&!PRIVE.pret()?`<p class="note" style="margin-top:12px">${ic('alert')}<span>Tes réussites ne s'affichent pas pour l'instant. Réessaie plus tard.</span></p>`:d.mot||d.reussites.length?pli('moi',"Rien qu'à moi",`${d.mot?`<p class="cap">Mon mot</p><p class="gros">${esc(d.mot)}</p>`:''}${d.reussites.length?`<p class="cap" style="margin-top:14px">Mes réussites</p><ul class="mtre">${d.reussites.slice(-5).reverse().map(x=>`<li><span>${esc(x.t)}</span><button class="lien" data-a="mtsup" data-v="${esc(x.k)}" aria-label="Effacer cette réussite">Effacer</button></li>`).join('')}</ul>`:''}`):''}
 <p class="note" style="margin-top:12px">${ic('lock')}<span>Tes coachs ne voient ni ce que tu choisis, ni ce que tu écris. Ils voient juste combien d'exercices tu fais.</span></p></section></div>`}

/* ---------- Inner Game : les conseils, ouverts à tous ---------- */
function vConseils(P){return hero('Inner Game','Des conseils pour ta tête.','',IMG.hall)+`<div class="in"><section class="bloc"><button class="lien" data-a="mi" data-v="">Retour à Mindset</button><h2 style="margin-top:6px">Choisis un moment</h2>${conseils()}</section>
 <section class="bloc">${btAide()}${P.profil.ig?lien('par','lock','Mon parcours',igS(P)>8?'Parcours terminé':`Semaine ${igS(P)} sur 8`):''}</section></div>`}

/* ---------- Le parcours de huit semaines (repris du carnet validé), ouvert par un coach ---------- */
// Un défi pour la semaine, une question par jour. Le reste est replié.
function vParcours(P){const w=igS(P),W=IGW[Math.min(w,8)-1],r=w<=1?1:w<=4?4:8,g=P.ig,part=g.part||{};
 const code=()=>{const a=!!IG().pin;return`<div class="carte noir"><h3>${a?'Entre ton code':'Choisis un code à quatre chiffres'}</h3><p class="mu">Tes coachs ne le voient pas.</p><label class="ch"><span class="vh">${a?'Mon code':'Mon nouveau code'}</span><input id="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" style="color:#1A1A1A;max-width:170px;letter-spacing:.4em"></label>${V.err?`<p role="alert" style="margin-top:8px;color:var(--or)">${V.err}</p>`:''}<div class="li wrap" style="margin-top:14px">${bt('pin',a?'Ouvrir':'Créer mon code','','key')}${a?`<button class="lien" data-a="pinraz">J'ai oublié mon code</button>`:''}</div></div>`};
 const carnet=!PRIVE.pret()?`<div class="carte"><p>${PRIVE.ko?"Ton carnet ne s'ouvre pas pour l'instant. Réessaie plus tard.":'Ton carnet arrive…'}</p></div>`:V.igo?vCarnet(P):code();
 return hero('Mon parcours',w>8?'Parcours terminé. Garde ton repère.':`Semaine ${w} sur 8`,'',IMG.hall)+`<div class="in"><section class="bloc"><button class="lien" data-a="mi" data-v="ig">Retour aux conseils</button>
 <div class="carte"><p class="cap">Cette semaine</p><h2>${A$(W[0])}</h2><p style="font-size:18px;margin-top:8px">${A$(W[1])}</p></div>
 ${pli('plus','Aussi en match et chez moi',`<p class="cap">En match</p><p>${A$(W[2])}</p><p class="cap" style="margin-top:12px">Chez moi, à l'école</p><p>${A$(W[3])}</p>`)}
 ${w>8?'':pli('rdv',`Mon rendez-vous de la semaine ${r}`,`<p><b>${RDV[r].t}</b></p><p class="mu">Pense à :</p><ul style="padding-left:20px;margin-top:6px">${RDV[r].q.map(x=>`<li>${A$(x)}</li>`).join('')}</ul>`)}</section>
 <section class="bloc"><h2>Mon carnet</h2>${carnet}
 ${V.igo?pli('voit','Ce que mon coach voit',`<p class="mu">Il voit seulement ce que tu coches.</p>${[['repere','Mon repère'],['jours','Mes 14 derniers jours, en nombre'],['quest','Mes dernières réponses']].map(x=>`<label class="ck"><input type="checkbox" data-b="P.ig.part.${x[0]}" ${part[x[0]]?'checked':''}><span>${x[1]}</span></label>`).join('')}`)+`<button class="lien" data-a="igfer">Refermer mon carnet</button>`:''}
 <p class="note" style="margin-top:12px">${ic('info')}<span>Si tu es en danger, un adulte devra agir pour te protéger, même si c'était un secret.</span></p><div style="margin-top:12px">${btAide()}</div></section></div>`}
function vCarnet(P){const g=IG(),c=ig14(P),td=g.days[today()]||{},q=g.quests,f=q[0],l=q[q.length-1];
 return`<div class="carte"><h3>Aujourd'hui, j'ai tenu mon repère ?</h3><div class="chips" style="margin-top:12px">${[['seul',acc('Seul{e}',P)],['aide','Avec aide'],['pas','Pas encore'],['na',"Pas eu l'occasion"]].map(x=>`<button class="chip ${td.t===x[0]?'on':''}" data-a="igj" data-v="${x[0]}" aria-pressed="${td.t===x[0]}">${x[1]}</button>`).join('')}</div>${td.t||td.n?chp('V.ign',"Un mot dessus, si tu veux",{long:1,max:300})+bt('ignote','Garder ma note','l p','check'):''}</div>
 <div class="carte" style="margin-top:12px">${chp('I.repere','Mon repère',{long:1,max:300,aide:'(une phrase à tenir)',ph:"Ex. Quand le coach me reprend, j'écoute jusqu'au bout."})}</div>
 ${pli('jours','Mes 14 derniers jours',`<div style="display:flex;gap:5px;align-items:flex-end;height:76px" role="img" aria-label="${c.seul} fois seul, ${c.aide} avec aide, ${c.pas} pas encore">${[...Array(14)].map((_,i)=>{const e=g.days[addD(today(),i-13)],t=e&&e.t;return`<i style="flex:1;border-radius:4px 4px 0 0;height:${{seul:100,aide:66,pas:33}[t]||6}%;background:${{seul:'#1A1A1A',aide:'#C1A35F',pas:'#CFC5B0'}[t]||'#EAE2D2'}"></i>`}).join('')}</div><p style="margin-top:10px">${c.seul} fois ${acc('seul{e}',P)}, ${c.aide} avec aide, ${c.pas} pas encore.</p>`)}
 ${pli('quest','Comment je réagis',`<p class="mu">Six questions. Tu peux en passer.</p>${IGQ.map((x,i)=>`<div style="padding:12px 0;border-bottom:1px solid #F0E9DA"><p>${A$(x[1])}</p><div class="chips" style="margin-top:8px">${FREQ.map((n,j)=>`<button class="chip ${(V.qa||[])[i]===j?'on':''}" style="padding:8px 11px" data-a="igq" data-i="${i}" data-v="${j}" aria-pressed="${(V.qa||[])[i]===j}">${n}</button>`).join('')}</div></div>`).join('')}<div style="margin-top:14px">${bt('igqok','Enregistrer mes réponses','','check')}</div>${q.length>1?`<p style="margin-top:14px"><b>Depuis le ${fr(f.date)}</b></p>${IGQ.map((x,i)=>`<p>${x[0]} : avant « ${FREQ[f.r[i]]||'passé'} », maintenant « ${FREQ[l.r[i]]||'passé'} »</p>`).join('')}`:q.length?`<p class="mu" style="margin-top:12px">Rempli le ${fr(f.date)}. Refais-le en semaine 8 pour comparer.</p>`:''}`)}
 ${pli('prive','Mes notes privées',chp('I.prive','Rien que pour moi',{long:1,max:2000}))}`}
function vInner(){const P=P0();return V.mi==='par'&&P.profil.ig?vParcours(P):V.mi==='ig'?vConseils(P):vMindset(P)}
ACT.mi=v=>{V.mi=v||'';V.igo=false;V.ot=null;V.err='';render(1)};
{const o=ACT.tab;ACT.tab=(v,e)=>{V.mi='';o(v,e)}}
{const o=cIg;cIg=function(P,Q){const n=mental7(P);return`<section class="bloc"><h2>Les conseils que le joueur peut lire</h2><p class="mu">Choisis un moment pour en parler ensemble.</p>${conseils()}</section><section class="bloc carte"><h2>Exercices de préparation mentale</h2><p>${n?`${n} exercice${n>1?'s':''} fait${n>1?'s':''} ces sept derniers jours.`:'Aucun exercice ces sept derniers jours.'}</p><p class="mu pt" style="margin-top:6px">Le joueur garde pour lui ce qu'il choisit et ce qu'il écrit.</p></section>`+o(P,Q)}}

/* ---------- L'exercice, un écran à la fois ---------- */
let mtT=null;
const mtStop=()=>{clearInterval(mtT);mtT=null};
{const o=fermer;fermer=function(){mtStop();o()}}
const mtX=()=>V.mt.id===LANCER.id?LANCER:MENT.find(x=>x.id===V.mt.id);
const dMent=(x,g)=>g&&window.dessin1?`<div class="des">${dessin1('m_'+x.id,g)}</div>`:'';
function fMot(x){return`<div class="plein k" role="dialog" aria-modal="true" aria-label="${esc(x.n)}"><div class="mt"><div class="barh"><div class="pts"></div><button class="x" data-a="fermer" aria-label="Fermer">${ic('x')}</button></div><div class="cor">${dMent(x,2)}<h2>${A$(x.mot[0])}</h2><p class="pr">${A$(x.mot[1])}</p></div><div class="bas">${bt('fermer','Ça me va','','check')}<button class="lien" data-a="mtexo">Je veux un exercice (${x.m} min)</button></div></div></div>`}
function fMent(){const M=V.mt,x=mtX();if(M.lire)return fMot(x);const n=x.e.length,s=x.e[M.i],T=(t,p)=>`<h2>${A$(t)}</h2>${p?`<p class="pr">${A$(p)}</p>`:''}`;let c,b=bt('mtok','Suivant','','dr'),l='';
 if(!s){c=T('Bien joué.',x.fin);b=bt('mtfin','Terminer','','check')}
 else if(s.souffle){c=T('Respire avec le cercle.','Arrête si tu ne te sens pas bien.')+`<div class="souffle" id="mtc">60</div><p id="mts" class="pr" aria-live="polite">Une minute.</p>`;b=bt('mtsouf','Commencer','','play');l=`<button class="lien" data-a="mtok">Passer</button>`}
 else if(s.mot){c=T('Choisis ton mot.','Dis-le dans ta tête.')+`<div class="chx g2">${MOTS.map(m=>`<button data-a="mtmot" data-v="${m}" class="${M.mot===m?'on':''}" aria-pressed="${M.mot===m}">${m}</button>`).join('')}</div><label><span class="vh">Ou écris le tien</span><input data-b="V.mt.mien" maxlength="20" value="${esc(M.mien)}" placeholder="Ou écris le tien"></label>`}
 else if(s.reussite){c=T('Écris-la en une phrase.','Tes coachs ne la verront pas.')+`<label><span class="vh">Ma réussite</span><textarea data-b="V.mt.txt" maxlength="140" placeholder="Ex. Ma passe pour le dernier panier">${esc(M.txt)}</textarea></label>`;b=bt('mtok','Garder','','check');l=`<button class="lien" data-a="mtsans">Je préfère ne pas écrire</button>`}
 else if(s.phrase){const p=PHRASES[M.ph];c=p?dMent(x,2)+T('Dis plutôt :')+`<p class="gros" style="font-size:34px;color:var(--or)">« ${A$(p[1])} »</p><p class="pr">Répète-la trois fois dans ta tête.</p>`:T('Quelle phrase tu te dis ?')+`<div class="chx">${PHRASES.map((q,i)=>`<button data-a="mtph" data-v="${i}">« ${A$(q[0])} »</button>`).join('')}</div>`;if(!p)b=''}
 else if(s.routine){c=T('Touche tes gestes, dans l\'ordre.','Trois ou quatre suffisent.')+`<div class="chx">${GESTES.map(g=>{const k=M.r.indexOf(g);return`<button data-a="mtg" data-v="${esc(g)}" class="${k>=0?'on':''}" aria-pressed="${k>=0}">${k>=0?k+1+'. ':''}${g}</button>`}).join('')}</div>`;b=bt('mtok','Garder ma routine','','check')}
 else c=dMent(x,s.g)+T(s.t,s.s);
 return`<div class="plein k" role="dialog" aria-modal="true" aria-label="${esc(x.n)}"><div class="mt"><div class="barh"><div class="pts" role="img" aria-label="Étape ${Math.min(M.i+1,n)} sur ${n}">${x.e.map((_,i)=>`<i class="${i<=M.i?'on':''}"></i>`).join('')}</div><button class="x" data-a="fermer" aria-label="Fermer">${ic('x')}</button></div><div class="cor">${c}</div><div class="bas">${b}${l}</div></div></div>`}
const mtAff=()=>{ouvrir(fMent);const n=sur.querySelector('.plein');if(n)n.scrollTop=0};
const mtAvance=()=>{mtStop();V.mt.i++;mtAff()};
ACT.mt=v=>{ffin();const d=priv();V.mt={id:v,i:0,lire:v!==LANCER.id,mot:MOTS.includes(d.mot)?d.mot:'',mien:MOTS.includes(d.mot)?'':d.mot,txt:'',ph:null,r:d.routine.filter(g=>GESTES.includes(g))};mtAff()};
ACT.mtexo=()=>{V.mt.lire=false;mtAff()};
ACT.mtmot=v=>{V.mt.mot=v;V.mt.mien='';ouvrir(fMent)};
ACT.mtph=v=>{V.mt.ph=+v;mtAff()};
ACT.mtg=v=>{const r=V.mt.r,i=r.indexOf(v);if(i>=0)r.splice(i,1);else if(r.length<5)r.push(v);else toast('Cinq gestes au plus.');ouvrir(fMent)};
ACT.mtsans=()=>mtAvance();
ACT.mtok=async()=>{const M=V.mt,s=mtX().e[M.i];let fn=null;
 if(s&&s.mot){const m=M.mien.trim()||M.mot;if(!m)return toast('Choisis un mot.');fn=d=>{d.mot=m}}
 else if(s&&s.reussite){const t=M.txt.trim();if(!t)return toast('Écris une phrase, ou passe.');const k=Date.now().toString(36);fn=d=>{d.reussites=d.reussites.concat([{k,date:today(),t}]).slice(-100)}}
 else if(s&&s.routine){if(!M.r.length)return toast('Touche au moins un geste.');const r=M.r.slice();fn=d=>{d.routine=r}}
 if(fn){occupe(true);const ok=(PRIVE.pret()||await PRIVE.lire())&&await PRIVE.changer(fn);occupe(false);if(V.mt!==M||V.sur!==fMent)return;if(!ok)toast("Pas encore enregistré. Tu peux quand même continuer.")}
 mtAvance()};
ACT.mtfin=()=>{const f=V.mt.retour;if(f){ouvrir(f);const n=$('#mtlf');if(n)n.scrollIntoView({block:'center'});return}const P=P0();P.mental=P.mental||{};const j=P.mental.jours=P.mental.jours||{};j[today()]=(j[today()]||0)+1;garder();fermer();toast("C'est fait.");render()};
ACT.mtsup=async v=>{const ok=await PRIVE.changer(d=>{d.reussites=d.reussites.filter(x=>x.k!==v)});if(!ok)toast("Ce n'est pas effacé. Réessaie.");render()};
// Six respirations de dix secondes : quatre pour inspirer, six pour expirer.
ACT.mtsouf=(v,e)=>{const b=$('#mtc'),t=$('#mts');if(!b||mtT)return;const lent=matchMedia('(prefers-reduced-motion:reduce)').matches;let s=0;e.style.visibility='hidden';
 const f=()=>{if(!b.isConnected)return mtStop();if(s>=60)return mtAvance();const p=s%10;
  if(p===0){if(!lent){b.style.transition='transform 4s ease-in-out';b.style.transform='scale(1)'}t.textContent='Inspire par le nez…'}
  if(p===4){if(!lent){b.style.transition='transform 6s ease-in-out';b.style.transform='scale(.6)'}t.textContent='Expire par la bouche…'}
  b.textContent=60-s;s++};f();mtT=setInterval(f,1000)};

/* ---------- La routine, dans la fiche de l'exercice de tir ---------- */
// Seulement sur l'appareil du joueur : un coach qui ouvre la même fiche ne voit rien de plus.
function carteLancer(){if(V.mode!=='joueur'||!PRIVE.qui())return'';const r=priv().routine;
 return`<div class="carte" id="mtlf" style="margin-top:16px"><h3>Ma routine à moi</h3>${!PRIVE.pret()?`<p>${PRIVE.ko?"Ta routine ne s'affiche pas pour l'instant. Réessaie plus tard.":'Ta routine arrive…'}</p>`:`${r.length?`<ol class="et">${r.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:'<p>Choisis tes gestes. Ça prend une minute.</p>'}<div style="margin-top:14px">${bt('mtlf',r.length?'Changer ma routine':'Construire ma routine',r.length?'':'or','target')}</div>`}<p class="mu pt" style="margin-top:10px">Tes coachs ne la voient pas.</p></div>`}
{const o=fExo;fExo=function(id,k){const h=o(id,k);return id===LANCER.fiche?h.replace('<ol class="et"',t=>carteLancer()+t):h}}
// Une fois la routine gardée, on revient à la fiche d'où l'on vient.
ACT.mtlf=()=>{const f=V.sur;ACT.mt(LANCER.id);V.mt.retour=f};
PRIVE.apres.push(()=>{if(V.sur&&V.sur!==fMent&&$('#mtlf'))ouvrir(V.sur)});

/* ---------- Trouver de l'aide ---------- */
const fAideM=()=>feuille('Tu n\'es pas seul'+(P0().profil.accord==='f'?'e':''),`<p style="font-size:18px"><b>Parle à un adulte en qui tu as confiance.</b></p><p>Un parent, un coach, un prof, l'infirmière du collège ou du lycée.</p>
 <a class="mttel" href="tel:112" style="border:2px solid var(--noir)"><b>112</b><br>Danger tout de suite</a>
 <h3 style="margin-top:20px">Tu préfères appeler ?</h3><p class="mu">C'est gratuit et confidentiel.</p>${AIDES.map(a=>`<a class="mttel" href="tel:${a[0]}"><b>${a[1]}</b><br>${a[2]}<br><span class="mu pt">${a[3]}</span></a>`).join('')}
 <p class="mu pt" style="margin-top:14px">L'application ne prévient personne quand tu ouvres cette page.</p>`);
ACT.mtaide=()=>{ffin();ouvrir(fAideM)};
// Place dans l'onglet « Plus » de l'espace joueur simplifié (joueur.js). Cet écran contient aussi Inner Game.
window.PL_VOLETS=window.PL_VOLETS||[];
PL_VOLETS.push({id:'mental',nom:'Mindset',phrase:'Confiance, calme, concentration',icone:'heart',place:'plus',vue:()=>vInner()});
