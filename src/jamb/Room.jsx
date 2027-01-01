import {Diagram} from "./QuestionText.jsx";
import React,{useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {request} from "../platform/StudyTools.jsx";
import {playLessonSound} from "../sat/lessonFeedback.js";
import {MusicControl} from "../sat/StudyMusic.jsx";
import AceMascot from "../platform/AceMascot.jsx";
import Working from "../sat/Working.jsx";
import {clock,short,pause} from "./engine.js";

export {Text} from "./QuestionText.jsx";
import {Text} from "./QuestionText.jsx";

function Feedback({q,answer,preview,messages}){
 const [message,set]=useState(""),[busy,wait]=useState(false);
 async function ask(){
   wait(true);
   try{
     const response=await request(q.exam||"JAMB","Explain why the keyed answer fits. Point out any uncertainty. "+[q.instruction,q.passage,q.question,...q.options,"Keyed answer "+q.options[q.answer]].filter(Boolean).join("\n"));
     set(response);
   }catch{set("Ace AI couldn’t connect. Try again later.")}finally{wait(false)}
 }
 return <div className="study-feedback" role="status">
   <AceMascot mood={answer===q.answer?"joy":"think"}/><div><b>{answer===q.answer?"Correct!":"Incorrect · The answer is "+"ABCD"[q.answer]}</b>
   {messages&&<small>{answer===q.answer?"Nice work. Can you explain why?":"Try ruling out each other option before moving on."}</small>}
   {q.explanation&&!q.keyOnly?<details><summary>Show explanation</summary><p><Text value={q.explanation}/></p></details>:
     preview?<small>No written explanation for this question yet.</small>:
     <><button disabled={busy} onClick={ask}>{busy?"Asking Ace…":"Ask Ace AI to explain"}</button>{message&&<p>{message}</p>}</>}
   </div>
 </div>
}

function Calculator(){
 const [v,set]=useState("0"),[prev,hold]=useState(null),[op,choose]=useState(""),[fresh,reset]=useState(true);
 function press(k){
   if(k==="AC"||v==="Error"){set("0");hold(null);choose("");reset(true);return}
   if(k==="⌫"){set(v.length>1?v.slice(0,-1):"0");return}
   if("0123456789.".includes(k)){
     const a=fresh?"0":v;
     if(k==="."&&a.includes("."))return;
     set(a==="0"&&k!=="."?k:a+k);reset(false);return;
   }
   let x=Number(v);
   if(prev!==null&&!fresh)x=({"+":prev+x,"−":prev-x,"×":prev*x,"÷":prev/x})[op];
   hold(k==="="?null:x);choose(k==="="?"":k);reset(true);
   set(Number.isFinite(x)?String(Number(x.toPrecision(12))):"Error");
 }
 return <div className="calc"><output>{op} {v}</output>{["AC","⌫","÷","×","7","8","9","−","4","5","6","+","1","2","3","=","0","."].map(k=><button key={k} onClick={()=>press(k)}>{k}</button>)}</div>;
}
function FloatingCalculator({position,close}){
 const box=useRef(null),drag=useRef(null);
 function move(x,y){
   const el=box.current;
   const left=Math.max(6,Math.min(x,window.innerWidth-el.offsetWidth-6));
   const top=Math.max(6,Math.min(y,window.innerHeight-el.offsetHeight-6));
   position.current={left,top};
   Object.assign(el.style,{left:left+"px",top:top+"px",right:"auto"});
 }
 React.useLayoutEffect(()=>{
   const fit=()=>{const p=position.current||box.current.getBoundingClientRect();move(p.left,p.top)};
   fit();
   window.addEventListener("resize",fit);
   return ()=>window.removeEventListener("resize",fit);
 },[position]);
 return <aside className="floating-calc" ref={box} aria-label="Calculator panel">
 <div className="calc-title"><button type="button" aria-label="Move calculator" title="Drag or use the arrow keys"
 onPointerDown={e=>{
   if(e.button!==0||!e.isPrimary)return;
   const rect=box.current.getBoundingClientRect();
   drag.current={x:e.clientX-rect.left,y:e.clientY-rect.top,id:e.pointerId};
   e.currentTarget.setPointerCapture(e.pointerId);
 }}
 onPointerMove={e=>{const d=drag.current;if(d?.id===e.pointerId)move(e.clientX-d.x,e.clientY-d.y)}}
 onLostPointerCapture={()=>{drag.current=null}}
 onKeyDown={e=>{
   const delta={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[e.key];
   if(!delta)return;
   e.preventDefault();e.stopPropagation();
   move(position.current.left+delta[0],position.current.top+delta[1]);
 }}>⠿　Calculator</button><button type="button" aria-label="Close calculator" onClick={close}>×</button></div>
 <Calculator/></aside>
}
function WorkingPanel({q,page,close}){
 const [mark,choose]=useState(!!q.image);
 return <aside className="tool"><button onClick={close}>Close ×</button>
 {q.image&&<div className="controls"><button aria-pressed={!mark} onClick={()=>choose(false)}>Scratch paper</button>
 <button aria-pressed={mark} onClick={()=>choose(true)}>Draw on diagram</button></div>}
 {!mark&&<Diagram question={q}/>}
 <Working key={String(mark)} page={page+(mark?":diagram":"")} allowPhoto={false} diagram={mark?q.image:null}/>
 </aside>
}
function ReviewGrid({items,session,jump}){
 const [filter,set]=useState("All");
 return <section className="grid-review">
 <h1>Check your answers</h1><p>Choose a number to return to a question.{session.end!=null&&" Your timer is still running."}</p>
 <div className="controls">{["All","Unanswered","Flagged"].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>set(f)}>{f}</button>)}</div>
 {[...new Set(items.map(q=>q.subject))].map(s=>{
   const group=items.map((q,i)=>q.subject===s?i:null).filter(i=>i!==null);
   return <article key={s}><h3>{s} <small>{group.filter(i=>session.answers[i]!=null).length} / {group.length} answered</small></h3>
   <div className="numbers">{group.map((i,n)=>{
    const done=session.answers[i]!=null,flag=session.flags[i];
    if(filter==="Flagged"&&!flag||filter==="Unanswered"&&done)return null;
    return <button key={i} aria-label={short(s)+" "+(n+1)+(done?" answered":" unanswered")+(flag?" flagged":"")} aria-current={i===session.index?"step":undefined} className={done?"filled":""} onClick={()=>jump(i)}>{n+1}{flag&&<b>⚑</b>}</button>
   })}</div></article>;
 })}</section>
}
export default function Room({preferences={},failed,session,items,save,finish,exit,uid,name,bookmarks,toggle}){
 const [now,tick]=useState(Date.now),[view,set]=useState("question"),[panel,show]=useState("");
 const positions=session.positions||{};
 const calcPosition=useRef(null);
 const mock=session.mode==="Mock",study=session.mode==="Study";
 const last=useRef(Date.now()),closed=useRef(false),latest=useRef(null),container=useRef(null);
 const index=session.index,q=items[index],groups=[...new Set(items.map(x=>x.subject))];
 const start=items.findIndex(x=>x.subject===q.subject),count=items.filter(x=>x.subject===q.subject).length;
 const left=Math.max(0,Math.ceil((session.end-now)/1000)),answered=Object.keys(session.answers).length;
 function update(patch={},submit=false,leave=false){
   if(closed.current)return;
   const current=Date.now(),ms=Math.max(0,Math.min(current,session.end??current)-last.current);
   const times={...session.times};
   if(view==="question"&&last.current>0)times[index]=(times[index]||0)+ms;
   last.current=document.hidden?0:current;
   const next={...session,times,...(study||current<session.end?patch:{})};
   if(submit||!study&&current>=session.end){
     closed.current=true;
     finish({...next,submitted:Math.min(current,session.end??current)});
   }else if(leave){
     if(save(pause(next,current))){closed.current=true;exit()}
   }else save(next);
 }
 function change(next){update();set(next);show("")}
 function jump(i){if(i<0||i>=items.length)return;update({index:i,positions:{...positions,[q.subject]:index}});set("question");show("")}
 function answer(i){if(study&&session.answers[index]!=null)return;if(study&&i===q.answer)playLessonSound(preferences);update({answers:{...session.answers,[index]:i}})}
 function flag(){update({flags:{...session.flags,[index]:!session.flags[index]}})}
 latest.current=update;
 useEffect(()=>{
   const body=document.body,old=body.style.overflow;body.style.overflow="hidden";
   const root=document.getElementById("root");
   if(root)root.inert=true;
   const timer=study?null:setInterval(()=>{tick(Date.now());if(Date.now()>=session.end)latest.current({},true)},500);
   const flush=()=>latest.current();
   document.addEventListener("visibilitychange",flush);
   window.addEventListener("pagehide",flush);
   return ()=>{clearInterval(timer);body.style.overflow=old;if(root)root.inert=false;document.removeEventListener("visibilitychange",flush);window.removeEventListener("pagehide",flush);window.speechSynthesis?.cancel()};
 },[]);
 useEffect(()=>{
   container.current.scrollTop=0;container.current.focus({preventScroll:true});window.speechSynthesis?.cancel();
 },[index,view]);
 useEffect(()=>{
  function key(e){
   if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
   if(e.key==="Escape"){if(panel)show("");else if(view!=="question")change("question");return}
   if(view!=="question"||panel)return;
   const k=e.key.toUpperCase();
   if(/^[ABCD]$/.test(k))answer("ABCD".indexOf(k));
   if(k==="N"||k==="ARROWRIGHT")move();
   if(k==="P"||k==="ARROWLEFT")jump(index-1);
   if(k==="F")flag();
   if(k==="R")change("grid");
  }
  window.addEventListener("keydown",key);return ()=>window.removeEventListener("keydown",key);
 });
 function speak(){
   const synth=window.speechSynthesis;
   if(synth.speaking){synth.cancel();return}
   synth.speak(new SpeechSynthesisUtterance([q.instruction,q.question,...q.options].join(". ")));
 }
 function switchSubject(subject){
   if(subject===q.subject)return;
   const first=items.findIndex(x=>x.subject===subject);
   if(first!==-1)jump(positions[subject]??first);
 }
 function move(){
   if(index===items.length-1)change("grid");
   else jump(index+1);
 }
 const isQ=view==="question";
 return createPortal(<div className="public-site study utme room" role="dialog" aria-modal="true" aria-label={(q.exam||"JAMB")+" test room"}>
 <header><div className="roomtop">
 <button className="pause-btn" onClick={()=>update({},false,true)}>Save and exit</button>
 <MusicControl compact/>
 <strong className="desktop">AceBoard　/　{session.year} · {session.mode||"Practice"}</strong>
 {isQ&&<>
 {!mock&&<button aria-pressed={bookmarks.includes(q.id)} onClick={()=>toggle(q.id)} aria-label="Save question">{bookmarks.includes(q.id)?"★":"☆"}<span className="desktop"> Save</span></button>}
 <button onClick={()=>show(panel==="calculator"?"":"calculator")} aria-pressed={panel==="calculator"} aria-label="Calculator">±<span className="desktop"> Calculator</span></button>
 <button onClick={()=>show(panel==="work"?"":"work")} aria-pressed={panel==="work"} aria-label="Working pad">✎<span className="desktop"> Working</span></button></>}
 <span className="candidate">{name}</span>{study?<strong className="untimed">Study</strong>:<strong role="timer" className={left<300?"late":""}>{clock(left)}</strong>}
 </div>
 {isQ&&<div className="subjects">{groups.map(s=><button key={s} aria-pressed={s===q.subject} onClick={()=>switchSubject(s)}>{short(s)}</button>)}</div>}</header>
 <div className="question-scroll" ref={container} tabIndex={-1}>
 {failed&&<p role="alert">Your browser couldn’t save this session. Keep the test open and free some space before trying again.</p>}
 {isQ?<div className="room-body">
 <div className="questionbar"><button className="phone" disabled={!index} aria-label="Previous" onClick={()=>jump(index-1)}>‹</button>
 <b>Question {index-start+1} / {count}</b>
 <button aria-label="Flag for review" aria-pressed={!!session.flags[index]} onClick={flag}>⚑ <span className="desktop">Flag for review</span></button>
 {"speechSynthesis" in window&&<button aria-label="Read aloud" onClick={speak}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9h4l5-5v16l-5-5H3zM15 8q4 4 0 8M18 5q7 7 0 14"/></svg></button>}
 <button className="phone" onClick={move} aria-label="Next">›</button></div>
 {panel==="calculator"&&<FloatingCalculator position={calcPosition} close={()=>show("")}/>}
 {panel==="work"&&<WorkingPanel key={"working-"+q.id} q={q} page={uid+":"+(q.exam||"JAMB")+":"+session.start+":"+q.id} close={()=>show("")}/>}
 {q.passage&&<details open><summary>Reading passage</summary><p><Text value={q.passage}/></p></details>}
 {q.instruction&&<p className="instruction"><Text value={q.instruction}/></p>}
 {panel!=="work"&&<Diagram key={"diagram-"+q.id} question={q}/>}
 {q.adapted&&<small>Adapted practice question</small>}
 {q.provenance?.attribution&&<small>{q.provenance.attribution}{q.answerStatus==="single-source"?" · Single-source answer key":""}</small>}
 {q.model&&<small>{q.topic} · AceBoard model question</small>}
 <div className="stem"><Text value={q.question}/></div>
 <div className="options">{q.options.map((o,i)=><button key={i} aria-disabled={study&&session.answers[index]!=null} className={study&&session.answers[index]!=null?(q.answer===i?"right":session.answers[index]===i?"wrong":""):""} aria-pressed={session.answers[index]===i} onClick={()=>answer(i)}><b>{"ABCD"[i]}</b><span><Text value={o}/></span></button>)}</div>
 {study&&session.answers[index]!=null&&<Feedback messages={preferences.lessonMessages!==false} key={q.id} q={q} answer={session.answers[index]} preview={uid.startsWith("jamb-preview-")}/>}
 <small className="desktop">A–D to answer　·　P / N to move　·　F to flag　·　R to review</small>
 </div>:view==="grid"?<ReviewGrid {...{items,session,jump}}/>:<div className="decision">
 <h2>Submit your answers?</h2>
 <p>{answered} of {items.length} answered · {items.length-answered} unanswered {" · "+Object.values(session.flags).filter(Boolean).length+" flagged"}</p>
 <p>{mock?"You’ll get a score breakdown without access to questions or answers.":"This ends the attempt for all subjects. Unanswered questions earn no marks."}</p>
 <div className="controls"><button onClick={()=>change("grid")}>Review answers</button>
 <button className="primary" onClick={()=>update({},true)}>Confirm submission</button></div>
 </div>}</div>
 <footer>{isQ?<><button className="desktop" disabled={!index} onClick={()=>jump(index-1)}>← Previous</button>
 <button className="review-toggle" onClick={()=>change("grid")}>▦　Review <span>{answered}/{items.length}</span>　⌃</button>
 <button className="desktop primary" onClick={move}>Next →</button></>:<button onClick={()=>change("question")}>Back to question</button>}
 {(isQ||view==="grid")&&<button className="submit" onClick={()=>change("submit")}>Submit ✓</button>}</footer>
 </div>,document.body);
}
