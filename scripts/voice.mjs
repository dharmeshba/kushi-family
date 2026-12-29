// Records every onboarding line with Bulbul v4. Skips clips that exist. Clips go in voice/, which Git ignores. Needs ffmpeg. Usage: node scripts/voice.mjs [lang...]
import {readFileSync,writeFileSync,existsSync,mkdirSync,rmSync} from "node:fs"
import {execFileSync} from "node:child_process"
// Meenakshi and Anagha work only on Flash.
const P="bulbul:v4-pro",VOICE={en:["roopa_hi_companion",P],hi:["roopa_hi_companion",P],ta:["meenakshi_ta_narration","bulbul:v4-flash"],te:["kavitha_te_conversation",P],kn:["suchitra_kn_narration",P],ml:["anagha_ml_companion","bulbul:v4-flash"]}
const D="voice/";mkdirSync(D,{recursive:true})
const KEYS="welcome who wife_first look age kids son_age daughter_age family meet s0 s1 s2 s3 s4 s5 s6 s7 name drinks spend when why tried shake doctor cost badge goal put invite low f_invite f_goals f_goals_her f_join f_note f_map f_put f_thanks h_title h_done".split(" ")
const only=process.argv.slice(2),jobs=(only.length?only:["en","hi","ta","te","kn","ml"]).flatMap(l=>KEYS.map(k=>[l,k])).filter(([l,k])=>!existsSync(`${D}${l}-${k}.mp3`))
const run=async()=>{for(let j;j=jobs.shift();){const[l,k]=j,text=(k==="welcome"&&VOICE[l][1]===P?"<happy>":"")+JSON.parse(readFileSync(`src/i18n/${l}.json`))["v_"+k]
for(let a=0;a<5;a++){try{const r=await fetch("https://api.sarvam.ai/text-to-speech",{method:"POST",signal:AbortSignal.timeout(90000),headers:{"api-subscription-key":process.env.SARVAM_API_KEY,"content-type":"application/json"},body:JSON.stringify({text,language_code:l+"-IN",speaker:VOICE[l][0],model:VOICE[l][1],pace:.94,output_audio_codec:"wav",speech_sample_rate:24000})})
if(r.ok){const j=await r.json(),t=`${D}${l}-${k}.wav`;writeFileSync(t,Buffer.from(j.audios[0],"base64"));execFileSync("ffmpeg",["-v","error","-y","-i",t,"-ac","1","-b:a","64k",`${D}${l}-${k}.mp3`]);rmSync(t);if(j.warnings?.length)console.log(l,k,j.warnings);break}
console.log(l,k,r.status,(await r.text()).slice(0,160));if([400,403,422].includes(r.status))break}catch(e){console.log(l,k,String(e))}await new Promise(r=>setTimeout(r,3000*(a+1)))}}}
await Promise.all([run(),run(),run(),run()]);console.log("END")
