/* =====================================================================
   FFBA PLAYER LAB · CALENDRIER DES PROS
   Onglet « Pros » : calendriers officiels, où voir les matchs en France, résumés vidéo.

   Aucun match n'est recopié ici : les boutons ouvrent les calendriers officiels,
   que les ligues tiennent à jour elles-mêmes.
   Seuls les grands rendez-vous sont écrits (« dates »). Chacun disparaît tout seul une fois passé.

   À REVOIR CHAQUE ÉTÉ : SAISON, les dates et les diffuseurs. Vérifié le 22 décembre 2026.
   Champs : n nom · ou pays ou niveau · qui équipes à suivre · cal calendrier officiel · yt résumés sur YouTube, chaîne officielle
   Betclic Élite : la playlist « Résumés Betclic Élite 26-27 » de DAZN change à chaque saison
   tv : [nom, 'gratuit' ou 'payant', précision, lien facultatif]
   dates : [premier jour, dernier jour, texte], au format AAAA-MM-JJ
   ===================================================================== */
const SAISON_PROS='2026-2027';
const LIGUES=[
 {id:'betclic',n:'Betclic Élite',ou:'Le championnat de France',
  cal:'https://lnb.fr/fr/calendar',yt:'https://www.youtube.com/playlist?list=PLdSbPeEeK7gk',
  tv:[["La Chaîne L'Équipe",'gratuit','Un match par journée, souvent le dimanche soir. Canal 21 de la télé.'],
      ['DAZN','payant','Tous les matchs.','https://www.dazn.com/fr-fr/p/basketball']],
  dates:[['2027-01-02','2027-01-02','All-Star Game à Paris'],['2027-02-19','2027-02-21','Leaders Cup à Aix-en-Provence']]},
 {id:'euroligue',n:'EuroLeague',ou:"Les plus grands clubs d'Europe",qui:'Clubs français : Paris et Lyon-Villeurbanne (ASVEL).',
  cal:'https://www.euroleaguebasketball.com/en/games/euroleague',yt:'https://www.youtube.com/@euroleague',
  tv:[['beIN SPORTS','payant','Tous les matchs de Paris et de Lyon-Villeurbanne, et une autre affiche à chaque journée.','https://www.beinsports.com/fr-fr'],
      ['EuroLeague TV','payant','Tous les matchs.','https://euroleague.tv/']],
  dates:[['2027-04-20','2027-04-23','Play-in'],['2027-04-27','2027-05-12','Playoffs'],['2027-05-28','2027-05-30','Final Four à Abu Dhabi']]},
 {id:'eurocup',n:'EuroCup',ou:"La deuxième compétition de l'EuroLeague",qui:'Clubs français : Bourg-en-Bresse (tenant du titre) et Le Mans.',
  cal:'https://www.euroleaguebasketball.com/en/games/eurocup',yt:'https://www.youtube.com/@BKTEuroCup',
  tv:[['EuroLeague TV','payant','Tous les matchs.','https://euroleague.tv/']],
  dates:[['2027-02-02','2027-02-12','Huitièmes de finale'],['2027-03-09','2027-03-19','Quarts de finale'],['2027-03-31','2027-04-09','Demi-finales'],['2027-04-21','2027-04-30','Finale']]},
 {id:'nba',n:'NBA',ou:'Le championnat nord-américain',qui:'Beaucoup de matchs se jouent la nuit en France. Dors, et regarde le résumé le lendemain.',
  cal:'https://www.nba.com/schedule',yt:'https://www.youtube.com/@NBA',
  tv:[['Prime Video','payant','Une sélection de matchs, dont celui de Paris.','https://www.primevideo.com/'],
      ['beIN SPORTS',"payant","Jusqu'à 9 matchs par semaine, et les finales.",'https://www.beinsports.com/fr-fr'],
      ['NBA League Pass','payant','Le service de la NBA, en direct et en replay.','https://www.nba.com/watch/league-pass-stream']],
  dates:[['2026-12-25','2026-12-25','Les matchs de Noël'],['2027-01-14','2027-01-14','San Antonio - La Nouvelle-Orléans, à Paris'],['2027-02-19','2027-02-21','All-Star Game à Phoenix'],['2027-04-13','2027-04-16','Play-in'],['2027-04-17','','Début des playoffs']]}
];

// « 19 au 21 février », « 31 mars au 9 avril », « 14 janvier »
function periodePros(a,b){const d=x=>new Date(x+'T12:00:00'),j=x=>x.getDate()===1?'1er':x.getDate(),m=x=>x.toLocaleDateString('fr-FR',{month:'long'}),A=d(a);
 if(!b||a===b)return`${j(A)} ${m(A)}`;const B=d(b);
 return m(A)===m(B)?`${j(A)} au ${j(B)} ${m(B)}`:`${j(A)} ${m(A)} au ${j(B)} ${m(B)}`}

function blocPros(){const auj=today(),
 lien=(u,t,i,c,l)=>`<a class="bt p ${c}" href="${u}" target="_blank" rel="noopener noreferrer" aria-label="${l} (s'ouvre dans un nouvel onglet)">${ic(i,'s')}<span>${t}</span></a>`;
 return LIGUES.map(g=>{const av=g.dates.filter(x=>(x[1]||x[0])>=auj).slice(0,2);
  return`<section class="carte pros" aria-labelledby="pros-${g.id}"><h2 id="pros-${g.id}">${g.n}</h2><p class="mu">${g.ou}</p>${g.qui?`<p class="pt" style="margin-top:6px">${g.qui}</p>`:''}
  <div class="prosb">${lien(g.cal,'Calendrier','cal','',`Calendrier officiel ${g.n}`)}${lien(g.yt,'Résumés','play','n',`Résumés ${g.n} sur YouTube`)}</div>
  ${av.length?`<h3>À ne pas rater</h3><ul>${av.map(x=>`<li><b>${periodePros(x[0],x[1])}</b><span>${x[2]}</span></li>`).join('')}</ul>`:''}
  <h3>Où voir les matchs</h3><ul>${g.tv.map(t=>`<li><b>${t[3]?`<a href="${t[3]}" target="_blank" rel="noopener noreferrer">${t[0]}</a>`:t[0]} <span class="tag ${t[1]==='gratuit'?'d':''}">${t[1]==='gratuit'?'Gratuit':'Payant'}</span></b><span>${t[2]}</span></li>`).join('')}</ul></section>`}).join('')}

function vPros(){return hero('Calendrier des pros',`Saison ${SAISON_PROS}. Choisis un match, regarde un joueur à ton poste.`)+`<div class="in"><div class="bloc cols d">${blocPros()}</div><p class="note">${ic('info')}<span>Payant : demande toujours à tes parents avant de t'abonner. Les résumés sur YouTube sont gratuits.</span></p></div>`}
// Même contenu dans l'espace coach.
function vProsCoach(){return`<h1 style="margin:10px 0 16px">Calendrier des pros</h1><div class="cols d">${blocPros()}</div>`}

// Déclaration pour le menu à cinq onglets (rangé dans « Plus »). Sans effet tant que ce menu n'est pas en ligne.
window.PL_VOLETS=window.PL_VOLETS||[];
PL_VOLETS.push({id:'pros',nom:'Calendrier des pros',phrase:'Betclic Élite, EuroLeague, EuroCup, NBA',icone:'tele',place:'plus',vue:()=>vPros()});
