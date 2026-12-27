/* Kushi.family: a five-minute feed for the moment he feels like drinking.
 const stop = KushiFeed.mount(container, {lang, seconds, assets, onDone, onExit})
 assets: {text: contents of text.json (required), art, story, bg: {name: image URL} (all optional), clicks: false if the page already plays button sounds} */
export const KushiFeed={mount(box,{lang="en",seconds=300,assets={},onDone,onExit}={}){
const T=assets.text[lang]||assets.text.en,INK="#2B1B2E",calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const {round:rd,sin,cos,max,min,random:R0,PI,abs,hypot,floor}=Math;
const D2="2d",ms=()=>performance.now(),rnd=n=>floor(R0()*n),clamp=(x,a=0,b=1)=>max(a,min(b,x));
const shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const name=(e,t)=>e.setAttribute("aria-label",t),el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const off=new AbortController,on=(e,k,f,o)=>e.addEventListener(k,f,{signal:off.signal,...o});
// Timers: `all` live as long as the feed, `mine` as long as the card on screen
const scope=()=>{const s=new Set;return{later(f,ms){const id=setTimeout(()=>{s.delete(id);f()},ms);s.add(id)},clear(){s.forEach(clearTimeout);s.clear()}}};
const all=scope(),mine=scope();
let over=false,raf=0,clock=0,cur=null,idx=-1;

// Pictures
const src={...assets.story,...assets.art},pics={};
const pic=n=>{if(!pics[n]&&src[n]){pics[n]=new Image;pics[n].src=src[n]}const i=pics[n];return i?.complete&&i.width?i:null};
const PAL={k:INK,o:"#E8912B",y:"#FFC233",w:"#FFF6D8",g:"#3F8F4A",G:"#2C6B3A",n:"#3A3550",N:"#5B5578",b:"#9A6234",B:"#C98B4B",d:"#6E3D26",r:"#D9483B",O:"#F2A53A",t:"#1F7A78"};
const px=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(rd(x),rd(y),rd(w),rd(h))};
const pix=(rows,pal=PAL)=>{const c=el("canvas"),L=rows.split("/");c.width=max(...L.map(r=>r.length));c.height=L.length;const x=c.getContext(D2);L.forEach((r,j)=>[...r].forEach((q,i)=>pal[q]&&px(x,pal[q],i,j,1,1)));return c};
const MANGO=pix("........kk/.....GGkk/....GggkGk/...kkkkkkk/..kyyyyyyOk/.kywwyyyyyOk/.kywyyyyyyOk/kyyyyyyyyyOOk/kyyyyyyyyyOOk/kyyyyyyyyOOOk/.kyyyyyyyOOok/.kyyyyyyOOOok/..kOyyyOOOok/...kkOOOokk/.....kkkk");
const BASKET=el("canvas");{BASKET.width=34;BASKET.height=12;const c=BASKET.getContext(D2);for(let j=0;j<12;j++){const m=j<5?0:j-4>>1,w=34-m*2;px(c,INK,m,j,w,1);if(j%11&&j!==4)for(let i=m+1;i<m+w-1;i++){px(c,(i>>1)+j&1?PAL.B:PAL.b,i,j,1,1)}}}
const VADA=pix("...kkkkkk/.kkBBOOBBkk/kBOOBBOOBBbk/kBBBkkkkBBbk/kBObk..kBObk/kBBBkkkkBbbk/.kbBOBBOBbk/..kkbbbbkk/....kkkk");
const CROW=[pix(".kkk/kNnnk/kNnnnk/knnnnnk........kkkkkk/.knnnnnkkkkkkknnnnnnk/..knnnnnnnnnnnnnnnnnnk/..knnnnnnnnnnnnNNnwknkk/.knnnnnnnnnnnnnnnnknnooo/knnkknnnnnnnnnnnnnnnoo/.kk..kkknnnnnnnnnnkk/........kkkknnkkk/..........k..k/"),pix("///...............kkkkkk/......kkkkkkkknnnnnnk/..kkknnnnnnnnnnnnnnnnk/.knnnnnnnnnnnnnNNnwknkk/knnnnnnnnnnnnnnnnnknnooo/.kkkknnnnnnnnnnnnnnnoo/..knnnnnnnnnnnnnnnkk/.kNnnnnk.kkknnkkk/.kNnnnk....k..k/..kkkk")];
const HUES=[["#D9483B","#F58A7C"],["#1F7A78","#6CC0B6"],["#FFC233","#FFE7A3"],["#5B56B8","#A19DEB"],["#E8619B","#FFB0CF"],["#3F8F4A","#93CF8F"]];
const row=(c,x,y,w,col)=>{px(c,col,x,y,w,1)};
// Pixel ellipse: dark edge, light side
function blob(c,x,y,rx,ry,col,light,edge=INK){for(let j=-ry;j<=ry;j++){const w=rd(rx*Math.sqrt(1-(j*j)/((ry+.5)*(ry+.5))));row(c,x-w,y+j,w*2+1,edge);if(w>1&&abs(j)<ry){row(c,x-w+1,y+j,w*2-1,col);if(light&&j<0&&w>rx*.5)row(c,x-w*.6,y+j,max(1,w*.35),light)}}}
const balloon=([a,b])=>{const c=el("canvas");c.width=29;c.height=54;const x=c.getContext(D2);x.fillStyle="#fff";for(let j=36;j<54;j++)x.fillRect(14+rd(sin(j/3)*1.4),j,1,1);px(x,INK,12,33,5,3);px(x,a,13,33,3,2);blob(x,14,17,13,16,a);x.fillStyle=b;x.fillRect(7,8,3,8);x.fillRect(8,6,4,3);return c};
const BALL=HUES.map(balloon);
const put=(c,i,x,y,z=1)=>c.drawImage(i,rd(x-i.width*z/2),rd(y-i.height*z),i.width*z,i.height*z);

// Sound. One audio context, opened by his first touch, closed by stop()
let ctx,out,noise,quiet=false;const strung={};
function wake(){if(over)return;if(!ctx)try{ctx=new AudioContext;out=ctx.createGain();out.gain.value=quiet?0:1;const lim=ctx.createDynamicsCompressor();out.connect(lim).connect(ctx.destination);const b=noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R0()*2-1;cur&&(cur.bus=null)}catch{return}if(ctx.state==="suspended")ctx.resume().catch(()=>{})}
const sec=()=>ctx.currentTime,live=()=>ctx?.state==="running";
// Each card has its own gain, faded out when he swipes on
const bus=()=>{if(!cur)return out;if(!cur.bus){cur.bus=ctx.createGain();cur.bus.connect(out)}return cur.bus};
function env(vol,len,at,to){const g=ctx.createGain(),n=sec()+at;g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.005);g.gain.exponentialRampToValueAtTime(.0001,n+len);g.connect(to||bus());return g}
function tone(f0,f1,len,vol,at=0,type="sine",to){if(!live())return;const o=ctx.createOscillator(),n=sec()+at;o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+len);o.connect(env(vol,len,at,to));o.start(n);o.stop(n+len+.02)}
function hiss(freq,len,vol,at=0,type="bandpass",q=1){if(!live())return;const s=ctx.createBufferSource(),f=ctx.createBiquadFilter();s.buffer=noise;f.type=type;f.frequency.value=freq;f.Q.value=q;s.connect(f).connect(env(vol,len,at));s.start(sec()+at,R0());s.stop(sec()+at+len+.02)}
// Plucked string: a burst of noise averaged into a note
function pluck(f,vol,at=0){if(!live())return;const r=ctx.sampleRate,N=rd(r/f-.5);if(!strung[f]){const b=ctx.createBuffer(1,r*2.2|0,r),d=b.getChannelData(0);let z=0;for(let i=0;i<d.length;i++)d[i]=i<N?(z=z*.55+(R0()*2-1)*.45):(d[i-N]+(d[i-N-1]||0))*.4985;strung[f]=b}const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=strung[f];s.playbackRate.value=f*(N+.5)/r;g.gain.value=vol;s.connect(g).connect(bus());s.start(sec()+at)}
const bell=(f,vol,at,to)=>{tone(f,f,1.5,vol,at,"sine",to);tone(f*2,f*2,.8,vol*.3,at,"sine",to);tone(f*3.01,f*3,.3,vol*.1,at,"sine",to)};
const S={down(){if(assets.clicks!==false){tone(420,190,.07,.34,0,"sine",out);tone(1500,700,.018,.07,0,"triangle",out)}},up(){if(assets.clicks!==false)tone(560,820,.06,.16,0,"sine",out)},
 pop(){tone(380,900,.1,.2);hiss(2400,.05,.12)},yes(){tone(660,660,.12,.16);tone(990,990,.2,.16,.09)},miss(){tone(210,120,.14,.14)},
 joke(){tone(190,120,.12,.4);tone(150,95,.14,.4,.13);hiss(7000,.45,.12,.3,"highpass")},caw(){for(const a of [0,.17])tone(560,390,.13,.05,a,"sawtooth")}};
// Calls play(step, seconds from now) ahead of time, so the beat stays even
function beat(step,play,ahead=.2){let i=0,at=0;return()=>{if(!live())return;const n=sec();if(at<n)at=n+.06;while(at<n+ahead){play(i++,at-n);at+=step}}};

// Frame around the cards
const root=el("div","kf"),feed=el("div","kf-feed"),sr=el("div","kf-sr"),top=el("div","kf-top"),nav=el("div","kf-nav");root.lang=lang;sr.setAttribute("aria-live","polite");root.tabIndex=-1;feed.tabIndex=-1;
const svg=d=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SPK='<path d="M4 9.5v5h3.500L12 18.5v-13L7.5 9.5z" fill="#2B1B2E" stroke-width="2.2"/>';
const btn=(cls,label,html,f)=>{const b=el("button",cls);b.type="button";if(label)name(b,label);b.innerHTML=html;on(b,"click",f);return b};
const exit=btn("kf-ic",T.exit,svg('<path d="M6 6l12 12M18 6L6 18"/>'),()=>{stop();onExit?.()});
const mute=btn("kf-ic","","",()=>{quiet=!quiet;if(out)out.gain.setTargetAtTime(quiet?0:1,sec(),.02);muteUI()});
const muteUI=()=>{mute.innerHTML=svg(SPK+(quiet?'<path d="M16 9.5l5 5M21 9.5l-5 5" stroke-width="2.2"/>':'<path d="M15.5 9.200a4 4 0 0 1 0 5.600M18.300 6.500a8 8 0 0 1 0 11" stroke-width="2.2"/>'));name(mute,quiet?T.sound_on:T.sound_off)};muteUI();
const time=el("div","kf-time"),bar=el("b"),num=el("span"),rail=el("i");rail.append(bar);time.append(rail,num);time.setAttribute("role","timer");
top.append(exit,time,mute);
const prev=btn("k m",T.prev,svg('<path d="M6 15l6-6 6 6"/>'),()=>go(-1)),main=btn("k y","","",()=>cur?.act?cur.act():go(1)),next=btn("k m",T.next,svg('<path d="M6 9l6 6 6-6"/>'),()=>go(1));
nav.append(prev,main,next);root.append(feed,top,nav,sr);
const label=(txt,act)=>{if(cur)cur.act=act;main.textContent=txt};
const busy=b=>root.classList.toggle("kf-busy",b);

// Cards. Each maker fills its section and returns {show(), frame(time, dt, canvas context), tap, drag, lift, key, act}
// The Telugu street picture looks like a bar counter, so it is not used
const BG={ta:"tamil",hi:"hindi",te:"malayalam",kn:"kannada",ml:"malayalam"}[lang]||"tamil";
const scene=(s,n)=>{const u=assets.bg?.[n];if(u)s.style.backgroundImage=`url("${u}")`;else if(n==="terrace")s.style.setProperty("--b","#3B2A78");s.classList.toggle("tall",n==="house"||n==="terrace")};
function tile(s,[h,p]){const box=el("div","kf-in"),t=el("div","kf-tile"),a=el("h2","",h),b=el("p","",p);t.append(a,b);box.append(t);s.append(box);name(s,h);return{t,set(x,y){a.textContent=x;b.textContent=y}}}
let kids=0;
const joke=([q,a])=>s=>{const who=(q+a).length>85?["girl-small","boy-small"][kids%2]:["boy","girl","girl-small","woman","boy-small"][kids%5];scene(s,[BG,"house","terrace"][kids++%3]);const box=el("div","kf-in kf-joke"),say=(t,c)=>el("div","kf-say"+c+(t.length>44?" long":""),t);let told=false,wait=false,i;
 if(src[who]){i=el("img","kf-who");i.alt="";i.src=src[who];const size=()=>{i.style.width=i.naturalWidth*2+"px";box.style.paddingBottom=i.naturalHeight*2+20+"px"};on(i,"load",size);if(i.naturalWidth)size();s.append(i)}
 name(s,q);box.append(say(q,""));s.append(box);
 const c={show(){told?label(T.more):label(T.tell,c.tell)},tell(){if(told||wait)return;wait=true;main.disabled=true;mine.later(()=>{wait=false;told=true;main.disabled=false;box.append(say(a,a.length>44?" two long":" two"));sr.textContent=a;S.joke();i?.classList.add("hop");label(T.more)},450)},hide(){wait=false;main.disabled=false}};on(s,"click",()=>c===cur&&c.tell());return c};

// Music starts by itself. Number keys and Space play a note
const music=c=>{c.on=true;c.show=()=>label(c.on?T.pause:T.resume,()=>{c.on=!c.on;c.show()});return c};
const keys=(n,play)=>(k,down)=>{if(k!==" "&&!(k>0&&k<=n))return false;if(down)play(k===" "?rnd(n):k-1);return true};
const BASE=[262,294,330,392,440,523];
function rain(s){scene(s,"terrace");tile(s,T.rain);const tune=[0,,2,,4,,3,2,1,,3,,5,,4,,4,,3,2,1,,2,,0,,2,1,0,,,,],drops=[],hit=[0,0,0,0,0,0],lines=Array.from({length:26},()=>[R0(),R0(),.6+R0()*.5]);let pot=[],hush;
 const land=(n,at,vol)=>{drops.push({n,at:now()+at,vol});bell(BASE[n],vol,at)},now=()=>ctx?sec():ms()/1000;
 const tick=beat(.4,(i,at)=>{const n=tune[i%32];if(n!=null)land(n,at,.13);if(i%8===0)tone([131,110,98,98][(i>>3)%4],[131,110,98,98][(i>>3)%4],3,.1,at)},.6);
 const strike=n=>{if(live())land(n,0,.24);else hit[n]=1};
 const c={hide(){drops.length=0;hush=null},
 frame(t,dt,x,v){if(c.on)tick();if(live()&&!hush){hush=ctx.createBufferSource();hush.buffer=noise;hush.loop=true;const f=ctx.createBiquadFilter(),g=ctx.createGain();f.type="lowpass";f.frequency.value=900;hush.connect(f).connect(g).connect(bus());hush.start();hush=g}if(hush)hush.gain.value=c.on?.03:0;
 const gap=v.w/3,y1=v.bot-50,y2=v.bot-8;pot=[0,1,2,3,4,5].map(n=>({x:gap*(n%3+.5),y:n<3?y1:y2,r:22-n*1.6|0,h:27-n*2}));
 for(const l of lines){if(!calm)l[1]=(l[1]+dt*l[2]*1.2)%1;px(x,"#BECDFF66",l[0]*v.w,l[1]*v.h,1,7)}
 px(x,INK,4,y1,v.w-8,7);for(const q of [16,v.w-22])x.fillRect(q,y1+7,6,34);px(x,"#9A6234",5,y1+1,v.w-10,4);px(x,"#C98B4B",5,y1+1,v.w-10,1);
 pot.forEach((p,n)=>{hit[n]=max(0,hit[n]-dt*2.6);const [a,b,d]=[["#C9CEDC","#fff","#8E93AB"],["#E0A83A","#FFE59A","#A8701C"],["#C9693F","#F0A27A","#8C3F25"]][n%3],dx=calm?0:rd(sin(hit[n]*22)*hit[n]*2),X=rd(p.x)+dx,Y=p.y;
 if(n>2)row(x,X-p.r,Y+1,p.r*2+1,"#140A3259");
 for(let j=0;j<p.h;j++){const k=j/(p.h-1),w=rd(p.r*(.72+.28*sin(PI*(.18+k*.72))));row(x,X-w,Y-p.h+j,w*2+1,INK);if(j<p.h-1){row(x,X-w+1,Y-p.h+j,w*2-1,a);row(x,X+w*.45,Y-p.h+j,w*.55,d);row(x,X-w*.7,Y-p.h+j,3,b)}}
 blob(x,X,Y-p.h,p.r,4,hit[n]>.05?"#DDF1FF":"#54639A");
 if(hit[n]>0){const e=(1-hit[n])*p.r*.9,yy=Y-p.h-3-sin((1-hit[n])*PI)*12;x.fillStyle="#DDF1FF";for(const q of [-1,-.4,.4,1])x.fillRect(rd(X+q*e),rd(yy+abs(q)*5),2,2)}});
 for(let i=drops.length;i--;){const d=drops[i],p=pot[d.n],k=1-(d.at-now())/.55;if(k>=1){hit[d.n]=1;drops.splice(i,1)}else if(k>0){px(x,"#fff",p.x,(p.y-p.h)*k*k,2,6)}}},
 tap(p){let b=0,m=1e9;pot.forEach((q,n)=>{const d=hypot(q.x-p.x,q.y-q.h/2-p.y);if(d<m){m=d;b=n}});strike(b)},key:keys(6,strike)};return music(c)}

function strings(s){s.style.setProperty("--b","#7E3B22");tile(s,T.strings);const F=[196,220.5,245,294,326.7],ring=[0,0,0,0,0],COL=["#FFC233","#FFD978","#FFE7A3","#F4F0FF","#fff"],due=[];let last=null,W=180,at=0;
 const tune=[0,,2,,3,,2,,4,,3,2,1,,,,2,,3,,4,,3,,2,1,0,1,0,,,,0,,1,,2,,4,,3,,2,,1,,,,2,3,4,3,2,1,2,,1,,0,,0,,,,];
 const X=n=>W*(.18+.16*n),hit=n=>{ring[n]=1;pluck(F[n],.6)};
 const tick=beat(.27,(i,a)=>{const n=tune[i%64];if(n!=null){pluck(F[n],.32,a);due.push([sec()+a,n])}if(i%8===0)pluck(98,.3,a);if(i%8===4)pluck(147,.18,a)});
 const c={hide(){due.length=0;last=null},
 frame(t,dt,x,v){W=v.w;at+=dt;if(c.on)tick();while(due[0]&&due[0][0]<=sec())ring[due.shift()[1]]=1;
 px(x,"#9A4E2C",0,0,v.w,v.h);for(let i=0;i<v.w;i+=9)px(x,i%2?"#A65833":"#914726",i,0,4+i%5,v.h);
 const cy=rd(v.top+(v.bot-v.top)*.5),R=rd(v.w*.3);blob(x,v.w/2|0,cy,R+8,R+8,"#FFC233");blob(x,v.w/2|0,cy,R+4,R+4,"#1F7A78");blob(x,v.w/2|0,cy,R-1,R-1,"#3A1A16");
 px(x,INK,v.w*.1,v.bot-22,v.w*.8,10);px(x,"#E0A83A",(v.w*.1|0)+1,v.bot-21,(v.w*.8|0)-2,4);
 for(let n=0;n<5;n++){ring[n]=max(0,ring[n]-dt*.9);const w=n<2?3:2,y0=0,y1=v.bot-20;for(let y=y0;y<y1;y++){const dx=calm?0:sin(y/(y1-y0)*PI)*sin(at*70+n)*ring[n]*ring[n]*5;px(x,"#1E0A0A66",rd(X(n)+dx)+3,y,1,1);px(x,ring[n]>.4?"#fff":COL[n],X(n)+dx,y,ring[n]>.4&&calm?w+2:w,1)}}},
 tap(p){last=p.x;for(let n=0;n<5;n++)if(abs(p.x-X(n))<W*.08)hit(n)},drag(p){if(last!=null)for(let n=0;n<5;n++)if((last-X(n))*(p.x-X(n))<0)hit(n);last=p.x},lift(){last=null},key:keys(5,hit)};return music(c)}

function drums(s){scene(s,BG);tile(s,T.drums);const hit=[0,0,0];let D=[],hopL=0,hopR=0;const due=[];
 const sound=[(v,a)=>{tone(150,62,.34,v*1.5,a);hiss(300,.05,v*.5,a,"lowpass")},(v,a)=>{tone(300,210,.14,v,a,"triangle");hiss(1400,.07,v*.8,a)},(v,a)=>{tone(720,560,.06,v*.5,a,"triangle");hiss(4200,.05,v*.8,a)}];
 const PAT=["0.21.2","0.2112","0.21.2","0.1122"],tune=[523,,587,659,,587,523,,440,392,,,440,,523,587,,523,440,392,440,523,,,659,,784,659,,587,523,,587,659,,,587,,523,440,,392,440,,440,523,,,];
 const tick=beat(.16,(i,a)=>{const h=PAT[(i/6|0)%4][i%6];if(h!=="."){sound[h](.22,a);due.push([sec()+a,+h])}const f=i%96<48?0:tune[i%48];if(f){tone(f,f*1.004,.3,.05,a,"triangle");tone(f*2,f*2,.2,.012,a,"square")}});
 const strike=n=>{hit[n]=1;sound[n](.42,0);n?hopR=1:hopL=1};
 const c={hide(){due.length=0},
 frame(t,dt,x,v){if(c.on)tick();while(due[0]&&due[0][0]<=sec()){const n=due.shift()[1];hit[n]=max(hit[n],.6);if(n===0)hopL=1;if(n===1)hopR=1}
 hopL=max(0,hopL-dt*4);hopR=max(0,hopR-dt*4);const y=v.bot-34,a=pic("boy"),b=pic("girl"),up=h=>calm?0:sin(h*PI)*7;if(a)put(x,a,v.w*.2,y-up(hopL));if(b)put(x,b,v.w*.81,y-up(hopR));
 D=[{x:v.w*.5,y:v.bot-32,r:32,n:0},{x:v.w*.17,y:v.bot-40,r:23,n:1},{x:v.w*.84,y:v.bot-40,r:19,n:2}];
 for(const d of [D[1],D[2],D[0]]){hit[d.n]=max(0,hit[d.n]-dt*5);const [m,l]=[HUES[0],HUES[1],HUES[3]][d.n],ry=rd(d.r*.42),Y=rd(d.y-(d.n?0:4)+(calm?0:hit[d.n]*2)),X=rd(d.x),H=d.n?26:30;
 for(let j=0;j<H;j++){const w=rd(d.r-(j/H)*d.r*.22);row(x,X-w,Y+j,w*2+1,INK);row(x,X-w+1,Y+j,w*2-1,m);row(x,X-w*.7,Y+j,3,l);for(let q=-3;q<4;q++){const zx=X+q*d.r*.3+((j%12<6)?j%12:12-j%12)-3;if(abs(zx-X)<w-2)row(x,zx,Y+j,1,"#FFF6D8")}}
 blob(x,X,Y+H,rd(d.r*.78),rd(ry*.7),m);blob(x,X,Y+H-2,rd(d.r*.78)-1,rd(ry*.7)-1,m,null,m);blob(x,X,Y,d.r,ry,hit[d.n]>.1?"#FFC233":"#FFF6D8");blob(x,X,Y,rd(d.r*.4),rd(ry*.4),"#6E3D26")}},
 tap(p){let b=0,m=1e9;for(const d of D){const e=hypot(d.x-p.x,d.y+8-p.y)/d.r;if(e<m){m=e;b=d.n}}strike(b)},key:keys(3,strike)};return music(c)}

// Games: a still picture, then `len` seconds of play, then the score
const game=(id,len,make)=>s=>{const t=tile(s,T[id]),g={n:0,left:0,on:false,w:180,top:60,bot:300},me=make(g,s);let ended=false;
 const count=()=>T[id+"_n"].replace("{n}",g.n),score=g.score=()=>t.set(count(),Math.ceil(g.left));
 const c={show(){busy(false);label(ended?T.again:T.play,()=>{ended=false;g.on=true;g.left=len;g.n=0;me.start();score();busy(true);S.yes()});},
 end(){g.on=false;ended=true;g.left=0;t.set(sr.textContent=count(),T[id][0]);me.stop();c.show();S.yes()},
 hide(){if(g.on){g.on=false;me.stop();t.set(...T[id])}busy(false)},
 frame(tm,dt,x,v){Object.assign(g,v);if(g.on){const was=Math.ceil(g.left);g.left-=dt;me.step(dt);if(g.left<=0)c.end();else if(Math.ceil(g.left)!==was)score()}me.draw(x,tm)},
 tap(p){if(g.on)me.tap?.(p)},drag(p){if(g.on)me.drag?.(p)},key(k,down){return g.on&&me.key?!!me.key(k,down):false}};return c};
const spark=(list,x,y,col)=>{if(!calm)for(let i=0;i<9;i++)list.push({x,y,dx:cos(i*.7)*60,dy:sin(i*.7)*60-20,l:.45,col})};
const sparks=(list,dt,x)=>{for(let i=list.length;i--;){const p=list[i];p.l-=dt;p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=160*dt;if(p.l<=0)list.splice(i,1);else{px(x,p.col,p.x,p.y,3,3)}}};

const mango=game("mango",30,(g,s)=>{scene(s,"house");let x=.5,to=.5,held=0,fall=[],wait=0,bits=[],last=0,crown;const H=()=>(pic("boy")?.height||30)-3;
 return{start(){fall=[];wait=.3},stop(){fall=[]},step(dt){x+=(clamp(to+=held*dt*1.1,.1,.9)-x)*min(1,dt*18);to=clamp(to,.1,.9);if((wait-=dt)<0){wait=.95-.4*(1-g.left/30);fall.push({x:(.1+R0()*.8)*g.w,y:g.top+58,v:58+R0()*30})}
 const cy=g.bot-H()-8;for(let i=fall.length;i--;){const m=fall[i],was=m.y;m.v+=60*dt;m.y+=m.v*dt;if(was<=cy+4&&m.y>=cy-2&&abs(m.x-x*g.w)<22){fall.splice(i,1);g.n++;g.score();tone(500+min(g.n,12)*45,700+min(g.n,12)*45,.11,.18);spark(bits,m.x,cy-6,"#FFC233")}else if(m.y>g.bot+6){fall.splice(i,1);S.miss();spark(bits,m.x,g.bot,"#E8912B")}}},
 drag(p){to=p.x/g.w},tap(p){to=p.x/g.w},key(k,down){const d={ArrowLeft:-1,ArrowRight:1}[k];if(!d)return false;held=down?d:held===d?0:held;return true},
 draw(c,t){const dt=min(.05,t-last);last=t;const tr=pic("tree6"),y=g.top+4;
 // The crowns of three mango trees hang into the picture
 if(tr){if(!crown){crown=el("canvas");crown.width=70;crown.height=60;const k=crown.getContext(D2);blob(k,34,18,38,41,INK);k.globalCompositeOperation="source-in";k.drawImage(tr,0,0)}for(const [a,b] of [[.02,-14],[.98,-14],[.26,-6],[.74,-6],[.5,0]])c.drawImage(crown,rd(a*g.w-35),rd(y+b))}else{px(c,"#3F8F4A",0,0,g.w,y+40)}
 if(!g.on&&!g.n)for(const px of [.3,.55,.78])put(c,MANGO,px*g.w,y+84+px*40);
 for(const m of fall)put(c,MANGO,m.x,m.y);const b=pic("boy"),X=x*g.w;if(b)put(c,b,X,g.bot);const by=g.bot-(b?b.height-9:2);put(c,BASKET,X,by);
 for(let i=0;i<min(3,g.n);i++)c.drawImage(MANGO,0,0,14,9,rd(X-16+i*9),by-19,14,9);sparks(bits,dt,c)}}});

const pop=game("pop",25,(g,s)=>{scene(s,BG);let up=[],wait=0,bits=[],last=0;const idle=[[.2,.62,0],[.5,.5,2],[.8,.66,4]];
 const burst=i=>{const b=up[i];up.splice(i,1);g.n++;g.score();S.pop();spark(bits,b.x,b.y-36,HUES[b.h][0]);spark(bits,b.x+3,b.y-30,HUES[b.h][1])};
 return{start(){up=[];wait=0},stop(){up=[]},step(dt){if((wait-=dt)<0){wait=.62-.22*(1-g.left/25);up.push({x:(.12+R0()*.76)*g.w,y:g.bot+60,h:rnd(6),v:62+R0()*50,p:R0()*6})}for(let i=up.length;i--;){const b=up[i];b.y-=b.v*dt;b.p+=dt*2;if(b.y<g.top)up.splice(i,1)}},
 tap(p){let b=-1,m=26;up.forEach((q,i)=>{const d=hypot(q.x-p.x,q.y-37-p.y);if(d<m){m=d;b=i}});if(b>=0)burst(b)},key(k,down){if(k!==" ")return false;if(down){let b=-1;up.forEach((q,i)=>{if(q.y<g.bot&&(b<0||q.y<up[b].y))b=i});if(b>=0)burst(b)}return true},
 draw(c,t){const dt=min(.05,t-last);last=t;if(!g.on)for(const [x,y,h] of idle)put(c,BALL[h],x*g.w,g.top+(g.bot-g.top)*y);for(const b of up)put(c,BALL[b.h],b.x+(calm?0:sin(b.p)*5),b.y);sparks(bits,dt,c)}}});

const crow=game("crow",25,(g,s)=>{scene(s,"house");let birds=[],wait=0,took=0,last=0,bits=[],P=[0,0];const ALL=8;
 const shoo=b=>{b.away=true;b.v=190;b.dy=-120;tone(300,900,.12,.14);S.caw();spark(bits,b.x,b.y-6,"#5B5578")};
 const near=(x,y,m)=>{let r=null;for(const b of birds)if(!b.away){const d=hypot(b.x-x,b.y-6-y);if(d<m){m=d;r=b}}return r};
 return{start(){birds=[];wait=.4;took=0;g.n=ALL},stop(){birds=[]},step(dt){P=[g.w/2,g.bot-14];if((wait-=dt)<0){wait=1.15-.45*(1-g.left/25);const side=rnd(2)?1:-1;birds.push({side,x:g.w/2-side*(g.w/2+16),y:g.top+20+R0()*(g.bot-g.top)*.45,f:0})}
 for(let i=birds.length;i--;){const b=birds[i];b.f+=dt*7;if(b.away){b.x-=b.side*b.v*dt;b.y+=b.dy*dt}else{const dx=P[0]-b.x,dy=P[1]-8-b.y,d=hypot(dx,dy)||1,v=48+22*(1-g.left/25);b.x+=dx/d*v*dt;b.y+=dy/d*v*dt;if(d<7){b.away=b.got=true;b.v=90;b.dy=-90;took++;g.n=max(0,ALL-took);g.score();S.caw()}}if(b.away&&(b.y<g.top-40||b.x<-30||b.x>g.w+30))birds.splice(i,1)}if(took>=ALL)g.left=0},
 tap(p){const b=near(p.x,p.y,30);if(b)shoo(b)},key(k,down){if(k!==" ")return false;if(down){const b=near(P[0],P[1],g.w*.6);if(b)shoo(b)}return true},
 draw(c,t){const dt=min(.05,t-last);last=t;const x=g.w/2,y=g.bot-2,m=pic("woman");if(m)put(c,m,g.w*.17,y-14);px(c,"#2B1B2E40",x-46,y-1,92,3);blob(c,rd(x),y-9,46,9,"#3F8F4A");blob(c,rd(x),y-10,40,6,"#5DAE5E",null,"#4C9C52");
 const left=ALL-took;for(let i=0;i<left;i++){const r=i<4?0:i<7?1:2,q=r?r===1?i-4:0:i,w=[4,3,1][r];put(c,VADA,x+(q-(w-1)/2)*13,y-6-r*6)}
 const list=g.on?birds:[{x:g.w*.3,y:g.top+50,side:1,f:0},{x:g.w*.76,y:g.top+84,side:-1,f:1}];for(const b of list){const i=CROW[calm?1:floor(b.f)%2],face=(b.away&&!b.got?-1:1)*b.side;c.save();c.translate(rd(b.x),rd(b.y));c.scale(face,1);c.drawImage(i,-12,-13);if(b.got)c.drawImage(VADA,8,-7);c.restore()}sparks(bits,dt,c)}}});

const LAST=["meal","doll","scooter","bat","movie","tree5","jar","books","garland"];let gone=shuffle(LAST);
function train(s){scene(s,BG);tile(s,T.train);let x=null,load,far=0;const c={show(){label(T.horn,()=>{for(const [f,a,l] of [[370,0,.32],[466,0,.32],[370,.42,.7],[466,.42,.7]])tone(f,f*.99,l,.09,a,"sawtooth");if(x==null){x=-20;if(!gone.length)gone=shuffle(LAST);load=gone.pop();far=0}})},hide(){x=null},
 frame(t,dt,g,v){const y=v.bot-10,e=pic("train");px(g,"#6E5A52",0,y+1,v.w,7);for(let i=0;i<v.w;i+=10){px(g,"#4A3831",i,y+1,6,7)}px(g,"#C9CEDC",0,y,v.w,2);
 const kid=[pic("girl-small"),pic("boy"),pic("woman")];kid.forEach((k,i)=>k&&put(g,k,v.w*(.24+.27*i),y-12-(x!=null&&!calm?abs(sin(t*5+i))*5:0)));
 const W=(e?.width||72)-1,N=4;if(x!=null){const slow=far>W*(N-1)+v.w*.45&&far<W*(N-1)+v.w*.62?26:105;const d=slow*dt;x+=d;far+=d;if((far-d)/18|0!==far/18|0)hiss(500,.04,.06);if(x-W*N-60>v.w)x=null}
 if(x!=null){for(let i=0;i<N;i++){const X=rd(x-W*(i+.5)),bob=calm?0:floor(t*8+i)%2;if(i===N-1&&load){const p=pic(load);if(p)put(g,p,X,y-28-bob)}if(e)put(g,e,X,y+1-bob);else{px(g,"#2E5FA8",X-W/2,y-28,W-2,26)}}}
 }};return c}

function suitcase(s){scene(s,"house");const t=tile(s,T.case),ORDER=["books","doll","bat","meal","bag","garland","scooter","train"].filter(n=>src[n]);let n=0,out=[],shake=0;
 const c={show(){n<ORDER.length?label(T.pull,pull):label(T.again,()=>{n=0;out=[];t.set(...T.case);c.show()})},
 frame(tm,dt,x,v){const y=v.bot-14,k=pic("case");shake=max(0,shake-dt*3);if(k)put(x,k,v.w/2+(calm?0:sin(shake*30)*shake*3),y-8);
 for(const o of out){const i=pic(o.id);if(!i)continue;o.t=min(1,o.t+dt*(calm?9:1.5));const e=o.t,sx=v.w/2,X=sx+(o.x*v.w-sx)*e,Y=(y-38)*(1-e)+(y+o.y)*e-sin(e*PI)*(calm?0:90);put(x,i,X,Y)}}};
 const PLACE={books:[.17,-26],doll:[.84,-34],bat:[.16,-76],meal:[.83,-86],bag:[.13,2],garland:[.5,-84],scooter:[.8,4],train:[.42,10]};
 function pull(){const id=ORDER[n++],p=PLACE[id];out.push({id,t:0,x:p[0],y:p[1]});shake=1;tone(260,700+n*70,.16,.2);mine.later(()=>{tone(170,90,.12,.25);if(n===ORDER.length){S.joke();sr.textContent=T.case_end}},620);if(n===ORDER.length)t.set(T.case_end,T.case[0]);c.show()}
 c.tap=()=>{if(n<ORDER.length)pull()};return c}

function fire(s){scene(s,"terrace");tile(s,T.fire);const F=Array.from({length:26},(_,i)=>({x:R0(),y:R0(),p:R0()*6,a:i*2.4}));let at=null,note=0,pen=null;const P=[523,587,659,784,880];
 const come=(x,y)=>{at={x,y};bell(P[note++%5]/2,.12,0)};
 const c={show(){label(T.more)},hide(){at=null},
 frame(t,dt,x,v){const m=pic("girl-small"),b=pic("boy-small");if(m)put(x,m,v.w*.36,v.bot-6);if(b)put(x,b,v.w*.62,v.bot-6);
 F.forEach((f,i)=>{const w=t*.35+f.a,free=[v.w*(.5+.44*sin(w*.7+f.a)),v.top+20+(v.bot-v.top-60)*(.4+.4*sin(w*.9+f.a*1.7))],r=9+(i%5)*6,T2=at?[at.x+cos(t*1.3+f.a)*r,at.y-6+sin(t*1.3+f.a)*r]:free;if(f.X==null){[f.X,f.Y]=free}if(!calm||at){f.X+=(T2[0]-f.X)*min(1,dt*(at?3.2:1));f.Y+=(T2[1]-f.Y)*min(1,dt*(at?3.2:1))}
 const g=.45+.55*max(0,sin((calm?0:t*2.2)+f.p)),X=rd(f.X),Y=rd(f.Y);x.fillStyle=`rgba(255,226,122,${g*.18})`;x.fillRect(X-4,Y-3,10,8);x.fillRect(X-3,Y-4,8,10);px(x,`rgba(255,226,122,${g*.45})`,X-1,Y-1,4,4);px(x,g>.7?"#FFFBE0":"#FFE27A",X,Y,2,2)})},
 tap(p){come(p.x,p.y)},drag(p){if(at)at=p},lift(){at=null},key(k,down){if(k!==" ")return false;if(down&&!at)come(90,view.top+70);if(!down)at=null;return true}};return c}

function breath(s){s.style.setProperty("--b","#1F7A78");const h=tile(s,T.breath),word=h.t.cloneNode(true),box=h.t.parentNode;word.lastChild.remove();word.style.marginTop="auto";box.append(word);let at=0,phase=-1,rounds=0;const IN=4,OUT=6;
 const c={show(){label(T.more)},hide(){at=0;phase=-1;rounds=0;word.firstChild.textContent=T.in;h.set(...T.breath)},
 frame(t,dt,x,v){at+=dt;if(at>IN+OUT){at-=IN+OUT;if(++rounds===5){h.set(T.breath_end,T.breath[0]);S.yes()}}const p=at<IN?0:1;if(p!==phase){phase=p;word.firstChild.textContent=p?T.out:T.in;if(live()){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),n=sec(),L=p?OUT:IN;s.buffer=noise;s.loop=true;f.type="bandpass";f.Q.value=.6;f.frequency.setValueAtTime(p?900:350,n);f.frequency.linearRampToValueAtTime(p?300:900,n+L);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(.035,n+L*.5);g.gain.linearRampToValueAtTime(.0001,n+L);s.connect(f).connect(g).connect(bus());s.start(n);s.stop(n+L)}}
 const k=p?1-(at-IN)/OUT:at/IN,e=k*k*(3-2*k),cx=v.w/2|0,cy=rd((v.top+v.bot-24)/2),M=min(v.w*.42,(v.bot-24-v.top)*.44),R=rd(M*.42+(calm?0:e*M*.5));
 // Reduced motion: the circle keeps its size and only the ring of squares fills
 if(!calm)for(const a of [1.2,1.1])blob(x,cx,cy,rd(R*a),rd(R*a),"#D9EEE329",null,"#0000");
 const r=calm?rd(M*.66):R;blob(x,cx,cy,r,r,"#FFC233",null,"#DC9A0C");blob(x,cx,cy,rd(r*.72),rd(r*.72),"#FFD978",null,"#FFD978");blob(x,cx,cy,rd(r*.4),rd(r*.4),"#FFF6D8",null,"#FFF6D8");
 for(let i=0;i<20;i++){const q=i/20*PI*2-PI/2;px(x,i<k*20?"#FFC233":"#fff4",rd(cx+cos(q)*M)-2,rd(cy+sin(q)*M)-2,4,4)}}};return c}

// The order: jokes in between, never two music cards or two games in a row
const MIX=[[rain,"m"],[strings,"m"],[drums,"m"],[mango,"g"],[pop,"g"],[crow,"g"],[train,"s"],[suitcase,"s"],[fire,"s"],[breath,"b"]];
let queue=[],lastJoke;
function refill(){let rest;do rest=shuffle(MIX);while(rest[0][0]===breath||rest.some((m,i)=>i&&m[1]===rest[i-1][1]));let j=shuffle(T.jokes);if(j[0]===lastJoke)j.push(j.shift());lastJoke=j.at(-1);j=j.map(q=>joke(q));
 const n=j.length+rest.length;let a=0,b=0;for(let i=0;i<n;i++)(a/j.length<=b/rest.length&&a<j.length||b===rest.length)?queue.push(j[a++]):queue.push(rest[b++][0])}
const cards=[];
function add(){if(!queue.length)refill();const s=el("section","kf-card"),c=queue.shift()(s);c.el=s;s.inert=true;if(c.frame){c.cv=el("canvas");s.prepend(c.cv);const p=e=>{const r=c.cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*c.cv.width,y:(e.clientY-r.top)/r.height*c.cv.height}};let down=false;
 on(c.cv,"pointerdown",e=>{if(c!==cur||e.button)return;down=true;wake();c.tap?.(p(e))});on(c.cv,"pointermove",e=>{if(down&&c===cur)c.drag?.(p(e))});for(const k of ["pointerup","pointercancel","pointerleave"])on(c.cv,k,()=>{if(down){down=false;c.lift?.()}})}
 cards.push(c);feed.append(s)}

const view={w:180,h:320,top:70,bot:270};
function measure(){if(!cur?.cv)return;const w=rd(root.clientWidth/2),h=rd(root.clientHeight/2),t=cur.el.querySelector(".kf-tile");if(cur.cv.width!==w||cur.cv.height!==h){cur.cv.width=w;cur.cv.height=h}const box=t.parentNode;Object.assign(view,{w,h,top:rd((box.offsetTop+t.offsetTop+t.offsetHeight)/2)+4,bot:rd((box.offsetTop+box.offsetHeight)/2)-2})}
function leave(){if(!cur)return;mine.clear();cur.hide?.();const b=cur.bus;cur.bus=null;if(b){b.gain.setTargetAtTime(0,sec(),.05);all.later(()=>b.disconnect(),400)}cur.el.inert=true;cur=null}
function enter(i){if(over||i===idx||!cards[i])return;leave();idx=i;while(cards.length<i+3)add();cur=cards[i];cur.el.inert=false;cur.act=null;prev.disabled=!i;sr.textContent=cur.el.ariaLabel;measure();cur.show()}
let aim=0,aimAt=0;
function go(d){const n=ms(),i=max(0,(n-aimAt<500?aim:idx)+d);aim=i;aimAt=n;while(cards.length<=i+1)add();feed.scrollTo({top:i*feed.clientHeight,behavior:calm?"instant":"smooth"})}
on(feed,"scroll",()=>{const h=feed.clientHeight;if(h)enter(rd(feed.scrollTop/h))},{passive:true});
let then=0;
function loop(now){raf=requestAnimationFrame(loop);const t=now/1000,dt=min(.05,max(0,t-then));then=t;const c=cur;if(!c?.frame||document.hidden)return;const x=c.cv.getContext(D2);x.imageSmoothingEnabled=false;x.clearRect(0,0,view.w,view.h);c.frame(t,dt,x,view)}

// Input
const touched=()=>navigator.userActivation?.hasBeenActive,buzz=p=>touched()&&navigator.vibrate?.(p);
for(const k of ["pointerdown","pointerup","click","keydown"])on(root,k,wake,{capture:true});
on(root,"pointerdown",e=>e.target.closest("button:not(:disabled)")&&out&&S.down());on(root,"click",e=>e.target.closest("button")&&out&&!over&&S.up());
// A 50-pixel swipe is enough to turn the card, however slow. Mouse drags count too
let grab=null;const hold=(e,p)=>{grab=e.target.closest("button")?null:[p.clientX,p.clientY,idx]},drop=p=>{if(!grab)return;const [x,y,i]=grab,dy=p.clientY-y;grab=null;if(abs(dy)>50&&abs(dy)>abs(p.clientX-x)*1.5){aim=i;aimAt=ms();go(dy<0?1:-1)}};
on(root,"pointerdown",e=>e.pointerType==="mouse"&&hold(e,e));on(root,"pointerup",e=>e.pointerType==="mouse"&&drop(e));on(root,"touchstart",e=>hold(e,e.touches[0]),{passive:true});on(root,"touchend",e=>drop(e.changedTouches[0]));
const ours=e=>root.contains(e.target)||e.target===document.body;
on(document,"keydown",e=>{if(!ours(e)||e.altKey||e.ctrlKey||e.metaKey)return;const k=e.key;if(k==="Escape"){e.preventDefault();return exit.click()}if(!cur)return;const d={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1}[k];if(d){e.preventDefault();if(!e.repeat)go(d);return}
 if(e.target.closest?.("button")&&!root.classList.contains("kf-busy")&&(k===" "||k==="Enter"))return;wake();if(e.repeat){if(k===" "||/^Arrow/.test(k))e.preventDefault();return}if(cur.key?.(k,true))e.preventDefault();else if(k===" "||k==="Enter"){e.preventDefault();main.click()}});
on(document,"keyup",e=>{if(cur?.key&&ours(e))cur.key(e.key,false)});
on(document,"visibilitychange",()=>{if(!ctx||over)return;document.hidden?cur?.bus?.gain.setTargetAtTime(0,sec(),.05):cur?.bus?.gain.setTargetAtTime(1,sec(),.05)});
const sized=new ResizeObserver(()=>{if(cur){feed.scrollTop=idx*feed.clientHeight;measure()}});

// The clock runs on real time
const t0=ms();
function tick(){const left=max(0,seconds-(ms()-t0)/1000),s=Math.ceil(left);bar.style.transform=`scaleX(${left/seconds})`;const n=(s/60|0)+":"+String(s%60).padStart(2,"0");if(num.textContent!==n){num.textContent=n;name(time,T.left+" "+n)}if(!left)finish()}
function finish(){if(over)return;leave();over=true;clearInterval(clock);cancelAnimationFrame(raf);busy(false);feed.inert=nav.inert=true;
 const e=el("div","kf-end"),f=el("div");for(const n of ["tamil","boy","girl","woman"])if(src[n]){const i=el("img");i.alt="";i.onload=()=>{i.style.width=i.naturalWidth*1.5+"px"};i.src=src[n];f.append(i)}
 e.append(f,el("h2","",T.done),el("p","",T.done2));root.append(e);top.style.zIndex=6;sr.textContent=T.done;
 if(live())for(const [i,n] of [392,523,659,523,659,784].entries())bell(n,.17,(i%3)*.28+(i>2?1.5:0),out);buzz([160,120,160]);
 // Silent before the page is told, so nothing plays into the next screen
 all.later(()=>{quit();onDone?.()},4000)}
function quit(){over=true;off.abort();all.clear();mine.clear();clearInterval(clock);cancelAnimationFrame(raf);sized.disconnect();cur=null;if(ctx&&ctx.state!=="closed")ctx.close().catch(()=>{});buzz(0)}
function stop(){quit();root.remove()}

if(touched())wake();
for(const n in src)pic(n);box.append(root);add();enter(0);
sized.observe(root);tick();clock=setInterval(tick,250);raf=requestAnimationFrame(loop);root.focus({preventScroll:true});
return stop}};
