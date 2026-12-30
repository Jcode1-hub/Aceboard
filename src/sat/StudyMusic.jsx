import React,{createContext,useContext,useEffect,useRef,useState} from "react";
import "./studyMusic.css";

const Music=createContext(null);
const tracks={still:"Still Waters · Piano",dusk:"Dusk · Strings"};
function restore(key){
 try{
   const {track,volume}=JSON.parse(localStorage.getItem(key));
   if(Object.hasOwn(tracks,track)&&Number.isFinite(volume)&&volume>=0&&volume<=100)return {track,volume};
 }catch{}
 return {track:"still",volume:30};
}

export function MusicProvider({uid,children}){
 const key="aceboard.music:"+uid;
 const [{track,volume},set]=useState(()=>restore(key));
 const [playing,play]=useState(false),[error,warn]=useState(false);
 const player=useRef(null);
 useEffect(()=>()=>{const p=player.current;if(p){p.audio.pause();p.audio.removeAttribute("src");p.audio.load();p.context?.close();player.current=null}},[]);
 function level(p,value){
   if(p.gain)p.gain.gain.setTargetAtTime(value/100,p.context.currentTime,.06);
   else p.audio.volume=value/100;
 }
 function change(values){
   const next={track,volume,...values};set(next);
   try{localStorage.setItem(key,JSON.stringify(next))}catch{}
   if(player.current)level(player.current,next.volume);
   if(values.track&&playing)start(next.track);
 }
 function start(id){
   warn(false);
   if(!player.current){
     const audio=new Audio();
     audio.loop=true;
     const p={audio};
     player.current=p;
     try{
       const ctx=new (window.AudioContext||window.webkitAudioContext)();
       const gain=ctx.createGain();
       gain.gain.value=0;
       ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination);
       Object.assign(p,{context:ctx,gain});
     }catch{/* Some browsers use native audio volume. */}
     audio.onplaying=()=>play(true);
     audio.onpause=()=>play(false);
     audio.onerror=()=>{if(audio.hasAttribute("src")){play(false);warn(true)}};
   }
   const p=player.current;
   if(p.id!==id){p.id=id;p.audio.src="/audio/"+id+".mp3"}
   p.context?.resume().catch(()=>warn(true));
   level(p,volume);
   p.audio.play().catch(err=>{if(err.name!=="AbortError"){play(false);warn(true)}});
 }
 function toggle(){if(playing)player.current?.audio.pause();else start(track)}
 return <Music.Provider value={{track,volume,change,playing,toggle,error}}>{children}</Music.Provider>
}

export function MusicControl({compact=false}){
 const music=useContext(Music);
 if(!music)return null;
 const {track,volume,change,playing,toggle,error}=music;
 const title=playing?"Pause music":"Play music";
 if(compact)return <button type="button" className="music-mini" aria-label={title} title={title} onClick={toggle}>
   <svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d={playing?"M4 3h4v14H4zM12 3h4v14h-4z":"M8 4l9-2v11a3 3 0 1 1-2-3V6L10 7v8a3 3 0 1 1-2-3z"}/></svg>
   <span>{title}</span></button>;
 return <section className="music-panel">
   <h3>Background music</h3>
   <div><select aria-label="Study music" value={track} onChange={e=>change({track:e.target.value})}>
   {Object.entries(tracks).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>
   <button type="button" onClick={toggle}>{title}</button></div>
   <label>Volume<input aria-label="Music volume" type="range" min="0" max="100" value={volume} onChange={e=>change({volume:Number(e.target.value)})}/><output>{volume}%</output></label>
   <small role="status">{error?"Music unavailable. Check your connection and try again.":playing?"Playing across your workspace":"Press play when you’re ready. Music settings save on this device."}</small>
 </section>
}
