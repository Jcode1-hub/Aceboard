import React,{useEffect,useState} from "react";
import "@fontsource-variable/instrument-sans/wght.css";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/instrument-serif/400-italic.css";
import "../website/website.css";
import "../website/motion.css";
import Workspace from "../sat/Workspace.jsx";
import checks from "../../content/linked/JAMB.json";
import {reviewRows} from "./archive.js";


function Bank({rows}){
 const [index,pick]=useState(0), paper=checks.papers[index];
 return <main className="public-site" style={{maxWidth:880,margin:"auto",padding:"36px 5%",lineHeight:1.6}}>
 <strong style={{color:"var(--accent)"}}>AceBoard　/　JAMB　·　Local review</strong>
 <h1 style={{fontSize:"clamp(32px,4vw,48px)",marginTop:18}}>48 answer checks</h1>
 <p style={{color:"var(--muted)"}}>Local archive · Questions, answer checks and explanations on this device.</p>
 <div style={{display:"flex",flexWrap:"wrap",gap:8,margin:"24px 0"}}>{checks.papers.map((p,i)=><button key={p.slug} onClick={()=>pick(i)} style={{borderRadius:18,padding:"6px 12px",background:i===index?"#2452d9":"var(--soft)",color:i===index?"white":"var(--ink)"}}>{p.subject} · {p.year}</button>)}</div>
 {paper.items.map(item=>{const q=rows.find(x=>x.id===paper.slug+"-q"+item.number);return <article key={item.number} style={{padding:"20px 0",borderTop:"1px solid var(--line)"}}>
 <b>{item.number}. {q?.question||paper.subject}</b>
 {q?.options.map((o,i)=><div key={i} style={{padding:"4px 10px",background:"ABCD"[i]===item.key?"var(--tint)":"transparent"}}>{"ABCD"[i]}　{o}</div>)}
 <p style={{marginTop:12}}><strong style={{color:"var(--accent)"}}>Answer {item.key}　</strong>{item.why}</p></article>})}</main>
}
export default function Review(){
 const [rows,set]=useState([]),[area,go]=useState(new URLSearchParams(location.search).has("guide")?"guide":new URLSearchParams(location.search).has("tests")?"full":"home");
 useEffect(()=>{fetch("/local-jamb.json").then(r=>r.json()).then(set).catch(()=>set([]))},[]);
 const params=new URLSearchParams(location.search);
 const audit=!!rows[0]?.answerStatus;
 const slot=(params.has("waec")?"WAEC":"JAMB")+(params.has("qa")?"-qa":"")+(params.has("check")?"-check":"")+(params.has("snapshot")?"-snapshot":"");
 const [profile,update]=useState(()=>JSON.parse(localStorage.getItem("jamb-preview-"+slot)||"null")||{name:"Judah",exams:["JAMB"],targets:{JAMB:{subjects:["Biology","Chemistry","Physics"]}},preparation:{JAMB:{target:320}}});
 const savedKey="jamb-preview-saved"+(params.has("check")?"-check":"");
 const [saved,setSaved]=useState(()=>JSON.parse(localStorage.getItem(savedKey)||"[]"));
 if(!rows.length&&!params.has("waec"))return <p role="status">Loading private preview…</p>;
 if(params.has("bank")&&!audit)return <Bank rows={rows}/>;
 function toggle(id){
   const next=saved.includes(id)?saved.filter(k=>k!==id):[...saved,id];
   setSaved(next);localStorage.setItem(savedKey,JSON.stringify(next));
 }
 function patch(changes){
   const next={...profile,...changes};update(next);localStorage.setItem("jamb-preview-"+slot,JSON.stringify(next));
 }
 return <Workspace saveProfile={patch} preview={{}} user={{uid:"jamb-preview-"+slot+(audit?"-review":"")}} account={profile} exam={params.has("waec")?"WAEC":"JAMB"} area={area} go={go} patch={patch} bookmarks={saved} toggle={toggle}
  prep={{review:audit?rows:reviewRows(rows),eligible:[]}}><div style={{padding:40}}>Open the student app for this section. <button onClick={()=>go("home")}>Back to the plan</button></div></Workspace>;
}
