import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {resolve,basename,extname} from "node:path";
import {pathToFileURL} from "node:url";
import {checkBank,library} from "../src/sat/diagnostic.js";
import {getExamConfig} from "../src/exams/registry.js";
import {CONTENT_SOURCES_BY_ID} from "../src/content/sources.js";

export function prepare(folder="content/sat",release=false) {
  const read=name=>JSON.parse(readFileSync(resolve(folder,name+".json"),"utf8"));
  const form=read("form"), questions=read("questions");
  if (!release && questions.some(q=>q.publicationStatus!=="needs-review")) throw Error("Stage only review candidates");
  const sources=new Map(CONTENT_SOURCES_BY_ID);
  // An approved batch requires a private per-source evidence record and individual decisions.
  if (release) {
    const evidence=read("evidence");
    for(const [id,reference] of Object.entries(evidence.sources)) {
      const source=sources.get(id);
      if (!source || !reference?.trim()) throw Error("Unknown source or missing rights evidence");
      sources.set(id,{...source,rightsStatus:"verified",permissionEvidence:reference});
    }
    for(const q of questions) {
      const decision=evidence.questions[q.id];
      if (!decision?.reviewer || !decision.rightsReference || !decision.reviewedAt || !Number.isFinite(Date.parse(decision.reviewedAt)) ||
        decision.outcome!=="approved" || decision.revision!==q.revision || !evidence.sources[q.provenance.sourceId] ||
        q.provenance.humanReviewer!==decision.reviewer || q.humanReviewedAt!==decision.reviewedAt ||
        q.provenance.permissionReference!==decision.rightsReference) throw Error("Missing review for "+q.id);
    }
  }
  checkBank(form,questions,{draft:!release,sourcesById:sources});
  const status=release?"published":"needs-review";
  const key=form.id+"-v"+form.version+"-"+(release?"live":"draft");
  const files=[];
  const docs=questions.map(q=>{
    if (q.image) {
      const mime={".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp"}[extname(q.image)];
      if (!mime || basename(q.image)!==q.image || !/^[\w.-]+$/.test(q.image) || !q.imageAlt) throw Error("Use a local image filename and alt text");
      const file=resolve(folder,"assets",q.image);
      const object="assessments/"+key+"/"+q.id+extname(q.image);
      const bytes=readFileSync(file);
      if (!bytes.length || bytes.length>3000000) throw Error("Invalid image size");
      files.push({bytes,object,mime});
      q.image=object;
    }
    return ["assessmentBanks/"+key+"/questions/"+q.id,q];
  });
  const exam=getExamConfig(form.exam);
  const definition={exam:exam.id,version:exam.examVersion,subjects:exam.subjects,
    skills:[...library.values()].map(({id,subject,domain,skill})=>({id,subject,domain,skill}))};
  docs.push(["assessmentBanks/"+key,{form,definition,status,verifiedSources:release?[...new Set(questions.map(q=>q.provenance.sourceId))]:[],questionCount:questions.length}]);
  return {docs,files,key};
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const release=process.argv.includes("--publish");
  const {docs,files,key}=prepare(process.argv.find((s,i)=>i>1&&!s.startsWith("--")),release);
  console.log(key,docs.length-1,"questions",files.length,"images");
  if (!process.argv.includes("--write")) console.log("Dry run only");
  else {
    const require=createRequire(new URL("../functions/package.json",import.meta.url));
    const admin=require("firebase-admin");
    const projectId=JSON.parse(readFileSync(".firebaserc","utf8")).projects.default;
    admin.initializeApp({projectId,storageBucket:projectId+".firebasestorage.app"});
    const db=admin.firestore(),batch=db.batch();
    for(const {bytes,object,mime} of files) await admin.storage().bucket().file(object).save(bytes,{contentType:mime,preconditionOpts:{ifGenerationMatch:0}});
    for(const [path,data] of docs) batch.create(db.doc(path),data);
    await batch.commit();
    console.log("Created",key);
  }
}
