import React,{useState} from "react";
import {short,clock,elapsed,distribution} from "./engine.js";
import Ace from "../platform/AceMascot.jsx";
import "./analysis.css";

const palette=["var(--accent)","var(--jade)","#db7513","#ba69d2"];
const round=n=>Math.round(n*10)/10;
export function ScorePanel({session,subjects,total,score,name,first,goal}){
 const seconds=elapsed(session),full=!session.practice;
 const marks=full?score:total.correct;
 const speed=seconds?round(60*marks/seconds):null;
 const used=session.duration?Math.round(100*seconds/session.duration):null;
 const pace=session.duration&&speed!=null?Math.round(100*marks*session.duration/(seconds*(full?400:total.total))):null;
 const metrics=[
   [full?score+" / 400":total.score+"%",full?"Estimated score":"Accuracy",full?Math.round(score/4):total.score],
   [clock(seconds),"Time spent",used],
   [speed??"—",full?"Marks / min":"Correct / min",pace]
 ];
 return <>
 <div className="metrics result-dials">{metrics.map(([value,label,amount],i)=><div key={label}>
   <small>{label}</small><b>{value}</b>
   {amount!=null&&<span className="dial" style={{"--filled":Math.min(100,amount)+"%","--tone":palette[i]}}><span>{amount}%</span></span>}
 </div>)}</div>
 <p>{total.correct} correct · {total.wrong} wrong · {total.skipped} skipped</p>
 {full&&first&&<aside className="score-coach"><Ace mood="study"/><div><b>Ace · Your first full test</b><p>This is a practice estimate. JAMB scales its own results, so your official score can differ. Start with the subject where you dropped the most marks.</p></div></aside>}
 {full&&Number(goal)>0&&<p>Target {goal} · {score>=goal?"Target reached":(goal-score)+" points to go"}</p>}
 <details className="score-method"><summary>How is this calculated?</summary>
 {full?<><p>We divide correct answers by all questions in each subject, multiply by 100 and round to the nearest whole mark. Skips earn zero. JAMB uses its own scoring process.</p>
 {subjects.map(s=><small key={s.name}>{short(s.name)} · {s.correct} ÷ {s.total} × 100 ≈ {s.score}</small>)}
 <b>{subjects.map(s=>s.score).join(" + ")} = {score} / 400</b></>:<p>Accuracy includes skips. You got {total.correct} out of {total.total} right. Only a full timed UTME paper gets a score out of 400.</p>}
 <p>Time excludes saved pauses. Speed counts {full?"marks":"correct answers"} per minute.{session.duration?" The speed ring compares that rate with the pace for full marks in the time you chose. It can pass 100%.":""}</p></details>
 <h3>Examination details</h3><dl className="slip">
 {Object.entries({"Username":session.candidate||name,"Subjects":subjects.map(s=>s.name).join(", "),"Submitted":new Date(session.submitted).toLocaleString("en-GB"),"Time limit":session.end==null?"Untimed":clock(session.duration||7200)}).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
 </>
}

export function Trend({lines,xTitle,yTitle,max}){
 const [point,show]=useState(null);
 const size=Math.max(...lines.map(s=>s.values.length));
 if(!size)return null;
 const x=i=>size===1?260:46+420*i/(size-1),y=v=>172-150*v/max;
 const ticks=Array.from({length:Math.min(size,7)},(_,k)=>Math.round(k*(size-1)/Math.max(1,Math.min(size,7)-1)));
 const visible=point!=null&&point<size?point:size-1;
 const label=i=>lines.filter(s=>s.values[i]!=null).map(s=>s.name+" "+s.values[i]).join(" · ");
 return <figure className="score-plot">
  <figcaption>{yTitle}</figcaption>
  <svg viewBox="0 0 490 210" role="img" aria-label={yTitle+" by "+xTitle}>
   {[0,1,2,3,4].map(i=><g key={i}><path d={"M46 "+y(i*max/4)+"h420"} stroke="var(--line)" strokeDasharray="4 3"/><text x="36" y={y(i*max/4)+5} textAnchor="end">{i*max/4}</text></g>)}
   {ticks.map(i=><text key={i} x={x(i)} y="197" textAnchor="middle">{i+1}</text>)}
   {lines.map(({name,values},k)=><g key={name} stroke={palette[k%4]} fill={palette[k%4]}>
    <path fill="none" strokeWidth="2.2" d={values.map((v,i)=>v==null?"":(values[i-1]==null?"M":"L")+x(i)+" "+y(v)).join(" ")}/>
    {values.map((v,i)=>v==null?null:<circle key={i} cx={x(i)} cy={y(v)} r={i===visible?4:size>25?1.6:3}/>)}</g>)}
   <path d={"M"+x(visible)+" 15v157"} stroke="currentColor" opacity=".4" strokeDasharray="3 3"/>
   {Array.from({length:size},(_,i)=><rect key={i} fill="transparent" x={x(i)-210/Math.max(1,size-1)} y="5" width={420/Math.max(1,size-1)} height="175" onPointerEnter={()=>show(i)} onClick={()=>show(i)}/>)}
  </svg>
  <b>{xTitle}</b>
  {size>1&&<input type="range" min={1} max={size} value={visible+1} aria-label={xTitle} aria-valuetext={(visible+1)+" · "+label(visible)} onChange={e=>show(Number(e.target.value)-1)}/>}
  <div className="plot-legend"><strong>#{visible+1}</strong>{lines.map(({name,values},k)=><span key={name}><i style={{background:palette[k%4]}}/>{name} {values[visible]??"—"}</span>)}</div>
 </figure>
}

export function HistoryStats({data}){
 const [metric,pick]=useState("Total");
 const ordered=[...data].reverse();
 const subjects=[...new Set(ordered.flatMap(s=>s.subjects.map(r=>r.name)))];
 const full=ordered.filter(s=>!s.practice);
 const selected=!full.length&&metric==="Total"?"Accuracy":metric;
 const total=selected==="Total",accuracy=selected==="Accuracy";
 const attempts=total?full:ordered;
 const lines=total||accuracy?[{name:selected,values:attempts.map(a=>total?a.score:a.total.score)}]:
  [{name:short(selected),values:attempts.map(a=>a.subjects.find(s=>s.name===selected)?.score)}];
 const values=lines[0].values.filter(v=>v!=null);
 const stats=distribution(values);
 return <>
 <h3>Score trend</h3>
 <div className="controls">{[...(full.length?["Total"]:[]),"Accuracy",...subjects].map(s=><button key={s} aria-pressed={s===selected} onClick={()=>pick(s)}>{short(s)}</button>)}</div>
 <Trend key={selected} xTitle={total?"Full test number":"Session number"} max={total?400:100} yTitle={total?"Estimated score / 400":"Accuracy (%)"} lines={lines}/>
 <small>{total?"Full timed tests only.":"All sessions in date order. Gaps indicate a subject wasn’t taken."}</small>
 <dl className="slip">{Object.entries(stats).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
 <h3>Subject analysis</h3>
 <small>{data.length} sessions · {clock(data.reduce((n,s)=>n+elapsed(s),0))} total time</small>
 <div className="score-scroll" tabIndex={0}><table><thead><tr>{["Subject","Sittings","Answered","Mean %","Best %","Lowest %","Active time"].map(h=><th key={h}>{h}</th>)}</tr></thead>
 <tbody>{subjects.map(name=>{
   const rows=ordered.flatMap(s=>s.subjects.filter(r=>r.name===name));
   const stats=distribution(rows.map(s=>s.score));
   return <tr key={name}><th>{short(name)}</th><td>{rows.length}</td><td>{rows.reduce((n,r)=>n+r.total-r.skipped,0)}</td><td>{stats.Mean}</td><td>{stats.Highest}</td><td>{stats.Lowest}</td><td>{clock(rows.reduce((n,r)=>n+r.seconds,0))}</td></tr>
 })}</tbody></table></div></>
}
