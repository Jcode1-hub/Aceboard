// Temporary rollout. Keep registry definitions and existing profile data intact.
export const enabledExams = ["SAT","JAMB","WAEC","NECO"];
export const available = id => enabledExams.includes(id);
export const currentExam = account => available(account?.activeExam) && account.exams?.includes(account.activeExam)
  ? account.activeExam : account?.exams?.find(available);
