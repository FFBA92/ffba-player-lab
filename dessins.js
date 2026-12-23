/* =====================================================================
   FFBA PLAYER LAB · DESSINS DES EXERCICES
   Deux dessins par fiche : un personnage articulé montre l'action.
   Le joueur est en maillot doré. Partenaire en blanc, défenseur en noir.

   Une scène est une suite de mots séparés par des espaces :
     pose@x        un personnage (poses dans POSES), x de 0 à 200
       <           regarde vers la gauche     ^20  décollé du sol de 20
       +           partenaire                 !    défenseur
       *           ballon dans les mains      ~    en dribble
       =objet      objet tenu : haltere, baton, balle, telephone, carnet, gourde, pomme
     panier@x mur@x plot@x marche@x banc@x chaise@x signal@x mannequin@x
     tapis lit echelle@x cible@x sac@x tele@x barre@x… (liste dans PROPS ; signal éteint = eteint@x)
     ballon@x,y  balle@x,y    ballon ou balle de tennis posés dans la scène
     va@x,y,x,y  flèche de déplacement      passe@x,y,x,y  passe en pointillés
     tir@x,y,x,y courbe du tir              rond@x,y,r     mouvement circulaire
     trait@x,y,x,y élastique tendu          bois@x,y,x,y   bâton    sangle@x  des mains à la barre
     dit@x,y,mot bulle de parole (les _ deviennent des espaces)     taille@.8  personnages plus petits
   ===================================================================== */
(()=>{
const SOL=164,OR='#C1A35F',NO='#1A1A1A',PEAU='#A9714B',PEAU2='#8E5C3B',GRIS='#8A8272';
const TR={toi:[OR,'#A88B4A',NO],eq:['#FFFFFF','#E3DCCB',GRIS],df:['#3A3A3A','#2A2A2A','#6B6455']};
const L={T:36,U:18,F:17,C:27,J:27,P:11};
const R=Math.PI/180,pt=(p,l,a)=>[p[0]+l*Math.sin(a*R),p[1]+l*Math.cos(a*R)];
/* Angles en degrés : 0 vers le bas, 90 vers l'avant, 180 vers le haut, -90 vers l'arrière.
   T buste (0 droit, 90 penché à l'horizontale) · H tête par rapport au buste
   a bras proche [bras, avant-bras] · b bras loin · j jambe proche [cuisse, tibia, pied] · k jambe loin
   F:1 = vu de face (angles vers l'extérieur) */
const POSES={
 debout:{T:0,a:[-6,8],b:[8,20],j:[2,-2],k:[-3,-6]},
 regarde:{T:3,H:12,a:[10,75],b:[20,85],j:[2,-2],k:[-5,-8]},
 pret:{T:28,H:-18,a:[25,105],b:[35,112],j:[52,-22],k:[30,-38]},
 menace:{T:26,H:-16,a:[-8,92],b:[38,78],j:[50,-24],k:[26,-40]},
 mainsPretes:{T:18,H:-10,a:[48,150],b:[60,155],j:[42,-22],k:[24,-36]},
 defense:{T:32,H:-24,a:[62,118],b:[88,92],j:[66,-24],k:[34,-48]},
 mainHaute:{T:16,H:-8,a:[150,172],b:[60,80],j:[46,-22],k:[20,-40]},
 brasHauts:{T:0,H:-6,a:[200,186],b:[150,174],j:[6,-6],k:[-4,-10]},
 armer:{T:12,H:-10,a:[92,176],b:[78,160],j:[40,-24],k:[24,-36]},
 tir:{T:-2,H:-12,a:[158,162],b:[142,170],j:[6,-8,40],k:[-2,-14,40]},
 fige:{T:0,H:-12,a:[156,160,],b:[120,150],j:[4,-3],k:[-4,-8]},
 tirUneMain:{T:2,H:-12,a:[95,176],b:[-4,8],j:[22,-14],k:[8,-22]},
 tirUneMain2:{T:-1,H:-12,a:[158,162],b:[-4,8],j:[4,-4],k:[-3,-8]},
 passe:{T:20,H:-12,a:[84,90],b:[80,88],j:[46,-6],k:[-22,-38]},
 passeUneMain:{T:18,H:-10,a:[84,88],b:[10,70],j:[44,-6],k:[-22,-40]},
 passeDebout:{T:6,H:-4,a:[82,88],b:[78,86],j:[12,-6],k:[-8,-16]},
 recoit:{T:14,H:-8,a:[74,96],b:[82,102],j:[36,-22],k:[18,-32]},
 course:{T:16,H:-8,a:[-52,28],b:[48,130],j:[66,-18],k:[-26,-76]},
 courseB:{T:16,H:-8,a:[50,132],b:[-50,30],j:[-26,-78],k:[66,-18]},
 trot:{T:8,H:-4,a:[-36,44],b:[34,115],j:[38,-20],k:[-16,-52]},
 depart:{T:42,H:-26,a:[-46,22],b:[48,122],j:[70,-24],k:[-32,-40]},
 marcher:{T:3,a:[-20,2],b:[20,42],j:[20,12],k:[-16,-26]},
 freine:{T:4,H:0,a:[34,98],b:[46,108],j:[52,4],k:[42,-34]},
 genouHaut:{T:2,a:[-38,44],b:[42,128],j:[92,2],k:[-2,-6]},
 talonFesse:{T:6,a:[-36,44],b:[36,118],j:[6,-140],k:[4,-4]},
 dribble:{T:24,H:-18,a:[22,62],b:[50,92],j:[48,-20],k:[14,-44]},
 dribbleBas:{T:46,H:-36,a:[26,42],b:[58,98],j:[78,-28],k:[50,-52]},
 dribbleHaut:{T:8,H:-6,a:[14,72],b:[34,86],j:[22,-14],k:[4,-22]},
 dribbleCourse:{T:22,H:-14,a:[30,72],b:[42,112],j:[60,-14],k:[-24,-66]},
 doubleDribble:{T:26,H:-20,a:[-14,26],b:[56,96],j:[48,-20],k:[20,-42]},
 protege:{T:30,H:-14,a:[-24,38],b:[62,96],j:[50,-20],k:[18,-44]},
 hanche:{T:26,H:-18,a:[-34,66],b:[-4,72],j:[48,-20],k:[20,-42]},
 menton:{T:8,H:-4,a:[34,150],b:[44,156],j:[34,-20],k:[14,-32]},
 enjambe:{T:22,H:-14,a:[30,74],b:[40,86],j:[62,-4],k:[-28,-44]},
 doublePas:{T:4,H:-14,a:[150,168],b:[70,150],j:[96,-6],k:[-8,-24,30]},
 finitionBasse:{T:-4,H:-18,a:[128,158],b:[40,96],j:[70,-30],k:[-12,-36,30]},
 lobe:{T:0,H:-16,a:[160,172],b:[90,150],j:[60,-40],k:[-6,-20,30]},
 rebond:{T:0,H:-14,a:[166,176],b:[160,172],j:[22,-36,30],k:[8,-48,30]},
 vertical:{T:0,H:-8,a:[176,180],b:[172,178],j:[8,-16,30],k:[0,-24,30]},
 elan:{T:44,H:-28,a:[-52,-44],b:[-44,-36],j:[74,-30],k:[66,-36]},
 envol:{T:-2,H:-10,a:[170,176],b:[162,170],j:[4,-6,20],k:[-4,-14,20]},
 reception:{T:34,H:-22,a:[40,70],b:[52,82],j:[74,-28],k:[66,-34]},
 receptionPied:{T:30,H:-20,a:[-30,30],b:[60,90],j:[56,-26],k:[-10,-84]},
 unPied:{T:2,a:[30,80],b:[44,96],j:[6,-8],k:[52,-46]},
 unPiedPasse:{T:4,H:-4,a:[78,92],b:[72,88],j:[8,-10],k:[44,-52]},
 squat:{T:36,H:-24,a:[26,150],b:[36,154],j:[88,-22],k:[80,-26]},
 squatHaut:{T:4,a:[20,148],b:[30,152],j:[4,-4],k:[-2,-8]},
 fenteArr:{T:2,a:[-4,8],b:[8,18],j:[88,-2],k:[-6,-88,30]},
 fenteDebout:{T:0,a:[-6,6],b:[8,16],j:[3,-3],k:[-4,-8]},
 charniere:{T:68,H:-26,a:[2,2],b:[8,8],j:[26,-10],k:[20,-14]},
 charnierebaton:{T:62,H:-10,a:[-150,-60],b:[-30,-110],j:[26,-10],k:[20,-14]},
 pompeHaut:{T:72,H:-6,a:[0,0],b:[6,4],j:[-70,-70,10],k:[-68,-70,10]},
 pompeBas:{T:84,H:-8,a:[-68,34],b:[-60,36],j:[-83,-83,10],k:[-81,-83,10]},
 planche:{T:82,H:-6,a:[0,90],b:[4,92],j:[-81,-81,10],k:[-79,-81,10]},
 plancheJambe:{T:82,H:-6,a:[0,90],b:[4,92],j:[-98,-98,10],k:[-79,-81,10]},
 dosGenoux:{T:-90,H:0,a:[180,180],b:[176,178],j:[172,86],k:[166,84]},
 dosOppose:{T:-90,H:0,a:[180,180],b:[-92,-92],j:[100,96],k:[170,86]},
 dosPlat:{T:-90,H:0,a:[84,88],b:[88,90],j:[142,34],k:[138,30]},
 pont:{T:-116,H:26,a:[84,88],b:[88,90],j:[112,8],k:[108,4]},
 dosBallon:{T:-90,H:0,a:[104,186],b:[114,172],j:[142,34],k:[138,30]},
 dosLance:{T:-90,H:0,a:[178,180],b:[172,176],j:[142,34],k:[138,30]},
 dosMur:{T:-90,H:0,a:[74,130],b:[78,134],j:[176,178,178],k:[170,176,176]},
 allonge:{T:-90,H:4,a:[74,128],b:[80,130],j:[90,90,178],k:[88,90,178]},
 tirageLoin:{T:-52,H:4,a:[128,128],b:[132,132],j:[52,52],k:[48,52]},
 tiragePres:{T:-44,H:4,a:[-8,128],b:[0,132],j:[44,44],k:[40,44]},
 marcheMonte:{T:20,H:-10,a:[-20,30],b:[30,70],j:[88,-6],k:[-2,-16]},
 marcheHaut:{T:0,a:[-30,50],b:[40,130],j:[0,-2],k:[92,2]},
 porte:{T:0,a:[-2,0],b:[4,6],j:[16,8],k:[-14,-22]},
 porteBas:{T:48,H:-24,a:[4,4],b:[10,8],j:[80,-26],k:[72,-32]},
 genoux:{T:0,H:0,a:[20,110],b:[28,114],j:[0,-90,-90],k:[-2,-90,-90]},
 genouxPenche:{T:38,H:-6,a:[64,120],b:[70,124],j:[-38,-90,-90],k:[-36,-90,-90]},
 tientChevilles:{T:52,H:-20,a:[20,26],b:[28,32],j:[68,-90,-90],k:[60,-90,-90]},
 pointes:{T:0,a:[60,96],b:[66,98],j:[2,-2,42],k:[-2,-4,42]},
 talonsBas:{T:0,a:[60,96],b:[66,98],j:[2,-2,112],k:[-2,-4,112]},
 cheville:{T:6,a:[30,120],b:[40,122],j:[52,-30],k:[-10,-58]},
 chevilleLoin:{T:2,a:[70,100],b:[80,104],j:[26,-4],k:[-14,-24]},
 molletMur:{T:18,H:-10,a:[84,96],b:[88,100],j:[44,-14],k:[-28,-28]},
 quadri:{T:0,a:[-20,-28],b:[84,92],j:[-8,-158],k:[2,-2]},
 ischio:{T:44,H:-14,a:[36,40],b:[30,34],j:[46,46,150],k:[24,-20]},
 fenteHanche:{T:-4,a:[26,70],b:[34,76],j:[88,-4],k:[-44,-90,-90]},
 incline:{T:57,H:-14,a:[2,2],b:[8,4],j:[-57,-57,20],k:[-54,-56,20]},
 inclineBas:{T:69,H:-18,a:[-30,80],b:[-24,82],j:[-69,-69,12],k:[-66,-68,12]},
 worldA:{T:62,H:-20,a:[4,2],b:[10,6],j:[104,-6],k:[-66,-70,10]},
 worldB:{T:56,H:-4,a:[178,180],b:[10,6],j:[104,-6],k:[-66,-70,10]},
 balance:{T:-4,a:[-30,-10],b:[84,94],j:[58,50],k:[0,-2]},
 balanceArr:{T:8,a:[30,40],b:[84,94],j:[-40,-56],k:[0,-2]},
 corde:{T:0,a:[12,58],b:[18,62],j:[8,-10,40],k:[2,-16,40]},
 assis:{T:0,a:[14,74],b:[20,78],j:[90,0],k:[86,-2]},
 assisTir:{T:0,H:-10,a:[92,176],b:[78,160],j:[90,0],k:[86,-2]},
 assisTir2:{T:0,H:-10,a:[156,162],b:[140,168],j:[90,0],k:[86,-2]},
 assisEcrit:{T:16,H:14,a:[20,86],b:[36,92],j:[90,0],k:[86,-2]},
 assisDoigt:{T:4,H:2,a:[84,92],b:[16,76],j:[90,0],k:[86,-2]},
 assisBoit:{T:-2,H:-16,a:[74,176],b:[18,76],j:[90,0],k:[86,-2]},
 assisMange:{T:8,H:4,a:[40,150],b:[36,88],j:[90,0],k:[86,-2]},
 souffleBas:{T:42,H:-6,a:[32,-2],b:[36,2],j:[34,-20],k:[26,-26]},
 respire:{T:0,H:-8,a:[14,112],b:[22,116],j:[3,-3],k:[-4,-8]},
 montre:{T:4,a:[88,92],b:[-4,10],j:[6,-4],k:[-8,-12]},
 montreHaut:{T:0,a:[120,176],b:[-4,10],j:[4,-4],k:[-6,-10]},
 parle:{T:4,a:[40,120],b:[-4,12],j:[6,-4],k:[-8,-12]},
 pousse:{T:22,H:-12,a:[78,88],b:[84,90],j:[48,-8],k:[-20,-36]},
 tient:{T:18,H:-10,a:[62,96],b:[70,98],j:[52,-24],k:[34,-38]},
 ecran:{T:4,a:[24,138],b:[34,-0],j:[20,-12],k:[-10,-24]},
 dos:{T:24,H:-14,a:[-40,-70],b:[-30,-64],j:[62,-24],k:[40,-44]},
 posteCible:{T:14,H:-8,a:[70,170],b:[-24,-50],j:[56,-22],k:[34,-40]},
 mainCible:{T:14,H:-6,a:[82,100],b:[-30,30],j:[58,-14],k:[-22,-62]},
 lacheBalle:{T:0,a:[88,90],b:[-4,8],j:[4,-4],k:[-5,-8]},
 plonge:{T:40,H:-24,a:[58,62],b:[-20,30],j:[70,-14],k:[-30,-48]},
 lanceHaut:{T:14,H:-24,a:[22,62],b:[70,150],j:[36,-20],k:[14,-34]},
 jongleA:{T:0,H:-14,a:[10,94],b:[18,130],j:[3,-3],k:[-4,-8]},
 autourTete:{T:0,a:[120,-130+360],b:[140,-150+360],j:[4,-4],k:[-4,-8]},
 autourTaille:{T:4,a:[16,96],b:[22,98],j:[8,-6],k:[-4,-12]},
 huit:{T:62,H:-40,a:[14,20],b:[6,-14],j:[66,-26],k:[-2,-52]},
 basMains:{T:58,H:-40,a:[24,30],b:[-20,-28],j:[72,-26],k:[62,-34]},
 dansDos:{T:12,H:-8,a:[-46,-28],b:[34,84],j:[40,-18],k:[10,-38]},
 velo:{T:36,H:-22,a:[52,72],b:[56,74],j:[66,-8],k:[24,-34]},
 pivot:{T:20,H:-10,a:[-20,70],b:[0,76],j:[46,-14],k:[-18,-30]},
 recul:{T:-8,H:4,a:[14,66],b:[40,92],j:[40,14],k:[-14,-46]},
 ecrase:{T:30,H:-20,a:[40,84],b:[46,86],j:[60,-10],k:[-18,-46]},
 /* de face */
 defFace:{F:1,a:[62,104],b:[62,104],j:[48,2],k:[48,2]},
 glisse:{F:1,a:[70,100],b:[70,100],j:[62,24],k:[36,-8]},
 glisse2:{F:1,a:[70,100],b:[70,100],j:[30,-10],k:[30,-10]},
 bandeA:{F:1,a:[24,-60],b:[24,-60],j:[24,4],k:[24,4]},
 bandeB:{F:1,a:[24,-60],b:[24,-60],j:[46,26],k:[24,4]},
 laterale:{F:1,a:[70,100],b:[10,6],j:[40,14],k:[6,-40]},
 patineur:{F:1,a:[80,110],b:[40,20],j:[16,-4],k:[-20,-74]},
 etireA:{F:1,a:[40,-90],b:[40,-90],j:[5,3],k:[5,3]},
 etireB:{F:1,a:[92,90],b:[92,90],j:[5,3],k:[5,3]},
 coudeA:{F:1,a:[6,-90],b:[6,-90],j:[5,3],k:[5,3]},
 coudeB:{F:1,a:[6,84],b:[6,84],j:[5,3],k:[5,3]},
 poserFace:{F:1,a:[28,-120],b:[28,-120],j:[20,6],k:[20,6]},
 deuxDirections:{F:1,a:[86,88],b:[86,88],j:[34,2],k:[34,2]},
 huitFace:{F:1,a:[10,-10],b:[34,14],j:[46,6],k:[46,6],bas:14},
 toucheFace:{F:1,a:[12,-6],b:[12,-6],j:[50,10],k:[50,10],bas:16},
 croiseFace:{F:1,a:[20,-20],b:[46,30],j:[40,4],k:[40,4]},
 bouge:{F:1,a:[24,10],b:[24,10],j:[12,2],k:[12,2]},
 squatFace:{F:1,a:[150,186],b:[150,186],j:[62,-8],k:[62,-8]},
 mainsDessus:{F:1,a:[150,186],b:[150,186],j:[8,3],k:[8,3]},
 mainsDessus2:{F:1,a:[130,170],b:[160,196],j:[8,3],k:[8,3]},
 echA:{F:1,a:[40,120],b:[20,60],j:[10,2],k:[34,-30]},
 echB:{F:1,a:[20,60],b:[40,120],j:[34,-30],k:[10,2]},
 plancheCote:{F:2}, plancheCoteBas:{F:2,bas:1}
};
const li=(a,b,c,w)=>`<path d="M${a.map(n1)}L${b.map(n1)}" stroke="${c}" stroke-width="${w}"/>`,n1=v=>Math.round(v*10)/10;
const pl=(p,c,w)=>`<path d="M${p.map(q=>q.map(n1)).join('L')}" stroke="${c}" stroke-width="${w}"/>`;
const mi=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const balle=(x,y,r)=>r<5?`<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="#C9D84A" stroke="#7C8A1E" stroke-width="1"/>`:`<g transform="translate(${n1(x)} ${n1(y)})" fill="none" stroke="#5A2F12" stroke-width="1.100"><circle r="${r}" fill="#D9782D"/><path d="M-${r} 0h${2*r}M0-${r}v${2*r}M-${r*.7}-${r*.7}q${r*.8} ${r*.7} 0 ${r*1.4}M${r*.7}-${r*.7}q-${r*.8} ${r*.7} 0 ${r*1.4}"/></g>`;
function tete(c,ang,face){const g=face?`<circle r="9.500" fill="${PEAU}"/><path d="M-9.500-1a9.500 9.500 0 0 1 19 0q-9.500-5-19 0z" fill="${NO}"/><path d="M-9.300-2q9.300-4.500 18.600 0" stroke="${OR}" stroke-width="2.200" fill="none"/><path d="M-3.500 2v.1M3.500 2v.1" stroke="${NO}" stroke-width="2.200"/><path d="M-2.500 5.500q2.500 1.600 5 0" stroke="${NO}" stroke-width="1.200" fill="none"/>`:`<path d="M8 -1l3.500 3.200-3.500 1.300z" fill="${PEAU}"/><circle r="9.500" fill="${PEAU}"/><path d="M8.500-4.500A9.500 9.500 0 1 0-6.500 7Q-3 2-2-3z" fill="${NO}"/><path d="M9-3.200L-8.500-3.800" stroke="${OR}" stroke-width="2.200"/><path d="M5 .600v.1" stroke="${NO}" stroke-width="2.200"/><path d="M5 5.300l3-.500" stroke="${NO}" stroke-width="1.200"/>`;return`<g transform="translate(${n1(c[0])} ${n1(c[1])}) rotate(${n1(ang)})" stroke-linecap="round">${g}</g>`}
function objet(o,h,h2){const[x,y]=h.map(n1);return{haltere:`<path d="M${x-9} ${y}h18" stroke="${GRIS}" stroke-width="3"/><path d="M${x-9} ${y-5}v10M${x+9} ${y-5}v10" stroke="${NO}" stroke-width="5"/>`,telephone:`<rect x="${x}" y="${y-8}" width="7" height="13" rx="1.500" fill="${NO}"/>`,carnet:`<path d="M${x-6} ${y-1}l16-4 2 5-16 4z" fill="#fff" stroke="${NO}" stroke-width="1.200"/>`,gourde:`<rect x="${x-3}" y="${y-12}" width="8" height="15" rx="2" fill="#5E8CA8"/><rect x="${x-1}" y="${y-16}" width="4" height="4" fill="${NO}"/>`,pomme:`<circle cx="${x+3}" cy="${y-3}" r="4.500" fill="#B5442E"/>`,balle:balle(+x+3,+y,3.8)}[o]||''}
function perso(t,E){const m=t.match(/^([a-zA-Z0-9]+)@(-?[\d.]+)(.*)$/),P=POSES[m[1]];if(!P)return null;const x=+m[2],o=m[3],g=o.includes('<')?-1:1,up=+(o.match(/\^(-?[\d.]+)/)||[0,0])[1],eq=o.includes('+')?'eq':o.includes('!')?'df':'toi',[C,C2,SH]=TR[eq],tenu=(o.match(/=([a-z]+)/)||[])[1];
 let s='',mains=[],bas,pts=[];
 if(P.F===2){const y=P.bas?-9:0,e=[34,-6],sh=[34,-24+y*-.3],h=[4,P.bas?-8:-17],pi=[-46,-5];s=li(h,mi(h,pi,.5),SH,14)+li(mi(h,pi,.45),pi,PEAU,9)+li(pi,[pi[0]-3,pi[1]-8],'#F7F3EB',7)+li(sh,e,PEAU,7)+li(e,[50,-4],PEAU,7)+li(sh,h,C,18)+(P.bas?li(sh,[14,-14],PEAU,7):li(sh,[34,-58],PEAU,7))+tete([49,sh[1]-4],78,1);bas=0;mains=[[34,-58],[34,-58]];pts=[[-50,-12],[62,-26],[0,0]]}
 else if(P.F){const hy=0,sh=[[-11,-34],[11,-34]],hp=[[-6,0],[6,0]],J=[P.k,P.j].map((q,i)=>{const d=i?1:-1,k=pt(hp[i],L.C,q[0]*d),f=pt(k,L.J,q[1]*d);return[hp[i],k,f,d]}),A=[P.b,P.a].map((q,i)=>{const d=i?1:-1,c=pt(sh[i],L.U,q[0]*d),h=pt(c,L.F,q[1]*d);return[sh[i],c,h]});bas=Math.max(J[0][2][1],J[1][2][1])+5;
  J.forEach(([a,k,f,d])=>{s+=pl([a,k,f],PEAU,9)+li(a,mi(a,k,.72),SH,13)+li(mi(k,f,.72),f,'#fff',8)+li([f[0]-d,f[1]+2],[f[0]+d*6,f[1]+3],NO,7)});
  s+=`<path d="M-13 -35Q0-40 13-35L9 2H-9z" fill="${C}" stroke="${C}" stroke-width="5" stroke-linejoin="round"/>${eq==='eq'?'<path d="M-15-35L-11 4H11L15-35" stroke="#B9B09B" stroke-width="1" fill="none"/>':''}<path d="M0-38v-6" stroke="${PEAU}" stroke-width="7"/>`;A.forEach(q=>{s+=pl(q,PEAU,7)+li(q[0],mi(q[0],q[1],.3),C2,8)});s+=tete([0,-50+(P.bas||0)*.4],0,1);mains=[A[1][2],A[0][2]];pts=[J[0][2],J[1][2],J[0][1],J[1][1],[0,-54]]}
 else{const h=[0,0],n=pt(h,-L.T,-P.T),nn=pt(h,-(L.T-4),-P.T),ha=P.T+(P.H||0),tc=pt(n,-13,-(P.T+(P.H||0)*.6));
  const jb=q=>{const k=pt(h,L.C,q[0]),f=pt(k,L.J,q[1]),ta=q[2]===undefined?90:q[2],p=pt(f,L.P,ta);return[k,f,p]},br=q=>{const c=pt(nn,L.U,q[0]);return[nn,c,pt(c,L.F,q[1])]};
  const jn=jb(P.j),jf=jb(P.k),an=br(P.a),af=br(P.b);bas=Math.max(...[...jn,...jf].map(p=>p[1]+4.5),h[1]+8,n[1]+9,tc[1]+10,...[an,af].flatMap(a=>[a[1][1]+3.5,a[2][1]+3.5]));
  const jambe=([k,f,p],c,d)=>pl([h,k,f],c,9)+li(h,mi(h,k,.72),d?'#000':SH,13)+(d?`<g opacity=".25">${li(h,mi(h,k,.72),'#fff',13)}</g>`:'')+li(mi(k,f,.72),f,d?'#ddd':'#fff',8)+li(f,p,NO,7.5);
  s=pl(af,PEAU2,7)+li(af[0],mi(af[0],af[1],.35),C2,8)+jambe(jf,PEAU2,1)+jambe(jn,PEAU,0)+li(n,tc,PEAU,7)+li(mi(h,nn,.22),nn,eq==='eq'?'#B9B09B':C,19)+(eq==='eq'?li(mi(h,nn,.22),nn,C,17):'')+li(h,mi(h,nn,.04),SH,17)+tete(tc,ha,0)+'@@'+pl(an,PEAU,7)+li(an[0],mi(an[0],an[1],.35),C2,8);mains=[an[2],af[2]];pts=[h,nn,tc,...jn,...jf,an[1],af[1]];
 }
 const k=E.k,oy=SOL-up-bas*k,W=p=>[x+g*k*p[0],oy+k*p[1]];let b='',av='';
 if(/\*/.test(o)){const c=mi(mains[0],mains[1],.5),un=/UneMain|dos$|dribble|lance/.test(m[1]),q=un?mains[0]:c,d=Math.hypot(mains[0][0]-mains[1][0],mains[0][1]-mains[1][1]);b=balle(q[0]+(un?5:4),q[1]+(m[1].startsWith('dos')?-9:un&&q[1]<-40?-8:0),8.5)}
 if(o.includes('~')){const deux=/double/.test(m[1])||o.includes('~~');(deux?mains:[mains[0]]).forEach(q=>{const sy=bas-9,y=Math.min(sy,q[1]+(sy-q[1])*.62);b+=`<path d="M${n1(q[0]+3)} ${n1(q[1]+5)}V${n1(sy+7)}" stroke="${GRIS}" stroke-width="1.500" stroke-dasharray="3 3"/>`+balle(q[0]+3,y,8.5)})}
 if(tenu==='baton'){const c=mains[0];b+=/charniereb/.test(m[1])?li(pt([0,0],-52,-P.T).map((v,i)=>v+(i?-11:-4)),[-8,-8],'#8B5A2B',3.500):P.F?li([c[0]+10,c[1]],[mains[1][0]-10,mains[1][1]],'#8B5A2B',3.500):`<circle cx="${n1(c[0])}" cy="${n1(c[1])}" r="4" fill="#8B5A2B"/>`}
 else if(tenu==='altere2'){b+=objet('haltere',mains[0])}
 else if(tenu)b+=objet(tenu,mains[0],mains[1]);
 s=s.includes('@@')?s.replace('@@',b):s+b;
 E.mains.push(W(mains[0]),W(mains[1]));pts.concat(mains).forEach(p=>{const[u,v]=W(p);cadre(E,u-9*k,v-9*k,u+9*k,v+9*k)});if(/[*~]/.test(o))mains.forEach(p=>{const[u,v]=W(p);cadre(E,u-14*k,v-14*k,u+14*k,v+4*k)});
 return`<g transform="translate(${n1(x)} ${n1(oy)}) scale(${n1(g*k*100)/100} ${k})" fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</g>`}
const PROPS={
 panier:x=>`<path d="M${x+14} ${SOL}V20" stroke="${GRIS}" stroke-width="5"/><path d="M${x+10} 8v34" stroke="${NO}" stroke-width="4"/><path d="M${x-14} 36h22" stroke="#D9782D" stroke-width="3.500"/><path d="M${x-13} 38l4 15h9l4-15M${x-7} 38l5 15M${x+1} 38l-5 15" stroke="${GRIS}" stroke-width="1.200"/>`,
 mur:x=>`<path d="M${x} 14h12v150h-12z" fill="#CFC5B0"/><path d="M${x} 14v150" stroke="${GRIS}" stroke-width="2"/>`,
 plot:x=>`<path d="M${x-7} ${SOL}h14l-4.500-17h-5z" fill="#D9782D"/><path d="M${x-5} ${SOL-6}h10" stroke="#fff" stroke-width="3"/>`,
 marche:x=>`<path d="M${x-22} ${SOL-16}h44v16h-44z" fill="#CFC5B0" stroke="${GRIS}" stroke-width="1.500"/>`,
 banc:x=>`<path d="M${x-26} ${SOL-26}h52v7h-52zM${x-20} ${SOL-19}v19M${x+20} ${SOL-19}v19" fill="#CFC5B0" stroke="${GRIS}" stroke-width="2.500"/>`,
 chaise:x=>`<path d="M${x-14} ${SOL-62}v62M${x-14} ${SOL-27}h28v27" stroke="#8B5A2B" stroke-width="4"/>`,
 table:x=>`<path d="M${x-24} ${SOL-44}h48M${x-18} ${SOL-44}v44M${x+18} ${SOL-44}v44" stroke="#8B5A2B" stroke-width="4"/>`,
 signal:x=>`<path d="M${x-11} ${SOL}q11-15 22 0z" fill="#3FA36B"/><path d="M${x-14} ${SOL-14}l-5-5M${x} ${SOL-18}v-8M${x+14} ${SOL-14}l5-5" stroke="#3FA36B" stroke-width="2.500"/>`,
 eteint:x=>`<path d="M${x-11} ${SOL}q11-15 22 0z" fill="${GRIS}"/>`,
 mannequin:x=>`<path d="M${x} ${SOL}v-40M${x-12} ${SOL}h24" stroke="${GRIS}" stroke-width="4"/><path d="M${x-12} ${SOL-86}q12-7 24 0l-4 48h-16z" fill="#B5442E"/><circle cx="${x}" cy="${SOL-100}" r="9" fill="#B5442E"/><path d="M${x-11} ${SOL-82}l-9-22M${x+11} ${SOL-82}l9-22" stroke="#B5442E" stroke-width="6"/>`,
 machine:x=>`<path d="M${x-12} ${SOL-52}h24v44h-24z" fill="${NO}"/><path d="M${x-20} ${SOL-100}l12 48h16l12-48" stroke="${GRIS}" stroke-width="2.500"/><path d="M${x-15} ${SOL-78}h30M${x-20} ${SOL-100}h40" stroke="${GRIS}" stroke-width="2"/><circle cx="${x-7}" cy="${SOL-4}" r="4" fill="${GRIS}"/><circle cx="${x+7}" cy="${SOL-4}" r="4" fill="${GRIS}"/>`,
 tapis:()=>`<path d="M4 ${SOL-1}h192v6h-192z" fill="#7F9B8E"/>`,
 lit:()=>`<path d="M20 ${SOL-24}h160v15h-160z" fill="#fff" stroke="${GRIS}" stroke-width="1.500"/><path d="M26 ${SOL-9}v9M174 ${SOL-9}v9M18 ${SOL-52}v52" stroke="#8B5A2B" stroke-width="5"/><rect x="24" y="${SOL-33}" width="34" height="11" rx="5" fill="#E3DCCB"/>`,
 lune:x=>`<path d="M${x} 18a13 13 0 1 0 13 17a11 11 0 0 1-13-17z" fill="${OR}"/>`,
 echelle:x=>`<path d="M20 ${SOL+3}h160M20 ${SOL-4}h160M30 ${SOL-4}l-3 7M58 ${SOL-4}l-3 7M86 ${SOL-4}l-3 7M114 ${SOL-4}l-3 7M142 ${SOL-4}l-3 7M170 ${SOL-4}l-3 7" stroke="${OR}" stroke-width="2"/>`,
 cible:x=>`<circle cx="${x}" cy="88" r="11" stroke="#B5442E" stroke-width="2.500"/><circle cx="${x}" cy="88" r="4" fill="#B5442E"/>`,
 sac:x=>`<path d="M${x-20} ${SOL}v-20q20-8 40 0v20z" fill="${NO}"/><path d="M${x-10} ${SOL-22}q10-16 20 0" stroke="${OR}" stroke-width="3"/>`,
 tele:x=>`<path d="M${x} ${SOL-40}v40M${x-10} ${SOL}h20" stroke="${GRIS}" stroke-width="4"/><path d="M${x-7} ${SOL-104}h14v66h-14z" fill="${NO}"/><path d="M${x-7} ${SOL-98}v54" stroke="#5E8CA8" stroke-width="3"/>`,
 barre:x=>`<path d="M${x} ${SOL}V70" stroke="${GRIS}" stroke-width="4"/><circle cx="${x}" cy="70" r="5" fill="${NO}"/>`,
 ligne:x=>`<path d="M${x-6} ${SOL+1.5}h12" stroke="#fff" stroke-width="5" stroke-linecap="butt"/>`,
 assiette:x=>`<path d="M${x-13} ${SOL-48}h26" stroke="#fff" stroke-width="5"/><path d="M${x-8} ${SOL-52}q8-9 16 0z" fill="#3FA36B"/>`,
 bouclier:x=>`<rect x="${x-5}" y="${SOL-92}" width="11" height="46" rx="4" fill="#B5442E"/>`,
 veloR:x=>`<g stroke="${NO}" stroke-width="3"><circle cx="${x-26}" cy="${SOL-15}" r="15"/><circle cx="${x+30}" cy="${SOL-15}" r="15"/><path d="M${x-26} ${SOL-15}l18-28h30l8 28M${x-8} ${SOL-43}l12 28l18-28M${x-8} ${SOL-43}l-3-8M${x+22} ${SOL-43}l-2-12h8"/></g>`,
 cordeS:x=>`<ellipse cx="${x+3}" cy="${SOL-61}" rx="33" ry="64" stroke="#B5442E" stroke-width="2.200"/>`
};
// Demi-largeur et hauteur des objets, pour cadrer la scène au plus près.
const TAILLE={panier:[18,160],mur:[14,150],plot:[9,18],marche:[23,18],banc:[27,27],chaise:[17,64],table:[25,46],signal:[20,28],eteint:[12,10],mannequin:[21,110],machine:[21,102],lit:[0,54],lune:[15,150],cible:[12,90],sac:[21,32],tele:[12,106],barre:[6,100],ligne:[6,4],assiette:[14,60],bouclier:[7,94],veloR:[46,56],cordeS:[36,128]};
const cadre=(E,a,b,c,d)=>{const B=E.box;B[0]=Math.min(B[0],a);B[1]=Math.min(B[1],b);B[2]=Math.max(B[2],c);B[3]=Math.max(B[3],d)};
const fl=(a,b,c,d,col,x)=>{const t=Math.atan2(d-b,c-a),q=8,p1=[c-q*Math.cos(t-.5),d-q*Math.sin(t-.5)],p2=[c-q*Math.cos(t+.5),d-q*Math.sin(t+.5)],e=[c-5*Math.cos(t),d-5*Math.sin(t)];return`<path d="M${a} ${b}L${e.map(n1)}" stroke="${col}" stroke-width="3" ${x||''}/><path d="M${c} ${d}L${p1.map(n1)}L${p2.map(n1)}z" fill="${col}"/>`};
const MVT='#2F6F8F';
function plan(t){const E={k:1,mains:[],box:[999,SOL-60,-999,SOL]};let fond='',corps='',dev='';const T=t.trim().split(/\s+/);T.forEach(w=>{if(w.startsWith('taille@'))E.k=+w.slice(7)});
 T.forEach(w=>{const i=w.indexOf('@'),n=i<0?w:w.slice(0,i),v=i<0?'':w.slice(i+1);
  if(n==='taille')return;if(POSES[n]&&!v.includes(',')){corps+=perso(w,E);return}
  if(PROPS[n]){fond+=PROPS[n](+v||0);const q=TAILLE[n];if(n==='lit')cadre(E,14,SOL-54,184,SOL);else if(q)cadre(E,+v-q[0],SOL-q[1],+v+q[0],SOL);return}
  const a=v.split(',').map(Number);if(/^(va|passe|tir|trait|bois)$/.test(n))cadre(E,Math.min(a[0],a[2])-6,Math.min(a[1],a[3])-(n==='tir'?14:7),Math.max(a[0],a[2])+6,SOL);else if(/^balle|^ballon/.test(n))cadre(E,a[0]-11,a[1]-11,a[0]+11,SOL);else if(n==='rond')cadre(E,a[0]-a[2]-4,a[1]-(a[3]||a[2]*.4)-5,a[0]+a[2]+4,SOL);
  if(n==='ballon')dev+=balle(a[0],a[1],8.5);else if(n==='balle')dev+=balle(a[0],a[1],3.8);
  else if(n==='va')dev+=fl(...a,MVT);else if(n==='passe')dev+=fl(...a,'#B5702A','stroke-dasharray="6 5"');
  else if(n==='tir')dev+=`<path d="M${a[0]} ${a[1]}Q${(a[0]+a[2])/2} ${Math.min(a[1],a[3])-24} ${a[2]} ${a[3]}" stroke="#B5702A" stroke-width="2.500" stroke-dasharray="6 5"/>`;
  else if(n==='rond'){const[x,y,r]=a,ry=a[3]||r*.4;dev+=`<path d="M${x+r} ${y}A${r} ${ry} 0 1 1 ${x+r*.5} ${n1(y-ry*.87)}" stroke="${MVT}" stroke-width="2.800"/>`+`<path d="M${n1(x+r*.5-7)} ${n1(y-ry*.87-5)}l9 4-8 6z" fill="${MVT}"/>`}
  else if(n==='trait')dev+=`<path d="M${a[0]} ${a[1]}L${a[2]} ${a[3]}" stroke="#3FA36B" stroke-width="3.500"/>`;
  else if(n==='dit'){const p=v.split(','),m=p.slice(2).join(',').replace(/_/g,' '),W=Math.max(24,m.length*7+14),x=+p[0]-W/2,y=+p[1];cadre(E,x-3,y-3,x+W+3,SOL);dev+=`<path d="M${+p[0]-4} ${y+18}l2 9 7-9z" fill="#fff"/><rect x="${x}" y="${y}" width="${W}" height="20" rx="9" fill="#fff"/><text x="${x+W/2}" y="${y+14.5}" text-anchor="middle" font-size="12" font-weight="700" fill="${NO}" stroke="none">${m}</text>`}
  else if(n==='bois')dev+=li([a[0],a[1]],[a[2],a[3]],'#8B5A2B',3.500);
  else if(n==='sangle'){const h=E.mains[0];dev+=li(h,[a[0],70],'#B5442E',2.500)}
  else if(n==='bande'){const M=E.mains;dev+=`<path d="M${M[0].map(n1)}L${M[1].map(n1)}" stroke="#3FA36B" stroke-width="3.500"/>`}
  else console.warn('dessin : mot inconnu',w)});
 return{dedans:`<path d="M-200 ${SOL+1.5}h600" stroke="#CDBF9F" stroke-width="3"/>${fond}${corps}${dev}`,box:E.box}}
// Les deux images d'une fiche gardent la même échelle, cadrée au plus près des personnages.
function images(a,b){const P=[plan(a),plan(b)],w=Math.max(120,...P.map(({box:q})=>Math.max(q[2]-q[0]+10,(SOL-q[1]+15)/.89))),h=w*.89;
 return P.map(({dedans,box:q})=>`<svg viewBox="${[(q[0]+q[2]-w)/2,SOL+10-h,w,h].map(n1).join(' ')}" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${dedans}</svg>`)}
window.PL_DESSIN={POSES,PROPS,images};
// Les deux dessins d'une fiche. La version « _j » est celle des moins de 14 ans quand le geste change.
window.dessins=(id,jeune)=>{const d=jeune&&PL_DESSINS[id+'_j']||PL_DESSINS[id];if(!d)return'';const I=images(d[1],d[3]);return`<div class="dess">${I.map((g,i)=>`<figure>${g}<figcaption><b>${i+1}</b>${d[i*2]}</figcaption></figure>`).join('')}</div>`};
// Le second dessin seul, en vignette dans les listes.
window.vignette=(id,jeune)=>{const d=jeune&&PL_DESSINS[id+'_j']||PL_DESSINS[id];return d?`<span class="vig">${images(d[3],d[3])[0]}</span>`:''};
})();

/* Chaque fiche : légende 1, scène 1, légende 2, scène 2. */
window.PL_DESSINS={
/* ---- Tir avec la machine ---- */
dd1:['Pieds prêts avant la passe','machine@172 mainsPretes@50 passe@146,92,88,92','Tire, garde la main haute','panier@170 tir@50*^10 tir@74,26,158,30'],
dd2:['Entre dans la passe, mains prêtes','machine@172 recoit@50 passe@146,92,98,92','Tire sans baisser le ballon','panier@170 tir@50*^10 tir@74,26,158,30'],
dd3:['Cours, mains montées','plot@20 plot@180 course@70 va@110,150,165,150','Freine sur deux appuis, tire','panier@170 tir@50*^10 tir@74,26,158,30'],
dd4:['Cours vers le mannequin','mannequin@165 course@60 va@95,150,140,150','Appui fort, repars vers l’extérieur','mannequin@170 depart@100< va@70,150,20,150'],
dd5:['Près du cercle, ballon prêt','panier@150 armer@70*','Toujours le même geste','panier@150 tir@70*^8 tir@92,28,138,30'],
dd6:['Un ou deux dribbles','dribbleCourse@70~ va@112,120,165,120','Arrêt sur deux appuis, monte droit','panier@170 tir@60*^14 va@36,120,36,70'],
dd7:['Feinte : ballon et regard montent','armer@50* mannequin@130','Un dribble de côté, puis tire','mannequin@40 dribbleCourse@95~ va@140,120,185,120'],
dd8:['Défenseur loin : tire','tir@45*^8 defense@165!<','Il arrive vite : passe','passeUneMain@35* mainHaute@110!< recoit@172+< taille@.85'],
/* ---- Signaux lumineux ---- */
bp1:['Position basse, au centre','eteint@20 defFace@100 eteint@180','Glisse vers le signal','eteint@20 glisse@110 signal@180 va@130,60,172,60'],
bp2:['Dribble bas, yeux devant','dribbleBas@60~ eteint@140 eteint@180','Dis la couleur allumée','dribbleBas@60~ signal@140 eteint@180 dit@95,40,Vert_!'],
bp3:['Dribble main faible','dribbleBas@60~ eteint@165','Touche le signal, autre main','plonge@95~ signal@178'],
bp4:['Pars en dribble vers les signaux','dribbleCourse@50~ eteint@130 eteint@175 va@92,120,125,120','La couleur donne ton choix','signal@25 armer@85* dit@85,20,Vert_:_je_tire'],
bp5:['Pars du cercle, sprinte','panier@24 course@75 signal@175 va@112,140,155,140','Petits pas, une main haute','mainHaute@100 signal@150'],
bp6:['Ballon protégé, attends le signal','hanche@70* eteint@165','Un seul grand dribble','depart@80~ signal@165 va@125,120,160,120'],
/* ---- Mannequins ---- */
mq1:['Contourne, ballon loin de lui','mannequin@130 dribbleCourse@60~ va@80,30,150,30','Genou haut, vise le carré','panier@165 finitionBasse@110*^18'],
mq2:['Deux appuis forts','mannequin@160 menton@95*','Encaisse, puis monte','bouclier@72 envol@100*^14 panier@165 pousse@25+ taille@.9'],
mq3:['Ballon du côté opposé','mannequin@45 dribble@110~','Change de main avant le suivant','croiseFace@75~ mannequin@165 va@60,140,95,140'],
mq4:['Un dribble pour ouvrir l’angle','dribbleCourse@40~ mannequin@115 recoit@175+< taille@.85','Passe loin du mannequin','passeUneMain@35* mannequin@112 recoit@178+< passe@76,52,158,52 taille@.85'],
mq5:['Accélère, puis ralentis','dribbleCourse@50~ mannequin@150 va@90,120,125,120','Décale ton appui, finis haut','mannequin@55 doublePas@100*^16 panier@168'],
mq6:['Épaule contre l’écran','dribble@60~ ecran@108+< mannequin@165 taille@.95','Lis l’aide, puis choisis','passeUneMain@35* mannequin@105 mainCible@165+ passe@75,84,158,72 taille@.85'],
mq7:['Approche lentement','dribbleHaut@60~ mannequin@150','Accélère, épaule à sa hanche','mannequin@95 depart@120~ va@160,130,195,130'],
/* ---- Lecture du jeu ---- */
lj1:['Il vient sur toi : passe','passe@40* defense@105!< mainCible@165+ passe@66,60,155,60 taille@.85','Il reste : finis','panier@170 doublePas@105*^16 defense@45! taille@.9'],
lj2:['À trois, bien écartés','course@30+ dribbleCourse@95~ course@165+ taille@.8','Après le tir, reviens défendre','course@120< va@75,130,25,130 defense@165!<'],
lj3:['Utilise l’écran','dribble@50~ ecran@98+< defense@160!< taille@.9','L’aide vient : passe à l’opposé','passe@32* mainHaute@98!< recoit@172+< passe@66,60,155,60 taille@.8'],
lj4:['Il est loin : tire','tir@45*^8 defense@165!<','Il arrive trop vite : pars','mainHaute@75!< depart@110~ va@152,130,192,130'],
lj5:['Passe, regarde ton défenseur','passe@30* recoit@172+< defense@100!< passe@66,60,152,60 taille@.85','Il regarde le ballon : coupe','regarde@60! mainCible@115 va@150,130,192,130'],
lj6:['Attaque le cercle','dribbleCourse@45~ defense@120!< panier@172 taille@.9','L’aide vient : ressors','passe@95<* mainHaute@135!< recoit@22+ passe@58,96,45,96 taille@.85'],
lj7:['Chacun annonce','montre@50 defense@125! dit@60,14,Ballon_! dit@150,40,Aide_!','L’aide est finie : reviens','course@110< va@75,130,45,130 menace@30*+'],
lj8:['Compte les défenseurs','regarde@45* defense@120!< defense@165!< dit@60,14,Un,_deux… taille@.9','Avantage : continue. Sinon, pose','dribbleCourse@60~ va@100,120,160,120 defense@180!< taille@.9'],
/* ---- Ballon ---- */
bl1:['Ton corps entre lui et le ballon','defense@45! protege@95~','Enfermé : recule, change de main','recul@60~ defense@150!< va@50,30,15,30'],
bl2:['Ta routine, toujours la même','panier@168 dribbleHaut@55~ ligne@80','Souffle, puis tire','panier@168 fige@55* ligne@80 tir@78,38,156,30'],
bl3:['Cours, puis souffle longuement','souffleBas@100 dit@135,30,Pffff…','Ta routine, deux lancers','panier@168 fige@55* ligne@80 tir@78,38,156,30'],
bl4:['Protège, pivote loin de lui','defense@45! pivot@95* rond@105,160,24','Passe, puis prends sa place','passe@45* recoit@165+< passe@86,96,140,96'],
bl5:['Arrête-toi, une seconde d’équilibre','menace@95*','Pivote, ballon protégé','pivot@95* rond@100,158,28'],
bl6:['Les deux ballons ensemble','doubleDribble@95~~','Puis un haut, un bas','dribble@90~ ballon@150,105 va@150,120,150,150'],
/* ---- Défense ---- */
df1:['Pied avant pour l’orienter','defense@130!< dribble@50+~','Glisse, finis main haute','mainHaute@110< armer@45*+'],
df2:['Au tir, trouve ton joueur','regarde@70 pret@130!< dit@80,14,Tir_!','Dos contre lui, jambes fléchies','pousse@55! dos@110 panier@175'],
df3:['Rebond à deux mains, au menton','menton@80* panier@160','Pivote, passe sur le côté','passe@50* recoit@165+< passe@92,96,140,96'],
df4:['Trois pas de sprint','course@120< va@85,140,30,140','Protège le cercle, annonce','panier@24 defense@95 dit@110,30,Je_l’ai_!'],
df5:['Jouez trois contre trois','dribble@45~ defense@110!< recoit@165+< taille@.85','Repli rapide, même sans le coach','course@120< va@80,140,25,140'],
de1:['Hanches basses, dos long','defense@95','Une main ballon, une main passe','defFace@100'],
de2:['Glisse, trois appuis','glisse@80 va@115,60,170,60','Ouvre le pied, change de côté','glisse@120< va@85,60,30,60'],
de3:['Glisse trois appuis','glisse@75 plot@180 va@110,60,165,60','Tourne les hanches et sprinte','course@80 plot@180 va@115,140,165,140'],
de4:['Sprinte vers le tireur','course@50 armer@170+<* va@90,140,140,140 taille@.9','Petits pas, une main haute','mainHaute@85 armer@160+<* taille@.95'],
de5:['Ferme le milieu, laisse la ligne','defense@120< dribble@45+~ ligne@12','Coupe la route, main haute','mainHaute@115< armer@50+* ligne@12'],
de6:['Une balle dans chaque main','defFace@100 balle@52,78 balle@148,78','Il s’arrête : lève les mains','brasHauts@115< menace@50+*'],
de7:['Une main dans la ligne de passe','montre@110 pret@70! passeDebout@180+<* taille@.85','Il coupe : ouvre-toi et suis','courseB@125 course@70! va@160,140,192,140'],
de8:['Prends la place avant lui','defense@70 posteCible@125! taille@.95','Il reçoit : droit, bras hauts','brasHauts@65 hanche@120!*'],
de9:['Attends, pieds au sol','pret@130< dribbleCourse@45+~','Saute droit, bras vers le haut','vertical@125<^22 doublePas@55+*^10'],
de10:['Montre le ballon et ton joueur','menace@22+* deuxDirections@100 pret@180+< taille@.85','La passe part : ajuste ta place','glisse@95 passe@30,30,170,30 va@120,150,165,150'],
de11:['Montre-toi d’un pas','dribble@40+~ defense@105< dit@120,30,J’aide_!','Reviens vite vers ton joueur','course@85 recoit@180+< va@118,140,150,140 dit@80,20,Je_l’ai_!'],
de12:['Annonce l’écran','dribble@30+~ ecran@85+< parle@145< dit@145,14,Écran_! taille@.85','Passe au-dessus, puis reviens','dribble@130+~ defense@80 ecran@28+ va@62,40,120,40 taille@.85'],
de13:['Bougez tous à chaque passe','passe@25+* defense@75< defense@120 recoit@180+< taille@.75','Une aide, une reprise','dribble@50+~ defense@105< defense@165< va@160,30,120,30 taille@.8'],
de14:['Au tir, trouve ton joueur','regarde@80 pret@140!< dit@90,14,Tir_!','Ferme avec ton dos, puis saute','pousse@50! rebond@105^14 ballon@125,22'],
de15:['Pars dès le tir, feinte','armer@30+* depart@95 defense@180!<','Reprends, ne redescends pas','menton@95* panier@165 defense@45!'],
de16:['Au tir du coach, chacun bloque','dos@110 pousse@55! panier@175','Sortez le ballon, repli','passe@50* recoit@165+< passe@92,96,140,96'],
/* ---- Mental sur le terrain ---- */
mt1:['Tir raté : souffle longuement','respire@100 dit@135,30,Pffff…','Dis ton mot, repars défendre','defense@95 dit@110,30,Suivante_!'],
mt2:['Le coach corrige un point','parle@50+ debout@140< dit@70,14,Plus_bas','Redis-le avec tes mots','debout@50+ parle@140< dit@120,14,Je_fléchis_plus'],
mt3:['Annonce ce que tu vois','defense@80 dit@110,30,Écran_à_droite_!','Un mot utile après une erreur','parle@60 debout@140+< dit@80,14,On_continue_!'],
mt4:['Ouvert dans ta zone','recoit@50 passe@150,96,98,96 passeDebout@185+<*','Tire, sans attendre','panier@170 tir@50*^10 tir@74,26,158,30'],
/* ---- Mental à la maison ---- */
ps1:['Repense à ton match','chaise@84 assisDoigt@84=telephone dit@120,20,Mon_action','Écris trois moments','chaise@72 assisEcrit@72=carnet table@128'],
ps2:['Assis, yeux fermés, respire','chaise@90 assis@90 dit@130,30,Inspire','Revois une action réussie','chaise@50 assis@50 panier@172 ballon@150,20 dit@75,22,Je_me_vois'],
ps3:['Inspire par le nez, 4 secondes','respire@95 dit@130,24,1_2_3_4','Expire par la bouche, 6 secondes','respire@95 dit@130,24,1_2_3_4_5_6'],
ps4:['Ta phrase après une erreur','chaise@72 assisEcrit@72=carnet table@128 dit@110,30,J’ai_raté','Change-la en consigne','chaise@72 assisEcrit@72=carnet table@128 dit@110,30,Je_fléchis'],
ps5:['Prépare ton sac la veille','basMains@70 sac@120','Écris un seul objectif','chaise@72 assisEcrit@72=carnet table@128'],
ps6:['Note la remarque reçue','parle@45+ regarde@145<=carnet dit@65,14,Lève_la_tête','Choisis une chose à essayer','chaise@72 assisEcrit@72=carnet table@128 dit@110,30,Demain,_j’essaie'],
ps7:['Écris une annonce courte','chaise@72 assisEcrit@72=carnet table@128','Dis-la à la prochaine séance','defense@80 dit@110,30,Aide_ici_!'],
/* ---- Vidéo ---- */
vd1:['Regarde avant la passe','chaise@50 assis@50 tele@160','Fais pareil : regarde, puis reçois','regarde@60 passe@165,85,100,85'],
vd2:['Suis un joueur, pas le ballon','chaise@50 assisDoigt@50 tele@160','Dessine son déplacement','chaise@72 assisEcrit@72=carnet table@128'],
vd3:['Pause quand l’écran est posé','chaise@50 assisDoigt@50=telephone tele@160 dit@75,30,Pause','Où est le second défenseur ?','dribble@35~ ecran@90+< defense@165!< va@165,30,165,62 taille@.9'],
vd4:['Regarde ses pieds','chaise@50 assis@50 tele@160 dit@85,30,Ses_pieds','Bas, à une longueur de bras','defense@70 menace@155+<*'],
vd5:['Regarde ce qui suit l’erreur','chaise@50 assis@50 tele@160','Copie sa première action','course@110< va@75,140,25,140'],
vd6:['Regarde pieds et mains','chaise@50 assis@50 tele@160','Pieds prêts, mains hautes','mainsPretes@80 passe@180,92,122,92'],
vd7:['Compte les appuis','chaise@50 assis@50 tele@160 dit@85,30,Un,_deux','Essaie une finition','panier@165 doublePas@105*^18'],
/* ---- Récupération ---- */
rc1:['Marche tranquillement','marcher@90 va@115,130,165,130','Mouvements lents, sans forcer','tapis fenteHanche@95'],
rc2:['Mange, bois','chaise@68 assisMange@68 table@124 assiette@124','Pose le téléphone, dors tôt','lit lune@150 allonge@104^26 '],
rr1:['Mollet contre le mur','mur@148 molletMur@100','Cuisse : talon vers la fesse','mur@140 quadri@100'],
rr2:['Jambes contre le mur','mur@112 tapis dosMur@103','Mains sur le ventre, souffle','tapis dosMur@103 mur@112 dit@55,90,Pffff…'],
rr3:['Note l’heure du coucher','lune@165 chaise@72 assisEcrit@72=carnet table@128','Vise neuf heures de sommeil','lit lune@150 allonge@104^26'],
rr4:['Un vrai repas, trois heures avant','chaise@68 assisMange@68 table@124 assiette@124','Bois par petites gorgées','chaise@90 assisBoit@90=gourde'],
rr5:['Marche ou pédale doucement','veloR@100 velo@94^24','Tu dois pouvoir discuter','marcher@60 marcher@135+ dit@95,14,Ça_va_?'],
/* ---- Préparation physique ---- */
ph1:['Le coach montre le mouvement','tapis parle@40+ planche@135 taille@.9','Tu tiens la position propre','tapis pont@105'],
ph2:['Accélère','course@75 plot@175 va@112,140,160,140','Freine en petits pas, repars','freine@110 plot@165 va@95,30,45,30'],
pe1:['Course et genoux hauts','genouHaut@90 va@125,130,175,130','Fentes, puis équilibre','fenteArr@55 unPied@145'],
pe2:['Balance la jambe','mur@30 balance@100 rond@125,130,20,8','Fente, puis flexions lentes','fenteArr@50 squat@145'],
pe3:['Montées de genoux','genouHaut@90 va@125,130,175,130','Talons-fesses','talonFesse@90 va@125,130,175,130'],
pe4:['Le ballon autour de la taille','autourTaille@95* rond@103,98,32','Dribble en trottinant','dribbleCourse@80~ va@122,120,172,120'],
pm1:['Pied près du mur','mur@150 chevilleLoin@105','Le genou touche, talon au sol','mur@150 cheville@125'],
pm2:['Grande fente, mains au sol','tapis worldA@100','Ouvre le bras vers le plafond','tapis worldB@100 rond@110,70,18,18'],
pm3:['Bâton au-dessus de la tête','mainsDessus@100=baton','Descends, talons au sol','squatFace@95=baton'],
pg1:['Coudes sous les épaules','tapis planche@110','Une ligne droite, sans creuser','tapis planche@110 trait@30,122,150,108'],
pg2:['Coude sous l’épaule','tapis plancheCoteBas@95','Monte le bassin, bras en l’air','tapis plancheCote@95 va@92,120,92,104'],
pg3:['Bras et genoux vers le plafond','tapis dosGenoux@100','Allonge un bras et la jambe opposée','tapis dosOppose@100'],
pg4:['Bas, ballon devant toi','tient@95*','Il pousse, tu ne bouges pas','tient@55* pousse@160+< taille@.95'],
pf1:['Charge contre la poitrine','squatHaut@95=haltere','Descends, talons au sol','squat@95=haltere va@40,70,40,120'],
pf1_j:['Ballon contre la poitrine','squatHaut@95*','Descends, talons au sol','squat@95* va@40,70,40,120'],
pf2:['Debout, corps droit','fenteDebout@95','Recule un pied, descends droit','fenteArr@100 va@150,70,150,120'],
pf3:['Debout, dos long','debout@95=haltere','Recule les hanches, dos plat','charniere@85=haltere va@70,60,30,60'],
pf3_j:['Bâton le long du dos','debout@95 bois@84,48,84,112','Recule les hanches, dos plat','charnierebaton@85=baton va@70,50,30,50'],
pf4:['Corps droit, bras tendus','tapis pompeHaut@110','Descends d’un bloc','tapis pompeBas@110 va@175,80,175,125'],
pf4_j:['Mains sur le banc, corps droit','banc@118 incline@90','Descends d’un bloc','banc@118 inclineBas@78 va@60,60,60,95'],
pf5:['Bras tendus, corps droit','barre@142 tirageLoin@92 sangle@142','Tire les coudes en arrière','barre@142 tiragePres@92 sangle@142 va@60,50,30,50'],
pf6:['Pieds à plat, genoux pliés','tapis dosPlat@100','Monte le bassin, tiens 2 secondes','tapis pont@100 va@100,80,100,55'],
pf7:['Tout le pied sur la marche','marche@130 marcheMonte@105','Monte, genou opposé haut','marche@110 marcheHaut@110^16'],
pf8:['Prends les charges, jambes pliées','porteBas@95=haltere','Marche droit, petits pas','porte@85=haltere va@120,130,170,130'],
pv1:['Position basse, un pied devant','ligne@125 pret@90','Pousse fort, relève-toi peu à peu','depart@75 plot@180 va@120,140,168,140'],
pv2:['Sprinte et touche la ligne','basMains@110 plot@20 plot@175 ligne@134','Repars dans l’autre sens','depart@120< plot@20 plot@180 va@80,140,35,140'],
pv3:['Un appui par case','echelle@0 genouHaut@70 va@105,130,160,130','Entre et sors sur le côté','echelle@0 echB@100'],
pv4:['Sprinte le premier côté','plot@15 course@85 plot@185 va@120,140,170,140','Glisse bas sur le suivant','plot@15 glisse@95 plot@185 va@125,60,175,60'],
pv5:['Face à face, position basse','pret@55 pret@145+<','Il part : pars du même côté','course@60 course@125+ plot@190 taille@.9'],
pp1:['Laisse-toi tomber de la marche','marche@60 debout@66^16 va@110,60,110,120','Deux pieds, genoux fléchis, silence','marche@40 reception@120 dit@130,40,Chut'],
pp2:['Descends, bras derrière','elan@95','Bras vers le haut, saute','envol@95^14 va@140,140,140,80'],
pp3:['Pousse sur la jambe extérieure','ligne@100 laterale@60 va@95,60,150,60','Atterris sur l’autre pied, tiens','ligne@60 patineur@135'],
pp4:['Genoux presque tendus','cordeS@95 corde@95^8','Rebondis sur l’avant du pied','cordeS@95 corde@95^3 va@160,150,160,120'],
pp5:['Premier saut, touche le ballon','panier@165 rebond@115^20 ballon@140,18','Réception, ressaute aussitôt','panier@165 reception@110 va@70,140,70,70'],
pc1:['Sprinte jusqu’à la ligne','course@75 ligne@180 va@115,140,170,140','Reviens en marchant, souffle','marcher@115< ligne@180 va@85,130,35,130'],
pc2:['Slalome en dribble','plot@25 dribbleCourse@85~ plot@165','Finis au panier, repars','panier@165 doublePas@105*^18'],
pc3:['Deux contre deux, sans arrêt','dribble@35~ defense@95!< recoit@175+< taille@.85','Ballon perdu : défends tout de suite','defense@75 dribble@160!<~'],
pr1:['Tiens sur un pied','unPied@95','Échange des passes','unPiedPasse@50* recoit@165+< passe@92,82,140,82'],
pr2:['Corps droit, chevilles tenues','tapis genoux@120 tientChevilles@62+ taille@.95','Descends le plus lentement possible','tapis genouxPenche@115 tientChevilles@57+ taille@.95 va@180,70,180,120'],
pr3:['Position basse, élastique tendu','bandeA@95 trait@83,124,107,124','Un pas sur le côté','bandeB@90 trait@79,124,110,124 va@130,150,175,150'],
pr4:['Avant du pied sur la marche','mur@140 marche@118 talonsBas@102^16','Monte sur la pointe des pieds','mur@140 marche@118 pointes@102^16 va@60,120,60,80'],
pr5:['Écarte l’élastique','etireB@100 bande','Coude au corps, main vers dehors','coudeB@100 bande'],
/* ---- Dextérité ---- */
dx1:['Autour de la tête','autourTete@95 ballon@122,52 rond@95,55,30','Puis la taille, les genoux','autourTaille@95* rond@103,98,34'],
dx2:['Jambes écartées, ballon bas','huitFace@100 ballon@114,132','Dessine un huit autour des jambes','huitFace@100 ballon@84,136 rond@72,145,22 rond@128,145,22'],
dx3:['Deux mains devant','toucheFace@100 ballon@100,142','Puis deux mains derrière','basMains@95 ballon@92,148'],
dx4:['Dribble haut, fort','dribbleHaut@95~','Descends, tout en bas','dribbleBas@95~ va@50,80,50,130'],
dx5:['Croise devant, bas','croiseFace@100 ballon@92,138 va@125,150,75,150','Entre les jambes, puis dans le dos','dansDos@95 ballon@68,112 rond@92,112,34'],
dx6:['Bras au-dessus de la tête','mainsDessus@100 ballon@100,28','D’une main à l’autre, du bout des doigts','mainsDessus2@100 ballon@86,24 va@92,8,122,8'],
dx7:['Dribble d’une main','dribble@95~','Lance la balle de l’autre','lanceHaut@95~ balle@136,40 va@150,80,150,40'],
dx8:['Deux ballons en marchant','doubleDribble@80~~ va@130,110,175,110','Puis en alternant','dribbleCourse@80~ ballon@135,108 va@152,110,185,110'],
dx9:['Lance la première','jongleA@95 balle@125,30 balle@112,86 va@138,70,138,35','La seconde quand elle est en haut','jongleA@95 balle@128,26 balle@116,58'],
dx10:['Il tient la balle, bras tendu','lacheBalle@150+<=balle pret@50','Rattrape-la avant le 2e rebond','debout@165+< plonge@75 balle@128,130 va@128,82,128,118'],
dx11:['Face à face, un ballon chacun','dribble@45~ dribble@155+<~','Copie comme dans un miroir','dribbleBas@45~ dribbleBas@155+<~'],
dx12:['Avance, tête levée','dribbleHaut@50~ montreHaut@155+< va@90,140,120,140','Dis le nombre qu’il montre','dribble@50~ montreHaut@155+< dit@70,20,Trois_!'],
dx13:['Ballon côté extérieur','plot@50 dribbleCourse@90~ plot@160','Change de main entre deux plots','plot@30 croiseFace@100~ plot@170 va@75,150,125,150'],
dx14:['Attaque le plot','dribbleCourse@60~ plot@165 va@102,120,145,120','Recule, change de main, repars','recul@110~ plot@175 va@85,40,45,40'],
dx15:['Pars vite','dribbleCourse@75~ va@118,120,170,120','Freine net, ballon bas','dribbleBas@95~'],
/* ---- Tir ---- */
at1:['Ballon sur une main, coude dessous','panier@150 tirUneMain@85*','Pousse, garde la main haute','panier@150 tirUneMain2@85 tir@105,34,138,28'],
at2:['Attaque le plot, dernier dribble fort','dribbleCourse@60~ plot@150','Deux appuis, monte droit','panier@170 tir@60*^14 va@36,120,36,70'],
at3:['Il te suit : enroule l’écran','defense@35! course@80 ecran@130+< va@95,30,165,30 taille@.9','Pieds prêts, reçois et tire','panier@170 tir@55*^10 tir@79,26,158,30'],
at4:['Sprinte, mains prêtes','course@70 va@110,140,165,140','Freine sur deux appuis, tire','panier@170 tir@55*^10 ligne@92 tir@79,26,158,30'],
at5:['Choisis cinq positions','panier@170 armer@50* plot@14 plot@80 plot@110','Tire cinq fois, compte','panier@170 tir@50*^10 tir@74,26,158,30 dit@8,10,3_sur_5'],
at6:['Fais ta routine complète','panier@168 dribbleHaut@55~ ligne@80','Deux lancers, puis sors','panier@168 fige@55* ligne@80 tir@78,38,156,30'],
ti1:['Coude sous le ballon','tapis dosBallon@110*','Pousse vers le plafond','tapis dosLance@110 ballon@84,66 va@60,95,60,60'],
ti2:['Dos droit, ballon devant l’épaule','panier@165 chaise@70 assisTir@70*','Tends le bras, casse le poignet','panier@165 chaise@70 assisTir2@70 tir@92,64,153,30'],
ti3:['Fléchis, ballon à la poitrine','panier@170 menton@60*','Jambes et bras en même temps','panier@170 tir@60*^14 va@30,130,30,60'],
ti4:['Prépare ton tir','panier@170 armer@60*','Gèle, main haute','panier@170 fige@60 ballon@125,20 tir@84,38,158,30'],
ti5:['Regarde le coin haut du carré','panier@165 armer@60* va@95,40,165,14','Tire avec la planche','panier@165 fige@60 tir@84,38,170,16'],
ti6:['Il passe dans ta poche de tir','recoit@50 passeDebout@165+<* passe@124,82,100,90','Tire, puis changez de rôle','panier@170 tir@50*^10 tir@74,26,158,30'],
ti7:['Pieds entre les deux lignes','ligne@38 ligne@92 mainsPretes@60','Tire sans reculer','panier@170 ligne@38 ligne@92 tir@60*^10 tir@84,26,158,30'],
ti8:['Gauche-droite, ou droite-gauche','recoit@55 passe@170,92,105,92 dit@60,20,Un,_deux','Ou les deux pieds ensemble','mainsPretes@95^12 va@50,100,50,150'],
ti9:['Glisse du coin vers l’aile','glisse@75 ligne@20 va@110,60,165,60','Pose tes appuis, tire','panier@170 tir@50*^10 tir@74,26,158,30'],
ti10:['Prends le ballon tout près de lui','recoit@60 passeDebout@125+<*','Tourne les hanches, tire','ecran@30+ tir@85*^8 panier@172 tir@109,28,160,30'],
ti11:['Feinte de tir','armer@60* mainHaute@150!<^8','Un dribble de côté, puis tire','defense@40! dribbleCourse@100~ va@142,120,188,120'],
ti12:['Passe au ras de l’écran','dribble@60~ ecran@110+< va@80,30,150,30','Arrête-toi, monte droit','panier@170 tir@60*^14'],
ti13:['Il arrive, main haute','armer@50* mainHaute@130!< va@115,150,90,150','Yeux sur le cercle, tire','panier@172 tir@40*^10 mainHaute@105!< tir@64,26,160,30'],
ti14:['Cours, puis souffle','course@55 souffleBas@145 dit@165,30,Pffff…','Tire sans te presser','panier@170 fige@55 tir@79,38,158,30'],
ti15:['Jambes prêtes avant la passe','mainsPretes@55 passe@180,92,100,92','Le ballon part avant deux','panier@170 tir@50*^10 dit@16,14,Un…'],
ti16:['Invente un score serré','panier@168 debout@55* dit@65,14,–1_point','Ta routine, deux lancers','panier@168 fige@55 ligne@80 tir@78,38,156,30'],
ti17:['Réussi : plus un','panier@168 fige@55 tir@78,38,156,30 dit@40,14,+_1','Raté : moins deux','panier@168 debout@55 ballon@120,150 dit@50,14,–_2'],
ti18:['Commence dans le coin','panier@170 armer@45* plot@95 plot@125','Tu marques : avance d’une place','marcher@90 plot@30 plot@160 va@115,130,148,130'],
ti19:['Réussi : un point pour toi','panier@168 fige@55 tir@78,38,156,30 dit@40,14,1_à_0','Raté : deux points pour lui','debout@60 brasHauts@140! dit@100,14,1_à_2'],
ti20:['Une file de chaque équipe','panier@172 armer@95* debout@50+ debout@18+ taille@.9','Rebond, passe au suivant','passe@135<* recoit@40+ passe@96,96,68,96'],
ti21:['Dix tirs par position','panier@170 tir@50*^10 tir@74,26,158,30','Note réussis et tentés','regarde@95=telephone dit@125,20,6_sur_10'],
/* ---- Attaque ---- */
at7:['Main droite, côté droit','panier@150 finitionBasse@95*^14','Reprends vite, autre côté','panier@50 finitionBasse@120<*^14'],
at8:['Attaque la raquette','dribbleCourse@50~ mannequin@150','Lâche haut, du bout des doigts','lobe@60*^18 mannequin@115 panier@172 tir@84,20,160,28'],
at9:['Attaque la ligne de fond','panier@165 dribbleCourse@70~ va@112,120,140,120','Passe dessous, finis derrière','panier@70 finitionBasse@130<*^14 defense@25! taille@.95'],
at10:['Il est en retard : un pied','defense@35! doublePas@95*^18 panier@168 taille@.95','Il est en place : deux pieds','menton@70* brasHauts@125!< panier@180 taille@.95'],
at11:['Il ferme : allonge ton appui','mannequin@50 enjambe@110* va@148,130,190,130','Finis de l’autre côté','panier@75 finitionBasse@130<*^14 mannequin@25'],
at12:['En équilibre, ballon à la hanche','hanche@60* defense@150!<','Feinte, puis tire, passe ou pars','menace@50* defense@130!< va@95,40,150,40'],
at13:['Direct : pied et ballon ensemble','enjambe@70~ plot@150','Croisé : passe devant lui','defense@158!< enjambe@65*'],
at14:['Attaque sa jambe avant','dribbleCourse@55~ defense@130!<','Finis, puis défends','panier@170 doublePas@110*^16 defense@45!'],
at15:['Pousse sur le pied avant','recul@80~ defense@172!< va@70,40,30,40','Deux appuis, monte droit','tir@55*^12 defense@160!<'],
at16:['Jambes fléchies, main cible','defense@55! posteCible@100 passe@190,85,130,65','Tourne du côté libre','defense@45! pivot@100* panier@175 rond@105,160,26'],
at17:['À deux mains','mur@172 cible@172 passe@70* passe@112,90,158,88','À une main, avance d’un pas','mur@172 cible@172 passeUneMain@75* passe@117,90,158,88'],
at18:['Passe, sans dribbler','passe@30* defense@100!< recoit@172+< passe@68,60,150,60 taille@.85','Bouge et appelle le ballon','mainCible@85 va@125,130,175,130 dit@95,30,Ballon_!'],
at19:['Mains hautes : passe à terre','passe@30* brasHauts@95!< mainCible@160+ passe@64,104,110,160 passe@112,160,155,112 taille@.85','Mains basses : passe lobée','passe@30* debout@95!< mainCible@160+ tir@66,96,178,84 taille@.85'],
at20:['Pénètre, yeux vers le cercle','dribbleCourse@60~ mannequin@130 panier@175','Passe d’une main au tireur','passeUneMain@40* mannequin@100 mainsPretes@172+< passe@78,60,152,60 taille@.85'],
at21:['Emmène-le vers le cercle','marcher@75 defense@130!< va@90,40,130,40','Repars vite, main cible','mainCible@100< defense@165!< va@65,140,20,140'],
at22:['Pieds larges, immobile','poserFace@100','Ouvre-toi vers le ballon','ecran@50 mainCible@120 va@150,40,190,40'],
at23:['Passe à l’aile','passe@45* recoit@165+< passe@86,96,140,96','Coupe fort, main cible','defense@50! mainCible@105 va@145,130,190,130'],
/* ---- Jeu collectif ---- */
jc1:['Bloqué : passe à l’appui','passe@35* mainHaute@95!< debout@170+< passe@70,60,155,70 taille@.85','Bouge tout de suite','mainCible@80 defense@30! recoit@175+<* va@115,140,145,140 taille@.9'],
jc2:['Attaque le couloir ouvert','dribbleCourse@60~ defense@20! va@102,120,165,120','L’aide vient : passe dehors','passe@40* mainHaute@100!< recoit@172+< passe@78,60,152,60 taille@.85'],
jc3:['Pénètre, ressors','dribbleCourse@110~< recoit@25+ defense@170!< passe@72,60,48,60 taille@.85','Une passe de plus, tire','passe@30+* armer@120* panier@180 passe@66,60,100,60 taille@.85'],
jc4:['Passe','passe@45* recoit@165+< passe@86,96,140,96','Coupe au cercle','panier@172 mainCible@75 va@115,130,155,130'],
jc5:['Il pénètre : écarte-toi','dribbleCourse@60+~ marcher@135 va@160,130,192,130','Mains et appuis prêts','mainsPretes@80 passe@180,92,122,92'],
jc6:['Il passe derrière : tire','ecran@110+ tir@45*^8 defense@170!< taille@.9','Collé à toi : attaque','defense@40! depart@95~ ecran@20+ va@138,130,180,130 taille@.9'],
jc7:['Viens chercher le ballon','recoit@60 passeDebout@125+<*','Tire, attaque ou passe','menace@55* mainCible@140+ va@175,130,195,130'],
jc8:['Rebond, passe à l’aile','menton@40* recoit@165+< passe@75,80,140,90','Courez larges, chacun son couloir','course@30+ dribbleCourse@95~ course@165+ taille@.8'],
jc9:['Attaquez à trois contre deux','dribble@30~ recoit@85+ defense@140!< defense@178!< taille@.8','Ballon perdu : tu défends','course@120< va@85,140,30,140'],
jc10:['Regarde avant de dribbler','menace@60* defense@125!< defense@165!< taille@.9','Attire deux joueurs, passe','passe@25* defense@75!< defense@110!< recoit@178+< passe@58,50,162,50 taille@.8'],
jc11:['Le coach choisit un thème','parle@40+ debout@110< debout@150< dit@60,14,Une_coupe_! taille@.95','Avec le thème : trois points','panier@168 doublePas@105*^18 dit@50,20,+_3'],
jc12:['Vingt secondes pour choisir','parle@50 debout@115+< debout@155+< dit@70,14,On_joue_l’écran taille@.95','Jouez la minute en vrai','dribble@50~ defense@115!< recoit@172+< dit@100,14,0:59 taille@.85']
};
