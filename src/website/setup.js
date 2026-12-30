import { EXAM_LIST, getExamConfig } from "../exams/registry.js";
import { localDay } from "./examDates.js";

export const scoreScales = {
  SAT: [400, 1600, 10], ACT: [1, 36, 1], IELTS: [1, 9, .5], JAMB: [1, 400, 1],
  WAEC: ["A1","B2","B3","C4","C5","C6","D7","E8","F9"],
  NECO: ["A1","B2","B3","C4","C5","C6","D7","E8","F9"],
  IGCSE: ["A*","A","B","C","D","E","F","G"],
};

// A student can record any past result, but aims for a credit or better.
export const goalScales = {
  ...scoreScales,
  WAEC: scoreScales.WAEC.slice(0, 6),
  NECO: scoreScales.NECO.slice(0, 6),
};

export function setupSteps({ exams, stage, active }) {
  return ["name", "exams", ...(exams.length > 1 ? ["active"] : []), "stage",
    ...(stage === "returning" ? ["previous"] : []),
    ...(["JAMB", "WAEC", "NECO", "IGCSE"].includes(active) ? ["subjects"] : []),
    "date", "target", "start"];
}

export function selectExam(state, id) {
  const exams = state.exams.includes(id) ? state.exams.filter(e => e !== id) : [...state.exams, id];
  const active = exams.includes(state.active) ? state.active : exams[0];
  return { ...state, exams, active };
}

export function validScore(exam, value, scales = scoreScales) {
  const scale = scales[exam];
  if (!scale) return false;
  const [min, max, step] = scale;
  if (typeof min === "string") return scale.includes(value);
  return typeof value === "number" && value >= min && value <= max && Number.isInteger((value - min) / step);
}

export function completeStep(step, state) {
  const { name, exams, active, stage, subjects, date, previous, target } = state;
  const config = getExamConfig(active);
  switch (step) {
    case "name": return typeof name === "string" && !!name.trim() && name.length <= 40;
    case "exams": return exams.length > 0 && new Set(exams).size === exams.length &&
      exams.every(id => EXAM_LIST.some(e => e.id === id));
    case "active": return exams.includes(active);
    case "stage": return ["new", "first", "returning"].includes(stage);
    case "previous": return previous === null || validScore(active, previous);
    case "subjects": return Array.isArray(subjects) && new Set(subjects).size === subjects.length &&
      (active === "JAMB" ? subjects.length === 3 && !subjects.includes("Use of English") : subjects.length > 0) &&
      subjects.every(s => config?.subjects.some(item => item.name === s));
    case "date": return date === null || (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      Date.parse(date) >= localDay() && new Date(date).toISOString().startsWith(date));
    case "target": return validScore(active, target, goalScales);
    case "start": return true;
    default: return false;
  }
}

// Hand off a guest's choices only in this tab. Never infer a result or overwrite an account.
export function guestProfile(state) {
  if (!Array.isArray(state?.exams) || !state.exams.includes(state.active) ||
      !setupSteps(state).every(step => completeStep(step, state))) return null;
  const { active, exams, date, stage, previous, target, subjects } = state;
  const config = { stage, date, target };
  if(active==="SAT" && typeof state.collegeId==="string" && /^[a-z_]{1,40}$/.test(state.collegeId)) config.collegeId=state.collegeId;
  if (stage === "returning") config.previous = previous;
  const preference = {};
  if (setupSteps(state).includes("subjects")) preference.subjects = subjects;
  if (typeof target === "string") preference.grades = Object.fromEntries(subjects.map(s => [s, target]));
  if (active === "ACT") preference.composite = target;
  return {
    name: state.name.trim(), exams: [active, ...exams.filter(id => id !== active)],
    activeExam: active, targets: { [active]: preference },
    preparation: { [active]: config },
  };
}

// A returning account always wins, even when another student used this tab.
export function resolveInitialProfile(profile, state) {
  return profile ?? guestProfile(state);
}

const key = "aceboard.setup.v1";
export function readGuestSetup() {
  try {
    const entry = JSON.parse(sessionStorage.getItem(key));
    return entry?.expires > Date.now() && guestProfile(entry.state) ? entry.state : null;
  } catch { return null; }
}
export function clearGuestSetup() {
  try { sessionStorage.removeItem(key); } catch { /* Storage may be unavailable. */ }
}
export function saveGuestSetup(state) {
  if (!guestProfile(state)) return false;
  try {
    sessionStorage.setItem(key, JSON.stringify({ state, expires: Date.now() + 30 * 60 * 1000 }));
    return true;
  } catch { return false; }
}
