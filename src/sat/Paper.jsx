import React,{useState} from "react";
import {checks} from "../learning/practiceBank.js";
import {startSession,resumeSession} from "../jamb/engine.js";
import Room from "../jamb/Room.jsx";
import Ace from "../platform/AceMascot.jsx";
import "../jamb/jamb.css";
import "./paper.css";

export default function Paper({exam,account,user,bookmarks,toggle,award,go}){
 const key="ace.paper.v1:"+user.uid+":"+exam;
 const pool=checks.filter(q=>q.exam===exam);
 const [mode,choose]=useState("Practice"),[subject,select]=useState(""),[inside,enter]=useState(false);
 const [failed,warn]=useState(false),[report,show]=useState(null);
 const [session,update]=useState(()=>{
   try{const old=JSON.parse(localStorage.getItem(key));return old?.ids.every(id=>pool.some(q=>q.id===id))?old:null}catch{return null}
 });
 const list=pool.filter(q=>!subject||subject===q.subject);
 const items=session?session.ids.map(id=>pool.find(q=>q.id===id)):list;
 function save(value){
   try{localStorage.setItem(key,JSON.stringify(value));update(value);warn(false);return true}
   catch{warn(true);return false}
 }
 function begin(){
   const next=session?resumeSession(session,Date.now()):startSession(list,Date.now(),true,{mode,duration:60*list.length});
   if(save({...next,year:exam}))enter(true);
 }
 function finish(record){
   award({responses:record.ids.flatMap((id,i)=>record.answers[i]==null?[]:[[id,record.answers[i]]])});
   show({...record,items});enter(false);save(null);
 }
 if(inside&&session)return <Room {...{session,items,failed,save,finish,bookmarks,toggle}} preferences={account} uid={user.uid} name={account.name} exit={()=>enter(false)}/>;
 if(report)return <div className="paper-intro">
  <small>{exam} · Objective practice</small><h1>{report.items.filter((q,i)=>report.answers[i]===q.answer).length} / {report.items.length} correct</h1>
  <div className="line"><button onClick={()=>show(null)}>New set</button><button onClick={()=>go("analytics")}>View Stats →</button></div>
  {report.mode!=="Mock"&&report.items.map((q,i)=><section key={q.id}><b>{i+1}. {q.question}</b>
    <p>Your answer · {q.options[report.answers[i]]??"Skipped"}</p><strong>Correct · {q.options[q.answer]}</strong><p>{q.explanation}</p></section>)}
 </div>;
 return <div className="paper-intro">
  <small>{exam==="WAEC"?"WAEC · WASSCE":"NECO · SSCE"} / AceBoard starter set</small>
  <h1>Objective practice</h1>
  {failed&&<p role="alert">Couldn’t save on this device. Check your available storage.</p>}
  {session?<section><h2>{session.mode} in progress</h2><p>{Object.keys(session.answers).length} of {items.length} answered</p>
    <button className="solid" onClick={begin}>Resume →</button> <button onClick={()=>{if(confirm("Discard your unfinished answers?"))save(null)}}>Discard</button></section>:<>
    <section><h2>Choose your set</h2>
    <select aria-label="Subject" value={subject} onChange={e=>select(e.target.value)}><option value="">All subjects · mixed revision</option>
      {[...new Set(pool.map(q=>q.subject))].map(t=><option key={t}>{t}</option>)}</select>
    <div className="line">{["Practice","Mock","Study"].map(m=><button key={m} aria-pressed={mode===m} onClick={()=>choose(m)}>{m}</button>)}</div>
    <p>{list.length} question{list.length===1?"":"s"} · {mode==="Study"?"Untimed, with immediate feedback":list.length+" min · "+(mode==="Mock"?"Score only after submission":"Review answers after submission")}</p>
    </section>
    <section><Ace mood="study"/><h2>Instructions</h2>
     <p>Read each question and select one answer from A to D. Use the numbered grid to revisit questions before submitting. {mode==="Study"?"In Study mode your first choice is final.":"You can change an answer by choosing another option."}</p>
     <div className="sample-row"><b>Example · Which number is even?</b>
       <div>{[3,5,8,9].map((v,i)=><span key={v}><i className={i===2?"shade":""}>{"ABCD"[i]}</i> {v}</span>)}</div>
       <small>Choose C because 8 divides evenly by 2. The filled circle shows your answer.</small></div>
     <p>This short set uses the same questions as your lesson checks. Repeat answers earn no extra XP.</p>
     <button className="solid" onClick={begin}>Start {mode.toLowerCase()} →</button>
    </section>
  </>}
 </div>
}
