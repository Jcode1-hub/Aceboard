import React,{useState} from "react";
import AceMascot from "../platform/AceMascot.jsx";
import {english,fullLength,shuffle,short} from "./engine.js";
import "./setup.css";
import {readingTitle,readingSet} from "./reading.js";

const modes=[
 ["Practice","Work against the clock. Flag questions, review answers and learn from mistakes.","M12 6v6l4 2M9 2h6M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0"],
 ["Mock","Change answers until you submit. See scores only afterwards.","M4 19V7l8-4 8 4v12M2 21h20M8 10v7m4-7v7m4-7v7"],
 ["Study","Take your time. See each result instantly and open explanations as you go.","M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14"]
];
const tips=[
 "Choose Practice for a timed run with review, Mock for exam conditions, or Study for instant feedback.",
 "Pick a topic under each subject for a short drill. Leave All topics selected for a wider mix.",
 "Set your own pace with hours and minutes. Use Save and exit to pause, then resume on this device."
];
const cap=s=>s===english?60:40;
const two=n=>String(n).padStart(2,"0");

function Guide({uid}){
 const key="aceboard:jamb:tips:1:"+uid;
 const [step,set]=useState(()=>{try{return localStorage.getItem(key)?-1:0}catch{return 0}});
 function close(){try{localStorage.setItem(key,"done")}catch{}set(-1)}
 if(step<0)return <button className="hint-link" onClick={()=>set(0)}><AceMascot mood="wink"/> Show Ace’s tips</button>;
 return <aside className="ace-tip">
   <AceMascot key={step} mood={["study","think","fire"][step]}/><div key={step} aria-live="polite"><b>Ace’s tips · {step+1} of 3</b><p>{tips[step]}</p>
   <div>{step<2&&<button onClick={close}>Skip</button>}
   <button onClick={()=>step===2?close():set(step+1)}>{step===2?"Got it":"Next tip →"}</button></div></div>
 </aside>
}
function Duration({minutes,onChange}){
 const hours=Math.floor(minutes/60),mins=minutes%60;
 return <div className="duration"><div><b>Time limit</b><small>Hours and minutes</small></div>
 <div><select aria-label="Hours" value={hours} onChange={e=>onChange(+e.target.value*60+mins)}>
 {Array.from({length:24},(_,i)=><option key={i} value={i}>{two(i)}</option>)}</select> h
 <select aria-label="Minutes" value={mins} onChange={e=>onChange(hours*60+Number(e.target.value))}>
 {Array.from({length:60},(_,i)=><option key={i} value={i}>{two(i)}</option>)}</select> min</div></div>;
}
function Configure({uid,year,groups,chosen,back,start}){
 const [mode,select]=useState("Practice"),[topics,filter]=useState({}),[counts,change]=useState({});
 const [minutes,limit]=useState(null),[mix,setMix]=useState(false),[options,setOptions]=useState(false);
 const rows=chosen.map(subject=>{
   const pool=groups.get(subject),topic=topics[subject]||"";
   const available=pool.filter(q=>!topic||q.topic===topic);
   const count=counts[subject]??Math.min(available.length,cap(subject));
   return {subject,topic,count,available,topics:[...new Set(pool.map(q=>q.topic).filter(Boolean))].sort()};
 });
 const total=rows.reduce((n,r)=>n+Number(r.count),0);
 const timed=mode!=="Study";
 const full=timed&&rows.length===4&&chosen.includes(english)&&rows.every(r=>Number(r.count)===cap(r.subject));
 const duration=minutes??Math.max(1,Math.ceil(total*2/3));
 const valid=rows.every(r=>Number.isInteger(+r.count)&&+r.count>0&&+r.count<=r.available.length)&&(!timed||duration>0);
 function begin(){
   if(!valid)return;
   const items=rows.flatMap(r=>(mix?shuffle(r.available):r.available).slice(0,Number(r.count)));
   start(items,!fullLength(items)||!timed,{mode,duration:duration*60,shuffleOptions:options});
 }
 return <section className="configure">
   <button className="back-link" onClick={back}>← Years & subjects</button>
   <div className="kicker">JAMB · {year}</div><h1>Choose your <em>mode</em></h1>
   <Guide uid={uid}/>
   <div className="mode-grid">{modes.map(([name,copy,path])=>
   <button key={name} aria-pressed={mode===name} onClick={()=>select(name)}>
    <svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d={path}/></svg>
    <b>{name}</b><small>{copy}</small>
   </button>)}</div>
   <h3>Session settings</h3>
   <div className="session-settings">
   {rows.map(({subject,topic,count,available,topics:topicList})=><div className="config-row" key={subject}>
    <div><b>{subject}</b><small>{available.length} available</small></div>
    <select aria-label={subject+" topic"} value={topic} onChange={e=>{filter({...topics,[subject]:e.target.value});change({...counts,[subject]:undefined})}}>
     <option value="">All topics</option>{topicList.map(t=><option key={t}>{t}</option>)}
    </select>
    <label>Questions <input aria-label={subject+" questions"} type="number" inputMode="numeric" min={1} max={available.length} value={count} onChange={e=>change({...counts,[subject]:e.target.value})}/></label>
   </div>)}
   {timed&&<Duration minutes={duration} onChange={limit}/>}
   <div className="toggles">{[["Shuffle questions",mix,setMix],["Shuffle options",options,setOptions]].map(([name,value,set])=>
   <label key={name}><input type="checkbox" checked={value} onChange={e=>set(e.target.checked)}/>{name}</label>)}</div>
   </div>
   {!valid&&<p role="alert">Choose at least one available question per subject{timed?" and a positive time limit":""}.</p>}
   <div className="setup-start"><div><b>{total} {total===1?"question":"questions"} · {timed?two(Math.floor(duration/60))+"h "+two(duration%60)+"m":"Untimed"}</b><small>{full?"Score out of 400":"Accuracy %"} · {mode==="Mock"?"Scores only after submission":"Save and exit anytime"}</small></div>
   <button className="primary" disabled={!valid} onClick={()=>{try{localStorage.setItem("aceboard:jamb:tips:1:"+uid,"done")}catch{}begin()}}>Start {mode} →</button></div>
 </section>;
}
export default function Setup({years:allYears,preferred,uid,start,resume,preview,go}){
 const [filter,setFilter]=useState(""),[picks,choose]=useState({}),[year,open]=useState(null);
 const [checkedOnly,setCheckedOnly]=useState(false);
 const reviewed=React.useMemo(()=>{
   if(![...allYears.values()].some(group=>[...group.values()].some(items=>items.some(q=>q.answerStatus==="single-source"))))return null;
   const years=new Map();
   for(const [y,subjects] of allYears){
     const kept=new Map();
     for(const [name,items] of subjects){
       const checked=items.filter(q=>["matched","worked","resolved","adapted"].includes(q.answerStatus));
       if(checked.length)kept.set(name,checked);
     }
     if(kept.size)years.set(y,kept);
   }
   return years.size?years:null;
 },[allYears]);
 const years=checkedOnly&&reviewed?reviewed:allYears;
 const list=[...years.keys()],selected=y=>picks[y]??(preferred.length===4?preferred.filter(s=>years.get(y).has(s)):[]);
 function page(y){open(y);window.scrollTo(0,0)}
 if(year===2027&&!resume)return <Configure uid={uid} year={"2027 · "+readingTitle+" · Model questions"}
   groups={new Map([[english,readingSet]])} chosen={[english]} back={()=>page(null)} start={(...args)=>{open(null);start(...args)}}/>;
 if(year&&years.has(year)&&!resume)return <Configure uid={uid} year={year} groups={years.get(year)} chosen={selected(year)} back={()=>page(null)} start={(...args)=>{open(null);start(...args)}}/>;
 return <section className="year-browser">
 <div className="kicker">JAMB · UTME</div><h1>Full-length <em>tests</em></h1>
 {resume}
 {reviewed&&!resume&&<div className="toggles"><label>
   <input type="checkbox" checked={checkedOnly} onChange={e=>{setCheckedOnly(e.target.checked);choose({});setFilter("")}}/>
   Exclude single-source answers
 </label><small role="status">{checkedOnly?"Includes matched, worked, corrected and adapted questions.":"Some answer keys come from one source. Treat these practice scores as provisional."}</small></div>}
 <div className="year-filter"><p>{resume?"Finish your saved session to start another.":list.length?"Choose a reading exercise or up to four subjects from a past year.":"Practise the reading text while full papers are being prepared."}</p>
 {!!list.length&&<select aria-label="Filter by year" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All years</option><option value="2027">2027 · Reading</option>{list.map(y=><option key={y}>{y}</option>)}</select>}</div>
 {(!filter||filter==="2027")&&<article className="year-card reading-choice">
   <div><b className="kicker">2027 · Use of English</b><span>{readingSet.length} model questions</span></div>
   <h2>{readingTitle}</h2>
   <div><span>Samuel Adekoya · Chapter 1<br/>Original AceBoard practice</span>
   <button className="primary" disabled={!!resume} onClick={()=>page(2027)}>Choose mode →</button></div>
 </article>}
 <div className="year-list">{list.filter(y=>!filter||String(y)===filter).map(y=>{
   const chosen=selected(y);
   const names=[...years.get(y).keys()].sort((a,b)=>a===english?-1:b===english?1:a.localeCompare(b));
   function toggle(s){choose({...picks,[y]:chosen.includes(s)?chosen.filter(x=>x!==s):[...chosen,s].sort((a,b)=>Number(b===english)-Number(a===english))})}
   return <article className="year-card" key={y}><div><h2>{y}</h2><span>{chosen.length} / 4 selected</span></div>
   <div className="subject-picks">{names.map(s=><button key={s} disabled={!chosen.includes(s)&&chosen.length>=4} aria-pressed={chosen.includes(s)} onClick={()=>toggle(s)}>{short(s)} <small>{years.get(y).get(s).length}</small></button>)}</div>
   <div><button className="clear" disabled={!chosen.length} onClick={()=>choose({...picks,[y]:[]})}>Clear</button>
   <button className="primary" disabled={!chosen.length||!!resume} onClick={()=>page(y)}>Select {y} →</button></div>
   </article>
 })}</div>
 {!filter&&<div className="archive-locked" aria-disabled="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg><b>2015 and earlier</b><span>Not yet available</span></div>}
 {!preview&&<button className="back-link" onClick={()=>go("question-search")}>Search questions →</button>}
 </section>;
}
