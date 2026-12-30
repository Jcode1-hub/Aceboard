import assert from "node:assert/strict";
import {draft} from "../tests/fixtures/review-candidate.js";
import {fingerprintReviewQuestion} from "../src/content/review.js";
import {audit,fingerprint} from "./audit-jamb.mjs";
import {readRelease,bankPath} from "../src/jamb/firestoreBank.js";
import {materializeReview} from "./jamb-review-snapshot.mjs";
import {comparisonIndex} from "./jamb-evidence.mjs";

const row={...draft,sourceKey:"A",sourceId:"one",options:["Force","Energy","Power","Distance"]};
const other={...row,id:"alternate",sourceId:"two",options:[...row.options].reverse(),sourceKey:"D"};
const unit={...row,subject:"Physics",question:"Which reading is equal to -5 °C?",options:["268 K","278 K","5 K","0 K"]};
const compareUnit=comparisonIndex([{...unit,id:"ref",sourceId:"two",options:[...unit.options].reverse(),sourceKey:"D"}]);
assert.equal(compareUnit(unit)[0].consistent,true);
assert.equal(compareUnit({...unit,sourceKey:"C"})[0].consistent,false);
for(const change of [{question:"Which reading is equal to 5 °C?"},{question:"Which reading is equal to -5 °F?"},
 {image:"x"},{passage:"y"},{sourceId:"two"},{instruction:"Choose the incorrect answer"}]){
 assert.deepEqual(compareUnit({...unit,...change}),[]);
}
const english={...unit,subject:"Use of English",question:"The manager was *meticulous*.",instruction:"Choose the word nearest in meaning.",options:["careful","lazy","hasty","bored"]};
const compareWords=comparisonIndex([{...english,id:"words",sourceId:"two"}]);
assert.deepEqual(compareWords({...english,instruction:"Choose the word opposite in meaning."}),[]);
assert.equal(compareWords({...english,question:"The manager was [meticulous]."})[0].consistent,true);
const check=(ref,decision={})=>audit([row],[ref],{},[],decision)[0];
assert.equal(check(other).status,"matched");
assert.equal(check({...other,sourceId:"one"}).status,"single-source");
assert.equal(check({...other,image:"data"}).status,"single-source");
const bad={...other,sourceKey:"A"};
assert.equal(check(bad).status,"conflict");
const correction={key:"A",why:"Newton is a unit of force",fingerprint:fingerprint(row)};
const review=check(bad,{[row.id]:correction});
assert.equal(review.status,"resolved");
assert.deepEqual(review.disputes,["alternate"]);
assert.equal(materializeReview([{row,review}])[0].answer,0);
assert.throws(()=>materializeReview([{row:{...row,question:"Changed"},review}]));
assert.throws(()=>check(bad,{[row.id]:{...correction,fingerprint:"old"}}));

const valid={...draft,options:row.options,publicationStatus:"published",rightsStatus:"verified",contentRights:"permitted",
 provenance:{...draft.provenance,lastReviewedAt:"2026-10-07"}};
const published={...valid,publicationDecision:{questionId:valid.id,questionFingerprint:fingerprintReviewQuestion(valid),
 reviewId:"test-review",reviewer:"test",rightsEvidence:"test only",reviewedAt:"2026-10-08",publicationStatus:"published",
 reviewOutcome:"approved",rightsStatus:"verified",contentRights:"permitted"}};
const fetchRows=items=>readRelease(async path=>path===bankPath?
 {status:"published",exam:"JAMB",count:items.length,pages:["one"],version:1}:
 {status:"published",exam:"JAMB",items});
assert.deepEqual(await readRelease(async()=>null),[]);
assert.equal((await fetchRows([published]))[0].id,valid.id);
for(const list of [[row],[valid],[published,published],[{...published,question:"Changed"}],[{...published,exam:"SAT"}],[{...published,sourceKey:"A"}],[{...valid,rightsStatus:"permission-required"}]]){
 await assert.rejects(fetchRows(list));
}
await assert.rejects(readRelease(async path=>path===bankPath?{status:"published",exam:"JAMB",count:1,pages:["missing"],version:1}:null));
const roomRows=materializeReview([{row,review}]);
const privateRead=async path=>path.includes("/roomRuns/")?
 {status:"draft",exam:"JAMB",count:1,version:1,pages:["one"]}:
 {status:"draft",exam:"JAMB",items:roomRows};
assert.deepEqual(await readRelease(privateRead,"a".repeat(64)),roomRows);
await assert.rejects(readRelease(privateRead,"../unsafe"));
await assert.rejects(readRelease(privateRead));
await assert.rejects(fetchRows(roomRows));
assert.equal(check({...other,question:row.question+"?"}).status,"matched");
assert.equal(check({...other,question:row.question+"?",sourceKey:"A"}).status,"conflict");
console.log("JAMB evidence, snapshot and signed-in release checks passed");
