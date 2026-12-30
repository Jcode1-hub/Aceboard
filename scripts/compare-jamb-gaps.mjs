// Compare answers by choice content, never by the displayed letter. No cloud writes.
import {readFileSync,writeFileSync,existsSync,renameSync} from "node:fs";
import {join} from "node:path";
import {loadArchive} from "./jamb-archive.mjs";
import {openYear} from "../src/jamb/engine.js";
import {prepareDrafts} from "./ng-bank.js";

export function normalized(s){
 return s.normalize("NFC").replace(/\\[()[\]]|\$|\\(?:left|right|,|;|!|quad)|\\(?:mathrm|text)\{([^{}]*)\}/g,"$1")
  .replace(/([_^])\s*\{([a-zA-Z0-9+-]+)\}/g,"$1$2").replace(/\^\\circ/g,"°")
  .replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/−/g,"-").replace(/[\s\u200b]+/g," ").trim().replace(/[.?!]$/,"");
}
function canonical(q,text){
 const s=normalized(text);
 return ["Government","Economics","Literature in English","Christian Religious Studies","Biology"].includes(q.subject)&&/^[a-zA-Z ,.'"-]{5,}$/.test(s)?s.toLowerCase():s;
}
export function signature(q){
 const stem=q.subject==="Use of English"?q.question.replace(/^This question is based on .*The Last Days at Forcados High School.*\n/i,""):q.question;
 return [q.subject,...[stem,q.instruction||"",q.passage||""].map(s=>canonical(q,s))].join("|");
}
function response(q){return canonical(q,q.options["ABCD".indexOf(q.check?.key||q.sourceKey)])}
function options(q){return q.options.map(s=>canonical(q,s))}
export function compare(q,r){
 if(signature(q)!==signature(r)||q.imageKey||r.imageKey||q.image||r.image)return "";
 const a=options(q),b=options(r);
 if(new Set(a).size!==4||new Set(b).size!==4)return "";
 if(a.filter(x=>b.includes(x)).length<3)return "";
 if(response(q)!==response(r))return "conflict";
 return q.sourceId!==r.sourceId?"agree":"";
}
export function prepare(root,rebuild=false){
 const folder=join(root,"jamb-fill"),file=join(folder,"accepted.json");
 const base=loadArchive(root,false);
 const old=!rebuild&&existsSync(file)?JSON.parse(readFileSync(file)):{rows:[],images:{}};
 const {rows,images}=JSON.parse(readFileSync(join(folder,"candidates.json")));
 const solutions=join(folder,"worked.json");
 const worked=existsSync(solutions)?JSON.parse(readFileSync(solutions)):{};
 const seen=new Set(),known=new Map(),groups=new Map(),blocked=[],checks=new Map();
 const td=join(folder,"td-refs.json");
 const refs=existsSync(td)?JSON.parse(readFileSync(td)):[];
 const all=[...base,...old.rows,...rows,...refs];
 const stemKey=q=>[q.year,q.subject,normalized(q.question).toLowerCase().replace(/[,;:]\s+/g," ")].join(":");
 const contentKey=q=>[q.year,signature(q),JSON.stringify(options(q).sort())].join(":");
 for(const q of all){
  if(!groups.has(signature(q)))groups.set(signature(q),[]);
  groups.get(signature(q)).push(q);
 }
 for(const q of [...base,...old.rows]){
  seen.add(q.id);known.set(stemKey(q),q);known.set(contentKey(q),q);
 }
 const pending=new Map();
 for(const q of rows){
  if(seen.has(q.id)||!openYear(q.year))continue;
  if(/\b(?:italics|italici[sz]ed)\b/i.test(q.question)&&!/[*[]/.test(q.question)){blocked.push({id:q.id,reason:"missing emphasis"});continue}
  if(worked[q.id]){
   const check=worked[q.id];
   if(check.key!==q.sourceKey){blocked.push({id:q.id,reason:check.why});continue}
   q.check=check;
  }
  if(q.imageKey&&!images[q.imageKey])continue;
  const opts=options(q);
  if(opts.some(x=>!x)||new Set(opts).size!==4)continue;
  const matches=groups.get(signature(q)).filter(r=>r!==q);
  const conflict=matches.find(r=>compare(q,r)==="conflict");
  if(conflict){blocked.push({id:q.id,other:conflict.id,reason:"different answers"});continue}
  const agreed=matches.find(r=>compare(q,r)==="agree"&&r.year===q.year)||matches.find(r=>compare(q,r)==="agree");
  if(agreed){
   const common=opts.filter(x=>options(agreed).includes(x)).length;
   q.answerCheck={method:"matching-prompt-and-answer",commonOptions:common,sourceId:agreed.sourceId,sourceLocator:agreed.sourceLocator,year:agreed.year,sourceKey:agreed.check?.key||agreed.sourceKey};
   if(seen.has(agreed.id)&&!checks.has(agreed.id))checks.set(agreed.id,{id:agreed.id,source:q.sourceLocator,answer:response(q)});
  }
  if(known.has(stemKey(q))||known.has(contentKey(q)))continue;
  const key=stemKey(q);
  const previous=pending.get(key);
  if(!previous||(!previous.check&&(q.check||(!previous.answerCheck&&q.answerCheck))))pending.set(key,q);
 }
 const held=new Set(blocked.map(q=>q.id));
 const disputed=new Set(rows.filter(q=>held.has(q.id)).map(stemKey));
 const out={rows:[...old.rows],images:{...old.images}};
 for(const q of pending.values()){
  if(disputed.has(stemKey(q)))continue;
  if(seen.has(q.id)||known.has(contentKey(q)))continue;
  prepareDrafts([q]);
  seen.add(q.id);known.set(contentKey(q),q);
  out.rows.push(q);
  if(q.imageKey)out.images[q.imageKey]=images[q.imageKey];
 }
 const save=(filename,data)=>{
  const path=join(folder,filename);
  writeFileSync(path+".tmp",JSON.stringify(data));renameSync(path+".tmp",path);
 };
 save("accepted.json",out);
 save("comparisons.json",{blocked,checks:[...checks.values()]});
 const actual=loadArchive(root);
 if(actual.length!==base.length+out.rows.length)throw Error("Inconsistent counts");
 const subjects=[...new Set(actual.map(q=>q.subject))].sort();
 const counts=[["Year",...subjects]];
 for(let y=2026;y>=2016;y--)counts.push([y,...subjects.map(s=>actual.filter(q=>q.year===y&&q.subject===s).length)]);
 writeFileSync(join(root,"JAMB-coverage-expanded.csv"),counts.map(row=>row.join(",")).join("\r\n"));
 const priority=[...new Set(rows.map(q=>q.subject))].sort();
 const detail=[["Year","Subject","Questions","Target","Shortfall","Added","Answer matched","Worked checks","New diagrams"]];
 for(let year=2026;year>=2016;year--)for(const subject of priority){
  const quota=subject==="Use of English"?60:40;
  const matches=q=>q.year===year&&q.subject===subject;
  const count=actual.filter(matches).length,added=out.rows.filter(matches);
  detail.push([year,subject,count,quota,Math.max(0,quota-count),added.length,
    added.filter(q=>q.answerCheck).length,added.filter(q=>q.check).length,added.filter(q=>q.imageKey).length]);
 }
 writeFileSync(join(root,"JAMB-priority-coverage.csv"),detail.map(row=>row.join(",")).join("\r\n"));
 const priorConflicts=blocked.filter(q=>q.other&&seen.has(q.other));
 save("existing-key-conflicts.json",priorConflicts);
 console.log(priorConflicts.length,"pairs involving an existing draft require review");
 console.log({existing:base.length,new:out.rows.length,comparedNew:out.rows.filter(q=>q.answerCheck).length,comparedExisting:checks.size,conflicts:blocked.length,diagrams:out.rows.filter(q=>q.imageKey).length,total:actual.length});
}

import {pathToFileURL} from "node:url";
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)prepare(process.argv[2],process.argv.includes("--rebuild-local"));
