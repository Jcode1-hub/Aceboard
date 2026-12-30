// Private review batches only. No production reads or writes unless --write is explicit.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { getExamConfig } from "../src/exams/registry.js";
import { CONTENT_SOURCES_BY_ID } from "../src/content/sources.js";
import { retiredExam } from "../src/content/catalog.js";

export function prepareDrafts(rows) {
  const ids = new Set();
  const drafts = [];
  for (const row of rows) {
    const {id, exam, subject, year, options, question, sourceKey, sourceId, sourceLocator} = row;
    const source = CONTENT_SOURCES_BY_ID.get(sourceId);
    if (!["JAMB","WAEC","NECO"].includes(exam) ||
        !getExamConfig(exam).subjects.some(s=>s.name===subject) ||
        !Number.isInteger(year) || year<2016 || year>2026 ||
        !/^[a-z0-9-]{1,120}$/.test(id) || retiredExam(id) || ids.has(id) ||
        !["stepwise-public-papers","myschool-ng-public","edupadi-jamb-public"].includes(sourceId) ||
        (sourceId==="edupadi-jamb-public"&&(exam!=="JAMB"||!new URL(sourceLocator).pathname.startsWith("/classroom/lessons/jamb/"))) ||
        new URL(sourceLocator).origin!==new URL(source.sourceUrl).origin ||
        !question?.trim() || row.questionType!=="mcq" ||
        !Array.isArray(options) || ![4,5].includes(options.length) ||
        !options.every(o=>typeof o==="string" && o.trim()) || new Set(options).size!==options.length ||
        !/^[A-E]$/.test(sourceKey) || !options["ABCDE".indexOf(sourceKey)] ||
        row.publicationStatus!=="needs-review" || row.rightsStatus!=="permission-required" ||
        row.contentRights!=="review-required" || "answer" in row) {
      throw Error("Invalid or duplicate draft: "+id);
    }
    ids.add(id);
    drafts.push({
      id, exam, subject, year, question, options, sourceKey, sourceId, sourceLocator,
      questionType:"mcq", topics:row.topics || [], passage:row.passage || null, issues:row.issues || [],
      paper:row.paper || null, alsoListed:row.alsoListed || [],
      publicationStatus:"needs-review", rightsStatus:"permission-required", contentRights:"review-required"
    });
  }
  return drafts;
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const dir=process.argv[2];
  if (!dir || dir.startsWith("--")) throw Error("Supply the private review folder");
  const files=["JAMB","WAEC","NECO",...(process.argv.includes("--samples")?["samples"]:[])];
  const read=file=>JSON.parse(readFileSync(file,"utf8"));
  const drafts=prepareDrafts(files.flatMap(name=>read(join(dir,name+".json"))));
  for(const exam of files.slice(0,3)){
    const rows=drafts.filter(r=>r.exam===exam);
    console.log(exam,rows.length,"drafts,",new Set(rows.map(r=>r.subject)).size,"subjects");
  }
  if (!process.argv.includes("--write")) console.log("Dry run only. No student publication.");
  else {
    const require=createRequire(new URL("../functions/package.json",import.meta.url));
    const admin=require("firebase-admin");
    const projectId=read(".firebaserc").projects.default;
    if (!projectId || process.env.GCLOUD_PROJECT && process.env.GCLOUD_PROJECT!==projectId) throw Error("Project mismatch");
    admin.initializeApp({projectId});
    const db=admin.firestore();
    // New immutable documents only. Re-running never overwrites an existing review.
    for(let n=0;n<drafts.length;n+=200){
      const group=drafts.slice(n,n+200);
      const refs=group.map(q=>db.collection("assessmentBanks").doc("ng-objectives-draft-v1").collection("questions").doc(q.id));
      const found=await db.getAll(...refs);
      const batch=db.batch();
      found.forEach((doc,i)=>{if(!doc.exists) batch.create(refs[i],group[i])});
      await batch.commit();
    }
  }
}
