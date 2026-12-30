import React, { useEffect, useState } from "react";
import { containsRetiredQuestions } from "../content/catalog.js";


function ChallengeAnswerInput({ question, value, onChange, index }) {
  if (question.questionType === "multipleSelect") return question.options.map((option, optionIndex) => <label key={optionIndex}><input type="checkbox" checked={Array.isArray(value) && value.includes(optionIndex)} onChange={() => { const current = Array.isArray(value) ? value : []; onChange(current.includes(optionIndex) ? current.filter((item) => item !== optionIndex) : [...current, optionIndex]); }}/><span>{option}</span></label>);
  if (question.questionType === "trueFalse" && !question.options?.length) return <select className="ab-select" aria-label={`Answer for question ${index + 1}`} value={value ?? ""} onChange={(event) => onChange(event.target.value)}><option value="">Choose true or false</option><option value="true">True</option><option value="false">False</option></select>;
  if (question.options?.length) return question.options.map((option, optionIndex) => <label key={optionIndex}><input type="radio" name={question.id} checked={String(value) === String(optionIndex)} onChange={() => onChange(optionIndex)}/><span>{option}</span></label>);
  return <input className="ab-input" aria-label={`Answer for question ${index + 1}`} type={["numeric", "gridIn"].includes(question.questionType) ? "number" : "text"} value={value ?? ""} onChange={(event) => onChange(event.target.value)} placeholder="Enter your answer"/>;
}

export default function ChallengeHub({ area, examId, uid, go, getActiveChallenges, startChallenge, submitChallenge }) {
  const [challenges, setChallenges] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [reviewMode, setReviewMode] = useState(false);
  const [retry, refresh] = useState(0);
  const [now, setNow] = useState(Date.now());
  const key = id => "aceboard:challenge:"+uid+":"+id;
  const submitted = React.useRef(false);
  const remainingSeconds = session ? Math.max(0, Math.ceil((session.session.expiresAt - now) / 1000)) : 0;

  useEffect(() => {
    if (!session) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [session]);

  useEffect(() => {
    if (!session) return;
    try { sessionStorage.setItem(key(session.session.challengeId), JSON.stringify(answers)); }
    catch { /* The attempt still works with session storage disabled. */ }
    if (!remainingSeconds && !submitted.current && !busy) {
      submitted.current = true;
      submit();
    }
  }, [answers, session, remainingSeconds, busy]);

  useEffect(() => {
    let active = true;
    setLoading(true); setLoadError("");
    getActiveChallenges().then(({challenges}) => {
      if (active) setChallenges(challenges.filter(c=>c.exam===examId && !containsRetiredQuestions(c)));
    }).catch(() => {
      if(active) setLoadError("Couldn’t load challenges. Check your connection and refresh.");
    }).finally(() => {if(active) setLoading(false)});
    return () => { active=false };
  }, [area, examId, retry]);

  async function start(id) {
    setBusy(true); setLoadError("");
    try {
      const payload = await startChallenge(id);
      if (payload.challenge.exam !== examId || containsRetiredQuestions(payload.challenge)) throw new Error("This challenge uses retired questions and is no longer available.");
      let draft = {};
      try {draft = JSON.parse(sessionStorage.getItem(key(id))) || {}} catch {}
      submitted.current = false; setNow(Date.now());
      setSession(payload); setAnswers(draft); setReviewMode(false); setResult(null); }
    catch (error) { setLoadError(error?.message || "Could not start this challenge."); }
    finally { setBusy(false); }
  }

  async function submit(event) {
    event?.preventDefault();
    if (!session || busy) return;
    if (remainingSeconds && !reviewMode) { setReviewMode(true); return; }
    setBusy(true); setLoadError("");
    try {
      const payload = await submitChallenge(session.session.challengeId, answers);
      setResult(payload.result);
      setSession(null);
      try {sessionStorage.removeItem(key(session.session.challengeId))} catch {}
    }
    catch (error) { setLoadError(error?.message || "Could not submit this challenge."); }
    finally { setBusy(false); }
  }

  return <main className="ab-page ab-learning-page"><section className="ab-subpage-hero"><div><span className="ab-eyebrow">{examId} · CHALLENGES</span><h1>Practice together. <em>Earn your place.</em></h1><p>One timed attempt per challenge. Your answers submit when the clock runs out. Stay online to record your score.</p></div>{!session && <button className="ab-button ab-button-light" onClick={()=>go("leaderboard")}>Leaderboard →</button>}</section>{loadError && <p className="ab-challenge-error" role="status">{loadError}</p>}{result && <section className="ab-challenge-result ab-panel"><span className="ab-eyebrow">YOUR RESULT</span><h2>{result.score}%</h2><p>{result.correct} correct · {result.answered ?? Object.values(answers).filter(a=>String(a).length).length} answered · {result.unanswered ?? result.total - Object.values(answers).filter(a=>String(a).length).length} unanswered</p><button className="ab-text-button" onClick={() => { setResult(null); setLoadError(""); }}>Back to challenges →</button></section>}{session ? <form className="ab-challenge-runner ab-panel" onSubmit={submit}><div className="ab-challenge-run-head"><span className="ab-eyebrow">{session.challenge.exam} · {session.challenge.title}</span><strong>{Math.floor(remainingSeconds / 60)}:{String(remainingSeconds % 60).padStart(2, "0")}</strong></div><p className="ab-challenge-runner-note">This attempt is timed and submitted to the server for scoring.</p>{!reviewMode && remainingSeconds ? session.challenge.questions.map((question, index) => <fieldset className="ab-challenge-question" key={question.id}><legend><b>{index + 1}.</b> {question.question || question.stem}</legend>{question.passage && <p>{question.passage}</p>}{<ChallengeAnswerInput question={question} value={answers[question.id]} index={index} onChange={(value) => setAnswers((previous) => ({ ...previous, [question.id]: value }))}/>}</fieldset>) : <section className="ab-challenge-review"><h2>Review your responses</h2>{session.challenge.questions.map((question, index) => <p key={question.id}>Question {index + 1} <strong>{answers[question.id]?.length === 0 || answers[question.id] === undefined || answers[question.id] === "" ? "Unanswered" : "Answered"}</strong></p>)}<button type="button" className="ab-button ab-button-light" onClick={() => setReviewMode(false)}>Return to questions</button></section>}<button className="ab-button ab-button-dark" disabled={busy}>{busy ? "Submitting…" : !remainingSeconds ? "Retry submission" : reviewMode ? "Submit final answers" : "Review answers"}</button></form> : !result && <section className="ab-challenge-list">{loading ? <div className="ab-panel"><p className="ab-muted">Finding scheduled challenges…</p></div> : challenges.length ? challenges.map((item) => <article className="ab-challenge-event ab-panel" key={item.id}><div><span className="ab-eyebrow">{item.challengeType || "EXAM"} · {item.exam}{item.subject ? ` · ${item.subject}` : ""}</span><h2>{item.title}</h2><p>{item.description}</p><small>{item.questions.length} {item.questions.length===1?"question":"questions"} · {Math.ceil(item.durationSeconds / 60)} min</small></div><button className="ab-button ab-button-dark" onClick={() => start(item.id)} disabled={busy}>{busy ? "Starting…" : "Start challenge →"}</button></article>) : loadError ? null : <div className="ab-empty-state"><h3>No scheduled {examId} challenges right now</h3><p>Check back for the next event. In the meantime, try a lesson or practise a topic.</p></div>}</section>}{!session && !result && <div className="ab-challenge-footer"><button className="ab-button ab-button-light" disabled={loading || busy} onClick={() => refresh(n=>n+1)}>Refresh challenge list</button></div>}</main>;
}
