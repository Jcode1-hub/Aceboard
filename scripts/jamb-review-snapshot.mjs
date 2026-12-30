import {fingerprint} from "./audit-jamb.mjs";
import {byYear} from "../src/jamb/engine.js";
import {getExamConfig} from "../src/exams/registry.js";

export function materializeReview(records){
 const subjects=new Set(getExamConfig("JAMB").subjects.map(s=>s.name));
 const rows=records.map(({row,review})=>{
  const d=review.resolution||review.solution||{};
  const subject=review.resolution?.subject||row.subject;
  const key=d.key||row.sourceKey;
  if(row.exam!=="JAMB"||row.id!==review.id||fingerprint(row)!==review.fingerprint||
    !subjects.has(subject)||!review.topic||!["matched","worked","resolved","adapted","single-source"].includes(review.status)||
    !/^[A-D]$/.test(key))throw Error("Stale or incomplete review for "+row.id);
  const adapted=review.status==="adapted";
  return {
   id:row.id,exam:row.exam,subject,year:row.year,questionType:"mcq",topic:review.topic,
   passage:row.passage||"",instruction:d.instruction??row.instruction??"",question:d.question||row.question,
   options:d.options||row.options,answer:"ABCD".indexOf(key),explanation:d.why||row.explanation||"",
   image:d.image||row.image,imageAlt:d.imageAlt||row.imageAlt,adapted,answerStatus:review.status,publicationStatus:"needs-review"
  };
 });
 const available=[...byYear(rows).values()].flatMap(groups=>[...groups.values()].flat());
 if(available.length!==records.length)throw Error("Invalid or duplicate questions in review");
 return rows;
}
