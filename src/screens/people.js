// Draws him with his clothes, skin, glasses, moustache and grey hair, and the children by age.
import { art } from "./kit";

const ART=["tamil","sit-tamil","woman","hindi","telugu","kannada","malayalam","sit-hindi","sit-telugu","sit-kannada","sit-malayalam","girl","baby","girl-small","boy-small","boy","girl-teen","boy-teen","girl-grown","boy-grown","woman-sad","boy-sad","girl-sad"];
export const img={};
export const load=()=>ART.map(n=>new Promise(r=>{const i=new Image;i.onload=()=>{img[n]=i;r()};i.src=art("p-"+n)}));
export const TONES=[["#E8AE7C",[1.14,1.36,1.5]],["#C97B4A",null],["#9C5A35",[.78,.74,.74]],["#6E3D26",[.56,.51,.53]]];
// Where the eyes and moustache sit in each sprite: [left eye x, right eye x, eye row, moustache from x, to x, from row, to row]
const FACE={stand:[16,24,14,14,29,19,22],"sit-tamil":[32,40,14,31,42,20,23],"sit-hindi":[28,36,14,28,39,19,22],"sit-telugu":[28,36,14,28,39,19,22],"sit-kannada":[27,35,14,27,37,19,22],"sit-malayalam":[29,37,14,29,40,19,22]};
export function draw(cv,pose,o,size){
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
export const artFor=k=>k.age<2?"baby":k.age<6?k.sex+"-small":k.age<13?k.sex:k.age<18?k.sex+"-teen":k.sex+"-grown";
