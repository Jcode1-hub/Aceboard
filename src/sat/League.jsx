import React,{useState,useEffect,useRef} from "react";
import {league,skills,advance,tiers,day,date,monday,questions} from "../../functions/league.mjs";
import Ace from "../platform/AceMascot.jsx";
import {Avatar,Look} from "./Avatar.jsx";
import {Flame,Insignia} from "./Collection.jsx";
import "./league.css";

async function local(uid,data){
 const verified=data.action==="activity"?(await import("../learning/credits.js")).activityCredits(data):[];
 const key="aceboard.league.review:"+uid;
 const db=JSON.parse(localStorage.getItem(key)||"{}");
 return league({read:p=>db[p],write:(p,v)=>{db[p]=v}},uid,data,Date.now(),verified).then(s=>{
   localStorage.setItem(key,JSON.stringify(db));return s;
 });
}
const empty={tier:0,weekly:0,xp:0,completed:{},history:[],rows:[],days:{},goal:5};
export function useLeague(exam,user,preview,request,area){
 const [state,set]=useState({}),seq=useRef(0);
 const key=user.uid+":"+exam;
 async function run(data={}){
   const n=++seq.current;
   try{
     const res=await (preview?local(user.uid,{exam,...data}):request({exam,...data}));
     if(n===seq.current)set({...res,key});
     return res;
   }catch(error){
     if(!data.action&&n===seq.current)set({offline:true,key});
     if(data.action)throw error;
   }
 }
 useEffect(()=>{
   if(!exam)return;
   run();
   const timer=area==="leaderboard"?setInterval(()=>{if(document.visibilityState==="visible")run()},60000):null;
   return ()=>{++seq.current;clearInterval(timer)};
 },[key,area==="leaderboard"]);
 const s={...empty,today:date(Date.now()),week:date(monday(Date.now())),...(state.key===key?state:{loading:true})};
 const days=Object.keys({...s.days,...s.activeDays}).sort();
 let longest=0,streak=0,prev=0;
 for(const d of days){
   streak=Date.parse(d)-prev===day?streak+1:1;
   longest=Math.max(longest,streak);prev=Date.parse(d);
 }
 if(Date.parse(s.today)-prev>day)streak=0;
 const total=Object.values(s.days).reduce((a,b)=>a+b,0);
 const medals=[["First drill",total>0],["On a roll",longest>=3],["Century",s.xp>=100],["Daily goal",s.goalMet],["Going up",s.tier>0],["All rounder",Object.keys(s.completed).length===(exam==="SAT"?3:5)]];
 return {...s,exam,run,streak,longest,total,medals,level:1+Math.floor(s.xp/100),key,preview};
}

const colors=[["#ffba72","#9c4217"],["#f4faff","#637794"],["#ffed80","#d78300"],["#97ffeb","#138baf"],["#b6abff","#5534c3"]];
function Shield({i,size=36,locked=false}){
 const [a,b]=locked?["#c8d4e2","#7a8799"]:colors[i];
 const id=React.useId();
 return <svg width={size} height={size*1.18} aria-hidden="true" viewBox="0 0 60 70">
   <defs><linearGradient id={id} x2="0.35" y2="1"><stop stopColor={a}/><stop offset="1" stopColor={b}/></linearGradient></defs>
   <path d="M30 2 57 12V33Q56 54 30 68Q4 54 3 33V12Z" fill={"url(#"+id+")"} stroke={b} strokeWidth="3"/>
   <path d="M30 8 51 16V33Q50 50 30 61Q10 50 9 33V16Z" stroke="white" strokeOpacity=".63" fill="none" strokeWidth="2"/>
   {i===4?<path d="M15 30 22 22H38L45 30 30 47Z" fill="white"/>:Array.from({length:i+1},(_,j)=><path key={j} d="m20 30 10 7 10-7" transform={"translate(0,"+(j*7-i*3)+")"} stroke="white" strokeWidth="4" fill="none" strokeLinecap="round"/>)}
 </svg>
}
function Notice({s}){
 return s.loading?<small role="status">Checking standings…</small>:s.offline?<div role="status" className="league-note">League unavailable. You can still practise locally without XP. <button onClick={()=>s.run()}>Retry</button></div>:s.preview?<small>Local preview · Only your activity on this device counts here.</small>:null;
}
function Level({s}){
 return <div className="ace-level"><div><b>Level {s.level}</b><span>{100-s.xp%100} XP to level {s.level+1}</span></div><progress aria-label="Level progress" max="100" value={s.xp%100}/></div>
}
function Banner({s,name,account,user}){
 const kit=React.useContext(Look);
 return <div className="orbit">
   <svg viewBox="0 0 800 180" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q500 240 800 12V0Q590 116 0 0" fill="#7fdbff" opacity=".24"/><path d="M0 160Q300 250 800 0" fill="none" stroke="#d7faff" opacity=".28" strokeWidth="2"/>
   {[ [120,38],[535,120],[706,28],[631,66],[766,140],[400,35]].map(([x,y])=><path key={x} transform={"translate("+x+" "+y+")"} d="M0-9Q0 0 8 0Q0 0 0 9Q0 0-8 0Q0 0 0-9" fill="#adf3ff"/>)}</svg>
   <div className="identity"><Avatar id={account.avatar} photo={account.picture||user.photoURL} name={name}/><div><b>{name}</b><Insignia kit={kit}/><div>{s.exam} · {s.xp} XP</div></div></div><Level s={s}/><Ace className="orbit-ace" mood={s.daily?.drills?"joy":"fire"}/>
 </div>
}
function Collection({s}){
 return <details className="medals"><summary>Achievements · {s.medals.filter(m=>m[1]).length} / {s.medals.length}</summary>
 <div>{s.medals.map(([title,earned],i)=><div key={title}><Shield i={i%5} locked={!earned}/><b>{title}</b><small>{earned?"Unlocked":["Finish a drill","3-day streak","Earn 100 XP","Reach a daily goal","Earn a promotion","Try every skill"][i]}</small></div>)}</div></details>
}
export function StatusBar({s,name,user,account,go,pushAlert}){
 const kit=React.useContext(Look);
 const [open,show]=useState(false),[inbox,add]=useState([]),[seen,read]=useState(false);
 const ref=useRef(null);
 useEffect(()=>{if(pushAlert){add(old=>[pushAlert,...old].slice(0,10));read(false)}},[pushAlert]);
 useEffect(()=>{
   const close=e=>{if(e.key==="Escape"||e.type==="pointerdown"&&!ref.current?.contains(e.target))show(false)};
   document.addEventListener("pointerdown",close);document.addEventListener("keydown",close);
   return ()=>{document.removeEventListener("pointerdown",close);document.removeEventListener("keydown",close)};
 },[]);
 return <div className="academy top-score" ref={ref}>
   <button title="Current study streak" onClick={()=>go("progress-settings")}><Flame active={!!s.streak} type={kit.flame}/>{s.streak}</button>
   <button onClick={()=>go("progress-settings")}><svg width="16" height="20" viewBox="0 0 18 22" fill="#ffbf21"><path d="M9 1 0 13H7L5 22 18 8H11L14 1Z"/></svg>{s.loading||s.offline?"—":s.xp} XP</button>
   <button onClick={()=>go("leaderboard")} aria-label={tiers[s.tier]+" league"}><Shield i={s.tier} size={24}/></button>
   <button aria-label="Notifications" aria-expanded={open} onClick={()=>{show(!open);read(true)}}><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 17Q6 14 6 10a6 6 0 0 1 12 0q0 4 2 7ZM10 20q2 3 4 0"/></svg>{inbox.length>0&&!seen&&<i/>}</button>
   <button aria-label="Account settings" onClick={()=>go("about")}><Avatar id={account.avatar} photo={account.picture||user.photoURL} name={name}/></button>
   {open&&<div className="league-card inbox"><b>Notifications</b>{!inbox.length&&<p>No new messages this session.</p>}{inbox.map((a,i)=><p key={i}><b>{a.title}</b> {a.body}</p>)}<button onClick={()=>{show(false);go("security")}}>Notification settings →</button></div>}
 </div>
}
export function Leaderboard({s,go}){
 const kit=React.useContext(Look);
 const last=s.history[0],key="aceboard.recap:"+s.key+":"+last?.week;
 const [seen,read]=useState(()=>{try{return localStorage.getItem(key)}catch{return null}});
 useEffect(()=>{try{read(localStorage.getItem(key))}catch{}},[key]);
 const left=Math.max(0,Math.ceil((Date.parse(s.week)+7*day-Date.now())/3600000));
 const quota=advance[s.tier];
 if(s.offline)return <div className="academy league-page"><Notice s={s}/><section className="league-card"><Ace mood="think"/><h1>Standings unavailable</h1><button className="play" onClick={()=>go("practice")}>Practise without XP →</button>{!s.preview&&<div><button onClick={()=>go("challenge-ranks")}>Challenge rankings →</button></div>}</section></div>;
 return <div className="academy league-page">
 <Notice s={s}/>
 {last&&seen!==key?<section className="league-card"><Ace mood={last.promoted?"joy":"wink"}/><div><Shield size={62} i={last.tier}/></div><h1>#{last.rank} in {tiers[last.tier]} League</h1><p>{last.xp} XP last time · {last.promoted?"Promoted to "+tiers[s.tier]:"Stayed in "+tiers[last.tier]}</p><button className="play" onClick={()=>{read(key);try{localStorage.setItem(key,key)}catch{}}}>Continue to this week →</button></section>:<>
 <section className="league-card">
 <div className="shield-row">{tiers.map((t,i)=><div key={t} className={s.tier===i?"current":""}><Shield i={i} size={s.tier===i?56:36} locked={i>s.tier}/>{t}</div>)}</div>
 <h1>{tiers[s.tier]} League</h1><p>{s.exam} · {quota?"Finish in the top "+quota+" to reach "+tiers[s.tier+1]+".":"You’ve reached the highest league."}</p>
 <b className="time-pill">{Math.floor(left/24)}d {left%24}h left</b>
 <div><button className="play" onClick={()=>go("collection")}>Your collection →</button></div>
 </section>
 <section className="league-card">
 {!s.rows.length?<><Ace mood="fire"/><h2>Earn XP to join this week’s league</h2><p>Finish a lesson, answer a question correctly or do a drill to join up to 19 other {s.exam} students. Your name stays private.</p></>:<>
 <h2>This week · {s.weekly} XP</h2>
 {s.rows.map((m,i)=><div key={m.name} className={"rank-line"+(m.me?" mine":"")}><b>#{i+1}</b><span>{m.name}{m.me&&<> (you) <Insignia kit={kit}/></>}</span><b>{m.xp} XP</b></div>)}</>}
 <button className="play" onClick={()=>go("practice")}>Earn XP →</button>
 <small>Resets Monday at 00:00 UTC. Earlier scores win ties.</small>
 </section>
 <h2>Past weeks</h2>
 {!s.history.length?<p>Your first result appears after your first active week.</p>:s.history.map(h=><div className="rank-line" key={h.week}><Shield i={h.tier}/><span><b>#{h.rank} in {tiers[h.tier]} League</b><small>{h.week} · {h.xp} XP</small></span><b>{h.promoted?"Promoted":"Stayed"}</b></div>)}
 {!s.preview&&<button onClick={()=>go("challenge-ranks")}>Challenge rankings →</button>}</>}
 </div>
}
export function Drills({s,go,...identity}){
 const [round,set]=useState(null),[busy,wait]=useState(false),[error,say]=useState("");
 const pool=skills.slice(0,s.exam==="SAT"?3:5);
 const pick=pool.slice().sort((a,b)=>(s.completed[a[0]]||0)-(s.completed[b[0]]||0))[0];
 async function start(skill){
   wait(true);say("");
   try{
     const task=s.offline?{items:questions(skill[0])}:(await s.run({action:"start",skill:skill[0]})).task;
     set({...task,skill,answers:[],index:0});
   }catch{say("Couldn’t start this drill. Check your connection and retry.")}
   finally{wait(false)}
 }
 async function finish(){
   wait(true);say("");
   try{
     const {id,answers,items}=round;
     const result=id?(await s.run({action:"submit",id,answers})).result:{items,correct:items.filter((q,i)=>q.key===answers[i]).length,xp:0};
     set({...round,result});
   }catch{say("Couldn’t submit. Retry here, or restart if you opened another drill.")}
   finally{wait(false)}
 }
 const q=round?.items[round.index],r=round?.result;
 const card=([id,title,subject,description])=><button className="skill-card" key={id} disabled={busy||s.loading} onClick={()=>start([id,title])}><span data-skill={id}>{{words:"Aa",linear:"x",percent:"%",speed:"v",trade:"₦"}[id]}</span><div><small>{subject}</small><b>{title}</b><p>{description}</p></div><strong>›</strong></button>;
 return <div className="academy drills">
 <Notice s={s}/>{error&&<p role="alert">{error}</p>}
 {!round?<><Banner s={s} {...identity}/><h1>Drills</h1><p>Five questions per round. Earn 1 XP per new question and 3 more for getting it right. Each question pays once, across up to ten scoring rounds a day.</p>
 <h2>Recommended for today</h2><p>{s.days[s.today]||0} of {s.goal} drills completed · {s.total?"Try one of your least practised skills.":"Start with words in context."}</p>{card(pick)}
 <h2>Practise by skill</h2><div className="skills">{pool.map(card)}</div>
 <button onClick={()=>go("bank")}>Open question bank →</button></>:<section className="league-card round">
 <button disabled={busy} onClick={()=>{set(null);say("")}}>← All drills</button>
 <h2>{round.skill[1]}</h2>
 {r?<><Ace mood={r.correct>=4?"joy":r.correct>=2?"wink":"study"}/><h1>{r.correct} / 5 correct</h1><p>{!round.id?"Local practice":r.xp?"+"+r.xp+" XP":r.capped?"Daily XP limit reached":"Already credited"}</p>
 <button className="play" onClick={()=>go("leaderboard")}>View league →</button>
 {r.items.map(({key,why},i)=><div className="answer-review" key={i}><b>{i+1}. {round.items[i].prompt}</b><p>{key===round.answers[i]?"Correct":"You chose "+round.items[i].options[round.answers[i]]+" · Correct answer"} — {round.items[i].options[key]}</p>{why}</div>)}</>:<>
 <small>Question {round.index+1} of 5</small><h3>{q.prompt}</h3>
 {q.options.map((v,i)=><button className="option" key={i} disabled={busy} aria-pressed={round.answers[round.index]===i} onClick={()=>{const answers=round.answers.slice();answers[round.index]=i;set({...round,answers})}}>{String.fromCharCode(65+i)}　{v}</button>)}
 <button disabled={!round.index||busy} onClick={()=>set({...round,index:round.index-1})}>Back</button>
 <button className="play" disabled={busy||round.answers[round.index]==null} onClick={()=>round.index===4?finish():set({...round,index:round.index+1})}>{busy?"Saving…":round.index===4?"Finish drill":"Next →"}</button></>}
 </section>}
 </div>
}
const duration=n=>n+(n===1?" day":" days");
export function AccountSummary({s,progress,...identity}){
 const [goal,change]=useState(s.goal),[message,set]=useState("");
 useEffect(()=>change(s.goal),[s.goal]);
 return <div className="academy"><Notice s={s}/>{progress?<><h3>Level progress · {s.xp} XP</h3><Level s={s}/>
 <h3>This week</h3><div className="week-grid">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d,i)=>{
 const count=s.days[date(Date.parse(s.week)+i*day)]||0;
 return <div key={d}><small>{d}</small><b>{count>=s.goal?"✓ ":null}{count}</b></div>})}</div>
 <label>Daily goal for {s.exam} · drills per day<input min="1" max="10" type="number" value={goal} onChange={e=>change(e.target.value)}/></label>
 <button className="play" disabled={s.loading||s.offline||+goal===s.goal||!(+goal>=1&&+goal<=10&&Number.isInteger(+goal))} onClick={()=>s.run({action:"goal",goal:+goal}).then(()=>set("Goal saved."),()=>set("Couldn’t save your goal."))}>Save goal</button><small role="status">{message}</small>
 </>:<><Banner s={s} {...identity}/><div className="account-totals">{[["Current streak",duration(s.streak)],["Longest streak",duration(s.longest)],["Total XP",s.xp],["Drills",s.total],["League",tiers[s.tier]],["Achievements",s.medals.filter(m=>m[1]).length+" / "+s.medals.length]].map(([k,v])=><div key={k}><small>{k}</small><b>{s.loading||s.offline?"—":v}</b></div>)}</div></>}
 <Collection s={s}/></div>
}
export function Connect({area,go}){
 const duel=area==="duels";
 return <div className="academy league-page"><div className="league-card"><div className="duet"><Ace mood={duel?"fire":"wink"}/>{duel?"VS":"✦"}<Ace mood={duel?"fire":"joy"}/></div><small>Coming soon</small><h1>{duel?"Duels":"Community"}</h1><p>{duel?"Challenge a friend to a head-to-head round on the same questions.":"Find study partners, compare methods and ask about tricky questions."}</p><button className="play" onClick={()=>go(duel?"practice":"leaderboard")}>{duel?"Warm up with drills":"See your league"} →</button></div></div>
}
