import {checkBank,report} from "./diagnostic.js";
import {CONTENT_SOURCES_BY_ID} from "../content/sources.js";

export function readPublished({form,questions,verifiedSources}) {
  const sourcesById=new Map(CONTENT_SOURCES_BY_ID);
  for(const id of verifiedSources) {
    const source=sourcesById.get(id);
    if(!source)throw Error("Unknown source");
    sourcesById.set(id,{...source,rightsStatus:"verified",permissionEvidence:"assessmentBanks/"+form.id+"-v"+form.version+"-live"});
  }
  return checkBank(form,questions,{sourcesById});
}

export function restoreStudy(...snapshots){
  const fallback={read:[],history:[],updatedAt:0,session:null};
  return snapshots.reduce((current,raw)=>{
    try {
      const item=JSON.parse(raw);
      return item?.updatedAt>current.updatedAt && Array.isArray(item.read) && Array.isArray(item.history)?item:current;
    } catch {return current}
  },fallback);
}

// Keep only the scored fields on submission. Drawings are keyed by attempt and question in IndexedDB.
export function recordSession(study,s) {
  if(s.phase!=="complete")return {...study,session:s};
  const {testFormId,version,practice,questionIds,attemptId,submittedAt,responses,markedQuestionIds,spent,notesByQuestion}=s;
  const attempt={testFormId,version,practice,questionIds,attemptId,submittedAt,responses,markedQuestionIds,spent,notesByQuestion};
  return {...study,session:null,history:[attempt,...study.history.filter(item=>item.attemptId!==attemptId)]};
}

export function matchingAttempt(s,form,bank) {
  return !!(s&&form&&s.testFormId===form.id&&s.version===form.version&&s.questionIds?.length&&s.questionIds.every(id=>bank.has(id)));
}

export function recentPerformance(history,bank){
  // Count each question once using the latest response. Keep the original diagnostic unchanged.
  const recent=new Map();
  for(const attempt of history)for(const id of attempt.questionIds)if(!recent.has(id))recent.set(id,attempt.responses[id]);
  if(!recent.size)return null;
  return report({questionIds:[...recent.keys()],responses:Object.fromEntries(recent)},bank);
}
