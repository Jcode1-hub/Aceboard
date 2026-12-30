import assert from "node:assert/strict";
import {readingSet} from "../src/jamb/reading.js";
import {distribution,pause,resumeSession,elapsed,orderedItems,fullLength,byYear,assemble,streams,startSession,summarize,retryQueue,clock} from "../src/jamb/engine.js";
for(const subjects of Object.values(streams)){
 const pool=subjects.flatMap((subject,n)=>Array.from({length:n===0?60:40},(_,i)=>({
  subject,year:2023,id:subject+i,question:"Sample "+i,options:["a","b","c","d"],answer:0
 })));
 assert.equal(byYear(pool.map(q=>({...q,year:2015}))).size,0);
 assert.equal(assemble(pool.map(q=>({...q,year:2015})),subjects).length,0);
 const [paper]=assemble(pool,subjects);
 assert.equal(paper.items.length,180);
 assert.equal(assemble([...pool.slice(1),pool[1],{...pool[0],year:2022}],subjects).length,0);
 assert.equal(fullLength(pool),true);
 assert.equal(fullLength(pool.slice(1)),false);
 assert.equal(byYear([...pool,pool[0]]).get(2023).get(subjects[0]).length,60);
 const drill=startSession(pool.slice(0,10),1000,true,{mode:"Mock",duration:900,shuffleOptions:true});
 const resumed=resumeSession(JSON.parse(JSON.stringify(pause(drill,6000))),56000);
 assert.equal(resumed.end-56000,895000);
 assert.equal(elapsed({...resumed,submitted:60000}),9);
 const ordered=orderedItems(resumed,new Map(pool.map(q=>[q.id,q])));
 assert.ok(ordered.every(q=>q.options[q.answer]==="a"));
 const study=startSession(pool,1000,true,{mode:"Study"});
 assert.equal(resumeSession(pause(study,2000),50000).end,null);
 const session=startSession(paper.items,0);
 assert.equal(clock(session.end/1000),"02:00:00");
 session.answers[60]=1;session.answers[0]=0;session.times[0]=3240;
 const result=summarize(session,paper.items);
 assert.equal(result.total.correct,1);
 assert.equal(result.total.skipped,178);
 assert.equal(result.total.seconds,3);
 assert.equal(retryQueue(result.rows)[0].index,60);
 assert.equal(retryQueue(result.rows,new Set([pool[60].id])).length,178);
 session.answers=pool.map((q,i)=>i<60?Number(i>=45):Number((i-60)%40>=30));
 const sample=summarize(session,pool);
 assert.equal(sample.score,300);
 assert.deepEqual(sample.subjects.map(s=>s.score),[75,75,75,75]);
 assert.equal(summarize({...session,answers:{}},pool).score,0);
 assert.deepEqual(distribution([220,300,290,300]),{Attempts:4,Highest:300,Lowest:220,Mean:277.5,Median:295,Mode:"300"});
 session.answers=pool.map(q=>q.answer);
 assert.equal(summarize(session,pool).score,400);
}
const interleaved=["Biology","Use of English","Biology","Use of English","Biology"].map((subject,index)=>({
 subject,topic:["Cells","Vocabulary","Genetics","Cells","Cells"][index],answer:0
}));
const mixed=summarize({answers:{0:0,1:0,2:1,4:0},times:{},flags:{}},interleaved);
assert.deepEqual(mixed.topics.map(t=>[t.subject,t.topic,t.correct,t.total]),[
 ["Biology","Genetics",0,1],["Biology","Cells",2,2],["Use of English","Cells",0,1],["Use of English","Vocabulary",1,1]
]);
assert.equal(byYear(readingSet).size,0);
assert.equal(new Set(readingSet.map(q=>q.id)).size,10);
assert.ok(readingSet.every(q=>q.model&&q.explanation&&new Set(q.options).size===4&&q.options[q.answer]));
console.log("JAMB year, reading, topic groups, subject quotas, timing, scoring and retry checks passed");
