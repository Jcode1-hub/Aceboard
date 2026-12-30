import assert from "node:assert/strict";
import { EXAM_LIST } from "../src/exams/registry.js";
import { guides } from "../src/website/guides.js";
import { guestProfile, selectExam, setupSteps, validScore, completeStep, saveGuestSetup, readGuestSetup, clearGuestSetup } from "../src/website/setup.js";

const base = { name: " Nina ", exams: [], date: null, stage: "new" };
for (const active of ["WAEC","NECO"]) {
  for (const grade of ["D7","E8","F9"]) {
    assert.equal(completeStep("previous",{active,previous:grade}),true);
    assert.equal(completeStep("target",{active,target:grade}),false);
  }
  for (const target of ["A1","B2","B3","C4","C5","C6"]) {
    assert.equal(completeStep("target",{active,target}),true);
  }
}
const pair = selectExam(selectExam(base, "SAT"), "JAMB");
assert.equal(pair.active, "SAT");
assert.equal(selectExam(pair, "SAT").active, "JAMB");
assert.deepEqual(setupSteps(pair), ["name","exams","active","stage","date","target","start"]);
assert.equal(guestProfile({ ...pair, active:"ACT", target:30 }), null);
assert.equal(guestProfile({ ...pair, exams:["SAT","SAT"], target:1400 }), null);
assert.equal(guestProfile({ ...pair, target:1405 }), null);
assert.equal(guestProfile({ ...pair, target:1400, date:"2000-01-01" }), null);
assert.equal(guestProfile({ ...pair, target:1400, date:"2099-02-30" }), null);
assert.equal(guestProfile({ ...pair, target:1400, stage:"returning" }), null);
assert.equal(guestProfile({ ...pair, target:1400, stage:"first", previous:1100 }).preparation.SAT.previous, undefined);
const jamb = { ...pair, active:"JAMB", target:300, subjects:["Physics", "Art", "French"], stage:"returning", previous:null };
assert.equal(guestProfile({...jamb,subjects:["Physics","Art","Art"]}), null);
assert.equal(guestProfile({...jamb,subjects:["Physics","Art","Use of English"]}), null);
assert.deepEqual(guestProfile(jamb).exams, ["JAMB","SAT"]);
assert.deepEqual(guestProfile(jamb).targets.JAMB.subjects, jamb.subjects);
assert.equal(validScore("IELTS",6.25), false);
assert.equal(validScore("ACT",37), false);
for (const {id,subjects} of EXAM_LIST) {
  assert.ok(guides[id].sections.length >= 2);
  const target = {SAT:1430, JAMB:290, ACT:30, IELTS:7.5, NECO:"B3", WAEC:"A1", IGCSE:"A*"}[id];
  const state = {...base,exams:[id],active:id,subjects:id==="JAMB"?jamb.subjects:[subjects[0].name],target};
  for (const step of setupSteps(state)) assert.ok(completeStep(step,state),id+" "+step);
  assert.equal(guestProfile(state).preparation[id].target,target);
  assert.ok(!setupSteps(state).includes("active"));
}
let data;
globalThis.sessionStorage = { getItem:()=>data, setItem:(_,v)=>{data=v;},removeItem:()=>{data=null;} };
assert.equal(saveGuestSetup(jamb), true);
assert.deepEqual(readGuestSetup(), jamb);
data=JSON.stringify({...JSON.parse(data),expires:0});
assert.equal(readGuestSetup(), null);
clearGuestSetup();
assert.equal(readGuestSetup(), null);
console.log("Guest setup passed for seven guides, branches, targets, dates, subject combinations and expiring handoff.");
