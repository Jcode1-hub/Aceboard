import {LESSONS} from "./catalog.js";
import {practiceBank} from "./practiceBank.js";
import {beta} from "../sat/beta.js";
import {library,outcome} from "../sat/diagnostic.js";
import {QUESTIONS} from "../content/index.js";
import {getPracticeEligibleQuestions} from "../platform/workspace.js";

const catalog=new Map([...getPracticeEligibleQuestions(QUESTIONS),...practiceBank,...beta.questions].map(q=>[q.id,q]));
export function needsRelease({exam,responses}){
 return exam==="JAMB"&&Array.isArray(responses)&&responses.length<=200&&
   responses.some(pair=>Array.isArray(pair)&&typeof pair[0]==="string"&&!catalog.has(pair[0]));
}
const lessons=new Map(LESSONS.filter(l=>l.exam!=="SAT").map(l=>[l.id,l.exam]));
for(const id of library.keys())lessons.set(id,"SAT");

// Only canonical IDs and submitted responses cross the network. Both a retry
// and a full exam use the same key as an individual bank question.
export function activityCredits({exam,lesson,responses},release=new Map()){
 if(lesson!==undefined){
   if(typeof lesson!=="string"||lessons.get(lesson)!==exam||responses!==undefined)throw Error("Invalid activity");
   return [{key:"l:"+lesson,value:10,kind:"lessons"}];
 }
 if(!Array.isArray(responses)||!responses.length||responses.length>200)throw Error("Invalid activity");
 const seen=new Set();
 return responses.map(pair=>{
   if(!Array.isArray(pair)||pair.length!==2)throw Error("Invalid activity");
   const [id,value]=pair,q=catalog.get(id)||release.get(id);
   if(!q||q.exam!==exam||seen.has(id))throw Error("Invalid activity");
   seen.add(id);
   if(q.questionType==="mcq" ? !Number.isInteger(value)||value<0||value>=q.options.length :
     !["string","number"].includes(typeof value)||!String(value).trim()||String(value).length>64)throw Error("Invalid activity");
   return {key:"q:"+id,value:outcome(q,value)==="Correct"?4:0,kind:"questions"};
 });
}
