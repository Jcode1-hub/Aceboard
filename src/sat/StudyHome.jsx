import React,{useState,useEffect,useRef} from "react";
import Ace from "../platform/AceMascot.jsx";
import {LESSONS} from "../learning/catalog.js";
import {checks} from "../learning/practiceBank.js";
import {library} from "./diagnostic.js";
import "./studyHome.css";

export function useActivity(s){
 const [note,set]=useState(null),chain=useRef(Promise.resolve());
 const latest=useRef(s);
 latest.current=s;
 function award(data){
   if(data.responses&&!data.responses.length)return;
   const key=s.key;
   chain.current=chain.current.then(async()=>{
     if(key!==latest.current.key)return;
     try{
       const {result}=await s.run({action:"activity",...data});
       if(key===latest.current.key&&result.xp)set({xp:result.xp,key});
     }catch{if(key===latest.current.key)set({retry:data,key})}
   });
 }
 useEffect(()=>{
   function receive(e){award(e.detail)}
   window.addEventListener("ace-study-credit",receive);
   return ()=>window.removeEventListener("ace-study-credit",receive);
 },[s.key]);
 useEffect(()=>{
   if(!note||note.retry)return;
   const timer=setTimeout(()=>set(null),2400);
   return ()=>clearTimeout(timer);
 },[note]);
 return [award,note?.key===s.key&&<div className="xp-receipt" role="status">{note.retry?
   <><button onClick={()=>{set(null);award(note.retry)}}>XP didn’t sync · Retry</button><button aria-label="Dismiss" onClick={()=>set(null)}>×</button></>:
   <>⚡ +{note.xp} XP</>}</div>];
}

export function QuickBank({exam,award}){
 const [subject,choose]=useState(""),[index,move]=useState(0),[answer,pick]=useState(null);
 const all=checks.filter(q=>q.exam===exam),list=all.filter(q=>!subject||subject===q.subject),q=list[index];
 if(!q)return null;
 return <section className="quick-check">
   <div className="line"><b>Lesson checks · {index+1}/{list.length}</b>
   <select aria-label="Choose subject" value={subject} onChange={e=>{choose(e.target.value);move(0);pick(null)}}>
     <option value="">All subjects</option>{[...new Set(all.map(q=>q.subject))].map(t=><option key={t}>{t}</option>)}
   </select></div>
   <p>{q.subject} · 4 XP on your first correct answer</p>
   <h3>{q.question}</h3>
   {q.options.map((option,i)=><button key={i} disabled={answer!==null}
     className={answer===null?"":q.answer===i?"right":answer===i?"wrong":""}
     onClick={()=>{pick(i);if(i===q.answer)award({responses:[[q.id,i]]})}}>{'ABCD'[i]}　{option}</button>)}
   {answer!==null&&<div role="status"><p><b>{answer===q.answer?"Correct.":"Answer "+'ABCD'[q.answer]+"."}</b> {q.explanation}</p>
     <button onClick={()=>{move((index+1)%list.length);pick(null)}}>{index+1===list.length?"Start again":"Next question →"}</button></div>}
 </section>;
}

function QuestIcon({type}){
 return <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
 {type==="lessons"?<><path fill="#6f52ee" d="M4 9q8-3 16 2 8-5 16-2v23q-8-3-16 2-8-5-16-2Z"/><path fill="#c9baff" d="M7 5q6-2 12 2v22q-6-4-12-2Z"/><path fill="#a693ff" d="M33 5q-6-2-12 2v22q6-4 12-2Z"/></>:
 type==="questions"?<><circle cx="18" cy="22" r="16" fill="#ff6178"/><circle cx="18" cy="22" r="10" fill="none" stroke="white" strokeWidth="4"/><path d="M18 22 34 6" stroke="#203357" strokeWidth="3"/><path fill="#489ffa" d="m26 14 1-8 8-5-1 5 5-1-5 8Z"/></>:
 <path fill="#ffbd28" stroke="#ed9413" strokeLinejoin="round" strokeWidth="2" d="M22 3 7 23h11l-2 14 17-22H22l5-12Z"/>}
 </svg>
}
export function StudyHome({s,exam,name,account,plan,prep,focus,current,open,session,resume,go}){
 const sat=exam==="SAT",daily=s.daily||{};
 const subjects=account.targets?.[exam]?.subjects||[];
 const available=LESSONS.filter(l=>l.exam===exam);
 const selected=available.filter(l=>subjects.includes(l.subject));
 const path=selected.length?selected:available;
 const done=l=>prep?.progress?.[l.id]?.completedAt||s.learned?.includes(l.id);
 const next=path.find(l=>!done(l));
 const questList=[["lessons","Finish a new lesson",1,"learn"],["questions","Get three new answers right",3,"bank"],["drills","Earn XP in a drill",1,"practice"]];
 const complete=questList.filter(([key,,target])=>daily[key]>=target).length;
 const active=session?"Continue your session":focus?library.get(focus.lesson)?.title:current?"Sharpen your skills":"SAT Practice Test 1";
 const learn=l=>prep?.openLesson?prep.openLesson(l):go("learn");
 const start=()=>sat?session?resume():focus?open(focus.lesson):go(current?"bank":"full"):next?learn(next):go("practice");
 return <section className="journey">
   <div className="journey-intro"><div><small>{exam} · Preparation plan</small><h1>Welcome back, <em>{name.split(" ")[0]}</em></h1></div>
   <button onClick={()=>go("settings")}>{[plan.target&&"Target "+plan.target,plan.date].filter(Boolean).join(" · ")||"Set your goal"} ↗</button></div>
   <div className="journey-grid">
    <article className="launch">
      <svg viewBox="0 0 480 300" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 300 Q78 228 175 265 T371 208 Q448 141 351 115 C266 105 312 210 412 104 L515 -7" fill="none" stroke="#a9daff" strokeOpacity=".55" strokeDasharray="6 7" strokeWidth="2"/><path d="M410 70l4 12 12 4-12 4-4 12-4-12-12-4 12-4ZM290 38l3 8 8 3-8 3-3 8-3-8-8-3 8-3ZM324 215l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" fill="#ffda64"/></svg>
      <Ace className="journey-ace"/>
      <small>{sat?session?"In progress":focus?"From your results":"SAT · Practice beta":next?next.subject:"Revision"}</small>
      <h2>{sat?active:next?.topic||"Keep your streak going"}</h2>
      <p>{sat?session?"Your answers are saved. Pick up where you left off.":focus?focus.correct+" of "+focus.total+" correct. Review the method, then try it again.":current?"Revisit a question or pick another skill.":"98 questions across four timed modules. Discover what to study next.":next?.title||"Take a five-question drill and review your answers."}</p>
      <button onClick={start}>{sat?session?"Resume":focus?"Open lesson":current?"Question bank":"View test":next?"Start lesson":"Start drill"} <span>→</span></button>
    </article>
    <aside className="quest-list">
      <div><h2>Daily quests</h2><b>{s.offline?"Offline":s.loading?"…":complete+" / 3"}</b></div>
      {questList.map(([key,text,goal,area])=>{
        const count=Math.min(daily[key]||0,goal);
        return <button key={key} onClick={()=>go(area)}><QuestIcon type={key}/><span>{text}<progress value={count} max={goal}/></span>
          <b>{s.offline||s.loading?"—":count===goal?"✓":count+"/"+goal}</b></button>
      })}
    </aside>
   </div>
   <p className="journey-tip">Earn 10 XP per new lesson and 4 XP per new correct answer. Repeats count once.</p>
   {!sat&&path.length>0&&<div className="trail">
    <div><h2>Your learning path</h2><span>{path.filter(done).length} of {path.length} lessons</span></div>
    {path.map((l,i)=><button key={l.id} className={done(l)?"cleared":l===next?"next":""} onClick={()=>learn(l)}>
      <b>{done(l)?"✓":l===next?"★":i+1}</b><span><small>{l.subject}</small>{l.topic}</span>{l===next&&<Ace/>}</button>)}
    <button onClick={()=>go("bank")}><b>⚑</b><span><small>Checkpoint</small>Question bank</span></button>
   </div>}
 </section>
}
