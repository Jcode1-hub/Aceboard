import { createSatSession, SAT_MODULES } from "./session.js";
import { validateQuestionRecords } from "../content/validation.js";
import lessons from "./lessons.json" with {type:"json"};

export const library = new Map(lessons.map(item=>[item.id,item]));
export const byId = rows=>new Map(rows.map(item=>[item.id,item]));
export const modulesOf = form=>form.sections.flatMap(s=>s.modules.map(m=>({...m,subject:s.subject,instructions:s.instructions})));

export function numeric(value) {
  const s=String(value).trim().replace("−","-");
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+|\d+\/\d+)$/.test(s)) return NaN;
  const [n,d=1]=s.split("/").map(Number);
  return d && Number.isFinite(n/d) ? n/d : NaN;
}

export function checkBank(form, questions, {draft=false,sourcesById}={}) {
  const report=validateQuestionRecords(questions,{sourcesById});
  if (!report.valid) throw Error("Invalid bank: "+report.errors[0].message);
  if (!draft && (report.publicationChecks.some(q=>!q.allowed) || questions.some(q=>q.publicationStatus!=="published")))
    throw Error("Publication requires individual review and verified rights.");
  const ids=byId(questions);
  if (form.exam!=="SAT" || !/^[a-z0-9-]+$/.test(form.id) || !Number.isInteger(form.version) ||
      form.sections.length!==2 || form.sections.some(s=>s.modules.length!==2) ||
      form.routing!=="fixed" || form.breakSeconds!==600 || form.scoring!=="raw-accuracy") throw Error("Invalid SAT form");
  const modules=modulesOf(form);
  const ordered=modules.flatMap((m,i)=>{
    if (m.questionIds.length!==(i<2?27:22) || m.durationSeconds!==SAT_MODULES[i].durationSeconds ||
      m.subject!==(i<2?"Reading and Writing":"Math") || !m.instructions ||
      m.questionIds.some(id=>ids.get(id)?.subject!==m.subject)) throw Error("Invalid module "+(i+1));
    return m.questionIds;
  });
  const all=[...ordered,...form.practiceIds];
  if (new Set(all).size!==all.length || all.length!==questions.length || all.some(id=>!ids.has(id))) throw Error("Missing or duplicate form reference");
  const prompts=new Set();
  for (const q of questions) {
    const lesson=library.get(q.lessonId);
    const stem=((q.passage||"")+" "+q.question).toLowerCase().replace(/\s+/g," ").trim();
    if (!q.explanation?.trim() || !lesson || lesson.domain!==q.topic || lesson.skill!==q.skill || lesson.subject!==q.subject ||
      !q.difficulty || !q.question || q.exam!==form.exam || !/^[a-zA-Z0-9_-]+$/.test(q.id) || prompts.has(stem))
      throw Error("Duplicate prompt or invalid lesson metadata for "+q.id);
    prompts.add(stem);
    if (q.questionType==="mcq") {
      if (!Number.isInteger(q.answer) || q.options.length!==4 || new Set(q.options.map(s=>s.trim().toLowerCase())).size!==4)
        throw Error("Invalid choices for "+q.id);
    } else if (q.subject!=="Math" || !["numeric","gridIn"].includes(q.questionType) || !Number.isFinite(numeric(q.answer))) throw Error("Invalid response type");
    if (!form.practiceIds.some(id=>ids.get(id).lessonId===q.lessonId)) throw Error("Missing follow-up for "+q.id);
  }
  return {form,questions};
}

export function startSession(form,practiceIds=null,now=Date.now()) {
  const ids=practiceIds || modulesOf(form).flatMap(m=>m.questionIds);
  if (!ids.length) throw Error("Empty session");
  return {...createSatSession({testFormId:form.id,questionIds:ids,now}),version:form.version,
    attemptId:crypto.randomUUID(),practice:!!practiceIds,spent:{},ink:{},working:true,deadline:null};
}

export function currentModule(s,form) {
  return s.practice ? {subject:"Targeted practice",questionIds:s.questionIds,instructions:"Work at your own pace. Review your choices before submitting."} : modulesOf(form)[s.currentModuleIndex];
}

export function transition(s,form,event,now=Date.now()) {
  const module=currentModule(s,form);
  if (s.phase==="complete") return s;
  if (event==="begin" && s.phase==="directions")
    return {...s,phase:"quiz",moduleStartedAt:now,deadline:s.practice?null:now+module.durationSeconds*1000};
  if (event==="resume" && s.phase==="break") return {...s,phase:"directions",deadline:null};
  if (event==="review" && s.phase==="quiz") return {...s,phase:"review"};
  if (event==="submit" && ["quiz","review"].includes(s.phase)) {
    if (s.practice || s.currentModuleIndex===3) return {...s,phase:"complete",submittedAt:now,deadline:null};
    const pause=s.currentModuleIndex===1;
    return {...s,phase:pause?"break":"directions",currentQuestionIndex:0,currentModuleIndex:s.currentModuleIndex+1,
      deadline:pause?now+form.breakSeconds*1000:null,moduleStartedAt:null};
  }
  if (event==="tick" && s.deadline && now>=s.deadline) {
    const next=transition(s,form,s.phase==="break"?"resume":"submit",s.deadline);
    return next===s ? s : transition(next,form,"tick",now);
  }
  return s;
}

export function outcome(q,value) {
  if (value==null || !String(value).trim()) return "Skipped";
  const ok=q.questionType==="mcq" ? q.answer===value : [q.answer,...(q.acceptedAnswers||[])].some(k=>Math.abs(numeric(k)-numeric(value))<=(q.answerTolerance??1e-9));
  return ok?"Correct":"Incorrect";
}
export function report(attempt,bank) {
  const rows=attempt.questionIds.map(id=>{
    const q=bank.get(id);
    return {q,answer:attempt.responses[id],state:outcome(q,attempt.responses[id])};
  });
  function breakdown(field) {
    const map=new Map();
    for(const {q,state} of rows) {
      const name=field?q[field]:"All";
      const item=map.get(name)||{name,total:0,correct:0,skipped:0,lesson:q.lessonId};
      item.total++;
      item.correct+=Number(state==="Correct");
      item.skipped+=Number(state==="Skipped");
      item.accuracy=item.correct/item.total;
      map.set(name,item);
    }
    return [...map.values()].sort((a,b)=>a.accuracy-b.accuracy || b.total-a.total);
  }
  const skills=breakdown("skill");
  return {rows,total:breakdown()[0],subjects:breakdown("subject"),domains:breakdown("topic"),skills,
    difficulties:breakdown("difficulty"),weak:skills.filter(x=>x.accuracy<.8),strong:skills.filter(x=>x.total>=2 && x.accuracy>=.8)};
}
