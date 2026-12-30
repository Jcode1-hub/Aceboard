import {estimateSAT} from "./scoring.js";
import Ace from "../platform/AceMascot.jsx";
import React,{useState} from "react";
import {report,library} from "./diagnostic.js";
import Working from "./Working.jsx";

export const percentage=row=>Math.round(100*row.accuracy)+"%";
export function Breakdown({items,lesson}) {
  return items.map(row=><div key={row.name} className="measure">
    {lesson?<button onClick={()=>lesson(row.lesson)}>{row.name} ↗</button>:<span>{row.name}</span>}
    <meter aria-label={row.name} max={row.total} value={row.correct}/>
    <strong>{row.correct}/{row.total} · {percentage(row)}</strong>
  </div>);
}
function ReviewItem({row,attempt,lesson,uid,bookmarks,toggle,retry}) {
  const {q,answer,state}=row;
  const [show,set]=useState(false);
  const format=v=>q.options?q.options[v]:v;
  const time=attempt.spent?.[q.id];
  return <details className="response" onToggle={e=>set(e.currentTarget.open)}>
    <summary><span className={state==="Correct"?"good":"bad"}>{state}</span> · {q.skill} · Q{attempt.questionIds.indexOf(q.id)+1} {attempt.markedQuestionIds.includes(q.id)?"⚑":""}</summary>
    {show&&<>
      <small>{q.difficulty}{time!=null?" · "+Math.round(time/1000)+"s on screen":""}</small>
      <p className="passage">{q.passage}</p>
      {q.imageUrl&&<img src={q.imageUrl} alt={q.imageAlt}/>}
      <h3>{q.question}</h3>
      {q.options&&<ol type="A">{q.options.map(o=><li key={o}>{o}</li>)}</ol>}
      <p>Your answer · {state==="Skipped"?"No response":format(answer)}</p>
      <strong>Correct answer · {format(q.answer)}</strong><p>{q.explanation}</p>
      {attempt.notesByQuestion?.[q.id]&&<p>Notes · {attempt.notesByQuestion[q.id]}</p>}
      <div className="line"><button onClick={()=>lesson(q.lessonId)}>Study {q.skill} →</button>
        <button onClick={()=>toggle(q.id)}>{bookmarks.includes(q.id)?"Remove bookmark":"Save question"}</button>
        <button onClick={()=>retry([q.id])}>Retry</button></div>
      <details><summary>My scratch work</summary><Working page={uid+":"+attempt.attemptId+":"+q.id}/></details>
    </>}
  </details>;
}
export default function Results({attempt,bank,practice,lesson,go,...actions}){
  const [filter,set]=useState("All");
  const {total,rows,subjects,domains,skills,difficulties,weak,strong}=report(attempt,bank);
  const scores=estimateSAT(attempt,subjects);
  const first=weak.find(item=>item.total>item.skipped)||weak[0];
  return <>
    <div className="line"><Ace mood={total.correct/total.total>=.8?"joy":"study"}/><div className="kicker">{scores?"Full-length test · AceBoard practice estimate":"Skill practice"}</div></div>
    {scores?<div className="score-report">
      <div><small>Total score</small><h1>{scores.total} <em>/ 1600</em></h1></div>
      {[["Reading and Writing",scores.rwScore],["Math",scores.mathScore]].map(([label,value])=>{
        const section=subjects.find(s=>s.name===label);
        return <div key={label}><small>{label}</small><strong>{value} <span>/ 800</span></strong>
          <div className="score-track"><i style={{width:value/8+"%"}}/></div>
          <small>{section.correct}/{section.total} correct · {percentage(section)}</small></div>
      })}
    </div>:<h1>{total.correct} of {total.total} correct <em>{percentage(total)}</em></h1>}
    {scores&&<p>Estimated from section accuracy using AceBoard’s practice curve. College Board scoring may differ.</p>}
    <p>{total.correct} correct · {total.total-total.correct-total.skipped} incorrect · {total.skipped} skipped · {percentage(total)} accuracy</p>
    {!scores&&<Breakdown items={subjects}/>}
    {first&&<div className="example">
      <small>Next lesson · {first.correct}/{first.total} correct</small>
      <h2>{first.name}</h2><p>{library.get(first.lesson).title}</p>
      <div className="line"><button className="solid" onClick={()=>lesson(first.lesson)}>Open lesson →</button>
      <button onClick={()=>practice(first.lesson)}>Practise this skill</button></div>
    </div>}
    {strong.length>0&&<p>Strongest skills on this attempt · {strong.map(s=>s.name).join(", ")}.</p>}
    <button onClick={()=>go("analytics")}>Track progress →</button>
    <h2>Accuracy breakdown</h2>
    {[["Domains",domains],["Skills",skills],["Difficulty",difficulties]].map(([title,items])=><details key={title} open={title==="Domains"}>
      <summary>{title}</summary><Breakdown items={items} lesson={title==="Skills"?lesson:null}/>
    </details>)}
    <h2>Review answers</h2>
    <div className="line">{["All","Incorrect","Skipped","Correct","Flagged"].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>set(f)}>{f}</button>)}</div>
    {rows.filter(r=>filter==="All"||r.state===filter||filter==="Flagged"&&attempt.markedQuestionIds.includes(r.q.id)).map(row=>
      <ReviewItem key={row.q.id} {...actions} row={row} attempt={attempt} lesson={lesson}/>)}
    {!rows.some(r=>filter==="All"||r.state===filter||filter==="Flagged"&&attempt.markedQuestionIds.includes(r.q.id))&&<p>No questions in this group.</p>}
  </>
}
