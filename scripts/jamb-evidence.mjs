import {existsSync,readdirSync,readFileSync} from "node:fs";
import {join} from "node:path";
import {normalized} from "./compare-jamb-gaps.mjs";

export function readComparisons(root){
 const refs=[];
 for(const name of ["jamb-key-checks","jamb-ms-keys"]){
  const dir=join(root,name);
  if(!existsSync(dir))continue;
  for(const file of readdirSync(dir).sort()){
   if(!file.endsWith(".json")||name==="jamb-ms-keys"&&!file.startsWith("checked-"))continue;
   refs.push(...JSON.parse(readFileSync(join(dir,file),"utf8")));
  }
 }
 return refs;
}

// Keep signs, decimal points, units, negations, numeric order, stress and answer emphasis.
function text(q,value){
 let s=normalized(value||"").replace(/&(?:sup2|sup3|deg|minus|times|divide|pi|nbsp|rsquo|lsquo);/g,x=>({
  "&sup2;":"^2","&sup3;":"^3","&deg;":"°","&minus;":"-","&times;":"×","&divide;":"÷","&pi;":"π","&nbsp;":" ","&rsquo;":"'","&lsquo;":"'"}[x]))
  .replace(/\\(?:times|cdot)\b/g,"×").replace(/\\pi\b/g,"π").replace(/\\(?:dfrac|tfrac)\b/g,"\\frac")
  .replace(/\\ce\{([^{}]*)\}/g,"$1").replace(/²/g,"^2").replace(/³/g,"^3")
  .replace(/\s*([=×÷^_+°])\s*/g,"$1").replace(/([0-9]) +([a-zA-Z])/g,"$1$2")
  .replace(/\s+([,.:?])/g,"$1").replace(/[.,;:?\s]+$/g,"").replace(/_{2,}$/,"").trim();
 if(q.subject==="Use of English")return s.replace(/\.{3,}|…+|_{2,}/g,"___")
  .replace(/''/g,'"').replace(/\*([^*\n]+)\*/g,"[$1]").replace(/\s+\]/g,"]");
 if(!/[\d=^+°/\\]/.test(s))s=s.replace(/\b[A-Z][a-z]{2,}\b/g,w=>w.toLowerCase());
 return s;
}
function context(q){
 const t=text(q,q.instruction).toLowerCase();
 if(!t||/^(complete the sentence|choose the (most appropriate option (for the gap|from the options given)|correct answers? from the options given))$/.test(t))return "";
 if(/^(from the novel|from the play); /.test(t)){
  const title=t.split("; ")[1];
  if(title.length>=5&&q.question.toLowerCase().includes(title))return "";
  if(/^selected poems from: exam focus/.test(title)&&q.subject==="Literature in English"&&/["*][^"*]{4,}["*]/.test(q.question))return "";
 }
 if(q.subject==="Use of English"){
  if(/opposite in meaning/.test(t))return "antonym";
  if(/(nearest|closest) in meaning/.test(t))return "synonym";
  if(/best explains the (sentence|information conveyed)/.test(t))return "interpretation";
  if(["the life changer","the lekki headmaster","sweet sixteen"].some(title=>t.includes(title)&&q.question.toLowerCase().includes(title)))return "";
 }
 return t;
}
function indexable(q){
 if(!q.sourceId||!q.question||q.question.length<15||q.image||q.imageKey||q.imageSource||q.passage||q.options?.length!==4||!/^[A-D]$/.test(q.sourceKey))return;
 const stem=text(q,q.question),choices=q.options.map(o=>text(q,o));
 if(!stem||choices.includes("")||new Set(choices).size!==4||/\b(passage|diagram|sketch|figure|table|graph|extract|map|underlined?|above|below)\b/i.test(stem.replace(/\babove sea level\b/ig,"")))return;
 const instruction=context(q);
 if(instruction&&/information below|diagram|passage|refer to|extract/i.test(instruction))return;
 const key=JSON.stringify([q.subject,instruction,stem,[...choices].sort()]);
 return {q,key,answer:choices["ABCD".indexOf(q.sourceKey)]};
}
export function comparisonIndex(refs){
 const map=new Map();
 for(const q of refs){
  const item=indexable(q);
  if(!item)continue;
  if(!map.has(item.key))map.set(item.key,new Map());
  map.get(item.key).set(q.id,item);
 }
 return q=>{
  const item=indexable(q);
  if(!item)return [];
  const matches=map.get(item.key);
  if(!matches)return [];
  return [...matches.values()].filter(r=>q.id!==r.q.id&&q.sourceId!==r.q.sourceId)
   .map(({q:r,answer})=>({id:r.id,source:r.sourceId,key:r.sourceKey,year:r.year,method:"choice-text",consistent:answer===item.answer}));
 };
}
