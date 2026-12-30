import AceMascot from "./AceMascot.jsx";
import React, { useEffect, useRef, useState } from "react";
import { offlineCards, parseCards } from "./studyTools.js";
import "./studyTools.css";

export async function request(exam, message, image, onText) {
  const result = await fetch("/api/aceai", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({message,stream:!!onText,context:"The active exam is " + exam + ". Focus on this exam.",image})
  });
  if (!result.ok) throw Error("Unavailable");
  if(onText && result.headers.get("content-type")?.includes("text/event-stream")){
    const reader=result.body.getReader(), decoder=new TextDecoder();
    let pending="",text="",finished=false;
    for(;;){
      const {value,done}=await reader.read();
      pending+=decoder.decode(value,{stream:!done});
      const lines=pending.split("\n");
      pending=done?"":lines.pop();
      for(const line of lines){
        if(!line.startsWith("data:"))continue;
        const candidate=JSON.parse(line.slice(5)).candidates?.[0];
        for(const part of candidate?.content?.parts||[])if(!part.thought&&part.text)text+=part.text;
        if(candidate?.finishReason)finished=true;
      }
      if(text)onText(text);
      if(done)break;
    }
    if(!text.trim()||!finished)throw Error("Incomplete answer");
    return text;
  }
  const {reply, imageAccepted} = await result.json();
  if (!reply?.trim() || (image && !imageAccepted)) throw Error("Unavailable");
  return reply;
}

async function screenshot(file) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 10000000) throw Error();
  const bitmap = await createImageBitmap(file);
  const ratio = Math.min(1,1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * ratio);
  canvas.height = Math.round(bitmap.height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
  bitmap.close();
  const image = canvas.toDataURL("image/jpeg",0.86);
  if (image.length > 3000000) throw Error();
  return image;
}

export function Coach({exam, go}) {
  const [draft, edit] = useState("");
  const [messages, set] = useState([]);
  const [partial,write]=useState("");
  const [busy, wait] = useState(false);
  const [image, attach] = useState("");
  const [error, warn] = useState("");
  const end = useRef(null);
  useEffect(() => {if (messages.length) end.current?.scrollIntoView({block:"nearest"})}, [messages]);
  async function pick(file) {
    if (!file || busy) return;
    warn(""); wait(true); attach("");
    try {attach(await screenshot(file))}
    catch {warn("Choose a smaller PNG, JPEG or WebP under 10 MB.")}
    finally {wait(false)}
  }
  async function send(e) {
    e.preventDefault();
    if (busy || !(draft.trim() || image)) return;
    const question = draft.trim() || "Walk me through the question in this image.";
    const context = messages.slice(-3).map(m => "Student: "+m.question+"\nCoach: "+m.reply).join("\n").slice(-4800);
    wait(true); warn("");
    try {
      const reply = await request(exam, context + "\nStudent: " + question, image || undefined,write);
      set([...messages,{question,reply}]); edit(""); attach("");
    } catch {warn("Ace AI couldn't respond. Check your connection and try again. Your draft is still here.")}
    finally {wait(false);write("")}
  }
  return <section className="ace-help">
    <div className="line"><AceMascot mood={busy?"think":messages.length?"study":"wink"}/><b>Ace AI · {exam}</b>
      <button onClick={() => go("cards")}>Flashcards →</button></div>
    {!messages.length && <><h2>Where did you get stuck?</h2><p>Ask about a step or paste a screenshot. Remove personal details before sending to the AI service.</p></>}
    <div aria-live="polite">{messages.map((m,i) => <div key={i}><p className="student-note">{m.question}</p><p>{m.reply}</p></div>)}</div>
    {partial&&<p aria-busy="true">{partial}</p>}
    <form onSubmit={send} onPaste={e=>{const file=e.clipboardData.files[0];if(file){e.preventDefault();pick(file)}}}>
      {image && <div className="line"><img className="ace-shot" src={image} alt="Attached question"/><button type="button" disabled={busy} onClick={()=>attach("")}>Remove</button></div>}
      <textarea aria-label="Ask Ace AI" maxLength={3000} disabled={busy} value={draft} onChange={e=>edit(e.target.value)} placeholder={"Ask about "+exam+"…"}/>
      <div className="line"><label className="attach-file">＋ Photo<input disabled={busy} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{pick(e.target.files[0]);e.target.value=""}}/></label>
        <button className="solid" disabled={busy || (!draft.trim() && !image)}>{busy?"Working…":"Send ↑"}</button></div>
      {error && <p role="alert">{error}</p>}<div ref={end}/>
    </form>
  </section>;
}

export function AceButton({exam,go}) {
  const dialog = useRef(null);
  const [mounted,show] = useState(false);
  return <div className="public-site study ace-float">
    <button className="ace-launch" aria-label="Ask Ace AI" onClick={()=>{show(true);dialog.current.showModal()}}><AceMascot mood="wink"/></button>
    <dialog aria-label="Ace AI" ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <div className="study-inner"><button className="ace-close" aria-label="Close Ace AI" onClick={()=>dialog.current.close()}>×</button>
      {mounted && <Coach exam={exam} go={id=>{dialog.current.close();go(id)}}/>}</div>
    </dialog>
  </div>;
}

function fresh(cards, queue = cards.map((_, i) => i)) {
  return { cards, queue, roundSize:queue.length, again:[] };
}

export function Cards({uid,exam,readPdf}) {
  const key = "aceboard:cards:1:"+uid+":"+exam;
  const [deck,set] = useState(()=>{
    try {
      const old=JSON.parse(localStorage.getItem(key));
      if (old && parseCards(JSON.stringify(old.cards)).length && [...old.queue,...old.again].every(i=>old.cards[i])) return old;
    } catch { /* Start with an empty editor. */ }
    return null;
  });
  const [editing,edit]=useState(!deck);
  const [answer,flip]=useState(false);
  const [notes,type]=useState("");
  const [busy,wait]=useState(false);
  const [error,warn]=useState("");
  const [storage,notice]=useState("");
  const card=deck?.cards[deck.queue[0]];
  const roundSize=deck?.roundSize ?? deck?.cards.length;
  function save(value) {
    set(value); flip(false); warn(""); notice("");
    try {if(value)localStorage.setItem(key,JSON.stringify(value));else localStorage.removeItem(key)}
    catch {notice("Device storage unavailable. Changes only last in this tab.")}
  }
  function grade(again) {
    save({...deck,queue:deck.queue.slice(1),again:again?[...deck.again,deck.queue[0]]:deck.again});
  }
  async function create(ai) {
    wait(true); warn("");
    try {
      const raw = ai ? await request(exam,'Make eight study flashcards from these notes. Return only a JSON array of {"q":"question","a":"answer"} objects. Notes:\n'+notes) :
        JSON.stringify(notes.trim().split(/\n+/).map(line=>{
          const [q,...a]=line.split("::");return {q,a:a.join("::")};
        }));
      const cards=parseCards(raw);
      if(deck && !confirm("Replace the current "+exam+" deck and its review progress?"))return;
      save(fresh(cards)); edit(false); type("");
    } catch {warn(ai?"Couldn’t generate cards. Try again or enter the cards yourself.":"Enter up to 30 distinct questions, one Question :: Answer per line.")}
    finally {wait(false)}
  }
  function download() {
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([offlineCards(exam,deck.cards)],{type:"text/html"}));
    link.download="AceBoard-"+exam+"-revision.html"; link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),10000);
  }
  return <section className="ace-help">
    <p className="kicker">{exam} · Revision</p><h1>Flashcards</h1>
    {editing ? <>
      <label>Study notes or your own cards<textarea maxLength={4800} disabled={busy} value={notes} onChange={e=>type(e.target.value)} placeholder="Paste notes for Ace AI, or type one Question :: Answer per line."/></label>
      <div className="line"><button className="solid" disabled={busy||!notes.trim()} onClick={()=>create(false)}>Use my cards</button>
      <button disabled={busy||!notes.trim()} onClick={()=>create(true)}>Generate with Ace AI</button>
      <label className="attach-file">Read PDF<input type="file" accept="application/pdf" disabled={busy} onChange={async e=>{
        const file=e.target.files[0];e.target.value="";if(!file)return;
        wait(true);warn("");
        try{type(await readPdf(file))}catch{warn("Couldn't extract text. Try a text-based PDF or paste notes.")}
        finally{wait(false)}
      }}/></label>
      {deck && <button disabled={busy} onClick={()=>{warn("");edit(false)}}>Cancel</button>}</div>
      <small>{busy?"Working…":"PDF text stays here until you choose Generate with Ace AI. Check generated answers against your notes."}</small>
    </> : <>
      {card ? <>
        <div className="line"><b>Card {roundSize-deck.queue.length+1} of {roundSize}</b><small>{deck.again.length} to revisit</small></div>
        <button className="recall" onClick={()=>flip(!answer)} aria-pressed={answer}>
          <small>{answer?"Answer":"Question"}</small><span key={String(answer)}>{answer?card.a:card.q}</span><small>{answer?"Show question":"Reveal answer"}</small>
        </button>
        <div className="line"><button disabled={!answer} onClick={()=>grade(true)}>Study again</button><button disabled={!answer} className="solid" onClick={()=>grade(false)}>Got it ✓</button></div>
      </> : <div className="example"><h2>{deck.again.length?deck.again.length+" to revisit":"Deck complete"}</h2>
        {deck.again.length>0&&<button className="solid" onClick={()=>save(fresh(deck.cards,deck.again))}>Review these cards →</button>}</div>}
      <div className="line">
        <button onClick={()=>save(fresh(deck.cards))}>Restart</button><button onClick={download}>Download offline copy</button>
        <button onClick={()=>edit(true)}>New deck</button>
        <button onClick={()=>{if(confirm("Remove this deck from this device?")){save(null);edit(true)}}}>Remove deck</button>
      </div><small>One deck per exam, saved in this browser. Downloads work offline without tracking progress.</small>
    </>}
    {error && <p role="alert">{error}</p>}{storage && <p role="alert">{storage}</p>}
  </section>
}
