"use strict";
/* Voedingscoach v1 — één gebruiker, gegevens in de browser van de telefoon (localStorage). */

/* ---------- basisproducten (per 100 g, benaderd) ---------- */
const BASE={
  kip:["Kipfilet (rauw)",106,23.5,0,1.3,0],zal:["Zalmfilet (rauw)",200,20,0,13,0],geh:["Rundergehakt mager",137,21,0,5.5,0],
  tonijn:["Tonijn in water",110,25,0,1,0],ei:["Ei",140,12.5,.5,10,0,55],kwa:["Magere kwark",62,11,4,.2,0],
  yog:["Griekse yoghurt 0%",57,10,3.6,.4,0],skyr:["Skyr naturel",63,11,4,.2,0],hut:["Hüttenkäse",98,11,3.4,4.3,0],
  melk:["Halfvolle melk",46,3.5,4.7,1.5,0],kaas:["Kaas 30+",270,30,0,17,0],whey:["Wei-eiwitpoeder",380,78,6,5,0,30],
  rij:["Zilvervliesrijst (droog)",355,7.5,74,2.7,3.5],ri:["Witte rijst (droog)",350,7,78,.6,1.3],pas:["Volkoren pasta (droog)",350,13,64,2.5,8],
  aar:["Aardappelen",77,2,17,.1,1.5],zoet:["Zoete aardappel",86,1.6,20,.1,3],hav:["Havermout",370,13,59,7,10],
  bro:["Volkoren brood",240,10,40,3,7,35],wra:["Volkoren wrap",300,9,50,7,5,60],rijstw:["Rijstwafel",385,8,80,3,4,8],
  ban:["Banaan",89,1.1,20,.3,2.6,120],app:["Appel",52,.3,12,.2,2.4,150],bes:["Blauwe bessen",57,.7,12,.3,2.4],
  brc:["Broccoli",34,2.8,4,.4,2.6],spi:["Spinazie",23,2.9,1.4,.4,2.2],pap:["Paprika",26,1,5,.3,2],tom:["Tomaat",18,.9,3,.2,1.2],
  bonen:["Kidneybonen (blik)",95,7,13,.5,6],avo:["Avocado",160,2,2,15,6.7],oli:["Olijfolie",884,0,0,100,0,10],
  pin:["Pindakaas",620,25,13,50,6,15],noot:["Amandelen",600,21,9,52,12,25],honing:["Honing",304,.3,82,0,0,10],
  kalkoen:["Kalkoenfilet (rauw)",105,24,0,1,0],kabel:["Kabeljauw (rauw)",80,18,0,.7,0],garnaal:["Garnalen",80,18,0,1,0],tofu:["Tofu naturel",125,13,1.5,7.5,1],
  feta:["Feta light",200,25,1,11,0],parm:["Parmezaan",400,35,0,28,0,10],mozz:["Mozzarella light",165,20,1,9,0],
  cous:["Couscous (droog)",360,12,72,1.5,5],pasw:["Pasta (droog)",355,12,72,1.5,3],quin:["Quinoa (droog)",370,14,64,6,7],linz:["Rode linzen (droog)",330,24,50,1.5,11],
  krieken:["Kikkererwten (blik)",120,7,16,2.5,6],mais:["Maïs (blik)",80,2.5,15,1.2,2.5],
  ui:["Ui",40,1.2,8,.1,1.7],wortel:["Wortel",36,.8,7,.2,2.8],champ:["Champignons",22,3,1,.3,1.2],courg:["Courgette",17,1.2,2.5,.3,1],sla:["Sla / rucola",20,2,1.5,.4,1.5],
  tomblik:["Tomatenblokjes (blik)",25,1.2,4,.2,1],kokos:["Kokosmelk light",75,.7,2.5,7,0],pesto:["Pesto",450,5,5,45,1,15],
  ijs:["Diepvries rood fruit",45,1,8,.3,3],chia:["Chiazaad",490,17,8,31,34,10]
};

/* ---------- opslag ---------- */
const KEY="voedingscoach-v1";
const SLOTS=[["ontbijt","Ontbijt",.25],["lunch","Lunch",.30],["diner","Diner",.35],["snack","Snacks",.10]];
const DAYN=["ma","di","wo","do","vr","za","zo"];
const fresh=()=>({v:1,
  profile:{name:"Stijn",sex:"m",age:30,h:180,bf:15,tempo:0.5,trainDays:[0,1,3,4],carbShift:50,capOn:true,setup:false},
  target:{kcal:2400,P:170,C:270,F:70},foods:{},recent:[],recipes:[],days:{},weights:{},checkins:[],hist:[],dietBreak:null});
let D;
try{D=JSON.parse(localStorage.getItem(KEY))||fresh()}catch(e){D=fresh()}
let saveOk=true;
function save(){try{localStorage.setItem(KEY,JSON.stringify(D));saveOk=true}catch(e){saveOk=false;toast("Opslaan mislukt. Maak een back-up via Instellingen.")}}
try{navigator.storage?.persist?.()}catch(e){}

/* ---------- hulpjes ---------- */
const $=s=>document.querySelector(s);
const fmt=n=>Math.round(n).toLocaleString("nl-NL");
const kg=(n,d=1)=>(+n).toLocaleString("nl-NL",{minimumFractionDigits:d,maximumFractionDigits:d});
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const r10=x=>Math.round(x/10)*10;
const iso=d=>{const z=new Date(d);z.setMinutes(z.getMinutes()-z.getTimezoneOffset());return z.toISOString().slice(0,10)};
const todayIso=()=>iso(new Date());
const addDays=(s,n)=>{const d=new Date(s+"T12:00:00");d.setDate(d.getDate()+n);return iso(d)};
const wd=s=>(new Date(s+"T12:00:00").getDay()+6)%7; // 0 = maandag
const nice=s=>new Date(s+"T12:00:00").toLocaleDateString("nl-BE",{weekday:"long",day:"numeric",month:"long"});
const short=s=>new Date(s+"T12:00:00").toLocaleDateString("nl-BE",{day:"numeric",month:"short"});
const uid=()=>Math.random().toString(36).slice(2,10);
let tt;function toast(m){document.querySelector(".toast")?.remove();const d=document.createElement("div");d.className="toast";d.setAttribute("role","status");d.textContent=m;document.body.append(d);clearTimeout(tt);tt=setTimeout(()=>d.remove(),3000)}

/* ---------- voeding ---------- */
function food(id){
  if(id.startsWith("b:")){const b=BASE[id.slice(2)];return{id,n:b[0],kcal:b[1],P:b[2],C:b[3],F:b[4],fib:b[5],portion:b[6]||null,src:"Basisproduct (benaderd)"}}
  return D.foods[id]||{id,n:"Onbekend product",kcal:0,P:0,C:0,F:0,fib:0,src:"?"};
}
const nutr=(id,g)=>{const f=food(id);return{kcal:f.kcal*g/100,P:f.P*g/100,C:f.C*g/100,F:f.F*g/100,fib:(f.fib||0)*g/100}};
const sum=l=>l.reduce((t,x)=>({kcal:t.kcal+x.kcal,P:t.P+x.P,C:t.C+x.C,F:t.F+x.F,fib:t.fib+(x.fib||0)}),{kcal:0,P:0,C:0,F:0,fib:0});
const role=id=>food(id).kcal<45?"vast":"schaal";
function remember(id){D.recent=[id,...D.recent.filter(x=>x!==id)].slice(0,25)}

/* ---------- doelen ---------- */
function day(d){return D.days[d]||(D.days[d]={entries:[],train:D.profile.trainDays.includes(wd(d))})}
function dayTarget(train){
  const b=D.target,n=D.profile.trainDays.length,s=D.profile.carbShift;
  const dC=!n||n===7||D.dietBreak?0:train?s:-Math.round(s*n/(7-n));
  return{kcal:b.kcal+dC*4,P:b.P,C:b.C+dC,F:b.F,dC};
}
const slotTarget=(t,slot)=>t.kcal*SLOTS.find(s=>s[0]===slot)[2];
const slotMacros=(t,slot)=>{const f=SLOTS.find(s=>s[0]===slot)[2];return{kcal:t.kcal*f,P:t.P*f,C:t.C*f,F:t.F*f}};
// Schaalt een recept naar een doel. target = kcal (getal) of {kcal,P,C,F}.
// Per macro: eiwitbronnen op eiwit, koolhydraatbronnen op koolhydraten, vetbronnen op vet. "Vast" blijft gelijk.
const grp=id=>{const f=food(id),k=f.kcal||1;return f.P*4>=k*0.35?"P":f.F*9>=k*0.5?"F":"C"};
function scaled(r,target){
  const items=r.items.map(([id,g,ro])=>({id,g,ro,grp:ro==="vast"?null:grp(id)}));
  const rnd=g=>g>=20?Math.round(g/5)*5:Math.max(1,Math.round(g));
  const fixed=sum(items.filter(i=>!i.grp).map(i=>nutr(i.id,i.g)));
  if(typeof target==="number"){const flex=sum(items.filter(i=>i.grp).map(i=>nutr(i.id,i.g))).kcal,s=flex?Math.min(2.5,Math.max(0.4,(target-fixed.kcal)/flex)):1;items.forEach(i=>{if(i.grp)i.g=rnd(i.g*s)})}
  else{
    const G=["P","C","F"].filter(x=>items.some(i=>i.grp===x)),v={},sc={};
    G.forEach(x=>{const n=sum(items.filter(i=>i.grp===x).map(i=>nutr(i.id,i.g)));v[x]=[n.P*4,n.C*4,n.F*9];sc[x]=1});
    const t=[(target.P-fixed.P)*4,(target.C-fixed.C)*4,(target.F-fixed.F)*9];
    for(let it=0;it<40;it++)G.forEach(x=>{const res=t.map((tv,j)=>tv-G.reduce((a,y)=>a+(y===x?0:sc[y]*v[y][j]),0)),vv=v[x];
      const den=vv.reduce((a,b)=>a+b*b,0);if(den)sc[x]=Math.min(3,Math.max(0.3,vv.reduce((a,b,j)=>a+b*res[j],0)/den))});
    items.forEach(i=>{if(i.grp)i.g=rnd(i.g*sc[i.grp])});
  }
  return{items,tot:sum(items.map(i=>nutr(i.id,i.g)))};
}
/* ---------- gewoontes en dagvoorstel ---------- */
const ekey=e=>e.recipe?"r:"+e.recipe:e.food?"f:"+e.food:null;
function habits(date){
  const days=[];for(let i=1;i<=14;i++){const d=D.days[addDays(date,-i)];if(d&&d.entries.length)days.push(d)}
  if(days.length<4)return[];
  const m={};
  days.forEach(d=>{const seen=new Set();d.entries.forEach(e=>{const k=ekey(e);if(!k)return;const id=e.meal+"|"+k;if(seen.has(id))return;seen.add(id);(m[id]=m[id]||{meal:e.meal,k,list:[]}).list.push(e)})});
  const today=new Set((D.days[date]?.entries||[]).map(ekey));
  return Object.values(m).filter(h=>h.list.length>=Math.max(3,days.length*0.5)&&!today.has(h.k)).map(h=>{
    const l=h.list.slice().sort((a,b)=>a.kcal-b.kcal),med=l[Math.floor(l.length/2)];
    return{id:h.meal+"|"+h.k,meal:h.meal,k:h.k,name:med.name,share:Math.round(h.list.length/days.length*100),e:med};
  }).sort((a,b)=>b.share-a.share).slice(0,4);
}
function suggest(date,habitIds){
  const d=day(date),T=dayTarget(d.train),eaten=sum(d.entries);
  const hs=habits(date).filter(h=>habitIds.has(h.id)),hsum=sum(hs.map(h=>h.e));
  const left={kcal:T.kcal-eaten.kcal-hsum.kcal,P:T.P-eaten.P-hsum.P,C:T.C-eaten.C-hsum.C,F:T.F-eaten.F-hsum.F};
  const filled=new Set([...d.entries.map(e=>e.meal),...hs.map(h=>h.meal)]);
  const open=SLOTS.filter(([id])=>!filled.has(id)&&(id==="diner"||id==="snack"||D.recipes.some(r=>r.slot===id)));
  if(left.kcal<150||!open.length)return{left,hs,open,combos:[]};
  const shareSum=open.reduce((a,s)=>a+s[2],0);
  const opts=open.map(([id,,sh])=>{const kc=left.kcal*sh/shareSum;let rs=D.recipes.filter(r=>r.slot===id);if(!rs.length&&id==="diner")rs=D.recipes.filter(r=>r.slot!=="snack");
    const fr=sh/shareSum,tg={kcal:kc,P:Math.max(0,left.P)*fr,C:Math.max(0,left.C)*fr,F:Math.max(0,left.F)*fr},o=rs.map(r=>({slot:id,r,sc:scaled(r,tg)}));if(id==="snack")o.push(null);return o});
  let combos=[[]];opts.forEach(o=>{if(!o.length)return;const n=[];combos.forEach(c=>o.forEach(x=>n.push([...c,x])));combos=n.slice(0,4000)});
  const score=c=>{const t=sum(c.filter(Boolean).map(x=>x.sc.tot)),dev=(a,b,w)=>w*Math.pow((a-b)/Math.max(b,20),2);
    const overF=Math.max(0,t.F-left.F);return dev(t.kcal,left.kcal,3)+dev(t.P,left.P,2)+dev(t.C,left.C,1)+dev(t.F,Math.max(left.F,5),1)+overF*overF/40+(t.P<left.P*0.8?1:0)};
  combos=combos.filter(c=>c.some(Boolean)).map(c=>({c:c.filter(Boolean),tot:sum(c.filter(Boolean).map(x=>x.sc.tot)),s:score(c)})).sort((a,b)=>a.s-b.s);
  const seen=new Set(),best=[];for(const x of combos){const key=x.c.map(y=>y.r.id).join();if(seen.has(key))continue;seen.add(key);best.push(x);if(best.length===3)break}
  return{left,hs,open,combos:best};
}
const lbm=w=>D.profile.bf?w*(1-D.profile.bf/100):null;
function bmrOf(w){const p=D.profile;
  if(p.bf)return{v:370+21.6*lbm(w),f:"Katch-McArdle"};
  return{v:10*w+6.25*p.h-5*p.age+(p.sex==="m"?5:-161),f:"Mifflin-St Jeor"}}
function macrosFor(kcal,w,prev){
  const P=Math.round((D.profile.bf?2.6*lbm(w):2*w)/5)*5;
  let F=prev?prev.F+(kcal-prev.kcal)*0.2/9:kcal*0.25/9;
  F=Math.round(Math.min(kcal*0.30/9,Math.max(kcal*0.15/9,F)));
  return{kcal,P,F,C:Math.round((kcal-P*4-F*9)/4)};
}

/* ---------- check-in ---------- */
function weekAvg(end){const v=[];for(let i=0;i<7;i++){const w=D.weights[addDays(end,-i)];if(w)v.push(w)}return v.length>=3?mean(v):null}
function checkin(){
  const end=addDays(todayIso(),-1); // t/m gisteren
  const kc=[];for(let i=0;i<14;i++){const d=D.days[addDays(end,-i)];if(d&&d.entries.length){const k=sum(d.entries).kcal;if(k>600)kc.push(k)}}
  const w2=weekAvg(end),w1=weekAvg(addDays(end,-7));
  const out={days:kc.length,avgK:kc.length?mean(kc):null,w1,w2};
  if(!kc.length||!w1||!w2){out.missing=true;return out}
  const dW=w2-w1,tdee=out.avgK-dW*7700/7,B=bmrOf(w2),cur=D.target.kcal;
  const rate=D.profile.tempo/100*w2,raw=r10(tdee-rate*7700/7);
  const target=D.profile.capOn?Math.min(cur+200,Math.max(cur-200,raw)):raw;
  const quality=kc.length>=10?"goed":kc.length>=7?"matig":"slecht",lossPct=-dW/w2*100;
  return{...out,dW,tdee,bmr:B.v,bmrF:B.f,rate,raw,target,capped:target!==raw,quality,lossPct,plateau:lossPct<0.25,belowBMR:target<B.v,macros:macrosFor(target,w2,D.target)};
}
function setTarget(nt,reason){
  const o=D.target,p=[];
  if(nt.kcal!==o.kcal)p.push(`kcal ${fmt(o.kcal)} → ${fmt(nt.kcal)}`);
  [["P","eiwit"],["C","koolh."],["F","vet"]].forEach(([k,n])=>{if(nt[k]!==o[k])p.push(`${n} ${o[k]} → ${nt[k]} g`)});
  if(!p.length){toast("Geen wijzigingen");return false}
  D.target={kcal:nt.kcal,P:nt.P,C:nt.C,F:nt.F};D.hist.unshift({d:todayIso(),t:p.join(", ")+` (${reason})`});save();toast("Doel aangepast");return true;
}

/* ---------- Open Food Facts ---------- */
const OFF="https://world.openfoodfacts.org";
function fromOff(p){
  const n=p.nutriments||{};let k=n["energy-kcal_100g"];if(k==null&&n["energy_100g"]!=null)k=n["energy_100g"]/4.184;
  if(k==null)return null;
  const name=[p.product_name_nl||p.product_name,p.brands?.split(",")[0]].filter(Boolean).join(" · ")||"Product "+p.code;
  return{id:"off:"+p.code,ean:p.code,n:name,kcal:+k,P:+(n.proteins_100g||0),C:+(n.carbohydrates_100g||0),F:+(n.fat_100g||0),fib:+(n.fiber_100g||0),portion:+p.serving_quantity||null,src:"Open Food Facts"};
}
async function offBarcode(code){
  const r=await fetch(`${OFF}/api/v2/product/${encodeURIComponent(code)}.json?fields=code,product_name,product_name_nl,brands,nutriments,serving_quantity`);
  if(!r.ok)return null;const j=await r.json();return j.status===1?fromOff(j.product):null;
}
async function offSearch(q){
  const r=await fetch(`${OFF}/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=25&fields=code,product_name,product_name_nl,brands,nutriments,serving_quantity`);
  if(!r.ok)throw new Error("zoeken mislukt");const j=await r.json();return(j.products||[]).map(fromOff).filter(Boolean);
}

/* ---------- state ---------- */
const S={tab:"vandaag",date:todayIso(),sheet:null,q:"",results:null,busy:false,draft:null,ci:{honger:3,energie:3,slaap:3,stress:3,training:3,opm:""}};

/* ---------- render: tabs ---------- */
function render(){
  $("#tabs").innerHTML=[["vandaag","Vandaag"],["recepten","Recepten"],["voortgang","Voortgang"],["instellingen","Instellingen"]].map(([k,l])=>`<button data-act="tab" data-k="${k}" aria-current="${S.tab===k}">${l}</button>`).join("");
  $("#app").innerHTML=({vandaag:vToday,recepten:vRecipes,voortgang:vProgress,instellingen:vSettings})[S.tab]();
  renderSheet();
}

const ring=(eaten,target)=>{const r=50,C=2*Math.PI*r,f=Math.max(0,Math.min(eaten/target,1)),left=target-eaten;
  return`<svg viewBox="0 0 120 120" width="118" height="118" role="img" aria-label="${fmt(eaten)} van ${fmt(target)} kcal"><circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--line)" stroke-width="11"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="${left<0?"var(--crit)":"var(--accent)"}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${C*f} ${C}" transform="rotate(-90 60 60)"/><text x="60" y="58" text-anchor="middle" fill="var(--ink)" style="font-family:var(--display);font-size:28px;font-weight:600">${fmt(Math.abs(left))}</text><text x="60" y="76" text-anchor="middle" fill="var(--muted)" style="font-size:11px">${left<0?"kcal te veel":"kcal over"}</text></svg>`};
const bar=(l,v,t,c,u="g")=>`<div class="macro"><div class="r"><b>${l}</b><span class="num">${fmt(v)} / ${fmt(t)} ${u}</span></div><div class="track"><i style="width:${t?Math.min(v/t*100,100):0}%;background:${c}"></i></div></div>`;

function vToday(){
  const d=day(S.date),T=dayTarget(d.train),t=sum(d.entries),isToday=S.date===todayIso();
  let h="";
  if(!D.profile.setup)h+=`<div class="banner warn">Welkom! Vul eerst je profiel en doelen in bij <button class="linkbtn" data-act="tab" data-k="instellingen">Instellingen</button>.</div>`;
  h+=`<div class="head"><div><p class="hint">${isToday?"vandaag":""}</p><h2>${nice(S.date)}</h2></div><div class="datenav"><button data-act="date" data-k="-1" aria-label="Vorige dag">‹</button>${isToday?"":`<button data-act="date" data-k="0" aria-label="Naar vandaag" style="width:auto;padding:0 8px;font-size:13px">vandaag</button>`}<button data-act="date" data-k="1" aria-label="Volgende dag" ${isToday?"disabled":""}>›</button></div></div>`;
  h+=D.dietBreak?`<div class="chip"><span><b>Diet break</b> · tot ${short(D.dietBreak.until)}, op onderhoud</span></div>`
    :`<div class="chip"><span><b>${d.train?"Trainingsdag":"Rustdag"}</b> · <span class="num">${T.dC>=0?"+":"−"}${Math.abs(T.dC)}</span> g koolhydraten</span><button class="linkbtn" data-act="train">${d.train?"Toch rustdag":"Toch getraind"}</button></div>`;
  h+=`<div class="card today">${ring(t.kcal,T.kcal)}<div class="macros">${bar("Eiwit",t.P,T.P,"var(--prot)")}${bar("Koolhydraten",t.C,T.C,"var(--carb)")}${bar("Vet",t.F,T.F,"var(--fat)")}<p class="hint num">${fmt(t.kcal)} van ${fmt(T.kcal)} kcal · vezels ${fmt(t.fib)} g</p></div></div>`;
  if(isToday&&t.kcal<T.kcal-150)h+=`<button class="btn ghost full" data-act="plan">Voorstel rest van de dag</button>`;
  if(isToday&&!D.weights[S.date])h+=`<form class="card" id="wform"><div class="label">Gewicht vandaag</div><div class="row"><input class="field num" id="w" inputmode="decimal" placeholder="bv. 84,6" style="flex:1;width:auto" aria-label="Gewicht in kg"><button class="btn">Opslaan</button></div></form>`;
  SLOTS.forEach(([id,name])=>{
    const en=d.entries.filter(e=>e.meal===id),mk=sum(en).kcal;
    h+=`<div class="card meal"><header><h3>${name}</h3><span class="label num">${fmt(mk)} / ${fmt(slotTarget(T,id))} kcal</span></header>`;
    en.forEach(e=>{h+=`<div class="entry"><div class="nm">${esc(e.name)}${e.manual?` <span class="tag warn">niet gecontroleerd</span>`:""}<small class="num">${e.g?fmt(e.g)+" g · ":""}E${fmt(e.P)} K${fmt(e.C)} V${fmt(e.F)}</small></div><span class="k num">${fmt(e.kcal)}</span><button class="x" data-act="rm" data-k="${e.id}" aria-label="Verwijder ${esc(e.name)}">×</button></div>`});
    const y=D.days[addDays(S.date,-1)]?.entries.filter(e=>e.meal===id)||[];
    h+=`<div class="row"><button class="linkbtn" data-act="add" data-k="${id}">+ Toevoegen</button><button class="linkbtn" data-act="scan" data-k="${id}">Scannen</button>${y.length&&!en.length?`<button class="linkbtn" data-act="copy" data-k="${id}">Zoals gisteren</button>`:""}</div></div>`;
  });
  return h;
}

function vRecipes(){
  const d=day(todayIso()),T=dayTarget(d.train);
  let h=`<div class="head"><h2>Recepten</h2><div class="row"><button class="btn ghost sm" data-act="packs">AI-recepten ophalen</button><button class="btn sm" data-act="newrec">Nieuw recept</button></div></div><p class="hint">Groene hoeveelheden zijn aangepast aan je doel van vandaag (${d.train?"trainingsdag":"rustdag"}, ${fmt(T.kcal)} kcal). Rijst en pasta schalen op koolhydraten, vlees en vis op eiwit, olie en noten op vet. Groente blijft vast.</p>`;
  if(!D.recipes.length)h+=`<div class="card"><p class="hint">Nog geen recepten. Maak er een met "Nieuw recept": kies ingrediënten en een maaltijd, de app schaalt de rest mee.</p></div>`;
  SLOTS.forEach(([id,name])=>{const list=D.recipes.filter(r=>r.slot===id);if(!list.length)return;
    h+=`<div class="card"><div class="label">${name} · ${fmt(slotTarget(T,id))} kcal</div>`;
    list.forEach(r=>{const sc=scaled(r,slotMacros(T,id));
      h+=`<div class="rec"><div class="row between"><b>${esc(r.n)}${aiTag(r)}</b><button class="linkbtn" data-act="editrec" data-k="${r.id}">Bewerken</button></div>${ingList(sc)}<div class="row between"><span class="hint num">${fmt(sc.tot.kcal)} kcal · E${fmt(sc.tot.P)} K${fmt(sc.tot.C)} V${fmt(sc.tot.F)}</span><button class="btn sm" data-act="logrec" data-k="${r.id}">Log vandaag</button></div></div>`});
    h+=`</div>`});
  return h;
}
const aiTag=r=>r.ai?` <span class="tag ai">AI-voorstel</span>`:"";
const ingList=sc=>`<ul class="ing">${sc.items.map(i=>`<li><span>${esc(food(i.id).n)}</span><span class="g ${i.ro!=="vast"?"sc":""}">${fmt(i.g)} g</span></li>`).join("")}</ul>`;

function vProgress(){
  const ck=checkin(),last=D.checkins[0],recent=last&&last.d>addDays(todayIso(),-6);
  let h=`<div class="head"><h2>Voortgang</h2></div>`;
  h+=`<form class="card" id="wform"><div class="label">Gewicht ${D.weights[todayIso()]?"vandaag aanpassen":"vandaag"}</div><div class="row"><input class="field num" id="w" inputmode="decimal" placeholder="${D.weights[todayIso()]?kg(D.weights[todayIso()]):"bv. 84,6"}" style="flex:1;width:auto" aria-label="Gewicht in kg"><button class="btn">Opslaan</button></div><p class="hint">Weeg je 's ochtends, na het toilet. Het weekgemiddelde telt, niet de dag.</p></form>`;
  h+=`<div class="card chart"><div class="label">Gewicht, laatste 28 dagen (kg)</div>${weightChart()}<div class="label" style="margin-top:6px">Gelogde kcal, laatste 14 dagen</div>${kcalBars()}</div>`;
  // check-in
  h+=`<div class="card"><div class="row between"><div class="label">Wekelijkse check-in</div>${recent?`<span class="tag ok">gedaan ${short(last.d)}</span>`:wd(todayIso())===6?`<span class="tag warn">vandaag</span>`:""}</div>`;
  if(recent)h+=`<p class="hint">Volgende check-in op zondag. Je kan hem ook nu opnieuw doen.</p><button class="btn ghost sm" data-act="redo" style="align-self:flex-start">Opnieuw doen</button>`;
  if(!recent||S.redo){
    h+=[["honger","Honger"],["energie","Energie"],["slaap","Slaap"],["stress","Stress"],["training","Trainingen"]].map(([k,l])=>`<div class="rng"><label for="ci-${k}">${l}</label><input type="range" id="ci-${k}" min="1" max="5" value="${S.ci[k]}"><b class="num" id="v-${k}">${S.ci[k]}</b></div>`).join("")+`<p class="hint">Honger en stress: 5 = veel. Energie, slaap en trainingen: 5 = heel goed.</p><textarea class="field" id="ci-opm" rows="2" placeholder="Notitie (optioneel)">${esc(S.ci.opm)}</textarea>`;
    if(ck.missing)h+=`<div class="banner warn">Nog te weinig gegevens. Nodig: minstens 3 weegmomenten in elk van de laatste twee weken, en gelogde dagen. Nu: ${ck.days} dagen gelogd.</div><button class="btn" data-act="cisave">Check-in bewaren zonder aanpassing</button>`;
    else{
      const sign=ck.dW<=0?"−":"+";
      h+=`<div class="stats"><div class="stat"><div class="label">Gem. gelogd</div><div class="v num">${fmt(ck.avgK)}</div><small>${ck.days} van 14 dagen</small></div><div class="stat"><div class="label">Weekgem.</div><div class="v num">${sign}${kg(Math.abs(ck.dW))}</div><small class="num">${kg(ck.w1)} → ${kg(ck.w2)} kg</small></div><div class="stat"><div class="label">TDEE</div><div class="v num">${fmt(ck.tdee)}</div><small class="num">BMR ${fmt(ck.bmr)}</small></div></div>`;
      h+=ck.quality==="goed"?`<div class="banner ok">Genoeg data: ${ck.days} van 14 dagen gelogd.</div>`:ck.quality==="matig"?`<div class="banner warn">Redelijke schatting met ${ck.days} van 14 dagen. Hou rekening met wat marge.</div>`:`<div class="banner crit">Maar ${ck.days} van 14 dagen gelogd. Geen aanpassing deze week, eerst beter loggen.</div>`;
      if(ck.quality!=="slecht"){
        h+=`<div class="row" style="align-items:baseline"><div><div class="label">Voorstel nieuw doel</div><div class="big num">${fmt(ck.target)} kcal</div></div><p class="hint num">E${ck.macros.P} K${ck.macros.C} V${ck.macros.F}<br>nu ${fmt(D.target.kcal)} (${ck.target-D.target.kcal>=0?"+":"−"}${fmt(Math.abs(ck.target-D.target.kcal))})${ck.capped?` · berekend ${fmt(ck.raw)}, begrensd`:""}<br>tempo ${kg(D.profile.tempo,2)}% ≈ ${kg(ck.rate,2)} kg/week</p></div>`;
        if(ck.belowBMR)h+=`<div class="banner crit"><b>Onder je geschatte BMR</b> (${fmt(ck.bmr)} kcal, ${ck.bmrF}). Alleen doen als je bewust pusht, en dan kort.</div>`;
        if(!D.dietBreak&&(ck.plateau||S.ci.energie<=2||S.ci.training<=2))h+=`<div class="banner warn"><b>Diet break overwegen?</b> ${[ck.plateau?`gewicht daalde maar ${kg(Math.max(0,ck.lossPct),2)}%`:"",S.ci.energie<=2||S.ci.training<=2?"lage energie of trainingen":""].filter(Boolean).join(" en ")}. Onderhoud ≈ ${fmt(r10(ck.tdee))} kcal.<div class="row" style="margin-top:6px"><button class="btn ghost sm" data-act="dbreak" data-k="7">1 week</button><button class="btn ghost sm" data-act="dbreak" data-k="14">2 weken</button></div></div>`;
        h+=`<div class="row"><button class="btn" data-act="ciapply">Doel doorvoeren</button><button class="btn ghost" data-act="cisave">Doel zo laten</button></div>`;
      }else h+=`<button class="btn" data-act="cisave">Check-in bewaren</button>`;
    }
  }
  if(D.dietBreak)h+=`<div class="banner warn row between"><span><b>Diet break</b> tot ${short(D.dietBreak.until)}</span><button class="btn ghost sm" data-act="stopbreak">Nu stoppen</button></div>`;
  h+=`</div>`;
  h+=`<div class="card"><div class="label">Geschiedenis</div>${D.hist.length?`<ul class="hist">${D.hist.slice(0,20).map(x=>`<li><time>${short(x.d)}</time><span>${esc(x.t)}</span></li>`).join("")}</ul>`:`<p class="hint">Nog geen aanpassingen.</p>`}</div>`;
  return h;
}
function weightChart(){
  const W=340,H=170,pad={l:34,r:12,t:12,b:22},n=28,end=todayIso();
  const pts=[];for(let i=n-1;i>=0;i--){const d=addDays(end,-i),w=D.weights[d];if(w)pts.push([n-1-i,w,d])}
  if(pts.length<2)return`<p class="hint">Log een paar dagen je gewicht, dan verschijnt hier de grafiek.</p>`;
  const vs=pts.map(p=>p[1]),lo=Math.floor(Math.min(...vs)-.3),hi=Math.ceil(Math.max(...vs)+.3);
  const x=i=>pad.l+(W-pad.l-pad.r)*i/(n-1),y=v=>pad.t+(H-pad.t-pad.b)*(hi-v)/(hi-lo);
  let g="";const st=(hi-lo)>5?2:(hi-lo)>2?1:.5;
  for(let v=lo;v<=hi+1e-9;v+=st)g+=`<line x1="${pad.l}" x2="${W-pad.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${pad.l-5}" y="${y(v)+4}" text-anchor="end">${kg(v,v%1?1:0)}</text>`;
  for(let wk=0;wk<4;wk++){const a=weekAvg(addDays(end,-wk*7));if(a){const x1=x(n-1-wk*7-6),x2=x(n-1-wk*7);g+=`<line x1="${x1}" x2="${x2}" y1="${y(a)}" y2="${y(a)}" stroke="var(--carb)" stroke-width="4" stroke-linecap="round" opacity=".85"/>`}}
  [0,7,14,21,27].forEach(i=>g+=`<text x="${x(i)}" y="${H-5}" text-anchor="middle">${short(addDays(end,-(n-1-i)))}</text>`);
  return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gewichtsverloop">${g}<polyline points="${pts.map(p=>x(p[0])+","+y(p[1])).join(" ")}" fill="none" stroke="var(--accent)" stroke-width="2"/>${pts.map(p=>`<circle cx="${x(p[0])}" cy="${y(p[1])}" r="2.5" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.5"/>`).join("")}</svg><p class="hint">Lijn = daggewicht · balken = weekgemiddelde</p>`;
}
function kcalBars(){
  const W=340,H=90,end=todayIso(),ks=[];for(let i=13;i>=0;i--){const d=D.days[addDays(end,-i)];ks.push(d&&d.entries.length?sum(d.entries).kcal:null)}
  const max=Math.max(...ks.filter(v=>v!=null),D.target.kcal)*1.08,bw=(W-34-12)/14,y=v=>H-16-(H-22)*v/max;
  let g=`<line x1="34" x2="${W-12}" y1="${y(D.target.kcal)}" y2="${y(D.target.kcal)}" stroke="var(--muted)" stroke-dasharray="4 3"/><text x="30" y="${y(D.target.kcal)+4}" text-anchor="end">doel</text>`;
  ks.forEach((v,i)=>{const xx=34+i*bw+2;g+=v==null?`<text x="${xx+(bw-4)/2}" y="${H-20}" text-anchor="middle">–</text>`:`<rect x="${xx}" y="${y(v)}" width="${bw-4}" height="${H-16-y(v)}" rx="2" fill="var(--accent)" opacity=".75"/>`;
    if((i%4===0&&i<12)||i===13)g+=`<text x="${xx+(bw-4)/2}" y="${H-3}" text-anchor="middle">${short(addDays(end,i-13))}</text>`});
  return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gelogde kcal per dag">${g}</svg>`;
}

function vSettings(){
  const p=D.profile,T=D.target,mk=T.P*4+T.C*4+T.F*9,lastW=Object.keys(D.weights).sort().pop();
  return`<div class="head"><h2>Instellingen</h2></div>
  <form class="card" id="pform"><div class="label">Profiel</div>
    <div class="grid2"><label>Naam<input class="field" id="p-name" value="${esc(p.name)}"></label><label>Geslacht<select class="field" id="p-sex"><option value="m" ${p.sex==="m"?"selected":""}>man</option><option value="v" ${p.sex==="v"?"selected":""}>vrouw</option></select></label>
    <label>Leeftijd<input class="field num" id="p-age" type="number" value="${p.age}"></label><label>Lengte (cm)<input class="field num" id="p-h" type="number" value="${p.h}"></label>
    <label>Vetpercentage<input class="field num" id="p-bf" type="number" step="0.5" placeholder="onbekend" value="${p.bf??""}"></label><label>Tempo (% per week)<input class="field num" id="p-tempo" type="number" step="0.05" value="${p.tempo}"></label></div>
    <label class="row" style="font-size:14px"><input type="checkbox" id="p-cap" ${p.capOn?"checked":""}> Maximaal 200 kcal per aanpassing</label>
    <div class="label" style="margin-top:4px">Trainingsdagen</div>
    <div class="days">${DAYN.map((d,i)=>`<button type="button" data-act="tday" data-k="${i}" aria-pressed="${p.trainDays.includes(i)}">${d}</button>`).join("")}</div>
    <label style="font-size:13px;color:var(--muted)">Extra koolhydraten op trainingsdagen (g)<input class="field num" id="p-shift" type="number" step="5" value="${p.carbShift}"></label>
    <button class="btn">Profiel opslaan</button></form>
  <form class="card" id="tform"><div class="label">Dagdoel (gemiddeld over de week)</div>
    <div class="grid4"><label>Kcal<input class="field num" id="t-kcal" type="number" step="10" value="${T.kcal}"></label><label>Eiwit<input class="field num" id="t-P" type="number" value="${T.P}"></label><label>Koolh.<input class="field num" id="t-C" type="number" value="${T.C}"></label><label>Vet<input class="field num" id="t-F" type="number" value="${T.F}"></label></div>
    <p class="hint" id="thint">Macro's tellen op tot ${fmt(mk)} kcal.</p>
    <div class="row"><button class="btn">Doel opslaan</button><button type="button" class="btn ghost" data-act="calc">Startvoorstel berekenen</button></div>
    <p class="hint">Startvoorstel: BMR × 1,55 min 20%, eiwit 2,6 g/kg vetvrije massa (of 2 g/kg), vet 25%. Gebruikt je laatste gewicht${lastW?` (${kg(D.weights[lastW])} kg)`:", vul dat eerst in"}.</p></form>
  <div class="card"><div class="label">Zelf ingevoerde producten</div>${(()=>{const m=Object.values(D.foods).filter(f=>f.manual);return m.length?`<div class="list">${m.map(f=>`<button data-act="checked" data-k="${esc(f.id)}"><span>${esc(f.n)}<br><small class="num">${fmt(f.kcal)} kcal · E${f.P} K${f.C} V${f.F} per 100 g</small></span><span class="tag ok">Markeer gecontroleerd</span></button>`).join("")}</div>`:`<p class="hint">Geen niet-gecontroleerde producten.</p>`})()}</div>
  <div class="card"><div class="label">Back-up</div><p class="hint">Je gegevens staan alleen op deze telefoon, in deze browser. Maak af en toe een back-up, zeker voor je de browsergegevens wist.</p>
    <div class="row"><button class="btn ghost" data-act="export">Back-up downloaden</button><label class="btn ghost" style="display:inline-block">Back-up terugzetten<input type="file" id="imp" accept="application/json" hidden></label></div>
    ${saveOk?"":`<div class="banner crit">Opslaan lukte niet in deze browser.</div>`}</div>
  <p class="hint" style="text-align:center">Voedingscoach v1 · productdata van Open Food Facts (ODbL)</p>`;
}

/* ---------- sheets ---------- */
function openSheet(s){S.sheet=s;renderSheet()}
function closeSheet(){stopCam();S.sheet=null;S.results=null;S.q="";renderSheet()}
function renderSheet(){
  const s=S.sheet,root=$("#sheetRoot");if(!s){root.innerHTML="";return}
  const head=t=>`<div class="head"><h3>${t}</h3><button class="x" data-act="close" aria-label="Sluiten">×</button></div>`;
  const forRec=!!s.forRec,mealName=s.meal?SLOTS.find(x=>x[0]===s.meal)[1].toLowerCase():"";
  let h="";
  if(s.type==="add"){
    const q=S.q.trim().toLowerCase();
    const base=q?Object.keys(BASE).filter(k=>BASE[k][0].toLowerCase().includes(q)).map(k=>"b:"+k):[];
    const own=q?Object.values(D.foods).filter(f=>f.n.toLowerCase().includes(q)).map(f=>f.id):[];
    const rec=!forRec&&!q?D.recipes.filter(r=>r.slot===s.meal):[];
    const item=id=>{const f=food(id);return`<button data-act="pick" data-k="${esc(id)}"><span>${esc(f.n)}${f.manual?` <span class="tag warn">niet gecontroleerd</span>`:""}<br><small>${esc(f.src)}</small></span><small class="num">${fmt(f.kcal)} kcal</small></button>`};
    h=`${head(forRec?"Ingrediënt toevoegen":"Toevoegen aan "+mealName)}
      <form class="row" id="sform"><input class="field" id="q" placeholder="Zoek product of merk" value="${esc(S.q)}" autocomplete="off" style="flex:1;width:auto"><button class="btn">Zoek</button></form>
      <div class="row"><button class="btn ghost sm" data-act="scan" data-k="${s.meal||""}">Barcode scannen</button><button class="btn ghost sm" data-act="manual">Zelf invoeren</button></div>
      ${rec.length?`<div class="label">Jouw recepten</div><div class="list">${rec.map(r=>{const sc=scaled(r,slotMacros(dayTarget(day(S.date).train),s.meal));return`<button data-act="logrec" data-k="${r.id}"><span>${esc(r.n)}</span><small class="num">${fmt(sc.tot.kcal)} kcal</small></button>`}).join("")}</div>`:""}
      ${!q&&D.recent.length?`<div class="label">Recent</div><div class="list">${D.recent.map(item).join("")}</div>`:""}
      ${q?`<div class="list">${[...own,...base].map(item).join("")}</div>`:""}
      ${S.busy?`<p class="hint">Zoeken in Open Food Facts…</p>`:S.results?`<div class="label">Open Food Facts</div><div class="list">${S.results.map(f=>`<button data-act="pickoff" data-k="${esc(f.id)}"><span>${esc(f.n)}<br><small>Open Food Facts</small></span><small class="num">${fmt(f.kcal)} kcal</small></button>`).join("")||`<p class="hint">Niets gevonden. Probeer een andere zoekterm of voer het zelf in.</p>`}</div>`:q?`<p class="hint">Druk op Zoek om ook merkproducten te zoeken.</p>`:""}`;
  }
  if(s.type==="scan"){
    h=`${head("Barcode scannen")}${"BarcodeDetector" in window?`<video id="cam" playsinline muted></video><p class="hint" id="camhint">Richt de camera op de barcode.</p>`:`<div class="banner warn">Je browser kan niet scannen. Typ de code hieronder, of open de app in Chrome.</div>`}
      <form class="row" id="eform"><input class="field num" id="ean" inputmode="numeric" placeholder="Of typ de code" style="flex:1;width:auto"><button class="btn ghost">Zoek</button></form>${S.busy?`<p class="hint">Opzoeken…</p>`:""}`;
  }
  if(s.type==="notfound"){
    h=`${head("Product niet gevonden")}<div class="banner warn">Barcode <span class="num">${esc(s.ean)}</span> staat niet in Open Food Facts${s.err?" (of je bent offline)":""}.</div><p class="hint">Voer de waarden per 100 g in van het etiket. Het product wordt bewaard als "niet gecontroleerd".</p><button class="btn full" data-act="manual">Zelf invoeren</button>`;
  }
  if(s.type==="manual"){
    h=`${head("Product zelf invoeren")}<form id="mform" style="display:flex;flex-direction:column;gap:8px">
      <input class="field" id="m-n" placeholder="Productnaam">
      <div class="grid2"><label>Kcal per 100 g<input class="field num" id="m-k" type="number" step="any" inputmode="decimal"></label><label>Portie (g, optioneel)<input class="field num" id="m-port" type="number" step="any" inputmode="decimal"></label>
      <label>Eiwit (g)<input class="field num" id="m-P" type="number" step="any" inputmode="decimal"></label><label>Koolhydraten (g)<input class="field num" id="m-C" type="number" step="any" inputmode="decimal"></label>
      <label>Vet (g)<input class="field num" id="m-F" type="number" step="any" inputmode="decimal"></label><label>Vezels (g)<input class="field num" id="m-fib" type="number" step="any" inputmode="decimal"></label></div>
      <p class="hint" id="mcheck"></p><button class="btn full">Opslaan</button></form>`;
  }
  if(s.type==="grams"){
    const f=food(s.id),n=nutr(s.id,s.g||0);
    h=`${head(esc(f.n))}<p class="hint">${esc(f.src)}${f.ean?" · "+esc(f.ean):""}${f.portion?` · portie ${fmt(f.portion)} g`:""}</p>
      ${f.manual?`<div class="banner warn">Zelf ingevoerd en nog niet gecontroleerd. <button class="linkbtn" data-act="checked" data-k="${esc(f.id)}">Klopt, markeer als gecontroleerd</button></div>`:""}
      <label class="label" for="g">Hoeveelheid (gram)</label><div class="row"><input class="field num" id="g" type="number" inputmode="decimal" value="${s.g}" style="flex:1;width:auto">${f.portion?`<button class="btn ghost sm" data-act="portion">1 portie</button>`:""}</div>
      <div class="prev" id="gprev">${prev(n)}</div>
      <button class="btn full" data-act="addfood">${forRec?"Toevoegen aan recept":"Toevoegen aan "+mealName}</button>`;
  }
  if(s.type==="packs"){
    const have=new Set(D.recipes.map(r=>r.pack).filter(Boolean));
    h=`${head("AI-recepten ophalen")}<p class="hint">Recepten die Claude voor je maakte. Ze krijgen het label AI-voorstel en schalen mee zoals je eigen recepten. Controleer ze even: het zijn voorstellen, geen voedingsadvies op maat.</p>
      ${s.err?`<div class="banner warn">Ophalen lukt niet. Ben je online?</div>`:!s.list?`<p class="hint">Laden…</p>`:s.list.map(pk=>{const done=pk.recipes.every(r=>D.recipes.some(x=>x.id===pk.id+"-"+r.id));
        return`<div class="rec"><div class="row between"><b>${esc(pk.name)}</b><span class="hint">${short(pk.date)}</span></div><p class="hint">${esc(pk.description||"")}</p><ul class="ing">${pk.recipes.map(r=>`<li><span>${esc(r.n)}</span><span class="hint">${SLOTS.find(z=>z[0]===r.slot)[1].toLowerCase()}</span></li>`).join("")}</ul>
        ${done?`<span class="tag ok" style="align-self:flex-start">al toegevoegd</span>`:`<button class="btn sm" data-act="importpack" data-k="${esc(pk.id)}" style="align-self:flex-start">Toevoegen (${pk.recipes.length})</button>`}</div>`}).join("")||`<p class="hint">Nog geen pakketten.</p>`}`;
  }
  if(s.type==="plan"){
    const all=habits(S.date),res=suggest(S.date,s.habits),L=res.left;
    h=`${head("Voorstel rest van de dag")}
      ${all.length?`<div class="label">Je vaste gewoontes, nog niet gelogd</div>${all.map(x=>`<label class="row" style="font-size:14px;flex-wrap:nowrap"><input type="checkbox" data-habit="${esc(x.id)}" ${s.habits.has(x.id)?"checked":""}><span style="flex:1">${esc(x.name)} <small class="hint">· ${SLOTS.find(z=>z[0]===x.meal)[1].toLowerCase()}, ${x.share}% van de dagen</small></span><span class="hint num">${fmt(x.e.kcal)} kcal</span></label>`).join("")}<p class="hint">Aangevinkt = de app rekent ze al mee.</p>`:""}
      <div class="label">Nog over${s.habits.size?" na je gewoontes":""}</div>
      <div class="prev">${prev(L)}</div>
      ${L.F<10?`<p class="hint">Weinig vet over, dus de app kiest magere opties.</p>`:""}
      ${!D.recipes.length?`<div class="banner warn">Je hebt nog geen recepten. Maak er een paar bij Recepten, dan kan de app een voorstel doen.</div>`
        :!res.combos.length?`<div class="banner ok">${L.kcal<150?"Je zit zo goed als op je doel voor vandaag.":"Alle maaltijden zijn al ingevuld."}</div>`
        :res.combos.map((x,i)=>`<div class="rec"><div class="row between"><b>${i===0?"Beste match":"Optie "+(i+1)}</b><span class="hint num">${fmt(x.tot.kcal)} kcal · E${fmt(x.tot.P)} K${fmt(x.tot.C)} V${fmt(x.tot.F)}</span></div>
          ${x.c.map(y=>`<div><span class="label">${SLOTS.find(z=>z[0]===y.slot)[1]}</span> · <b>${esc(y.r.n)}</b>${aiTag(y.r)}${y.r.note?`<p class="hint">${esc(y.r.note)}</p>`:""}${ingList(y.sc)}</div>`).join("")}
          <button class="btn sm" data-act="planok" data-k="${i}" style="align-self:flex-start">Dit plan nemen</button></div>`).join("")}
      <p class="hint">"Dit plan nemen" logt de gewoontes en de gerechten meteen. Eet je toch iets anders, verwijder het dan gewoon.</p>`;
  }
  if(s.type==="recipe"){
    const r=S.draft,tot=sum(r.items.map(([id,g])=>nutr(id,g)));
    h=`${head(r.isNew?"Nieuw recept":"Recept bewerken")}
      <input class="field" id="r-n" placeholder="Naam, bv. Kip-rijstbowl" value="${esc(r.n)}">
      <select class="field" id="r-slot">${SLOTS.map(([id,n])=>`<option value="${id}" ${r.slot===id?"selected":""}>${n}</option>`).join("")}</select>
      <div class="label">Ingrediënten · basishoeveelheid</div>
      ${r.items.map(([id,g,ro],i)=>`<div class="row" style="flex-wrap:nowrap"><span style="flex:1;min-width:0">${esc(food(id).n)}</span><input class="field num" style="width:76px" type="number" data-ri="${i}" value="${g}" aria-label="Gram"><button class="btn ghost sm" data-act="role" data-k="${i}" title="Vast of meeschalen">${ro==="vast"?"vast":"schaalt"}</button><button class="x" data-act="rmi" data-k="${i}" aria-label="Verwijder">×</button></div>`).join("")||`<p class="hint">Nog geen ingrediënten.</p>`}
      <button class="btn ghost" data-act="addi">+ Ingrediënt</button>
      <p class="hint num">Basis: ${fmt(tot.kcal)} kcal · E${fmt(tot.P)} K${fmt(tot.C)} V${fmt(tot.F)}. "Vast" blijft gelijk. "Schaalt" past zich aan: eiwitbronnen op eiwit, koolhydraatbronnen op koolhydraten, vetbronnen op vet.</p>
      <button class="btn full" data-act="saverec">Recept opslaan</button>${r.isNew?"":`<button class="btn ghost full" data-act="delrec" style="color:var(--crit)">${S.confirmDel?"Zeker? Tik nog eens om te verwijderen":"Recept verwijderen"}</button>`}`;
  }
  root.innerHTML=`<div class="scrim" data-act="close"></div><div class="sheet" role="dialog" aria-modal="true">${h}</div>`;
  if(s.type==="scan"&&"BarcodeDetector" in window)startCam();
}
const prev=n=>`<div><b class="num">${fmt(n.kcal)}</b><small>kcal</small></div><div><b class="num">${fmt(n.P)}</b><small>eiwit</small></div><div><b class="num">${fmt(n.C)}</b><small>koolh.</small></div><div><b class="num">${fmt(n.F)}</b><small>vet</small></div>`;

/* ---------- AI-receptpakketten ---------- */
async function loadPacks(){
  try{const idx=await(await fetch("recepten/index.json",{cache:"no-store"})).json();
    const list=[];for(const f of idx.packs){try{list.push(await(await fetch("recepten/"+f,{cache:"no-store"})).json())}catch(e){}}
    if(S.sheet?.type==="packs"){S.sheet.list=list.sort((a,b)=>b.date.localeCompare(a.date));renderSheet()}}
  catch(e){if(S.sheet?.type==="packs"){S.sheet.err=true;renderSheet()}}
}
function importPack(id){
  const pk=S.sheet.list.find(p=>p.id===id);let n=0;
  pk.recipes.forEach(r=>{const rid=pk.id+"-"+r.id;if(D.recipes.some(x=>x.id===rid))return;
    const items=r.items.filter(i=>BASE[i[0]]).map(([k,g,ro])=>["b:"+k,g,ro||role("b:"+k)]);
    if(items.length){D.recipes.push({id:rid,n:r.n,slot:r.slot,items,ai:true,note:r.note||"",pack:pk.id});n++}});
  save();toast(`${n} AI-recepten toegevoegd`);render();
}

/* ---------- camera ---------- */
let stream=null,scanTimer=null;
async function startCam(){
  if(stream)return;const v=$("#cam");if(!v)return;
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"},audio:false});
    v.srcObject=stream;await v.play();
    const det=new BarcodeDetector({formats:["ean_13","ean_8","upc_a","upc_e"]});
    const loop=async()=>{if(!stream)return;try{const c=await det.detect(v);if(c.length){const code=c[0].rawValue;stopCam();navigator.vibrate?.(60);lookup(code);return}}catch(e){}scanTimer=setTimeout(loop,250)};
    loop();
  }catch(e){const h=$("#camhint");if(h)h.textContent="Geen toegang tot de camera. Geef toestemming in de browser of typ de code."}
}
function stopCam(){clearTimeout(scanTimer);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}}
async function lookup(code){
  code=String(code).replace(/\D/g,"");if(!code)return;
  const known=Object.values(D.foods).find(f=>f.ean===code);
  if(known){openGrams(known.id);return}
  S.busy=true;renderSheet();
  try{const f=await offBarcode(code);S.busy=false;if(f){D.foods[f.id]=f;save();openGrams(f.id)}else openSheet({...S.sheet,type:"notfound",ean:code})}
  catch(e){S.busy=false;openSheet({...S.sheet,type:"notfound",ean:code,err:true})}
}
function openGrams(id){const f=food(id);stopCam();openSheet({...S.sheet,type:"grams",id,g:f.portion||100})}

/* ---------- acties ---------- */
document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-act]");if(!b)return;
  const k=b.dataset.k,a=b.dataset.act;
  switch(a){
    case"tab":S.tab=k;S.redo=false;closeSheet();scrollTo(0,0);break;
    case"date":S.date=k==="0"?todayIso():addDays(S.date,+k);if(S.date>todayIso())S.date=todayIso();break;
    case"train":{const d=day(S.date);d.train=!d.train;save();break}
    case"rm":{const d=day(S.date);d.entries=d.entries.filter(x=>x.id!==k);save();break}
    case"copy":{const y=D.days[addDays(S.date,-1)].entries.filter(x=>x.meal===k);day(S.date).entries.push(...y.map(x=>({...x,id:uid()})));save();toast("Gekopieerd van gisteren");break}
    case"add":openSheet({type:"add",meal:k});setTimeout(()=>$("#q")?.focus(),50);return;
    case"scan":openSheet({...(S.sheet||{}),type:"scan",meal:k||S.sheet?.meal,forRec:S.sheet?.forRec});return;
    case"manual":openSheet({...S.sheet,type:"manual"});return;
    case"close":if(S.sheet?.forRec&&S.sheet.type!=="recipe"){openSheet({type:"recipe"});return}closeSheet();return;
    case"pick":openGrams(k);return;
    case"pickoff":{const f=S.results.find(x=>x.id===k);D.foods[f.id]=f;save();openGrams(f.id);return}
    case"portion":{S.sheet.g=food(S.sheet.id).portion;renderSheet();return}
    case"addfood":{const s=S.sheet,g=+s.g;if(!(g>0)){toast("Vul een hoeveelheid in");return}
      remember(s.id);
      if(s.forRec){S.draft.items.push([s.id,g,role(s.id)]);save();openSheet({type:"recipe"});return}
      const f=food(s.id);day(S.date).entries.push({id:uid(),meal:s.meal,name:f.n,food:s.id,g,manual:!!f.manual,...nutr(s.id,g)});save();closeSheet();toast(`${f.n} toegevoegd`);break}
    case"checked":{const f=D.foods[k];if(f){f.manual=false;f.src=f.src.replace(" · niet gecontroleerd","")+" · gecontroleerd";save();toast("Gemarkeerd als gecontroleerd")}if(S.sheet)renderSheet();break}
    case"packs":openSheet({type:"packs",list:null});loadPacks();return;
    case"importpack":importPack(k);return;
    case"newrec":S.draft={id:uid(),n:"",slot:"diner",items:[],isNew:true};S.confirmDel=false;openSheet({type:"recipe"});return;
    case"editrec":{const r=D.recipes.find(x=>x.id===k);S.draft=JSON.parse(JSON.stringify(r));S.confirmDel=false;openSheet({type:"recipe"});return}
    case"addi":openSheet({type:"add",forRec:true});return;
    case"rmi":S.draft.items.splice(+k,1);renderSheet();return;
    case"role":{const it=S.draft.items[+k];it[2]=it[2]==="vast"?"schaal":"vast";renderSheet();return}
    case"saverec":{const r=S.draft;if(!r.n.trim()||!r.items.length){toast("Geef een naam en minstens één ingrediënt");return}
      const clean={id:r.id,n:r.n.trim(),slot:r.slot,items:r.items,ai:r.ai,note:r.note,pack:r.pack};const i=D.recipes.findIndex(x=>x.id===r.id);if(i>=0)D.recipes[i]=clean;else D.recipes.push(clean);save();closeSheet();toast("Recept opgeslagen");break}
    case"delrec":if(!S.confirmDel){S.confirmDel=true;renderSheet();return}D.recipes=D.recipes.filter(x=>x.id!==S.draft.id);save();closeSheet();toast("Recept verwijderd");break;
    case"logrec":{const r=D.recipes.find(x=>x.id===k),dd=S.sheet?.meal?S.date:todayIso(),d=day(dd),sc=scaled(r,slotMacros(dayTarget(d.train),S.sheet?.meal||r.slot));
      d.entries.push({id:uid(),meal:S.sheet?.meal||r.slot,name:r.n,recipe:r.id,items:sc.items,...sc.tot});save();closeSheet();toast(`${r.n} gelogd`);break}
    case"plan":openSheet({type:"plan",habits:new Set(habits(S.date).map(x=>x.id))});return;
    case"planok":{const s=S.sheet,res=suggest(S.date,s.habits),x=res.combos[+k],d=day(S.date);
      res.hs.forEach(h=>d.entries.push({...h.e,id:uid()}));
      x.c.forEach(y=>d.entries.push({id:uid(),meal:y.slot,name:y.r.n,recipe:y.r.id,items:y.sc.items,...y.sc.tot}));
      save();closeSheet();toast("Plan gelogd");break}
    case"tday":{const i=+k,p=D.profile;p.trainDays=p.trainDays.includes(i)?p.trainDays.filter(x=>x!==i):[...p.trainDays,i].sort();save();break}
    case"calc":{const lastW=Object.keys(D.weights).sort().pop();if(!lastW){toast("Vul eerst je gewicht in");return}
      const w=D.weights[lastW],kc=r10(bmrOf(w).v*1.55*0.8),m=macrosFor(kc,w);["kcal","P","C","F"].forEach(x=>$("#t-"+x).value=m[x]);updT();toast("Voorstel ingevuld. Druk op Doel opslaan.");return}
    case"redo":S.redo=true;break;
    case"ciapply":{const ck=checkin();if(setTarget(ck.macros,`check-in, TDEE ≈ ${fmt(ck.tdee)}`))logCheckin(ck,true);break}
    case"cisave":{logCheckin(checkin(),false);toast("Check-in bewaard");break}
    case"dbreak":{const ck=checkin(),m=macrosFor(r10(ck.tdee),ck.w2,D.target),prevT={...D.target};
      if(setTarget(m,`diet break ${+k/7} wk`)){D.dietBreak={until:addDays(todayIso(),+k),prev:prevT};logCheckin(ck,true);save()}break}
    case"stopbreak":endBreak();break;
    case"export":{const blob=new Blob([JSON.stringify(D,null,1)],{type:"application/json"}),u=URL.createObjectURL(blob),l=document.createElement("a");l.href=u;l.download=`voedingscoach-backup-${todayIso()}.json`;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);return}
    default:return;
  }
  render();
});
function logCheckin(ck,applied){
  D.checkins.unshift({d:todayIso(),scores:{...S.ci},tdee:ck.tdee??null,days:ck.days,w:ck.w2??null,applied});
  if(!applied)D.hist.unshift({d:todayIso(),t:`Check-in: doel ongewijzigd${ck.tdee?` (TDEE ≈ ${fmt(ck.tdee)})`:""}`});
  S.redo=false;S.ci={honger:3,energie:3,slaap:3,stress:3,training:3,opm:""};save();
}
function endBreak(){const p=D.dietBreak.prev;D.dietBreak=null;setTarget(p,"einde diet break");save()}

document.addEventListener("input",e=>{
  const t=e.target;
  if(t.id==="q")S.q=t.value,S.results=null,liveList();
  if(t.id==="g"){S.sheet.g=parseFloat(t.value)||0;$("#gprev").innerHTML=prev(nutr(S.sheet.id,S.sheet.g))}
  if(t.id==="r-n")S.draft.n=t.value;
  if(t.dataset.ri!=null)S.draft.items[+t.dataset.ri][1]=parseFloat(t.value)||0;
  if(t.id?.startsWith("ci-")){const k=t.id.slice(3);if(k==="opm")S.ci.opm=t.value;else{S.ci[k]=+t.value;$("#v-"+k).textContent=t.value}}
  if(t.id?.startsWith("t-"))updT();
  if(t.id?.startsWith("m-")){const v=id=>parseFloat($("#m-"+id).value)||0,k=v("k"),m=v("P")*4+v("C")*4+v("F")*9;$("#mcheck").textContent=k&&m?(Math.abs(m-k)/k>0.15?`Klopt dit? Eiwit, koolhydraten en vet tellen op tot ${fmt(m)} kcal, niet ${fmt(k)}.`:`Controle: macro's tellen op tot ${fmt(m)} kcal, dat klopt ongeveer.`):""}
});
let liveT;function liveList(){clearTimeout(liveT);liveT=setTimeout(()=>{const p=$("#q")?.selectionStart;renderSheet();const q=$("#q");if(q){q.focus();try{q.setSelectionRange(p,p)}catch(e){}}},120)}
function updT(){const v=id=>+$("#t-"+id).value||0,mk=v("P")*4+v("C")*4+v("F")*9,d=mk-v("kcal");$("#thint").textContent=`Macro's tellen op tot ${fmt(mk)} kcal${Math.abs(d)>50?` (${d>0?"+":"−"}${fmt(Math.abs(d))} t.o.v. doel)`:""}.`}
document.addEventListener("change",async e=>{
  const t=e.target;
  if(t.id==="r-slot")S.draft.slot=t.value;
  if(t.dataset.habit!=null){t.checked?S.sheet.habits.add(t.dataset.habit):S.sheet.habits.delete(t.dataset.habit);renderSheet()}
  if(t.dataset.ri!=null)renderSheet();
  if(t.id==="imp"&&t.files[0]){try{const j=JSON.parse(await t.files[0].text());if(!j.target||!j.days)throw 0;D=j;save();toast("Back-up teruggezet");render()}catch(err){toast("Dit is geen geldig back-upbestand")}}
});
document.addEventListener("submit",async e=>{
  e.preventDefault();const t=e.target;
  if(t.id==="wform"){const n=parseFloat($("#w").value.replace(",","."));if(!(n>30&&n<300)){toast("Vul je gewicht in kg in, bv. 84,6");return}D.weights[todayIso()]=n;save();toast(`${kg(n)} kg opgeslagen`);render()}
  if(t.id==="sform"){const q=S.q.trim();if(q.length<2)return;S.busy=true;renderSheet();try{S.results=await offSearch(q)}catch(err){S.results=[];toast("Zoeken in Open Food Facts lukt niet. Ben je online?")}S.busy=false;renderSheet()}
  if(t.id==="eform"){stopCam();lookup($("#ean").value)}
  if(t.id==="mform"){const v=id=>parseFloat($("#m-"+id).value),n=$("#m-n").value.trim();if(!n||!(v("k")>0)){toast("Vul minstens een naam en de kcal per 100 g in");return}
    const ean=S.sheet.ean||null,id=ean?"off:"+ean:"m:"+uid();
    D.foods[id]={id,ean,n,kcal:v("k"),P:v("P")||0,C:v("C")||0,F:v("F")||0,fib:v("fib")||0,portion:v("port")||null,manual:true,src:"Zelf ingevoerd · niet gecontroleerd"};save();openGrams(id)}
  if(t.id==="pform"){const p=D.profile,v=id=>$("#p-"+id).value;p.name=v("name").trim()||"Ik";p.sex=v("sex");p.age=+v("age")||p.age;p.h=+v("h")||p.h;p.bf=parseFloat(v("bf"))||null;p.tempo=parseFloat(v("tempo"))||0.5;p.carbShift=+v("shift")||0;p.capOn=$("#p-cap").checked;p.setup=true;save();toast("Profiel opgeslagen");render()}
  if(t.id==="tform"){const v=id=>Math.round(+$("#t-"+id).value||0);if(setTarget({kcal:v("kcal"),P:v("P"),C:v("C"),F:v("F")},"handmatig")){D.profile.setup=true;save()}render()}
});

/* migratie: eiwitbronnen die vroeger standaard "vast" stonden, schalen nu mee op eiwit */
if(D.v<2){D.recipes.forEach(r=>r.items.forEach(i=>{const f=food(i[0]);if(i[2]==="vast"&&f.kcal>=45)i[2]="schaal"}));D.v=2;save()}
/* diet break automatisch beëindigen */
if(D.dietBreak&&D.dietBreak.until<=todayIso())endBreak();
render();
if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
