export function studyPath(exam, subjects, lessons, progress, stats) {
  const rows = subjects.map(subject => {
    const log = stats[exam + "::" + subject]?.log || [];
    const accuracy = log.length ? Math.round(100 * log.filter(Boolean).length / log.length) : null;
    const notes = lessons.filter(l => l.exam === exam && l.subject === subject);
    const next = notes.find(l => !progress[l.id]?.completedAt);
    return { subject, accuracy, total: log.length, next, notes };
  });
  return rows.sort((a,b) => (a.accuracy ?? 101) - (b.accuracy ?? 101));
}

export function parseCards(text) {
  const pairs = JSON.parse(text.trim().replace(/^```(?:json)?/i,"").replace(/```$/,""));
  const seen = new Set();
  if (!Array.isArray(pairs) || !pairs.length || pairs.length > 30) throw Error("Invalid deck");
  return pairs.map(({q,a}) => {
    if (typeof q !== "string" || typeof a !== "string" || !q.trim() || !a.trim() ||
        seen.has(q.trim().toLowerCase())) throw Error("Invalid card");
    seen.add(q.trim().toLowerCase());
    return {q:q.trim(), a:a.trim()};
  });
}

// Standalone revision copy. No account identifiers, scripts or network access.
export function offlineCards(exam, cards) {
  const escape = s => s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>AceBoard · ${escape(exam)}</title>
<style>body{color-scheme:light dark;background:Canvas;color:CanvasText;font:17px/1.6 system-ui;max-width:42rem;padding:24px;margin:auto;overflow-wrap:anywhere}details{padding:18px 0;border-bottom:1px solid #8886}summary{font-weight:600;cursor:pointer}p{white-space:pre-line}</style>
<h1>AceBoard · ${escape(exam)}</h1>Recall the answer, then tap the question to check.
${cards.map(({q,a})=>`<details><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`).join("")}</html>`;
}

