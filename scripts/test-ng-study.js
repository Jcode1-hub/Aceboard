import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { prepareDrafts } from "./ng-bank.js";
import { buildPack, packHtml } from "../src/platform/offlinePack.js";
import { LESSONS } from "../src/learning/catalog.js";
import { getPracticeEligibleQuestions } from "../src/platform/workspace.js";

const row={id:"test-source",exam:"JAMB",subject:"Chemistry",year:2016,sourceId:"stepwise-public-papers",
  sourceLocator:"https://stepwise.ng/papers/",questionType:"mcq",question:"Test item",options:["a","b","c","d"],
  sourceKey:"B",rightsStatus:"permission-required",publicationStatus:"needs-review",contentRights:"review-required"};
assert.equal(prepareDrafts([row]).length,1);
for (const change of [{year:2015},{year:2027},{sourceKey:""},{sourceKey:"E"},{answer:1},{subject:"Unknown"},
  {sourceLocator:"https://example.org/"},{options:["a","a","b","c"]},{publicationStatus:"published"}]) {
  assert.throws(()=>prepareDrafts([{...row,...change}]));
}
assert.throws(()=>prepareDrafts([row,row]));
assert.deepEqual(getPracticeEligibleQuestions([row]),[]);
const pack=buildPack("JAMB",["Chemistry"],LESSONS,[row]);
assert.ok(pack.length && pack.every(i=>i.subject==="Chemistry" && !i.options));
assert.equal(packHtml("JAMB",[{prompt:"</script><script>"}]).match(/<script>/g).length,1);
assert.throws(()=>packHtml("WAEC",[]));

const calls=[], listeners={};
const sandbox={URL, importScripts(){},firebase:{initializeApp(){}, messaging(){return {onBackgroundMessage(cb){listeners.push=cb}}}},
  self:{location:new URL("https://example.org/firebase-messaging-sw.js?projectId=test"),addEventListener(event,cb){listeners[event]=cb},
  registration:{showNotification(...args){calls.push(args)}}}};
vm.runInNewContext(readFileSync("public/firebase-messaging-sw.js","utf8").replace(/^\uFEFF/,""),sandbox);
listeners.push({notification:{title:"Already displayed"}});
assert.equal(calls.length,0);
listeners.push({data:{title:"Challenge",body:"Ready"}});
assert.equal(calls.length,1);
assert.equal(calls[0][1].body,"Ready");
console.log("Nigerian drafts, offline packs and notification worker passed.");
