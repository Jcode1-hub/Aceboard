import {Diagram} from "./QuestionText.jsx";
import {AceLoader} from "../StorageChoices.jsx";
import {openYear} from "./engine.js";
import React,{useEffect,useMemo,useState} from "react";
import {EXAM_LIST} from "../exams/registry.js";
import {selectedExamSubjects} from "../platform/personalization.js";
import PrepPath from "../platform/PrepPath.jsx";
import Room,{Text} from "./Room.jsx";
import {Report,History} from "./Report.jsx";
import {assemble,short,summarize} from "./engine.js";
import {startSession,retryQueue,byYear,orderedItems,resumeSession,clock} from "./engine.js";
import "./jamb.css";

import Ace from "../platform/AceMascot.jsx";
import Setup from "./Setup.jsx";
import {doc,getDoc,getDocFromServer} from "firebase/firestore";
import {auth,db} from "../firebaseClient.js";
import {readRelease} from "./firestoreBank.js";
import {readingSet} from "./reading.js";

const reviewId="c1f0e5615802cafc3f87a29d969251fcfc9cf8394f46f945ac66c5042c1c8f12";
let cache;
function loadRelease(uid,run){
 if(cache?.uid===uid&&cache.run===run&&cache.expires>Date.now())return cache.promise;
 const promise=readRelease(async path=>{
   if(auth.currentUser?.uid!==uid)throw Error("Session changed");
   const snapshot=await (run?getDocFromServer:getDoc)(doc(db,path));
   return snapshot.data();
 },run);
 cache={uid,run,promise,expires:Date.now()+300000};
 promise.catch(()=>{if(cache?.promise===promise)cache=null});
 return promise;
}
function icon(kind){
 const d={test:"M6 4h12v16H6zM9 8h6M9 12h6M9 16h3",practice:"M14 2 4 14h7l-1 8 10-13h-8z",flag:"M5 21V4q4-3 8 0t7 0v10q-4 3-8 0t-7 0",chart:"M5 19v-5m7 5V5m7 14V9",done:"m5 12 5 5L20 6"}[kind];
 return <svg width="30" height="30" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d={d}/></svg>
}
function load(key){
 try{return JSON.parse(localStorage.getItem(key))||{history:[]}}catch{return {history:[]}}
}
export default function Jamb(props){
 const {user,admin,preview,area}=props;
 const [reviewer,select]=useState(null);
 const run=admin&&reviewer===user.uid?reviewId:"";
 if(import.meta.env.DEV&&preview)return <JambRoom {...props}/>;
 return <>
   {admin&&(area==="full"||run)&&<div className="utme">
    <button className="back-link" onClick={()=>select(run?null:user.uid)}>{run?"← Return to student mode":"Open private JAMB review"}</button>
    {run&&<p>Private Firestore review · Includes single-source answers. Scores are provisional and saved separately on this device.</p>}
   </div>}
   <BankRoom {...props} key={user.uid+run} run={run}/>
 </>;
}
function BankRoom(props){
 const {user,prep,run,area}=props;
 const [saved,setSaved]=useState([]);
 const [release,setRelease]=useState(null),[attempt,retry]=useState(0);
 useEffect(()=>{
   let active=true;
   loadRelease(user.uid,run).then(rows=>{if(active)setRelease({uid:user.uid,rows})},
    ()=>{if(active)setRelease({uid:user.uid,error:true})});
   return ()=>{active=false};
 },[user.uid,run,attempt]);
 const merged=useMemo(()=>{
   if(!release?.rows?.length||release.uid!==user.uid)return prep;
   const items=new Map([...prep.eligible,...release.rows].map(q=>[q.id,q]));
   return {...prep,eligible:[...items.values()]};
 },[prep,release,user.uid]);
 if(release?.uid!==user.uid)return <AceLoader area={area}/>;
 if(release.error)return <div className="utme" role="alert">We couldn’t load your questions. Your saved test is still on this device. <button className="primary" onClick={()=>{setRelease(null);retry(n=>n+1)}}>Try again</button></div>;
 if(run)return <JambRoom {...props} user={{...user,uid:"jamb-preview-"+user.uid+"-"+run}} preview
  prep={{review:release.rows}} bookmarks={saved} toggle={id=>setSaved(ids=>ids.includes(id)?ids.filter(x=>x!==id):[...ids,id])}/>;
 return <JambRoom {...props} prep={merged}/>;
}
function JambRoom({award,prep,user,account,area,go,bookmarks,toggle,preview,children}){
 const subjects=selectedExamSubjects(account,"JAMB",EXAM_LIST),goal=account.preparation?.JAMB||{};
 const pool=useMemo(()=>{
   const papers=preview?prep.review:prep.eligible.filter(q=>q.exam==="JAMB"&&openYear(q.year)&&q.questionType==="mcq"&&(!q.assets?.length||q.image)).map(q=>({...q,question:q.question||q.stem}));
   return [...papers,...readingSet];
 },[prep,preview]);
 const years=useMemo(()=>byYear(pool),[pool]);
 const paper=assemble(pool,subjects)[0];
 const lookup=new Map(pool.map(q=>[q.id,q]));
 const key="aceboard:jamb:v1:"+user.uid;
 const [store,update]=useState(()=>load(key)),[inside,enter]=useState(false),[report,show]=useState(null);
 const [firstResult,showFirst]=useState(null);
 const [failed,warn]=useState(false),[query,search]=useState(""),[subject,pick]=useState("");
 const valid=s=>s?.ids?.length&&s.ids.every(id=>lookup.has(id));
 const current=valid(store.current)?store.current:null;
 const attempts=store.history.filter(valid),tests=attempts.filter(s=>!s.practice&&s.mode!=="Mock"&&s.ids.every(id=>subjects.includes(lookup.get(id).subject)));
 const latest=tests[0],items=s=>orderedItems(s,lookup);
 const rows=latest?summarize(latest,items(latest)).rows:[];
 const mastered=new Set(attempts.filter(s=>s.practice&&s.mode!=="Mock"&&s.start>=latest?.submitted).flatMap(s=>items(s).filter((q,i)=>s.answers[i]===q.answer).map(q=>q.id)));
 const retry=retryQueue(rows,mastered);
 function persist(data){
   try{localStorage.setItem(key,JSON.stringify(data));warn(false);update(data);return true}catch{warn(true);if(!data.current?.pausedAt)update(data);return false}
 }
 function save(session){return persist({...store,current:session})}
 function open(s){show(s);window.scrollTo(0,0)}
 function finish(s){
   if(!preview)award?.({responses:s.ids.flatMap((id,i)=>Number.isInteger(s.answers[i])?[[id,s.order?.[i]?.[s.answers[i]]??s.answers[i]]]:[])});
   showFirst(!s.practice&&!store.history.some(a=>!a.practice)?s.start:null);
   persist({current:null,history:[s,...store.history.filter(t=>t.start!==s.start)].slice(0,60)});
   enter(false);open(s);
 }
 useEffect(()=>{
   if(!inside&&current&&!current.pausedAt&&current.end!=null&&Date.now()>=current.end)finish({...current,submitted:current.end});
 },[current?.start,inside]);
 function begin(list,practice=false,settings){
   if(store.current||!list.length)return;
   const grouped=[...new Set(list.map(q=>q.subject))].flatMap(s=>list.filter(q=>q.subject===s).map(q=>lookup.get(q.id)));
   save({...startSession(grouped,Date.now(),practice,settings),candidate:account.name||user.displayName||"Student"});enter(true);
 }
 function resumeNow(){
   const next=resumeSession(current,Date.now());
   if(next.end!=null&&Date.now()>=next.end){finish({...next,submitted:next.end});return}
   save(next);enter(true);
 }
 const paused=current?.pausedAt&&current.end!=null?" · "+clock(Math.ceil((current.end-current.pausedAt)/1000))+" left":"";
 const resume=current&&<button className="lead" onClick={resumeNow}>Resume {current.year} {current.mode||"Practice"} · {Object.keys(current.answers).length}/{current.ids.length} answered{paused} <span>→</span></button>;
 function content(){
  if(report)return <>{resume}<Report name={account.name||user.displayName||"Student"} first={firstResult===report.start} goal={goal.target} session={report} items={items(report)} back={()=>{showFirst(null);open(null)}} begin={current?null:begin}/></>;
  if(area==="analytics")return <>{resume}<History {...{attempts,lookup,open}}/>{!preview&&<details><summary>Other practice activity</summary>{children}</details>}</>;
  if(area==="saved"||area==="practice"){
    const saved=area==="saved";
    const bank=pool.filter(q=>saved?bookmarks.includes(q.id):subjects.includes(q.subject));
    const filtered=bank.filter(q=>(!subject||q.subject===subject)&&[q.year,q.question,q.topic].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
    return <>{resume}<h1>{saved?"Saved questions":"Question bank"}</h1>
    {bank.length>0&&<><div className="controls"><input aria-label="Search questions" placeholder="Search topic, year or question" value={query} onChange={e=>search(e.target.value)}/>
    <select aria-label="Filter subject" value={subject} onChange={e=>pick(e.target.value)}><option value="">All subjects</option>{[...new Set(bank.map(q=>q.subject))].map(s=><option key={s}>{s}</option>)}</select></div>
    <p>{filtered.length} questions</p>
    {!!filtered.length&&!current&&<button className="primary" onClick={()=>begin(filtered.slice(0,10),true)}>Practise {Math.min(10,filtered.length)} →</button>}
    {filtered.slice(0,30).map(q=><details key={q.id}><summary>{short(q.subject)} · {q.year} · {q.topic||"General"}</summary>
    <small><Text value={q.instruction}/></small><Diagram question={q}/><p><Text value={q.question}/></p><button disabled={!!current} onClick={()=>begin([q],true)}>Try question</button> <button onClick={()=>toggle(q.id)}>{bookmarks.includes(q.id)?"Remove bookmark":"Save"}</button></details>)}</>}
    {saved&&!bank.length&&preview&&<p>Use the star in the test room to save a question here.</p>}
    {!preview&&(saved?children:<PrepPath {...prep} practice exam="JAMB" account={account} go={go}/>)}</>
  }
  const date=goal.date?new Date(goal.date+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"Set exam date";
  if(area==="full")return <Setup years={years} preferred={subjects} uid={user.uid} start={begin} {...{resume,preview,go}}/>;
  const ready=subjects.length===4;
  const act=()=>current?resumeNow():retry.length?begin(retry.slice(0,10),true):go("full");
  const next=current?"Resume "+current.year+paused:!paper?"Choose a year and subjects":retry.length?"Practise "+Math.min(10,retry.length)+" missed questions":(latest?"Retake ":"Start ")+paper.year+" · Full-length test";
  return <div className="journey">
   <div className="kicker">JAMB · UTME</div><h1>Preparation <em>plan</em></h1>
   <button className="lead" onClick={act}>{icon(current||retry.length?"practice":"test")}{next}<span>→</span></button>
   <div className="plan-meta"><button onClick={()=>go("settings")}>{icon("flag")}{goal.target||"Target"}</button><button onClick={()=>go("settings")}>{date}</button><button onClick={()=>go("analytics")}>{icon("chart")}Progress</button></div>
   <div className="trail">
   <svg className="trail-line" viewBox="0 0 300 540" preserveAspectRatio="none" aria-hidden="true"><path d="M150 46 C150 118 66 100 66 182 S233 217 233 320 S150 388 150 497" fill="none" stroke="currentColor" strokeWidth="5" strokeDasharray="5 10" strokeLinecap="round"/></svg>
   <div className="stage one"><button onClick={()=>go("settings")} className={"badge "+(ready?"done":"live")}>{icon(ready?"done":"flag")}</button><b>{ready?"Subjects selected":"Choose subjects"}</b>
   <small>{ready?subjects.map(short).join(" · "):"English + 3 electives"}</small></div>
   <div className="stage two"><Ace className="path-ace" mood={latest?"joy":current?"fire":"wink"}/><button className={"badge "+(latest?"done":"live")} onClick={()=>current?resumeNow():go("full")}>{icon(latest?"done":"test")}</button>
   <b>{paper?.year} Full-length test</b><small>{paper?"Choose subjects and mode":"Explore years and subjects"}</small></div>
   <div className="stage three"><button className={"badge "+(latest?(retry.length?"live":"done"):"")} disabled={!latest} onClick={act}>{icon(latest&&!retry.length?"done":"practice")}</button>
   <b>Targeted practice</b><small>{latest?(retry.length?retry.length+" to revisit":"All caught up"):"Unlocks after your test"}</small></div>
   <div className="stage four"><button className={"badge "+(latest?"live":"")} onClick={()=>go("analytics")}>{icon("chart")}</button><b>Check your progress</b><small>{latest?"See your result slip":"Review your score and timing"}</small></div>
   </div>
   {latest&&<button className="study-row" onClick={()=>open(latest)}>View {latest.year} results →</button>}
   {!preview&&<div className="controls"><button onClick={()=>go("challenges")}>Challenges</button><button onClick={()=>go("leaderboard")}>Leaderboard</button><button onClick={()=>go("learn")}>JAMB lessons</button></div>}
   </div>
 }
 return <div className="utme">{import.meta.env.DEV&&preview&&preview!==true&&pool[0]?.answerStatus&&!inside&&<small>Private Firestore snapshot · {prep.review.length.toLocaleString()} questions · Includes single-source keys. Scores are provisional.</small>}
 {failed&&<p role="alert">Couldn’t save on this device. Keep this tab open.</p>}
 {store.current&&!current?<p role="alert">Your saved paper isn’t available in this set. Your answers are still saved.</p>:inside&&current?<Room preferences={account} failed={failed} session={current} items={items(current)} {...{save,finish,bookmarks,toggle}} uid={user.uid} name={account.name||"Student"} exit={()=>{enter(false);open(null)}}/>:content()}</div>
}
