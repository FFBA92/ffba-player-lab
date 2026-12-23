/* =====================================================================
   FFBA PLAYER LAB · NOUVELLE VERSION
   Une page laissée ouverte garde l'ancienne version. Au retour sur la page,
   on compare les fichiers en ligne à ceux du chargement et on propose de
   recharger. Rien ne se recharge tout seul : une saisie en cours est gardée.
   ===================================================================== */
(()=>{
if(!/^https?:$/.test(location.protocol))return;
const FICHIERS=[location.pathname,...[...document.querySelectorAll('script[src]')].map(s=>s.getAttribute('src'))];
const empreinte=async()=>{
 const E=await Promise.all(FICHIERS.map(async f=>{const r=await fetch(f,{method:'HEAD',cache:'no-store'});return r.ok?(r.headers.get('etag')||'').replace(/^W\//,''):null}));
 return E.every(Boolean)?E.join():null};
let depart=null,vu=Date.now(),occupe=false;
const lire=()=>empreinte().catch(()=>null);
lire().then(e=>depart=e);
function proposer(){
 if(document.getElementById('maj'))return;
 const d=document.createElement('div');d.id='maj';d.className='maj';d.setAttribute('role','status');
 d.innerHTML='<span>Une nouvelle version est prête.</span><button class="bt or">Mettre à jour</button>';
 d.querySelector('button').onclick=()=>location.reload();
 document.body.append(d)}
async function verifier(){
 if(document.hidden||occupe||Date.now()-vu<60000)return;
 occupe=true;vu=Date.now();const e=await lire();occupe=false;
 if(!e)return;if(!depart)depart=e;else if(e!==depart)proposer()}
document.addEventListener('visibilitychange',verifier);
addEventListener('focus',verifier);
setInterval(verifier,600000);
window.PL_MAJ={verifier,forcer:()=>{vu=0;return verifier()}};
})();
