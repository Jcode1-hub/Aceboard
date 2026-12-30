// Independent AceBoard study cards. Encountered words come only from submitted work.
export const words=[
  ["robust","reliable even under difficult conditions","The model remained robust when researchers removed half the observations."],
  ["gauge","estimate the extent of something","To gauge interest, the librarian counted requests for a second session."],
  ["deceptive","likely to give a false impression","The map was deceptive because its scale changed at the city limits."],
  ["qualify","limit the scope of a claim","The author used the phrase ‘in most cases’ to qualify her conclusion."],
  ["conspicuous","easy to notice","A single red tile was conspicuous against the white wall."],
  ["clarified","made easier to understand","A diagram clarified how the gears transferred force."],
  ["limited","restricted in size or extent","Without a control group, the study had limited explanatory power."],
  ["reassess","evaluate again in light of new evidence","A newly discovered letter led historians to reassess the poet’s motives."],
  ["impede","slow or obstruct progress","Narrow doorways impede the flow of visitors."],
  ["corroborate","support with independent evidence","Tree rings corroborate the account of a long drought."],
  ["tentative","open to revision","The team offered a tentative date until the venue could confirm."],
  ["novel","new and unusual","The engineer devised a novel way to filter salt from water."],
  ["mitigate","reduce the severity of a problem","Shaded paths mitigate the effects of extreme heat."],
  ["ambiguous","open to more than one interpretation","The ending was ambiguous, leaving readers unsure whether the letter arrived."],
  ["pervasive","present throughout much of an area or group","The smell of smoke was pervasive, reaching even the sealed rooms."],
  ["refute","show that a claim is false","One counterexample can refute a universal claim."],
  ["pragmatic","guided by what works in practice","Repairing the roof first was a pragmatic response to the approaching rains."],
  ["disparate","fundamentally different in kind","The exhibit brings together disparate media, from sound to carved stone."],
  ["sparse","thinly spread out","At high elevation the trees were sparse, with wide gaps between them."],
  ["elicit","draw out a response","Open questions often elicit longer answers."],
  ["coherent","connected in a clear and logical way","The final chapter ties the observations into a coherent account."],
  ["inadvertent","unintentional","The omission was inadvertent, caused by a printing error."],
  ["scrutinize","examine closely for details","Two editors scrutinize each table for inconsistencies."],
  ["reconcile","show how apparent contradictions can fit together","The historian could reconcile the two dates once she identified the different calendars."],
].map(([word,meaning,example])=>({word,meaning,example}));

export function decks(history,bank,ratings){
  const seen=new Set();
  for(const attempt of history)for(const id of attempt.questionIds){
    const q=bank.get(id);
    if(q?.lessonId==="word"&&attempt.responses[id]!=null)seen.add(q.options[q.answer].toLowerCase());
  }
  return {
    new:words.filter(w=>!ratings[w.word]&&!seen.has(w.word)),
    seen:words.filter(w=>seen.has(w.word)),
    hard:words.filter(w=>ratings[w.word]?.missed),
    all:words
  };
}
export function markWord(ratings,word,correct){
  const old=ratings[word];
  return {...ratings,[word]:{tries:(old?.tries||0)+1,correct:(old?.correct||0)+Number(correct),missed:!correct}};
}
export function shuffled(list){
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
