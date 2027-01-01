import {Diagram} from "./QuestionText.jsx";
import {ScorePanel,Trend,HistoryStats} from "./Analysis.jsx";
import React,{useState} from "react";
import {summarize,clock,short,retryQueue,orderedItems} from "./engine.js";
import {Text} from "./Room.jsx";

export function resultName(s){return (s.year===2027?"Wounds to Wings · Model":s.year)+" · "+(s.mode||(s.practice?"Practice":"UTME"))}
export function Report({session,items,back,begin,name,first,goal}){
 const [subject,select]=useState(""),[filter,set]=useState("Missed");
 const {rows,subjects,total,score,topics}=summarize(session,items);
 const shown=rows.filter(r=>!subject||r.subject===subject),missed=retryQueue(shown);
 const peak=Math.max(1,...shown.map(r=>r.seconds));
 const times=subjects.filter(s=>!subject||s.name===subject).map(s=>({name:short(s.name),values:shown.filter(r=>r.subject===s.name).map(r=>r.seconds)}));
 return <div className="report">
 <button onClick={back}>← Back</button>
 <h2>{resultName(session)} · Result slip</h2>
 <ScorePanel {...{session,subjects,total,score,name,first,goal}}/>
 <h3>Subject breakdown</h3>
 {subjects.map(s=><div className="subject-score" key={s.name}><div><b>{s.name}</b><small>{s.correct}/{s.total} correct · {s.skipped} skipped · {clock(s.seconds)} active</small></div>
 <progress max="100" value={s.score}/><b>{s.score}/100</b></div>)}
 <h3>Time per question</h3>
 <div className="controls">{["",...subjects.map(s=>s.name)].map(s=><button key={s} aria-pressed={s===subject} onClick={()=>select(s)}>{short(s)||"All"}</button>)}</div>
 <Trend key={subject} xTitle="Question number" yTitle="Time spent (seconds)" max={Math.ceil(peak/4)*4} lines={times}/>
 <details><summary>Accuracy by topic</summary>
 {subjects.filter(s=>!subject||s.name===subject).map(s=><section key={s.name} className="topic-report">
   <h4>{s.name}<span>{s.correct}/{s.total} correct · {s.score}%</span></h4>
   {topics.filter(t=>t.subject===s.name).map(t=><div className="subject-score" key={t.name}>
     <span>{t.topic}</span><progress aria-label={t.name} value={t.score} max="100"/><b>{t.correct}/{t.total}</b>
   </div>)}
 </section>)}</details>
 {session.mode!=="Mock"&&<><h3>Review answers</h3>
 {missed.length>0&&begin&&<button className="primary" onClick={()=>begin(missed.slice(0,10),true)}>Retry {Math.min(missed.length,10)} missed →</button>}
 <div className="controls">{["Missed","Skipped","Flagged","All"].map(f=><button key={f} onClick={()=>set(f)} aria-pressed={filter===f}>{f}</button>)}</div>
 {shown.filter(q=>filter==="All"||filter==="Missed"&&!q.correct||filter==="Skipped"&&q.chosen==null||filter==="Flagged"&&q.flag).map(r=>
 <details key={r.id}><summary>{short(r.subject)} · {r.index-items.findIndex(x=>x.subject===r.subject)+1}　{r.correct?"Correct":r.chosen==null?"Skipped":"Incorrect"} · {r.seconds}s</summary>
 {r.passage&&<p><Text value={r.passage}/></p>}<small><Text value={r.instruction}/></small><Diagram question={r}/><p><Text value={r.question}/></p>
 {r.provenance?.attribution&&<small>{r.provenance.attribution}{r.answerStatus==="single-source"?" · Single-source answer key":""}</small>}
 {r.options.map((o,i)=><div key={i} style={{color:i===r.answer?"var(--jade)":"inherit"}}>{"ABCD"[i]}. <Text value={o}/> {i===r.chosen&&" · Your answer"} {i===r.answer&&" ✓"}</div>)}
 {r.explanation&&<p><Text value={r.explanation}/></p>}</details>)}</>}
 </div>
}
export function History({attempts,lookup,open}){
 const data=attempts.map(s=>({...s,...summarize(s,orderedItems(s,lookup))}));
 return <><h2>Test reports</h2>
 {!!data.length&&<HistoryStats data={data}/>}
 <h3>Result history</h3>
 {!data.length&&<p>Your first submission will show your scores, timing and corrections here.</p>}
 {data.map(s=><button className="study-row" key={s.start} onClick={()=>open(s)}><span>{resultName(s)}<small>{new Date(s.submitted).toLocaleString()} · {s.ids.length} questions</small></span><b>{s.practice?s.total.score+"%":s.score+"/400 est."} →</b></button>)}
 </>;
}
