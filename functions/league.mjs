// Shared with local review. Production standings are written only by the server.
export const tiers=["Bronze","Silver","Gold","Platinum","Diamond"];
export const advance=[7,5,4,3,0];
export const day=86400000;
export const date=t=>new Date(t).toISOString().slice(0,10);
export const monday=t=>Date.parse(date(t))-((new Date(t).getUTCDay()+6)%7)*day;
export const skills=[
 ["words","Words in context","English","Choose the closest meaning in each sentence."],
 ["linear","Linear equations","Mathematics","Isolate the unknown in one or two steps."],
 ["percent","Percentage change","Mathematics","Work backwards from a new price."],
 ["speed","Speed and distance","Physics","Move between minutes, hours and kilometres."],
 ["trade","Profit and loss","Commerce","Find profit as a percentage of cost."]
];
const sentences=[
 ["The two eyewitness accounts were consistent.","in agreement","incomplete","unusual","imaginative"],
 ["The seedlings were resilient after the storm.","quick to recover","hard to identify","unlikely to survive","easy to grow"],
 ["The team had to revise its estimate after the survey.","adjust","publish","defend","calculate for the first time"],
 ["The editor asked for a concise summary.","brief","detailed","balanced","formal"],
 ["The rain was sporadic throughout the afternoon.","intermittent","continuous","heavy","predictable"],
 ["The team’s lead was marginal.","slight","unexpected","secure","growing"],
 ["Her explanation was plausible, though unproven.","believable","misleading","certain","irrelevant"],
 ["The evidence was insufficient to settle the debate.","inadequate","false","unrelated","convincing"],
 ["She was reluctant to interrupt the lecture.","hesitant","eager","forbidden","unable"],
 ["The new route will alleviate congestion.","ease","increase","measure","cause"]
];
const shuffle=list=>{
 const a=[...list];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
};
export function questions(skill){
 const words=shuffle(sentences);
 return shuffle(Array.from({length:18},(_,i)=>i+3)).slice(0,5).map((x,i)=>{
   const a=2+Math.floor(Math.random()*8), b=5*a, base=100*x;
   let prompt,choices,why;
   if(skill==="words"){
     const [sentence,...list]=words[i],word=sentence.match(/consistent|resilient|revise|concise|sporadic|marginal|plausible|insufficient|reluctant|alleviate/)[0];
     prompt=sentence+" What does “"+word+"” mean here?";
     choices=list;why="Here “"+word+"” means “"+list[0]+"”. Try substituting that meaning in the sentence.";
   }else if(skill==="linear"){
     prompt="Solve for x.   "+a+"x + "+b+" = "+(a*x+b);
     choices=[x,x+5,x-1,x+2];why="Subtract "+b+" from both sides to get "+a+"x = "+a*x+". Divide by "+a+" to get "+x+".";
   }else if(skill==="percent"){
     prompt="A "+b+"% discount brings the price to "+x*(100-b)+". What was the original price?";
     choices=[base,base+50,base-50,base+100];why="The sale price is "+(100-b)+"% of the original. Divide "+x*(100-b)+" by "+(100-b)/100+" to get "+base+".";
   }else if(skill==="speed"){
     prompt="A cyclist travels at "+x*3+" km/h for "+a*20+" minutes. How far does the cyclist travel in km?";
     choices=[x*a,x*(a+1),x*(a-1),x*3*a];why="Time in hours is "+a*20+" ÷ 60. Multiply this by "+x*3+" km/h to get "+x*a+" km.";
   }else{
     prompt="An item bought for ₦"+base+" sells for ₦"+x*(100+b)+". What is the percentage profit on cost?";
     choices=[b,b+5,b-5,100+b];why="Profit is ₦"+x*b+". Divide by ₦"+base+" and multiply by 100 to get "+b+"%.";
   }
   const options=shuffle(choices).map(String);
   return {prompt,options,key:options.indexOf(String(choices[0])),why};
 });
}
const sortRoom=members=>Object.values(members).sort((a,b)=>b.xp-a.xp||a.at-b.at||a.alias.localeCompare(b.alias));
export async function league(store,uid,data,now=Date.now(),verified=[]){
 const {exam,action="read",skill,answers,id,goal}=data;
 if(!["SAT","JAMB","NECO","WAEC"].includes(exam))throw Error("Invalid exam");
 const today=date(now),week=date(monday(now)),path="leaguePlayers/"+uid+"/exams/"+exam;
 const player=await store.read(path)||{tier:0,xp:0,goal:5,days:{},history:[],week,weekly:0,skills:{},alias:globalThis.crypto.randomUUID()};
 let save=false,result=null,task=null,earned=0;
 const credit=player.credit??={};
 const activity=player.activity??={};
 function log(kind,total,correct){
   const stats=activity[today]??={};
   const group=stats[kind]??={total:0,correct:0};
   group.total+=total;group.correct+=correct;
   const hour=new Date(now).getUTCHours();
   const hours=player.hours??={};
   hours[hour]=(hours[hour]||0)+total;
 }
 const daily=player.daily?.date===today?player.daily:{date:today,questions:0,lessons:0,drills:0};
 function award(key,value,kind){
   const before=credit[key]||0;
   if(before>=value)return;
   earned+=value-before;
   credit[key]=value;
   if(kind)daily[kind]++;
 }
 const room=player.room?await store.read(player.room):null;
 if(player.week!==week){
   if(room){
     const rank=1+sortRoom(room.members).findIndex(m=>m.alias===player.alias);
     const promoted=rank>0&&rank<=advance[player.tier];
     player.history=[{week:player.week,rank,tier:player.tier,xp:player.weekly,promoted},...player.history].slice(0,52);
     if(promoted)player.tier++;
   }
   Object.assign(player,{room:null,weekly:0,week});save=true;
 }
 let members=player.room?room.members:{};
 if(action==="goal"){
   if(!Number.isInteger(goal)||goal<1||goal>10)throw Error("Invalid goal");
   player.goal=goal;save=true;
 }else if(action==="activity"){
   if(!verified.length)throw Error("Invalid activity");
   // Keep first responses for accuracy, including wrong answers worth zero XP.
   // Retrying a miss can earn its credit but cannot rewrite the first result.
   for(const item of verified){
     if(item.kind==="questions"&&!Object.hasOwn(credit,item.key)){
       log("questions",1,Number(item.value>0));
       credit[item.key]=0;save=true;
     }
     award(item.key,item.value,item.kind);
   }
   result={xp:earned};
   save=save||earned>0;
 }else if(action==="start"){
   if(!skills.slice(0,exam==="SAT"?3:5).some(s=>s[0]===skill))throw Error("Invalid skill");
   player.task={id:globalThis.crypto.randomUUID(),skill,items:questions(skill)};
   task={id:player.task.id,items:player.task.items.map(({prompt,options})=>({prompt,options}))};
   save=true;
 }else if(action==="submit"){
   if(id&&player.last?.id===id)result=player.last;
   else {
     const drill=player.task;
     if(!drill||id!==drill.id||!Array.isArray(answers)||answers.length!==5||!answers.every(v=>Number.isInteger(v)&&v>=0&&v<4))throw Error("Invalid attempt");
     const count=player.days[today]||0;
     const correct=drill.items.filter((q,i)=>q.key===answers[i]).length;
     log("drills",drill.items.length,correct);
     const counter=(player.drillStats??={})[drill.skill]??={total:0,correct:0};
     counter.total+=drill.items.length;counter.correct+=correct;
     if(count<10)drill.items.forEach((q,i)=>{
       // A shuffled set or a new attempt ID cannot reset a prompt's credit.
       award("d:"+q.prompt,answers[i]===q.key?4:1);
     });
     if(earned){
       daily.drills++;
       player.days[today]=count+1;
       if(count+1>=player.goal)player.goalMet=true;
     }
     player.skills[drill.skill]=(player.skills[drill.skill]||0)+1;
     player.last=result={id,correct,xp:earned,capped:count>=10,items:drill.items.map(({key,why})=>({key,why}))};
     player.task=null;save=true;
   }
 }
 if(earned){
   player.xp+=earned;player.weekly+=earned;
   player.daily=daily;
   player.activeDays??={};
   player.activeDays[today]=true;
   if(!player.room){
     const pool="leaguePools/"+[exam,week,player.tier].join("-");
     const n=(await store.read(pool))?.count||0;
     player.room="leagueRooms/"+[exam,week,player.tier,Math.floor(n/20)].join("-");
     members=(await store.read(player.room))?.members||{};
     store.write(pool,{count:n+1});
   }
   members[player.alias]={alias:player.alias,xp:player.weekly,at:now};
   store.write(player.room,{members});
 }
 if(save)store.write(path,player);
 const {tier,xp,weekly,days,history,skills:completed}=player;
 return {tier,xp,weekly,days,history,completed,week,today,daily,activeDays:player.activeDays||{},
   activity,hours:player.hours||{},drillStats:player.drillStats||{},
   solved:Object.keys(credit).filter(k=>k.startsWith("q:")&&credit[k]>0).length,
   learned:Object.keys(credit).filter(k=>k.startsWith("l:")).map(k=>k.slice(2)),
   goal:player.goal,goalMet:!!player.goalMet,task,result,
   rows:sortRoom(members).map(m=>({name:"Ace "+m.alias.slice(0,6).toUpperCase(),xp:m.xp,me:m.alias===player.alias}))};
}
