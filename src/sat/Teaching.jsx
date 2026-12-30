import React,{useState} from "react";
import {guides} from "../website/guides.js";
import {library} from "./diagnostic.js";
import ExamGuide from "./ExamGuide.jsx";

function Graph({kind}) {
  const [v,set]=useState(({line:2,systems:7,quadratic:2,linear:10,nonlinear:2})[kind]??1);
  if(kind==="triangle")return <svg viewBox="0 0 300 165" role="img" aria-label="Right triangle with legs four and three, hypotenuse five">
    <path d="M40 135H200V15ZM185 135V120H200" fill="none" stroke="var(--accent)" strokeWidth="2"/>
    <g fill="currentColor"><text x="115" y="154">4</text><text x="210" y="85">3</text><text x="105" y="65">5</text><text x="54" y="129">A</text></g></svg>;
  const x=(1+Math.sqrt(1+4*v))/2;
  const [label,curves,points,low,high]=({
    line:["Slope",[[v+"x + 1",x=>v*x+1]],[[0,1],[2,2*v+1]],-3,4],
    systems:["Second intercept",[["2x + 1",x=>2*x+1],[v+" − x",x=>v-x]], [[(v-1)/3,2*(v-1)/3+1]],1,10],
    linear:["Right side",[["3x − 2",x=>3*x-2],[v,()=>v]], [[(v+2)/3,v]],1,10],
    nonlinear:["Inside the root",[["√(x + "+v+")",x=>Math.sqrt(x+v)],["x",x=>x]],[[x,x]],1,8],
    quadratic:["Horizontal shift",[["(x − "+v+")² − 4",x=>(x-v)**2-4]],[[v-2,0],[v+2,0],[v,-4]],0,5]
  })[kind];
  const X=x=>160+22*x,Y=y=>275-22*y;
  return <div className="graph">
    <div className="line">{curves.map(([f],j)=><strong key={j} style={{color:j?"var(--jade)":"var(--accent)"}}>y = {f}</strong>)}</div>
    <svg viewBox="0 0 360 400" role="img" aria-label={"Graph with highlighted coordinates "+points.join(" and ")}>
      {Array.from({length:23},(_,i)=>i-10).map(n=><g key={n} stroke={n?"var(--line)":"var(--muted)"}><path d={"M"+X(n)+" 0v400M0 "+Y(n)+"h360"}/>
        {n%2===0&&<g fill="currentColor" stroke="none" fontSize="10"><text x={X(n)+3} y={Y(0)+13}>{n}</text>{n!==0&&<text x={X(0)-16} y={Y(n)-3}>{n}</text>}</g>}</g>)}
      {curves.map(([,fn],j)=><polyline key={j} points={Array.from({length:401},(_,i)=>i/20-10).filter(x=>Number.isFinite(fn(x))).map(x=>X(x)+","+Y(fn(x))).join(" ")} fill="none" stroke={j?"var(--jade)":"var(--accent)"} strokeWidth="2.5"/>)}
      {points.map(([x,y],i)=><circle key={i} cx={X(x)} cy={Y(y)} r="5" fill="var(--ink)" stroke="var(--paper)"/>)}
    </svg>
    <label>{label} · {v}<input type="range" min={low} max={high} value={v} onChange={e=>set(Number(e.target.value))}/></label>
    <output>{points.map(pair=>"("+pair.map(z=>+z.toFixed(3)).join(", ")+")").join("  ·  ")}</output>
    <small>AceBoard graph · values rounded to three decimals</small>
  </div>;
}

export function Lesson({id,practice,completed,complete,open,back}) {
  const item=library.get(id),related=[...library.values()].filter(l=>l.domain===item.domain&&l.id!==id);
  const [revealed,reveal]=useState(false);
  return <div className="teaching">
    <button onClick={back}>← All lessons</button>
    <p className="kicker">{item.subject} / {item.domain}</p>
    <h1>{item.skill}</h1>
    <div className={item.visual?"lesson-columns":""}><article>
      <h2>{item.title}</h2><p>{item.explanation}</p>
      <div className="example"><small>Worked example</small><h3>{item.example}</h3>
        {revealed?<p>{item.solution}</p>:<button onClick={()=>reveal(true)}>Show reasoning →</button>}
      </div>
      {item.visual&&item.visual!=="triangle"&&<p>Move the slider and explain which coordinates changed. Then try the equations in <a href="https://www.desmos.com/calculator" target="_blank" rel="noreferrer">Desmos ↗</a>.</p>}
      <div className="line"><button className="solid" onClick={()=>practice(id)}>Check understanding →</button><button aria-pressed={completed} onClick={complete}>{completed?"✓ Read":"Mark as read"}</button></div>
    </article>{item.visual&&<Graph kind={item.visual}/>}</div>
    <h3>Continue studying</h3><div className="line">{related.map(l=><button key={l.id} onClick={()=>open(l.id)}>{l.skill} →</button>)}</div>
  </div>
}
const links=[
  ["College Board",[
    ["Full-length practice in Bluebook","https://satsuite.collegeboard.org/practice/practice-tests"],
    ["Student Question Bank","https://satsuite.collegeboard.org/practice/student-question-bank"],
    ["Printable practice tests and answers","https://satsuite.collegeboard.org/practice/practice-tests/paper"],
    ["How the SAT is structured","https://satsuite.collegeboard.org/sat/whats-on-the-test/structure"],
    ["What to bring on test day","https://satsuite.collegeboard.org/sat/what-to-bring-do/what-to-bring"]]],
  ["Khan Academy",[
    ["Official SAT preparation","https://www.khanacademy.org/test-prep/digital-sat"],
    ["SAT Math","https://www.khanacademy.org/test-prep/v2-sat-math"],
    ["SAT Reading and Writing","https://www.khanacademy.org/test-prep/sat-reading-and-writing"]]],
  ["Desmos",[
    ["Graphing calculator","https://www.desmos.com/calculator"],
    ["Plot equations and inspect intersections","https://help.desmos.com/hc/en-us/articles/4406040715149-Getting-Started-Desmos-Graphing-Calculator"],
    ["Sliders and movable points","https://help.desmos.com/hc/en-us/articles/202529069-Sliders-and-Movable-Points-in-a-Graph"]]]
];
export function Resources({go,preview}) {
  return <><h1>Official resources</h1><p>Open provider materials in a new tab. Practice papers are separate from AceBoard’s diagnostic.</p>
    {links.map(([name,group])=><section key={name}><h2>{name}</h2>{group.map(([name,url])=><a className="study-row" key={url} href={url} target="_blank" rel="noreferrer">{name} ↗</a>)}</section>)}
    {!preview&&<button onClick={()=>go("sat-resources")}>Record a Bluebook result →</button>}</>
}
export function Guidance({exam,study,go}) {
  if(!study&&(exam==="JAMB"||exam==="WAEC"))return <ExamGuide key={exam} exam={exam}/>;
  const guide=guides[exam];
  const parts=study?[
    ["Establish a baseline","Sit a timed test without checking solutions. Flag guesses even if you select an answer."],
    ["Separate gaps from slips","Work through one missed question again without a timer. If your method fails, open the linked lesson. If your method works, check whether you misread the task or ran short of time."],
    ["Check the skill again","Close the example, solve a fresh question, and explain the key step. Return to the skill in a few days. Compare first attempts separately from repeats."]
  ]:[["Format",guide.structure],...guide.sections,["Scores",guide.scoring],["Test day",guide.day]];
  return <><h1>{study?"How to study":"How the "+exam+" works"}</h1>
    {parts.map(([name,copy])=><section key={name}><h2>{name}</h2><p>{copy}</p></section>)}
    <button className="solid" onClick={()=>go("learn")}>Explore lessons →</button></>
}
