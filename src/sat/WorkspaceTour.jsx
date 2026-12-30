import AceMascot from "../platform/AceMascot.jsx";
import React, {useEffect, useRef, useState} from "react";

const tips = {
  home: "Come back here for your plan, challenges and leaderboard.",
  learn: "Pick a subject, then a topic. Work through a lesson before trying it yourself.",
  practice: "Complete a five-question drill to earn league XP.",
  leaderboard: "See this week’s rankings for your exam.",
  bank: "Open the question bank for longer practice.",
  full: "Try the timed modules in Test 1. Review your result to decide what to study next.",
  words: "Use the word decks to practise vocabulary in context.",
  saved: "Bookmark a question to revisit it here.",
  analytics: "Check your results and look for skills to revisit.",
  study: "Learn how to review mistakes and plan your next session.",
  guide: "Check the exam format, scoring and test-day advice.",
  search: "Look up a lesson, subject or available question.",
  resources: "Find official SAT materials and calculator tutorials.",
  cards: "Create a revision deck, practise recall and download a copy for offline study.",
  coach: "Ask for help with a step you don’t understand.",
  colleges: "Explore universities and check entry requirements.",
  about: "Choose your avatar, manage your account or sign out.",
};

export default function WorkspaceTour({exam, links, Glyph, finish}) {
  const dialog = useRef(null);
  const heading = useRef(null);
  const [step, setStep] = useState(0);
  const sat = exam === "SAT";
  const pages = [
    ["Your "+exam+" workspace", "Each exam has its own plan. Open the menu and choose Switch to change exams or add another one.", ["home","settings"]],
    ["Start studying", sat ? "Choose a section or take a test to find a starting point." : "Start with the exam guide if you’re unsure what to study.", ["learn","practice",sat||exam==="JAMB"?"full":"guide"]],
    ["Practice and compete","Open the question bank or earn XP in drills.",["bank","leaderboard"]],
    ["Review your work", "Return to tricky questions and see how you’re doing.", ["saved","analytics",sat?"words":"search"]],
    ["Study tools", "Find help with your next study session.", sat?["guide","study","resources"]:["study","cards","coach"]],
    ["Beyond the exam", "To replay this tour, open the menu, tap your name and choose Tour this workspace.", sat?["coach","colleges","about"]:["colleges","about"]],
  ];
  const [title, description, items] = pages[step];
  const settings = exam==="JAMB" ? "Set a UTME target and choose three subjects alongside Use of English." :
    sat ? "Set your test date and target score." : "Choose your subjects, exam date and target grade.";
  useEffect(()=>{
    const el=dialog.current;
    el.showModal();
    return ()=>el.close();
  },[]);
  useEffect(()=>{
    heading.current.focus({preventScroll:true});
    dialog.current.scrollTop=0;
  },[step]);
  return <dialog className="study-dialog tour" ref={dialog} aria-labelledby="tour-title"
    onCancel={event=>{event.preventDefault();finish()}}>
    <header><span className="kicker">{exam} · {step+1} of {pages.length}</span>
      <button onClick={()=>finish()}>Skip tour</button></header>
    <progress max={pages.length} value={step+1} aria-label="Tour progress"/>
    <div aria-live="polite" aria-atomic="true">
      <div className="tour-step" key={step}>
        <AceMascot mood={step===pages.length-1?"joy":["wink","study","think","fire"][step%4]}/>
        <h2 ref={heading} tabIndex={-1} id="tour-title">{title}</h2>
        <p>{description}</p>
        {items.map(id=><button key={id} className="tour-link" onClick={()=>finish(id)}>
          <Glyph name={id}/><span>{links[id] || (id==="settings"?"Plan settings":"Profile & account")}<small>{id==="settings"?settings:exam==="JAMB"&&id==="full"?"Pick a year, subjects and mode. Save and exit to pause.":tips[id]}</small></span>→
        </button>)}
      </div>
    </div>
    <footer>{step>0&&<button onClick={()=>setStep(step-1)}>← Back</button>}
      <button className="solid" onClick={()=>step===pages.length-1?finish():setStep(step+1)}>
        {step===pages.length-1?"Finish tour":"Next →"}
      </button></footer>
  </dialog>;
}
