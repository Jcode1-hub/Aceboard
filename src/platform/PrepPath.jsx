import React from "react";
import { LESSONS } from "../learning/catalog.js";
import { selectedExamSubjects } from "./personalization.js";
import { EXAM_LIST } from "../exams/registry.js";
import { studyPath } from "./studyTools.js";
import { buildPack, packHtml } from "./offlinePack.js";

export default function PrepPath({exam, account, go, practice, stats = {}, progress = {}, eligible = [], openLesson, start}) {
  const subjects = selectedExamSubjects(account, exam, EXAM_LIST);
  const ready = account.targets?.[exam]?.subjects?.length && (exam !== "JAMB" || subjects.length === 4);
  const path = studyPath(exam, ready ? subjects : [], LESSONS, progress, stats);
  const next = path.find(r => r.next);
  const pool = eligible.filter(q => q.exam === exam && subjects.includes(q.subject));
  const notes = path.flatMap(r => r.notes);
  const pack = practice && ready ? buildPack(exam, subjects, notes, pool) : [];
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([packHtml(exam,pack)], { type:"text/html" }));
    link.download = "AceBoard-" + exam + "-practice.html";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }
  const completed = notes.filter(l => progress[l.id]?.completedAt).length;
  return <>
    {practice && <><div className="kicker">{exam}</div><h1>Question bank</h1></>}
    {!ready ? <section className="main-step"><h2>Choose your subjects</h2>
      <p>{exam === "JAMB" ? "Use of English is included. Choose the other three subjects for your course." : "Choose the subjects you’re sitting so your plan follows your papers."}</p>
      <button className="solid" onClick={() => go("settings")}>Choose subjects →</button></section> :
      <>
        <section className="main-step">
          <div className="kicker">{practice ? "Practice bank" : next?.total ? "From your answers" : "Next step"}</div>
          {practice && pool.length ? <>
            <h2>{pool.length} practice questions</h2>
            <button className="solid" onClick={() => start(exam)}>Set up practice →</button>
          </> : <>
            <h2>{next?.next.title || (notes.length ? "Revisit a topic" : "Make a revision deck")}</h2>
            {practice && <p>Past questions for these subjects aren’t available yet. {notes.length ? "Try a lesson check or study your flashcards." : "Practise with your own notes."}</p>}
            {next && <p>{next.subject} · {next.next.estimatedMinutes} min{next.total ? " · " + next.accuracy + "% across your last " + next.total + " answers" : ""}</p>}
            <div className="line">
              {next && <button className="solid" onClick={() => openLesson(next.next)}>Open lesson →</button>}
              <button onClick={() => go("cards")}>Flashcards</button>
            </div>
          </>}
        </section>
        <div className="line"><h3>Your subjects</h3>{notes.length > 0 && <small>{completed} of {notes.length} lessons complete</small>}</div>
        <ol className="prep-path">{path.map(({subject,notes,next,accuracy,total}) => {
          const lesson = next || notes[0];
          const count = pool.filter(q => q.subject === subject).length;
          const practise = practice && count > 0;
          return <li key={subject} data-done={!!lesson && !next}>
            <button className="study-row" onClick={() => practise ? start(exam,subject) : lesson ? openLesson(lesson) : go("cards")}>
              <span><b>{subject}</b><small>{practise ? count + " questions" : lesson ? lesson.topic : "Revise with your notes"}{total ? " · " + accuracy + "% correct" : ""}</small></span>
              <span>{practise ? "Practise" : !lesson ? "Cards" : next ? "Study" : "Review"} →</span>
            </button></li>;
        })}</ol>
        {pack.length>0 && <section className="example">
          <h3>Practise offline</h3>
          <p>Open the downloaded file in a browser without data. Includes {notes.length} self-rated lesson checks{pack.length>notes.length ? " and "+(pack.length-notes.length)+" practice questions" : ""}. Your answers stay on this device.</p>
          <button onClick={download}>Download {exam} practice ↓</button>
        </section>}
      </>}
    <div className="line">
      <button onClick={() => go("learn")}>All {exam} lessons</button>
      {practice ? <><button onClick={() => go("question-search")}>Search questions</button>
        <button onClick={() => go("saved")}>Saved questions</button>
        <button onClick={() => go("missed")}>Missed questions</button></> :
        <><button onClick={() => go("bank")}>Question bank →</button><button onClick={() => go("practice")}>Drills →</button></>}
    </div>
  </>;
}

