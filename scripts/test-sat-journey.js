import assert from "node:assert/strict";
import {prepare} from "./sat-bank.js";
import {available,currentExam} from "../src/exams/availability.js";
import {EXAM_LIST} from "../src/exams/registry.js";
import {byId,checkBank,library,modulesOf,numeric,outcome,report,startSession,transition} from "../src/sat/diagnostic.js";
import {matchingAttempt,readPublished,recentPerformance,restoreStudy,recordSession} from "../src/sat/study.js";

assert.deepEqual(EXAM_LIST.map(e=>e.id).filter(available).sort(),["JAMB","NECO","SAT","WAEC"]);
const profile={exams:["IELTS","JAMB","SAT"],activeExam:"SAT"};
assert.equal(currentExam(profile),"SAT");
assert.equal(currentExam({...profile,activeExam:"IELTS"}),"JAMB");
assert.equal(currentExam({exams:["ACT"]}),undefined);
assert.equal(currentExam({exams:["WAEC"],activeExam:"NECO"}),"WAEC");
const {docs}=prepare();
const {form,status}=docs.at(-1)[1];
const questions=docs.slice(0,-1).map(([,q])=>q);
const bank=byId(questions);
assert.equal(status,"needs-review");
assert.equal(bank.size,120);
assert.throws(()=>checkBank(form,questions),/Publication/);
assert.throws(()=>readPublished({form,questions,verifiedSources:[questions[0].sourceId]}),/Publication/);
assert.throws(()=>checkBank(form,questions.slice(1),{draft:true}));
assert.throws(()=>checkBank(form,[questions[1],...questions.slice(1)],{draft:true}));
for(const patch of [{answer:9},{subject:"Math"},{lessonId:"absent"},{explanation:""}]){
  assert.throws(()=>checkBank(form,[{...questions[0],...patch},...questions.slice(1)],{draft:true}));
}
assert.deepEqual(modulesOf(form).map(m=>[m.questionIds.length,m.durationSeconds]),[[27,1920],[27,1920],[22,2100],[22,2100]]);
assert.equal(library.size,22);
assert.deepEqual(new Set(form.practiceIds.map(k=>bank.get(k).lessonId)),new Set(library.keys()));
for(const q of questions){
  assert.ok(q.explanation.trim());
  assert.equal(outcome(q,q.answer),"Correct");
  assert.equal(outcome(q,""),"Skipped");
  if(q.options)assert.equal(q.options.filter((_,i)=>outcome(q,i)==="Correct").length,1);
}
const math=questions.filter(q=>q.subject==="Math");
const key=i=>numeric(math[i].options?.[math[i].answer]??math[i].answer);
for(const [i,value] of [[0,2*(18+7)/5],[2,2.4*15],[4,2*(84/7+7)],[5,(240-6*30)/4],[10,16*5-13*4],[18,Math.sqrt(11+16+9)],[23,12/32*100],[26,180-36-79],[36,9**2-2*14],[37,200*(.36-.2)/.64],[41,(1.8*15+7)*.9],[54,5/12]]){
  assert.ok(Math.abs(key(i)-value)<1e-8,"Math answer "+i);
}
assert.ok(Number.isNaN(numeric("4/0")));
assert.equal(numeric("−1/2"),-.5);
let s=startSession(form,null,1000);
assert.equal(s.questionIds.length,98);
assert.ok(matchingAttempt(s,form,bank));
assert.ok(!matchingAttempt(s,{...form,version:2},bank));
const [first,second]=s.questionIds;
s=transition(s,form,"begin",2000);
s.responses[first]=0;
s.responses[second]=(bank.get(second).answer+1)%4;
s.markedQuestionIds=[first];
s=transition(s,form,"review",3000);
const snap=JSON.stringify({...restoreStudy(),session:s,updatedAt:10});
s=restoreStudy(snap,"bogus").session;
assert.equal(s.responses[first],0);
assert.deepEqual(s.markedQuestionIds,[first]);
s=transition(s,form,"tick",s.deadline);
assert.equal(s.currentModuleIndex,1);
assert.equal(s.phase,"directions");
for(let i=1;i<4;i++){
  s=transition(s,form,"begin");
  s=transition(s,form,"submit");
  if(i===1){
    assert.equal(s.phase,"break");
    s=transition(s,form,"tick",s.deadline);
    assert.equal(s.phase,"directions");
  }
}
assert.equal(s.phase,"complete");
const result=report(s,bank);
assert.deepEqual([result.total.correct,result.total.skipped,result.skills.length,result.domains.length],[1,96,22,8]);
const study=recordSession(restoreStudy(),s);
assert.equal(recordSession(study,s).history.length,1);
const ids=form.practiceIds.filter(k=>bank.get(k).lessonId===result.weak[0].lesson);
assert.equal(ids.length,1);
const practice=transition(startSession(form,ids),form,"begin");
assert.equal(practice.deadline,null);
practice.responses[ids[0]]=bank.get(ids[0]).answer;
const next=recordSession(study,transition(practice,form,"submit"));
assert.equal(next.history.length,2);
assert.equal(recentPerformance(next.history,bank).total.correct,2);
assert.equal(report(next.history[1],bank).total.correct,1);
console.log("SAT journey passed · rollout, draft gate, 98 timed items, break, restore, analysis, 22 lesson links and follow-up scoring.");

import {estimateSAT,pctToScaledScore} from "../src/sat/scoring.js";
import {decks,words,markWord} from "../src/sat/words.js";
import {matchColleges} from "../src/sat/collegeTargets.js";
const scaled=(rw,math)=>estimateSAT(s,[{name:"Math",total:44,correct:math},{name:"Reading and Writing",total:54,correct:rw}]);
assert.equal(scaled(0,0).total,400);
assert.equal(scaled(54,44).total,1600);
assert.deepEqual(scaled(15,1),{rwScore:420,mathScore:220,total:640});
assert.equal(pctToScaledScore(50),560);
assert.equal(estimateSAT(practice,result.subjects),null);
assert.equal(new Set(words.map(w=>w.meaning)).size,words.length);
assert.equal(decks([],bank,{}).new.length,words.length);
assert.ok(decks([s],bank,{}).seen.some(w=>w.word==="gauge"));
let ratings=markWord({},"robust",false);
assert.equal(decks([],bank,ratings).hard[0].word,"robust");
ratings=markWord(ratings,"robust",true);
assert.equal(decks([],bank,ratings).hard.length,0);
assert.equal(ratings.robust.tries,2);
assert.ok(matchColleges("Harvard")[0].sections);
assert.deepEqual(matchColleges("brown")[0].range,[1470,1550]);
assert.equal(matchColleges("Massachusetts Institute")[0].id,"mit");
console.log("SAT estimates, vocabulary review and university targets passed.");
