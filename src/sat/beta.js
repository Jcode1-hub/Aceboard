import form from "../../content/sat/form.json" with {type:"json"};
import questions from "../../content/sat/questions.json" with {type:"json"};
import {checkBank} from "./diagnostic.js";

// Only this version of AceBoard's own diagnostic is offered for beta practice.
// Imported papers still use the separate publication checks in readPublished.
if(form.id!=="sat-foundations-1" || form.version!==1 || questions.length!==120 ||
   questions.some(q=>q.sourceId!=="aceboard-ai-assisted-authoring" || q.provenance?.kind!=="ai-generated" || q.image))
  throw Error("Unexpected SAT beta content");
export const beta=checkBank(form,questions,{draft:true});
