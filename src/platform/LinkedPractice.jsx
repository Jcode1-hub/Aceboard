import React, { useState } from "react";
import jamb from "../../content/linked/JAMB.json";
import waec from "../../content/linked/WAEC.json";
import neco from "../../content/linked/NECO.json";
import { letters, paperLink, scoreSheet, validateLinks } from "./linkedPapers.js";
import "./linkedPractice.css";

// Versioned snapshots verified against assessmentBanks by scripts/sync-linked.cjs.
// The student client needs no access to private assessment-bank collections.
const banks = [jamb,waec,neco].map(validateLinks);

function readSheet(storageKey, papers, exam) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const paper = papers.find(p => p.slug === saved?.slug);
    if (paper && Array.isArray(saved.numbers) && saved.answers &&
        saved.numbers.length && saved.numbers.every(n => paper.items.some(i=>i.number===n)) &&
        Object.values(saved.answers).every(k => [...letters(exam)].includes(k))) return saved;
  } catch { /* Storage may be disabled. Keep the active session in memory. */ }
  return null;
}

export default function LinkedPractice({ uid, exam, subjects, recordSheet, go }) {
  const bank = banks.find(b => b.exam === exam);
  const papers = bank?.papers.filter(p => subjects.includes(p.subject)) || [];
  const storageKey = "aceboard:sheet:" + uid + ":" + exam + ":" + bank?.version;
  const [sheet, set] = useState(() => readSheet(storageKey, papers, exam));
  const [warning, warn] = useState(false);
  const paper = papers.find(p=>p.slug===sheet?.slug);
  if (!papers.length) return null;

  function update(value) {
    set(value);
    try {
      if (value) localStorage.setItem(storageKey, JSON.stringify(value));
      else localStorage.removeItem(storageKey);
      warn(false);
    } catch { warn(true); }
  }
  function start(p, items=p.items) {
    update({slug:p.slug, numbers:items.map(i=>i.number), answers:{}, done:false});
    window.scrollTo(0,0);
  }
  if (!paper) return <section className="linked-practice">
    <h2>Past paper practice</h2>
    <p>Read the questions on Stepwise. Mark your answers here for a score and a worked explanation for each one.</p>
    <small>Selected questions from public transcriptions. Scores are for practice only.</small>
    {papers.map(p=><button className="study-row" key={p.slug} onClick={()=>start(p)}>
      <span><b>{p.subject}</b><small>{p.year} · {p.items.length} questions</small></span>
      <span>Start →</span>
    </button>)}
  </section>;

  const items = paper.items.filter(i=>sheet.numbers.includes(i.number));
  const score = scoreSheet(items, sheet.answers);
  const missed = score.rows.filter(r=>!r.correct);
  function finish() {
    if (sheet.done || score.skipped===score.total) return;
    update({...sheet,done:true});
    recordSheet?.(paper, score.rows);
    window.scrollTo(0,0);
  }
  function answer(number,key) {
    const answers = {...sheet.answers};
    if (answers[number]===key) delete answers[number];
    else answers[number]=key;
    update({...sheet,answers});
  }
  const link = n => <a href={paperLink(paper,n)} target="_blank" rel="noopener noreferrer"
    aria-label={"Open question "+n+" on Stepwise in a new tab"}>Q{n} ↗</a>;
  return <section className="linked-practice">
    <button onClick={()=>update(null)}>{sheet.done?"← All papers":"Discard sheet"}</button>
    <h2>{paper.subject} · {paper.year}</h2>
    {warning && <p role="alert">Device storage is unavailable. Keep this tab open.</p>}
    {!sheet.done ? <>
      <p>Tap a question number to read it on Stepwise, then return here to mark your answer. Only the listed questions count.</p>
      <div className="line">
        <a className="paper-open" href={paperLink(paper,items[0].number)} target="_blank" rel="noopener noreferrer">Open Stepwise paper ↗</a>
        <small aria-live="polite">{score.total-score.skipped} of {score.total} answered</small>
      </div>
      {items.map(({number})=><div className="answer-strip" key={number} role="group" aria-label={"Question "+number}>
        {link(number)}
        {[...letters(exam)].map(k=><button key={k} aria-pressed={sheet.answers[number]===k}
          aria-label={"Question "+number+", "+k} onClick={()=>answer(number,k)}>{k}</button>)}
      </div>)}
      <div className="line">
        <button className="solid" disabled={score.total===score.skipped} onClick={finish}>Check answers</button>
        {score.skipped>0 && <small>{score.skipped} unanswered · skips count as missed</small>}
      </div>
    </> : <>
      <h3 role="status">{score.correct} of {score.total} correct</h3>
      <small>{score.incorrect} incorrect · {score.skipped} skipped · AceBoard practice score</small>
      <div className="line">
        {missed.length>0 && <button className="solid" onClick={()=>start(paper,missed)}>Retry missed ({missed.length})</button>}
        <button onClick={()=>start(paper)}>Retake set</button>
        <button onClick={()=>go("analytics")}>Progress →</button>
      </div>
      {score.rows.map(r=><article key={r.number}>
        {link(r.number)} <b>{r.correct?"Correct · "+r.key:(r.choice?"You chose "+r.choice:"Skipped")+" · Answer "+r.key}</b>
        <p>{r.why}</p>
      </article>)}
    </>}
  </section>;
}
