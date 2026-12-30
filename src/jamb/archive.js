// Local review transcriptions only. No archive data goes into the released bank.
import {english} from "./engine.js";
const prompts={
 "Synonyms":"Choose the option closest in meaning to the highlighted word or phrase.",
 "Antonyms":"Choose the option opposite in meaning to the highlighted word or phrase.",
 "Sentence interpretation":"Choose the option that best explains the sentence.",
 "Word stress":"Choose the correct stress pattern.",
 "Emphatic stress and intonation":"Which question does this statement answer? Notice the word in capitals.",
 "Rhymes and homophones":"Choose the option that rhymes with the given word."
};

export function reviewRows(rows){
 return rows.flatMap(q=>{
   const n=Number(q.id.split("-q").pop()), topic=q.topics?.[0];
   let instruction=q.instruction||"",passage=q.passage;
   if(q.subject===english){
     if(["myschool-ng-public","edupadi-jamb-public"].includes(q.sourceId)){
       if(q.issues?.length)return [];
       instruction=q.instruction||"";
     }else if(q.year===2023){
       if([7,8,9,10,36,41].includes(n))return [];
       if(!((n<=24&&n!==13)||(n>=35&&n<=54&&n!==44)||(n>=56&&n<=75&&n!==58)||n>=93&&n<=97&&passage))return [];
       if(n===43)instruction="Which word has the same stress pattern?";
       else if(n>=56&&n<=63)instruction="Choose the word with the same sound as the highlighted letters.";
       else if(n>=74)instruction="";
       else if(n===15||n===24)instruction="Complete the sentence.";
       else instruction=prompts[topic]||"Complete the sentence.";
     }else{
       if(q.issues?.length)return [];
       instruction=prompts[topic]||"Complete the sentence.";
     }
   }else if(q.issues?.length&&!(q.subject==="Literature in English"&&q.question.includes("\n")))return [];
   return [{...q,topic,instruction,passage,answer:"ABCD".indexOf(q.check?.key||q.sourceKey||"?"),explanation:q.check?.why}];
 });
}
