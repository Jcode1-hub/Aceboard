import React,{useState} from "react";
import {decks,words,shuffled,markWord} from "./words.js";

const modes=[
  ["new","New words","Meet a word for the first time.","M12 1Q12 12 1 12Q12 12 12 23Q12 12 23 12Q12 12 12 1M20 1V7M17 4H23"],
  ["seen","From practice","Revisit words from your completed sets.","M12 5Q8 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q17 2 12 5V21"],
  ["hard","Try again","Work on cards you missed.","M4 11a8 8 0 1 1 2 7M4 5v6h6M12 8v5l3 2"]
];
export default function Vocabulary({study,history,bank,save,open}){
  const ratings=study.words||{};
  const groups=decks(history,bank,ratings);
  const [round,setRound]=useState(null);
  const [choice,pick]=useState(null);
  function next(queue,correct=0){
    pick(null);
    const [card,...later]=queue;
    if(!card){setRound({correct});return}
    const others=shuffled(words.filter(w=>w!==card)).slice(0,3);
    setRound({card,later,options:shuffled([card,...others]),correct});
  }
  function start(list){
    next(shuffled(list).slice(0,5));
    window.scrollTo(0,0);
  }
  if(round){
    const {card,later,options,correct}=round;
    return <div className="word-session">
      <button onClick={()=>setRound(null)}>← Vocabulary</button>
      {!card?<><h1>Set complete</h1><p>{correct} correct in this set. Missed words are saved in Try again.</p>
        <button className="solid" onClick={()=>setRound(null)}>Back to words →</button></>:<div key={card.word} className="word-face">
        <small>Choose the closest meaning · {later.length+1} left</small>
        <h1><em>{card.word}</em></h1>
        <p>{card.example}</p>
        {options.map((item,i)=><button className="word-option" key={item.word}
          aria-disabled={!!choice} data-state={choice?(item===card?"right":item===choice?"wrong":""):""}
          onClick={()=>{
            if(choice)return;
            pick(item);
            save({...study,words:markWord(ratings,card.word,item===card)},true);
          }}><b>{"ABCD"[i]}</b>{item.meaning}</button>)}
        {choice&&<div role="status"><p><strong>{choice===card?"Correct.":"Try this one again later."}</strong> {card.word} means {card.meaning}.</p>
        <button className="solid" onClick={()=>next(later,correct+Number(choice===card))}>{later.length?"Next word →":"Finish set"}</button></div>}
      </div>}
    </div>
  }
  const tried=words.filter(w=>ratings[w.word]);
  return <>
    <div className="welcome"><div><div className="kicker">SAT · Reading and Writing</div><h1>Vocabulary</h1>
      <p>{tried.length} of {words.length} words practised · Up to five per set</p></div><img width="86" alt="" src="/ace.webp"/></div>
    <div className="word-decks">{modes.map(([id,title,description,path])=><button key={id} disabled={!groups[id].length} onClick={()=>start(groups[id])}>
      <span><svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={path}/></svg>{groups[id].length}</span>
      <b>{title}</b><small>{description}</small>
    </button>)}</div>
    <div className="line"><button onClick={()=>open("word")}>Study words in context →</button>
      <button onClick={()=>start(words)}>Mixed set</button></div>
    <h2>Your words</h2>
    {!tried.length&&<p>Answer a card to save the word, its meaning and your accuracy here.</p>}
    {tried.map(item=><details key={item.word}><summary>{item.word} · {ratings[item.word].correct}/{ratings[item.word].tries} correct</summary>
      <b>{item.meaning}</b><p>{item.example}</p><button onClick={()=>start([item])}>Practise again</button></details>)}
  </>
}
