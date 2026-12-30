import React from "react";

export default function AceMascot({className="ace-mascot"}){
 return <svg className={className} width="60" height="63" aria-hidden="true" viewBox="0 0 120 126">
 <ellipse cx="58" cy="118" rx="31" ry="5" fill="#99b7fc" opacity=".28"/>
 <g strokeLinejoin="round" strokeLinecap="round">
 <path d="M8 41v14m-7-7h14m88 33v10m-5-5h10" stroke="#ffb82b" strokeWidth="4"/>
 <path fill="#113685" d="M57 93 44 110h34L65 93z"/>
 <path fill="#224cce" stroke="#143697" strokeWidth="3" d="M59 21Q52 34 30 53C-4 80 29 113 58 92 91 116 121 80 89 53Z"/>
 <path fill="#3d78fa" d="M59 25 29 56C4 80 41 97 59 82 83 104 111 78 87 54Z"/>
 <ellipse cx="43" cy="67" rx="8" ry="11" fill="white"/><ellipse cx="74" cy="67" rx="8" ry="11" fill="white"/>
 {[46,77].map(x=><g key={x}><ellipse cx={x} cy="68" rx="5" ry="7" fill="#11295f"/><circle cx={x+1} cy="65" r="2" fill="white"/></g>)}
 <path d="M54 76q5 7 10 0" fill="none" stroke="#fff" strokeWidth="3"/>
 <path d="M31 80h6m44 0h6" stroke="#ff9fab" strokeWidth="5"/>
 <g transform="rotate(-12 55 25)"><path d="M34 22h48v22q-22-8-48 0z" fill="#0a2256"/><path d="m12 22 46-17 45 17-45 16z" fill="#193c85" stroke="#11234e" strokeWidth="3"/><path d="M58 21h37v25l-3 7h6l-3-7" fill="none" stroke="#ffbf31" strokeWidth="4"/></g></g></svg>
}
