import React,{useState,useEffect,useRef} from "react";
import {examGuides} from "./examGuides.js";
import "./examGuide.css";

export default function ExamGuide({exam}){
 const {title,intro,facts,cards,chapters,sources}=examGuides[exam];
 const [query,search]=useState(""),[active,select]=useState(0);
 const nodes=useRef([]);
 const sections=[...chapters,["Official references",...sources.map(([name])=>name)]];
 const words=query.trim().toLowerCase().split(/\s+/);
 const matches=sections.map((parts,i)=>({i,title:parts[0],body:parts.flat().join(" ").toLowerCase()}))
   .filter(({body})=>words.every(w=>body.includes(w)));
 useEffect(()=>{
   function update(){
     const offset=window.innerWidth<=760?100:58;
     const i=nodes.current.filter(node=>node&&node.getBoundingClientRect().top<=offset).length;
     select(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2?chapters.length:Math.max(0,i-1));
   }
   update();
   window.addEventListener("scroll",update,{passive:true});
   return ()=>window.removeEventListener("scroll",update);
 },[chapters]);
 function jump(i){
   nodes.current[i].focus({preventScroll:true});
   nodes.current[i].scrollIntoView({block:"start"});
   select(i);
 }
 return <article className="exam-reader">
  <header><small>Exam guide · Nigeria</small><h1>{title}</h1><p>{intro}</p></header>
  <div className="reader-facts">{facts.map(([value,label])=><div key={label}><strong>{value}</strong><small>{label}</small></div>)}</div>
  <div className="reader-grid">
   <nav aria-label="Guide contents">
    <label>Find a topic<input type="search" value={query} placeholder={exam==="JAMB"?"English, scores, CAPS…":"Grades, practicals, timetable…"} onChange={e=>search(e.target.value)}
     onKeyDown={e=>{if(e.key==="Enter"&&matches.length)jump(matches[0].i)}}/></label>
    <div className="reader-index">{matches.map(({i,title})=><button key={i} aria-current={active===i?"location":undefined} onClick={()=>jump(i)}><span>{String(i+1).padStart(2,"0")}</span>{title}</button>)}
    {!matches.length&&<small role="status">No matches. Try a different keyword.</small>}</div>
   </nav>
   <div>{sections.map(([name,...parts],i)=><section tabIndex={-1} key={name} ref={el=>nodes.current[i]=el}>
    {i===chapters.length-1&&<small className="kicker">Watch out</small>}
    <h2>{name}</h2>
    {i===0&&<div className="reader-cards">{cards.map(([title,a,b,c,d])=><div key={title}><b>{title}</b><span>{a}<small>{b}</small></span><span>{c}<small>{d}</small></span></div>)}</div>}
    {i===chapters.length?<><p>Use the instructions for your own examination year and sitting.</p>
    {sources.map(([label,url])=><a key={url} href={url} target="_blank" rel="noreferrer">{label} ↗</a>)}</>
    :parts.map((part,k)=>Array.isArray(part)?<ul key={k}>{part.map(item=><li key={item}>{item}</li>)}</ul>:<p key={k}>{part}</p>)}
   </section>)}
   <button onClick={()=>window.scrollTo(0,0)}>↑ Back to contents</button></div>
  </div>
 </article>
}
