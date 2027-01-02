import {t as translate, useLanguage} from "./website/language.js";
import {available,currentExam} from "./exams/availability.js";
import {changeLanguage} from "./website/language.js";
import Workspace from "./sat/Workspace.jsx";
import {AceLoader} from "./StorageChoices.jsx";
import Working from "./sat/Working.jsx";
import GuestSetup from "./website/GuestSetup.jsx";
import "./website/exams.css";
import { readGuestSetup, clearGuestSetup, resolveInitialProfile } from "./website/setup.js";
import Navigation, { Icon as SiteIcon } from "./website/Navigation.jsx";
import SiteAce from "./website/Ace.jsx";
import "@fontsource-variable/instrument-sans/wght.css";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./website/website.css";
import "./website/motion.css";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {firebaseApp,auth,db} from "./firebaseClient.js";
import {pctToScaledScore} from "./sat/scoring.js";
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, getDocFromServer, runTransaction, setDoc, collection, query, orderBy, limit, getDocs, addDoc, serverTimestamp, deleteDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { getFunctions, httpsCallable } from "firebase/functions";
import * as pdfjsLib from "pdfjs-dist/build/pdf";
import { SatTestRunner, PracticeTestSelect } from './BluebookQuizScreen';
import { QUESTIONS, getQuestionType, getQuestionText, normalizeQuestionSearchText, buildQuestionSearchText, QUESTION_SEARCH_TEXT_BY_ID } from './content';
import StudentWorkspace from './platform/StudentWorkspace.jsx';
import { enableAceBoardNotifications, stopDeviceNotifications, listenForAceBoardMessages } from './notifications.js';
import { getEligiblePracticeTopics, getPracticeEligibleQuestions } from './platform/workspace.js';
import { LESSONS } from './learning/catalog.js';
import { EXAM_LIST, getExamConfig } from './exams/registry.js';
import { collegesForDestinations, hasContentAdminClaim, workspaceProfile, selectedExamSubjects } from './platform/personalization.js';
pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

// ── FIREBASE SETUP ───────────────────────────────────────────────────────────
const functionsClient = getFunctions(firebaseApp);
async function leagueRequest(data) {
  const token=await auth.currentUser.getIdToken();
  const response=await fetch("/api/league",{
    method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
    body:JSON.stringify(data),cache:"no-store"
  });
  if(!response.ok)throw Error("League request failed ("+response.status+")");
  return response.json();
}
const googleProvider = new GoogleAuthProvider();
const callChallengeFunction = async (name, data) => (await httpsCallable(functionsClient, name)(data)).data;


// ── DATA ──────────────────────────────────────────────────────────────────────
const EXAMS = EXAM_LIST.map(({ id }) => id);



const SUBJECTS = ["All Subjects", ...new Set(QUESTIONS.map(q => q.subject))];

// ── COLLEGES DATA ─────────────────────────────────────────────────────────────
import { guideColleges as COLLEGES } from "./collegeGuide.js";

const COLLEGE_REGIONS = ["All", ...new Set(COLLEGES.map(c => c.region))];


// ── ICONS ─────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 20, color = "currentColor" }) => {
  const icons = {
    home: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>,
    sparkles: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z" /><path d="M19 15l.8 2.4L22 18l-2.2.6L19 21l-.8-2.4L16 18l2.2-.6z" /></svg>,
    zap: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>,
    chart: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>,
    bookmark: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>,
    user: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
    clock: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>,
    x: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
    arrow_left: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>,
    star: <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>,
    fire: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" /></svg>,
    trophy: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="8 21 12 21 16 21" /><line x1="12" y1="17" x2="12" y2="21" /><path d="M7 4H4a2 2 0 0 0-2 2v3c0 1.1.9 2 2 2h3M17 4h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3" /><rect x="7" y="2" width="10" height="12" rx="2" /></svg>,
    play: <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3" /></svg>,
    book: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>,
    info: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>,
    external: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>,
    school: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>,
    chevron_left: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>,
    chevron_right: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>,
    globe: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>,
    menu: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>,
    search: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
    speaker: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07" /><path d="M19.07 4.93a10 10 0 0 1 0 14.14" /></svg>,
    alert: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
  };
  return icons[name] || null;
};

// ── INFO TOOLTIP ──────────────────────────────────────────────────────────────
// A small "?" badge that reveals an explainer bubble when tapped — closes on
// a second tap. Uses fixed positioning computed from the button's real screen
// location so it never gets clipped by a card's rounded-corner overflow, and
// clamps to stay fully on-screen on any device width (phone, iPad, laptop).
function InfoTooltip({ text }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef(null);
  const TOOLTIP_WIDTH = 240;

  const toggle = (e) => {
    e.stopPropagation();
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      let left = rect.left + rect.width / 2 - TOOLTIP_WIDTH / 2;
      left = Math.max(12, Math.min(left, vw - TOOLTIP_WIDTH - 12));
      setPos({ top: rect.bottom + 8, left });
    }
    setOpen(o => !o);
  };

  return (
    <div style={{ position: "relative", display: "inline-flex" }}>
      <button
        ref={btnRef}
        onClick={toggle}
        style={{
          width: 18, height: 18, borderRadius: "50%", border: "1px solid #3B4A6B",
          backgroundColor: "transparent", color: "#7C8AA5", fontSize: 11, fontWeight: 700,
          display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0, lineHeight: 1,
        }}
      >
        ?
      </button>
      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 9998 }} />
          <div
            style={{
              position: "fixed", top: pos.top, left: pos.left, zIndex: 9999,
              width: TOOLTIP_WIDTH, padding: "12px 14px", borderRadius: 12,
              backgroundColor: "#12182E", border: "1px solid #2A3A5F",
              boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
              fontSize: 12, lineHeight: 1.5, color: "#C9D2E8",
            }}
          >
            {text}
          </div>
        </>
      )}
    </div>
  );
}


const S = {
  // Layout
  app: { minHeight: "100vh", backgroundColor: "#080D1E", color: "#F0F2FF", fontFamily: "'Inter', -apple-system, sans-serif", maxWidth: 430, margin: "0 auto", position: "relative", paddingBottom: 80 },
  screen: { padding: "0 0 16px" },

  // Nav
  nav: {
    position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430,
    backgroundColor: "rgba(13, 19, 38, 0.72)",
    backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
    borderTop: "1px solid rgba(255,255,255,0.08)",
    borderLeft: "1px solid rgba(255,255,255,0.06)",
    borderRight: "1px solid rgba(255,255,255,0.06)",
    borderRadius: "18px 18px 0 0",
    display: "flex", zIndex: 100,
    boxShadow: "0 -8px 24px rgba(0,0,0,0.25)",
  },
  navBtn: (active) => ({ flex: 1, padding: "12px 4px 8px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, background: "none", border: "none", cursor: "pointer", color: active ? "#3B82F6" : "#4A5568", transition: "color 0.2s" }),
  navLabel: { fontSize: 10, fontWeight: 600, letterSpacing: "0.05em" },

  // Header
  header: { padding: "52px 20px 16px", background: "linear-gradient(180deg, #0D1326 0%, #080D1E 100%)" },
  headerRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  logo: { fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", color: "#F0F2FF" },
  logoAccent: { color: "#3B82F6" },
  badge: { fontSize: 11, fontWeight: 700, backgroundColor: "#1E3A5F", color: "#3B82F6", padding: "4px 10px", borderRadius: 20, letterSpacing: "0.05em" },

  // Cards
  card: { backgroundColor: "#0D1326", borderRadius: 16, padding: 16, border: "1px solid #1E2A4A" },
  cardAlt: { backgroundColor: "#111827", borderRadius: 16, padding: 16, border: "1px solid #1E2A4A" },

  // Typography
  h1: { fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em", margin: 0 },
  h2: { fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em", margin: 0 },
  h3: { fontSize: 15, fontWeight: 600, margin: 0 },
  body: { fontSize: 14, color: "#94A3B8", lineHeight: 1.6 },
  label: { fontSize: 11, fontWeight: 700, color: "#3B82F6", letterSpacing: "0.08em", textTransform: "uppercase" },
  small: { fontSize: 12, color: "#64748B" },

  // Buttons
  btnPrimary: { width: "100%", padding: "15px 20px", backgroundColor: "#3B82F6", color: "#fff", border: "none", borderRadius: 14, fontSize: 15, fontWeight: 700, cursor: "pointer", letterSpacing: "-0.01em" },
  btnSecondary: { width: "100%", padding: "14px 20px", backgroundColor: "transparent", color: "#3B82F6", border: "2px solid #1E3A5F", borderRadius: 14, fontSize: 15, fontWeight: 700, cursor: "pointer" },
  btnSmall: (active) => ({ padding: "8px 16px", backgroundColor: active ? "#3B82F6" : "#111827", color: active ? "#fff" : "#64748B", border: `1px solid ${active ? "#3B82F6" : "#1E2A4A"}`, borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }),

  // Misc
  divider: { height: 1, backgroundColor: "#1E2A4A", margin: "16px 0" },
  px: { padding: "0 20px" },
  gap: (n) => ({ display: "flex", flexDirection: "column", gap: n }),
  row: (gap = 8) => ({ display: "flex", alignItems: "center", gap }),
  pill: (color = "#1E3A5F", text = "#3B82F6") => ({ display: "inline-flex", alignItems: "center", padding: "3px 10px", backgroundColor: color, color: text, borderRadius: 20, fontSize: 11, fontWeight: 700 }),
  progressBar: (pct, color = "#3B82F6") => ({ height: 6, backgroundColor: "#1E2A4A", borderRadius: 3, overflow: "hidden", position: "relative" }),
  progressFill: (pct, color = "#3B82F6") => ({ height: "100%", width: `${pct}%`, backgroundColor: color, borderRadius: 3, transition: "width 0.6s ease" }),
};

// ── WHEEL PICKER (iOS-style scroll picker) ───────────────────────────────────
function WheelPicker({ options, value, onChange, itemHeight = 44, visibleCount = 5 }) {
  const ref = useRef(null);
  const containerHeight = itemHeight * visibleCount;
  const padding = (containerHeight - itemHeight) / 2;

  useEffect(() => {
    const idx = options.indexOf(value);
    if (ref.current && idx >= 0) ref.current.scrollTop = idx * itemHeight;
  }, []);

  const handleScroll = () => {
    clearTimeout(ref.current._t);
    ref.current._t = setTimeout(() => {
      const idx = Math.round(ref.current.scrollTop / itemHeight);
      const clamped = Math.max(0, Math.min(options.length - 1, idx));
      ref.current.scrollTo({ top: clamped * itemHeight, behavior: "smooth" });
      onChange(options[clamped]);
    }, 120);
  };

  return (
    <div style={{ position: "relative", height: containerHeight, overflow: "hidden", flex: 1 }}>
      <div style={{ position: "absolute", top: padding, left: 0, right: 0, height: itemHeight, backgroundColor: "#1E3A5F", borderRadius: 10, pointerEvents: "none", zIndex: 1 }} />
      <div ref={ref} onScroll={handleScroll} style={{ height: containerHeight, overflowY: "scroll", scrollSnapType: "y mandatory", position: "relative", zIndex: 2 }}>
        <div style={{ height: padding }} />
        {options.map((opt, i) => (
          <div key={i} style={{ height: itemHeight, display: "flex", alignItems: "center", justifyContent: "center", scrollSnapAlign: "center", fontSize: opt === value ? 18 : 15, fontWeight: opt === value ? 800 : 500, color: opt === value ? "#F0F2FF" : "#64748B", transition: "all 0.15s" }}>
            {opt}
          </div>
        ))}
        <div style={{ height: padding }} />
      </div>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: padding, background: "linear-gradient(180deg, #0D1326 0%, rgba(13,19,38,0) 100%)", pointerEvents: "none", zIndex: 3 }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: padding, background: "linear-gradient(0deg, #0D1326 0%, rgba(13,19,38,0) 100%)", pointerEvents: "none", zIndex: 3 }} />
    </div>
  );
}

function PickerModal({ title, children, onClose, onConfirm }) {
  return (
    <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.6)", zIndex: 1000, display: "flex", alignItems: "flex-end", justifyContent: "center" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ backgroundColor: "#0D1326", borderRadius: "20px 20px 0 0", padding: 20, width: "100%", maxWidth: 480, boxShadow: "0 -10px 40px rgba(0,0,0,0.5)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: "#F0F2FF" }}>{title}</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#64748B", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>Cancel</button>
        </div>
        {children}
        <button onClick={onConfirm} style={{ ...S.btnPrimary, marginTop: 16 }}>Done</button>
      </div>
    </div>
  );
}

// ── STREAK DATA ───────────────────────────────────────────────────────────────
const days = ["M", "T", "W", "T", "F", "S", "S"];

// dateKey: local YYYY-MM-DD for a given Date (avoids UTC-shift bugs)
function dateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// Real consecutive-day streak ending today or yesterday (grace period so streak
// doesn't die at midnight before the user has practiced today).
function computeStreak(dailyActivity) {
  if (!dailyActivity || Object.keys(dailyActivity).length === 0) return 0;
  const today = new Date();
  const hasToday = (dailyActivity[dateKey(today)]?.total || 0) > 0;
  let cursor = new Date(today);
  if (!hasToday) cursor.setDate(cursor.getDate() - 1); // allow yesterday to still count
  let streak = 0;
  while ((dailyActivity[dateKey(cursor)]?.total || 0) > 0) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// Real per-day activity for the last 7 calendar days (chronological order), for
// the weekly dot row and weekly accuracy chart.
function getLast7Days(dailyActivity) {
  const today = new Date();
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const entry = dailyActivity?.[dateKey(d)] || { total: 0, correct: 0 };
    out.push({ date: d, total: entry.total, correct: entry.correct });
  }
  return out;
}

// ── TARGET / READINESS HELPERS ──────────────────────────────────────────────────
// Converts a per-subject target (a grade, a score band, a slider value) into an
// "expected accuracy %" so it can be compared against real practice performance.
const WAEC_GRADE_TO_ACCURACY = { A1: 90, B2: 85, B3: 80, C4: 75, C5: 70, C6: 65, D7: 55, E8: 45, F9: 30 };
const IGCSE_GRADE_TO_ACCURACY = { "A*": 90, A: 85, B: 75, C: 65, D: 55, E: 45, F: 35, G: 25 };

function targetToExpectedAccuracy(exam, subject, targets) {
  const t = targets?.[exam];
  if (!t) return null;
  if (["WAEC", "NECO"].includes(exam)) {
    const grade = t.grades?.[subject];
    return grade ? WAEC_GRADE_TO_ACCURACY[grade] ?? null : null;
  }
  if (exam === "IGCSE") {
    const grade = t.grades?.[subject];
    return grade ? IGCSE_GRADE_TO_ACCURACY[grade] ?? null : null;
  }
  if (exam === "JAMB") {
    const band = t.scores?.[subject];
    return band ?? null; // JAMB is scored /100, band (e.g. 90+) maps roughly 1:1 to accuracy%
  }
  if (exam === "SAT") {
    if (subject === "Reading and Writing" && t.rw) return Math.round(((t.rw - 200) / 600) * 100);
    if (subject === "Math" && t.math) return Math.round(((t.math - 200) / 600) * 100);
    return null;
  }
  if (exam === "ACT" && t.composite) return Math.round((t.composite / 36) * 100);
  if (exam === "IELTS") {
    const bandKey = subject.toLowerCase();
    const val = t[bandKey];
    return val ? Math.round((val / 9) * 100) : null;
  }
  return null;
}

// Recency-weighted accuracy: most recent attempts count more than older ones.
// Weight = position from oldest(1) to newest(n); weighted% = sum(weight*correct)/sum(weight).
function weightedAccuracy(log) {
  if (!log || log.length === 0) return null;
  let weightedSum = 0, weightTotal = 0;
  log.forEach((correct, i) => {
    const weight = i + 1; // linear recency weighting
    weightedSum += weight * (correct ? 1 : 0);
    weightTotal += weight;
  });
  return Math.round((weightedSum / weightTotal) * 100);
}

function getSubjectAccuracy(subjectStats, exam, subject) {
  const key = `${exam}::${subject}`;
  return weightedAccuracy(subjectStats?.[key]?.log);
}

// Builds a per-subject readiness breakdown for one exam: target, current
// (recency-weighted) accuracy, gap, and how "ready" the student is (capped 100%).
function getExamReadiness(exam, targets, subjectStats) {
  const t = targets?.[exam];
  if (!t) return null;
  const subjects = t.subjects || (exam === "SAT" ? ["Reading and Writing", "Math"] : exam === "IELTS" ? ["Listening", "Reading", "Writing", "Speaking"] : exam === "ACT" ? ["Composite"] : []);
  const rows = subjects.map(subject => {
    const expected = exam === "ACT" ? Math.round(((t.composite || 20) / 36) * 100) : targetToExpectedAccuracy(exam, subject, targets);
    const current = exam === "ACT" ? null : getSubjectAccuracy(subjectStats, exam, subject);
    const readiness = expected && current != null ? Math.min(100, Math.round((current / expected) * 100)) : null;
    const gap = expected && current != null ? Math.max(0, expected - current) : null;
    return { subject, expected, current, readiness, gap };
  });
  const validReadiness = rows.filter(r => r.readiness != null).map(r => r.readiness);
  const overallReadiness = validReadiness.length > 0 ? Math.round(validReadiness.reduce((a, b) => a + b, 0) / validReadiness.length) : null;
  return { rows, overallReadiness };
}

// Short headline label for a target card, e.g. "320+" for JAMB, "1400" for SAT.
function examTargetHeadline(exam, targets) {
  const t = targets?.[exam];
  if (!t) return null;
  if (exam === "JAMB") {
    const scores = t.scores || {};
    const total = (scores["English Language"] || 0) + (t.subjects || []).reduce((a, s) => a + (scores[s] || 0), 0);
    return total > 0 ? `${total}` : null;
  }
  if (exam === "SAT") return t.rw && t.math ? `${t.rw + t.math}` : null;
  if (exam === "ACT") return t.composite ? `${t.composite}` : null;
  if (exam === "IELTS") {
    const vals = [t.listening, t.reading, t.writing, t.speaking].filter(v => v != null);
    if (vals.length === 0) return null;
    return `${Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 2) / 2}`;
  }
  if (["WAEC", "NECO", "IGCSE"].includes(exam)) {
    const count = (t.subjects || []).length;
    return count > 0 ? `${count} subjects` : null;
  }
  return null;
}

// ── HEATMAP DATA (GitHub-style contribution graph) ──────────────────────────────
// Builds real cells from the user's actual dailyActivity map. No randomness.
function buildHeatmapCells(dailyActivity, weeksBack = 52) {
  const today = new Date();
  const cells = [];
  for (let w = weeksBack - 1; w >= 0; w--) {
    for (let d = 0; d < 7; d++) {
      const date = new Date(today);
      date.setDate(today.getDate() - (w * 7 + (6 - d)));
      const entry = dailyActivity?.[dateKey(date)];
      const questions = entry?.total || 0;
      let level = 0;
      if (questions >= 16) level = 4;
      else if (questions >= 8) level = 3;
      else if (questions >= 4) level = 2;
      else if (questions >= 1) level = 1;
      cells.push({ date, level, questions });
    }
  }
  return cells;
}

const HEATMAP_COLORS = ["#111827", "#1E3A5F", "#2C5A8F", "#3B82F6", "#60A5FA"];

function getMonthLabels(cells, weeksBack) {
  const labels = [];
  let lastMonth = -1;
  for (let w = 0; w < weeksBack; w++) {
    const cell = cells[w * 7];
    const month = cell.date.getMonth();
    if (month !== lastMonth) {
      labels.push({ weekIndex: w, label: cell.date.toLocaleDateString("en-US", { month: "short" }) });
      lastMonth = month;
    }
  }
  return labels;
}

// ── EXAM LOGOS ────────────────────────────────────────────────────────────────
const EXAM_LOGOS = {
  SAT: "https://upload.wikimedia.org/wikipedia/commons/5/5a/SAT_logo_%282017%29.svg",
  ACT: "https://upload.wikimedia.org/wikipedia/commons/d/d9/ACT_logo.svg",
  WAEC: "https://upload.wikimedia.org/wikipedia/en/d/d9/Waec_logo.png",
  NECO: "https://upload.wikimedia.org/wikipedia/en/b/bd/Neco_official_banner.jpg",
  JAMB: "https://upload.wikimedia.org/wikipedia/en/2/2e/Official_JAMB_logo.png",
  IGCSE: "https://upload.wikimedia.org/wikipedia/commons/c/c3/IGCSE_cover.jpg",
};

function ExamLogo({ exam, size = 40 }) {
  const [failed, setFailed] = useState(false);
  const url = EXAM_LOGOS[exam];
  const showImg = url && !failed;
  return (
    <div style={{ width: size, height: size, borderRadius: size > 32 ? 12 : 10, backgroundColor: "#fff", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      {showImg ? (
        <img src={url} alt={exam} onError={() => setFailed(true)} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 3, boxSizing: "border-box" }} />
      ) : (
        <span style={{ fontSize: size > 32 ? 14 : 11, fontWeight: 900, color: "#0D1326" }}>{exam.slice(0, 2)}</span>
      )}
    </div>
  );
}

// ── HOME SCREEN ───────────────────────────────────────────────────────────────
function HomeScreen({ onStart, onSearch, onNotes, bookmarks, stats, profile, dailyActivity, subjectStats, publishedContent = [] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalContent, setModalContent] = useState(null); // "news" | "faq" | null
  const [newsItems, setNewsItems] = useState([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const totalQ = stats.total;

  useEffect(() => {
    setNewsLoading(true);
    const fetchNews = async () => {
      try {
        const snap = await getDocs(collection(db, "news"));
        const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setNewsItems(items.slice(0, 20));
      } catch (err) {
        console.error("Failed to load news:", err);
        setNewsItems([]);
      } finally {
        setNewsLoading(false);
      }
    };
    fetchNews();
  }, []);
  const correctQ = stats.correct;
  const pct = totalQ ? Math.round((correctQ / totalQ) * 100) : 0;
   const myExams = Array.isArray(profile?.exams) ? profile.exams : [];
   const badgeText = myExams.length ? myExams.slice(0, 3).join(" · ") : "Choose your exams";

  return (
    <div style={S.screen}>
      <div style={S.header}>
        <div style={S.headerRow}>
          <div style={S.logo}>Ace<span style={S.logoAccent}>Board</span></div>
          <div style={S.row(8)}>
            <div style={S.badge}>{badgeText}</div>
            <button onClick={() => setMenuOpen(m => !m)} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, position: "relative" }}>
              <Icon name="menu" size={20} color="#94A3B8" />
            </button>
          </div>
        </div>

        {menuOpen && (
          <div style={{ position: "absolute", top: 90, right: 20, backgroundColor: "#111827", border: "1px solid #1E2A4A", borderRadius: 14, overflow: "hidden", zIndex: 200, minWidth: 200, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
            {[
              { label: "News & Updates", action: () => { setModalContent("news"); setMenuOpen(false); } },
              { label: "FAQ", action: () => { setModalContent("faq"); setMenuOpen(false); } },
              { label: "Contact Us", action: () => { window.open("https://instagram.com/aceboardhq", "_blank"); setMenuOpen(false); } },
              { label: "Support Us", action: () => { setModalContent("support"); setMenuOpen(false); } },
            ].map(item => (
              <button key={item.label} onClick={item.action} style={{ display: "block", width: "100%", textAlign: "left", padding: "13px 16px", background: "none", border: "none", borderBottom: "1px solid #1E2A4A", color: "#F0F2FF", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                {item.label}
              </button>
            ))}
          </div>
        )}

        {modalContent && (
          <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.6)", zIndex: 300, display: "flex", alignItems: "flex-end", justifyContent: "center" }} onClick={() => setModalContent(null)}>
            <div onClick={e => e.stopPropagation()} style={{ backgroundColor: "#0D1326", borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 480, maxHeight: "70vh", overflowY: "auto" }}>
              {modalContent === "news" && (<>
                <h2 style={{ ...S.h2, marginBottom: 16 }}>News & Updates</h2>
                {newsLoading ? (
                  <p style={{ ...S.body, fontSize: 13 }}>Loading...</p>
                ) : newsItems.length === 0 ? (
                  <div style={S.card}>
                    <p style={{ fontSize: 13, color: "#3B82F6", fontWeight: 700, marginBottom: 4 }}>Welcome to AceBoard</p>
                    <p style={{ ...S.body, fontSize: 13 }}>Thanks for being here early. New questions, colleges, and features are added regularly — check back here for updates.</p>
                  </div>
                ) : (
                  <div style={S.gap(14)}>
                    {newsItems.map(item => (
                      <div key={item.id} style={S.card}>
                        {item.imageUrl && (
                          <img src={item.imageUrl} alt="" style={{ width: "100%", maxHeight: 140, objectFit: "cover", borderRadius: 10, marginBottom: 10 }} />
                        )}
                        <p style={{ fontSize: 13, color: "#3B82F6", fontWeight: 700, marginBottom: 4 }}>{item.title}</p>
                        <p style={{ ...S.body, fontSize: 13 }}>{item.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </>)}
              {modalContent === "faq" && (<>
                <h2 style={{ ...S.h2, marginBottom: 16 }}>FAQ</h2>
                <div style={S.gap(14)}>
                  <div>
                    <p style={{ fontSize: 13, color: "#3B82F6", fontWeight: 700, marginBottom: 4 }}>Are the questions real past questions?</p>
                    <p style={{ ...S.body, fontSize: 13 }}>Yes, where marked as sourced. We're continuously adding more verified past questions across all exam boards.</p>
                  </div>
                  <div>
                    <p style={{ fontSize: 13, color: "#3B82F6", fontWeight: 700, marginBottom: 4 }}>Is AceBoard free?</p>
                    <p style={{ ...S.body, fontSize: 13 }}>Yes, AceBoard is free to use.</p>
                  </div>
                </div>
              </>)}
              {modalContent === "support" && (<>
                <h2 style={{ ...S.h2, marginBottom: 16 }}>Support AceBoard</h2>
                <p style={{ ...S.body, fontSize: 13 }}>AceBoard is built by a student, for students. If you'd like to support the project, sharing it with a friend who's preparing for WAEC, JAMB, or any exam helps a lot. Thank you!</p>
              </>)}
              <button onClick={() => setModalContent(null)} style={{ ...S.btnPrimary, marginTop: 20 }}>Close</button>
            </div>
          </div>
        )}
        <div style={{ marginTop: 20 }}>
          <p style={{ ...S.small, marginBottom: 4 }}>Good day, {profile?.name || "student"} 👋</p>
          <h1 style={S.h1}>Ready to lock<br />in today?</h1>
        </div>
      </div>

      <div style={{ ...S.px, ...S.gap(12) }}>
        {/* Stats row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          {[
            { label: "Answered", val: totalQ, icon: "book", info: "Total questions you've answered across every subject and exam, all-time." },
            { label: "Correct", val: correctQ, icon: "check", info: "How many of those answered questions you got right, all-time." },
            { label: "Accuracy", val: `${pct}%`, icon: "star", info: "Your overall correct rate: Correct ÷ Answered. This is an all-time average, separate from the recency-weighted per-subject numbers used for target readiness." },
          ].map(({ label, val, icon, info }) => (
            <div key={label} style={{ ...S.card, textAlign: "center", padding: "14px 8px" }}>
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 6 }}>
                <Icon name={icon} size={16} color="#3B82F6" />
                <InfoTooltip text={info} />
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, margin: "6px 0 2px", letterSpacing: "-0.02em" }}>{val}</div>
              <div style={S.small}>{label}</div>
            </div>
          ))}
        </div>

        {/* Latest update teaser */}
        {newsItems.length > 0 && (
          <button onClick={() => setModalContent("news")} style={{ ...S.card, textAlign: "left", cursor: "pointer", border: "1px solid #1E2A4A", display: "flex", gap: 12, alignItems: "center", width: "100%" }}>
            {newsItems[0].imageUrl && (
              <img src={newsItems[0].imageUrl} alt="" style={{ width: 48, height: 48, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#3B82F6", letterSpacing: "0.05em", textTransform: "uppercase" }}>Latest Update</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#F0F2FF", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{newsItems[0].title}</div>
            </div>
          </button>
        )}

        {/* Streak */}
        <div style={S.card}>
          <div style={{ ...S.row(), justifyContent: "space-between" }}>
            <div style={S.row()}>
              <Icon name="fire" size={16} color="#F97316" />
              <span style={{ ...S.label, color: "#F97316" }}>
                {(() => {
                  const streak = computeStreak(dailyActivity);
                  return streak > 0 ? `Day ${streak} Streak` : "Start Your Streak";
                })()}
              </span>
            </div>
            <InfoTooltip text="Your streak counts consecutive days you've answered at least one question. It stays alive as long as you show up daily — right or wrong doesn't matter, just keep practicing." />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
            {getLast7Days(dailyActivity).map((d, i) => {
              const active = d.total > 0;
              const label = days[d.date.getDay() === 0 ? 6 : d.date.getDay() - 1];
              return (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: active ? "#3B82F6" : "#1E2A4A", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {active && <Icon name="check" size={14} color="#fff" />}
                  </div>
                  <span style={S.small}>{label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Target cards — per exam readiness + gap-to-target, from onboarding targets */}
        {profile?.targets && (profile?.exams || []).some(e => examTargetHeadline(e, profile.targets)) && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <p style={{ ...S.label, margin: 0 }}>Your Targets</p>
              <InfoTooltip text="This shows how close you are to the grades/scores you set in onboarding, based on your recent practice accuracy per subject — not your all-time average, so recent improvement counts more." />
            </div>
            <div style={S.gap(10)}>
              {(profile.exams || []).map(exam => {
                const headline = examTargetHeadline(exam, profile.targets);
                if (!headline) return null;
                const readinessData = getExamReadiness(exam, profile.targets, subjectStats);
                const overall = readinessData?.overallReadiness;
                const hasData = overall != null;
                return (
                  <div key={exam} style={{ ...S.card, display: "flex", alignItems: "center", gap: 14 }}>
                    <ExamLogo exam={exam} size={40} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: "#F0F2FF" }}>{exam} Target</span>
                        <span style={{ fontSize: 16, fontWeight: 800, color: "#3B82F6" }}>{headline}</span>
                      </div>
                      {hasData ? (
                        <>
                          <div style={{ height: 6, borderRadius: 3, backgroundColor: "#1E2A4A", marginTop: 8, overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${overall}%`, backgroundColor: overall >= 90 ? "#22C55E" : overall >= 60 ? "#3B82F6" : "#F97316", transition: "width 400ms ease" }} />
                          </div>
                          <p style={{ fontSize: 11, color: "#7C8AA5", marginTop: 6 }}>
                            {overall >= 100 ? "You're hitting your target! 🎯" : `${overall}% of the way to your target — keep going.`}
                          </p>
                        </>
                      ) : (
                        <p style={{ fontSize: 11, color: "#7C8AA5", marginTop: 6 }}>Practice a few questions to see your readiness.</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick start */}
        <div>
          <p style={{ ...S.label, marginBottom: 12 }}>Quick Start</p>
          <div style={S.gap(10)}>
            <button style={S.btnPrimary} onClick={() => onStart()}>
              <div style={S.row(8)}>
                <Icon name="zap" size={18} color="#fff" />
                <span>Practice Questions</span>
              </div>
            </button>
            <button style={S.btnSecondary} onClick={onSearch}>
              <div style={S.row(8)}>
                <Icon name="search" size={18} color="#3B82F6" />
                <span>Search Questions</span>
              </div>
            </button>
            <button style={S.btnSecondary} onClick={onNotes}>
              <div style={S.row(8)}>
                <Icon name="book" size={18} color="#3B82F6" />
                <span>Notes & Books</span>
              </div>
            </button>
          </div>
        </div>

        {/* Exam tiles */}
        <div>
          <p style={{ ...S.label, marginBottom: 12 }}>{profile?.exams?.length ? "Your Exams" : "Select Exam"}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
            {myExams.map(exam => (
              <button key={exam} onClick={() => onStart(exam)} style={{ ...S.cardAlt, border: "1px solid #1E2A4A", cursor: "pointer", textAlign: "left", padding: "14px 14px", display: "flex", alignItems: "center", gap: 10 }}>
                <ExamLogo exam={exam} size={36} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#F0F2FF", marginBottom: 2 }}>{exam}</div>
                  <div style={S.small}>{getPracticeEligibleQuestions(QUESTIONS, publishedContent).filter(q => q.exam === exam).length} questions available</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Bookmarks teaser */}
        {bookmarks.length > 0 && (
          <div style={{ ...S.card, ...S.row(12) }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: "#1E3A5F", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Icon name="bookmark" size={18} color="#3B82F6" />
            </div>
            <div>
              <div style={S.h3}>{bookmarks.length} bookmarked</div>
              <div style={S.small}>Questions saved for review</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── QUIZ CONFIG SCREEN ─────────────────────────────────────────────────────────
const MOCK_ELIGIBLE = ["WAEC", "JAMB", "NECO"];

function PracticeSetup({ profile, publishedContent, defaultExam, defaultSubject, defaultTopic, onBegin, onBack, onOpenLearn }) {
   const myExams = Array.isArray(profile?.exams) ? profile.exams : [];
  const [exam, setExam] = useState(defaultExam || myExams[0] || "WAEC");
  const [subjects, setSubjects] = useState(defaultSubject ? [defaultSubject] : []);
  const [topic, setTopic] = useState(defaultTopic || "All Topics");
  const [year, setYear] = useState("All Years");
  const [count, setCount] = useState(10);
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(30);
  const [seconds, setSeconds] = useState(0);
  const [mode, setMode] = useState("practice");
  const [openPicker, setOpenPicker] = useState(null); // "topic" | "year" | "count" | "time" | null
  const [tempTime, setTempTime] = useState({ h: 0, m: 30, s: 0 });

  // Only show subjects the student actually picked during onboarding for this exam —
  // falls back to the full master list if they never set targets for this exam
  // (e.g. picked it as an exam but skipped/hasn't done its config step).
  const practiceQuestions = getPracticeEligibleQuestions(QUESTIONS, publishedContent);
  const examConfig = getExamConfig(exam);
  const configuredSubjects = (examConfig?.subjects || []).map(({ name }) => name);
  const onboardedSubjects = (() => {
    const t = profile?.targets?.[exam];
    if (!t) return null;
    if (exam === "JAMB") {
      return t.subjects?.length ? selectedExamSubjects(profile, exam, EXAM_LIST) : null;
    }
    if (["WAEC", "NECO", "IGCSE"].includes(exam)) {
      const selected = (t.subjects || []).map((name) => exam === "IGCSE" && name === "English Language" ? "English" : name);
      return selected.length > 0 ? selected : null;
    }
    return null; // SAT/ACT/IELTS aren't subject-checklist exams
  })();
  const subjectsForExam = onboardedSubjects
    ? configuredSubjects.filter(s => onboardedSubjects.includes(s))
    : configuredSubjects;
  const singleSubject = subjects.length === 1 ? subjects[0] : null;
  const topicsForSubject = singleSubject ? ["All Topics", ...getEligiblePracticeTopics(exam, singleSubject, QUESTIONS, publishedContent)] : ["All Topics"];
  const yearsAvailable = ["All Years", ...new Set(practiceQuestions.filter(q =>
    q.exam === exam &&
    (subjects.length === 0 || subjects.includes(q.subject)) &&
    (!singleSubject || topic === "All Topics" || q.topic === topic)
  ).map(q => q.year))].sort((a, b) => (a === "All Years" ? -1 : b === "All Years" ? 1 : b - a));

  const available = practiceQuestions.filter(q =>
    q.exam === exam &&
    (subjects.length === 0 || subjects.includes(q.subject)) &&
    (!singleSubject || topic === "All Topics" || q.topic === topic) &&
    (year === "All Years" || q.year === year)
  );

  const eligibleSubjectsForExam = new Set(practiceQuestions.filter((q) => q.exam === exam).map((q) => q.subject));

  const countOptions = [...new Set([5, 10, 20, ...(available.length > 0 && available.length < 5 ? [available.length] : [])])];

  const showMock = MOCK_ELIGIBLE.includes(exam);
  const modeLabel = mode === "exam" ? "Exam Mode" : mode === "mock" ? "Mock Mode" : "Practice Mode";
  const ctaLabel = mode === "exam" ? "Start Timed Exam →" : mode === "mock" ? "Start Mock Test →" : "Start Practice →";
  const timerSeconds = hours * 3600 + minutes * 60 + seconds;
  const timeLabel = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const toggleSubject = (s) => {
    setSubjects(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
    setTopic("All Topics"); setYear("All Years");
  };

  return (
    <div style={{ ...S.screen, overflowY: "auto" }}>
      <div style={S.header}>
        <button onClick={onBack} style={{ background: "none", border: "none", cursor: "pointer", color: "#3B82F6", padding: 0, marginBottom: 16 }}>
          <div style={{ ...S.row(9), padding: "6px 0" }}><Icon name="arrow_left" size={18} color="#3B82F6" /><span style={{ fontSize: 14, fontWeight: 600 }}>Back</span></div>
        </button>
        <span style={S.label}>Practice Questions</span>
        <h1 style={{ ...S.h1, marginTop: 6, fontSize: 22 }}>Configure your<br />session</h1>
      </div>

      <div style={{ ...S.px, ...S.gap(20) }}>
        {/* Exam - only shows student's selected exams */}
        <div>
          <p style={{ ...S.label, marginBottom: 10 }}>Exam Body</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {myExams.map(e => (
              <button key={e} style={S.btnSmall(exam === e)} onClick={() => { setExam(e); setSubjects([]); setTopic("All Topics"); setYear("All Years"); if (!MOCK_ELIGIBLE.includes(e) && mode === "mock") setMode("practice"); }}>{e}</button>
            ))}
          </div>
        </div>

        {/* Subject - multi-select checklist */}
        <div>
          <p style={{ ...S.label, marginBottom: 10 }}>Subjects <span style={{ color: "#64748B", fontWeight: 500 }}>(none checked = all)</span></p>
          <div style={S.gap(8)}>
            {subjectsForExam.map(s => (
              <button key={s} onClick={() => toggleSubject(s)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", backgroundColor: subjects.includes(s) ? "#1E3A5F" : "#111827", border: `1px solid ${subjects.includes(s) ? "#3B82F6" : "#1E2A4A"}`, borderRadius: 10, cursor: "pointer", width: "100%", textAlign: "left" }}>
                <div style={{ width: 18, height: 18, borderRadius: 5, border: `1.5px solid ${subjects.includes(s) ? "#3B82F6" : "#4A5568"}`, backgroundColor: subjects.includes(s) ? "#3B82F6" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {subjects.includes(s) && <Icon name="check" size={12} color="#fff" />}
                </div>
                <span style={{ fontSize: 14, color: "#F0F2FF", fontWeight: 600 }}>{s}{eligibleSubjectsForExam.has(s) ? "" : " · no questions yet"}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Topic - wheel picker */}
        <div>
          <p style={{ ...S.label, marginBottom: 10 }}>Topic</p>
          {!singleSubject ? (
            <p style={{ ...S.small }}>Check exactly one subject to filter by topic.</p>
          ) : (
            <button onClick={() => setOpenPicker("topic")} style={{ ...S.cardAlt, width: "100%", textAlign: "left", cursor: "pointer", padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 14, color: "#F0F2FF", fontWeight: 600 }}>{topic}</span>
              <Icon name="chevron_right" size={16} color="#3B82F6" />
            </button>
          )}
        </div>

        {/* Year - wheel picker */}
        <div>
          <p style={{ ...S.label, marginBottom: 10 }}>Year</p>
          <button onClick={() => setOpenPicker("year")} style={{ ...S.cardAlt, width: "100%", textAlign: "left", cursor: "pointer", padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 14, color: "#F0F2FF", fontWeight: 600 }}>{year}</span>
            <Icon name="chevron_right" size={16} color="#3B82F6" />
          </button>
        </div>

        {/* Count - wheel picker */}
        <div>
          <p style={{ ...S.label, marginBottom: 10 }}>No. of Questions</p>
          <button onClick={() => setOpenPicker("count")} style={{ ...S.cardAlt, width: "100%", textAlign: "left", cursor: "pointer", padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 14, color: "#F0F2FF", fontWeight: 600 }}>{count} questions</span>
            <Icon name="chevron_right" size={16} color="#3B82F6" />
          </button>
        </div>

        {/* Time - HH:MM:SS wheel picker */}
        <div>
          <p style={{ ...S.label, marginBottom: 10 }}>Time Limit</p>
          <button onClick={() => { setTempTime({ h: hours, m: minutes, s: seconds }); setOpenPicker("time"); }} style={{ ...S.cardAlt, width: "100%", textAlign: "left", cursor: "pointer", padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 14, color: "#F0F2FF", fontWeight: 600 }}>{timeLabel}</span>
            <Icon name="chevron_right" size={16} color="#3B82F6" />
          </button>
        </div>

        {/* Mode */}
        <div>
          <p style={{ ...S.label, marginBottom: 10 }}>Mode</p>
          <div style={S.row(8)}>
            <button style={S.btnSmall(mode === "practice")} onClick={() => setMode("practice")}>Practice</button>
            <button style={S.btnSmall(mode === "exam")} onClick={() => setMode("exam")}>Exam</button>
            {showMock && <button style={S.btnSmall(mode === "mock")} onClick={() => setMode("mock")}>Mock</button>}
          </div>
          {!showMock && (
            <p style={{ ...S.small, marginTop: 8 }}>Mock mode is only available for WAEC, JAMB, and NECO.</p>
          )}
        </div>

        <div style={S.card}>
          <div style={S.row(8)}>
            <Icon name="info" size={16} color="#3B82F6" />
            <span style={{ ...S.body, fontSize: 13 }}><b style={{ color: "#F0F2FF" }}>{available.length}</b> questions match your filters · {modeLabel} · {timeLabel}</span>
            {available.length === 0 && <div role="status" style={{ marginTop: 10 }}><p style={S.body}>This selection has no practice questions yet. You can still continue with an AceBoard learning note.</p><button type="button" style={{ ...S.btnSmall(true), marginTop: 8 }} onClick={() => onOpenLearn(exam, singleSubject, topic)}>Open this subject in Learn</button></div>}
          </div>
        </div>

        <button
          style={{ ...S.btnPrimary, opacity: available.length === 0 ? 0.4 : 1 }}
          disabled={available.length === 0}
          onClick={() => onBegin({ exam, subjects, topic, year, count: Math.min(count, available.length), mode, timerSeconds })}
        >
          {ctaLabel}
        </button>
      </div>

      {openPicker === "topic" && (
        <PickerModal title="Select Topic" onClose={() => setOpenPicker(null)} onConfirm={() => setOpenPicker(null)}>
          <WheelPicker options={topicsForSubject} value={topic} onChange={setTopic} />
        </PickerModal>
      )}

      {openPicker === "year" && (
        <PickerModal title="Select Year" onClose={() => setOpenPicker(null)} onConfirm={() => setOpenPicker(null)}>
          <WheelPicker options={yearsAvailable} value={year} onChange={setYear} />
        </PickerModal>
      )}

      {openPicker === "count" && (
        <PickerModal title="No. of Questions" onClose={() => setOpenPicker(null)} onConfirm={() => setOpenPicker(null)}>
          <WheelPicker options={countOptions} value={count} onChange={setCount} />
        </PickerModal>
      )}

      {openPicker === "time" && (
        <PickerModal title="Time Limit" onClose={() => setOpenPicker(null)} onConfirm={() => { setHours(tempTime.h); setMinutes(tempTime.m); setSeconds(tempTime.s); setOpenPicker(null); }}>
          <div style={{ display: "flex", gap: 4 }}>
            <WheelPicker options={[0, 1, 2, 3]} value={tempTime.h} onChange={(v) => setTempTime(t => ({ ...t, h: v }))} />
            <WheelPicker options={Array.from({ length: 60 }, (_, i) => i)} value={tempTime.m} onChange={(v) => setTempTime(t => ({ ...t, m: v }))} />
            <WheelPicker options={Array.from({ length: 60 }, (_, i) => i)} value={tempTime.s} onChange={(v) => setTempTime(t => ({ ...t, s: v }))} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-around", marginTop: 6 }}>
            <span style={{ ...S.small }}>hrs</span><span style={{ ...S.small }}>min</span><span style={{ ...S.small }}>sec</span>
          </div>
        </PickerModal>
      )}
    </div>
  );
}

// ── TIMER RING (draining circular countdown, TestDriller-style) ─────────────
function TimerRing({ timeLeft, totalSeconds, size = 44 }) {
  const stroke = 4;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = totalSeconds > 0 ? Math.max(0, Math.min(1, timeLeft / totalSeconds)) : 0;
  const arcLength = circumference * pct;
  const low = timeLeft < 60;
  const color = low ? "#EF4444" : "#F97316";
  const m = Math.floor(timeLeft / 60);
  const s = timeLeft % 60;

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#1E2A4A" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={`${arcLength} ${circumference}`} strokeDashoffset={0} strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1s linear" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: 10, fontWeight: 800, color: low ? "#EF4444" : "#F0F2FF" }}>
          {String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

// ── QUIZ SCREEN ───────────────────────────────────────────────────────────────
function QuizScreen({ uid, config, publishedContent, bookmarks, onToggleBookmark, onFinish, onBack }) {
  const pool = getPracticeEligibleQuestions(QUESTIONS, publishedContent).filter(q =>
    (Array.isArray(config.questionIds) ? config.questionIds.includes(q.id) : q.exam === config.exam) &&
    (!config.subjects || config.subjects.length === 0 || config.subjects.includes(q.subject)) &&
    (!config.topic || config.topic === "All Topics" || q.topic === config.topic) &&
    (!config.year || config.year === "All Years" || q.year === config.year)
  ).slice(0, config.count);

  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [timeLog, setTimeLog] = useState([]);
  const questionStartRef = useRef(Date.now());
  const [timeLeft, setTimeLeft] = useState(config.mode === "exam" || config.mode === "mock" ? (config.timerSeconds || config.count * 90) : null);
  const totalSeconds = config.timerSeconds || config.count * 90;
  const timerRef = useRef(null);
  const [speaking, setSpeaking] = useState(false);
  const [aiTutorOpen, setAiTutorOpen] = useState(false);
  const [aiTutorInput, setAiTutorInput] = useState("");
  const [aiTutorReply, setAiTutorReply] = useState("");
  const [aiTutorLoading, setAiTutorLoading] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState("");
  const [reportSent, setReportSent] = useState(false);

  useEffect(() => {
    if (!pool.length) return undefined;
    if ((config.mode === "exam" || config.mode === "mock") && timeLeft > 0) {
      timerRef.current = setInterval(() => setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); finish(); return 0; }
        return t - 1;
      }), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, []);

  const q = pool[idx];
  const isBookmarked = q ? bookmarks.includes(q.id) : false;

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const toggleSpeak = () => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = getQuestionText(q) + ". " + q.options.map((o, i) => `Option ${["A", "B", "C", "D"][i]}: ${o}`).join(". ");
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.95;
    utter.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  };

  const askAiTutor = async () => {
    if (!aiTutorInput.trim()) return;
    setAiTutorLoading(true);
    setAiTutorReply("");
    try {
      const resp = await fetch("/api/aceai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `A student is working on this ${q.exam} ${q.subject} question and needs help understanding it (not just the answer): "${getQuestionText(q)}" Options: ${q.options.join(", ")}. Correct answer: ${q.options[q.answer]}. Student's question: ${aiTutorInput}`
        })
      });
      if (!resp.ok) throw new Error();
      const data = await resp.json();
      setAiTutorReply(data.reply || "Sorry, I couldn't process that.");
    } catch {
      setAiTutorReply("Something went wrong reaching AceAi — check your connection and try again.");
    } finally {
      setAiTutorLoading(false);
    }
  };

  const submitReport = async () => {
    if (!reportText.trim()) return;
    try {
      await addDoc(collection(db, "questionReports"), {
        questionId: q.id,
        exam: q.exam,
        subject: q.subject,
        topic: q.topic,
        question: getQuestionText(q),
        reportText: reportText.trim(),
        createdAt: serverTimestamp(),
      });
      setReportSent(true);
      setReportText("");
      setTimeout(() => { setReportOpen(false); setReportSent(false); }, 1500);
    } catch (err) {
      console.error("Failed to submit report:", err);
    }
  };

  const choose = (i) => {
    if (revealed) return;
    setSelected(i);
    if (config.mode === "practice" || config.mode === "mock") setRevealed(true);
  };

  const next = () => {
    const elapsed = Math.max(1, Math.round((Date.now() - questionStartRef.current) / 1000));
    const logEntry = { qNum: idx + 1, subject: q.subject, seconds: elapsed };
    const updatedLog = [...timeLog, logEntry];
    setTimeLog(updatedLog);
    questionStartRef.current = Date.now();
    const newAnswers = [...answers, { qid: q.id, selected, correct: selected === q.answer }];
    if (idx + 1 >= pool.length) { finish(newAnswers, updatedLog); return; }
    setAnswers(newAnswers);
    setIdx(idx + 1);
    setSelected(null);
    setRevealed(false);
  };

  const finish = (finalAnswers, finalTimeLog) => {
    clearInterval(timerRef.current);
    const ans = finalAnswers || [...answers, { qid: q.id, selected, correct: selected === q.answer }];
    const log = finalTimeLog || timeLog;
    const timeInfo = {
      timeLog: log,
      timeLeft: (config.mode === "exam" || config.mode === "mock") ? timeLeft : null,
      totalSeconds: (config.mode === "exam" || config.mode === "mock") ? totalSeconds : null,
    };
    onFinish(ans, pool, timeInfo);
  };

  const optionStyle = (i) => {
    const base = { padding: "14px 16px", borderRadius: 12, border: "1.5px solid", cursor: "pointer", fontSize: 14, fontWeight: 500, textAlign: "left", display: "flex", alignItems: "center", gap: 12, transition: "all 0.15s" };
    if (!revealed && selected !== i) return { ...base, backgroundColor: "#0D1326", borderColor: "#1E2A4A", color: "#E2E8F0" };
    if (!revealed && selected === i) return { ...base, backgroundColor: "#1E3A5F", borderColor: "#3B82F6", color: "#fff" };
    if (i === q.answer) return { ...base, backgroundColor: "#052E16", borderColor: "#22C55E", color: "#86EFAC" };
    if (i === selected && i !== q.answer) return { ...base, backgroundColor: "#2D1515", borderColor: "#EF4444", color: "#FCA5A5" };
    return { ...base, backgroundColor: "#0D1326", borderColor: "#1E2A4A", color: "#4A5568" };
  };

  const optLabel = ["A", "B", "C", "D"];
  const progress = ((idx) / pool.length) * 100;

  if (!q) return <div style={S.screen}><div style={{ ...S.header, ...S.px }}><button className="ab-back-link" onClick={onBack}>Back</button><h1 style={{ ...S.h1, marginTop: 16 }}>No questions</h1><p style={S.body}>No questions are available for this session. Return to practice setup or choose a lesson.</p><button style={S.btnPrimary} onClick={onBack}>Return to practice setup</button></div></div>;

  return (
    <div style={S.screen}>
      {/* Top bar */}
      <div style={{ ...S.header, paddingBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <button onClick={onBack} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748B" }}>
            <Icon name="x" size={22} color="#64748B" />
          </button>
          <div style={{ ...S.row(8) }}>
            {(config.mode === "exam" || config.mode === "mock") && (
              <TimerRing timeLeft={timeLeft} totalSeconds={totalSeconds} />
            )}
            <button onClick={() => setAiTutorOpen(true)} style={{ background: "none", border: "none", cursor: "pointer" }}>
              <Icon name="sparkles" size={20} color="#8B5CF6" />
            </button>
            <button onClick={() => setReportOpen(true)} style={{ background: "none", border: "none", cursor: "pointer" }}>
              <Icon name="alert" size={20} color="#4A5568" />
            </button>
            <button onClick={() => onToggleBookmark(q.id)} style={{ background: "none", border: "none", cursor: "pointer" }}>
              <Icon name="bookmark" size={20} color={isBookmarked ? "#3B82F6" : "#4A5568"} />
            </button>
          </div>
        </div>
        {/* Progress */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <div style={S.row(6)}>
            <span style={S.small}>{idx + 1} of {pool.length}</span>
            <button onClick={toggleSpeak} style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>
              <Icon name="speaker" size={14} color={speaking ? "#3B82F6" : "#4A5568"} />
            </button>
          </div>
          <span style={S.small}>{q.exam} · {q.year}</span>
        </div>
        <div style={S.progressBar(progress)}>
          <div style={S.progressFill(progress)} />
        </div>
      </div>

      <div style={{ ...S.px, ...S.gap(14) }}>
        {/* Tags */}
        <div style={S.row(6)}>
          <span style={S.pill()}>{q.subject}</span>
          <span style={S.pill("#1A1A2E", "#8B5CF6")}>{q.topic}</span>
          <span style={S.pill(q.difficulty === "Easy" ? "#052E16" : q.difficulty === "Medium" ? "#1A2E1A" : "#2D1515", q.difficulty === "Easy" ? "#22C55E" : q.difficulty === "Medium" ? "#86EFAC" : "#EF4444")}>{q.difficulty}</span>
        </div>

        {/* Question */}
        <div style={{ ...S.card, padding: "18px" }}>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: "#E2E8F0", margin: 0, fontWeight: 500 }}>{getQuestionText(q)}</p>
          {["WAEC","NECO","IELTS"].includes(q.exam) && <Working page={uid+":practice:"+q.exam+":"+q.id} exam={q.exam}/>}
        </div>

        {/* Options */}
        <div style={S.gap(8)}>
          {q.options.map((opt, i) => (
            <button key={i} style={optionStyle(i)} onClick={() => choose(i)}>
              <span style={{ width: 26, height: 26, borderRadius: 8, backgroundColor: "#1E2A4A", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, flexShrink: 0 }}>{optLabel[i]}</span>
              <span>{opt}</span>
            </button>
          ))}
        </div>

        {/* Explanation */}
        {revealed && (
          <div style={{ backgroundColor: "#051A0F", border: "1px solid #14532D", borderRadius: 14, padding: 16 }}>
            <div style={{ ...S.row(8), marginBottom: 8 }}>
              <Icon name="check" size={16} color="#22C55E" />
              <span style={{ fontSize: 13, fontWeight: 700, color: "#22C55E" }}>Explanation</span>
            </div>
            <p style={{ ...S.body, fontSize: 13, margin: "0 0 10px" }}>{q.explanation}</p>
            <p style={{ fontSize: 11, color: "#374151" }}>📚 {q.source}</p>
          </div>
        )}

        {aiTutorOpen && (
          <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.6)", zIndex: 500, display: "flex", alignItems: "flex-end", justifyContent: "center" }} onClick={() => setAiTutorOpen(false)}>
            <div onClick={e => e.stopPropagation()} style={{ backgroundColor: "#0D1326", borderRadius: "20px 20px 0 0", padding: 20, width: "100%", maxWidth: 480, maxHeight: "75vh", overflowY: "auto" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: "#F0F2FF" }}>🤖 AI Tutor</span>
                <button onClick={() => setAiTutorOpen(false)} style={{ background: "none", border: "none", color: "#64748B", cursor: "pointer" }}>Close</button>
              </div>
              <p style={{ ...S.small, marginBottom: 12 }}>Ask about this specific question — I know what it is and what the correct answer is.</p>
              {aiTutorReply && (
                <div style={{ ...S.card, marginBottom: 12, whiteSpace: "pre-wrap", fontSize: 13, color: "#E2E8F0" }}>{aiTutorReply}</div>
              )}
              <div style={{ display: "flex", gap: 8 }}>
                <input value={aiTutorInput} onChange={e => setAiTutorInput(e.target.value)} placeholder="e.g. why is the answer B and not C?"
                  style={{ flex: 1, backgroundColor: "#161D33", border: "1px solid #1E2A4A", borderRadius: 10, padding: "10px 14px", color: "#fff", fontSize: 14, outline: "none" }} />
                <button onClick={askAiTutor} disabled={aiTutorLoading} style={{ backgroundColor: "#8B5CF6", border: "none", borderRadius: 10, padding: "10px 18px", color: "#fff", fontWeight: 700, cursor: "pointer", opacity: aiTutorLoading ? 0.6 : 1 }}>
                  {aiTutorLoading ? "..." : "Ask"}
                </button>
              </div>
            </div>
          </div>
        )}

        {reportOpen && (
          <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.6)", zIndex: 500, display: "flex", alignItems: "flex-end", justifyContent: "center" }} onClick={() => setReportOpen(false)}>
            <div onClick={e => e.stopPropagation()} style={{ backgroundColor: "#0D1326", borderRadius: "20px 20px 0 0", padding: 20, width: "100%", maxWidth: 480 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: "#F0F2FF" }}>⚠️ Report an Error</span>
                <button onClick={() => setReportOpen(false)} style={{ background: "none", border: "none", color: "#64748B", cursor: "pointer" }}>Close</button>
              </div>
              {reportSent ? (
                <p style={{ fontSize: 14, color: "#22C55E", fontWeight: 600 }}>✓ Thanks — your report was submitted.</p>
              ) : (<>
                <p style={{ ...S.small, marginBottom: 12 }}>What's wrong with this question? (wrong answer, typo, unclear wording, etc.)</p>
                <textarea value={reportText} onChange={e => setReportText(e.target.value)} rows={4}
                  style={{ width: "100%", backgroundColor: "#161D33", border: "1px solid #1E2A4A", borderRadius: 10, padding: "10px 14px", color: "#fff", fontSize: 14, outline: "none", resize: "none", boxSizing: "border-box" }} />
                <button onClick={submitReport} style={{ ...S.btnPrimary, marginTop: 12 }}>Submit Report</button>
              </>)}
            </div>
          </div>
        )}

        {/* Action */}
        {config.mode === "exam" ? (
          selected !== null && (
            <button style={S.btnPrimary} onClick={next}>
              {idx + 1 >= pool.length ? "Finish Exam" : "Next Question →"}
            </button>
          )
        ) : (
          revealed && (
            <button style={S.btnPrimary} onClick={next}>
              {idx + 1 >= pool.length ? "See Results" : "Next Question →"}
            </button>
          )
        )}
      </div>
    </div>
  );
}

// ── STAT RING (static percentage donut) ──────────────────────────────────────
function StatRing({ pct, label, raw, color = "#3B82F6", size = 84 }) {
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * Math.max(0, Math.min(1, pct / 100));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      {raw && <span style={{ fontSize: 12, color: "#F0F2FF", fontWeight: 700 }}>{raw}</span>}
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={radius} stroke="#1E2A4A" strokeWidth={stroke} fill="none" />
          <circle cx={size / 2} cy={size / 2} r={radius} stroke={color} strokeWidth={stroke} fill="none"
            strokeDasharray={`${arcLength} ${circumference}`} strokeLinecap="round" />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 17, fontWeight: 800, color: "#F0F2FF" }}>{pct}%</span>
        </div>
      </div>
      <span style={{ fontSize: 11, color: "#94A3B8", fontWeight: 600 }}>{label}</span>
    </div>
  );
}

// ── TIME TREND CHART (per-question time, hand-rolled SVG) ────────────────────
function TimeTrendChart({ timeLog }) {
  if (!timeLog || timeLog.length === 0) return null;
  const subjects = [...new Set(timeLog.map(t => t.subject))];
  const palette = ["#3B82F6", "#F97316", "#22C55E", "#8B5CF6", "#EF4444", "#F59E0B"];
  const rawMax = Math.max(...timeLog.map(t => t.seconds), 10);
  const maxSeconds = Math.ceil(rawMax / 10) * 10;
  const maxQ = Math.max(...timeLog.map(t => t.qNum), 1);
  const w = 320, h = 190, padL = 38, padB = 28, padT = 10, padR = 12;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const xScale = (q) => padL + (plotW * (q - 1)) / Math.max(maxQ - 1, 1);
  const yScale = (s) => padT + plotH - (plotH * s) / maxSeconds;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(f => Math.round(maxSeconds * f));
  const xTickCount = Math.min(6, maxQ);
  const xTicks = Array.from({ length: xTickCount }, (_, i) => Math.round(1 + (i * (maxQ - 1)) / Math.max(xTickCount - 1, 1)));

  return (
    <div>
      <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
        {yTicks.map(t => (
          <g key={t}>
            <line x1={padL} y1={yScale(t)} x2={w - padR} y2={yScale(t)} stroke="#1E2A4A" strokeWidth="1" />
            <text x={padL - 6} y={yScale(t) + 3} textAnchor="end" fontSize="8" fill="#64748B">{t}</text>
          </g>
        ))}
        {xTicks.map(q => (
          <text key={q} x={xScale(q)} y={h - padB + 14} textAnchor="middle" fontSize="8" fill="#64748B">{q}</text>
        ))}
        <line x1={padL} y1={padT} x2={padL} y2={h - padB} stroke="#334155" strokeWidth="1.5" />
        <line x1={padL} y1={h - padB} x2={w - padR} y2={h - padB} stroke="#334155" strokeWidth="1.5" />
        <text x={-(h / 2)} y={12} textAnchor="middle" fontSize="8" fill="#94A3B8" transform="rotate(-90)">Time Spent (sec)</text>
        <text x={padL + plotW / 2} y={h - 2} textAnchor="middle" fontSize="8" fill="#94A3B8">Question Number</text>
        {subjects.map((subj, si) => {
          const pts = timeLog.filter(t => t.subject === subj);
          const path = pts.map((t, i) => `${i === 0 ? "M" : "L"} ${xScale(t.qNum)} ${yScale(t.seconds)}`).join(" ");
          return (
            <g key={subj}>
              <path d={path} fill="none" stroke={palette[si % palette.length]} strokeWidth="1.5" />
              {pts.map((t, i) => (
                <circle key={i} cx={xScale(t.qNum)} cy={yScale(t.seconds)} r="2" fill={palette[si % palette.length]} />
              ))}
            </g>
          );
        })}
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8, justifyContent: "center" }}>
        {subjects.map((subj, si) => (
          <div key={subj} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: palette[si % palette.length] }} />
            <span style={{ fontSize: 11, color: "#94A3B8" }}>{subj}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── RESULTS SCREEN ────────────────────────────────────────────────────────────
function SatResultsScreen({ answers, questions, timeInfo, userName, onHome, onReview }) {
  const qById = {};
  questions.forEach(q => { qById[q.id] = q; });

  const rwAnswers = answers.filter(a => qById[a.qid]?.subject === "Reading and Writing");
  const mathAnswers = answers.filter(a => qById[a.qid]?.subject === "Math");

  const rwCorrect = rwAnswers.filter(a => a.correct).length;
  const mathCorrect = mathAnswers.filter(a => a.correct).length;
  const rwTotal = rwAnswers.length;
  const mathTotal = mathAnswers.length;

  const rwPct = rwTotal ? (rwCorrect / rwTotal) * 100 : 0;
  const mathPct = mathTotal ? (mathCorrect / mathTotal) * 100 : 0;

  const rwScore = pctToScaledScore(rwPct);
  const mathScore = pctToScaledScore(mathPct);
  const totalScore = rwScore + mathScore;

  const totalCorrect = rwCorrect + mathCorrect;
  const totalQuestions = rwTotal + mathTotal;
  const isAnswered = (answer) => answer.selected !== undefined && answer.selected !== null && answer.selected !== "";
  const totalUnanswered = answers.filter((answer) => !isAnswered(answer)).length;
  const totalIncorrect = answers.filter((answer) => isAnswered(answer) && !answer.correct).length;

  // Domain breakdown
  const rwDomains = {};
  rwAnswers.forEach(a => {
    const q = qById[a.qid];
    const domain = getRWDomain(q.topic);
    if (!rwDomains[domain]) rwDomains[domain] = { correct: 0, total: 0 };
    rwDomains[domain].total++;
    if (a.correct) rwDomains[domain].correct++;
  });

  const mathDomains = {};
  mathAnswers.forEach(a => {
    const q = qById[a.qid];
    const domain = getMathDomain(q.topic);
    if (!mathDomains[domain]) mathDomains[domain] = { correct: 0, total: 0 };
    mathDomains[domain].total++;
    if (a.correct) mathDomains[domain].correct++;
  });

  function DomainBar({ label, correct, total }) {
    const pct = total ? Math.round((correct / total) * 100) : 0;
    return (
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 2 }}>{label}</div>
        <div style={{ fontSize: 11, color: "#94A3B8", marginBottom: 6 }}>{correct}/{total} correct</div>
        <div style={S.progressBar(pct)}>
          <div style={S.progressFill(pct, pct >= 70 ? "#22C55E" : pct >= 50 ? "#F59E0B" : "#EF4444")} />
        </div>
      </div>
    );
  }

  return (
    <div style={S.screen}>
      <div style={{ ...S.header, textAlign: "center", paddingBottom: 24 }}>
        <div style={{ fontSize: 13, color: "#94A3B8", marginBottom: 4 }}>{userName}</div>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#AFC2F3", letterSpacing: 1 }}>ACEBOARD SIMULATED PRACTICE ESTIMATE · NOT AN OFFICIAL SAT SCORE</div>
        <div style={{ fontSize: 56, fontWeight: 900, color: "#3B82F6", letterSpacing: "-0.04em" }}>{totalScore}</div>
        <div style={{ fontSize: 13, color: "#94A3B8" }}>Score Range: 400–1600</div>
        <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 6 }}>Estimated with AceBoard's practice curve; College Board scoring is not reproduced.</div>
      </div>

      <div style={{ ...S.px, ...S.gap(14) }}>
        {/* Section scores */}
        <div style={S.card}>
          <p style={{ ...S.label, marginBottom: 16 }}>Section Scores</p>
          <div style={{ display: "flex", justifyContent: "space-around", flexWrap: "wrap", gap: 20 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 12, color: "#94A3B8" }}>Reading and Writing</div>
              <div style={{ fontSize: 36, fontWeight: 900, color: "#3B82F6" }}>{rwScore}</div>
              <div style={{ fontSize: 11, color: "#94A3B8" }}>200–800</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 12, color: "#94A3B8" }}>Math</div>
              <div style={{ fontSize: 36, fontWeight: 900, color: "#3B82F6" }}>{mathScore}</div>
              <div style={{ fontSize: 11, color: "#94A3B8" }}>200–800</div>
            </div>
          </div>
        </div>

        {/* Questions overview */}
        <div style={S.card}>
          <p style={{ ...S.label, marginBottom: 12 }}>Questions Overview</p>
          <div style={{ display: "flex", justifyContent: "space-around", marginBottom: 12 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 900 }}>{totalCorrect}</div>
              <div style={{ fontSize: 11, color: "#94A3B8" }}>Correct</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 900 }}>{totalIncorrect}</div>
              <div style={{ fontSize: 11, color: "#94A3B8" }}>Incorrect</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 900 }}>{totalUnanswered}</div>
              <div style={{ fontSize: 11, color: "#94A3B8" }}>Unanswered</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 900 }}>{totalQuestions}</div>
              <div style={{ fontSize: 11, color: "#94A3B8" }}>Total</div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-around", fontSize: 12, color: "#94A3B8" }}>
            <span>R&W: {rwCorrect}/{rwTotal} correct</span>
            <span>Math: {mathCorrect}/{mathTotal} correct</span>
          </div>
        </div>

        {/* Knowledge and Skills */}
        <div style={S.card}>
          <p style={{ ...S.label, marginBottom: 4 }}>Knowledge and Skills</p>
          <p style={{ fontSize: 11, color: "#94A3B8", marginBottom: 16 }}>
            Your performance across content domains
          </p>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>Reading and Writing</div>
          {Object.entries(rwDomains).map(([domain, data]) => (
            <DomainBar key={domain} label={domain} correct={data.correct} total={data.total} />
          ))}
          <div style={{ fontSize: 13, fontWeight: 700, marginTop: 16, marginBottom: 10 }}>Math</div>
          {Object.entries(mathDomains).map(([domain, data]) => (
            <DomainBar key={domain} label={domain} correct={data.correct} total={data.total} />
          ))}
        </div>

        <p style={{ fontSize: 11, color: "#64748B", lineHeight: 1.5, padding: "0 4px" }}>
          Disclaimer: These scores are a simulated estimate based on AceBoard's scoring
          approximation, for practice purposes only. Your actual SAT score may differ due
          to College Board's official equating process. This is not an official score.
        </p>

        <div style={{ display: "flex", gap: 10, marginTop: 4, marginBottom: 20 }}>
          <button onClick={onReview} style={{ ...S.btnPrimary, flex: 1 }}>Review Answers</button>
          <button onClick={onHome} style={{ ...S.btnSecondary, flex: 1 }}>Home</button>
        </div>
      </div>
    </div>
  );
}
function ResultsScreen({ answers, questions, mode, timeInfo, profile, onRetry, onHome, onReview, onPracticeTopic }) {
  const safeAnswers = answers || [];
  const safeQuestions = questions || [];
  const correct = safeAnswers.filter((answer) => answer.correct).length;
  const total = safeQuestions.length;
  const answered = safeAnswers.length;
  const incorrect = answered - correct;
  const unanswered = Math.max(0, total - answered);
  const pct = total ? Math.round((correct / total) * 100) : 0;

  const grade = pct >= 75 ? { label: "A1 🏆", color: "#22C55E", remark: "Excellent" } :
    pct >= 70 ? { label: "B2 ⭐", color: "#22C55E", remark: "Very Good" } :
      pct >= 65 ? { label: "B3 ⭐", color: "#3B82F6", remark: "Good" } :
        pct >= 60 ? { label: "C4 👍", color: "#3B82F6", remark: "Credit" } :
          pct >= 55 ? { label: "C5 👍", color: "#F59E0B", remark: "Credit" } :
            pct >= 50 ? { label: "C6 📖", color: "#F59E0B", remark: "Credit" } :
              pct >= 45 ? { label: "D7 📖", color: "#F97316", remark: "Pass" } :
                pct >= 40 ? { label: "E8 ⚠️", color: "#F97316", remark: "Pass" } :
                  { label: "F9 💪", color: "#EF4444", remark: "Fail" };

  const bySubject = {};
  const topicTotals = {};
  safeQuestions.forEach((question) => {
    const answer = safeAnswers.find((entry) => entry.qid === question.id);
    if (!bySubject[question.subject]) bySubject[question.subject] = { correct: 0, answered: 0, total: 0 };
    bySubject[question.subject].total += 1;
    if (answer) {
      bySubject[question.subject].answered += 1;
      if (answer.correct) bySubject[question.subject].correct += 1;
    }
    const key = `${question.subject}::${question.topic}`;
    if (!topicTotals[key]) topicTotals[key] = { subject: question.subject, topic: question.topic, correct: 0, answered: 0, total: 0 };
    topicTotals[key].total += 1;
    if (answer) {
      topicTotals[key].answered += 1;
      if (answer.correct) topicTotals[key].correct += 1;
    }
  });
  const weakestTopic = Object.values(topicTotals).sort((a, b) => (a.correct / (a.total || 1)) - (b.correct / (b.total || 1)))[0];
  const elapsedSeconds = timeInfo?.totalSeconds != null
    ? Math.max(0, timeInfo.totalSeconds - (timeInfo.timeLeft || 0))
    : (timeInfo?.timeLog || []).reduce((sum, entry) => sum + (Number(entry.seconds) || 0), 0);

  const timeUsedPct = timeInfo && timeInfo.totalSeconds ? Math.round(((timeInfo.totalSeconds - timeInfo.timeLeft) / timeInfo.totalSeconds) * 100) : null;
  const avgActual = timeInfo && timeInfo.timeLog && timeInfo.timeLog.length > 0 ? timeInfo.timeLog.reduce((a, b) => a + b.seconds, 0) / timeInfo.timeLog.length : null;
  const idealPerQ = timeInfo && timeInfo.totalSeconds ? timeInfo.totalSeconds / total : 90;
  const speedPct = avgActual ? Math.max(0, Math.min(100, Math.round((idealPerQ / avgActual) * 100))) : null;

  return (
    <div style={S.screen}>
      <div style={{ ...S.header, textAlign: "center", paddingBottom: 24 }}>
        <div style={{ fontSize: 60, marginBottom: 8 }}>{pct >= 70 ? "🎉" : pct >= 50 ? "💪" : "📚"}</div>
        <div style={{ fontSize: 56, fontWeight: 900, color: grade.color, letterSpacing: "-0.04em" }}>{pct}%</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: grade.color, marginTop: 4 }}>{grade.label}</div>
        <div style={{ fontSize: 13, color: "#94A3B8", marginTop: 2 }}>{grade.remark}</div>
        <div style={{ ...S.body, marginTop: 8 }}>{correct} correct · {incorrect} incorrect · {unanswered} unanswered</div>
      </div>

      <div style={{ ...S.px, ...S.gap(14) }}>
        <div style={{ ...S.card, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(110px,1fr))", gap: 12 }}>
          {[ ["Accuracy", `${pct}%`], ["Correct", `${correct}/${total}`], ["Incorrect", String(incorrect)], ["Unanswered", String(unanswered)], ["Time", `${Math.floor(elapsedSeconds / 60)}m ${elapsedSeconds % 60}s`] ].map(([label, value]) => <div key={label}><div style={S.small}>{label}</div><strong style={{ display: "block", color: "#F0F2FF", fontSize: 19, marginTop: 5 }}>{value}</strong></div>)}
        </div>
        {/* Performance breakdown - rings + time trend */}
        {timeInfo && timeInfo.timeLog && timeInfo.timeLog.length > 0 && (
          <div style={S.card}>
            <p style={{ ...S.label, marginBottom: 16 }}>Performance Breakdown</p>
            <div style={{ display: "flex", justifyContent: "space-around", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
              <StatRing pct={pct} raw={`${correct}/${total}`} label="Score" color={pct >= 70 ? "#22C55E" : pct >= 50 ? "#F59E0B" : "#EF4444"} />
              {timeUsedPct !== null && <StatRing pct={timeUsedPct} raw={`${String(Math.floor((timeInfo.totalSeconds - timeInfo.timeLeft) / 60)).padStart(2, "0")}:${String(Math.floor((timeInfo.totalSeconds - timeInfo.timeLeft) % 60)).padStart(2, "0")}`} label="Time Used" color={timeUsedPct >= 90 ? "#EF4444" : "#3B82F6"} />}
              {speedPct !== null && <StatRing pct={speedPct} raw={avgActual.toFixed(2) + "s/q"} label="Speed" color="#8B5CF6" />}
            </div>
            <p style={{ ...S.label, marginBottom: 8 }}>Time Spent Trend</p>
            <TimeTrendChart timeLog={timeInfo.timeLog} />
          </div>
        )}

        {/* By subject + topic breakdown */}
        {Object.keys(bySubject).length > 0 && (
          <div style={S.card}>
            <p style={{ ...S.label, marginBottom: 12 }}>Performance by Subject & Topic</p>
            <div style={S.gap(16)}>
              {Object.entries(bySubject).map(([subj, data]) => {
                const p = Math.round((data.correct / data.total) * 100);
                return (
                  <div key={subj}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>{subj}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: p >= 70 ? "#22C55E" : p >= 50 ? "#F59E0B" : "#EF4444" }}>{data.correct}/{data.total} ({p}%)</span>
                    </div>
                    <div style={S.progressBar(p)}>
                      <div style={S.progressFill(p, p >= 70 ? "#22C55E" : p >= 50 ? "#F59E0B" : "#EF4444")} />
                    </div>
                    <div style={{ marginTop: 10, paddingLeft: 12, borderLeft: "2px solid #1E2A4A", display: "flex", flexDirection: "column", gap: 8 }}>
                      {Object.values(topicTotals).filter((topicData) => topicData.subject === subj).map((topicData) => {
                        const tp = Math.round((topicData.correct / topicData.total) * 100);
                        return (
                          <div key={topicData.topic} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontSize: 12, color: "#94A3B8" }}>{topicData.topic}{topicData.answered < topicData.total ? ` · ${topicData.total - topicData.answered} unanswered` : ""}</span>
                            <span style={{ fontSize: 12, fontWeight: 600, color: tp >= 70 ? "#22C55E" : tp >= 50 ? "#F59E0B" : "#EF4444" }}>{topicData.correct}/{topicData.total}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {weakestTopic && <div style={{ ...S.card, border: "1px solid #66511e", background: "#1d1b12" }}>
          <p style={{ ...S.label, marginBottom: 7, color: "#f0c86a" }}>YOUR NEXT STEP</p>
          <strong style={{ color: "#fff", fontSize: 16 }}>You're weakest in {weakestTopic.topic}</strong>
          <p style={{ ...S.body, fontSize: 12 }}>You answered {weakestTopic.correct} of {weakestTopic.total} correctly in {weakestTopic.subject} · {weakestTopic.topic}. Review the matching lesson, then try a focused set.</p>
          <button style={S.btnPrimary} onClick={() => onPracticeTopic?.(safeQuestions.find((question) => question.subject === weakestTopic.subject && question.topic === weakestTopic.topic))}>Practice {weakestTopic.topic}</button>
        </div>}

        {/* Result slip */}
        <div style={S.card}>
          <p style={{ ...S.label, marginBottom: 12 }}>{questions[0]?.exam} Result Slip</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={S.small}>Username</span>
              <span style={{ fontSize: 13, color: "#F0F2FF", fontWeight: 600 }}>{profile?.name || "Student"}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={S.small}>Subject(s)</span>
              <span style={{ fontSize: 13, color: "#F0F2FF", fontWeight: 600, textAlign: "right" }}>{[...new Set(questions.map(q => q.subject))].join(", ")}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={S.small}>Exam Body</span>
              <span style={{ fontSize: 13, color: "#F0F2FF", fontWeight: 600 }}>{questions[0]?.exam}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={S.small}>Date</span>
              <span style={{ fontSize: 13, color: "#F0F2FF", fontWeight: 600 }}>{new Date().toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Weak area tip */}
        {pct < 70 && (
          <div style={{ backgroundColor: "#1A1A0A", border: "1px solid #3D3000", borderRadius: 14, padding: 16 }}>
            <div style={{ ...S.row(8), marginBottom: 6 }}>
              <Icon name="zap" size={16} color="#F59E0B" />
              <span style={{ fontSize: 13, fontWeight: 700, color: "#F59E0B" }}>Study Tip</span>
            </div>
            <p style={{ ...S.body, fontSize: 13, margin: 0 }}>
              You scored {pct}%. Review the explanations for missed questions and retry. Aim for 75%+ (A1 level) before exam day.
            </p>
          </div>
        )}

        {mode === "practice" && (
          <button style={S.btnSecondary} onClick={onReview}>Review Answers</button>
        )}
        <button style={S.btnPrimary} onClick={onRetry}>Try Again</button>
        <button style={S.btnSecondary} onClick={onHome}>Back to Home</button>
      </div>
    </div>
  );
}

// ── REVIEW SCREEN (Practice mode only) ───────────────────────────────────────
function SatReviewScreen({ answers, questions, onBack }) {
  const [idx, setIdx] = useState(0);
  const [revealAnswer, setRevealAnswer] = useState(true);

  const qById = {};
  questions.forEach(q => { qById[q.id] = q; });

  const a = answers[idx];
  const q = qById[a.qid];
  const optLabel = ["A", "B", "C", "D"];

  // section-relative numbering, e.g. "Reading and Writing: Question 3"
  const sameSubjectAnswers = answers.filter(x => qById[x.qid]?.subject === q.subject);
  const posInSection = sameSubjectAnswers.findIndex(x => x.qid === a.qid) + 1;

  const isMcq = getQuestionType(q) === "mcq";
  const selectedLabel = a.selected != null ? (isMcq ? optLabel[a.selected] : a.selected) : "—";
  const correctLabel = isMcq ? optLabel[q.answer] : q.answer;

  return (
    <div style={{ fontFamily: `Georgia, "Times New Roman", serif`, minHeight: "100vh", background: "#fff", color: "#1A1A1A" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 24px",
          borderBottom: "1px solid #E2E8F0",
          fontFamily: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`,
        }}
      >
        <div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>Review Answers</div>
          <div style={{ fontSize: 13, color: "#64748B" }}>{idx + 1} of {answers.length}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#1A1A1A" }}>
            Knowledge and Skills: {q.subject === "Math" ? getMathDomain(q.topic) : getRWDomain(q.topic)}
          </div>
          <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>
            Difficulty level: <span style={{ fontWeight: 700 }}>{q.difficulty}</span>
          </div>
        </div>
        <button onClick={onBack} style={{ border: "none", background: "none", fontSize: 20, color: "#64748B", cursor: "pointer" }}>✕</button>
      </div>

      <div style={{ display: "flex", minHeight: "calc(100vh - 200px)" }}>
        <div style={{ width: "50%", borderRight: "1px solid #E2E8F0", padding: "28px 32px", overflowY: "auto" }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, fontFamily: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` }}>
            {q.subject}: Question {posInSection}
          </div>
          {q.passage && (
            <p style={{ fontSize: 16, lineHeight: 1.7, marginBottom: 20 }}>{q.passage}</p>
          )}
          <p style={{ fontSize: 16, lineHeight: 1.7, marginBottom: 20 }}>{getQuestionText(q)}</p>
          {isMcq && <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {q.options.map((opt, i) => (
              <div key={i} style={{ fontSize: 15, lineHeight: 1.5 }}>{opt}</div>
            ))}
          </div>}
        </div>

        <div style={{ width: "50%", padding: "28px 32px", overflowY: "auto", fontFamily: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Answer</div>
          {revealAnswer ? (
            <>
              <div
                style={{
                  background: a.correct ? "#DCFCE7" : "#FEE2E2",
                  color: a.correct ? "#166534" : "#991B1B",
                  padding: "14px 18px",
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  marginBottom: 24,
                }}
              >
                You selected answer {selectedLabel}. The correct answer is {correctLabel}.
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Rationale</div>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: "#334155" }}>{q.explanation}</p>
            </>
          ) : (
            <p style={{ fontSize: 14, color: "#94A3B8" }}>Answer hidden. Check the box below to reveal it.</p>
          )}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 24px",
          borderTop: "1px solid #E2E8F0",
          fontFamily: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`,
        }}
      >
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, cursor: "pointer" }}>
          <input type="checkbox" checked={revealAnswer} onChange={(e) => setRevealAnswer(e.target.checked)} />
          Show correct answer and explanation
        </label>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => setIdx(i => Math.max(i - 1, 0))}
            disabled={idx === 0}
            style={{
              background: "#3B82F6",
              color: "#fff",
              border: "none",
              borderRadius: 24,
              padding: "10px 24px",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
              opacity: idx === 0 ? 0.4 : 1,
            }}
          >
            Previous
          </button>
          <button
            onClick={() => setIdx(i => Math.min(i + 1, answers.length - 1))}
            disabled={idx === answers.length - 1}
            style={{
              background: "#3B82F6",
              color: "#fff",
              border: "none",
              borderRadius: 24,
              padding: "10px 24px",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
              opacity: idx === answers.length - 1 ? 0.4 : 1,
            }}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
function ReviewScreen({ answers, questions, onBack }) {
  const [idx, setIdx] = useState(0);
  const q = questions[idx];
  const a = answers[idx];
  const optLabel = ["A", "B", "C", "D"];

  const optionStyle = (i) => {
    const base = { padding: "14px 16px", borderRadius: 12, border: "1.5px solid", fontSize: 14, fontWeight: 500, display: "flex", alignItems: "center", gap: 12 };
    if (i === q.answer) return { ...base, backgroundColor: "#052E16", borderColor: "#22C55E", color: "#86EFAC" };
    if (i === a.selected && i !== q.answer) return { ...base, backgroundColor: "#2D1515", borderColor: "#EF4444", color: "#FCA5A5" };
    return { ...base, backgroundColor: "#0D1326", borderColor: "#1E2A4A", color: "#4A5568" };
  };

  return (
    <div style={S.screen}>
      <div style={{ ...S.header, paddingBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <button onClick={onBack} style={{ background: "none", border: "none", cursor: "pointer", color: "#3B82F6", padding: 0 }}>
            <div style={{ ...S.row(9), padding: "6px 0" }}><Icon name="arrow_left" size={18} color="#3B82F6" /><span style={{ fontSize: 14, fontWeight: 600 }}>Results</span></div>
          </button>
          <span style={{ ...S.small }}>{idx + 1} of {questions.length}</span>
        </div>
        <div style={S.progressBar(((idx + 1) / questions.length) * 100)}>
          <div style={S.progressFill(((idx + 1) / questions.length) * 100, a.correct ? "#22C55E" : "#EF4444")} />
        </div>
      </div>

      <div style={{ ...S.px, ...S.gap(14) }}>
        <div style={S.row(6)}>
          <span style={S.pill()}>{q.subject}</span>
          <span style={S.pill("#1A1A2E", "#8B5CF6")}>{q.topic}</span>
          <span style={a.correct ? S.pill("#052E16", "#22C55E") : S.pill("#2D1515", "#EF4444")}>{a.correct ? "Correct" : "Incorrect"}</span>
        </div>

        <div style={{ ...S.card, padding: "18px" }}>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: "#E2E8F0", margin: 0, fontWeight: 500 }}>{getQuestionText(q)}</p>
        </div>

        <div style={S.gap(8)}>
          {q.options.map((opt, i) => (
            <div key={i} style={optionStyle(i)}>
              <span style={{ width: 26, height: 26, borderRadius: 8, backgroundColor: "#1E2A4A", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, flexShrink: 0 }}>{optLabel[i]}</span>
              <span>{opt}</span>
            </div>
          ))}
        </div>

        <div style={{ backgroundColor: "#051A0F", border: "1px solid #14532D", borderRadius: 14, padding: 16 }}>
          <div style={{ ...S.row(8), marginBottom: 8 }}>
            <Icon name="check" size={16} color="#22C55E" />
            <span style={{ fontSize: 13, fontWeight: 700, color: "#22C55E" }}>Explanation</span>
          </div>
          <p style={{ ...S.body, fontSize: 13, margin: "0 0 10px" }}>{q.explanation}</p>
          <p style={{ fontSize: 11, color: "#374151" }}>📚 {q.source}</p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => setIdx(i => Math.max(i - 1, 0))} disabled={idx === 0}
            style={{ flex: 1, backgroundColor: "transparent", border: "1.5px solid #1E2A4A", borderRadius: 12, padding: "12px", color: "#94A3B8", fontSize: 14, fontWeight: 700, cursor: "pointer", opacity: idx === 0 ? 0.3 : 1 }}>
            ← Prev
          </button>
          <button onClick={() => setIdx(i => Math.min(i + 1, questions.length - 1))} disabled={idx === questions.length - 1}
            style={{ flex: 1, backgroundColor: "#3B82F6", border: "none", borderRadius: 12, padding: "12px", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", opacity: idx === questions.length - 1 ? 0.3 : 1 }}>
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}

// ── CONTRIBUTION HEATMAP ──────────────────────────────────────────────────────
function ContributionHeatmap({ dailyActivity }) {
  const weeksBack = 52;
  const cells = buildHeatmapCells(dailyActivity, weeksBack);
  const monthLabels = getMonthLabels(cells, weeksBack);
  const totalQuestions = cells.reduce((sum, c) => sum + c.questions, 0);

  // group into columns (weeks)
  const weeks = [];
  for (let w = 0; w < weeksBack; w++) {
    weeks.push(cells.slice(w * 7, w * 7 + 7));
  }

  const cellSize = 9;
  const cellGap = 3;

  return (
    <div style={S.card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <p style={{ ...S.label, margin: 0 }}>Practice Activity</p>
          <InfoTooltip text="Each square is one day. Darker/brighter squares mean more questions answered that day — this is built entirely from your real practice history, not a demo pattern." />
        </div>
        <span style={S.small}>{totalQuestions} questions · past year</span>
      </div>

      <div style={{ overflowX: "auto", marginTop: 14, paddingBottom: 4 }}>
        <div style={{ minWidth: weeksBack * (cellSize + cellGap) }}>
          {/* Month labels */}
          <div style={{ position: "relative", height: 14, marginBottom: 4 }}>
            {monthLabels.map(({ weekIndex, label }) => (
              <span key={weekIndex} style={{ position: "absolute", left: weekIndex * (cellSize + cellGap), fontSize: 10, color: "#64748B" }}>
                {label}
              </span>
            ))}
          </div>
          {/* Grid */}
          <div style={{ display: "flex", gap: cellGap }}>
            {weeks.map((week, wi) => (
              <div key={wi} style={{ display: "flex", flexDirection: "column", gap: cellGap }}>
                {week.map((cell, di) => (
                  <div
                    key={di}
                    title={`${cell.date.toDateString()}: ${cell.questions} questions`}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      borderRadius: 2,
                      backgroundColor: HEATMAP_COLORS[cell.level],
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 4, marginTop: 12 }}>
        <span style={{ fontSize: 10, color: "#64748B", marginRight: 2 }}>Less</span>
        {HEATMAP_COLORS.map((c, i) => (
          <div key={i} style={{ width: 9, height: 9, borderRadius: 2, backgroundColor: c }} />
        ))}
        <span style={{ fontSize: 10, color: "#64748B", marginLeft: 2 }}>More</span>
      </div>
    </div>
  );
}


function AnalyticsScreen({ profile, subjectStats, onOpenLegacy }) {
  const examIds = Array.isArray(profile?.exams) ? profile.exams : [];
  const [examId, setExamId] = useState(examIds[0] || "");
  useEffect(() => { if (!examIds.includes(examId)) setExamId(examIds[0] || ""); }, [profile?.exams?.join("|"), examId]);
  const rows = Object.entries(subjectStats || {}).filter(([key]) => key.startsWith(`${examId}::`)).map(([key, value]) => {
    const subject = key.slice(examId.length + 2);
    const log = Array.isArray(value?.log) ? value.log : [];
    const correct = log.filter(Boolean).length;
    return { subject, total: log.length, correct, accuracy: log.length ? Math.round(correct / log.length * 100) : null };
  }).filter((row) => row.total > 0).sort((a, b) => (a.accuracy ?? 100) - (b.accuracy ?? 100));
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const correct = rows.reduce((sum, row) => sum + row.correct, 0);
  const accuracy = total ? Math.round(correct / total * 100) : null;
  return <main className="ab-page ab-learning-page ab-progress-page"><section className="ab-subpage-hero"><div><span className="ab-eyebrow">{examId} · PROGRESS</span><h1>Your <em>progress</em></h1><p>Based on your last 50 answers in each subject.</p></div>{examIds.length > 1 && <label className="ab-progress-exam-select"><span>Exam</span><select className="ab-select" value={examId} onChange={(event) => setExamId(event.target.value)}>{EXAM_LIST.filter((exam) => examIds.includes(exam.id)).map((exam) => <option key={exam.id} value={exam.id}>{exam.displayName}</option>)}</select></label>}</section>
    {examIds.length ? <><section className="ab-progress-summary"><article className="ab-panel"><span className="ab-eyebrow">ANSWERS</span><strong>{total}</strong><span>recorded for {examId}</span></article><article className="ab-panel"><span className="ab-eyebrow">CORRECT</span><strong>{correct}</strong><span>from recent subject logs</span></article><article className="ab-panel"><span className="ab-eyebrow">ACCURACY</span><strong>{accuracy === null ? "—" : `${accuracy}%`}</strong><span>{accuracy === null ? "No answer history yet" : "across recorded subjects"}</span></article></section>
    <section className="ab-progress-subjects"><div className="ab-section-heading"><div><span className="ab-eyebrow">SUBJECT HISTORY</span><h2>{rows.length ? "Recent performance" : "No practice history yet"}</h2></div></div>{rows.length ? rows.map((row) => <article className="ab-progress-subject" key={row.subject}><div><strong>{row.subject}</strong><span>{row.correct} correct of {row.total} recent answers · {row.accuracy}%</span></div><div className="ab-progress-track"><span style={{ width: `${row.accuracy}%` }}/></div><button className="ab-text-button" onClick={() => onOpenLegacy("practice")}>Practice →</button></article>) : <div className="ab-empty-state"><p>Complete a practice set to see your strongest subjects and what to revisit.</p><button className="ab-button ab-button-dark" onClick={() => onOpenLegacy("practice")}>Open {examId} practice</button><button className="ab-button ab-button-light" onClick={() => onOpenLegacy("learn")}>Open syllabus</button></div>}</section></> : <div className="ab-empty-state"><h2>No exam is selected</h2><p>Choose an exam to see progress for its practice sessions.</p><button className="ab-button ab-button-dark" onClick={() => onOpenLegacy("exam-selection")}>Choose exams</button></div>}
  </main>;
}
function CollegeSlideshow({ colleges, onSelect }) {
  const [idx, setIdx] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % colleges.length), 4000);
    return () => clearInterval(t);
  }, [colleges.length]);

  const c = colleges[idx];

  return (
    <div style={{ position: "relative", borderRadius: 18, overflow: "hidden", height: 180, cursor: "pointer" }} onClick={() => onSelect(c)}>
      {c.image ? (
        <img src={c.image} alt={c.name} style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", inset: 0 }} />
      ) : (
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, #1E3A5F 0%, #0D1326 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 48, fontWeight: 900, color: "#3B82F6", opacity: 0.5 }}>{c.name.charAt(0)}</span>
        </div>
      )}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,13,30,0) 0%, rgba(8,13,30,0.95) 100%)" }} />
      <div style={{ position: "absolute", bottom: 14, left: 16, right: 16 }}>
        <span style={S.pill("rgba(59,130,246,0.25)", "#93C5FD")}>{c.region}</span>
        <div style={{ fontSize: 19, fontWeight: 800, color: "#fff", marginTop: 8, letterSpacing: "-0.01em" }}>{c.name}</div>
        <div style={{ fontSize: 12, color: "#CBD5E1", marginTop: 2 }}>{c.country} · {c.acceptanceRate} acceptance</div>
      </div>
      {/* Dots */}
      <div style={{ position: "absolute", top: 14, right: 16, display: "flex", gap: 5 }}>
        {colleges.map((_, i) => (
          <div key={i} style={{ width: i === idx ? 16 : 5, height: 5, borderRadius: 3, backgroundColor: i === idx ? "#3B82F6" : "rgba(255,255,255,0.4)", transition: "all 0.3s" }} />
        ))}
      </div>
    </div>
  );
}

function CollegeDetail({ college, onBack }) {
  const [imgIdx, setImgIdx] = useState(0);
  const compColor = { Extreme: "#EF4444", "Very High": "#F97316", High: "#F59E0B", Moderate: "#22C55E" }[college.competitiveness] || "#3B82F6";
  const imgs = college.images || [college.image];

  return (
    <div style={S.screen}>
      <div style={{ position: "relative", height: 220 }}>
        {imgs[imgIdx] ? (
          <img src={imgs[imgIdx]} alt={college.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, #1E3A5F 0%, #0D1326 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: "var(--accent)", opacity: 0.5 }}>{college.name.charAt(0)}</span>
          </div>
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,13,30,0.3) 0%, #080D1E 100%)" }} />
        <button aria-label="Back to colleges" onClick={onBack} style={{ position: "absolute", top: 52, left: 20, background: "rgba(13,19,38,0.8)", border: "none", borderRadius: 10, padding: 8, cursor: "pointer" }}>
          <Icon name="arrow_left" size={18} color="#fff" />
        </button>
        {/* Image dots */}
        {imgs.length > 1 && (
          <div style={{ position: "absolute", top: 14, right: 16, display: "flex", gap: 5 }}>
            {imgs.map((_, i) => (
              <div key={i} onClick={() => setImgIdx(i)} style={{ width: i === imgIdx ? 16 : 5, height: 5, borderRadius: 3, backgroundColor: i === imgIdx ? "#3B82F6" : "rgba(255,255,255,0.4)", transition: "all 0.3s", cursor: "pointer" }} />
            ))}
          </div>
        )}
        <div style={{ position: "absolute", bottom: 16, left: 20, right: 20, display: "flex", alignItems: "center", gap: 12 }}>
          <CollegeLogo college={college} size={48} imgSize={36} />
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#fff", letterSpacing: "-0.01em" }}>{college.name}</div>
            <div style={{ fontSize: 13, color: "#CBD5E1", marginTop: 2 }}>{college.country}</div>
          </div>
        </div>
      </div>

      <div style={{ ...S.px, ...S.gap(14), marginTop: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div style={{ ...S.card,backgroundColor:"var(--soft)",borderColor:"var(--line)", padding: 14 }}>
            <div style={{color:"var(--muted)"}}>Acceptance Rate</div>
            <div style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>{college.acceptanceRate}</div>
          </div>
          <div style={{ ...S.card,backgroundColor:"var(--soft)",borderColor:"var(--line)", padding: 14 }}>
            <div style={{color:"var(--muted)"}}>Competitiveness</div>
            <div style={{ fontSize: 18, fontWeight: 800, marginTop: 4, color: compColor }}>{college.competitiveness}</div>
          </div>
        </div>

        <div className="example">
          <p style={{ ...S.label,color:"var(--accent)", marginBottom: 12 }}>Entry Requirements</p>
          <div style={S.gap(10)}>
            {college.requirements.map((r, i) => (
              <div key={i} style={S.row(10)}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "#3B82F6", flexShrink: 0, marginTop: 2 }} />
                <span style={{ fontSize: 13, color: "#CBD5E1", lineHeight: 1.5 }}>{r}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ backgroundColor: "var(--tint)", border: "1px solid var(--line)", borderRadius: 14, padding: 16 }}>
          <div style={{ ...S.row(8), marginBottom: 6 }}>
            <Icon name="info" size={15} color="#3B82F6" />
            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--accent)" }}>Insider Note</span>
          </div>
          <p style={{ ...S.body,color:"var(--muted)", fontSize: 13, margin: 0 }}>{college.notes}</p>
        </div>

        {college.virtualTour && (
          <a href={college.virtualTour} target="_blank" rel="noopener noreferrer"
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              backgroundColor: "var(--soft)", border: "1.5px solid #3B82F6", borderRadius: 14,
              padding: "14px 20px", textDecoration: "none", cursor: "pointer"
            }}>
            <span style={{ fontSize: 20 }}>🎓</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: "var(--accent)" }}>Explore Campus</span>
          </a>
        )}

        <div style={{ height: 32 }} />
      </div>
    </div>
  );
}

function CollegeLogo({ college, size = 56, imgSize = 44 }) {
  const [failed, setFailed] = useState(false);
  const showImg = college.logo && !failed;
  return (
    <div style={{ width: size, height: size, borderRadius: size > 48 ? 14 : 12, backgroundColor: "#fff", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      {showImg ? (
        <img src={college.logo} alt={college.name} onError={() => setFailed(true)} style={{ width: imgSize, height: imgSize, objectFit: "contain" }} />
      ) : (
        <div style={{ fontSize: size > 48 ? 24 : 20, fontWeight: 900, color: "#0D1326" }}>{college.name.charAt(0)}</div>
      )}
    </div>
  );
}
function CollegesScreen({ profile }) {
  const [region, setRegion] = useState("All");
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const destinations = profile?.destinations || [];
  const scopedColleges = collegesForDestinations(COLLEGES, destinations);
  const scopedRegions = ["All", ...new Set(scopedColleges.map(c => c.region))];
  const filtered = scopedColleges.filter(c =>
    (region === "All" || c.region === region) &&
    (search.trim() === "" || c.name.toLowerCase().includes(search.toLowerCase()) || c.country.toLowerCase().includes(search.toLowerCase()))
  );
  if (selected) return <CollegeDetail college={selected} onBack={() => setSelected(null)} />;
  return (
    <div style={S.screen}>
      <div className="kicker">Admissions</div><h1>College <em>guide</em></h1>
      <div style={{ ...S.px, ...S.gap(14) }}>
        {scopedColleges.length > 0 && <CollegeSlideshow colleges={scopedColleges.slice(0, 5)} onSelect={setSelected} />}
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }}><Icon name="search" size={16} color="#64748B" /></div>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search for a school..."
            style={{ width: "100%", padding: "12px 14px 12px 40px", backgroundColor: "var(--soft)", border: "1px solid var(--line)", borderRadius: 12, color: "var(--ink)", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
        </div>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
          {scopedRegions.map(r => <button key={r} aria-pressed={region === r} style={{flexShrink:0}} onClick={() => setRegion(r)}>{r}</button>)}
        </div>
        <div style={S.gap(10)}>
          {filtered.map(c => {
            const compColor = { Extreme: "#EF4444", "Very High": "#F97316", High: "#F59E0B", Moderate: "#22C55E" }[c.competitiveness] || "#3B82F6";
            return (
              <button key={c.id} onClick={() => setSelected(c)} style={{ background:"var(--paper)",color:"var(--ink)",borderColor:"var(--line)", display: "flex", gap: 12, cursor: "pointer", textAlign: "left", padding: 12, alignItems: "center" }}>
                <CollegeLogo college={c} size={56} imgSize={44} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "var(--ink)" }}>{c.name}</div>
                  <div style={{ ...S.small,color:"var(--muted)",marginTop:2 }}>{c.country} · {c.acceptanceRate}</div>
                </div>
                <span style={{ ...S.pill(`${compColor}22`, compColor), flexShrink: 0 }}>{c.competitiveness}</span>
              </button>
            );
          })}
          {filtered.length === 0 && <div style={{ textAlign: "center", padding: "40px 20px" }}><p style={{color:"var(--muted)"}}>{destinations.length ? "No schools match your search in the destinations you selected." : <a href="/?page=college-guide" style={{color:"var(--accent)"}}>Choose a country in the College Guide →</a>}</p></div>}
        </div>
      </div>
    </div>
  );
}

async function readCardPdf(file) {
  const pdf = await pdfjsLib.getDocument({data: await file.arrayBuffer(),isEvalSupported:false}).promise;
  try {
    let notes = "";
    for (let i=1; i<=pdf.numPages && notes.length<4800; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      notes += content.items.map(item=>item.str).join(" ")+"\n";
    }
    if (!notes.trim()) throw Error("No text");
    return notes.slice(0,4800);
  } finally { await pdf.destroy(); }
}

function SavedPlans({exam}) {
  const [history, setHistory] = useState([]);
  useEffect(() => {
    let active = true;
    const uid = auth.currentUser?.uid;
    if (uid) getDoc(doc(db, "users", uid)).then(snapshot => {
      if (active && auth.currentUser?.uid === uid) setHistory(snapshot.data()?.studyPlans || []);
    }).catch(err => console.error("Could not load saved plans", err));
    return () => { active = false; };
  }, []);
  return history.filter(entry=>entry.exam===exam).map(entry=>
    <details key={entry.id}><summary>Saved {exam} plan · {new Date(entry.createdAt).toLocaleDateString()}</summary>
    <p style={{whiteSpace:"pre-wrap"}}>{entry.plan}</p></details>);
}

// ── ABOUT SCREEN ──────────────────────────────────────────────────────────────
function AboutScreen({ user, onSignOut, profile, onExams, onTour, initialScreen = "main" }) {
  const [screen, setScreen] = useState(initialScreen); // main | deleteConfirm
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [notificationStatus, setNotificationStatus] = useState(() => {
    try {return localStorage.getItem("aceboard:push:uid") === user.uid && window.Notification?.permission === "granted" ? "enabled" : "idle"}
    catch {return "idle"}
  });
  const [notificationMessage, setNotificationMessage] = useState("");

  const handleEnableNotifications = async () => {
    const disabling = notificationStatus === "enabled";
    setNotificationStatus("loading");
    setNotificationMessage("");

    try {
      if (disabling) {
        await detachPush(user);
        setNotificationStatus("idle");
        setNotificationMessage("Notifications are off on this device.");
        return;
      }
      const result = await enableAceBoardNotifications(firebaseApp);

      if (result.status !== "granted" || !result.token) {
        setNotificationStatus(result.status);
        setNotificationMessage(
          result.status === "denied"
            ? "Notifications are blocked in your browser settings."
            : "Notifications are not available on this device."
        );
        return;
      }

      await setDoc(
        doc(db, "users", user.uid),
        {
          notificationTokens: arrayUnion(result.token),
          challengeAlertTokens: arrayUnion(result.token),
          notificationSettings: {
            enabled: true,
            updatedAt: serverTimestamp(),
          },
        },
        { merge: true }
      );

      localStorage.setItem("aceboard:push:uid", user.uid);
      localStorage.setItem("aceboard:push:token", result.token);
      setNotificationStatus("enabled");
      setNotificationMessage("Notifications are enabled on this device.");
    } catch (error) {
      console.error("Notification setup error:", error);
      setNotificationStatus(disabling ? "enabled" : "error");
      setNotificationMessage("We couldn't change notifications. Please try again.");
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setDeleteError("");
    try {
      await leagueRequest({action:"removeAccount"});
      await detachPush(user).catch(()=>{});
      // Delete Firestore user document
      const ref = doc(db, "users", user.uid);
      await deleteDoc(ref);
      // Delete Firebase Auth account
      await user.delete();
      // onSignOut will fire automatically via onAuthStateChanged
    } catch (err) {
      console.error("Delete error:", err);
      if (err.code === "auth/requires-recent-login") {
        setDeleteError("For security, please sign out and sign back in, then try deleting again.");
      } else {
        setDeleteError("Something went wrong deleting your account. Try again.");
      }
      setDeleting(false);
    }
  };

  const confirmation = useRef(null);
  useEffect(() => {
    const dialog = confirmation.current;
    if (screen !== "deleteConfirm") return;
    dialog.showModal();
    return () => dialog.close();
  }, [screen]);

  function cancelDelete() {
    if (deleting) return;
    setScreen("main");
    setDeleteError("");
  }

  return (
    <>
        <h3>Your exams</h3>
        <button className="study-row" onClick={onExams}>
          {profile.exams.filter(available).join(" · ") || "Choose your exams"}<strong>Switch or add →</strong>
        </button>
        {currentExam(profile) && <button className="study-row" onClick={onTour}>Tour this workspace<strong>{currentExam(profile)} →</strong></button>}
        <h3>Account</h3>
        <p>Get an alert when a challenge result is ready. Signing out turns alerts off on this device.</p>
        <button className="study-row" onClick={handleEnableNotifications}
          disabled={notificationStatus === "loading"}>
          {notificationStatus === "enabled" ? "Turn off notifications on this device" : notificationStatus === "loading" ? "Updating notifications…" : "Enable notifications"}
        </button>
        {notificationMessage && <p role="status">{notificationMessage}</p>}
        <button className="study-row" onClick={onSignOut}>Sign out</button>
        <h3>Danger zone</h3>
        <p className="danger-note">Deleting your account is permanent. You’ll lose access to your progress and saved questions.</p>
        <button className="danger" onClick={() => setScreen("deleteConfirm")}>Delete account</button>
        <dialog className="study-dialog" ref={confirmation} aria-labelledby="delete-title"
          onCancel={event => { event.preventDefault(); cancelDelete(); }}>
          <h2 id="delete-title">Delete account?</h2>
          <p>This permanently deletes your account, progress, streaks and saved questions. You can’t undo this.</p>
          {deleteError && <p className="danger" role="alert">{deleteError}</p>}
          <div className="line">
            <button disabled={deleting} onClick={cancelDelete}>Cancel</button>
            <button className="danger" disabled={deleting} onClick={handleDeleteAccount}>{deleting ? "Deleting…" : "Yes, delete my account"}</button>
          </div>
        </dialog>
    </>
  );
}

function SignInScreen() {
  useLanguage();
  const [mode, setMode] = useState("signin"); // "signin" | "signup"
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error(err);
      setError("Sign-in didn't go through. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setShowPassword(false);
    // Password managers can fill the DOM without firing React change events.
    const fields = new FormData(e.currentTarget);
    const email = fields.get("username").trim();
    const password = fields.get("password");
    setLoading(true);
    setError(null);
    try {
      if (mode === "signup") await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      console.error(err);
      const msg =
        err.code === "auth/email-already-in-use" ? "That email's already registered. Try logging in instead." :
        err.code === "auth/invalid-credential" ? "Wrong email or password." :
        err.code === "auth/wrong-password" ? "Wrong email or password." :
        err.code === "auth/user-not-found" ? "No account found. Try signing up instead." :
        err.code === "auth/weak-password" ? "Password must be at least 6 characters." :
        err.code === "auth/invalid-email" ? "That doesn't look like a valid email address." :
        err.code === "auth/operation-not-allowed" ? "Email sign-in isn't enabled — contact support." :
        err.code === "auth/network-request-failed" ? "No internet — check your connection and try again." :
        err.code === "auth/too-many-requests" ? "Too many attempts — wait a moment and try again." :
        `Something went wrong (${err.code || "unknown"}). Try again.`;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const signup = mode === "signup";
  return <div className="public-site sign-page">
    <Navigation signingIn/>
    <main className="site-wrap sign-main">
      <div className="sign-ace"><SiteAce/></div>
      <div className="sign-inner">
        <h1>{signup ? <>{translate("Create your","Crée ton","Crea tu")} <em>{translate("account.","compte.","cuenta.")}</em></> : <>{translate("Welcome","Bon","Bienvenido")} <em>{translate("back.","retour.","de nuevo.")}</em></>}</h1>
        <button className="google-action" disabled={loading} onClick={handleGoogleSignIn}>
          <svg width="18" height="18" viewBox="0 0 18 18">
            <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.68-3.87 2.68-6.62z" />
            <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.84.86-3.06.86-2.35 0-4.34-1.59-5.05-3.71H.99v2.33A9 9 0 0 0 9 18z" />
            <path fill="#FBBC05" d="M3.95 10.7A5.4 5.4 0 0 1 3.67 9c0-.59.1-1.17.28-1.7V4.97H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.03l3-2.33z" />
            <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.97l3 2.33C4.66 5.17 6.65 3.58 9 3.58z" />
          </svg>
          {translate("Continue with Google","Continuer avec Google","Continuar con Google")}
        </button>
        <div className="sign-divider">{translate("or use email","ou par e-mail","o con correo")}</div>
        <form id={signup ? "create-account" : "sign-in"} method="post" autoComplete="on" onSubmit={handleEmailSubmit}>
          <label htmlFor="account-email">{translate("Email","E-mail","Correo")}
            <input id="account-email" name="username" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required/>
          </label>
          <div className="password-field">
            <label htmlFor="account-password">{translate("Password","Mot de passe","Contraseña")}</label>
            <div className="password-control">
              <input key={mode} id="account-password" name="password" type={showPassword ? "text" : "password"} autoComplete={signup ? "new-password":"current-password"} required minLength={6}
                autoCapitalize="none" spellCheck={false} placeholder={signup ? "At least 6 characters" : ""}/>
              <button type="button" aria-controls="account-password" disabled={loading}
                aria-label={showPassword ? translate("Hide password","Masquer le mot de passe","Ocultar contraseña") : translate("Show password","Afficher le mot de passe","Mostrar contraseña")}
                onClick={() => setShowPassword(visible => !visible)}>
                <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/>
                  <circle cx="12" cy="12" r="3"/>
                  {showPassword && <path d="M3 3l18 18"/>}
                </svg>
              </button>
            </div>
          </div>
          {error && <div role="alert">{error}</div>}
          <button className="site-pill" disabled={loading} type="submit">
            {loading ? translate("Please wait…","Patiente…","Espera…") : signup ? translate("Create account","Créer un compte","Crear cuenta") : translate("Sign in","Connexion","Entrar")} <SiteIcon name="right"/>
          </button>
        </form>
        <p>{signup ? translate("Already registered?","Déjà inscrit ?","¿Ya tienes cuenta?") : translate("New to AceBoard?","Nouveau sur AceBoard ?","¿Nuevo en AceBoard?")} <button disabled={loading} onClick={()=>{
          setMode(signup ? "signin" : "signup");
          setShowPassword(false);
          setError(null);
        }}>{signup ? translate("Sign in","Connexion","Entrar") : translate("Create account","Créer un compte","Crear cuenta")}</button></p>
      </div>
    </main>
  </div>;
}

async function detachPush(user) {
  if (!user || localStorage.getItem("aceboard:push:uid") !== user.uid) return;
  const token = localStorage.getItem("aceboard:push:token");
  await stopDeviceNotifications(firebaseApp);
  localStorage.removeItem("aceboard:push:uid");
  localStorage.removeItem("aceboard:push:token");
  if (token) await setDoc(doc(db,"users",user.uid), {notificationTokens:arrayRemove(token), challengeAlertTokens:arrayRemove(token)}, {merge:true});
}

const loadStandings = scope => callChallengeFunction("getChallengeLeaderboard", { scope });

export default function AceBoard() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("home");
  const [pushAlert, setAlert] = useState(null);
  useEffect(() => {
    setAlert(null);
    if (!user) return;
    let active = true, stop;
    listenForAceBoardMessages(firebaseApp, payload => {
      if (active && localStorage.getItem("aceboard:push:uid") === user.uid) {
        setAlert(payload.notification || payload.data);
      }
    }).then(unsubscribe => { if (active) stop=unsubscribe; else unsubscribe(); }).catch(()=>{});
    return () => { active=false; stop?.(); };
  }, [user]);
  const [authChecked, setAuthChecked] = useState(false);
  const [profileError, setProfileError] = useState(false);
  const [storedProfile, setProfile] = useState(null);
  const account = useMemo(() => workspaceProfile(storedProfile, EXAM_LIST), [storedProfile]);
  const profile = useMemo(() => {
    if (!account) return null;
    const activeExam = currentExam(account);
    return { ...account, activeExam, exams: activeExam ? [activeExam] : [] };
  }, [account]);
  const [satStudy, setSatStudy] = useState(null);
  const [isContentAdmin, setIsContentAdmin] = useState(false);
  const [accountInitialScreen, setAccountInitialScreen] = useState("main");
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [screen, setScreen] = useState("home"); useEffect(() => {
  }, [screen]);
  // home | config | quiz | results
  const [quizMode, setQuizMode] = useState(null);
  const [defaultExam, setDefaultExam] = useState(null);
  const [defaultSubject, setDefaultSubject] = useState(null);
  const [defaultTopic, setDefaultTopic] = useState(null);
  const [quizConfig, setQuizConfig] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState(null);
  const [quizTimeInfo, setQuizTimeInfo] = useState(null);
  const [quizPool, setQuizPool] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const [stats, setStats] = useState({ total: 0, correct: 0 });
  const [dailyActivity, setDailyActivity] = useState({}); // { "YYYY-MM-DD": { total, correct } }
  const [subjectStats, setSubjectStats] = useState({});
  const [missedQuestions, setMissedQuestions] = useState({});
  const [learningProgress, setLearningProgress] = useState({});
  const [publishedContent, setPublishedContent] = useState([]);
  const [satOfficialResults, setSatOfficialResults] = useState([]);
  const handleSatSessionChange = useCallback((snapshot) => setSatActiveTest(snapshot), []);
    const [satActiveTest, setSatActiveTest] = useState(null);
      const [satCompletedTests, setSatCompletedTests] = useState([]);
  const [viewportWidth, setViewportWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 430);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => { window.removeEventListener("resize", onResize); window.removeEventListener("orientationchange", onResize); };
  }, []);

  const shellMaxWidth = viewportWidth; // full edge-to-edge, no cap
  const shellStyle = { ...S.app, maxWidth: shellMaxWidth };

  useEffect(() => {
    let active = true;
    if (!user) { setIsContentAdmin(false); return undefined; }
    user.getIdTokenResult().then((token) => { if (active) setIsContentAdmin(hasContentAdminClaim(token.claims)); }).catch(() => { if (active) setIsContentAdmin(false); });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (tab === "content-review" && !isContentAdmin) setTab("home");
  }, [tab, isContentAdmin]);

  // Resolve the signed-in profile before offering a guest draft or enabling saves.
  useEffect(() => {
    let version = 0;
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      const request = ++version;
      setAuthChecked(false);
      setProfileError(false);
      setUser(null);
      setProfile(null);
      setTab("home");
      setScreen("home");
      setSelectedLessonId(null);
      if (firebaseUser) {
        try {
          const ref = doc(db, "users", firebaseUser.uid);
          let snap = await getDoc(ref);
          if (snap.metadata.fromCache && !snap.data()?.profile) {
            snap = await getDocFromServer(ref);
          }
          if (version !== request) return;
          const data = snap.data() || {};
          const fromSetup = new URLSearchParams(location.search).has("setup");
          const initialProfile = resolveInitialProfile(data.profile, fromSetup ? readGuestSetup() : null);
          if (initialProfile && !data.profile) {
            await setDoc(snap.ref, { profile: initialProfile }, { merge: true });
            if (version !== request) return;
            setTab("home");
          }
          if (initialProfile) clearGuestSetup();
          setProfile(initialProfile);
          if(initialProfile?.interfaceLanguage)changeLanguage(initialProfile.interfaceLanguage);
          setSatCompletedTests(data.satCompletedTests || []);
          setBookmarks(data.bookmarks || []);
          setStats(data.stats || { total: 0, correct: 0 });
          setDailyActivity(data.dailyActivity || {});
          setSubjectStats(data.subjectStats || {});
          setMissedQuestions(data.missedQuestions || {});
          setLearningProgress(data.learningProgress || {});
          setSatOfficialResults(data.satOfficialResults || []);
          setSatStudy(data.satStudy || null);
          setSatActiveTest(data.satActiveTest || null);
          setUser(firebaseUser);
        } catch (err) {
          if (version !== request) return;
          console.error("Failed to load profile:", err);
          setProfileError(true);
        }
      }
      setAuthChecked(true);
    });
    return () => { version++; unsub(); };
  }, []);

  // Persist to Firestore whenever profile/bookmarks/stats change (once signed in)
    useEffect(() => {
    if (!user || !storedProfile) return;
    const ref = doc(db, "users", user.uid);
        setDoc(ref, { profile: storedProfile, bookmarks, stats, dailyActivity, subjectStats, missedQuestions, satActiveTest, satCompletedTests, learningProgress, satOfficialResults, email: user.email, name: user.displayName }, { merge: true }).catch(err => console.error("Save failed:", err));
  }, [user, storedProfile, bookmarks, stats, dailyActivity, subjectStats, missedQuestions, satActiveTest, satCompletedTests, learningProgress, satOfficialResults]);

  const handleOnboardingComplete = async (data) => {
    const ref = doc(db, "users", user.uid);
    // Another tab may have finished setup while this form was open.
    const created = await runTransaction(db, async transaction => {
      const saved = await transaction.get(ref);
      if (saved.data()?.profile) return false;
      transaction.set(ref, {profile: data}, {merge:true});
      return true;
    });
    if (auth.currentUser?.uid !== user.uid) return;
    if (!created) {
      location.reload();
      return;
    }
    setProfile(data);
    setTab("home");
    clearGuestSetup();
  };

  const handleProfilePatch = (patch) => {
    setProfile((current) => ({ ...(current || {}), ...patch }));
  };

  const handleSignOut = async () => {
    await Promise.race([detachPush(user).catch(()=>{}), new Promise(resolve=>setTimeout(resolve,2000))]);
    await signOut(auth);
  };

  const handleStart = (exam = null, subject = null, topic = null) => {
    const chosenExam = exam || profile?.exams?.[0] || null;
    if (!chosenExam || !profile?.exams?.includes(chosenExam)) { setTab("home"); setScreen("home"); return; }
    if(["WAEC","NECO"].includes(chosenExam)){
      if(profile.activeExam!==chosenExam)handleProfilePatch({activeExam:chosenExam});
      setTab("full");setScreen("home");return;
    }
    setDefaultExam(chosenExam);
    setDefaultSubject(subject);
    setDefaultTopic(topic);
    setScreen("config");
  }
  const handleStartQuestionSet = (questionIds) => {
    const allowed = getPracticeEligibleQuestions(QUESTIONS, publishedContent).filter((question) => profile?.exams?.includes(question.exam) && questionIds.includes(question.id));
    if (!allowed.length) return;
    const first = allowed[0];
    setQuizConfig({ exam: first.exam, mode: "practice", questionIds: allowed.map((question) => question.id), count: allowed.length });
    setScreen("quiz");
  };
  const handleStartBookmarked = () => {
    const eligibleIds = getPracticeEligibleQuestions(QUESTIONS, publishedContent).filter((question) => profile?.exams?.includes(question.exam) && bookmarks.includes(question.id)).map((question) => question.id);
    handleStartQuestionSet(eligibleIds);
  };
  const handleBegin = (config) => {
    setQuizConfig(config);
    setScreen("quiz");
  };

  const handleFinish = (answers, pool, timeInfo) => {
    for(const exam of new Set(pool.map(q=>q.exam))){
      if(!["SAT","WAEC","NECO","JAMB"].includes(exam))continue;
      const ids=new Set(pool.filter(q=>q.exam===exam).map(q=>q.id));
      const responses=answers.filter(a=>ids.has(a.qid)&&String(a.selected??"").trim()).map(a=>[a.qid,a.selected]);
      if(responses.length)leagueRequest({exam,action:"activity",responses}).catch(()=>setAlert({body:"XP did not sync. Your result is still available."}));
    }
    setQuizAnswers(answers);
    setQuizPool(pool);
    setQuizTimeInfo(timeInfo || null);
    const correct = answers.filter(a => a.correct).length;
    setStats(prev => ({ total: prev.total + answers.length, correct: prev.correct + correct }));
    const today = dateKey(new Date());
    setDailyActivity(prev => {
      const existing = prev[today] || { total: 0, correct: 0 };
      return {
        ...prev,
        [today]: { total: existing.total + answers.length, correct: existing.correct + correct },
      };
    });
    // Log each answer's correctness against its question's exam+subject, for
    // recency-weighted per-subject accuracy on Home/Progress.
    setSubjectStats(prev => {
      const next = { ...prev };
      answers.forEach(a => {
        const q = (pool || []).find(p => p.id === a.qid);
        if (!q || !q.exam || !q.subject) return;
        const key = `${q.exam}::${q.subject}`;
        const existingLog = next[key]?.log || [];
        const updatedLog = [...existingLog, a.correct].slice(-50); // cap history at last 50 attempts
        next[key] = { log: updatedLog };
      });
      return next;
    });
    setMissedQuestions(prev => {
      const next = { ...prev };
      answers.forEach(a => {
        if (a.correct) delete next[a.qid];
        else next[a.qid] = true;
      });
      return next;
    });
    setScreen("results");
  };

  const handleToggleBookmark = (id) => {
    setBookmarks(prev => prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]);
  };

  const handleSaveLearningProgress = (lessonId, record) => {
    if(record.completedAt && !learningProgress[lessonId]?.completedAt) window.dispatchEvent(new CustomEvent("ace-study-credit",{detail:{lesson:lessonId}}));
    setLearningProgress(prev => ({ ...prev, [lessonId]: record }));
  };

  const handleSaveOfficialSatResult = (record) => {
    setSatOfficialResults(prev => [record, ...prev]);
  };

  const refreshPublishedContent = useCallback(async () => {
    if (!user) { setPublishedContent([]); return; }
    try {
      const result = await callChallengeFunction("getPublishedQuestionManifest", {});
      setPublishedContent(Array.isArray(result?.questions) ? result.questions : []);
    } catch {
      // Older deployments may not yet expose the manifest callable. Keep the
      // publication gate closed until it is available.
      setPublishedContent([]);
    }
  }, [user]);

  useEffect(() => { refreshPublishedContent(); }, [refreshPublishedContent]);

  const handleRetry = () => {
    setQuizAnswers(null);
    setScreen("quiz");
  };

  const handleHome = () => {
    setScreen("home");
    setTab("home");
    setQuizAnswers(null);
    setQuizConfig(null);
  };

  if (!authChecked) return <AceLoader/>;
  if (profileError) return <div role="alert" className="public-site sign-check">
    We couldn’t load your profile. <button onClick={() => location.reload()}>Retry</button>
    <button onClick={handleSignOut}>Sign out</button>
  </div>;
  if (!user) return <SignInScreen />;

  if (!storedProfile) return (
    <GuestSetup key={user.uid} accountEmail={user.email} onComplete={handleOnboardingComplete} onSignOut={handleSignOut} />
  );

  // If in quiz flow, render quiz screens ignoring tabs
  if (screen === "config") return (
    <div style={shellStyle}>
      <PracticeSetup profile={profile} publishedContent={publishedContent} defaultExam={defaultExam} defaultSubject={defaultSubject} defaultTopic={defaultTopic} onBegin={handleBegin} onBack={() => setScreen("home")} onOpenLearn={(exam, subject, topic) => {
        const lesson = LESSONS.find((item) => item.exam === exam && (!subject || item.subject === subject) && (!topic || topic === "All Topics" || item.topic === topic)) || LESSONS.find((item) => item.exam === exam && (!subject || item.subject === subject));
        setSelectedLessonId(lesson?.id || null);
        setScreen("home");
        setTab("learn");
      }} />
    </div>
  );

  if (screen === "quiz") return (
    <div style={shellStyle}>
      {quizConfig.exam === "SAT" && quizConfig.mode === "full-sat" ? (
        <SatTestRunner
                  onSaveExit={(snapshot) => setSatActiveTest(snapshot)}
          onSessionChange={handleSatSessionChange}
                  userName={user?.displayName || "Student"}
          allQuestions={getPracticeEligibleQuestions(QUESTIONS, publishedContent)}
          practiceTest={quizConfig.practiceTest}
                    resumeState={satActiveTest?.practiceTest === quizConfig.practiceTest ? satActiveTest : null}
          isPracticeTest={quizConfig.mode === "practice"}
                    onFinish={(payload) => {
            const satPool = getPracticeEligibleQuestions(QUESTIONS, publishedContent).filter(
              q => q.exam === "SAT" && q.practiceTest === quizConfig.practiceTest
            );
            const { ans, pool, timeInfo } = bridgeSatFinish(payload, satPool);

            const qById = {};
            pool.forEach(q => { qById[q.id] = q; });
            const rwAns = ans.filter(a => qById[a.qid]?.subject === "Reading and Writing");
            const mathAns = ans.filter(a => qById[a.qid]?.subject === "Math");
            const rwScore = pctToScaledScore(rwAns.length ? (rwAns.filter(a => a.correct).length / rwAns.length) * 100 : 0);
            const mathScore = pctToScaledScore(mathAns.length ? (mathAns.filter(a => a.correct).length / mathAns.length) * 100 : 0);

            setSatCompletedTests(prev => [
              ...prev,
              {
                practiceTest: quizConfig.practiceTest,
                completedAt: Date.now(),
                answers: ans,
                totalScore: rwScore + mathScore,
                rwScore,
                mathScore,
              },
            ]);
            setSatActiveTest(null);

            handleFinish(ans, pool, timeInfo);
          }}
          onExit={() => setScreen("home")}
        />
      ) : (
        <QuizScreen uid={user.uid}
          config={quizConfig}
          publishedContent={publishedContent}
          bookmarks={bookmarks}
          onToggleBookmark={handleToggleBookmark}
          onFinish={handleFinish}
          onBack={() => setScreen("home")}
        />
      )}
    </div>
  );



    if (screen === "results") return (
    <div style={shellStyle}>
      {quizConfig?.exam === "SAT" && quizConfig?.mode === "full-sat" ? (
        <SatResultsScreen
          answers={quizAnswers}
          questions={quizPool}
          timeInfo={quizTimeInfo}
          userName={user?.displayName || "Student"}
          onHome={handleHome}
          onReview={() => setScreen("review")}
        />
      ) : (
        <ResultsScreen answers={quizAnswers} questions={quizPool} mode={quizConfig?.mode} timeInfo={quizTimeInfo} profile={profile} onRetry={handleRetry} onHome={handleHome} onReview={() => setScreen("review")} onPracticeTopic={(question) => question && handleStart(question.exam, question.subject, question.topic)} />
      )}
    </div>
  )

    if (screen === "review") return (
    <div style={shellStyle}>
      {quizConfig?.exam === "SAT" && quizConfig?.mode === "full-sat" ? (
        <SatReviewScreen answers={quizAnswers} questions={quizPool} onBack={() => setScreen("results")} />
      ) : (
        <ReviewScreen answers={quizAnswers} questions={quizPool} onBack={() => setScreen("results")} />
      )}
    </div>
  );

    if (screen === "selectSatTest") return (
    <div style={shellStyle}>
      <PracticeTestSelect
        allQuestions={getPracticeEligibleQuestions(QUESTIONS, publishedContent)}
        activeTest={satActiveTest}
        completedTests={satCompletedTests}
        onSelect={(practiceTestNumber) => {
          handleBegin({
            exam: "SAT",
            practiceTest: practiceTestNumber,
            mode: "full-sat",
          });
        }}
        onResume={(activeTest) => {
          setQuizConfig({ exam: "SAT", practiceTest: activeTest.practiceTest, mode: "practice" });
          setScreen("quiz");
        }}
                onViewResults={(t) => {
          const pool = getPracticeEligibleQuestions(QUESTIONS, publishedContent).filter(
            q => q.exam === "SAT" && q.practiceTest === t.practiceTest
          );
          setQuizPool(pool);
          setQuizAnswers(t.answers);
          setQuizConfig({ exam: "SAT", practiceTest: t.practiceTest, mode: "practice" });
          setScreen("results");
        }}
        onBack={() => setScreen("home")}
      />
    </div>
  );

  const primaryAreas = ["home", "practice", "learn", "saved", "missed", "analytics", "search", "question-search", "exam-selection", "challenges", "leaderboard", "sat-resources", ...(isContentAdmin ? ["content-review"] : [])];
  const isPrimaryArea = primaryAreas.includes(tab)||tab==="challenge-ranks";
  return (
    <>
    {pushAlert && <aside role="status" className="push-notice"><b>{pushAlert.title || "AceBoard"}</b> {pushAlert.body}
      <button aria-label="Dismiss notification" onClick={()=>setAlert(null)}>×</button></aside>}
    <Workspace key={user.uid} user={user} account={account} exam={profile.activeExam}
      leagueRequest={leagueRequest} pushAlert={pushAlert} securityOpen={accountInitialScreen!=="main"}
      readPdf={readCardPdf} savedPlans={<SavedPlans exam={profile.activeExam}/>}
      prep={{stats:subjectStats,dailyActivity,progress:learningProgress,eligible:getPracticeEligibleQuestions(QUESTIONS,publishedContent),start:handleStart,
        openLesson:lesson=>{
          const old=learningProgress[lesson.id] || {};
          handleSaveLearningProgress(lesson.id,{...old,startedAt:old.startedAt||Date.now()});
          setSelectedLessonId(lesson.id); setTab("learn"); window.scrollTo(0,0);
        }}}
      saveProfile={async changes => {
        await setDoc(doc(db,"users",user.uid),{profile:changes},{merge:true});
        handleProfilePatch(changes);
      }}
      renderProfile={(onTour,onExams) => <AboutScreen key={accountInitialScreen} initialScreen={accountInitialScreen}
        user={user} onSignOut={handleSignOut} profile={account}
        onExams={onExams} onTour={onTour} />}
      area={tab} go={destination => {setSelectedLessonId(null);setAccountInitialScreen("main");setTab(destination)}}
      patch={updates => handleProfilePatch(updates.exams ? {...updates,exams:[...new Set([...(storedProfile.exams || []), ...updates.exams])]} : updates)}
      bookmarks={bookmarks} toggle={handleToggleBookmark} logout={handleSignOut} admin={isContentAdmin}
      initial={satStudy} loadBank={() => import("./sat/beta.js").then(m=>m.beta)}
      sync={satStudy => setDoc(doc(db, "users", user.uid), {satStudy}, {merge:true})}>
    <div>
      {isPrimaryArea && tab !== "analytics" && <StudentWorkspace
        area={tab==="challenge-ranks"?"leaderboard":tab}
        profile={profile}
        stats={stats}
        subjectStats={subjectStats}
        bookmarks={bookmarks}
        missedQuestions={missedQuestions}
        questions={QUESTIONS}
        publishedContent={publishedContent}
        learningProgress={learningProgress}
        officialSatResults={satOfficialResults}
        onSaveOfficialSatResult={handleSaveOfficialSatResult}
        getActiveChallenges={() => callChallengeFunction("getActiveChallenges", {})}
        startChallenge={(challengeId) => callChallengeFunction("startChallenge", { challengeId })}
        submitChallenge={(challengeId, responses) => callChallengeFunction("submitChallengeAttempt", { challengeId, responses })}
        getLeaderboard={loadStandings}
        getReviewState={() => callChallengeFunction("getQuestionReviewState", {})}
        recordReview={(data) => callChallengeFunction("recordQuestionReview", data)}
        createDailyChallenge={(data) => callChallengeFunction("createDailyChallenge", data)}
        onRefreshPublishedContent={refreshPublishedContent}
        isContentAdmin={isContentAdmin}
        onStartPractice={(exam, subject, topic) => handleStart(exam, subject, topic)}
        onStartQuestionSet={handleStartQuestionSet}
        onToggleBookmark={handleToggleBookmark}
        onOpenLegacy={(destination) => {
          if (destination === "delete-account") { setAccountInitialScreen("deleteConfirm"); setTab("about"); return; }
          const destinations = { progress: "analytics", account: "about", profile: "about", settings: "about" };
          setAccountInitialScreen("main");
          setTab(destinations[destination] || destination);
        }}
        selectedLessonId={selectedLessonId}
        onSelectLesson={setSelectedLessonId}
        onSaveLearningProgress={handleSaveLearningProgress}
        onSignOut={handleSignOut}
        user={user}
      />}
      {tab === "analytics" && <AnalyticsScreen profile={profile} subjectStats={subjectStats} onOpenLegacy={(destination) => setTab(destination)} />}

      {tab === "colleges" && <div className="study-inner"><CollegesScreen profile={profile} /></div>}

    </div>
    </Workspace>
    </>
  );
}
// bridge — already confirmed shape
// Map granular topics to official SAT domains
const RW_DOMAIN_MAP = {
  "Vocabulary in Context": "Information and Ideas",
  "Central Ideas and Details": "Information and Ideas",
  "Command of Evidence": "Information and Ideas",
  "Quantitative Evidence": "Information and Ideas",
  "Inferences": "Information and Ideas",
  "Text Structure and Purpose": "Craft and Structure",
  "Cross-Text Connections": "Craft and Structure",
  "Words in Context": "Craft and Structure",
  "Rhetorical Synthesis": "Expression of Ideas",
  "Transitions": "Expression of Ideas",
};
function getRWDomain(topic) {
  if (topic.startsWith("Standard English Conventions")) return "Standard English Conventions";
  return RW_DOMAIN_MAP[topic] || "Information and Ideas";
}
const MATH_DOMAIN_MAP = {
  "Algebra": "Algebra",
  "Advanced Math": "Advanced Math",
  "Problem-Solving and Data Analysis": "Problem-Solving and Data Analysis",
  "Statistics": "Problem-Solving and Data Analysis",
  "Geometry": "Geometry and Trigonometry",
  "Trigonometry": "Geometry and Trigonometry",
};
function getMathDomain(topic) {
  for (const key in MATH_DOMAIN_MAP) {
    if (topic.includes(key)) return MATH_DOMAIN_MAP[key];
  }
  return "Algebra";
}
function bridgeSatFinish({ results, answers }, satPool) {
  const selectedById = {};
  Object.values(answers).forEach(moduleAnswers => {
    Object.entries(moduleAnswers).forEach(([qid, selected]) => {
      selectedById[String(qid)] = selected;
    });
  });
  const ans = satPool.map(q => {
    const hasResponse = Object.prototype.hasOwnProperty.call(selectedById, String(q.id));
    const selected = hasResponse ? selectedById[String(q.id)] : undefined;
    const type = getQuestionType(q);
    const correct = hasResponse && (["numeric", "gridIn"].includes(type)
      ? String(selected).trim() === String(q.answer).trim()
      : selected === q.answer);
    return { qid: q.id, selected, correct };
  });
  const totalSeconds = results.reduce((sum, r) => sum + (r.timeSpentSeconds || 0), 0);
  return { ans, pool: satPool, timeInfo: { timeLog: null, timeLeft: null, totalSeconds } };
}
