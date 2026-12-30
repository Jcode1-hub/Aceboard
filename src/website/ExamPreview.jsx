import React, { useEffect, useRef, useState } from "react";

// Small, unscored concept explorers. No question-bank records or student attempts.
export const previews = {
  JAMB: {
    color:"#087258", purpose:"Nigerian university entrance", subject:"Physics",
    title:"Travel at a steady 6 m/s", choices:["2 s","4 s","6 s"],
    result:i=>"6 m/s × "+(2*i+2)+" s = "+(12*i+12)+" m",
  },
  WAEC: {
    color:"#244cb7", purpose:"West African school certificate", subject:"Economics",
    title:"Explore a demand curve", choices:["₦100","₦200","₦300"],
    result:i=>[60,40,20][i]+" units demanded at this price",
  },
  NECO: {
    color:"#087481", purpose:"Nigerian secondary certificate", subject:"Chemistry",
    title:"Heat a sample of ice", choices:["Ice","Water","Steam"],
    result:i=>["Particles vibrate in fixed positions","Particles slide past one another","Particles move freely, far apart"][i],
  },
  IGCSE: {
    color:"#973861", purpose:"Cambridge secondary education", subject:"Mathematics",
    title:"Change the gradient of y = mx", choices:["m = −1","m = 0","m = 1"],
    result:i=>["The line falls from left to right","The line lies on the x-axis","The line rises from left to right"][i],
  },
  SAT: {
    color:"#2852c9", purpose:"Undergraduate admissions", subject:"Math",
    title:"Scale a right triangle", choices:["× 1","× 2","× 3"],
    result:i=>"("+3*(i+1)+")² + ("+4*(i+1)+")² = ("+5*(i+1)+")²",
  },
  ACT: {
    color:"#6043ae", purpose:"Undergraduate admissions", subject:"Science",
    title:"Compare seedling growth", choices:["Day 1","Day 4","Day 7"],
    result:i=>"Plant B is "+[1,3,4][i]+" cm taller than plant A",
  },
  IELTS: {
    color:"#ad3545", purpose:"English language proficiency", subject:"Speaking",
    title:"Build a spoken answer", choices:["Point","Reason","Detail"],
    result:i=>["Start with a direct answer","Explain your preference","Add a specific example"][i],
  },
};

function Diagram({ id, i }) {
  if (id==="IELTS") return <span className="spoken-example">“{["I write by hand.","It helps me slow down.","I sketch a map after each chapter."][i]}”</span>;
  const k = i+1;
  return <svg aria-hidden="true" viewBox="0 0 190 66" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    {id==="SAT" && <g transform={"translate("+(95-11*k)+" "+(28-8*k)+")"}>
      <path d={"M0 0V"+20*k+"H"+30*k+"Z"} fill="currentColor" fillOpacity=".1" transform="scale(0.72 0.81)"/>
      <path d={"M0 "+(16.2*k-6)+"h6v6"}/>
      <text x="-10" y={8*k+4}>{3*k}</text><text x={11*k} y={16*k+12}>{4*k}</text><text x={11*k+10} y={8*k-4}>{5*k}</text>
    </g>}
    {id==="JAMB" && <>
      <path d="M17 44H173" opacity=".25"/><path d={"M17 44H"+(17+52*k)} strokeWidth="4"/>
      {[0,1,2,3].map(j=><g key={j}><circle cx={17+j*52} cy="44" r="3" fill="currentColor"/><text x={17+j*52} y="61">{j*12} m</text></g>)}
      <g transform={"translate("+52*k+" 0)"}><path d="M3 29v-7l7-1 5-7h9l5 8 3 1v6H3Z"/><circle cx="10" cy="30" r="3"/><circle cx="26" cy="30" r="3"/></g>
    </>}
    {id==="IGCSE" && <>
      <path d="M22 33H168M95 1V65" opacity=".4"/>
      <path d={["M64 2L126 64","M30 33H160","M64 64L126 2"][i]} strokeWidth="3"/>
      <circle cx="95" cy="33" r="3" fill="currentColor"/><text x="178" y="37">x</text><text x="105" y="10">y</text>
    </>}
    {id==="WAEC" && <>
      <path d="M44 1V55H166" opacity=".5"/><path d="M44 3L164 51"/>
      <path d={"M44 "+(39-i*12)+"H"+(134-i*30)+"V55"} strokeDasharray="3 3" opacity=".6"/>
      <circle cx={134-i*30} cy={39-i*12} r="5" fill="currentColor"/>
      <text x="22" y={43-i*12}>₦{100*k}</text><text x={134-i*30} y="65">{60-i*20}</text>
    </>}
    {id==="NECO" && Array.from({length:12},(_,j)=>
      <circle key={j} cx={i===2?32+(j%4)*40+(j%2)*8:67+(j%4)*18+(i===1?Math.sin(j*5)*5:0)}
        cy={15+Math.floor(j/4)*18+(i===0?0:Math.cos(j*6.9)*6)} fill="currentColor" fillOpacity=".3" r="6"/>)}
    {id==="ACT" && <>
      <path d="M34 60H156"/>{[[2,4,6],[3,7,10]].map((series,j)=><g key={j}>
        <rect x={54+50*j} width="32" y={60-4.5*series[i]} height={4.5*series[i]} fill="currentColor" fillOpacity={j ? .8 : .25}/>
        <text x={70+50*j} y={55-4.5*series[i]}>{j?"B":"A"} · {series[i]}</text></g>)}
    </>}
  </svg>;
}

// Cards play a worked illustration once. Only guides have manipulable controls.
function CompactPreview({id, preview}) {
  const card = useRef(null);
  const [frame, setFrame] = useState(0);
  useEffect(()=>{
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer;
    function start() {
      clearInterval(timer);
      if (motion.matches) return setFrame(2);
      let i=0;
      setFrame(i);
      timer=setInterval(()=>{
        setFrame(++i);
        if (i===2) clearInterval(timer);
      },1600);
    }
    const observer = typeof IntersectionObserver === "function" && new IntersectionObserver(entries=>{
      if (entries.some(entry=>entry.isIntersecting)) {
        observer.disconnect();
        start();
      }
    },{threshold:.4});
    if (observer && !motion.matches) observer.observe(card.current);
    else start();
    motion.addEventListener("change", start);
    return ()=>{
      if (observer) observer.disconnect();
      clearInterval(timer);
      motion.removeEventListener("change",start);
    };
  },[]);
  return <span ref={card} className="concept compact-demo" aria-hidden="true">
    <span className="concept-title"><span>{preview.subject}</span><span>Demo</span></span>
    <strong>{preview.title}</strong>
    <span className="concept-visual" key={frame}><Diagram id={id} i={frame}/></span>
    <span className="demo-result">{preview.choices[frame]} · {preview.result(frame)}</span>
  </span>;
}

export default function ExamPreview({id, compact=false}) {
  const [index,select] = useState(0);
  const preview = previews[id];
  if (compact) return <CompactPreview id={id} preview={preview}/>;
  return <div className="concept">
    <div className="concept-title"><span>{preview.subject}</span><span>Preview</span></div>
    <strong>{preview.title}</strong>
    <div className="concept-visual" key={index}><Diagram id={id} i={index}/></div>
    <div className="concept-switch" role="group" aria-label={id+" · "+preview.title}>
      {preview.choices.map((label,i)=><button key={label} aria-pressed={index===i} onClick={()=>select(i)}>{label}</button>)}
    </div>
    <output>{preview.result(index)}</output>
  </div>;
}
