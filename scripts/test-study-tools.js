import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
import {parseCards, offlineCards, studyPath} from "../src/platform/studyTools.js";
import {LESSONS} from "../src/learning/catalog.js";
import {validateAcquisitionRecord} from "../src/content/index.js";
import handler from "../api/aceai.js";

const stats = {"JAMB::Physics":{log:[false,true]}, "NECO::Mathematics":{log:[false]}};
const subjects = ["Use of English","Mathematics","Physics","Chemistry"];
const plan = studyPath("JAMB",subjects,LESSONS,{},stats);
assert.equal(plan[0].subject,"Physics");
assert.equal(plan[0].accuracy,50);
assert.equal(plan.find(x=>x.subject==="Mathematics").accuracy,null);
assert.ok(plan.every(row=>row.notes.every(q=>q.exam==="JAMB")));
assert.equal(studyPath("JAMB",subjects,LESSONS,{[plan[0].next.id]:{completedAt:1}},stats)[0].next,undefined);
assert.throws(()=>parseCards('[]'));
assert.throws(()=>parseCards('[{"q":"A","a":"x"},{"q":"a","a":"y"}]'));
const cards=parseCards('[{"q":"<script>","a":"x & y"}]');
assert.ok(!offlineCards("JAMB",cards).includes("<script>"));

for(const exam of ["JAMB","WAEC"]){
  const file = new URL("../content/acquisitions/"+exam.toLowerCase()+"/english-myschool.staging.json",import.meta.url);
  if(!existsSync(file)){
    console.log("Skipping private "+exam+" staging checks (local file absent)");
    continue;
  }
  const batch = JSON.parse(readFileSync(file,"utf8"));
  assert.deepEqual(validateAcquisitionRecord(batch.acquisition).errors,[]);
  assert.equal(batch.exam,exam);
  assert.equal(batch.publicationStatus,"needs-review");
  assert.equal(new Set(batch.records.map(q=>q.id)).size,batch.records.length);
  for(const q of batch.records){
    assert.ok(q.year>=2016 && q.year<=2026);
    assert.equal(new URL(q.sourceLocator).searchParams.get("exam_year"),String(q.year));
    assert.equal(new URL(q.sourceLocator).searchParams.get("exam_type"),exam.toLowerCase());
    assert.ok(q.question && q.options["ABCDE".indexOf(q.sourceKey)]);
    assert.equal(q.answer,undefined);
  }
}
const old=globalThis.fetch;
const res={status(code){this.code=code;return this},json(data){this.data=data}};
process.env.GEMINI_API_KEY="test";
try {
  globalThis.fetch=async (_,opts)=>{
    const parts=JSON.parse(opts.body).contents[0].parts;
    assert.ok(parts[0].text.includes("JAMB"));
    assert.equal(parts[1].inlineData.mimeType,"image/jpeg");
    return {ok:true,json:async()=>({candidates:[{content:{parts:[{text:"OK"}]}}]})};
  };
  const post=image=>handler({method:"POST",body:{message:"Help",context:"JAMB",image}},res);
  await post("data:image/svg+xml;base64,AAAA");
  assert.equal(res.code,400);
  await post("data:image/jpeg;base64,/9j/AAAA");
  assert.equal(res.code,200);
  assert.equal(res.data.imageAccepted,true);
} finally {globalThis.fetch=old}
console.log("Study tools, staged sources and image transport passed.");
