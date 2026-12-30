import React,{useState,useEffect,useRef} from "react";
import {useAppearance} from "../website/Navigation.jsx";
import {EXAM_LIST} from "../exams/registry.js";
import {available} from "../exams/availability.js";
import {Avatar} from "./Avatar.jsx";
import WorkspaceTour from "./WorkspaceTour.jsx";
import "./rail.css";
import {MusicControl} from "./StudyMusic.jsx";

const paths={
 leaderboard:"M2 21V11h6v10H2ZM9 21V3h6v18H9Zm7 0v-7h6v7h-6Z",
 challenges:"M7 3h10v6a5 5 0 0 1-10 0V3ZM7 5H3q0 7 5 7M17 5h4q0 7-5 7m-4 2v6M7 21h10",
 home:"M4 20V9l8-6 8 6v11h-6v-7h-4v7z",
 words:"M4 6h11v14H4zM9 3h10v13M7 11l2-3 2 3m-4 4h5",
 full:"M5 3h14v18H5z M9 8h6M9 12h6M9 16h3",
 practice:"M13 2 4 14h7l-1 8 10-13h-8z",
 saved:"M6 21V3h12v18l-6-5z",
 analytics:"M4 3v17h17M8 15v-4m5 4V5m5 10V8",
 learn:"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
 guide:"M5 2v20M5 4c6-5 9 5 16 0v10c-7 5-10-5-16 0",
 resources:"M14 3h7v7M21 3 10 14M9 5H4v15h15v-6",
 colleges:"M2 9l10-6 10 6-10 5zM6 12v5q6 5 12 0v-5M22 9v7",
 cards:"M7 6h14v14H7zM3 16V2h14M10 11h8M10 15h5",
 coach:"M11 3Q10 12 2 12q8 1 9 10 1-9 9-10-8 0-9-9M19 2v5m-2-2h5",
 settings:"M3 6h10m4 0h4M3 17h4m4 0h10M13 3h4v6h-4zM7 14h4v6H7z",
 search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
 study:"M12 3a9 9 0 1 0 .01 0M16 8l-2 6-6 2 2-6z"
};
function Glyph({name}) {
 return <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]||paths.full}/></svg>
}

function RailBrand({expanded,toggle}){
  const text=expanded?"Collapse sidebar":"Expand sidebar";
  return <button className="rail-brand" type="button" aria-label={"AceBoard · "+text} title={text} aria-controls="workspace-nav" aria-expanded={expanded} onClick={toggle}>
    <img alt="" src="/icon.png" width="32" height="32"/><span>AceBoard</span>
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M9 4v16"/></svg>
  </button>
}

export default function Sidebar({account,exam,area,go,switchTo,name,preview,logout,admin,uid,photo,tour,setTour,profileEnabled}) {
  const [compact,collapse]=useState(()=>{try{return localStorage.getItem("aceboard.rail")==="compact"}catch{return false}});
  function toggleDesktop(){
    set("");collapse(!compact);
    try{localStorage.setItem("aceboard.rail",compact?"full":"compact")}catch{}
  }
  const [menu,set]=useState(""), [mobile,show]=useState(false),[mode,choose]=useAppearance();
  const rail=useRef(null);
  const tourKey="aceboard.tour.v1:"+uid+":"+exam;
  const dismissed=useRef(false);
  useEffect(()=>{
    if(!uid||preview||!available(exam))return;
    if(area!=="home"||dismissed.current)return;
    try {setTour(!localStorage.getItem(tourKey))} catch { /* Replay remains available. */ }
  },[uid,preview,exam,area,tourKey,setTour]);
  function finish(id){
    dismissed.current=true;
    try {localStorage.setItem(tourKey,"seen")} catch { /* In-memory only. */ }
    setTour(false);
    if(id)open(id);
  }
  useEffect(()=>{
    const close=e=>{if(e.key==="Escape"||e.type==="pointerdown"&&!rail.current?.contains(e.target)){set("");show(false)}};
    document.addEventListener("keydown",close);document.addEventListener("pointerdown",close);
    return ()=>{document.removeEventListener("keydown",close);document.removeEventListener("pointerdown",close)};
  },[]);
  function open(id){set("");show(false);go(id)}
  const sat=exam==="SAT";
  const groups=[
    ["Study",[["home","Preparation plan"],["practice","Practice"],...(sat||exam==="JAMB"?[["full","Full-length tests"]]:[]),...(sat?[["words","Vocabulary"]]:[]),["saved","Saved questions"],["analytics",exam==="JAMB"?"Performance analysis":"Progress"],["settings","Plan settings"]]],
    ["Library",[...(!preview||sat?[["learn",exam+" lessons"]]:[]),["guide","How "+exam+" works"],["study","How to study"],...(sat?[["resources","Official resources"]]:preview?[]:[["search","Search"]])]],
    ...(!preview?[["More from AceBoard",[["challenges","Challenges"],["leaderboard","Leaderboard"],["cards","Flashcards"],["coach","Ace AI"],["colleges","College guide"],...(admin?[["content-review","Content review"]]:[])]]]:[])
  ];
  return <div ref={rail} className={"rail-wrap"+(compact?" compact":"")}>
    <div className="study-mobile"><button aria-label="Toggle navigation" aria-expanded={mobile} onClick={()=>{show(!mobile);set("")}}><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d={mobile?"M5 5l14 14M19 5 5 19":"M3 5h18M3 12h18M3 19h18"}/></svg></button>
      <div className="mobile-title"><RailBrand expanded={mobile} toggle={()=>{show(!mobile);set("")}}/>{exam&&<strong>{exam}</strong>}</div>
      {!profileEnabled?<span/>:<button className="mobile-account" aria-label="Profile and account" onClick={()=>open("about")}><Avatar id={account.avatar} name={name} photo={photo}/></button>}
    </div>
    <aside id="workspace-nav" className={"study-rail"+(exam==="JAMB"?" jamb-rail":"")+(mobile?" expanded":"")}>
      <RailBrand expanded={!compact} toggle={toggleDesktop}/>
      {preview?<small>{exam} · Local practice<br/>Saved on this device</small>:<div className="rail-popup">
        <button className="switch" aria-label={"Switch exam · "+exam} title={"Switch exam · "+exam} onClick={()=>{if(compact&&!mobile)toggleDesktop();set(menu==="exams"?"":"exams")}} aria-expanded={menu==="exams"}><b>{exam||"Select exam"}</b><span>Switch ⇅</span><i aria-hidden="true">⇅</i></button>
        {menu==="exams"&&<div>{account.exams.filter(available).map(id=><button key={id} onClick={()=>{switchTo(id);show(false);set("")}}>{id}{exam===id?" ✓":""}</button>)}<button onClick={()=>open("exam-selection")}>＋ Add another exam</button></div>}
      </div>}
      {exam&&groups.map(([label,links])=><nav aria-label={label} key={label}><small>{label}</small>
        {links.map(([id,text])=><button key={id} title={text} aria-label={text} aria-current={area===id?"page":undefined} onClick={()=>open(id)}><Glyph name={id}/><span>{text}</span></button>)}
      </nav>)}
      {sat&&<small className="soon">Calendar<br/>Coming soon</small>}
      <MusicControl compact/>
      <label className="appearance">Appearance<select aria-label="Appearance" value={mode} onChange={e=>choose(e.target.value)}>{["system","light","dark"].map(v=><option key={v} value={v}>{v}</option>)}</select></label>
      {preview&&profileEnabled&&<button className="preview-profile" aria-label="Profile and account" title="Profile and account" onClick={()=>open("about")}><Avatar id={account.avatar} photo={photo} name={name}/><b>{name}</b></button>}
      {!preview&&<div className="rail-popup account">
        <button title="Profile and account" aria-label={name+" · Profile and account"} onClick={()=>{if(compact&&!mobile)toggleDesktop();set(menu==="profile"?"":"profile")}} aria-expanded={menu==="profile"}><Avatar id={account.avatar} photo={photo} name={name}/><b>{name}</b> <span>•••</span></button>
        {menu==="profile"&&<div><button onClick={()=>open("about")}>Profile & account</button>
          {exam&&<button onClick={()=>{set("");show(false);setTour(true)}}>Tour this workspace</button>}
          <button onClick={()=>open("exam-selection")}>Add another exam</button>
          <a href="/?page=pricing">Pricing · Coming soon</a>
          <a href="mailto:aceboardhq@hotmail.com">Help & feedback ↗</a>
          <button onClick={logout}>Sign out</button></div>}
      </div>}
    </aside>
    {tour&&<WorkspaceTour exam={exam} Glyph={Glyph} links={Object.fromEntries(groups.flatMap(([,links])=>links))} finish={finish}/>}
  </div>
}

export function ExamPicker({switchTo,account}) {
 return <><h1>Choose a workspace</h1><p>Switch at any time. Your other exams keep their own progress.</p>
   {EXAM_LIST.map(({id,displayName})=><button key={id} disabled={!available(id)} className="study-row" onClick={()=>switchTo(id)}>{displayName}<span>{!available(id)?"Coming soon":account.exams.includes(id)?"Switch →":"Add +"}</span></button>)}</>
}
