import React,{useState} from "react";
import {LESSONS} from "../learning/catalog.js";
import {library} from "./diagnostic.js";
import {date,day} from "../../functions/league.mjs";
import Ace from "../platform/AceMascot.jsx";

export default function Planner({exam,account,save,go,s,study,prep,focus,open}){
 const [week,shift]=useState(0),[busy,wait]=useState(false),[error,warn]=useState("");
 const data=account.planner?.[exam]||{},days=data.days||[0,1,2,3,4,5],done=data.done||{};
 const target=account.preparation?.[exam]?.date;
 const sat=exam==="SAT",lessons=sat?[...library.values()]:LESSONS.filter(l=>l.exam===exam);
 const subjects=account.targets?.[exam]?.subjects||[];
 const priority=l=>focus?.lesson===l.id?0:(sat?study.read.includes(l.id):prep?.progress?.[l.id]?.completedAt)?3:subjects.includes(l.subject)?1:2;
 lessons.sort((a,b)=>priority(a)-priority(b));
 const start=Date.parse(s.week)+week*7*day;
 async function update(next){
   wait(true);warn("");
   try{await save({planner:{...account.planner,[exam]:{...data,...next}}})}
   catch{warn("Couldn’t save your plan. Please try again.")}
   finally{wait(false)}
 }
 const names=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
 function task(i){
   const n=Math.floor((start-Date.UTC(2026,0,5))/day)+i+(data.variant||0);
   const kind=["learn","practice","bank","learn","practice","full","analytics"][((n%7)+7)%7];
   const lesson=lessons[i===0?0:Math.abs(n)%lessons.length];
   const title={learn:lesson?.title||"Review a lesson",practice:"Complete a five-question drill",bank:"Practise in the question bank",full:["SAT","JAMB"].includes(exam)?"Review your test library":"Objective practice",analytics:"Review this week’s results"}[kind];
   const launch=()=>kind==="learn"&&lesson?sat?open(lesson.id):prep?.openLesson?prep.openLesson(lesson):go("learn"):go(kind);
   const key=date(start+i*day);
   if(!done[key]&&(!days.includes(i)||target&&key>=target))return null;
   return <article key={key} data-today={key===s.today}>
    <small>{key===s.today?"Today":names[i]} · {key.slice(5)}</small>
    <button className="schedule-link" disabled={!!done[key]} onClick={launch}>{done[key]||title+" →"}</button>
    <button aria-pressed={!!done[key]} disabled={busy} onClick={()=>update({done:{...done,[key]:done[key]?"":title}})}>{done[key]?"✓ Done":"Mark done"}</button>
   </article>
 }
 return <div className="paper-intro"><small>{exam}</small><h1>Study planner</h1>
 <section><Ace mood="study"/><h2>{target&&target<=s.today?"Choose your next exam date":"Your study days"}</h2>
 <p>{target?"Exam · "+target:"Set your exam date or plan a week at a time."} Completed tasks stay in your calendar.</p>
 <div className="line">{names.map((n,i)=><button key={n} aria-pressed={days.includes(i)} disabled={busy||days.length===1&&days.includes(i)} onClick={()=>update({days:days.includes(i)?days.filter(d=>d!==i):[...days,i]})}>{n}</button>)}</div>
 <div className="line"><button onClick={()=>go("settings")}>Plan settings</button><button disabled={busy} onClick={()=>update({variant:(data.variant||0)+1})}>Regenerate plan</button></div></section>
 <div className="line"><button aria-label="Previous week" onClick={()=>shift(week-1)}>←</button><b>Week of {date(start)}</b><button aria-label="Next week" onClick={()=>shift(week+1)}>→</button></div>
 {error&&<p role="alert">{error}</p>}
 {names.map((_,i)=>task(i))}
 <small>Checking off a task updates your plan. XP comes from the activity itself.</small>
 </div>
}
