import assert from "node:assert/strict";
import { EXAM_LIST } from "../src/exams/registry.js";
import { localDay, schedules, sittings } from "../src/website/examDates.js";

assert.deepEqual(Object.keys(schedules).sort(),EXAM_LIST.map(e=>e.id).sort());
for (const groups of Object.values(schedules)) {
  for (const schedule of groups) {
    assert.equal(new URL(schedule.url).protocol,"https:");
    if (!schedule.dates) {
      assert.ok(schedule.note && schedule.lookup);
      assert.deepEqual(sittings(schedule,0),[]);
      continue;
    }
    let previous = 0;
    for (const [start,end=start] of schedule.dates) {
      assert.equal(new Date(start).toISOString().slice(0,10),start);
      assert.equal(new Date(end).toISOString().slice(0,10),end);
      assert.ok(Date.parse(start)>previous && end>=start);
      previous=Date.parse(end);
    }
    assert.deepEqual(sittings(schedule,previous+86400000),[]);
  }
}
const day = (month,date)=>localDay(new Date(2027,month-1,date,23,59));
assert.equal(sittings(schedules.SAT[0],day(3,5))[0].countdown,"Tomorrow");
assert.equal(sittings(schedules.SAT[0],day(3,6))[0].countdown,"Today");
assert.equal(sittings(schedules.SAT[0],day(3,7))[0].start,"2027-05-01");
assert.equal(sittings(schedules.JAMB[0],day(3,25))[0].countdown,"In progress");
assert.equal(sittings(schedules.JAMB[0],day(3,26)).length,0);
assert.notEqual(schedules.ACT[0].dates[0][0],schedules.ACT[1].dates[0][0]);
console.log("Public exam dates passed for all tracks, including day boundaries and expired schedules.");
