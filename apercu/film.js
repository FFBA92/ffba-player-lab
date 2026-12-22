/* Aperçu seulement : l'action fictive montrée dans le lecteur. */
// Une action fictive vue de dessus : le 7 attaque, l'aide vient, le 11 est libre dans le coin.
const DUREE=9,K={
 j7:[[0,250,190],[1.5,290,205],[3,390,190],[4.2,452,182],[9,470,180]],d1:[[0,300,188],[1.5,322,200],[3,392,212],[4.2,436,206],[9,455,205]],
 j11:[[0,520,48],[3,560,38],[9,560,38]],d2:[[0,520,84],[2.2,525,95],[4,492,160],[9,500,165]],
 j4:[[0,340,300],[4,400,312],[9,410,310]],d3:[[0,375,285],[4,428,285],[9,436,284]],
 b:[[0,264,196],[1.5,304,211],[3,404,196],[5,466,188],[5.35,488,170],[6.4,425,96],[7.4,330,60],[9,300,52]]};
const en=(k,t)=>{const a=K[k];let i=0;while(i<a.length-2&&t>a[i+1][0])i++;const[p,q]=[a[i],a[i+1]],r=Math.min(1,Math.max(0,(t-p[0])/(q[0]-p[0]))),e=k==='b'&&t>5?r:r*r*(3-2*r);return[p[1]+(q[1]-p[1])*e,p[2]+(q[2]-p[2])*e]};
function filmDemo(x,t){x.fillStyle='#8a6a3f';x.fillRect(0,0,640,360);x.fillStyle='#5b4630';x.fillRect(470,120,150,120);x.strokeStyle='#F7F3EB';x.lineWidth=3;x.strokeRect(20,14,600,332);x.strokeRect(470,120,150,120);
 x.beginPath();x.arc(470,180,60,Math.PI/2,Math.PI*1.5);x.stroke();x.beginPath();x.moveTo(620,28);x.lineTo(560,28);x.arc(590,180,155,-Math.PI/2-.2,Math.PI/2+.2,true);x.lineTo(620,332);x.stroke();
 x.strokeStyle='#C1A35F';x.lineWidth=4;x.beginPath();x.arc(592,180,9,0,7);x.moveTo(606,155);x.lineTo(606,205);x.stroke();
 const rond=(k,c,n,tc)=>{const[a,b]=en(k,t);x.beginPath();x.arc(a,b,15,0,7);x.fillStyle=c;x.fill();x.fillStyle=tc;x.font='700 15px Inter,sans-serif';x.textAlign='center';x.fillText(n,a,b+5)};
 ['d1','d2','d3'].forEach(k=>rond(k,'#1A1A1A','D','#fff'));rond('j4','#F7F3EB','4','#1A1A1A');rond('j11','#F7F3EB','11','#1A1A1A');rond('j7','#F7F3EB','7','#1A1A1A');
 const[a,b]=en('b',t),s=t<5?Math.abs(Math.sin(t*7))*3:0;x.beginPath();x.arc(a,b,6+s*.6,0,7);x.fillStyle='#E8772E';x.fill();x.lineWidth=1.5;x.strokeStyle='#5a2a0c';x.stroke()}
const FILM={duree:DUREE,peindre:filmDemo};
