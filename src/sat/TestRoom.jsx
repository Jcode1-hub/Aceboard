import {MusicControl} from "./StudyMusic.jsx";
import React,{useState,useEffect,useRef} from "react";
import {DesmosCalculator,formatTime} from "../BluebookQuizScreen.jsx";
import {currentModule,numeric,transition} from "./diagnostic.js";
import Working from "./Working.jsx";

function Sheet({close}) {
  return <aside className="reference"><button onClick={close}>Close ×</button>
    <h3>Math reference</h3>
    <p>Circle · A = πr², C = 2πr. A full turn is 360° or 2π radians.</p>
    <p>Rectangle · A = ℓw. Triangle · A = bh/2. Angles total 180°.</p>
    <p>Right triangle · a² + b² = c². Special side ratios are 1 ∶ 1 ∶ √2 and 1 ∶ √3 ∶ 2.</p>
    <p>Prism · V = Bh. Cylinder · V = πr²h. Cone · V = πr²h/3. Sphere · V = 4πr³/3. Pyramid · V = Bh/3.</p>
  </aside>
}
export default function TestRoom({session:s,form,bank,save,exit,uid,bookmarks,toggle}) {
  const [now,setNow]=useState(Date.now), [tool,setTool]=useState(""),[zoom,setZoom]=useState(false);
  const m=currentModule(s,form),ids=m.questionIds,i=s.currentQuestionIndex,id=ids[i],q=bank.get(id);
  const reading=q.subject==="Reading and Writing", flagged=s.markedQuestionIds;
  const blank=k=>s.responses[k]==null||String(s.responses[k]).trim()==="";
  const remaining=ids.filter(blank).length;
  const answer=s.responses[id],hidden=s.eliminatedChoices[id]||[];
  const invalid=k=>!blank(k)&&!bank.get(k).options&&!Number.isFinite(numeric(s.responses[k]));
  const last=useRef(Date.now());
  function update(patch,event){
    const time=Date.now(),spent={...s.spent};
    if (s.phase==="quiz") spent[id]=(spent[id]||0)+Math.max(0,Math.min(time,s.deadline??time)-last.current);
    last.current=time;
    const next={...s,...patch,spent,updatedAt:time};
    save(s.deadline&&time>=s.deadline?transition({...s,spent},form,"tick",time):transition(next,form,event,time));
  }
  const latest=useRef();latest.current=update;
  useEffect(()=>{
    const tick=()=>{setNow(Date.now());if(s.deadline&&Date.now()>=s.deadline)latest.current({},"tick")};
    const timer=setInterval(tick,500);
    const flush=()=>latest.current({});
    window.addEventListener("pagehide",flush);
    return ()=>{clearInterval(timer);window.removeEventListener("pagehide",flush)};
  },[s.deadline]);
  useEffect(()=>{window.scrollTo(0,0);setTool("")},[i,s.phase]);
  const clock=formatTime(Math.max(0,Math.ceil((s.deadline-Math.max(now,s.updatedAt))/1000)));
  const title=s.practice?"Skill practice":m.subject+" · Module "+(s.currentModuleIndex%2+1);
  const leave=()=>{update({});exit()};
  if(s.phase==="break"||s.phase==="directions")return <div className="sat-panel intro">
    <small>{s.practice?"Untimed":form.title+" · AceBoard"}</small>
    <h1>{s.phase==="break"?"Break · "+clock:title}</h1>
    {s.phase==="break"?<p>Reading and Writing is locked. Math starts after you open its directions and begin the module.</p>:<>
      <h3>{ids.length} {ids.length===1?"question":"questions"}{!s.practice&&" · "+m.durationSeconds/60+" minutes"}</h3>
      <p>{m.instructions}</p>
      {!s.practice&&<p>Once you start, the clock keeps running if you leave. Review flagged and skipped questions before submitting. Each module locks on submission or timeout.</p>}
      <label><input type="checkbox" checked={s.working} onChange={()=>update({working:!s.working})}/> Show on-screen working pad</label>
      <p>Scratch work is optional and stays on this device. Only your answers count.</p>
    </>}
    <div className="line"><button className="solid" onClick={()=>{setNow(Date.now());update({},s.phase==="break"?"resume":"begin")}}>{s.phase==="break"?"Continue to Math":s.practice?"Begin practice":"Start module"}</button><button onClick={leave}>Save and exit</button></div>
  </div>;
  function go(index){setTool("");update({currentQuestionIndex:index,phase:"quiz"})}
  function respond(value){update({responses:{...s.responses,[id]:value}})}
  const flip=(list,key)=>list.includes(key)?list.filter(k=>k!==key):[...list,key];
  return <div className={"test-room"+(zoom?" large":"")}>
    <header className="line"><strong>{title}</strong><b className="clock">{s.practice?"Untimed":clock}</b>
      <button onClick={()=>setZoom(!zoom)}>{zoom?"A−":"A+"}</button>
      <MusicControl compact/><button onClick={leave}>Save and exit</button></header>
    {s.phase==="review"?<div className="intro">
      <h1>Check your answers</h1><p>{remaining} unanswered · {ids.filter(k=>flagged.includes(k)).length} flagged. Choose a number to return.</p>
      <div className="q-grid">{ids.map((k,n)=><button key={k} aria-label={"Question "+(n+1)+(blank(k)?", unanswered":"")+(flagged.includes(k)?", flagged":"")} aria-pressed={!blank(k)} onClick={()=>go(n)}>{n+1}{flagged.includes(k)?" ⚑":""}{invalid(k)?" !":""}</button>)}</div>
      {ids.some(invalid)&&<p role="alert">Correct or clear entries marked ! before submitting.</p>}
      <p>You won’t be able to change these answers after submitting.</p>
      <div className="line"><button onClick={()=>go(i)}>Go back</button>
        <button className="solid" disabled={ids.some(invalid)} onClick={()=>update({},"submit")}>{s.practice?"Submit practice":s.currentModuleIndex===3?"Submit test":"Submit module"}</button></div>
    </div>:<>
      <div className="line tools"><strong>{i+1} of {ids.length}</strong>
        <button aria-pressed={flagged.includes(id)} onClick={()=>update({markedQuestionIds:flip(flagged,id)})}>⚑ Flag</button>
        <button aria-pressed={bookmarks.includes(id)} onClick={()=>toggle(id)}>{bookmarks.includes(id)?"Saved":"Save question"}</button>
        <button aria-pressed={s.working} onClick={()=>update({working:!s.working})}>Working</button>
        {!reading&&["Calculator","Reference"].map(name=><button key={name} onClick={()=>setTool(tool===name?"":name)}>{name}</button>)}
        <button onClick={()=>update({},"review")}>Question menu</button>
      </div>
      {tool==="Calculator"&&<DesmosCalculator onClose={()=>setTool("")}/>}
      {tool==="Reference"&&<Sheet close={()=>setTool("")}/>}
      <div className={q.passage?"test-cols":"test-single"}>
        {q.passage&&<article><p className="passage">{q.passage.split("\n").map((line,j)=><span key={j} onDoubleClick={()=>update({highlightsByQuestion:{...s.highlightsByQuestion,[id]:flip(s.highlightsByQuestion[id]||[],j)}})} className={s.highlightsByQuestion[id]?.includes(j)?"lit":""}>{line+"\n"}</span>)}</p><small>Double-click a paragraph to highlight it.</small></article>}
        <article>
          {q.imageUrl&&<img src={q.imageUrl} alt={q.imageAlt}/>}
          <h2>{q.question}</h2>
          {q.options?q.options.map((o,k)=><div key={k} className="choice">
            <button className={hidden.includes(k)?"eliminated":""} disabled={hidden.includes(k)} aria-pressed={answer===k} onClick={()=>respond(k)}><b>{"ABCD"[k]}</b>{o}</button>
            <button aria-label={"Eliminate "+"ABCD"[k]} aria-pressed={hidden.includes(k)} disabled={answer===k} onClick={()=>update({eliminatedChoices:{...s.eliminatedChoices,[id]:flip(hidden,k)}})}>⦸</button>
          </div>):<label>Your answer<input type="text" maxLength={18} placeholder="Number or fraction" value={answer??""} onChange={e=>respond(e.target.value)}/>{invalid(id)&&<small>Use a decimal or fraction, such as 0.4 or 2/5.</small>}</label>}
          <button disabled={blank(id)} onClick={()=>respond(null)}>Clear answer</button>
          <details key={id}><summary>Notes {s.notesByQuestion[id]?"•":""}</summary><textarea aria-label="Question notes" maxLength={800} value={s.notesByQuestion[id]||""} onChange={e=>update({notesByQuestion:{...s.notesByQuestion,[id]:e.target.value}})}/></details>
        </article>
      </div>
      {s.working&&<Working page={uid+":"+s.attemptId+":"+id}/>}
      <footer className="line"><button disabled={!i} onClick={()=>go(i-1)}>Back</button><small>{remaining} unanswered</small><button className="solid" onClick={()=>i===ids.length-1?update({},"review"):go(i+1)}>{i===ids.length-1?"Review answers":"Next →"}</button></footer>
    </>}
  </div>
}
