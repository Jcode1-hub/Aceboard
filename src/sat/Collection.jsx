import React,{useState,useRef,useEffect,useContext} from "react";
import {Avatar,Look} from "./Avatar.jsx";
import {outfitPatch} from "../platform/aceLook.js";
import "./collection.css";

const tabs={color:["Blue","Mint","Peach","Rose","Violet"],skin:["Classic","Comet","Pilot","Ninja","Royal"],eyes:["smile","wink","fire","joy","think"],glasses:["None","Round","Square","Shades","Goggles"],hat:["Cap","None","Headphones","Crown","Halo","Beanie"],bg:["Night","Ocean","Orchid","Forest","Ember","Cloud"],border:["None","Silver","Gold","Platinum","Diamond","Champion"]};
const labels={color:"Color",skin:"Skin",eyes:"Eyes",glasses:"Eyewear",hat:"Accessory",bg:"Background",border:"Border"};
const titles={skin:"Ace skins",border:"Avatar frames",title:"Titles",effect:"Profile effects",flame:"Streak flames",badge:"Badges"};
const faces={smile:"Bright",wink:"Wink",fire:"Fierce",joy:"Happy",think:"Curious"};
const flameColors={Classic:"#ff852b",Ocean:"#32bffa",Cosmic:"#b675fc",Solar:"#ffc72f"};
export function Flame({type,active=true}){
 return <svg width="20" height="24" viewBox="0 0 20 24" aria-hidden="true" fill={active?flameColors[type]||flameColors.Classic:"#94a1b7"}><path d="M10 0Q12 7 4 10L3 6C-6 29 26 28 18 10L15 14Q16 6 10 0"/><path d="M10 12Q2 20 10 22Q17 20 10 12" fill="#fff5bd"/></svg>
}
function prizes(s){
 const questions=s.solved||0,lessons=s.learned?.length||0;
 const streak=n=>[s.longest,n,"Build a "+n+"-day streak"];
 const xp=n=>[s.xp,n,"Earn "+n+" XP"];
 const correct=n=>[questions,n,"Get "+n+" distinct questions right"];
 const drills=n=>[s.total,n,"Finish "+n+" XP drills"];
 const lessonsRead=n=>[lessons,n,"Complete "+n+" lessons"];
 const win=n=>[s.history.filter(h=>h.rank<=n).length,1,"Finish in the top "+n+" of a weekly league"];
 return {
 skin:{Comet:xp(20),Pilot:lessonsRead(3),Ninja:correct(5),Royal:win(3)},
 border:{...Object.fromEntries(tabs.border.slice(1,5).map((t,i)=>[t,[s.tier,i+1,"Reach "+t+" League"]])),Champion:win(1)},
 title:{"First Flight":xp(10),"Quick Study":lessonsRead(2),"On a Roll":streak(3),"Sharp Shooter":correct(5),"Centurion":xp(100),"Trailblazer":drills(15),"League Leader":win(1)},
 effect:{Sparkles:xp(30),Orbit:drills(5),Aurora:streak(5),Lightning:xp(250),Supernova:win(3)},
 flame:{Ocean:streak(3),Cosmic:streak(7),Solar:streak(30)},
 badge:{"Bookworm":lessonsRead(1),"First Strike":drills(1),"Hat Trick":correct(3),"High Five":drills(5),"Dedicated":streak(7),"All Star":xp(500)}
 };
}
export function Insignia({kit}){
 return <span className="insignia">{kit.badge&&<span title={kit.badge}>✦ {kit.badge}</span>} {kit.title&&<span>{kit.title}</span>}</span>
}
function Face({look}){
 return <Look.Provider value={look}><Avatar id="Custom"/></Look.Provider>
}
function Editor({initial,catalog,close,commit,status,busy}){
 const ref=useRef(null),[look,change]=useState(initial),[tab,switchTo]=useState("color");
 useEffect(()=>{const el=ref.current;el.showModal();return()=>el.close()},[]);
 return <dialog className="kit-modal" aria-label="Customize avatar" ref={ref} onCancel={e=>{e.preventDefault();close()}}>
   <div className="kit-header"><h2>Customize avatar</h2><button onClick={close} disabled={busy} aria-label="Close editor">×</button></div>
   <div className="kit-preview"><Face look={look}/></div>
   <div className="kit-tabs">{Object.entries(labels).map(([key,label])=><button key={key} aria-pressed={tab===key} onClick={()=>switchTo(key)}>{label}</button>)}</div>
   <div className="kit-options">{tabs[tab].map(v=>{
    const [n,target,hint]=catalog[tab]?.[v]||[1,1];
    return <button key={v} disabled={n<target} title={hint} aria-pressed={(look[tab]||tabs[tab][0])===v} onClick={()=>change({...look,[tab]:v})}>
      <Face look={{...look,[tab]:v}}/><span>{faces[v]||v}{n<target?" · Locked":""}</span></button>
   })}</div>
   <footer>{status||"This look applies across all exams."}<button className="solid" disabled={busy} onClick={()=>commit({...look,color:look.color||"Blue",glasses:look.glasses||"None",eyes:look.eyes||"smile"},true)}>Save avatar</button></footer>
 </dialog>
}
export default function Collection({s,account,name,save,go,autoOpen}){
 const kit=useContext(Look),catalog=prizes(s),[editing,edit]=useState(autoOpen),[status,say]=useState(""),[busy,wait]=useState(false);
 const all=Object.values(catalog).flatMap(section=>Object.values(section));
 const unlocked=all.filter(([a,b])=>a>=b).length;
 async function commit(selection,custom=false){
   if(busy)return;
   wait(true);say("");
   try{
     await save(outfitPatch(account,s.exam,selection,custom));
     edit(false);say(custom?"Ace updated across all exams.":"Saved.");
   }catch{say("Couldn’t save. Check your connection and try again.")}
   finally{wait(false)}
 }
 return <div className="collection">
   <button onClick={()=>go("leaderboard")}>← Leaderboard</button>
   <header className="kit-top">
    <div className="kit-preview"><Face look={kit}/></div><div><small>{s.exam} · {unlocked} of {all.length} unlocked</small><h1>Collection</h1>
    <strong>{name}</strong> <Insignia kit={kit}/></div>
    <button disabled={s.offline||s.loading} onClick={()=>{say("");edit(true)}}>Customize avatar</button>
   </header>
   <p role="status">{s.offline?"Reconnect to check your unlocks.":s.loading?"Loading rewards…":status||"Ace wears your look across all exams. Titles, badges and streaks belong to each exam."}</p>
   {editing&&!s.loading&&!s.offline&&<Editor {...{catalog,commit,status,busy}} initial={kit} close={()=>edit(false)}/>}
   {Object.entries(catalog).map(([key,items])=><section key={key}><h2>{titles[key]}</h2>
   <div className="prizes">{Object.entries(items).map(([value,[n,target,hint]],i)=>{
     const equipped=kit[key]===value,locked=!equipped&&n<target;
     const label=equipped?"Equipped":locked?"Locked":"Equip";
     const look={...kit,[key]:value};
     return <button key={value} disabled={locked||busy||s.loading||s.offline} aria-pressed={equipped} onClick={()=>commit({...kit,[key]:equipped?"":value},["skin","border","effect"].includes(key))}>
       <div className="prize-art">{key==="flame"?<Flame type={value}/>:key==="badge"?<b className={"stamp stamp"+i}>{["✎","ϟ","✦","Ⅴ","♨","★"][i]}</b>:key==="title"?<strong>{value}</strong>:<Face look={look}/>}</div>
       <strong>{value}{key==="skin"?" Ace":""}</strong><small>{hint}</small>
       <progress value={Math.min(n,target)} max={target}/><span>{label} · {Math.min(n,target)} / {target}</span>
     </button>
   })}</div></section>)}
 </div>
}
