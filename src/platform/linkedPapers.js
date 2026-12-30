import { getExamConfig } from "../exams/registry.js";

export function letters(exam) {
  return exam === "NECO" ? "ABCDE" : "ABCD";
}

// Keep third-party stems, choices and solutions out of both the app and Firestore.
export function validateLinks(bank) {
  function fields(value, keys) {
    if (!value || Object.keys(value).sort().join() !== keys) throw Error("Unexpected linked paper fields");
  }
  fields(bank, "exam,papers,provider,version");
  const { exam, papers } = bank;
  if (!["JAMB","WAEC","NECO"].includes(exam) || bank.provider !== "Stepwise" ||
      bank.version !== 1 || !Array.isArray(papers) || !papers.length) throw Error("Invalid paper bank");
  const slugs = new Set();
  for (const paper of papers) {
    fields(paper, "items,slug,subject,year");
    const { slug, subject, items, year } = paper;
    if (!/^[a-z0-9-]+$/.test(slug) || !slug.startsWith(exam.toLowerCase() + "-") ||
        !Number.isInteger(year) || !slug.includes("-" + year + "-") || slugs.has(slug) ||
        !getExamConfig(exam).subjects.some(s => s.name === subject) ||
        !Array.isArray(items) || !items.length) throw Error("Invalid paper " + slug);
    slugs.add(slug);
    let last = 0;
    for (const item of items) {
      fields(item, "key,number,why");
      if (!Number.isInteger(item.number) || item.number <= last ||
          ![...letters(exam)].includes(item.key) ||
          typeof item.why !== "string" || item.why.trim().length < 25) throw Error("Invalid check " + slug);
      last = item.number;
    }
  }
  return bank;
}

export function paperLink(paper, number) {
  return "https://stepwise.ng/papers/" + paper.slug + "/#" + paper.slug + "-q" + number;
}

export function scoreSheet(items, answers) {
  const rows = items.map(item => ({
    ...item, choice: answers[item.number] || null, correct: answers[item.number] === item.key
  }));
  const correct = rows.filter(r => r.correct).length;
  const skipped = rows.filter(r => !r.choice).length;
  return { rows, correct, skipped, incorrect: rows.length - skipped - correct, total: rows.length };
}
