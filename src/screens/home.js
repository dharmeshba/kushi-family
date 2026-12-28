// The tracker, for both phones: invite, goals, the map, the board and jars, Meena, and help.
// The server holds the days. This file only shows them and sends what he or she taps.
import { board, DAYS, fill, GOALS, isGoal, plan, weekday, FIRST_WEEK } from "@/lib/game";
import feedText from "@/i18n/feed.json";
import { KushiFeed } from "./feed";
import { TEXT, api, art, base64, clip, holdToTalk, phoneLang } from "./kit";
import { artFor, draw, img, load } from "./people";

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const MEENA={en:"Meena",ta:"மீனா",hi:"मीना",te:"మీనా",kn:"ಮೀನಾ",ml:"മീന"};
const LANG=[["en","English"],["ta","தமிழ்"],["hi","हिन्दी"],["te","తెలుగు"],["kn","ಕನ್ನಡ"],["ml","മലയാളം"]];
const PIC={meal:"meal",books:"books",paint:"paint",fees:"bag",trip:"case",scooter:"scooter",gold:"bangles",college:"college",home:"key"},goalArt=g=>art("st-"+PIC[g]);

export async function mount(){
// Q is the last state the server sent; V is the 30-day board worked out from it
let Q=null,V=null,here="",busy=false,stopFeed=null,mine=[],people=[],invite=null;
const [,first,second]=location.pathname.split("/"),code=first==="join"?second:null,role=code||second==="wife"?"wife":"husband";
const S={lang:phoneLang()},NEED=FIRST_WEEK.need;
const week=()=>Q.spend*Q.usual.length,rs=n=>"₹"+n.toLocaleString("en-IN"),herName=()=>Q.wife.name||t("your_wife");
// He uses the app without her until he sends an invite
const alone=()=>role==="husband"&&!Q.phone;
const t=(k,o={})=>Object.entries(o).reduce((x,[a,b])=>x.replaceAll("{"+a+"}",b),TEXT[S.lang][k]??TEXT.en[k]);
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const im=(src,cls)=>{const i=new Image;i.src=src;i.alt="";if(cls)i.className=cls;return i};
const plus=(date,n)=>new Date(Date.parse(date+"T00:00:00Z")+n*864e5).toISOString().slice(0,10);
// Voice and button sounds
const au=new Audio;let ctx,talking=false,run=0;
const audio=()=>{try{ctx??=new AudioContext;if(ctx.state!=="running")ctx.resume()}catch{}};
function sayUI(){$$(".say").forEach(b=>{b.classList.toggle("on",talking);b.setAttribute("aria-label",t(talking?"stop_voice":"hear"))})}
function hush(){run++;au.pause();talking=false;sayUI()}
async function voice(src,done){hush();if(!src||navigator.userActivation&&!navigator.userActivation.hasBeenActive)return done?.();const me=run,fin=()=>{if(me===run){hush();done?.()}};au.src=src;au.onended=fin;try{await au.play();if(me===run){talking=true;sayUI()}}catch{fin()}}
function tone(f0,f1,len,vol,at=0,type="sine"){if(ctx?.state!=="running")return;const n=ctx.currentTime+at,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+len);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.004);g.gain.exponentialRampToValueAtTime(.0001,n+len);o.connect(g).connect(ctx.destination);o.start(n);o.stop(n+len+.02)}
const SND={down(){tone(420,190,.07,.34);tone(1500,700,.018,.07,0,"triangle")},up(){tone(560,820,.06,.16)},step(){tone(300,220,.05,.12)},coin(){tone(1175,1175,.12,.1);tone(1568,1568,.26,.1,.08)},yes(){tone(660,660,.12,.16);tone(880,880,.12,.16,.1);tone(1320,1320,.3,.14,.2)},calm(){tone(440,440,.2,.09);tone(554,554,.35,.08,.14)}};
const btn=e=>e.target.closest?.("button:not(:disabled)");
document.addEventListener("pointerdown",e=>{const b=btn(e);if(!b||here==="feed")return;audio();SND.down();try{navigator.vibrate?.(8)}catch{}if(b.classList.contains("k"))b.classList.add("dn")},true);
for(const n of ["pointerup","pointercancel"])document.addEventListener(n,()=>$$(".k.dn").forEach(b=>{b.classList.remove("dn");SND.up()}),true);
let tt;function toast(m){const e=$("#toast");e.textContent=m;e.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>e.classList.remove("on"),2600)}
// Text and pictures shared by the screens
const TICK='<svg width="22" height="22" viewBox="0 0 22 22"><path d="M4 12l5 5L18 6" fill="none" stroke="#1E7B3A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',CROSS='<svg width="22" height="22" viewBox="0 0 22 22"><path d="M5 5l12 12M17 5L5 17" stroke="#B3382E" stroke-width="3" stroke-linecap="round"/></svg>',MIC='<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2" width="7" height="12" rx="3.5" fill="#2B1B2E"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.500M8.500 21.500h7" fill="none" stroke="#2B1B2E" stroke-width="2.200" stroke-linecap="round"/></svg>',CHEV='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="#5F5364" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const lined=(e,icon,txt)=>{e.innerHTML=icon;e.append(el("span","",txt))},pair=(e,icon,a,b)=>{e.innerHTML=icon;const d=el("div");d.append(el("b","",a),el("span","",b));e.append(d)};
const GN={meal:"meal",books:"books",paint:"paint",fees:"fees",trip:"trip",scooter:"scooter",gold:"gold",college:"college",home:"home"},gname=g=>t("g_"+GN[g]);
function when(w){if(w<=1)return t("f_in_week");if(w<9)return t("f_in_weeks",{n:w});const m=Math.round(w/4.345);if(m<12)return t("f_in_months",{n:m});const y=Math.round(w/52);return y<=1?t("f_in_year"):t("f_in_years",{n:y})}
function paint(){document.documentElement.lang=S.lang;document.body.style.setProperty("--ff",S.lang==="en"?"Anek":"Anek-"+S.lang+",Anek");$$("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));$$(".back").forEach(b=>b.setAttribute("aria-label",t("back")));$("#gear").setAttribute("aria-label",t("settings"));sayUI()}

/** Works out the board he is on. After 30 recorded days the next board starts, and the jars carry on. */
function view(q){const done=q.days.at(-1)?.date===q.today,start=Math.floor(Math.max(0,q.days.length-(done?1:0))/DAYS)*DAYS,days=q.days.slice(start),sum=a=>a.reduce((x,d)=>x+d.earned,0);
 return{...board(days),done,start,days,before:sum(q.days.slice(0,start)),saved:sum(q.days),jars:plan(q.his,q.hers,q.spend*q.usual.length).jars}}
const dateOf=n=>V.days[n-1]?.date??plus(Q.today,n-V.days.length-(V.done?0:1));
const take=q=>{Q=q;S.lang=q.lang;V=view(q)};
// Goals, for him and for her
function goals(){const g=$("#gg");mine=[...Q[Q.role==="wife"?"hers":"his"]];$("#gsub").textContent=alone()?t("f_goals_solo"):t(Q.role==="wife"?"f_goals_her":"f_goals_him",{name:Q.role==="wife"?Q.husband.name:herName()});
 const up=()=>{[...g.children].forEach(b=>b.setAttribute("aria-pressed",mine.includes(b.dataset.g)));$("#gn").textContent=t("f_picked",{n:mine.length});$("#gok").disabled=!mine.length};
 g.replaceChildren(...Object.keys(GOALS).map(id=>{const b=el("button","gl");b.dataset.g=id;const s=el("span");s.append(im(goalArt(id)));const i=el("i");i.innerHTML='<svg width="16" height="16" viewBox="0 0 22 22"><path d="M4 12l5 5L18 6" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';b.append(i,s,el("b","",gname(id)),el("small","",rs(GOALS[id])));
  b.onclick=()=>{const at=mine.indexOf(id);if(at>=0)mine.splice(at,1);else if(mine.length<5)mine.push(id);else return toast(t("f_max"));up()};return b}));up()}
function makeMap(){const p=plan(Q.his,Q.hers,week());$("#msub").textContent=t("f_map_sub",{n:Q.usual.length,amount:rs(week())});
 $("#jars").replaceChildren(...p.jars.map((j,i)=>{const d=el("div","jr"+(i?"":" first"));d.style.setProperty("--i",i);const x=el("div");x.append(el("em","",when(j.weeks)),el("b","",gname(j.id)),el("small","",rs(j.price)+", "+(j.who==="both"?t("f_both"):j.who===Q.role?t("f_yours"):t("f_hers",{name:Q.role==="wife"?Q.husband.name:herName()}))));d.append(im(art("jar-empty")),im(goalArt(j.id)),x);return d}));
 $("#rest").textContent=p.later.length?t("f_rest",{goals:p.later.map(gname).join(", ")}):""}
// The board: a path of 30 squares, six to a row, that turns at each end
const ROW=6,grid=()=>{const b=$("#board"),W=b.clientWidth,H=b.clientHeight,px=Math.min(66,(W-16)/ROW),py=H>480?66:H>400?58:50;return{W,H,px,py}};
const at=n=>{const {W,H,px,py}=grid(),i=n-1,r=i/ROW|0,c=i%ROW;return[W/2+((r%2?ROW-1-c:c)-(ROW-1)/2)*px,H-16-py/2-r*py]};
const tiny=[];
// How far down the terrace picture the tiles start, at 412px wide: the tiles lie on that ground
const GROUND=726;
function drawBoard(){const b=$("#board"),{W,H,px,py}=grid(),k=Math.max(1,W/412);$$(".sq,.tiny,.lad",b).forEach(e=>e.remove());b.style.backgroundSize=412*k+"px auto";b.style.backgroundPosition=`center ${H-16-DAYS/ROW*py-GROUND*k}px`;
 for(let n=1;n<=DAYS;n++){const s=el("div","sq "+(V.days[n-1]?.result||"")+(n===V.days.length+1&&!V.done?" now":"")),[x,y]=at(n);s.style.cssText=`left:${x-px/2+2}px;top:${y-py/2+2}px;width:${px-4}px;height:${py-4}px`;s.id="sq"+n;b.append(s)}
 for(let n=ROW;n<DAYS;n+=ROW){const [x,y]=at(n),l=el("i","lad"),c=V.days.length>n?"#DC9A0C":"#8A6B45";l.innerHTML=`<svg width="20" height="22" viewBox="0 0 20 22"><path d="M4 1v20M16 1v20M4 6h12M4 11h12M4 16h12" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`;l.style.left=x+"px";l.style.top=y-py/2+"px";b.append(l)}
 aims();tiny.length=0;const Z=py/66*.8;people.forEach((f,i)=>{const e=im(f.glad,"tiny");e.width=f.w*Z;b.append(e);tiny.push({e,f,him:!i,i,s:f.glad})});stand(V.him,V.family)}
// Fills each tile: its number, a coin on a usual drinking day still to come, or a goal picture. Goal pictures sit on the day each jar is due: the day it filled, or the day it would if he skips every usual day from here
function aims(){let sum=0,got=V.before,d=0;const due={},on=n=>dateOf(n);for(const j of V.jars){sum+=j.price;if(got>=sum&&!d)continue;while(got<sum&&d<DAYS){d++;const k=V.days[d-1];got+=k?k.earned:Q.usual.includes(weekday(on(d)))?Q.spend:0}if(got<sum)break;due[d]=j.id}
 for(let n=1;n<=DAYS;n++){const s=$("#sq"+n),g=due[n];s.classList.toggle("goal",!!g);s.replaceChildren(g?im(goalArt(g)):document.createTextNode(n),...(!g&&!V.days[n-1]&&Q.usual.includes(weekday(dateOf(n)))?[el("u")]:[]))}}
// Where each person stands: together on one square, or him ahead and the others side by side behind
// He and his wife stand side by side with the children just in front of them. When he is ahead, the children stay in front of her
function spot(p,sq,apart){const [x,y]=at(sq||1),W=$("#board").clientWidth,z=grid().py/66,kids=tiny.filter(q=>q.i>1),kid=p.i>1,gap=kids.length>2?22:30,half=Math.max(apart?p.him?20:33:39,apart&&p.him?0:(kids.length-1)/2*gap+18)*z,cx=Math.max(half+4,Math.min(W-half-4,x));
 return[cx+(kid?(kids.indexOf(p)-(kids.length-1)/2)*gap*z:apart?0:p.him?-18*z:18*z),y+grid().py/2-(kid?3:15)*z+(apart&&p.him?8*z:0)]}
const mood=sad=>tiny.forEach(p=>{const s=sad&&!p.him?p.f.sad:p.f.glad;if(p.s!==s)p.e.src=p.s=s});
// People would cut through the number on their tile and on the one above, so both hide
const hide=(...on)=>{$$(".sq.hid").forEach(s=>s.classList.remove("hid"));for(const n of on)if(n)for(const q of [n,2*ROW*Math.ceil(n/ROW)+1-n])$("#sq"+q)?.classList.add("hid")};
// On a red first day the family has no earlier square to wait on, so they all share the first one
const split=(him,fam)=>him!==(fam||Math.min(him,1));
function stand(him,fam){hide(him||(V.days.length?0:1),fam||1);mood(him!==fam);for(const p of tiny){const sq=p.him?him:fam,[x,y]=spot(p,sq,split(him,fam));p.e.style.left=x+"px";p.e.style.top=y+"px";p.e.style.zIndex=10+Math.round(y)+(p.him?1:0)}}
const calm=matchMedia("(prefers-reduced-motion:reduce)");
function walk(from,to){return new Promise(done=>{const len=calm.matches?1:1100,t0=performance.now(),A=tiny.map(p=>[p,...spot(p,p.him?from.him:from.family,split(from.him,from.family)),...spot(p,p.him?to.him:to.family,split(to.him,to.family))]);let beat=-1;hide();mood(from.him!==from.family&&to.him!==to.family);
 (function f(now){const x=Math.min(1,Math.max(0,(now-t0)/len)),e=x*x*(3-2*x),b=Math.floor(x*8);if(b!==beat&&x<1){beat=b;SND.step()}
  for(const [p,x0,y0,x1,y1] of A){const go=x0!==x1||y0!==y1;p.e.style.left=x0+(x1-x0)*e+"px";p.e.style.top=y0+(y1-y0)*e+"px";p.e.style.zIndex=10+Math.round(y0+(y1-y0)*e);const h=go&&x<1?Math.abs(Math.sin(x*Math.PI*4+p.i*.5)):0;p.e.style.transform=`translate(-50%,calc(-100% - ${h*9}px)) rotate(${go&&x<1?Math.sin(x*Math.PI*4+p.i)*4:0}deg)`}
  if(x>.55)mood(to.him!==to.family);
  x<1?requestAnimationFrame(f):done()})(t0)})}
function drawJars(bump){const jars=V.jars,got=fill(jars,V.saved),cur=got.findIndex((g,i)=>g<jars[i].price);$("#jbar").replaceChildren(...jars.map((j,i)=>{const r=got[i]/j.price,d=el("div","jb"+(i===cur?" fill":r>=1?" full":"")+(bump&&got[i]&&(i===cur||cur<0||i===cur-1&&!got[cur])?" bump":""));const p=el("span");p.append(im(art("jar-"+["empty","quarter","half","threequarter","full"][r>=1?4:r>=.75?3:r>=.5?2:r>0?1:0])),im(goalArt(j.id)));d.setAttribute("aria-label",gname(j.id));d.append(p,el("b","",gname(j.id)),el("small","",i===cur?rs(got[i])+" / "+rs(j.price):rs(j.price)));return d}));$("#jbar").style.gridTemplateColumns=jars.map((_,i)=>`minmax(0,${i===cur?innerWidth<380?1.6:1.35:1}fr)`).join(" ")}
// He is drawn as he dressed himself, and each child by age
function cast(){const big=(name,o)=>{const c=el("canvas");if(o)draw(c,o.kid?"kid":"stand",o,1);else{const i=img[name];c.width=i.width;c.height=i.height;c.getContext("2d").drawImage(i,0,0)}
  // Each pixel is enlarged first, so it stays crisp when the board shows it small
  const x=el("canvas");x.width=c.width*3;x.height=c.height*3;const g=x.getContext("2d");g.imageSmoothingEnabled=false;g.drawImage(c,0,0,x.width,x.height);return{src:x.toDataURL(),w:c.width}};
 const one=(name,o)=>{const a=big(name,o),sad=img[name+"-sad"]?big(name+"-sad").src:a.src;return{glad:a.src,sad,w:a.w}};
 const look={fit:"tamil",tone:1,moustache:true,glasses:false,age:35,...Q.husband.look},him=big("",look);
 people=[{glad:him.src,sad:him.src,w:him.w},one("woman"),...(Q.children??[]).map(k=>{const n=artFor(k);return one(n,{...look,kid:true,art:n})})];
 $$("[data-pair]").forEach(d=>{const w=d.dataset.pair,put=(p,x)=>{const i=im(p.glad,"man");i.style.cssText=`left:${x}%;width:${p.w*2}px;image-rendering:pixelated`;d.append(i)};d.replaceChildren();if(w!=="her")put(people[0],w==="him"?50:32);if(w!=="him")put(people[1],w==="her"?50:68)});
 $$("[data-big]").forEach(i=>i.src=people[i.dataset.big==="man"?0:1].glad)}

// Home
function homeUI(){const n=V.days.length,last=V.days.at(-1),her=role==="wife",say=(a,b="")=>$("#msg").replaceChildren(document.createTextNode(a),el("small","",b)),show=(s,on)=>$(s).style.display=on?"":"none";
 $("#home").classList.toggle("her",her);$("#dayno").textContent=t("f_day",{n:Math.min(DAYS,n+(V.done?0:1))});show("#ask-her",!her&&!alone()&&!Q.wife.joined);show("#msg",her||V.done);show("#ask2",!her&&!V.done);show("#after2",her||V.done);
 const talk=!her&&V.done&&last.result==="red",fix=!her&&V.done&&last.result==="green";show("#late",talk);show("#again",her||fix);$("#again").textContent=t(her?"w_note":"f_drank");$("#again").classList.toggle("y",her);$("#again").classList.toggle("r",!her);$("#after2").style.gridTemplateColumns="1fr";
 if(her)return V.done?say(last.result==="yellow"?t("w_yellow",{n}):t(last.result==="green"?"day_was_green":"day_was_red",{n}),last.result==="red"&&V.dry?t("others_count",{n:V.dry}):""):say(t("day_open"));
 if(!V.done)return;
 if(last.result==="green"){const x=fill(V.jars,V.saved-last.earned),y=fill(V.jars,V.saved),i=y.findIndex((v,i)=>v===V.jars[i].price&&x[i]<v);say(last.earned?t("f_all_money",{amount:rs(last.earned)}):t("f_all"),i<0?"":t("f_jar_full",{goal:gname(V.jars[i].id)}))}
 else if(last.result==="yellow")say(t("f_yellow"),t("f_no_back"));else say(t("f_red"),t("f_red_b"))}
/** Moves everyone from the board on screen to the one the server just sent. */
async function moveTo(q){const a=V,more=view(q).saved-V.saved;take(q);$("#truth").classList.remove("on");if(here!=="home")return;if(a.start!==V.start){home();return}
 const n=V.days.length,s=$("#sq"+n);$$(".sq").forEach(x=>x.classList.remove("now"));if(s){s.classList.remove("red","yellow","green");s.classList.add(V.days[n-1].result)}
 for(const x of ["#ask2","#after2","#msg"])$(x).style.display="none";await walk(a,V);if(here!=="home")return;
 if(V.days[n-1]?.result==="green"){SND.yes();if(more>0)SND.coin()}else SND.calm();drawJars(more>0);drawBoard();homeUI()}
async function act(work){if(busy)return;busy=true;try{await moveTo(await work())}catch(e){if(e.status===401)signedOut();else toast(t("error"))}finally{busy=false}}
function home(){S.seen=true;$("#truth").classList.remove("on");$("#settings").classList.remove("on");drawBoard();drawJars();homeUI();
 if(role==="husband"&&(Q.deposit==="test_returned"||Q.deposit==="test_kept")&&!localStorage.getItem("kushi-week"))setTimeout(()=>here==="home"&&!busy&&go("week"),1800)}
/** Picks up the other phone's changes, and the new day after midnight. */
async function refresh(){if(!Q||busy||document.hidden||here!=="home")return;try{const q=await api(role+"/state");if(busy||here!=="home"||JSON.stringify(q)===JSON.stringify(Q))return;const moved=JSON.stringify(q.days)!==JSON.stringify(Q.days);if(moved)await act(async()=>q);else{take(q);home()}}catch(e){if(e.status===401)signedOut()}}
setInterval(refresh,30000);document.addEventListener("visibilitychange",refresh);
$("#dry").onclick=()=>act(()=>api("husband/day",{drank:false}));
const drank=()=>{$("#truth").classList.add("on");voice(clip(S.lang,"f_thanks"));$("#talkit").focus()};$("#drank").onclick=drank;
$("#nottalk").onclick=()=>{hush();act(()=>api("husband/day",{drank:true}))};
$("#talkit").onclick=$("#late").onclick=()=>{S.mode="reflect";go("talk")};
$("#again").onclick=()=>role==="wife"?go("note"):drank();$("#heart").onclick=()=>go("help");

// Settings
function settings(){const b=$("#sbody"),key=(cls,txt,f)=>{const e=el("button","k "+cls,txt);e.onclick=f;return e},items=[];
 const lg=el("div","lg");lg.style.cssText="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px";for(const [l,n] of LANG){const k=key("chip "+(l===S.lang?"t":"m"),n,async()=>{try{take(await api(role+"/lang",{lang:l}));paint();home();settings()}catch{toast(t("error"))}});k.lang=l;k.style.fontFamily=l==="en"?"Anek":"Anek-"+l;k.setAttribute("aria-pressed",l===S.lang);lg.append(k)}items.push(lg);
 if(Q.vapid&&!alone()&&"PushManager" in window)items.push(Q.alerts?key("m",t(Q.muted?"unmute":"mute"),()=>change(()=>api(role+"/mute",{on:!Q.muted}))):key("y",t("alerts_on"),()=>change(alerts)));
 if(role==="husband"&&!Q.wife.joined)items.push(key("m",t(Q.phone?"f_share_link":"f_invite"),()=>go("invite")));
 if(role==="wife"){const a=el("a","link",t("not_safe",{n:181}));a.href="tel:181";items.push(a)}
 let sure=false;const out=key("r",t(role==="wife"?"leave":"s_delete"),async()=>{if(!sure){sure=true;out.textContent=t(role==="wife"?"s_leave_sure":"s_delete_sure");return}try{await api(role+"/leave",{});localStorage.removeItem("kushi-week");location.href="/"}catch{toast(t("error"))}});items.push(out);
 b.replaceChildren(...items);$("#settings").classList.add("on")}
async function change(work){try{const q=await work();if(q){take(q);settings()}}catch{toast(t("error"))}}
async function alerts(){if(await Notification.requestPermission()!=="granted"){toast(t("s_alerts_blocked"));return}const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Q.vapid}),{endpoint,keys}=sub.toJSON();return api(role+"/push",{endpoint,keys})}
$("#gear").onclick=settings;$("#sclose").onclick=()=>$("#settings").classList.remove("on");

// Meena, live. The phone keeps the conversation and sends it each turn; nothing he says is stored
let history=[],over="",turnNo=0;
// A live call on the help screen: "" when there is none, then ask, calling, live
let phone="",hang=null;
const bubble=(who,text)=>{const b=el("div","bub"+(who==="him"?" me":""),text);$("#chat").append(b);$("#chat").scrollTop=1e6;return b};
function talkUI(k){$("#hold").innerHTML=(k==="hold_answer"||k==="listening"?MIC:"")+"<span></span>";$("#hold span").textContent=t(k);$("#hold").disabled=k==="thinking";$("#sendit").disabled=k==="thinking";$("#typed").style.display=over||phone?"none":"";$("#nocall").style.display=phone==="ask"?"":"none"}
async function turn(said){const me=++turnNo;talkUI("thinking");const mode=S.mode;
 try{const r=await api("husband/talk",{mode,history,...said});if(me!==turnNo||here!=="talk")return;
  if(r.heard)bubble("him",r.heard);bubble("meena",r.reply);
  if(!r.unheard){if(r.heard)history.push({role:"user",text:r.heard});history.push({role:"meena",text:r.reply})}
  if(r.state!=="continue")over=r.state;talkUI(over?"continue":"hold_answer");voice(r.audio&&`data:${r.audioType};base64,${r.audio}`);$("#chat").scrollTop=1e6}
 catch(e){if(me!==turnNo||here!=="talk")return;if(e.status===401)return signedOut();toast(t("error"));if(!history.length){over="retry";talkUI("continue")}else talkUI("hold_answer")}}
function talk(){history=[];over="";$("#chat").replaceChildren();$("#mname").textContent=MEENA[S.lang];$("#priv").textContent=alone()?t("h_private_solo"):t("h_private",{name:herName()});$("#words").value="";$("#words").placeholder=t("f_type");$("#words").setAttribute("aria-label",t("f_type"));$("#sendit").setAttribute("aria-label",t("f_talk"));phone="";if(S.mode==="help"&&Q.call){phone="ask";$("#priv").textContent=t("call_note");talkUI("call_start")}else turn({})}
const ownMeena=()=>{phone="";$("#priv").textContent=alone()?t("h_private_solo"):t("h_private",{name:herName()});turn({})};$("#nocall").onclick=ownMeena;
async function dial(){const me=++turnNo,mine=()=>me===turnNo&&here==="talk";hush();phone="calling";talkUI("call_wait");$("#hold").disabled=true;
 try{const {startCall}=await import("./call"),h=await startCall({lang:S.lang,name:Q.husband.name,wife:alone()?"":herName()},{line(who,text){if(mine())bubble(who,text)},speaking(on){$("#talk").classList.toggle("speaking",on)},
   end(stop){$("#talk").classList.remove("speaking");hang=null;if(!mine())return;phone="";over=stop?"help":"done";talkUI("continue");if(stop?.reply){bubble("meena",stop.reply);voice(stop.audio&&`data:${stop.audioType};base64,${stop.audio}`)}}});
  if(!mine())return h();hang=h;phone="live";talkUI("call_end");bubble("meena",Q.call)}
 catch(e){if(!mine())return;console.error("call failed:",e.message);if(e.name==="NotAllowedError")toast(t("mic_blocked"));ownMeena()}}
$("#typed").onsubmit=e=>{e.preventDefault();const text=$("#words").value.trim();if(!text||over||$("#sendit").disabled)return;hush();$("#words").value="";turn({text})};
holdToTalk($("#hold"),{start(){if(over)return;hush();talkUI("listening")},empty(){if(!over)talkUI("hold_answer")},blocked(){if(!over){talkUI("hold_answer");toast(t("mic_blocked"))}},async done(blob){if(!over)turn({audio:await base64(blob),audioType:blob.type})}},()=>!over&&!phone);
$("#hold").addEventListener("click",()=>{if(over)afterTalk();else if(phone==="ask")dial();else hang?.()});
async function afterTalk(){hush();const how=over;if(how==="retry")return go("home");
 // A finished talk turned today yellow on the server; the family walks when he is back on the board
 const next=how==="help"?"serious":S.mode==="help"?"help":"home";if(S.mode==="reflect"&&next==="home"){const q=await api("husband/state").catch(()=>null);go("home");if(q)setTimeout(()=>act(async()=>q),350);return}go(next)}

// Help
function help(){$("#ht").textContent=t("h_title",{name:Q.husband.name});const o=[["h_five","h_five_b",()=>go("feed"),1],...(alone()?[]:[["h_hear","h_hear_b",()=>go("notes")]]),["f_talk","h_talk_b",()=>{S.mode="help";go("talk")}],...(Q.phone?[["call_name","h_call_b",()=>{location.href="tel:+91"+Q.phone}]]:[]),["h_serious","h_serious_b",()=>go("serious")]];$("#opts").replaceChildren(...o.map(([a,b,f,y])=>{const e=el("button","op"+(y?" y":"")),d=el("div");d.append(el("b","",t(a,{name:herName()})),el("small","",t(b)));e.append(d);e.insertAdjacentHTML("beforeend",CHEV);e.onclick=f;return e}))}
const PLAY='<svg width="24" height="24" viewBox="0 0 22 22" aria-hidden="true"><path d="M6 3.500v15l12-7.500z" fill="#2B1B2E"/></svg>';
function notes(){$("#nlist").replaceChildren(...Q.notes.map(n=>{const e=el("button","op"),d=el("div");d.append(el("b","",n.sender==="wife"?herName():t("my_children")));e.append(d);e.insertAdjacentHTML("beforeend",PLAY);e.onclick=()=>voice("/api/husband/note/"+n.sender+"?"+n.at);return e}),...(Q.notes.length?[]:[el("p","",t("h_no_notes"))]))}
function putUI(){const amount="₹100";$("#pt").textContent=t("f_put",{amount});$("#pg").textContent=t("f_put_goal",{n:NEED});pair($("#pw"),TICK,t("f_win",{n:NEED}),t("f_win_b",{amount}));pair($("#pl"),CROSS,t("f_lose",{n:NEED}),t("f_lose_b",{amount}));$("#pa").textContent=t("f_after",{amount:"₹99"});$("#pay").textContent=t("pay",{amount})}

// Her voice note, then a child's
const sender=()=>Q.notes.some(n=>n.sender==="wife")&&Q.children.length&&!S.redo?"child":"wife";
function noteUI(k){$("#rec").innerHTML=MIC+"<span></span>";$("#rec span").textContent=t(k||(sender()==="child"?"f_note_child":"f_note_hold"));$("#rec").disabled=k==="thinking";$("#recok").textContent=t(Q.notes.length?"continue":"f_later")}
holdToTalk($("#rec"),{start(){hush();noteUI("listening")},empty(){noteUI()},blocked(){noteUI();toast(t("mic_blocked"))},async done(blob){noteUI("thinking");try{await api("wife/note/"+sender(),undefined,{method:"PUT",headers:{"content-type":blob.type},body:blob});S.redo=false;take(await api("wife/state"));toast(t("f_note_done"))}catch{toast(t("error"))}noteUI()}});
$("#recok").onclick=()=>go(S.seen?"home":"map");

// The invite. When the server could not text her, he shares the link himself
async function send(){const b=$("#send"),name=$("#wname").value.trim(),phone=$("#wtel").value;b.disabled=true;try{const {path,texted}=await api("husband/invite",{name,phone});take(await api("husband/state"));const text=t("invite_text",{link:location.origin+path});
  if(texted);else if(navigator.share)await navigator.share({text}).catch(()=>{});else open("https://wa.me/91"+Q.phone+"?text="+encodeURIComponent(text),"_blank","noopener");toast(t("f_sent",{name}));go(next())}catch(e){if(e.status===409){take(await api("husband/state"));go(next())}else toast(t("error"))}finally{check()}}
function check(){$("#send").disabled=!$("#wname").value.trim()||!/^[6-9]\d{9}$/.test($("#wtel").value.replace(/\D/g,"").replace(/^(91|0)(?=\d{10}$)/,""))}
$("#wname").oninput=$("#wtel").oninput=check;$("#send").onclick=send;$("#nosend").onclick=()=>go(next(true));
/** The first step still open. */
const next=skip=>role==="wife"?(Q.hers.length?"home":"goals"):!Q.his.length?(skip||Q.phone||Q.wife.joined?"goals":"invite"):!Q.started?"map":"home";
$("#gok").onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{take(await api(role+"/picks",{goals:mine}));go(role==="wife"?"note":next(true))}catch{toast(t("error"));b.disabled=false}};
const begin=async()=>{try{take(await api("husband/begin",{}));go("home")}catch{toast(t("error"))}};
$("#mapok").onclick=()=>role==="wife"?go("home"):Q.started?go("home"):Q.risk||Q.deposit!=="none"?begin():go("put");
$("#pay").onclick=async()=>{try{await api("husband/deposit",{});toast(t("put_test"));begin()}catch{toast(t("error"))}};$("#nopay").onclick=begin;
const weekDone=()=>{localStorage.setItem("kushi-week","1");go("home")};
$("#planno").onclick=weekDone;$("#planyes").onclick=async()=>{try{take(await api("husband/plan",{on:true}));toast(t("put_test"));weekDone()}catch{toast(t("error"))}};

// Her link
$("#ishim").onclick=()=>{location.href="/"};
$("#myname").oninput=()=>{$("#joinok").disabled=!$("#myname").value.trim()};
$("#joinok").onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{await api("join",{code,name:$("#myname").value.trim(),lang:S.lang});location.href="/app/wife"}catch(x){toast(t(x.status===410?"join_expired":"error"));b.disabled=false}};
function signedOut(){Q=null;hush();$$(".scr").forEach(s=>s.classList.toggle("on",s.id==="week"));const p=$("#week .pad"),b=el("button","k y",t("start"));b.onclick=()=>{location.href="/"};p.replaceChildren(el("h1","",t(code?"join_expired":"signed_out")),b)}

const ENTER={invite(){$("#wname").value=Q.wife.name;$("#wtel").value=Q.phone??"";lined($("#see1"),TICK,t("f_sees"));lined($("#see2"),CROSS,t("f_never"));$("#nosend").textContent=t(Q.started?"not_now":"f_solo");check()},goals,
 who(){},join(){$("#jt").textContent=t("f_join",{name:Q.husband.name});$("#joinok").disabled=!$("#myname").value.trim()},note(){S.redo=Q.notes.length>=(Q.children.length?2:1);noteUI()},map(){S.seen=true;makeMap();$("#mapok").textContent=t(role==="wife"||Q.started?"continue":"f_start")},put:putUI,home,talk,help,notes,fived(){},serious(){},
 feed(){const pics=n=>Object.fromEntries(n.map(k=>[k,art("p-"+k)]));stopFeed=KushiFeed.mount($("#feedbox"),{lang:S.lang,seconds:300,assets:{text:feedText,clicks:false,bg:Object.fromEntries("house terrace tamil hindi kannada malayalam".split(" ").map(k=>[k,art("bg-"+k)])),art:{...pics(["woman","girl","boy","girl-small","boy-small"]),tamil:art("p-"+(Q.husband.look.fit??"tamil")),jar:art("jar")},story:Object.fromEntries("meal movie doll bat books bag train scooter case garland tree5 tree6".split(" ").map(k=>[k,art("st-"+k)]))},onDone:()=>go("fived"),onExit:()=>go("help")})},
 week(){const w=Q.days.slice(0,FIRST_WEEK.days),n=w.filter(d=>d.result==="green").length;$("#wkt").textContent=t(n>=NEED?"p_won":"p_lost",{n,amount:"₹100"});$("#wka").textContent=t("p_ask",{amount:"₹99"})}};
const HIS=["invite","put","talk","help","notes","fived","serious","feed","week"];
const line=()=>here==="goals"?(role==="wife"?"f_goals_her":"f_goals"):{invite:"f_invite",join:"f_join",note:"f_note",map:"f_map",put:"f_put",help:"h_title",fived:"h_done"}[here];
const speak=()=>line()&&voice(clip(S.lang,line())),go=id=>{if(location.hash==="#"+id)show();else location.hash=id};
const back=()=>({goals:role==="wife"?"map":"invite",join:"who",note:S.seen?"home":"goals",map:role==="wife"?"note":"goals",put:"map",notes:"help",serious:"help",invite:Q.started?"home":"goals"})[here]??"home";
function show(){let id=location.hash.slice(1);const ok=code?["who","join"]:["goals","map","home",...(role==="wife"?["note"]:HIS)];if(!ok.includes(id))id=code?"who":next();
 if(role==="husband"&&!Q.started&&["home","talk","help","week"].includes(id))id=next();if(id==="put"&&(Q.risk||Q.started||Q.deposit!=="none"))id=next();if(id==="invite"&&Q.wife.joined)id=next();
 hush();turnNo++;hang?.();stopFeed?.();stopFeed=null;here=id;$$(".scr").forEach(s=>s.classList.toggle("on",s.id===id));paint();ENTER[id]();$(".scr.on .pad")?.scrollTo(0,0);speak()}

$$("[data-bg]").forEach(b=>b.style.backgroundImage=`url(${art("bg-"+b.dataset.bg)})`);$("#board").style.backgroundImage=`url(${art("bg-board")})`;
$$(".say").forEach(b=>{b.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B1B2E" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="#2B1B2E"/><path d="M15.500 9.200a4 4 0 0 1 0 5.600"/><path d="M18.300 6.500a8 8 0 0 1 0 11"/></svg>';b.onclick=()=>talking?hush():speak()});
$$(".back").forEach(b=>{b.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="#2B1B2E" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';b.onclick=()=>go(back())});
$$("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
const fit=()=>document.documentElement.style.setProperty("--z",innerWidth>520?Math.min(1,(innerHeight-40)/892):1);addEventListener("resize",fit);fit();paint();
await Promise.all(load());
try{
 if(code){const i=await api("join?code="+encodeURIComponent(code));Q={role:"wife",lang:S.lang,husband:i,wife:{name:i.wife??""},children:[],notes:[],days:[],his:[],hers:[]};$("#myname").value=i.wife??""}
 else take(await api(role+"/state"));
}catch(e){if(e.status===401||e.status===410)return signedOut();toast(t("error"));setTimeout(()=>location.reload(),5000);return}
cast();new ResizeObserver(()=>{if(here==="home"&&!busy)drawBoard()}).observe($("#board"));
addEventListener("hashchange",show);show();
}
