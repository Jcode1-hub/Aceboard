// Offline files contain only the selected study material, never a profile or token.
export function buildPack(exam, subjects, lessons, eligible) {
  const selected = item => item.exam === exam && subjects.includes(item.subject);
  const checks = lessons.filter(l=>selected(l) && l.quickCheck).map(l=>({
    id:l.id, subject:l.subject, topic:l.topic, prompt:l.quickCheck.prompt,
    answer:l.quickCheck.answer, explanation:l.contentBlocks[0].body, example:l.examples[0].prompt
  }));
  // Distribution outside the app requires a separate, explicit offline grant.
  const questions = eligible.filter(q=>selected(q) && q.publicationStatus==="published" &&
    q.rightsStatus==="verified" && q.provenance?.offlineAllowed === true &&
    q.questionType==="mcq" && !q.image && !q.assets?.length && q.options?.[q.answer] && Number.isInteger(q.answer))
    .map(q=>({id:q.id, subject:q.subject, topic:q.topic, prompt:q.question || q.stem,
      passage:q.passage, options:q.options, answer:q.answer, explanation:q.explanation, source:q.provenance.attribution}));
  return [...checks, ...questions];
}

// Serialized into the downloaded file. No requests, external libraries or HTML injection.
function runPack(items) {
  const get = id => document.getElementById(id);
  const store = "aceboard:offline:" + items.map(i=>i.id).join("|");
  let responses = {};
  try {responses = JSON.parse(localStorage.getItem(store)) || {}} catch {}
  let queue = Object.keys(items);
  let index = Math.max(0,queue.findIndex(i=>!responses[i]));
  function show() {
    const i = queue[index], item = items[i], answer = responses[i];
    const checked = !!answer;
    get("position").textContent = (index+1)+" / "+queue.length;
    get("subject").textContent = item.subject+" · "+item.topic;
    get("passage").textContent = item.passage || "";
    get("prompt").textContent = item.prompt;
    get("choices").replaceChildren();
    get("typed").hidden = !!item.options;
    get("typed").value = answer?.value || "";
    get("typed").readOnly = checked;
    get("result").hidden = !checked;
    get("reveal").hidden = checked || !!item.options;
    get("rate").hidden = !!item.options || typeof answer?.correct==="boolean";
    if (item.options) item.options.forEach((text,n)=>{
      const btn=document.createElement("button");
      btn.textContent=String.fromCharCode(65+n)+". "+text;
      btn.disabled=checked;
      if(answer?.value===n)btn.className="picked";
      btn.onclick=()=>record(n,n===item.answer);
      get("choices").append(btn);
    });
    get("solution").textContent = checked ? (item.options ? item.options[item.answer] : item.answer) : "";
    get("reason").textContent = checked ? [item.explanation,item.example,item.source].filter(Boolean).join("\n\n") : "";
    get("verdict").textContent = answer?.correct===true ? (item.options ? "Correct" : "I knew this") :
      answer?.correct===false ? "Review again" : "Check your answer";
    get("prev").disabled=index===0;
    get("next").disabled=index===queue.length-1;
    const done=Object.values(responses).filter(r=>typeof r.correct==="boolean");
    get("progress").textContent=done.length+" of "+items.length+" checked · "+done.filter(r=>!r.correct).length+" to revisit";
    get("again").hidden=!done.some(r=>!r.correct);
  }
  function persist(){
    try {localStorage.setItem(store,JSON.stringify(responses))}
    catch {get("note").textContent="Storage unavailable. Keep this file open to retain your answers."}
    show();
  }
  function record(value,correct){responses[queue[index]]={value,correct};persist()}
  get("reveal").onclick=()=>record(get("typed").value);
  get("yes").onclick=()=>record(get("typed").value,true);
  get("no").onclick=()=>record(get("typed").value,false);
  get("prev").onclick=()=>{index--;show()};
  get("next").onclick=()=>{index++;show()};
  get("again").onclick=()=>{
    queue=Object.keys(items).filter(i=>responses[i]?.correct===false);
    queue.forEach(i=>delete responses[i]);index=0;persist();
  };
  get("all").onclick=()=>{queue=Object.keys(items);index=0;show()};
  get("reset").onclick=()=>{
    if(!confirm("Clear the answers in this offline file?"))return;
    responses={};queue=Object.keys(items);index=0;persist();
  };
  show();
}

export function packHtml(exam,items) {
  if (!items.length || !["WAEC","NECO","JAMB"].includes(exam)) throw Error("Empty or invalid pack");
  const data = JSON.stringify(items).replaceAll("<","\\u003c");
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'">
<title>AceBoard · ${exam} offline practice</title>
<style>
:root{color-scheme:light dark;--accent:light-dark(#1743bd,#a4bbff)}
body{max-width:660px;margin:auto;padding:24px;font:17px/1.55 system-ui;overflow-wrap:anywhere}
header,nav{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}
header{border-bottom:1px solid #8886;padding-bottom:18px}strong,small{color:var(--accent)}
h1{font-size:clamp(21px,4vw,30px);line-height:1.25}
button,textarea{font:inherit;border:1px solid #8887;background:Canvas;color:CanvasText;border-radius:12px;padding:10px 15px;margin:4px 0}
textarea,#choices button{box-sizing:border-box;width:100%;text-align:left}button:disabled{opacity:.65}
button:enabled{cursor:pointer}button:enabled:hover{border-color:var(--accent)}
button.picked,#reveal{background:var(--accent);color:Canvas;opacity:1}
section{border-left:3px solid var(--accent);padding-left:18px;margin:22px 0}p,h1{white-space:pre-wrap}
footer{margin-top:28px;font-size:14px}nav{margin-top:20px}
</style>
<header><b>AceBoard · ${exam}</b><span>Offline practice</span></header>
<p id="progress" role="status"></p><small id="subject"></small>
<p id="passage"></p><h1 id="prompt"></h1><div id="choices"></div>
<textarea id="typed" placeholder="Write your answer, then check it yourself." aria-label="Your answer"></textarea>
<button id="reveal">Check my answer</button>
<section hidden id="result" aria-live="polite"><strong id="verdict"></strong><h2 id="solution"></h2>
<p id="reason"></p><div id="rate"><button id="no">Study again</button> <button id="yes">I knew this</button></div></section>
<nav><button id="prev">Back</button><b id="position"></b><button id="next">Next →</button></nav>
<footer><button id="again">Retry weak topics</button> <button id="all">All questions</button> <button id="reset">Reset</button>
<p id="note">Lesson checks are self-rated. Answers stay in this browser when storage is available. Offline results don’t affect your account or rankings.</p></footer>
<script>(${runPack.toString()})(${data})</script></html>`;
}
