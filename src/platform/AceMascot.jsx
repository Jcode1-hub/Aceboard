import React from "react";

function Face({mood}){
 if(mood==="joy")return <>
   <path stroke="#11295f" strokeWidth="5" fill="none" d="M34 68q8-14 16 0m16 0q8-14 16 0"/>
   <path fill="#12296d" d="M47 74Q58 77 70 74C68 95 49 95 47 74"/>
   <path fill="#ff8198" d="M51 84Q58 78 66 84Q59 94 51 84"/>
   <path fill="white" d="M48 74Q58 76 69 74L68 78Q58 81 49 78Z"/>
 </>;
 if(mood==="fire")return <>
   <path fill="white" d="M31 59L53 67C52 83 29 78 31 59M86 59L64 67C65 83 88 78 86 59"/>
   <path fill="#11295f" d="M40 63l10 4c1 13-13 9-10-4m37 0-10 4c-1 13 13 9 10-4"/>
   <path d="M29 56l24 10m35-10L64 66" stroke="#11295f" strokeWidth="5"/>
   <path d="M51 83q8-6 15 0" stroke="white" strokeWidth="3" fill="none"/>
 </>;
 const wink=mood==="wink",thinking=mood==="think";
 return <>
   <g className="ace-eyes">{(wink?[43]:[43,74]).map(x=><g key={x}>
    <ellipse cx={x} cy="67" rx="8" ry="11" fill="white"/>
    <ellipse cx={x+3} cy={thinking?63:68} rx="5" ry="7" fill="#11295f"/>
    <circle cx={x+4} cy={thinking?60:65} r="2" fill="white"/>
   </g>)}</g>
   {wink&&<path d="M68 69q5-9 14-5" stroke="#11295f" strokeWidth="5" fill="none"/>}
   {thinking?<><path d="M51 54q-8-6-15-1" fill="none" stroke="#173784" strokeWidth="3"/><ellipse cx="59" cy="79" rx="4" ry="5" fill="#142f78"/></>:
    <path d={wink?"M51 76Q59 88 68 74":"M54 76q5 7 10 0"} fill="none" stroke="#fff" strokeWidth="3"/>}
   {mood==="study"&&<g fill="none" stroke="#0e2561" strokeWidth="3.5">
    <circle cx="42" cy="67" r="13"/><circle cx="75" cy="67" r="13"/>
    <path d="M55 66h7m-33-2-5-2m64 2 5-2"/><path stroke="white" strokeWidth="2" d="m32 65 4-6m29 6 4-6"/>
   </g>}
 </>;
}

export default function AceMascot({className="ace-mascot",mood="smile",styleKit}){
 const {hat="Cap",glasses,skin,color}=styleKit||{};
 const palette=({Mint:["#18ad9d","#088277"],Peach:["#ff923e","#e15532"],Rose:["#fb67ac","#c43383"],Violet:["#9866fc","#583aca"]})[color]||["#3d78fa","#224cce"];
 return <svg className={className} data-ace={mood} width="60" height="63" aria-hidden="true" viewBox="0 0 120 126">
 <ellipse cx="58" cy="118" rx="31" ry="5" fill="#99b7fc" opacity=".28"/>
 <g className="ace-pose" strokeLinejoin="round" strokeLinecap="round">
 {mood==="fire"?<path d="M9 40 3 58l9-3-2 13 14-24-10 4 3-8zm102 15-7 14 8-3-2 8 10-15-8 2 4-6z" fill="#ff9928"/>:
 <path className="ace-glint" d="M8 41v14m-6-7h12m96 33v10m-5-5h10" stroke="#ffb82b" strokeWidth="4"/>}
 <path fill="#113685" d="M57 93 44 110h34L65 93z"/>
 <path fill={palette[1]} stroke="#143697" strokeWidth="3" d="M59 21Q52 34 30 53C-4 80 29 113 58 92 91 116 121 80 89 53Z"/>
 <path fill={palette[0]} d="M59 25 29 56C4 80 41 97 59 82 83 104 111 78 87 54Z"/>
 {skin==="Pilot"&&<path stroke="#caf6ff" strokeWidth="6" fill="none" d="M20 82Q3 36 59 29Q115 36 98 82M23 85l7 7m66-7-7 7"/>}
 {skin==="Comet"&&<path fill="#ffdf75" d="m60 35 4 9 10 1-8 6 2 10-8-6-8 6 2-10-8-6 10-1Z"/>}
 {skin==="Royal"&&<path fill="#ffca43" d="M21 58Q36 40 59 49Q83 40 97 58L59 26Z M38 96L59 85 80 96 59 107Z"/>}
 {skin==="Ninja"&&<path fill="#151e41" d="M23 56Q60 44 96 56L102 74Q60 84 17 74Z"/>}
 <path d="M31 81h6m44 0h6" stroke={mood==="fire"?"#ff754e":"#ff9fab"} strokeWidth="5"/>
 <Face mood={mood}/>
 {glasses==="Round"&&<g fill="none" stroke="#182445" strokeWidth="4"><circle cx="42" cy="67" r="14"/><circle cx="75" cy="67" r="14"/><path d="M56 66h5"/></g>}
 {["Shades","Square","Goggles"].includes(glasses)&&<g fill={glasses==="Shades"?"#142044":"none"} stroke={glasses==="Goggles"?"#ffe074":"#132451"} strokeWidth="4"><rect x="26" y="55" width="29" height="24" rx="7"/><rect x="62" y="55" width="29" height="24" rx="7"/><path d="M55 63h7"/><path stroke="white" strokeWidth="2" d="m31 65 5-5m31 5 5-5"/></g>}
 {hat==="Crown"&&<path d="m34 42-8-28 19 12L59 5l14 21 18-12-7 28Z" fill="#ffcb43" stroke="#e58921" strokeWidth="4"/>}
 {hat==="Halo"&&<ellipse cx="59" cy="15" rx="31" ry="9" fill="none" stroke="#ffda50" strokeWidth="7"/>}
 {hat==="Headphones"&&<g fill="#142358" stroke="#91eaff" strokeWidth="5"><path fill="none" d="M15 70Q15-10 103 42L105 70"/><rect x="8" y="58" width="16" height="30" rx="7"/><rect x="95" y="58" width="16" height="30" rx="7"/></g>}
 {hat==="Beanie"&&<g fill="#fb546c"><circle cx="59" cy="10" r="9"/><path d="M25 44Q59-22 94 44Z"/><rect x="22" y="38" width="75" height="12" rx="6" fill="#ff8996"/></g>}
 {mood==="joy"&&<g className="ace-glint" strokeWidth="5">
   <path stroke="#ff727f" d="M17 22l-3-7m93 43 10-3M8 84l-3 5"/><path stroke="#45dbc4" d="M21 39l5-6m82-19 4-7m-6 91 7 4"/>
   <path stroke="#ffce36" d="M109 33v10m-5-5h10M10 66l5 2"/>
 </g>}
 {mood==="think"&&<g className="ace-glint" stroke="#ffc439" strokeWidth="5" fill="none"><path d="M98 18c0-11 18-10 16 0-1 6-8 5-8 11m0 8v.3"/></g>}
 {mood==="study"&&<g stroke="#173477" strokeWidth="2">
   <path fill="#8cd6ff" d="M32 90q15-4 27 4 12-8 27-4v20q-14-4-27 3-13-7-27-3Z"/>
   <path fill="white" d="M35 86q14-2 24 5 10-7 24-5v18q-13-1-24 5-11-6-24-5Z"/><path d="M59 92v17"/>
   <path stroke="#8aadf2" d="m41 92 12 3m-12 2 12 3m12-5 12-3m-12 8 12-3"/>
 </g>}
 {hat==="Cap"&&<g transform="rotate(-12 55 25)"><path d="M34 22h48v22q-22-8-48 0z" fill="#0a2256"/><path d="m12 22 46-17 45 17-45 16z" fill="#193c85" stroke="#11234e" strokeWidth="3"/><path d="M58 21h37v25l-3 7h6l-3-7" fill="none" stroke="#ffbf31" strokeWidth="4"/></g>}</g></svg>
}
