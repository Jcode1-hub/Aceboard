export const PERSONALIZATION_GOALS = [
  { id: "exam-prep", label: "Prepare for exams", icon: "✦" },
  { id: "weak-subjects", label: "Improve weak subjects", icon: "↗" },
  { id: "school-discovery", label: "Find schools and universities", icon: "⌂" },
  { id: "applications", label: "Plan applications", icon: "▤" },
  { id: "academic-profile", label: "Build my academic profile", icon: "◎" },
  { id: "progress-tracking", label: "Track my progress", icon: "◷" },
  { id: "opportunities", label: "Explore scholarships and opportunities", icon: "◇" },
];

export const SCHOOL_DESTINATIONS = ["Nigeria", "United States", "United Kingdom", "Canada", "Other international"];

// Project legacy profiles for display only. Never persist this filtered copy.
export function workspaceProfile(profile, examList) {
  if (!profile) return profile;
  const supported = new Set(examList.map(({ id }) => id));
  const exams = Array.isArray(profile.exams) ? profile.exams.filter(id => supported.has(id)) : [];
  return { ...profile, exams };
}

export function selectedExamIds(profile, examList) {
  const selected = new Set(Array.isArray(profile?.exams) ? profile.exams : []);
  return examList.filter((exam) => selected.has(exam.id)).map((exam) => exam.id);
}

export function filterLessonsForStudent(lessons, profile) {
  const selected = new Set(Array.isArray(profile?.exams) ? profile.exams : []);
  return lessons.filter((lesson) => selected.has(lesson.exam));
}

export function filterQuestionsForStudent(questions, profile) {
  const selected = new Set(Array.isArray(profile?.exams) ? profile.exams : []);
  return questions.filter((question) => selected.has(question.exam));
}

export function selectedExamSubjects(profile, examId, examList) {
  const exam = examList.find((item) => item.id === examId);
  if (!exam) return [];

  const available = exam.subjects.map((item) => item.name);
  const savedSubjects = profile?.targets?.[examId]?.subjects;
  let requested = Array.isArray(savedSubjects) ? savedSubjects : [];

  if (examId === "JAMB" && requested.length) requested = ["Use of English", ...requested.map(subject => subject === "Accounting" ? "Principles of Accounts" : subject === "CRS" ? "Christian Religious Studies" : subject)];
  if (examId === "IGCSE") requested = requested.map((subject) => subject === "English Language" ? "English" : subject);
  if (!requested.length) return available;

  const availableSet = new Set(available);
  return [...new Set(requested.filter((subject) => availableSet.has(subject)))];
}

export function lessonNavigationTarget(lesson) {
  return lesson?.id && lesson?.exam ? { area: "learn", examId: lesson.exam, lessonId: lesson.id } : null;
}

export function hasContentAdminClaim(claims) {
  return claims?.admin === true;
}

export function canRenderContentReview(isAdmin) {
  return isAdmin === true;
}

export function collegesForDestinations(colleges, destinations) {
  const chosen = new Set(Array.isArray(destinations) ? destinations : []);
  if (!chosen.size) return [];
  return colleges.filter((college) => {
    if (chosen.has("Nigeria") && college.country === "Nigeria") return true;
    if (chosen.has("United States") && ["USA", "United States"].includes(college.country)) return true;
    if (chosen.has("United Kingdom") && ["UK", "United Kingdom"].includes(college.country)) return true;
    if (chosen.has("Canada") && college.country === "Canada") return true;
    return chosen.has("Other international") && college.country !== "Nigeria";
  });
}

export function accountMenuDestination(action) {
  return ({ profile: "about", settings: "about", account: "about", deleteAccount: "about" })[action] || null;
}

export function summarizeSelectedExamActivity(subjectStats, examIds) {
  const selected = new Set(examIds || []);
  const logs = Object.entries(subjectStats || {})
    .filter(([key]) => selected.has(key.split("::", 1)[0]))
    .flatMap(([, value]) => Array.isArray(value?.log) ? value.log : []);
  return { total: logs.length, correct: logs.filter(Boolean).length };
}

export function shouldDismissAccountMenu(eventType, targetInsideMenu = false) {
  return eventType === "escape" || (eventType === "pointerdown" && !targetInsideMenu);
}
