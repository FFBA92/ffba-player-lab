// node outils/joueurs/generer.js [filtre] : calcule img/joueurs/*.webp et joueurs.js pour toutes les scènes de dessins.js. Voir LISEZMOI.md.
const{chromium}=require('playwright'),fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'../..'),IMG=R+'/img/joueurs/';
const THREE=process.env.THREE||path.dirname(require.resolve('three'));
global.window=global;(0,eval)(fs.readFileSync(R+'/dessins.js','utf8'));
const tout=[...new Set(Object.entries(PL_DESSINS).flatMap(([id,d])=>[d[1],d[3]].flatMap(t=>PL_DESSIN.cles(t,id.replace(/_j$/,'')))))];
if(fs.existsSync(R+'/joueurs.js'))(0,eval)(fs.readFileSync(R+'/joueurs.js','utf8'));
const infos={...global.PL_JOUEURS},filtre=process.argv[2]&&new RegExp(process.argv[2]),liste=tout.filter(c=>!filtre||filtre.test(c)||!infos[c]);
const TYPE={'.js':'text/javascript','.html':'text/html','.json':'application/json'},ecrit=(n,u)=>fs.writeFileSync(IMG+n+'.webp',Buffer.from(u.split(',')[1],'base64'));
(async()=>{fs.mkdirSync(IMG,{recursive:true});const b=await chromium.launch();
 await Promise.all([0,1,2].map(async z=>{const p=await b.newPage();p.on('pageerror',e=>{console.error(e.message);process.exitCode=1});
  await p.route('http://joueurs/**',r=>{const u=new URL(r.request().url()).pathname,f=/^\/three\./.test(u)?THREE+u:R+u;return fs.existsSync(f)?r.fulfill({path:f,contentType:TYPE[path.extname(f)]||'application/octet-stream'}):r.fulfill({status:404})});
  await p.goto('http://joueurs/outils/joueurs/rendu.html');await p.waitForFunction(()=>window.pret);
  if(!z)ecrit('ballon',await p.evaluate(()=>ballon()));
  for(let i=z;i<liste.length;i+=3){const[u,q]=await p.evaluate(c=>rend(c),liste[i]);ecrit(liste[i],u);infos[liste[i]]=q}}));
 await b.close();
 for(const c in infos)if(!tout.includes(c)){delete infos[c];fs.rmSync(IMG+c+'.webp',{force:true})}
 fs.writeFileSync(R+'/joueurs.js','/* Images des joueurs (img/joueurs/) : place, mains et ballons de chacun. Fichier calculé par outils/joueurs/generer.js, ne pas le modifier à la main. */\nwindow.PL_JOUEURS={\n'+Object.keys(infos).sort().map(c=>`'${c}':[${infos[c]}]`).join(',\n')+'\n};\n');
 console.log(liste.length,'images calculées,',tout.length,'au total')})();
