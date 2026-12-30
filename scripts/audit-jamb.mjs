import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import {classify} from "./jamb-topics.mjs";
import {signature,compare,normalized} from "./compare-jamb-gaps.mjs";
import {loadArchive} from "./jamb-archive.mjs";
import {comparisonIndex,readComparisons} from "./jamb-evidence.mjs";

const defects=new Map([
 ["edu-27944","incomplete-prompt"],["edu-23417","biology-question-about-chemical-bonding"],
 ["edu-29649","physics-question-about-spelling"]
]);
export const fingerprint=q=>createHash("sha256").update(JSON.stringify([q.id,q.subject,q.year,q.question,q.options,q.instruction||"",q.passage||"",q.image||"",q.sourceKey])).digest("hex");
const choice=q=>normalized(q.options["ABCD".indexOf(q.sourceKey)]);
function exactOptions(q,r){
 return JSON.stringify(q.options.map(normalized).sort())===JSON.stringify(r.options.map(normalized).sort());
}

// Allow purely typographic differences. Keep units, formulae, signs and stress case-sensitive.
function comparable(q,s){
 const text=normalized(s).replace(/\\ce\{([^{}]*)\}/g,"$1").replace(/\s+([,.:?])/g,"$1").replace(/[.:?;,]+$/,"").trim();
 if(q.subject==="Use of English"||/[0-9=+^/\\_°]|[A-Z]{2,}|\b[B-Zb-hj-z]\b/.test(text))return text;
 return text.replace(/\b[A-Za-z]{3,}\b/g,word=>word.toLowerCase());
}
function alternateSignature(q){
 let stem=q.question;
 if(q.subject!=="Use of English"&&!/[0-9\\=$]/.test(stem)){
  stem=stem.replace(/(?:[.,;:?]|_{2,}|\s)+$/g,"").replace(/([a-z])[,.;:]\s+/gi,"$1 ").replace(/\s+/g," ");
 }
 return [q.subject,stem,q.instruction||"",q.passage||""].map(s=>comparable(q,s)).join("|");
}
function alternateEvidence(q,candidates){
 if(q.image||q.imageKey||q.question.length<15)return [];
 const options=q.options.map(s=>comparable(q,s));
 if(new Set(options).size!==4)return [];
 const answer=options["ABCD".indexOf(q.sourceKey)];
 return candidates.filter(r=>{
   if(q.sourceId===r.sourceId||r.image||r.imageKey||r.id===q.id)return false;
   const other=r.options.map(s=>comparable(r,s));
   return options.every(x=>x&&other.includes(x));
 }).map(r=>({id:r.id,source:r.sourceId,key:r.sourceKey,year:r.year,method:"typography",
   consistent:comparable(r,r.options["ABCD".indexOf(r.sourceKey)])===answer}));
}

export function audit(rows,references=[],worked={},previous=[],resolutions={},extra=[]){
 const compareChoices=comparisonIndex([...rows,...references,...extra]);
 const groups=new Map();
 const variants=new Map();
 for(const q of [...rows,...references]){
  if(!q.question||q.options?.length!==4||!/^[A-D]$/.test(q.sourceKey))continue;
  const key=signature(q);
  if(!groups.has(key))groups.set(key,new Map());
  groups.get(key).set(q.id,q);
  const sig=alternateSignature(q);
  if(!variants.has(sig))variants.set(sig,new Map());
  variants.get(sig).set(q.id,q);
 }
 const conflicts=new Map();
 for(const {id,other} of previous){
  if(!conflicts.has(other))conflicts.set(other,new Set());
  conflicts.get(other).add(id);
 }
 return rows.map(q=>{
  const evidence=[],disputes=new Set(conflicts.get(q.id)),flags=[...(q.issues||[])];
  if(defects.has(q.id))flags.push(defects.get(q.id));
  if(new Set(q.options.map(normalized)).size!==4)flags.push("duplicate-option");
  if(q.image&&!q.imageAlt)flags.push("missing-image-description");
  if(!q.image&&!q.passage&&!q.question.includes(" | ")&&/\b(?:diagram|graph|figure|table) (?:shown |given )?(?:above|below)\b/i.test(q.question))flags.push("missing-figure");
  let topic=classify(q);
  for(const r of groups.get(signature(q))?.values()||[]){
   if(q.id===r.id)continue;
   const result=compare(q,r);
   if(result==="conflict")disputes.add(r.id);
   // Three common options can flag a conflict but cannot confirm a key.
   if(result!=="agree"||!exactOptions(q,r)||choice(q)!==choice(r))continue;
   evidence.push({id:r.id,source:r.sourceId,key:r.sourceKey,year:r.year});
   if(!q.topic&&r.topic)topic={topic:r.topic,method:"matched-source"};
  }
  for(const {consistent,...match} of alternateEvidence(q,[...variants.get(alternateSignature(q))?.values()||[]])){
   if(!consistent)disputes.add(match.id);
   else if(!evidence.some(e=>e.id===match.id))evidence.push(match);
  }
  for(const {consistent,...match} of compareChoices(q)){
   if(!consistent)disputes.add(match.id);
   else if(!evidence.some(e=>e.id===match.id))evidence.push(match);
  }
  const workedAnswer=worked[q.id];
  if(workedAnswer&&(workedAnswer.question!==q.question||JSON.stringify(workedAnswer.options)!==JSON.stringify(q.options)))throw Error("Recheck edited question "+q.id);
  const solution=workedAnswer||q.check;
  if(solution?.key==="?")flags.push("no-valid-option");
  else if(solution&&solution.key!==q.sourceKey)disputes.add("worked-solution");
  if(!topic.topic)flags.push("missing-topic");
  const status=flags.length?"hold":disputes.size?"conflict":solution?.why?"worked":evidence.length?"matched":"single-source";
  const record={id:q.id,version:1,fingerprint:fingerprint(q),...topic,status,flags,
    disputes:[...disputes].sort(),evidence,
    ...(solution?.why?{solution:{key:solution.key,why:solution.why}}:{})};
  const decision=resolutions[q.id];
  if(!decision)return record;
  const {fingerprint:hash,key,why,...changes}=decision;
  if(hash!==record.fingerprint||!/^[A-D]$/.test(key)||!why?.trim()||
    (!["conflict","hold"].includes(status)&&!changes.reviewNote)||
    (changes.options&&(changes.options.length!==4||new Set(changes.options).size!==4||changes.options.some(o=>!o.trim()))))
   throw Error("Recheck resolution "+q.id);
  if(changes.topic)Object.assign(record,{topic:changes.topic,method:"review"});
  return {...record,originalStatus:status,status:changes.reason?"adapted":"resolved",
    resolution:{key,why,...changes}};
 });
}

export function runAudit(root){
 const json=name=>JSON.parse(readFileSync(join(root,"jamb-fill",name+".json"),"utf8"));
 const rows=loadArchive(root);
 const refs=[...json("candidates").rows,...json("td-refs")];
 const results=audit(rows,refs,existsSync(join(root,"jamb-fill/reasoned-keys.json"))?json("reasoned-keys"):{},json("existing-key-conflicts"),
  existsSync(join(root,"jamb-fill/resolutions.json"))?json("resolutions"):{},readComparisons(root));
 writeFileSync(join(root,"jamb-fill/audit.json"),JSON.stringify(results));
 const csv=[["ID","Year","Subject","Topic","Topic basis","Answer status","Source key","Worked key","Other matches","Conflicts","Quality flags","Original status","Reasoning","Reference","Adaptation reason"]];
 for(const [i,r] of results.entries()){
  const q=rows[i];
  const decision=r.resolution||r.solution;
  csv.push([q.id,q.year,decision?.subject||q.subject,r.topic,r.method,r.status,q.sourceKey,decision?.key,r.evidence.map(e=>e.id).join(" "),r.disputes.join(" "),r.flags.join(" "),r.originalStatus,decision?.why,decision?.reference,decision?.reason]);
 }
 writeFileSync(join(root,"JAMB-question-audit.csv"),csv.map(row=>row.map(cell=>'"'+String(cell??"").replaceAll('"','""')+'"').join(",")).join("\r\n"));
 const coverage=[["Year","Subject","Total","Flagged","One source","Supported","Adapted","Needed for full section","Shortfall after checks"]];
 for(const [year,group] of Object.entries(Object.groupBy(rows.map((q,i)=>({...results[i],year:q.year,subject:results[i].resolution?.subject||q.subject})),q=>q.year))){
  for(const [subject,items] of Object.entries(Object.groupBy(group,q=>q.subject))){
   const count=(...states)=>items.filter(r=>states.includes(r.status)).length;
   const need=subject==="Use of English"?60:40, supported=count("worked","matched","resolved");
   coverage.push([year,subject,items.length,count("hold","conflict"),count("single-source"),supported,count("adapted"),need,Math.max(0,need-supported)]);
  }
 }
 writeFileSync(join(root,"JAMB-coverage.csv"),coverage.map(row=>row.join(",")).join("\r\n"));
 const tally=k=>Object.fromEntries(Object.entries(Object.groupBy(results,r=>r[k])).map(([s,a])=>[s,a.length]));
 console.log(rows.length,tally("status"),tally("method"),"unclassified",results.filter(r=>!r.topic).map(r=>r.id).slice(0,10),"disputed",results.filter(r=>r.disputes.length).length);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)runAudit(process.argv[2]);
