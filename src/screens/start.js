// Onboarding: language, his look, the children, Meena's questions, what his evenings cost, and what the money could become.
import { TEXT, api, art, base64, clip, holdToTalk, phoneLang } from "./kit";

const ART=["tamil","sit-tamil","woman","hindi","telugu","kannada","malayalam","sit-hindi","sit-telugu","sit-kannada","sit-malayalam","girl","baby","girl-small","boy-small","boy","girl-teen","boy-teen","girl-grown","boy-grown"];
// Monday to Sunday
const WD={en:"M T W T F S S",ta:"தி செ பு வி வெ ச ஞா",hi:"सो मं बु गु शु श र",te:"సో మం బు గు శు శ ఆ",kn:"ಸೋ ಮಂ ಬು ಗು ಶು ಶ ಭಾ",ml:"തി ചൊ ബു വ്യാ വെ ശ ഞാ"};

export function mount(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const LANG=[["ta","தமிழ்","tamil"],["hi","हिन्दी","hindi"],["te","తెలుగు","telugu"],["kn","ಕನ್ನಡ","kannada"],["ml","മലയാളം","malayalam"],["en","English","tamil"]];
const FITS=["tamil","hindi","telugu","kannada","malayalam"];
const TONES=[["#E8AE7C",[1.14,1.36,1.5]],["#C97B4A",null],["#9C5A35",[.78,.74,.74]],["#6E3D26",[.56,.51,.53]]];
const S={lang:phoneLang(),fit:"tamil",tone:1,moustache:true,glasses:false,role:"husband",picked:false,age:35,kids:[]};const FRESH=()=>({name:"",city:"",drink:"",n:3,spend:400,days:[],when:[],why:[],tried:[],shake:""});Object.assign(S,FRESH());const KEEP="kushi-start";try{Object.assign(S,JSON.parse(sessionStorage.getItem(KEEP)))}catch{}
const MIC='<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2" width="7" height="12" rx="3.5" fill="#2B1B2E"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.500 21.500h7" fill="none" stroke="#2B1B2E" stroke-width="2.200" stroke-linecap="round"/></svg>';
const t=k=>TEXT[S.lang][k];
const img={},load=ART.map(n=>new Promise(r=>{const i=new Image;i.onload=()=>{img[n]=i;r()};i.src=art("p-"+n)}));
// Where the eyes and moustache sit in each sprite: [left eye x, right eye x, eye row, moustache from x, to x, from row, to row]
const FACE={stand:[16,24,14,14,29,19,22],"sit-tamil":[32,40,14,31,42,20,23],"sit-hindi":[28,36,14,28,39,19,22],"sit-telugu":[28,36,14,28,39,19,22],"sit-kannada":[27,35,14,27,37,19,22],"sit-malayalam":[29,37,14,29,40,19,22]};
function draw(cv,pose,o,size){
 const name=pose==="kid"?o.art:(pose==="sit"?"sit-":"")+o.fit,i=img[name];cv.width=i.width;cv.height=i.height;cv.style.width=i.width*size+"px";
 const c=cv.getContext("2d",{willReadFrequently:true});c.drawImage(i,0,0);
 const d=c.getImageData(0,0,i.width,i.height),p=d.data,f=FACE[pose==="sit"?name:"stand"],P=3,at=(x,y)=>(y*i.width+x)*4;
 if(pose!=="kid"&&!o.moustache)for(let y=f[5];y<=f[6];y++)for(let x=f[3];x<=f[4];x++){const k=at(x+P,y+P);if(p[k]<62&&p[k+3]){const lip=y===f[6]-1&&x>f[3]+3&&x<f[4]-3;const q=lip?[139,58,51]:[203,126,80];p[k]=q[0];p[k+1]=q[1];p[k+2]=q[2]}}
 const m=TONES[o.tone][1];
 if(m)for(let k=0;k<p.length;k+=4){const r=p[k],g=p[k+1],b=p[k+2];if(p[k+3]===255&&r>135&&r-g>55&&r-g<98&&g-b>8&&r-b>80&&r-b<140){p[k]=Math.min(255,r*m[0]);p[k+1]=Math.min(255,g*m[1]);p[k+2]=Math.min(255,b*m[2])}}
 // Hair turns grey with his age: the sides from 45, all of it from 60
 if(pose!=="kid"&&o.age>44){const all=o.age>59,mid=(f[0]+f[1])/2+2;for(let y=0;y<=16;y++)for(let x=0;x<i.width;x++){const k=at(x,y+P);if(!p[k+3]||p[k]>95||p[k]-p[k+2]>12)continue;const side=Math.abs(x-P-mid)>(pose==="sit"?7:8);if(y>9&&!side)continue;const l=p[k]*.3+p[k+1]*.6+p[k+2]*.1;if(!all&&!(side&&y>4))continue;if(l>31){const g=(all?150:128)+(l-31)*1.5;p[k]=g;p[k+1]=g;p[k+2]=g+4}else if(all){p[k]=88;p[k+1]=84;p[k+2]=92}}
  if(all&&o.moustache)for(let y=f[5];y<=f[6];y++)for(let x=f[3];x<=f[4];x++){const k=at(x+P,y+P);if(p[k]<62&&p[k+3]){p[k]=142;p[k+1]=138;p[k+2]=144}}}
 c.putImageData(d,0,0);
 if(pose!=="kid"&&o.glasses){c.fillStyle="#1b1220";const y=f[2]+P-1;const box=(x,w)=>{x+=P;c.fillRect(x-1,y,w+2,1);c.fillRect(x-1,y+4,w+2,1);c.fillRect(x-1,y,1,5);c.fillRect(x+w,y,1,5);c.fillStyle="rgba(214,240,255,.38)";c.fillRect(x,y+1,w,3);c.fillStyle="#1b1220"};const w2=pose==="sit"?3:4;box(f[0],4);box(f[1],w2);c.fillRect(f[0]+P+5,y+1,f[1]-f[0]-6,1)}
}
function men(hop){$$("[data-man]").forEach(c=>{draw(c,c.dataset.man==="sit"?"sit":"stand",S,2);if(c.dataset.man==="plain")c.style.width="";if(hop&&c.dataset.man==="stand"){c.classList.remove("hop");void c.offsetWidth;c.classList.add("hop")}})}
function press(b,on){b.classList.toggle("t",on);b.classList.toggle("m",!on);b.setAttribute("aria-pressed",on)}
function paint(hop){
 document.documentElement.lang=S.lang;document.body.style.setProperty("--ff",S.lang==="en"?"Anek":"Anek-"+S.lang+",Anek");
 $$("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));$$(".back").forEach(b=>b.setAttribute("aria-label",t("back")));
 $$("#langs .k").forEach(b=>press(b,b.dataset.l===S.lang));$$("#streets .bg").forEach(b=>b.classList.toggle("on",b.dataset.bg===LANG.find(l=>l[0]===S.lang)[2]));
 $$("[data-role]").forEach(b=>{const on=b.dataset.role===S.role;b.classList.toggle("y",on);b.classList.toggle("m",!on);b.setAttribute("aria-pressed",on)});
 $$("#fits .sw").forEach((b,i)=>{b.setAttribute("aria-pressed",FITS[i]===S.fit);draw($("canvas",b),"stand",{...S,fit:FITS[i]},1.2)});$$("#tones .sw").forEach((b,i)=>b.setAttribute("aria-pressed",i===S.tone));
 $$("[data-opt]").forEach(b=>press(b,S[b.dataset.opt]));$("#hello").innerHTML=MIC+"<span>"+t("meet_hello")+"</span>";sayUI();kidsUI(true);men(hop)}
function tactile(b){const f=on=>b.classList.toggle("dn",on);b.addEventListener("pointerdown",()=>f(true));for(const e of ["pointerup","pointerleave","pointercancel","blur","keyup"])b.addEventListener(e,()=>f(false));b.addEventListener("keydown",e=>{if(e.key===" "||e.key==="Enter")f(true)});b.addEventListener("contextmenu",e=>e.preventDefault())}
// Children: the drawing follows the age
const artFor=k=>k.age<2?"baby":k.age<6?k.sex+"-small":k.age<13?k.sex:k.age<18?k.sex+"-teen":k.sex+"-grown";
const ageText=n=>n<1?t("under_one"):n<2?t("one_year"):t("n_years").replace("{n}",n);
const PLUS='<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.500v13M3.500 10h13" stroke="#2B1B2E" stroke-width="2.600" stroke-linecap="round"/></svg>';
function kidRow(k){const e=document.createElement("div");e.className="kid";e.innerHTML='<div class="face"><canvas></canvas></div><div><b></b><small></small><br><button class="rm"></button></div><button class="k m edit"></button>';
 $("b",e).textContent=t(k.sex==="boy"?"son":"daughter");$("small",e).textContent=ageText(k.age);$(".rm",e).textContent=t("remove");$(".edit",e).textContent=t("change_age");draw($("canvas",e),"kid",{...S,art:artFor(k)},2);
 $(".rm",e).onclick=()=>{S.kids.splice(S.kids.indexOf(k),1);e.remove();kidsUI()};$(".edit",e).onclick=()=>{A={k,sex:k.sex,age:k.age};go("kidage")};tactile($(".edit",e));return e}
// Age picker: for him, or for a child who grows as the number moves
let A={age:S.age};
function agePick(mode){if(mode==="age")A={age:S.age};else if(!A.sex)return go("kids");const kid=!!A.sex,[lo,hi]=kid?[0,30]:[18,80];$("#agetitle").textContent=t(kid?(A.sex==="boy"?"son_age":"daughter_age"):"age_title");$("#ageok").textContent=t(!kid?"continue":A.k?"save_age":A.sex==="boy"?"add_son":"add_daughter");
 const R=$("#range");R.min=lo;R.max=hi;R.setAttribute("aria-label",$("#agetitle").textContent);$("#less").setAttribute("aria-label",t("younger"));$("#more").setAttribute("aria-label",t("older"));A.look="";ageSet(A.age)}
function ageSet(n,tick){const kid=!!A.sex,R=$("#range"),lo=+R.min,hi=+R.max;n=Math.max(lo,Math.min(hi,n));if(tick&&n!==A.age)snd("tick");A.age=n;R.value=n;R.style.setProperty("--v",(n-lo)/(hi-lo)*100+"%");$("#agenum").textContent=ageText(n);R.setAttribute("aria-valuetext",ageText(n));$("#less").disabled=n<=lo;$("#more").disabled=n>=hi;
 const look=kid?artFor(A):n>59?"old":n>44?"mid":"young";if(look!==A.look){const c=$("#grow"),had=A.look;A.look=look;draw(c,kid?"kid":"stand",kid?{...S,art:look}:{...S,age:n},2);if(had){c.classList.remove("hop");void c.offsetWidth;c.classList.add("hop");if(kid)snd("pop")}}}
$("#range").oninput=e=>ageSet(+e.target.value,true);$("#less").onclick=()=>ageSet(A.age-1);$("#more").onclick=()=>ageSet(A.age+1);
$("#ageok").onclick=()=>{if(!A.sex){S.age=A.age;men();return go("kids")}if(A.k)A.k.age=A.age;else{S.kids.push({sex:A.sex,age:A.age});snd("yes")}kidsUI(true);go("kids");requestAnimationFrame(()=>$("#klist").lastElementChild?.scrollIntoView({block:"nearest"}))};
function kidsUI(all){if(all)$("#klist").replaceChildren(...S.kids.map(kidRow));$$("[data-add]").forEach(b=>{b.innerHTML=PLUS+"<span>"+t(b.dataset.add==="boy"?"son":"daughter")+"</span>";b.disabled=S.kids.length>3});$("#kgo").disabled=!S.kids.length;$("#nokids").style.visibility=S.kids.length?"hidden":""}
function family(box=$("#people"),z=2,low=1){const back=[{who:"man"}],front=[],tall=k=>k.age>12,many=S.kids.length>2;for(const k of S.kids)(many&&!tall(k)?front:back).push({k});back.push({who:"woman"});let n=0;
 const row=(a,lift)=>a.map((p,i)=>{const c=document.createElement("canvas");c.className="person";const gap=a.length<4?27:88/a.length;c.style.cssText=`left:${50+(i-(a.length-1)/2)*gap}%;bottom:${lift*low}px;--i:${n++}`;
  if(p.who==="woman"){c.width=img.woman.width;c.height=img.woman.height;c.style.width=img.woman.width*z+"px";c.getContext("2d").drawImage(img.woman,0,0)}else draw(c,p.k?"kid":"stand",p.k?{...S,art:artFor(p.k)}:S,z);return c});
 box.replaceChildren(...row(back,front.length?66:30),...row(front,22))}
// Meena's voice: one recorded line for each screen
const wave=$("#wave"),H=[.17,.5,.33,.83,.5,1,.67,.33,.83,.33,.17];wave.innerHTML=H.map(h=>`<i style="--h:${h}"></i>`).join("");
const SPK='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B1B2E" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="#2B1B2E"/><path d="M15.500 9.200a4 4 0 0 1 0 5.600"/><path d="M18.300 6.500a8 8 0 0 1 0 11"/></svg>';
$$(".say").forEach(b=>{b.innerHTML=SPK;b.onclick=()=>{if(here==="story"){G.mute=!G.mute;if(G.mute){stop();G.quiet=true}else if(G.playing)leg(G.to);return sayUI()}talking?stop():speak()}});
const LINE={language:"welcome",who:"who",wife:"wife_first",look:"look",age:"age",kids:"kids",family:"family",meena:"meet",cost:"cost"};const ASK=["name","drinks","spend","when","why","tried","shake"];for(const q of ASK)LINE[q]=q;
const au=new Audio;let ctx,an,raf,talking=false,run=0,here="intro";
function audio(){if(!ctx)try{ctx=new AudioContext;an=ctx.createAnalyser();an.fftSize=128;an.smoothingTimeConstant=.6;ctx.createMediaElementSource(au).connect(an);an.connect(ctx.destination)}catch{}return ctx?.state==="running"?Promise.resolve():ctx?.resume()}
function sayUI(){$$(".say").forEach(b=>{const on=here==="story"?!G.mute:talking;b.classList.toggle("on",on);b.setAttribute("aria-label",t(on?"stop_voice":"hear"))});if(!talking){cancelAnimationFrame(raf);[...wave.children].forEach((b,i)=>b.style.setProperty("--h",H[i]))}}
function move(){const buf=an&&new Uint8Array(an.frequencyBinCount);if(an)an.getByteFrequencyData(buf);[...wave.children].forEach((b,i)=>{const m=Math.abs(i-5);const v=an?buf[2+m*3]/255:.35+.35*Math.sin(performance.now()/110+i*1.3);b.style.setProperty("--h",Math.max(.14,Math.min(1,v*(1.1-m*.07))))});raf=requestAnimationFrame(move)}
function stop(){run++;au.pause();talking=false;sayUI()}
async function speak(){stop();const line=here==="doctor"?(S.worry?"":"doctor"):here==="kidage"?(A.sex==="boy"?"son_age":"daughter_age"):LINE[here];if(line)voice(line)}
async function voice(line,done){stop();if(!navigator.userActivation?.hasBeenActive&&navigator.userActivation)return false;const me=run;audio();au.src=clip(S.lang,line);au.onended=()=>{if(me===run){stop();done?.()}};try{await au.play();if(me!==run)return true;talking=true;sayUI();cancelAnimationFrame(raf);move();return true}catch{return me!==run}}
// Button sounds, made in the browser: a soft knock going down, a lighter one coming up
function tone(f0,f1,len,vol,at=0,type="sine"){const n=ctx.currentTime+at,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+len);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.004);g.gain.exponentialRampToValueAtTime(.0001,n+len);o.connect(g).connect(ctx.destination);o.start(n);o.stop(n+len+.02)}
const SND={down:()=>{tone(420,190,.07,.34);tone(1500,700,.018,.07,0,"triangle")},up:()=>tone(560,820,.06,.16),tick:()=>tone(1150,900,.022,.07,0,"triangle"),pop:()=>tone(380,900,.1,.2),glass:()=>{tone(2350,2250,.16,.045);tone(3720,3600,.1,.025)},wish:()=>{tone(784,784,.16,.1);tone(1175,1175,.18,.1,.08);tone(1568,1568,.3,.09,.16)},yes:()=>{tone(660,660,.12,.18,.06);tone(990,990,.2,.18,.16)}};
function snd(k){if(ctx?.state!=="running")return false;SND[k]();return true}
let heard=false;const btn=e=>e.target.closest?.("button:not(:disabled)");
document.addEventListener("pointerdown",e=>{if(!btn(e))return;audio();heard=snd("down");try{navigator.vibrate?.(8)}catch{}},true);
document.addEventListener("click",async e=>{if(!btn(e))return;const h=heard;heard=false;if(h)return snd("up");await audio();snd("down")},true);
// Savings story. Everything on screen follows one number, p: 0 today, 1 one week ... 6 ten years, 7 the home
let SUM=[0,1200,5200,15600,31200,62400,624000];const TALL=[60,126,210,250,292,344,387],sty=$("#story"),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,x)=>a+(b-a)*x;
const rs=n=>"₹"+n.toLocaleString("en-IN"),week=()=>S.spend*(S.days.length||3),ten=n=>Math.round(n/10)*10,young=()=>S.kids.some(k=>k.age<18);
// A stop names what his savings buy only when they reach the price; otherwise it says the money is growing
const reach=i=>{const n=Math.min(4,2+S.kids.length);return SUM[i]>=[0,300*n,4800,15100,5500*n,50000,600000][i]};
const G={p:0,to:0,from:0,at:0,playing:false,done:false,quiet:false,mute:false,gone:0,ti:-1,list:[],raf:0};const rk={};
const loadStory=["rack0","rack6"].map(n=>new Promise(r=>{const i=new Image;i.onload=()=>{rk[n]=i;r()};i.src=art("st-"+n)}));
$("#land").style.backgroundImage=`url(${art("st-plot")})`;$("#villa").src=art("st-villa");$("#tree").innerHTML=[1,2,3,4,5,6].map(n=>`<img alt="" src="${art("st-tree"+n)}">`).join("");
const TW=[13,19,22,37,51,69],TH=[10,21,35,50,65,86];$$("#tree img").forEach((e,i)=>{e.style.width=TW[i]*4+"px";e.style.left=-TW[i]*2+"px"});
const STAR='<path d="M3 0h1v2h1v1h2v1h-2v1h-1v2h-1v-2h-1v-1h-2v-1h2v-1h1z" fill="#FFE27A"/>';
// [name, picture, price, "or more", stop, x, y, picture width, tilt, who it is for]
function dreams(){const n=Math.min(4,2+S.kids.length),kid=f=>S.kids.some(f),young=kid(k=>k.age<18);
 const all=[["meal","meal",300*n,"",1,92,226,95,-6],["movie","movie",280*n,"",1,322,246,83,5],["doll","doll",190,"",1,78,380,70,-4,kid(k=>k.sex==="girl"&&k.age<13)],["bat","bat",480,"",1,330,412,74,4,kid(k=>k.sex==="boy"&&k.age>3&&k.age<18)],
 ["books","books",2000,"",2,86,226,86,-5,young],["paint1","paint",4800,"+",2,326,256,70,6],["sip","sip",500,"+",2,80,436,54,0],
 ["fees","bag",15100,"",3,104,218,84,-4,young],["paint2","paint",9600,"+",3,332,286,66,6],["train","train",5500*n,"",4,98,218,122,-4],["case","case",21000,"+",4,322,286,90,5],["paint3","paint",18000,"+",4,76,396,62,-5],
 ["scooter","scooter",40600,"",5,88,222,110,-4],["college","college",50000,"",5,326,234,87,5,S.kids.length>0],["gold","bangles",48000,"",5,76,384,94,-4],["wedding","garland",62400,"",5,336,392,55,4],["key","key",600000,"",6,206,296,140,0]].filter(d=>d[9]!==false);
 G.list=all.map((d,i)=>{const e=document.createElement("div");e.className="dream";e.style.cssText=`left:${d[5]/4.12}%;--a:${d[6]/5.84}%;--b:${41+(d[6]-212)*.157}%;--w:${d[7]}px;--r:${d[8]}deg;--d:${-i*.7}s`;
  e.innerHTML=`<i><img alt="" src="${art("st-"+d[1])}"><svg width="18" height="18" viewBox="0 0 7 7" style="right:-10px;top:-10px">${STAR}</svg><svg width="12" height="12" viewBox="0 0 7 7" style="left:-10px;bottom:8px;animation-delay:.7s">${STAR}</svg></i><div class="tag"><small></small>₹${d[2].toLocaleString("en-IN")}${d[3]}</div>`;$("small",e).textContent=t("st_"+d[0]).replace("{n}",n);return{e,cost:d[2],stop:d[4],lit:false}});
 $("#dreams").replaceChildren(...G.list.map(d=>d.e))}
function drawRack(gone){const c=$("#rack").getContext("2d");c.clearRect(0,0,190,78);c.drawImage(rk.rack6,0,0);for(let j=0;j<48;j++){const a=clamp(j+1-gone);if(!a)continue;const x=(j%16)*12,y=(j/16|0)*26;c.globalAlpha=a;c.drawImage(rk.rack0,x,y,10,24,x,y-Math.round((1-a)*4),10,24)}c.globalAlpha=1}
function setP(p,sound){G.p=p;const W=$("#stage").clientWidth,Hh=$("#stage").clientHeight,s=clamp(Math.min(W/412,Hh/584),.5,1),u=W/412,q=Math.min(p,6),i=Math.min(5,Math.floor(q)),x=q-i,sum=mix(SUM[i],SUM[i+1],x);sty.style.setProperty("--s",s);sty.classList.toggle("low",Hh<500);
 const at=Math.floor(q+.12);$("#st-h").textContent=t("st_h"+at);$("#st-a").textContent="₹"+(x?Math.round(sum/10)*10:sum).toLocaleString("en-IN");$("#st-a").style.fontSize=sum>=1e6?"calc(58px*var(--s))":"";$("#st-c").textContent=t(!reach(at)?"st_low":at===3&&!young()?"st_c3n":"st_c"+at);$$("#marks span").forEach((m,n)=>m.classList.toggle("on",n===at));
 const ti=Math.min(5,Math.round(q)),h=mix(TALL[i],TALL[i+1],x)*s,T=$("#tree");$$("#tree img").forEach((e,n)=>{e.classList.toggle("on",n===ti);if(n===ti)e.style.transform=`scale(${h/(TH[n]*4)})`});T.style.setProperty("--w",h/TH[ti]*TW[ti]+"px");if(ti!==G.ti){if(G.ti>=0&&ti>G.ti){T.classList.remove("pop");void T.offsetWidth;T.classList.add("pop");sound&&snd("pop")}G.ti=ti}
 const gone=q*8;drawRack(gone);if(sound&&Math.ceil(gone-.5)>Math.ceil(G.gone-.5))snd("glass");G.gone=gone;
 for(const d of G.list){const see=p<6.05&&p>=(d.stop===1?0:d.stop-.6)&&p<=d.stop+.36,lit=sum>=d.cost;d.e.classList.toggle("see",see);d.e.classList.toggle("lit",lit);if(lit&&!d.lit&&see&&sound)snd("wish");d.lit=lit}
 const z=clamp(p-6),v=$("#villa");v.style.opacity=clamp(z/.18);const e=clamp((z-.1)/.9),k=Math.pow(3,1-e),X=Math.min(mix(206,70,e),70*k)*u,Y=Hh-mix(18,100,e)*u;v.style.transform=`translate(${X-70*k*u}px,${Y-508*k*u}px) scale(${k})`;T.style.opacity=z>.18?0:1;$(".st-top").style.opacity=1-clamp(z/.09);
 sty.classList.toggle("home",z>.5);const end=p>=7;if(end&&!sty.classList.contains("end"))family($("#kin"),1.5*s,.35);sty.classList.toggle("end",end);
 const R=$("#pos");R.value=q*100;R.style.setProperty("--v",`calc(18px + (100% - 36px)*${q/6})`);R.setAttribute("aria-valuetext",t("st_h"+at))}
function playUI(){const b=$("#play");b.innerHTML=G.playing?'<svg width="22" height="22" viewBox="0 0 22 22"><rect x="4" y="3" width="5" height="16" rx="1.500" fill="#2B1B2E"/><rect x="13" y="3" width="5" height="16" rx="1.500" fill="#2B1B2E"/></svg>':'<svg width="22" height="22" viewBox="0 0 22 22"><path d="M6 3.500v15l12-7.500z" fill="#2B1B2E" stroke="#2B1B2E" stroke-width="2" stroke-linejoin="round"/></svg>';b.setAttribute("aria-label",t(G.playing?"st_pause":"st_play"))}
const calm=matchMedia("(prefers-reduced-motion:reduce)");
function leg(to){G.to=to;G.from=G.p;G.at=performance.now();G.done=false;G.quiet=G.mute;const line=to===7||reach(to)?"s"+to:G.low?"":"low";if(line==="low")G.low=true;if(!line)G.quiet=true;else if(!G.mute)voice(line,()=>{G.done=true}).then(ok=>{if(!ok)G.quiet=true})}
function tick(now){if(!G.playing)return;const len=calm.matches?1:G.to===7?3000:Math.max(1,2600*(G.to-G.from)),x=clamp((now-G.at)/len),was=G.p;if(was!==G.to||!x)setP(x<1?mix(G.from,G.to,x*x*(3-2*x)):G.to,true);
 if(x===1&&now-G.at>len+(G.quiet?1900:500)&&(G.done||G.quiet)){if(G.to===7){G.playing=false;playUI();return}leg(G.to+1)}G.raf=requestAnimationFrame(tick)}
function play(){if(G.p>=7)setP(0);if(G.p<1)G.low=false;G.playing=true;playUI();cancelAnimationFrame(G.raf);leg(Math.ceil(G.p-1e-6));G.raf=requestAnimationFrame(tick)}
function halt(){if(!G.playing)return;G.playing=false;cancelAnimationFrame(G.raf);playUI();stop()}
$("#play").onclick=()=>G.playing?halt():play();$("#replay").onclick=()=>{setP(0);play()};$("#pos").oninput=e=>{halt();setP(+e.target.value/100,true)};
document.addEventListener("visibilitychange",()=>document.hidden&&halt());
// Meena's questions. Answers live in S and feed the cost, the story, the badge and the goal
const shaky=()=>S.shake==="sometimes"||S.shake==="often",NAME={en:"Meena",ta:"மீனா",hi:"मीना",te:"మీనా",kn:"ಮೀನಾ",ml:"മീന"};
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e},fill=(k,o)=>Object.entries(o).reduce((x,[a,b])=>x.replace("{"+a+"}",b),t(k)).replace(/^1 dry days/,"1 dry day").replace(/^1 drinks$/,"1 drink");
const key=(txt,on,f)=>{const b=el("button","k chip",txt);press(b,on);b.onclick=f;tactile(b);return b};
function counter(box,get,set,lo,hi,by,show){box.replaceChildren();const v=el("span"),a=el("button","k m step","−"),b=el("button","k m step","+");v.setAttribute("aria-live","polite");a.setAttribute("aria-label",t("less"));b.setAttribute("aria-label",t("more"));const up=()=>{v.textContent=show(get());a.disabled=get()<=lo;b.disabled=get()>=hi};for(const [x,d] of [[a,-by],[b,by]]){x.onclick=()=>{set(Math.max(lo,Math.min(hi,get()+d)));up()};tactile(x)}up();box.append(a,v,b);return box}
function choices(keys,name,many,alone){const g=el("div","g2");if(!many&&keys.length<4)g.style.gridTemplateColumns="1fr";const up=()=>[...g.children].forEach((b,i)=>press(b,many?S[name].includes(keys[i]):S[name]===keys[i]));
 for(const k of keys)g.append(key(t(k),false,()=>{if(!many)S[name]=k;else if(S[name].includes(k))S[name]=S[name].filter(x=>x!==k);else S[name]=k===alone?[k]:[...S[name].filter(x=>x!==alone),k];up();ready()}));up();return g}
const whys=()=>[...(S.kids.length?["my_children"]:[]),"my_wife","my_health","money_home","better_sleep","my_work"];
const Q={name:b=>{for(const [k,l] of [["name","your_name"],["city","your_city"]]){const f=el("label","fld",t(l)),i=el("input");i.value=S[k];i.maxLength=24;i.autocomplete="off";i.oninput=()=>{S[k]=i.value.trim();ready()};f.append(i);b.append(f)}},
 drinks:b=>b.append(choices(["beer","brandy","whisky","rum","toddy","other"],"drink"),el("span","lab",t("usual_evening")),counter(el("div","cnt"),()=>S.n,v=>S.n=v,1,15,1,v=>fill("n_drinks",{n:v}))),
 spend:b=>{const sum=el("div","sum"),n=el("b"),up=()=>{n.textContent=fill("a_week",{amount:rs(S.spend*S.days.length)});ready()},w=el("div","wk");sum.append(el("span","",t("comes_to")),n);
  WD[S.lang].split(" ").forEach((d,i)=>{const k=key(d,S.days.includes(i),()=>{S.days=S.days.includes(i)?S.days.filter(x=>x!==i):[...S.days,i];press(k,S.days.includes(i));up()});k.setAttribute("aria-label",new Intl.DateTimeFormat(S.lang+"-IN",{weekday:"long",timeZone:"UTC"}).format(new Date(Date.UTC(2024,0,1+i))));w.append(k)});
  b.append(counter(el("div","cnt"),()=>S.spend,v=>{S.spend=v;up()},50,2000,50,rs),el("span","lab",t("which_days")),w,sum);up()},
 when:b=>b.append(choices(["after_work","with_friends","payday","after_fight","when_bored","weekends"],"when",true),el("p","",t("pick_many"))),
 why:b=>b.append(choices(whys(),"why",true),el("p","",t("pick_many"))),
 tried:b=>b.append(choices(["stopped_fully","only_weekends","avoided_friends","a_vow","temple_vow","never_tried"],"tried",true,"never_tried"),el("p","",t("nothing_against"))),
 shake:b=>b.append(choices(["never","sometimes","often"],"shake"),el("p","",t("shake_note")))};
const DONE={name:()=>S.name,drinks:()=>S.drink,spend:()=>S.days.length,when:()=>S.when.length,why:()=>S.why.length,tried:()=>S.tried.length,shake:()=>S.shake};
const keep=()=>sessionStorage.setItem(KEEP,JSON.stringify(S));
function ready(){keep();if(DONE[here])$("#qnext").disabled=!DONE[here]()}
function ask(id){const b=$("#qb");S.why=S.why.filter(k=>whys().includes(k));b.replaceChildren(el("h1","s",t("q_"+id)));Q[id](b);b.scrollTop=0;$("#mname").textContent=NAME[S.lang];$("#bars").innerHTML=ASK.map((_,i)=>`<i class="${i<=ASK.indexOf(id)?"on":""}"></i>`).join("");$("#hold").innerHTML=MIC+"<span>"+t("hold_answer")+"</span>";ready()}
$("#qnext").onclick=()=>{S.worry=false;go(here==="shake"?(shaky()?"doctor":"cost"):ASK[ASK.indexOf(here)+1])};
// Hold to answer: the server turns his words into the same answers he could tap
const hold=$("#hold"),holdText=k=>{$("span",hold).textContent=t(k)};
holdToTalk(hold,{start(){stop();holdText("listening")},empty(){holdText("hold_answer")},blocked(){holdText("hold_answer");toast(t("mic_blocked"))},
 async done(blob){const q=here;holdText("thinking");hold.disabled=true;try{const a=await api("listen",{q,lang:S.lang,audio:await base64(blob),type:blob.type});if(here!==q)return;if(a.help){S.worry=true;return go("doctor")}if(!a.heard||!Object.keys(a.answer).length)toast(t("heard_nothing"));else{Object.assign(S,a.answer);ask(q);toast(a.heard)}}catch{toast(t("voice_error"))}finally{hold.disabled=false;holdText("hold_answer")}}});
const FILL={doctor(){$("#doctor h1").textContent=t(S.worry?"help_title":"doctor_title");$("#doctor p").textContent=t(S.worry?"help_body":"doctor_body");$("#doctor [data-go]").textContent=t(S.worry?"continue":"doctor_done")},cost(){const n=Math.round((S.days.length||3)*52/12),c=$("#chips");$("#cbig").textContent=rs(ten(week()*52/12));$("#cbody").textContent=fill("cost_body",{n,amount:rs(S.spend),year:rs(week()*52)});c.classList.toggle("many",n>15);c.innerHTML=Array.from({length:n},(_,i)=>`<i style="--i:${i}">${rs(S.spend)}</i>`).join("")}};
$("#counsel").onclick=()=>{location.href="tel:14416"};
// Navigation
const ORDER=["intro","language","who","wife","look","age","kids","kidage","family","meena",...ASK,"doctor","cost","story"];
function show(){let id=location.hash.slice(1);if(!ORDER.includes(id))id="intro";halt();here=id;stop();keep();$("#toast").classList.remove("on");if(id==="family")family();if(id==="age"||id==="kidage")agePick(id);if(ASK.includes(id))ask(id);FILL[id]?.();const sec=id==="kidage"?"age":ASK.includes(id)?"ask":id;$$(".scr").forEach(s=>s.classList.toggle("on",s.id===sec));if(id==="story"){const w=week();SUM=[0,w,ten(w*52/12),w*13,w*26,w*52,w*520];dreams();$("#marks").innerHTML=[0,1,2,3,4,5,6].map(n=>`<span style="left:${n/6*100}%">${t("st_m"+n)}</span>`).join("");$("#pos").setAttribute("aria-label",t("st_slider"));sty.classList.remove("few");const mk=$$("#marks span").map(m=>m.getBoundingClientRect());sty.classList.toggle("few",mk.some((r,i)=>i&&r.left<mk[i-1].right+3));G.ti=-1;G.gone=0;setP(0);sayUI();play()}else speak()}
const go=id=>{location.hash=id};const PREV={who:"language",wife:"who",look:"who",age:"look",kidage:"kids",kids:"age",family:"kids",meena:"family",name:"meena",drinks:"name",spend:"drinks",when:"spend",why:"when",tried:"why",shake:"tried",doctor:"shake",story:"cost"};
let tt;function toast(m){const e=$("#toast");e.textContent=m;e.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>e.classList.remove("on"),2600)}
$("#streets").insertAdjacentHTML("afterbegin",FITS.map(f=>`<div class="bg" data-bg="${f}"></div>`).join(""));$$("[data-bg]").forEach(b=>b.style.backgroundImage=`url(${art("bg-"+b.dataset.bg)})`);
$("#langs").innerHTML=LANG.map(l=>`<button class="k chip" data-l="${l[0]}" lang="${l[0]}" style="font-family:${l[0]==="en"?"Anek":"Anek-"+l[0]}">${l[1]}</button>`).join("");
$("#fits").innerHTML=FITS.map(f=>`<button class="sw" aria-label="${f}"><canvas></canvas></button>`).join("");$("#tones").innerHTML=TONES.map((x,i)=>`<button class="sw tone" aria-label="${i+1}" style="--b:${x[0]}"></button>`).join("");
$$(".back").forEach(b=>{b.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="#2B1B2E" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';b.onclick=()=>{const id=here;go(id==="meena"&&!S.kids.length?"kids":id==="cost"?(shaky()?"doctor":"shake"):PREV[id])}});
$$("#langs .k").forEach(b=>b.onclick=()=>{S.lang=b.dataset.l;if(!S.picked)S.fit=LANG.find(l=>l[0]===S.lang)[2];paint(true);speak()});
$$("[data-role]").forEach(b=>b.onclick=()=>{S.role=b.dataset.role;paint()});$("#whogo").onclick=()=>go(S.role==="wife"?"wife":"look");
$$("#fits .sw").forEach((b,i)=>b.onclick=()=>{S.fit=FITS[i];S.picked=true;paint(true)});$$("#tones .sw").forEach((b,i)=>b.onclick=()=>{S.tone=i;paint(true)});
$$("[data-opt]").forEach(b=>b.onclick=()=>{S[b.dataset.opt]=!S[b.dataset.opt];paint(true)});$$("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
$("#share").onclick=async()=>{const text=t("wife_first_text"),url=location.origin;try{if(navigator.share)await navigator.share({text,url});else open("https://wa.me/?text="+encodeURIComponent(text+" "+url),"_blank","noopener")}catch{}};
// "I want to change my life": the family is saved here, and the tracker takes over
$("#change").onclick=async e=>{const b=e.currentTarget,missing=ASK.find(q=>!DONE[q]());if(missing)return go(missing);b.disabled=true;try{await api("start",{name:S.name,lang:S.lang,look:{fit:S.fit,tone:S.tone,moustache:S.moustache,glasses:S.glasses,age:S.age},children:S.kids.map(({sex,age})=>({sex,age})),spend:S.spend,usual:S.days,answers:{shake:S.shake,city:S.city,drink:S.drink,drinks:S.n,when:S.when,why:S.why,tried:S.tried}});sessionStorage.removeItem(KEEP);location.href="/app/husband"}catch{toast(t("error"));b.disabled=false}};
$$("[data-add]").forEach(b=>b.onclick=()=>{A={sex:b.dataset.add,age:8};go("kidage")});$("#kgo").onclick=()=>go("family");$("#nokids").onclick=()=>go("meena");
$$(".k").forEach(tactile);
const fit=()=>document.documentElement.style.setProperty("--z",innerWidth>520?Math.min(1,(innerHeight-40)/892):1);addEventListener("resize",()=>{fit();if(here==="story")setP(G.p)});fit();
addEventListener("hashchange",show);Promise.all([...load,...loadStory]).then(()=>{for(const [id,n] of [["#woman","woman"],["#woman2","woman"],["#woman0","woman"],["#girl0","girl"]]){const c=$(id),i=img[n];c.width=i.width;c.height=i.height;if(id!=="#woman")c.style.width=i.width*2+"px";c.getContext("2d").drawImage(i,0,0)}paint();show()});
}
