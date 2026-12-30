import assert from "node:assert/strict";
import { QUESTIONS, QUESTION_SEARCH_TEXT_BY_ID, validateQuestionRecords } from "../src/content/index.js";
import { retiredQuestionIds, retiredExam, containsRetiredQuestions } from "../src/content/catalog.js";
import { LESSONS } from "../src/learning/catalog.js";
import { getPracticeEligibleQuestions } from "../src/platform/workspace.js";
import { draft } from "../tests/fixtures/review-candidate.js";

assert.deepEqual(QUESTIONS, []);
assert.equal(QUESTION_SEARCH_TEXT_BY_ID.size, 0);
assert.equal(retiredQuestionIds.size, 136);
assert.equal(retiredExam(2001), "JAMB");
assert.equal(retiredExam("ab-sat-math-02"), "SAT");
assert.equal(retiredExam("unknown"), null);
assert.equal(containsRetiredQuestions({questions:[draft,{id:2002}]}),true);
assert.equal(containsRetiredQuestions({questions:[draft]}),false);
for (const id of [2001, ...retiredQuestionIds]) {
  assert.ok(validateQuestionRecords([{ ...draft, id }]).errors.some(e => e.field === "id" && /retired/.test(e.message)));
}
assert.ok(LESSONS.length && LESSONS.every(item => item.practiceQuestionIds.length === 0));
assert.deepEqual(getPracticeEligibleQuestions(QUESTIONS, [{ questionId: 2001, publicationStatus: "published" }]), []);
assert.deepEqual(getPracticeEligibleQuestions([draft]), []);
assert.deepEqual(validateQuestionRecords([draft]).errors, []);
console.log("Catalog reset passed. Historical IDs reserved, lesson links clear and drafts blocked.");
