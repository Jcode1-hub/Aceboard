import React,{useEffect,useRef,useState} from "react";
import Ace from "./platform/AceMascot.jsx";
import "./storageChoices.css";

const key="aceboard.storage.v1",counts="aceboard.pageCounts",lifetime=180*86400000;
const privacy=()=>navigator.globalPrivacyControl===true;
const pages={home:"Home",practice:"Drills",bank:"Question bank",full:"Full-length tests",leaderboard:"Leaderboard",learn:"Lessons",public:"Public pages",analytics:"Progress"};
function pageCounts(){
 try{return JSON.parse(localStorage.getItem(counts)||"{}")||{}}catch{return {}}
}
function current(){
 try{
   const saved=JSON.parse(localStorage.getItem(key));
   if(saved?.until>Date.now()&&!privacy())return saved.optional===true;
   localStorage.removeItem(counts);
   if(privacy())return false;
 }catch{return false}
 return null;
}
export function countVisit(area){
 if(current()!==true)return;
 try{
   const names=Object.keys(pages);
   if(!names.includes(area))return;
   const visits=pageCounts();
   visits[area]=(visits[area]||0)+1;
   localStorage.setItem(counts,JSON.stringify(visits));
 }catch{}
}
export const openCookies=()=>window.dispatchEvent(new Event("ace-cookies"));
const expressions={practice:"fire",duels:"fire",challenges:"fire",leaderboard:"fire",bank:"study",learn:"study",lesson:"study",guide:"study",words:"study",cards:"study",analytics:"think",coach:"think",full:"think",results:"joy",community:"wink",home:"wink"};
export function AceLoader({brief=false,area}){
 const [frame,advance]=useState(0);
 useEffect(()=>{
   if(brief||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
   const timer=setInterval(()=>advance(n=>(n+1)%4),1450);
   return ()=>clearInterval(timer);
 },[brief]);
 const mood=[expressions[area]||"wink","think","study","joy"][frame];
 return <div className={brief?"ace-loading transition-ace":"ace-loading"} aria-hidden={brief} role={brief?undefined:"status"} aria-label="Loading AceBoard"><Ace key={mood} mood={mood} className="ace-bob"/></div>
}
export default function StorageChoices(){
 const [choice,set]=useState(current),[optional,change]=useState(choice===true);
 const ref=useRef(null),started=useRef(false);
 const [visits,show]=useState({});
 useEffect(()=>{
   function open(){
     const allowed=current()===true;
     change(allowed);show(allowed?pageCounts():{});ref.current.showModal()
   }
   window.addEventListener("ace-cookies",open);
   if(!started.current&&!document.documentElement.classList.contains("student")&&!location.search.includes("-review"))countVisit("public");
   started.current=true;
   return ()=>window.removeEventListener("ace-cookies",open);
 },[]);
 function save(yes){
   yes=!!yes&&!privacy();
   try{
     if(!yes)localStorage.removeItem(counts);
     localStorage.setItem(key,JSON.stringify({optional:yes,until:Date.now()+lifetime}));
   }catch{}
   set(yes);ref.current.close();
 }
 return <>
 {choice===null&&<aside aria-label="Cookie choices" className="storage-ui consent"><b>Cookie choices</b><p>We use browser storage to keep you signed in and save your work. Allow optional page counts on this device?</p>
 <div><button onClick={()=>save(true)}>Accept</button><button onClick={()=>save(false)}>Reject</button><button onClick={openCookies}>Settings</button></div></aside>}
 <dialog ref={ref} className="storage-ui" aria-labelledby="cookie-heading">
 <h2 id="cookie-heading">Cookie policy & settings</h2>
 <p>These choices cover cookies and similar browser storage on this device.</p>
 <b>Essential · Always on</b><p>AceBoard and Firebase use browser storage for sign-in, saved study sessions, offline materials, appearance and your settings. Some data stays until you sign out or clear site data. Clearing it can remove unsynced work.</p>
 <label><input type="checkbox" disabled={privacy()} checked={optional&&!privacy()} onChange={e=>change(e.target.checked)}/> Optional page counts</label>
 <p>Count visits to selected pages in this browser only. These counts contain no answers or account details. We don’t send them to a server or use advertising cookies. Rejecting removes the counts.</p>
 {choice===true&&<details><summary>View counts on this device</summary><p>{Object.keys(pages).map(p=>pages[p]+" "+(visits[p]||0)).join(" · ")}</p></details>}
 <p>We remember your choice for 180 days. Global Privacy Control disables optional counts. Revisit this panel from the footer or Settings → Security. Your browser can also block or clear site data.</p>
 <div><button onClick={()=>save(optional)}>Save choices</button><button onClick={()=>save(false)}>Reject</button><button onClick={()=>ref.current.close()}>Close</button></div>
 </dialog></>
}
