import React,{useContext} from "react";
import {Look} from "../platform/aceLook.js";
import Ace from "../platform/AceMascot.jsx";
export {Look};

const characters = {
  Fox: ["#fff0d7","#ee743f", "M11 30 10 8 28 18h8L54 8l-1 22Q55 47 32 56 9 47 11 30"],
  Cat: ["#e5deff","#7960bd", "M9 35 12 10 25 19Q32 17 39 19L52 10 55 35C58 61 6 61 9 35"],
  Bear: ["#fce1d8","#ad6346", "M14 24C-2 14 20 3 24 17Q32 15 40 17C44 3 66 14 50 24 66 66 -2 66 14 24"],
  Owl: ["#d2ebff","#3463be","M9 12 22 18Q32 14 42 18L55 12 54 33Q54 55 32 56 10 55 10 33Z"],
  Frog: ["#ddf6d6","#4bad83","M7 37Q7 30 12 25C10 10 25 8 29 19H35C39 8 54 10 52 25Q57 30 57 37C57 61 7 61 7 37"],
};
const choices = ["Default","Ace",...Object.keys(characters)];

export function Avatar({id,photo,name}) {
  const kit=useContext(Look);
  if(id==="Custom")return <span className="profile-face kit-face" data-bg={kit.bg} data-border={kit.border} data-effect={kit.effect}><Ace styleKit={kit} mood={kit.eyes}/></span>;
  const character = Object.hasOwn(characters,id) && characters[id];
  if (id==="Ace") return <span className="profile-face kit-face"><Ace styleKit={{}}/></span>;
  if (!character) return photo ? <img className="profile-face" src={photo} alt=""/> :
    <span className="profile-face initial" aria-hidden="true">{name.slice(0,1).toUpperCase()}</span>;
  const [sky,coat,shape] = character;
  const eyeY = id==="Frog"?23:32;
  return <svg className="profile-face" aria-hidden="true" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="32" fill={sky}/>
    <path d={shape} fill={coat}/>
    {id==="Fox" && <path fill="#fff3df" d="M11 32Q24 34 32 44 40 34 53 32 52 49 32 56 12 49 11 32"/>}
    {id==="Bear" && <ellipse cx="32" cy="43" rx="12" ry="9" fill="#fbd9b7"/>}
    {[22,42].map(x=><g key={x}>
      {["Owl","Frog"].includes(id)&&<circle cx={x} cy={eyeY} r={id==="Owl"?10:7} fill="white"/>}
      <circle cx={x} cy={eyeY} r="4" fill="#171833"/>
      <circle cx={x-1} cy={eyeY-1} r="1.3" fill="white"/>
    </g>)}
    {id==="Owl"?<path fill="#ffcb56" d="M27 40h10l-5 7z"/>:id==="Frog"?
      <path fill="none" stroke="#174137" strokeWidth="2.5" strokeLinecap="round" d="M22 38q10 10 20 0"/>:
      <path fill="#171833" d="M27 39Q32 36 37 39Q32 48 27 39"/>}
    {id==="Cat"&&<path d="m16 40-12-2m12 6L5 46m43-6 12-2m-12 6 11 2" stroke="#422966" strokeWidth="2"/>}
  </svg>;
}

export function AvatarPicker({profile,user,onSelect,children}) {
  const id=profile.avatar==="Custom"||choices.includes(profile.avatar)?profile.avatar:"Default";
  const face={name:profile.name?.trim()||user.displayName||"Student",photo:user.photoURL};
  return <>
    <div className="profile-identity">
      <Avatar id={id} {...face}/>
      <div>{children}</div>
    </div>
    <small id="avatar-label">Or choose an avatar</small>
    <div role="group" aria-labelledby="avatar-label" className="face-options">
      {choices.map(choice=><button type="button" key={choice} aria-label={choice} title={choice} aria-pressed={choice===id}
        onClick={()=>onSelect(choice)}><Avatar id={choice} {...face}/></button>)}
    </div>
  </>;
}
