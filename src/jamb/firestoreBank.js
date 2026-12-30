import {getPracticeEligibleQuestions} from "../platform/workspace.js";
import {byYear,openYear} from "./engine.js";

export const bankPath="assessmentBanks/jamb-live-v1";
function validate(condition){
 if(!condition)throw Error("Incomplete or invalid JAMB release");
}

export function validateRelease(rows){
 validate(Array.isArray(rows)&&rows.length>0);
 validate(rows.every(q=>q?.exam==="JAMB"&&openYear(q.year)&&q.questionType==="mcq"&&
   typeof q.topic==="string"&&q.topic.trim()&&Number.isInteger(q.answer)&&
   !q.issues?.length&&!q.sourceKey&&!q.checkedKey&&!q.resolution&&
   (!q.assets?.length||q.image)&&(!q.image||(/^data:image\/(png|jpeg|webp|svg\+xml);base64,/.test(q.image)&&q.imageAlt?.trim()))));
 const decisions=rows.filter(q=>q.publicationDecision).map(q=>{
   validate(q.publicationDecision.questionId===q.id);
   return q.publicationDecision;
 });
 const questions=getPracticeEligibleQuestions(rows,decisions).map(q=>({...q,year:Number(q.year),question:q.question||q.stem}));
 const count=[...byYear(questions).values()].reduce((total,g)=>total+[...g.values()].reduce((n,list)=>n+list.length,0),0);
 validate(count===rows.length);
 return questions;
}

// Every page belongs to a single manifest. Never use a partial release to grade a test.
export async function readRelease(read,reviewId=""){
 const draftPath="assessmentBanks/ng-objectives-draft-v1";
 const status=reviewId?"draft":"published";
 if(reviewId)validate(/^[a-f0-9]{64}$/.test(reviewId));
 const manifest=await read(reviewId?draftPath+"/roomRuns/"+reviewId:bankPath);
 if(manifest==null&&!reviewId)return [];
 validate(!!manifest);
 const {pages,count}=manifest;
 validate(manifest.status===status&&manifest.exam==="JAMB"&&manifest.version===1&&
  Array.isArray(pages)&&pages.length>0&&pages.length<=500&&new Set(pages).size===pages.length&&
  pages.every(id=>typeof id==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(id)));
 const rows=[];
 for(let i=0;i<pages.length;i+=5){
  const prefix=reviewId?draftPath+"/roomPages/":bankPath+"/pages/";
  const batch=await Promise.all(pages.slice(i,i+5).map(id=>read(prefix+id)));
  for(const page of batch){
   validate(page?.status===status&&page.exam==="JAMB"&&Array.isArray(page.items)&&page.items.length>0);
   rows.push(...page.items);
  }
 }
 validate(rows.length===count);
 if(reviewId){
  validate(rows.every(q=>q?.exam==="JAMB"&&q.publicationStatus==="needs-review"&&q.questionType==="mcq"&&q.topic));
  validate([...byYear(rows).values()].flatMap(groups=>[...groups.values()].flat()).length===count);
  return rows;
 }
 return validateRelease(rows);
}
