import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { scoreSheet, validateLinks, paperLink, letters } from "../src/platform/linkedPapers.js";

for (const exam of ["JAMB","WAEC","NECO"]) {
  const bank = JSON.parse(readFileSync(new URL("../content/linked/"+exam+".json",import.meta.url),"utf8"));
  assert.equal(validateLinks(bank).exam, exam);
  for (const p of bank.papers) {
    const all = Object.fromEntries(p.items.map(i=>[i.number,i.key]));
    const first = p.items[0];
    const second = p.items[1];
    assert.equal(scoreSheet(p.items,all).correct,p.items.length);
    delete all[first.number];
    all[second.number] = [...letters(exam)].find(k=>k!==second.key);
    const score = scoreSheet(p.items,all);
    assert.equal(score.skipped,1);
    assert.equal(score.incorrect,1);
    const retry = score.rows.filter(r=>!r.correct);
    assert.deepEqual(retry.map(r=>r.number),[first.number,second.number]);
    assert.equal(scoreSheet(retry,{[first.number]:first.key}).correct,1);
    assert.equal(paperLink(p,first.number),"https://stepwise.ng/papers/"+p.slug+"/#"+p.slug+"-q"+first.number);
  }
  for (const patch of [{number:0},{why:""},{key:exam==="NECO"?"F":"E"},{options:["copy"]},{question:"copy"}]) {
    const bad = structuredClone(bank);
    Object.assign(bad.papers[0].items[0],patch);
    assert.throws(()=>validateLinks(bad));
  }
  assert.throws(()=>validateLinks({...bank,papers:[...bank.papers,bank.papers[0]]}));
}
