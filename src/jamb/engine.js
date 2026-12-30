export const english="Use of English";
export const openYear=y=>Number.isInteger(Number(y))&&Number(y)>=2016&&Number(y)<=2026;
export const streams={Science:[english,"Biology","Chemistry","Physics"],Arts:[english,"Government","Literature in English","Economics"]};
export const short=s=>s===english?"English":s==="Literature in English"?"Literature":s;
export const clock=s=>[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,"0")).join(":");

export function assemble(pool,subjects){
 if(subjects.length!==4||!subjects.includes(english)||new Set(subjects).size!==4)return [];
 const order=[english,...subjects.filter(s=>s!==english)];
 const papers=[];
 for(const year of [...new Set(pool.map(q=>Number(q.year)).filter(openYear))].sort((a,b)=>b-a)){
   const seen=new Set(),ids=new Set(),items=[];
   for(const subject of order){
     let left=subject===english?60:40;
     for(const q of pool){
       if(Number(q.year)!==year||q.subject!==subject||!q.id||ids.has(q.id)||!q.question?.trim()||q.options?.length!==4||
         q.options.some(o=>!o?.trim())||new Set(q.options).size!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3)continue;
       const key=subject+":"+q.question.replace(/\s+/g," ").trim().toLowerCase();
       if(seen.has(key))continue;
       seen.add(key);ids.add(q.id);items.push(q);
       if(!--left)break;
     }
     if(left)break;
   }
   if(items.length===180)papers.push({year,items,subjects:order});
 }
 return papers;
}

export function summarize(session,items){
 const rows=items.map((q,i)=>({...q,index:i,chosen:session.answers[i],correct:session.answers[i]===q.answer,seconds:Math.round((session.times[i]||0)/1000),flag:session.flags[i]}));
 function stats(name,group){
   const correct=group.filter(r=>r.correct).length, total=group.length;
   const skipped=group.filter(r=>r.chosen==null).length;
   return {name,total,correct,skipped,wrong:total-correct-skipped,score:Math.round(100*correct/total),seconds:group.reduce((n,r)=>n+r.seconds,0)};
 }
 const groupBy=key=>[...new Set(rows.map(key))].map(name=>stats(name,rows.filter(r=>key(r)===name)));
 const subjects=groupBy(r=>r.subject);
 const topics=subjects.flatMap(subject=>{
   const groups=new Map();
   for(const row of rows){
     if(row.subject!==subject.name)continue;
     const topic=row.topic||"General";
     if(!groups.has(topic))groups.set(topic,[]);
     groups.get(topic).push(row);
   }
   return [...groups].map(([topic,group])=>({...stats(subject.name+" · "+topic,group),topic,subject:subject.name}))
    .sort((a,b)=>a.score-b.score||b.total-a.total||a.topic.localeCompare(b.topic));
 });
 return {rows,subjects,topics,total:stats("All",rows),score:subjects.reduce((sum,r)=>sum+r.score,0)};
}
export function startSession(items,now=Date.now(),practice=false,settings={}){
 const mode=settings.mode||"Practice";
 const duration=mode==="Study"?null:settings.duration??(practice?items.length*40:7200);
 const order=settings.shuffleOptions?items.map(()=>shuffle([0,1,2,3])):null;
 return {year:items[0].year,ids:items.map(q=>q.id),practice,mode,order,start:now,end:duration===null?null:now+duration*1000,duration,answers:{},times:{},flags:{},index:0};
}

export function shuffle(values){
 const a=[...values];
 for(let i=a.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
export function byYear(pool){
 const years=new Map(),ids=new Set(),prompts=new Set();
 for(const q of pool){
   const year=Number(q.year);
   if(!openYear(year)||!q.subject||!q.id||ids.has(q.id)||!q.question?.trim()||
      q.options?.length!==4||q.options.some(o=>typeof o!=="string"||!o.trim())||new Set(q.options).size!==4||
      !Number.isInteger(q.answer)||q.answer<0||q.answer>3)continue;
   const key=[year,q.subject,q.question.trim().replace(/\s+/g," ").toLowerCase()].join(":");
   if(prompts.has(key))continue;
   prompts.add(key);ids.add(q.id);
   if(!years.has(year))years.set(year,new Map());
   const groups=years.get(year);
   if(!groups.has(q.subject))groups.set(q.subject,[]);
   groups.get(q.subject).push(q);
 }
 return new Map([...years].sort(([a],[b])=>b-a));
}
export function fullLength(items){
 const subjects=[...new Set(items.map(q=>q.subject))];
 return subjects.length===4&&subjects.includes(english)&&subjects.every(s=>
   items.filter(q=>q.subject===s).length===(s===english?60:40));
}
export function pause(s,now){
 return {...s,pausedAt:now};
}
export function resumeSession(s,now){
 if(s.pausedAt==null)return s;
 const gap=Math.max(0,now-s.pausedAt);
 return {...s,pausedAt:null,pausedMs:(s.pausedMs||0)+gap,end:s.end==null?null:s.end+gap};
}
export function elapsed(s){
 return Math.max(0,Math.round((s.submitted-s.start-(s.pausedMs||0))/1000));
}
export function distribution(values){
 if(!values.length)return {};
 const sorted=[...values].sort((a,b)=>a-b),n=values.length;
 const counts=new Map();
 for(const v of sorted)counts.set(v,(counts.get(v)||0)+1);
 const frequency=Math.max(...counts.values());
 const modes=[...counts.keys()].filter(v=>counts.get(v)===frequency);
 return {Attempts:n,Highest:sorted[n-1],Lowest:sorted[0],Mean:Math.round(values.reduce((a,b)=>a+b,0)*10/n)/10,
   Median:(sorted[Math.floor((n-1)/2)]+sorted[Math.floor(n/2)])/2,Mode:frequency===1?"—":modes.join(", ")};
}
export function orderedItems(s,lookup){
 return s.ids.map((id,i)=>{
   const q=lookup.get(id),order=s.order?.[i];
   return order?{...q,options:order.map(j=>q.options[j]),answer:order.indexOf(q.answer)}:q;
 });
}

export function retryQueue(rows,mastered=new Set()){
 const missed=rows.filter(r=>!r.correct&&!mastered.has(r.id));
 return [...missed.filter(r=>r.chosen!=null),...missed.filter(r=>r.chosen==null)];
}
