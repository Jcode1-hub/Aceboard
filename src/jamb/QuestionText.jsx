import React,{lazy,Suspense} from "react";

const Formula=lazy(()=>import("./Formula.jsx"));
export function Text({value=""}){
 return value.replace(/\\\(([\s\S]*?)\\\)/g,(_,tex)=>"$"+tex+"$").split(/(\$[^$]+\$|\[[^\]]+\]|\*[^*]+\*|[\^_]\{[^{}]+\})/g).map((t,i)=>{
   if(i%2===0)return t;
   if(t[0]==="^")return <sup key={i}>{t.slice(2,-1)}</sup>;
   if(t[0]==="_")return <sub key={i}>{t.slice(2,-1)}</sub>;
   if(t[0]==="$")return <Suspense key={i} fallback={t}><Formula value={t.slice(1,-1)}/></Suspense>;
   return t[0]==="["?<u key={i}>{t.slice(1,-1)}</u>:<em key={i}>{t.slice(1,-1)}</em>;
 });
}

export function Diagram({question}){
 const [zoom,setZoom]=React.useState(false);
 if(!question.image)return null;
 return <button type="button" className="jamb-diagram" aria-expanded={zoom} onClick={()=>setZoom(!zoom)}>
  <img src={question.image} alt={question.imageAlt||"Question diagram"}/>
  <span>{zoom?"Fit diagram":"Enlarge diagram"}</span>
 </button>
}
