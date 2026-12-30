import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { EXAM_LIST } from "../src/exams/registry.js";
import { guideColleges, entryPolicies, supportsBothRoutes } from "../src/collegeGuide.js";
import { languages, changeLanguage, t } from "../src/website/language.js";
import { resolveInitialProfile } from "../src/website/setup.js";

const exams = new Set(EXAM_LIST.map(e => e.id));
const covered = new Set();
assert.deepEqual(guideColleges.map(c => c.id).sort(), Object.keys(entryPolicies).sort());
for (const policy of Object.values(entryPolicies)) {
  assert.ok(supportsBothRoutes(policy));
  assert.equal(new URL(policy.url).protocol,"https:");
  for (const id of [...policy.domestic, ...policy.international]) {
    assert.ok(exams.has(id));
    covered.add(id);
  }
  assert.ok(!supportsBothRoutes({...policy,international:["unknown"]}));
  assert.ok(!supportsBothRoutes({...policy,domestic:[]}));
  assert.ok(!supportsBothRoutes({...policy,url:""}));
}
assert.deepEqual(covered,exams);

const storage = new Map();
globalThis.localStorage = {setItem:(key,value)=>storage.set(key,value)};
globalThis.document = {documentElement:{}};
for (const code of Object.keys(languages)) {
  changeLanguage(code);
  assert.equal(t("en","fr","es"),code);
  assert.equal(document.documentElement.lang,code);
  assert.equal(storage.get("aceboard.language"),code);
}
changeLanguage("unknown");
assert.equal(t("en","fr","es"),"es");

const guest = {name:"Tobi", stage:"new", exams:["JAMB","SAT"],active:"SAT",date:null,target:1440};
const existing = {name:"Mo", exams:["WAEC"], destinations:["Nigeria"], goals:["applications"]};
assert.equal(resolveInitialProfile(existing,guest),existing);
assert.equal(resolveInitialProfile(null,null),null);
assert.equal(resolveInitialProfile(null,{...guest,target:1441}),null);
const profile=resolveInitialProfile(null,guest);
assert.equal(profile.preparation.SAT.target,1440);
assert.equal(resolveInitialProfile(null,{...guest,collegeId:"brown"}).preparation.SAT.collegeId,"brown");
assert.deepEqual(profile.exams,["SAT","JAMB"]);
const source = name=>readFileSync(new URL("../src/"+name,import.meta.url),"utf8");
// Vite can merge the preload lists when one lazy callback decides which
// module to import. The student route then loads only the homepage CSS.
const entry = source("main.jsx");
for (const route of ["./App.jsx", "./website/Homepage.jsx"]) {
  assert.ok(entry.includes(`React.lazy(() => import("${route}"))`), `Missing separate lazy entry for ${route}`);
}
assert.match(source("sat/Workspace.jsx"), /import ["']\.\/study\.css["']/);
assert.doesNotMatch(source("App.jsx"), /OnboardingScreen|GradeMascot|What are you using AceBoard for/);
assert.match(source("App.jsx"), /if \(!storedProfile\) return \(\s*<GuestSetup/);
assert.doesNotMatch(source("website/Homepage.jsx"),/t\("[^"]*<br/);
assert.doesNotMatch(source("website/Discovery.jsx"),/href=\{schedule.url\}/);
assert.doesNotMatch(source("website/GuestSetup.jsx"),/setup-routes|Starting point|Available after editorial review/);
assert.match(source("website/GuestSetup.jsx"),/almost ready/);
assert.match(source("website/Navigation.jsx"),/student.firstName/);
console.log("Public pages passed ·",guideColleges.length,"colleges ·",covered.size,"exams · guest handoff and localization");
