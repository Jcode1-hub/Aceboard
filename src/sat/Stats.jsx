import React,{useState} from "react";
import {skills,day,date,tiers} from "../../functions/league.mjs";
import {report,library} from "./diagnostic.js";
import {estimateSAT} from "./scoring.js";
import {LESSONS} from "../learning/catalog.js";
import {Breakdown} from "./Results.jsx";
import "./stats.css";

const duration=ms=>ms<60000?Math.round(ms/1000)+"s":Math.floor(ms/3600000)+"h "+Math.floor(ms/60000)%60+"m";
const ratio=({total,correct})=>total?Math.round(100*correct/total)+"%":"—";
const labels=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function Heatmap({s,legacy}){
 const [older,pick]=useState(false);
 const end=Date.parse(s.today),start=end-364*day,first=start-new Date(start).getUTCDay()*day;
 const cells=Array.from({length:371},(_,i)=>{
   const t=first+day*i,key=date(t),record=s.activity?.[key];
   const count=older?legacy[key]?.total||0:(record?.questions?.total||0)+(record?.drills?.total??(s.days[key]||0)*5);
   return {t,key,count:Math.max(0,count),valid:t>=start&&t<=end};
 });
 const active=cells.filter(c=>c.valid&&c.count>0);
 return <section>
   <div className="line"><h2>Practice activity</h2>
    <button aria-pressed={!older} onClick={()=>pick(false)}>{s.exam}</button>
    <button aria-pressed={older} onClick={()=>pick(true)}>Earlier activity · all exams</button>
   </div>
   <p>{active.reduce((n,c)=>n+c.count,0).toLocaleString()} answers · {active.length} active days in the past year</p>
   <div className="map-scroll" ref={el=>{if(el)el.scrollLeft=el.scrollWidth}}>
    <div className="heat-grid">
    {cells.map(({key,t,count,valid},i)=><span key={key} style={{gridColumn:1+Math.floor(i/7),gridRow:i%7+1}} className={valid?"heat":""} data-count={!count?0:count<5?1:count<10?2:count<25?3:4} title={valid?key+" · "+count+" answers":undefined}>
      {i%7===0&&new Date(t).getUTCDate()<=7&&i<357&&<small>{labels[new Date(t).getUTCMonth()]}</small>}
    </span>)}
    </div>
   </div>
   <div className="heat-key"><small>Less</small>{[0,1,2,3,4].map(n=><i key={n} className="heat" data-count={n}/>)}<small>More</small></div>
   <small>{older?"AceBoard v1 and legacy quiz history. These records don’t distinguish exams.":"First answers in the bank and tests, plus drill answers. Earlier scored drills count as five answers each."}</small>
 </section>
}
function Chart({values,format,from,to}){
 const max=Math.max(...values,1);
 return <><div className="stat-bars">{values.map((n,i)=><span key={i} title={format(n,i)} style={{height:n?Math.max(5,n/max*100)+"%":"2px"}}/>)}</div><div className="stat-ends"><small>{from}</small><small>{to}</small></div></>
}
function Tiles({values}){
 return <div className="stat-tiles">{values.map(([title,value])=><div key={title}><small>{title}</small><b>{value}</b></div>)}</div>
}
export default function Stats({s,study,history,bank,current,prep,go,results,open,begin,children}){
 const sat=s.exam==="SAT",today=Date.parse(s.today);
 const dates=Array.from({length:30},(_,i)=>date(today-(29-i)*day));
 const records=sat?history.map(a=>{
   const r=report(a,bank);
   return {...a,r,score:estimateSAT(a,r.subjects)?.total,ms:Object.values(a.spent||{}).reduce((v,n)=>v+n,0)};
 }):[];
 const tests=records.filter(r=>r.score);
 const sessions=records.filter(a=>a.submittedAt&&dates.includes(date(a.submittedAt)));
 const times=dates.map(d=>sessions.filter(a=>date(a.submittedAt)===d).reduce((sum,a)=>sum+a.ms,0));
 const hours=Array.from({length:24},(_,i)=>s.hours?.[i]||0);
 const best=hours.indexOf(Math.max(...hours));
 const lessons=sat?[...library.values()]:LESSONS.filter(l=>l.exam===s.exam);
 const read=lessons.filter(l=>sat?study.read.includes(l.id):prep?.progress?.[l.id]?.completedAt||s.learned?.includes(l.id));
 const groups=[["Drills",dates.map(d=>s.activity?.[d]?.drills).filter(Boolean)]];
 if(sat)groups.unshift(...[["Full tests",false],["Question bank",true]].map(([label,practice])=>[label,sessions.filter(a=>!!a.practice===practice).map(a=>a.r.total)]));
 else groups.unshift(["Bank & tests · first answers",dates.map(d=>s.activity?.[d]?.questions).filter(Boolean)]);
 const drillRows=skills.flatMap(([id,name])=>{
   const row=s.drillStats?.[id];return row?[{name,...row,accuracy:row.correct/row.total}]:[];
 });
 const gain=tests.length>1?tests[0].score-tests.at(-1).score:null;
 return <div className="ace-stats">
  <div className="kicker">{s.exam} · Learning report</div><h1>Stats</h1>
  {s.offline&&<p>League activity is offline. Reconnect to refresh your totals.</p>}
  <Tiles values={[["Total XP",s.offline||s.loading?"—":s.xp],["Current streak",s.offline||s.loading?"—":s.streak+"d"],["League",s.offline||s.loading?"—":tiers[s.tier]],["Lessons",read.length+" / "+lessons.length]]}/>
  {sat&&<section><div className="line"><h2>Practice tests</h2><button onClick={()=>go("full")}>Test library →</button></div>
    <Tiles values={[["Latest",tests[0]?.score??"—"],["Best",tests.length?Math.max(...tests.map(r=>r.score)):"—"],["Completed",tests.length],["Change",gain===null?"—":(gain>0?"+":"")+gain]]}/>
    <small>AceBoard estimates out of 1,600. Change compares your latest and first tests.</small></section>}
  <section><h2>Accuracy by practice type</h2><small>Last 30 days · UTC</small>
   {groups.map(([name,list])=>{
     const total=list.reduce((n,r)=>n+r.total,0),correct=list.reduce((n,r)=>n+r.correct,0);
     return <div className="stat-line" key={name}><b>{name}</b><span>{correct} / {total}</span><strong>{ratio({total,correct})}</strong></div>
   })}
  </section>
  {sat&&<>
   <section><h2>Review missed questions</h2><div className="line">
    {[1,7].map(n=>{
      const ids=[...new Set(sessions.filter(a=>a.submittedAt>=today-(n-1)*day).flatMap(a=>a.questionIds))];
      const misses=(current?.rows||[]).filter(r=>r.state!=="Correct"&&ids.includes(r.q.id)).map(r=>r.q.id);
      return <button disabled={!misses.length} key={n} onClick={()=>begin(misses)}>{n===1?"Today":"Last 7 days"} · {misses.length} to retry</button>
    })}</div>
    {!!current?.weak.length&&<><h3>Lowest-accuracy skills</h3><Breakdown items={current.weak.slice(0,5)} lesson={open}/></>}
   </section>
   {current?.subjects.map(({name})=>{
     const rows=current.rows.filter(r=>r.q.subject===name);
     const grouped=report({questionIds:rows.map(r=>r.q.id),responses:Object.fromEntries(rows.map(r=>[r.q.id,r.answer]))},bank);
     return <section key={name}><h2>{name}</h2><h3>Accuracy by domain</h3><Breakdown items={grouped.domains}/><h3>By difficulty</h3><Breakdown items={grouped.difficulties}/></section>
   })}
  </>}
  <section><h2>Course lessons</h2>
   <progress value={read.length} max={lessons.length||1}/><div className="stat-line"><span>{read.length} of {lessons.length} completed</span><button onClick={()=>go("learn")}>Lessons →</button></div>
   <h2>Drill mastery</h2>
   {drillRows.length?<Breakdown items={drillRows}/>:<p>Complete a drill to see skill accuracy here.</p>}
   <button onClick={()=>go("practice")}>Open drills →</button>
  </section>
  {sat&&<section><h2>Daily study time</h2><p>{duration(times.reduce((a,b)=>a+b,0))} in submitted SAT sessions over 30 days</p>
    <Chart values={times} format={(n,i)=>dates[i]+" · "+duration(n)} from={dates[0]} to="Today"/>
    <h3>Study sessions · last 7 days</h3>
    {!sessions.some(a=>a.submittedAt>=today-6*day)&&<small>No submitted sessions this week.</small>}
    {sessions.filter(a=>a.submittedAt>=today-6*day).map(a=><button className="study-row" key={a.attemptId} onClick={()=>results(a)}>{date(a.submittedAt)} · {a.practice?"Practice":"Test"}<span>{duration(a.ms)} · {ratio(a.r.total)} →</span></button>)}
  </section>}
  <section><h2>Most active time of day</h2><p>{hours[best]?("Peak submission hour · "+String(best).padStart(2,"0")+":00 UTC"):"Submit a practice set or drill to see your busiest hour."}</p>
    <Chart values={hours} format={(n,i)=>i+":00 UTC · "+n+" answers"} from="00:00" to="23:00 UTC"/>
  </section>
  <Heatmap s={s} legacy={prep?.dailyActivity||{}}/>
  {children}
 </div>
}
