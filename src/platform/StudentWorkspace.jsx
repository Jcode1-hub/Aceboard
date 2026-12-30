import {playLessonSound} from "../sat/lessonFeedback.js";
import Rankings from "./Rankings.jsx";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { retiredExam } from "../content/catalog.js";
import { EXAM_LIST, getExamConfig } from "../exams/registry.js";
import { LESSONS, getLessonById } from "../learning/catalog.js";
import { buildSyllabusProgress, getExamPracticeAvailability, getPracticeEligibleQuestions, lessonsFor, validateOfficialSatResult } from "./workspace.js";
import ChallengeHub from "./ChallengeHub.jsx";
import ContentReviewHub from "./ContentReviewHub.jsx";
import { selectedExamSubjects, accountMenuDestination, canRenderContentReview, filterLessonsForStudent, filterQuestionsForStudent, lessonNavigationTarget, selectedExamIds, shouldDismissAccountMenu, summarizeSelectedExamActivity } from "./personalization.js";
import "./workspace.css";
import "./personalization.css";
import "./studentTheme.css";

const cx = (...items) => items.filter(Boolean).join(" ");
const Icon = ({ children }) => <span className="ab-icon" aria-hidden="true">{children}</span>;

function AccountMenu({ user, onSignOut, onOpenLegacy }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => { if (shouldDismissAccountMenu("pointerdown", rootRef.current?.contains(event.target))) setOpen(false); };
    const closeEscape = (event) => { if (shouldDismissAccountMenu("escape")) setOpen(false); };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => { document.removeEventListener("pointerdown", closeOutside); document.removeEventListener("keydown", closeEscape); };
  }, [open]);
  const actions = [
    ["profile", "Profile"], ["settings", "Settings"], ["account", "Account"],
    ["signOut", "Sign out"], ["deleteAccount", "Delete account"],
  ];
  return <div className="ab-account-menu" ref={rootRef}>
    <button className="ab-avatar" aria-label="Open account menu" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((value) => !value)}>{(user?.displayName || "S").slice(0, 1).toUpperCase()}</button>
    {open && <div className="ab-account-popover" role="menu">{actions.map(([id, label]) => <button key={id} role="menuitem" className={id === "deleteAccount" ? "is-danger" : ""} onClick={() => {
      setOpen(false);
      if (id === "signOut") onSignOut();
      else onOpenLegacy(id === "deleteAccount" ? "delete-account" : accountMenuDestination(id));
    }}>{label}</button>)}</div>}
  </div>;
}

export function WorkspaceHeader({ user, onSignOut, onOpenLegacy, onToggleSidebar }) {
  return <header className="ab-topbar ab-global-topbar">
    <button type="button" className="ab-brand" onClick={onToggleSidebar} aria-label="AceBoard · Toggle sidebar"><span className="ab-mark">A</span>AceBoard</button>
    <div className="ab-top-actions">
      <span className="ab-greeting">{user?.displayName ? `Welcome back, ${user.displayName.split(" ")[0]}` : "Your learning"}</span>
      <AccountMenu user={user} onSignOut={onSignOut} onOpenLegacy={onOpenLegacy}/>
    </div>
  </header>;
}

function QuestionCollection({ title, items, unavailableCount, onToggleBookmark, onStart, onBack, onShowSaved, onShowMissed, area }) {
  return <main className="ab-page ab-learning-page">
    <section className="ab-subpage-hero ab-review-hero"><div><span className="ab-eyebrow">QUESTION REVIEW</span><h1>{title}</h1><p>Review your answers and retry questions from this exam.</p></div><button className="ab-button ab-button-light" onClick={onBack}>Back to practice</button></section>
    <div className="ab-review-switch"><button className={area === "saved" ? "is-active" : ""} onClick={onShowSaved}>Saved questions</button><button className={area === "missed" ? "is-active" : ""} onClick={onShowMissed}>Missed questions</button></div>
    {unavailableCount > 0 && <p className="ab-review-notice" role="status">{unavailableCount} saved or missed record{unavailableCount === 1 ? " is" : "s are"} unavailable in the current catalog. Your history is preserved.</p>}
    {items.length ? <section className="ab-question-collection">{items.map((question) => <article className="ab-question-card" key={question.id}><div className="ab-question-meta">{question.exam} · {question.subject} · {question.topic}</div><h2>{question.question || question.stem}</h2>{question.passage && <p>{question.passage}</p>}<ol type="A">{(question.options || []).map((option, index) => <li key={`${question.id}-${index}`}>{option}</li>)}</ol><details><summary>Show answer and explanation</summary><p><strong>Answer:</strong> {question.options?.[question.answer] ?? question.answer}</p><p>{question.explanation}</p></details><div className="ab-question-actions">{onStart && <button className="ab-button ab-button-dark" onClick={() => onStart([question.id])}>Practice this question</button>}{onToggleBookmark && <button className="ab-button ab-button-light" onClick={() => onToggleBookmark(question.id)}>Remove saved question</button>}</div></article>)}</section> : <div className="ab-empty-state"><h2>{title === "Saved questions" ? "No saved questions yet" : "No missed questions yet"}</h2><p>{title === "Saved questions" ? "Save a question during practice to review it here." : "Questions you miss during practice will appear here."}</p><button className="ab-button ab-button-dark" onClick={onBack}>Open practice</button></div>}
  </main>;
}
export default function StudentWorkspace({ area, profile, stats, subjectStats, bookmarks = [], missedQuestions = {}, questions, publishedContent = [], learningProgress, officialSatResults, onSaveOfficialSatResult, getActiveChallenges, startChallenge, submitChallenge, getLeaderboard, getReviewState, recordReview, createDailyChallenge, onRefreshPublishedContent, onStartPractice, onStartQuestionSet, onOpenLegacy, selectedLessonId, onSelectLesson, onSaveLearningProgress, onToggleBookmark, onSignOut, user, isContentAdmin = false }) {
  const examIds = selectedExamIds(profile, EXAM_LIST);
  const [examId, setExamId] = useState(examIds.includes(profile?.activeExam) ? profile.activeExam : examIds[0] || "");
  const [subject, setSubject] = useState("All subjects");
  const [search, setSearch] = useState("");
  const [questionExamFilter, setQuestionExamFilter] = useState("All selected exams");
  const [questionSubjectFilter, setQuestionSubjectFilter] = useState("All subjects");
  const [quizAnswer, setQuizAnswer] = useState("");
  const [quizChecked, setQuizChecked] = useState(false);
  const [showResultForm, setShowResultForm] = useState(false);
  const [resultForm, setResultForm] = useState({ testName: "", dateTaken: new Date().toISOString().slice(0, 10), totalScore: "", readingWritingScore: "", mathScore: "", notes: "" });
  const [resultErrors, setResultErrors] = useState([]);
  const config = getExamConfig(examId);
  const syllabus = useMemo(() => buildSyllabusProgress(LESSONS, learningProgress), [learningProgress]);
  const chosenSubjects = selectedExamSubjects(profile, examId, EXAM_LIST);
  const examLessons = examIds.includes(examId) ? lessonsFor(examId).filter(l=>chosenSubjects.includes(l.subject)) : [];
  const storedLesson = selectedLessonId ? getLessonById(selectedLessonId) : null;
  const currentLesson = storedLesson && examIds.includes(storedLesson.exam) && chosenSubjects.includes(storedLesson.subject) ? storedLesson : null;
  useEffect(() => {
    if (area === "learn" && currentLesson && currentLesson.exam !== examId) {
      setExamId(currentLesson.exam);
      setSubject("All subjects");
    }
  }, [area, currentLesson, examId]);
  const available = examId ? getExamPracticeAvailability(examId, questions, publishedContent) : { total: 0, bySubject: {} };
  const eligibleQuestions = useMemo(() => getPracticeEligibleQuestions(questions, publishedContent), [questions, publishedContent]);
  const selectedQuestions = useMemo(() => filterQuestionsForStudent(eligibleQuestions, profile).filter(q=>selectedExamSubjects(profile,q.exam,EXAM_LIST).includes(q.subject)), [eligibleQuestions, profile]);
  const satQuestions = selectedQuestions.filter(q => q.exam === "SAT");
  const selectedQuestionRecords = useMemo(() => filterQuestionsForStudent(questions, profile), [questions, profile]);
  const selectedLessons = useMemo(() => filterLessonsForStudent(LESSONS, profile).filter(l=>selectedExamSubjects(profile,l.exam,EXAM_LIST).includes(l.subject)), [profile]);
  const completedCount = selectedLessons.filter((item) => learningProgress[item.id]?.completedAt).length;
  const totalLessons = selectedLessons.length;
  const normalizedSearch = search.trim().toLowerCase();
  const searchLessons = normalizedSearch ? selectedLessons.filter((item) => `${item.exam} ${item.subject} ${item.topic} ${item.title} ${item.description}`.toLowerCase().includes(normalizedSearch)) : [];
  const searchExams = normalizedSearch ? EXAM_LIST.filter((item) => examIds.includes(item.id) && `${item.id} ${item.displayName} ${item.provider} ${selectedExamSubjects(profile,item.id,EXAM_LIST).join(" ")}`.toLowerCase().includes(normalizedSearch)) : [];
  const searchSubjects = normalizedSearch ? EXAM_LIST.filter((item) => examIds.includes(item.id)).flatMap((item) => item.subjects.filter((entry) => selectedExamSubjects(profile,item.id,EXAM_LIST).includes(entry.name) && entry.name.toLowerCase().includes(normalizedSearch)).map((entry) => ({ exam: item.id, subject: entry.name }))) : [];
  const searchQuestionTopics = normalizedSearch ? Object.values(selectedQuestions.filter((item) => `${item.exam} ${item.subject} ${item.topic} ${item.question || item.stem || ""}`.toLowerCase().includes(normalizedSearch)).reduce((groups, item) => { const key = `${item.exam}::${item.subject}::${item.topic}`; groups[key] = groups[key] || { exam: item.exam, subject: item.subject, topic: item.topic, count: 0 }; groups[key].count += 1; return groups; }, {})).slice(0, 8) : [];
  const activeQuestionExam = examIds.includes(questionExamFilter) ? questionExamFilter : "All selected exams";
  const questionSubjects = [...new Set(selectedQuestions.filter((question) => activeQuestionExam === "All selected exams" || question.exam === activeQuestionExam).map((question) => question.subject))];
  const questionMatches = normalizedSearch ? selectedQuestions.filter((item) => (activeQuestionExam === "All selected exams" || item.exam === activeQuestionExam) && (questionSubjectFilter === "All subjects" || item.subject === questionSubjectFilter) && `${item.exam} ${item.subject} ${item.topic} ${item.question || item.stem || ""} ${(item.options || []).join(" ")}`.toLowerCase().includes(normalizedSearch)).slice(0, 30) : [];
  const lastLesson = [...examLessons].filter((item) => learningProgress[item.id]?.startedAt || learningProgress[item.id]?.completedAt).sort((a, b) => Math.max(learningProgress[b.id]?.completedAt || 0, learningProgress[b.id]?.startedAt || 0) - Math.max(learningProgress[a.id]?.completedAt || 0, learningProgress[a.id]?.startedAt || 0))[0];
  const weakArea = Object.entries(subjectStats || {}).map(([key, value]) => {
    const [exam, name] = key.split("::");
    const log = Array.isArray(value?.log) ? value.log : [];
    return { exam, name, log, accuracy: log.length ? log.filter(Boolean).length / log.length : 1 };
  }).filter((item) => item.exam === examId && item.log.length && item.accuracy < 1).sort((a, b) => a.accuracy - b.accuracy)[0];
  const selectedActivity = summarizeSelectedExamActivity(subjectStats, examIds);
  const selectedMissedIds = Object.keys(missedQuestions || {}).map((id) => Number.isNaN(Number(id)) ? id : Number(id)).filter((id) => selectedQuestions.some((question) => question.id === id));
  const selectedSaved = selectedQuestions.filter((question) => bookmarks.includes(question.id));
  const selectedSavedCount = bookmarks.filter((id) => examIds.includes(retiredExam(id)) || selectedQuestionRecords.some((question) => question.id === id)).length;
  const selectedMissedCount = Object.keys(missedQuestions || {}).filter((id) => { const parsedId = Number.isNaN(Number(id)) ? id : Number(id); return examIds.includes(retiredExam(id)) || selectedQuestionRecords.some((question) => question.id === parsedId); }).length;

  useEffect(() => {
    if (!examIds.includes(examId)) setExamId(examIds[0] || "");
  }, [profile?.exams?.join("|"), examId]);

  function openLesson(item) {
    const destination = lessonNavigationTarget(item);
    if (!destination) return;
    onSaveLearningProgress(item.id, { ...learningProgress[item.id], startedAt: learningProgress[item.id]?.startedAt || Date.now() });
    onSelectLesson(destination.lessonId);
    window.scrollTo(0,0);
    onOpenLegacy(destination.area);
    setQuizAnswer("");
    setQuizChecked(false);
  }
  function completeLesson(item) {
    playLessonSound(profile);
    onSaveLearningProgress(item.id, { ...learningProgress[item.id], startedAt: learningProgress[item.id]?.startedAt || Date.now(), completedAt: Date.now() });
  }
  function openQuestionTopic(item) {
    setSearch(item.topic);
    setQuestionExamFilter(item.exam);
    setQuestionSubjectFilter(item.subject);
    onOpenLegacy("question-search");
  }
  function saveOfficialResult(event) {
    event.preventDefault();
    const validation = validateOfficialSatResult(resultForm);
    if (!validation.valid) { setResultErrors(validation.errors); return; }
    onSaveOfficialSatResult({ ...resultForm, totalScore: Number(resultForm.totalScore), readingWritingScore: Number(resultForm.readingWritingScore), mathScore: Number(resultForm.mathScore), source: "official-external-practice", entryMode: "self-reported", recordedAt: Date.now() });
    setShowResultForm(false);
    setResultForm({ testName: "", dateTaken: new Date().toISOString().slice(0, 10), totalScore: "", readingWritingScore: "", mathScore: "", notes: "" });
    setResultErrors([]);
  }

  const examPicker = examIds.length === 1 ? null : <div className="ab-exam-picker-wrap">{examIds.length ? <select className="ab-select" value={examId} onChange={(event) => { setExamId(event.target.value); setSubject("All subjects"); onSelectLesson(null); }} aria-label="Choose a selected exam">{EXAM_LIST.filter((exam) => examIds.includes(exam.id)).map((exam) => <option key={exam.id} value={exam.id}>{exam.displayName}</option>)}</select> : <button className="ab-text-button" onClick={() => onOpenLegacy("exam-selection")}>Choose an exam</button>}</div>;

  if ((area === "challenges" || area === "leaderboard") && !examIds.length) return <main className="ab-page ab-learning-page"><div className="ab-empty-state"><h2>No exam is selected</h2><p>Choose an exam to see matching challenges and rankings.</p><button className="ab-button ab-button-dark" onClick={() => onOpenLegacy("exam-selection")}>Choose exams</button></div></main>;
  if (area === "leaderboard") return <Rankings key={examId} exam={examId} profile={profile} getLeaderboard={getLeaderboard} go={onOpenLegacy}/>;
  if (area === "challenges") return <ChallengeHub key={examId} uid={user.uid} area={area} examId={examId} go={onOpenLegacy} getActiveChallenges={getActiveChallenges} startChallenge={startChallenge} submitChallenge={submitChallenge} />;

  if (area === "content-review") return canRenderContentReview(isContentAdmin) ? <ContentReviewHub questions={questions} getReviewState={getReviewState} recordReview={recordReview} createDailyChallenge={createDailyChallenge} onRefreshPublishedContent={onRefreshPublishedContent} /> : null;

  if (area === "saved" || area === "missed") return <QuestionCollection title={area === "saved" ? "Saved questions" : "Missed questions"} items={area === "saved" ? selectedSaved : selectedQuestions.filter((question) => selectedMissedIds.includes(question.id))} unavailableCount={area === "saved" ? Math.max(0, selectedSavedCount - selectedSaved.length) : Math.max(0, selectedMissedCount - selectedMissedIds.length)} onToggleBookmark={area === "saved" ? onToggleBookmark : null} onStart={(ids) => onStartQuestionSet(ids)} onBack={() => onOpenLegacy("practice")} onShowSaved={() => onOpenLegacy("saved")} onShowMissed={() => onOpenLegacy("missed")} area={area} />;

  if (area === "home") {
    const weakLesson = weakArea ? selectedLessons.find((lesson) => lesson.exam === weakArea.exam && lesson.subject === weakArea.name && !learningProgress[lesson.id]?.completedAt) : null;
    const nextLesson = weakLesson || (lastLesson && !learningProgress[lastLesson.id]?.completedAt ? lastLesson : examLessons.find((lesson) => !learningProgress[lesson.id]?.completedAt) || examLessons[0]);
    const examName = EXAM_LIST.find((item) => item.id === examId)?.displayName || "your selected exam";
    return <main className="ab-page ab-home-page">
      <section className="ab-home-intro"><span className="ab-eyebrow">{examIds.length ? "YOUR SELECTED EXAMS" : "YOUR PROFILE"}</span><h1>{examIds.length === 1 ? `${examName} preparation` : examIds.length > 1 ? "Your exam preparation" : "Choose an exam"}</h1><p>{examIds.length ? `Learning and practice on this page are limited to ${examIds.join(", ")}.` : "Choose an exam to focus the lessons, subjects, and study tools shown in your workspace."}</p>{!examIds.length && <button className="ab-button ab-button-dark" onClick={() => onOpenLegacy("exam-selection")}>Choose exams</button>}</section>
      {examIds.length > 0 && <section className="ab-home-focus-grid">
        <article className="ab-panel ab-home-next"><span className="ab-eyebrow">NEXT IN {examId}</span>{profile.preparation?.[examId]?.target && <p>Target {profile.preparation[examId].target}{profile.preparation[examId].date && " · " + profile.preparation[examId].date}</p>}<h2>{nextLesson?.title || "Your syllabus"}</h2><p>{weakArea ? `Recent answers show ${weakArea.name} needs attention (${Math.round(weakArea.accuracy * 100)}% correct).` : nextLesson?.description || `Browse the ${examId} learning notes and select a topic to continue.`}</p><button className="ab-text-button" onClick={() => nextLesson ? openLesson(nextLesson) : onOpenLegacy("learn")}>{nextLesson ? "Open lesson" : "Open syllabus"} →</button></article>
        <article className="ab-panel ab-home-progress"><span className="ab-eyebrow">RECENT ANSWERS · SELECTED EXAMS</span><strong className="ab-home-metric">{selectedActivity.total ? `${Math.round(selectedActivity.correct / selectedActivity.total * 100)}%` : "—"}</strong><p>{selectedActivity.total ? `${selectedActivity.correct} correct from ${selectedActivity.total} recent answers.` : "Your practice results will appear here when questions are available."}</p><button className="ab-text-button" onClick={() => onOpenLegacy("progress")}>View progress →</button></article>
        <article className="ab-panel ab-home-entry"><span className="ab-eyebrow">CHALLENGES</span><h2>Take a focused challenge</h2><p>See scheduled challenges for your selected exam. Attempt scores are calculated by AceBoard's server.</p><button className="ab-button ab-button-dark" onClick={() => onOpenLegacy("challenges")}>Open challenges →</button></article>
        <article className="ab-panel ab-home-entry"><span className="ab-eyebrow">LEADERBOARD</span><h2>See verified rankings</h2><p>Rankings appear when students have completed eligible, server-scored attempts.</p><button className="ab-button ab-button-dark" onClick={() => onOpenLegacy("leaderboard")}>Open leaderboard →</button></article>
        {examIds.includes("SAT") && <article className="ab-panel ab-sat-panel"><div className="ab-sat-symbol">S</div><div><span className="ab-eyebrow">SAT · OFFICIAL PRACTICE</span><h3>Official practice stays in Bluebook</h3><p>Record a score here as self-reported after reviewing it in My Practice.</p><button className="ab-text-button" onClick={() => onOpenLegacy("sat-resources")}>Open SAT practice hub →</button></div></article>}
        {profile?.destinations?.length > 0 && <article className="ab-panel ab-home-entry"><span className="ab-eyebrow">SCHOOL DISCOVERY</span><h2>{profile.destinations.join(" · ")}</h2><p>School discovery follows the destinations already selected in your profile.</p><button className="ab-text-button" onClick={() => onOpenLegacy("colleges")}>Explore schools →</button></article>}
      </section>}
{examIds.length > 0 &&       <section className="ab-exam-section"><div className="ab-section-heading"><div><span className="ab-eyebrow">YOUR PROFILE</span><h2>{examIds.length === 1 ? "Selected exam" : "Selected exams"}</h2><p>Only exams chosen during onboarding appear in your learning workspace.</p></div></div><div className="ab-exam-cards">{EXAM_LIST.filter((item) => examIds.includes(item.id)).map((exam) => <button className={cx("ab-exam-card", exam.id === examId && "is-selected")} key={exam.id} onClick={() => { setExamId(exam.id); setSubject("All subjects"); onSelectLesson(null); onOpenLegacy("learn"); }}><span className={`ab-exam-monogram ab-${exam.id.toLowerCase()}`}>{exam.id === "IGCSE" ? "IG" : exam.id.slice(0, 2)}</span><strong>{exam.displayName}</strong><span>{lessonsFor(exam.id).length} learning notes</span><span className="ab-card-arrow" aria-hidden="true">↗</span></button>)}{!examIds.length && <div className="ab-empty-state"><h3>No exam selected</h3><p>Complete exam selection during onboarding to open a focused syllabus and practice area.</p></div>}</div></section>}
      {examIds.length > 0 && <section className="ab-home-review-row"><button className="ab-review-shortcut" onClick={() => onOpenLegacy("saved")}><span><strong>Saved questions</strong><small>{selectedSaved.length} available in your selected exams</small></span><b aria-hidden="true">→</b></button><button className="ab-review-shortcut" onClick={() => onOpenLegacy("missed")}><span><strong>Missed questions</strong><small>{selectedMissedIds.length} available to retry</small></span><b aria-hidden="true">→</b></button></section>}
      <button className="ab-ai-fab" onClick={() => onOpenLegacy("coach")} aria-label="Open AceAI assistant"><span aria-hidden="true">✦</span><span>AceAI</span></button>
    </main>;
  }
  if ((area === "search" || area === "question-search" || area === "practice") && !examIds.length) return <main className="ab-page ab-learning-page"><div className="ab-empty-state"><h2>No exam is selected</h2><p>Choose an exam to filter lessons, subjects, practice, and search results.</p><button className="ab-button ab-button-dark" onClick={() => onOpenLegacy("exam-selection")}>Choose exams</button></div></main>;

  if (area === "learn") {
    if (!examIds.length) return <main className="ab-page ab-learning-page"><div className="ab-empty-state"><h2>No exam is selected</h2><p>Choose an exam to open its syllabus and lessons.</p><button className="ab-button ab-button-dark" onClick={() => onOpenLegacy("exam-selection")}>Choose exams</button></div></main>;
    const subjects = ["All subjects", ...new Set(examLessons.map((item) => item.subject))];
    const filtered = examLessons.filter((item) => (subject === "All subjects" || item.subject === subject) && `${item.title} ${item.topic} ${item.subject}`.toLowerCase().includes(search.toLowerCase()));
    const progressMap = Object.fromEntries(syllabus.map((item) => [item.lessonId, item.state]));
    if (currentLesson && currentLesson.exam === examId) return <main className="ab-page ab-learning-page"><button className="ab-back-link" onClick={() => onSelectLesson(null)}>← {examId} syllabus</button><div className="ab-lesson-layout"><article className="ab-lesson-content"><div className="ab-breadcrumb">{examId}<span>/</span>{currentLesson.subject}<span>/</span>{currentLesson.topic}</div><span className="ab-eyebrow">ACEBOARD LEARNING NOTE · {currentLesson.estimatedMinutes} MIN</span><h1>{currentLesson.title}</h1><h2>What you'll learn</h2><ul className="ab-objectives">{currentLesson.objectives.map((item) => <li key={item}><span>✓</span>{item}</li>)}</ul>{currentLesson.contentBlocks.map((block) => <section className="ab-lesson-block" key={block.heading}><h2>{block.heading}</h2><p>{block.body}</p></section>)}<section className="ab-example"><span className="ab-eyebrow">WORKED EXAMPLE</span><p>{currentLesson.examples[0].prompt}</p></section><section className="ab-quick-check"><span className="ab-eyebrow">CHECK YOUR UNDERSTANDING</span><h2>{currentLesson.quickCheck.prompt}</h2><label className="ab-sr-only" htmlFor="quick-answer">Your answer</label><input id="quick-answer" value={quizAnswer} onChange={(e) => { setQuizAnswer(e.target.value); setQuizChecked(false); }} placeholder="Write a short answer" onKeyDown={(e) => e.key === "Enter" && setQuizChecked(true)}/><div className="ab-quiz-actions"><button className="ab-button ab-button-dark" onClick={() => setQuizChecked(true)} disabled={!quizAnswer.trim()}>Check answer</button>{quizChecked && <span className={cx("ab-check-feedback", quizAnswer.trim().toLowerCase() === currentLesson.quickCheck.answer.toLowerCase() ? "is-correct" : "is-hint")}>{quizAnswer.trim().toLowerCase() === currentLesson.quickCheck.answer.toLowerCase() ? "That's right." : currentLesson.quickCheck.hint}</span>}</div></section><div className="ab-lesson-next"><div><span className="ab-eyebrow">READY TO PRACTICE?</span><p>Choose a topic to try a practice set.</p></div><button className="ab-button ab-button-dark" onClick={() => onStartPractice(examId, currentLesson.subject)}>Open practice setup →</button></div></article><aside className="ab-lesson-aside"><div className="ab-aside-card"><span className="ab-eyebrow">SYLLABUS POSITION</span><strong>{currentLesson.subject}</strong><span>{currentLesson.topic}</span><div className="ab-status-line"><span className={cx("ab-status-dot", progressMap[currentLesson.id] === "mastered" && "is-mastered")}/>{learningProgress[currentLesson.id]?.completedAt ? "Lesson completed · mastery not assessed" : progressMap[currentLesson.id] === "mastered" ? "Mastered" : progressMap[currentLesson.id] === "in-progress" ? "In progress" : "Not started"}</div><button className="ab-button ab-button-light" onClick={() => completeLesson(currentLesson)}>{learningProgress[currentLesson.id]?.completedAt ? "Review lesson" : "Mark lesson complete"}</button>{profile.lessonMessages!==false&&learningProgress[currentLesson.id]?.completedAt&&<p>Lesson complete. Try explaining the main idea without looking.</p>}</div></aside></div></main>;
    return <main className="ab-page ab-learning-page"><section className="ab-subpage-hero"><div><span className="ab-eyebrow">LEARN · SYLLABUS</span><h1>{examId} <em>lessons</em></h1><p>Choose a topic to see a worked example and check your understanding.</p></div><div className="ab-subpage-controls">{examPicker}<label className="ab-sr-only" htmlFor="topic-search">Search syllabus</label><input id="topic-search" className="ab-input" placeholder="Find a subject or topic" value={search} onChange={(e) => setSearch(e.target.value)}/></div></section><section className="ab-syllabus-summary"><div className="ab-syllabus-count"><strong>{examLessons.length}</strong><span>lessons</span><strong>{examLessons.filter((item) => progressMap[item.id] === "mastered").length}</strong><span>mastered</span></div></section><div className="ab-subject-filter">{subjects.map((item) => <button className={cx("ab-filter-pill", subject === item && "is-active")} onClick={() => setSubject(item)} key={item}>{item}</button>)}</div><section className="ab-topic-list">{filtered.length ? filtered.map((item, index) => <button key={item.id} className="ab-topic-row" onClick={() => openLesson(item)}><span className="ab-topic-index">{String(index + 1).padStart(2, "0")}</span><span className={cx("ab-topic-state", progressMap[item.id] === "mastered" && "is-mastered", progressMap[item.id] === "in-progress" && "is-progress")}>{progressMap[item.id] === "mastered" ? "✓" : progressMap[item.id] === "in-progress" ? "◐" : "○"}</span><span className="ab-topic-main"><small>{item.subject} · {item.topic}</small><strong>{item.title}</strong></span><span className="ab-topic-time">{item.estimatedMinutes} min</span><span className="ab-topic-arrow">→</span></button>) : <div className="ab-empty-state"><h3>No starter lesson for that selection yet</h3><p>Choose another subject or search again.</p></div>}</section></main>;
  }

  if (area === "practice") return <main className="ab-page ab-learning-page"><section className="ab-subpage-hero"><div><span className="ab-eyebrow">PRACTICE · EXAM PREP</span><h1>Practice your selected exam.</h1><p>Choose a subject or topic in your active workspace.</p></div><div className="ab-subpage-controls">{examPicker}</div></section><section className="ab-practice-overview"><div className="ab-practice-count"><span className="ab-eyebrow">PRACTICE QUESTIONS</span><strong>{available.total}</strong><span>for {examId || "your selected exam"}</span></div><div className="ab-practice-details"><h2>{available.total ? `${examId} questions are ready` : `No ${examId || "selected exam"} questions are available yet`}</h2><p>{available.total ? "Choose a topic for your session." : "Start with a worked example in your syllabus."}</p>{available.total > 0 && <div className="ab-subject-counts">{Object.entries(available.bySubject).filter(([, count]) => count > 0).map(([name, count]) => <span key={name}>{name}<strong>{count}</strong></span>)}</div>}<div className="ab-practice-actions">{available.total > 0 && <button className="ab-button ab-button-dark" onClick={() => onStartPractice(examId)}>Set up {examId} practice →</button>}<button className="ab-button ab-button-light" onClick={() => onOpenLegacy("learn")} disabled={!examId}>Open syllabus</button><button className="ab-button ab-button-light" onClick={() => onOpenLegacy("question-search")}>Search questions</button></div></div></section><section className="ab-home-review-row"><button className="ab-review-shortcut" onClick={() => onOpenLegacy("saved")}><span><strong>Saved questions</strong><small>{selectedSaved.length} available to review</small></span><b aria-hidden="true">→</b></button><button className="ab-review-shortcut" onClick={() => onOpenLegacy("missed")}><span><strong>Missed questions</strong><small>{selectedMissedIds.length} available to retry</small></span><b aria-hidden="true">→</b></button></section></main>;
  if (area === "search") return <main className="ab-page ab-learning-page"><section className="ab-subpage-hero"><div><span className="ab-eyebrow">ACEBOARD SEARCH</span><h1>Find a skill, <em>lesson or exam.</em></h1><p>Search the subjects and learning notes for exams selected in your profile.</p></div></section><label className="ab-search-box"><span aria-hidden="true">⌕</span><span className="ab-sr-only">Search exams, subjects, topics, lessons and available questions</span><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Try algebra, SAT Math, or physics"/></label>{!normalizedSearch ? <div className="ab-empty-state"><h3>Search your learning catalog</h3><p>Only your selected exams and their learning notes appear in these results.</p><button className="ab-text-button" onClick={() => onOpenLegacy("question-search")}>Search questions →</button></div> : <div className="ab-search-results">{searchLessons.length > 0 && <section><span className="ab-eyebrow">LEARNING NOTES · {searchLessons.length}</span>{searchLessons.map((item) => <button className="ab-search-result" key={item.id} onClick={() => { setExamId(item.exam); onSelectLesson(item.id); onOpenLegacy("learn"); }}><small>{item.exam} · {item.subject} · {item.topic}</small><strong>{item.title}</strong><span>{item.description}</span><b>Open lesson →</b></button>)}</section>}{searchSubjects.length > 0 && <section><span className="ab-eyebrow">SUBJECTS · {searchSubjects.length}</span>{searchSubjects.map((item) => <button className="ab-search-result" key={`${item.exam}-${item.subject}`} onClick={() => { setExamId(item.exam); setSubject(item.subject); onOpenLegacy("learn"); }}><small>{item.exam} syllabus</small><strong>{item.subject}</strong><b>Open subject →</b></button>)}</section>}{searchExams.length > 0 && <section><span className="ab-eyebrow">EXAMS · {searchExams.length}</span>{searchExams.map((item) => <button className="ab-search-result" key={item.id} onClick={() => { setExamId(item.id); setSubject("All subjects"); onOpenLegacy("learn"); }}><small>{item.provider}</small><strong>{item.displayName}</strong><span>{item.subjects.map((entry) => entry.name).join(" · ")}</span><b>Open syllabus →</b></button>)}</section>}{searchQuestionTopics.length > 0 && <section><span className="ab-eyebrow">QUESTION TOPICS · {searchQuestionTopics.length}</span>{searchQuestionTopics.map((item) => <button className="ab-search-result" key={`${item.exam}-${item.subject}-${item.topic}`} onClick={() => openQuestionTopic(item)}><small>{item.exam} · {item.subject}</small><strong>{item.topic}</strong><span>{item.count} question{item.count === 1 ? "" : "s"} available</span><b>Open question search →</b></button>)}</section>}{searchLessons.length === 0 && searchSubjects.length === 0 && searchExams.length === 0 && searchQuestionTopics.length === 0 && <div className="ab-empty-state"><h3>No matches in your selected exams</h3><p>Try a subject name, skill, or shorter search.</p><button className="ab-text-button" onClick={() => onOpenLegacy("question-search")}>Search questions →</button></div>}</div>}</main>;

  if (area === "question-search") {
    return <main className="ab-page ab-learning-page"><section className="ab-subpage-hero"><div><span className="ab-eyebrow">QUESTION SEARCH</span><h1>Search <em>practice questions</em></h1><p>Find a practice question in your active exam.</p></div><button className="ab-button ab-button-light" onClick={() => onOpenLegacy("search")}>Search lessons and subjects</button></section><label className="ab-search-box"><span aria-hidden="true">⌕</span><span className="ab-sr-only">Search questions</span><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search question text or topic"/></label><div className="ab-question-filters"><label>Exam<select className="ab-select" value={activeQuestionExam} onChange={(event) => { setQuestionExamFilter(event.target.value); setQuestionSubjectFilter("All subjects"); }}><option>All selected exams</option>{examIds.map((id) => <option key={id} value={id}>{id}</option>)}</select></label><label>Subject<select className="ab-select" value={questionSubjectFilter} onChange={(event) => setQuestionSubjectFilter(event.target.value)}><option>All subjects</option>{questionSubjects.map((item) => <option key={item}>{item}</option>)}</select></label></div>{!normalizedSearch ? <div className="ab-empty-state"><h3>Search questions</h3><p>Filter by subject or search for a phrase.</p></div> : questionMatches.length ? <section className="ab-search-results">{questionMatches.map((item) => <button className="ab-search-result" key={item.id} onClick={() => onStartPractice(item.exam, item.subject, item.topic)}><small>{item.exam} · {item.subject} · {item.topic}</small><strong>{item.question || item.stem}</strong><span>{item.explanation}</span><b>Set up practice →</b></button>)}</section> : <div className="ab-empty-state"><h3>No question matches</h3><p>Try another topic or reset the exam and subject filters. Only content that passed review appears here.</p><button className="ab-button ab-button-dark" onClick={() => { setQuestionExamFilter("All selected exams"); setQuestionSubjectFilter("All subjects"); }}>Reset question filters</button><button className="ab-text-button" onClick={() => onOpenLegacy("learn")}>Open your syllabus →</button></div>}</main>;
  }
  if (area === "sat-resources" && !examIds.includes("SAT")) return <main className="ab-page ab-learning-page"><div className="ab-empty-state"><h2>SAT is not selected in this profile</h2><p>The official SAT practice hub is shown when SAT is one of your selected exams.</p><button className="ab-button ab-button-dark" onClick={() => onOpenLegacy("exam-selection")}>Choose exams</button></div></main>;
  if (area === "sat-resources") return <main className="ab-page ab-learning-page"><h1>Bluebook results</h1><section className="ab-official-result-section"><div className="ab-panel-heading"><div><span className="ab-eyebrow">OFFICIAL EXTERNAL PRACTICE</span><h2>Score history</h2></div><button className="ab-button ab-button-dark" onClick={() => setShowResultForm((value) => !value)}>{showResultForm ? "Close form" : "Record a result +"}</button></div><p className="ab-result-disclaimer">Every entry is labeled: <strong>Official practice result · Self-reported from College Board practice</strong>. AceBoard does not access your College Board account or verify the score.</p>{showResultForm && <form className="ab-result-form" onSubmit={saveOfficialResult}><label>Test name or number<input className="ab-input" value={resultForm.testName} onChange={(e) => setResultForm({ ...resultForm, testName: e.target.value })} placeholder="e.g. Official SAT Practice Test 1"/></label><label>Date taken<input className="ab-input" type="date" value={resultForm.dateTaken} onChange={(e) => setResultForm({ ...resultForm, dateTaken: e.target.value })}/></label><label>Total score<input className="ab-input" type="number" min="400" max="1600" step="10" value={resultForm.totalScore} onChange={(e) => setResultForm({ ...resultForm, totalScore: e.target.value })}/></label><label>Reading and Writing<input className="ab-input" type="number" min="200" max="800" step="10" value={resultForm.readingWritingScore} onChange={(e) => setResultForm({ ...resultForm, readingWritingScore: e.target.value })}/></label><label>Math<input className="ab-input" type="number" min="200" max="800" step="10" value={resultForm.mathScore} onChange={(e) => setResultForm({ ...resultForm, mathScore: e.target.value })}/></label><label className="ab-notes-field">Notes (optional)<textarea className="ab-input" maxLength="1000" value={resultForm.notes} onChange={(e) => setResultForm({ ...resultForm, notes: e.target.value })}/></label>{resultErrors.length > 0 && <ul className="ab-form-errors">{resultErrors.map((error) => <li key={error}>{error}</li>)}</ul>}<button className="ab-button ab-button-dark">Save self-reported result</button></form>}{officialSatResults?.length ? <div className="ab-score-history">{[...officialSatResults].sort((a, b) => (b.recordedAt || 0) - (a.recordedAt || 0)).map((result, index) => <article className="ab-score-row" key={`${result.recordedAt}-${index}`}><div><strong>{result.testName}</strong><span>{result.dateTaken} · Official practice result · Self-reported</span></div><strong className="ab-total-score">{result.totalScore}<small>/1600</small></strong><div className="ab-score-splits"><span>Reading & Writing <strong>{result.readingWritingScore}</strong></span><span>Math <strong>{result.mathScore}</strong></span></div>{result.notes && <p>{result.notes}</p>}</article>)}</div> : <div className="ab-empty-state"><h3>No external result recorded yet</h3><p>Take an official practice test in Bluebook, view your score in My Practice, then add it here.</p></div>}</section></main>;



  return null;
}
