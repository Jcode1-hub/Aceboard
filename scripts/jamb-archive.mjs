import {existsSync,readFileSync} from "node:fs";
import {join} from "node:path";
import {reviewRows} from "../src/jamb/archive.js";
import {byYear,openYear} from "../src/jamb/engine.js";

export function loadArchive(root,includeGaps=true){
 const read=name=>readFileSync(join(root,name),"utf8");
 const json=(name,fallback=[])=>existsSync(join(root,name))?JSON.parse(read(name)):fallback;
 const {figures={},english=[]}=json("jamb-new/supplement.json",{});
 const context=read("jamb-english-2023-utme.html").split('id="jamb-english-2023-utme-s21">')[1]?.split("</div>")[0].replace(/<\/p>/g,"\n").replace(/<[^>]*>/g,"").trim();
 const checks=new Map(JSON.parse(readFileSync("content/linked/JAMB.json","utf8")).papers.flatMap(p=>p.items.map(i=>[p.slug+"-q"+i.number,i])));
 const initial=[...json("ng-compiled/JAMB.json"),...json("JAMB-english-review.json").records.map(q=>({...q,subject:"Use of English",exam:"JAMB",sourceId:"stepwise-public-papers",questionType:"mcq",rightsStatus:"permission-required",publicationStatus:"needs-review",contentRights:"review-required"}))];
 const supplement=[...json("jamb-new/accounts/JAMB.json"),...english,...json("ng-compiled/samples.json").filter(q=>q.exam==="JAMB")];
 // Append restored items to preserve the original order of existing practice papers.
 const rows=[...initial.filter(q=>!figures[q.id]),...initial.filter(q=>figures[q.id]),...supplement].filter(q=>openYear(q.year)).map(q=>{
   const figure=figures[q.id],check=checks.get(q.id);
   const passage=q.subject==="Use of English"&&q.year===2023&&Number(q.id.split("-q")[1])>=93?context:q.passage;
   const issues=(q.issues||[]).filter(i=>!figure||i!=="check-figure-or-context");
   if(q.id.startsWith("ms-")&&!passage&&!q.instruction&&/\b(?:passage|above|below|diagram|figure|extract|map|underlined|illustration|graph shown)\b/i.test(q.question))issues.push("check-context");
   if(figure&&(!figure.svg.startsWith("<svg ")||!figure.alt))issues.push("missing-image");
   return {...q,passage,issues,check,...(figure?{image:"data:image/svg+xml;base64,"+Buffer.from(figure.svg).toString("base64"),imageAlt:figure.alt}:{})};
 });
 const additions=includeGaps?json("jamb-fill/accepted.json",{rows:[],images:{}}):{rows:[]};
 const added=additions.rows.map(q=>({...q,image:q.imageKey?additions.images[q.imageKey]:undefined}));
 return [...byYear(reviewRows([...rows,...added])).values()].flatMap(groups=>[...groups.values()].flat());
}
