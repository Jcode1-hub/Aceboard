import assert from "node:assert/strict";
import {league,questions,skills,day} from "../functions/league.mjs";
const db=new Map();
const store={read:k=>structuredClone(db.get(k)),write:(k,v)=>db.set(k,structuredClone(v))};
let time=Date.parse("2026-12-21T08:00:00Z");
const call=(uid,data={})=>league(store,uid,{exam:"JAMB",...data},time++);
for(const [skill] of skills)for(let i=0;i<30;i++){
 const items=questions(skill);
 assert.equal(items.length,5);
 for(const q of items){assert.equal(new Set(q.options).size,4);assert.ok(q.options[q.key]);assert.ok(q.why)}
}
async function solve(uid){
 const {task}=await call(uid,{action:"start",skill:"linear"});
 assert.ok(!("key" in task.items[0]));
 const answers=db.get("leaguePlayers/"+uid+"/exams/JAMB").task.items.map(i=>i.key);
 const data={action:"submit",id:task.id,answers};
 const s=await call(uid,data);
 assert.equal(s.result.correct,5);
 assert.equal((await call(uid,data)).xp,s.xp);
 return s;
}
for(let i=0;i<21;i++)await solve("person"+i);
assert.equal((await call("person1")).rows.length,20);
assert.equal((await call("person20")).rows.length,1);
assert.equal((await call("person1",{exam:"SAT"})).xp,0);
await assert.rejects(call("person1",{action:"submit",id:"fake",answers:[]}));
await assert.rejects(call("person1",{action:"goal",goal:50}));
for(let i=0;i<10;i++)await solve("person0");
assert.equal((await call("person0")).xp,200);
time+=day*7;
const p=await call("person0");
assert.equal(p.tier,1);assert.equal(p.history[0].rank,1);
assert.equal(p.weekly,0);assert.equal(p.rows.length,0);
assert.equal((await call("person7")).tier,0);
assert.equal((await solve("person0")).xp,220);
for(const exam of ["SAT","JAMB","WAEC","NECO"]){
 const student="midnight"+exam;
 const first=await call(student,{exam,action:"goal",goal:1});
 const {task}=await call(student,{exam,action:"start",skill:"words"});
 time+=7*day;
 const next=await call(student,{exam,action:"submit",id:task.id,answers:[0,0,0,0,0]});
 assert.notEqual(first.week,next.week);
 assert.equal(next.goalMet,true);
 assert.equal((await call(student,{exam,action:"goal",goal:10})).goalMet,true);
 assert.equal(next.rows.length,1);
 assert.equal(next.rows[0].me,true);
 assert.ok(!JSON.stringify(next.rows).includes(student));
}
console.log("Drills, retries, groups, weekly rollover and XP limits passed.");
