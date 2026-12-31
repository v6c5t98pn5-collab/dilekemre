/* Siegquoten in „Hasen retten“ mit Computerspielern messen: bun test/hasen-spieler.js voll|sirto ANZAHL RUNDEN [STUFE] [details]
   voll = ganzes Spiel, sirto = Einstieg direkt vor dem Endboss. Ziel seit 31.12.2026: ohne Stufen 0 bis 3 % Siege im ganzen Spiel, auf Stufe 20 etwa 10 bis 25 % (sehr schwer, aber machbar). */
import H from '../regeln/hasen.js';
import { epAb } from '../regeln/hasenstufen.js';
const [modus,n0,r0,st0]=process.argv.slice(2),n=+n0,R=+r0;const ep=st0?Array(n).fill(epAb(+st0)):undefined;
let siege=0,da=0,phasen=[0,0,0,0,0],tot={},weg=0,zeit=0,kampf=0,wall=performance.now(),ticks=0;
for(let r=0;r<R;r++){const s=H.neu(n,Math.random,[],['emre','dilek','leon','aylin'],H.karten[r%3],ep),bots=[0,1,2,3].slice(0,n);
 if(modus==='sirto'){s.akt=2;s.welle=6;s.pause=0.01;s.zeit=900;s.sp.forEach((m,i)=>{for(const w of [0,1,2]){m.mag[w]=s.waffen[i][w].magazin;m.mun[w]=s.waffen[i][w].magazin*4;}m.perks=['herz','doppel','laden'];m.max+=60;m.hp=m.max;m.pap=1;});}
 let t=0,g0=0,maxp=-1,vor=null;while(!H.ende(s)&&t<40000){H.tick(s,0.05,bots);t++;const G=s.gundi;if(G?.art==='sirto'){maxp=Math.max(maxp,G.phase);if(!(G.neu>0)&&!G.tot&&!s.ende){kampf+=0.05;if(vor){const d=Math.hypot(G.p[0]-vor[0],G.p[2]-vor[2]);weg+=d>4?0:d;}vor=[...G.p];}}for(const e of s.ev)if(e.e==='aua'&&s.gundi?.art==='sirto')tot[e.von+(e.menge)]=(tot[e.von+(e.menge)]||0)+1;s.ev=[];}
 ticks+=t;if(maxp>=0){da++;phasen[maxp]++;}if(s.aus?.sieger.length)siege++;zeit+=t*0.05;}
console.log(modus,'n='+n,st0?'Stufe '+st0:'',`Siege ${siege}/${R} = ${(siege/R*100).toFixed(1)}%`,'Sirto erreicht',da,'höchste Phase',phasen.join('/'),'Kampf s/Runde',(kampf/Math.max(1,da)).toFixed(0),'m/min',(weg/kampf*60).toFixed(0),'ms/Takt',((performance.now()-wall)/ticks).toFixed(3));
if(process.argv[6])console.log(JSON.stringify(tot));
