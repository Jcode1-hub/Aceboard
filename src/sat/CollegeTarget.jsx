import React,{useState} from "react";
import {matchColleges,satColleges} from "./collegeTargets.js";
import {t} from "../website/language.js";
import "./collegeTarget.css";

export default function CollegeTarget({selected,onSelect,target,onTarget}){
  const [query,type]=useState("");
  const school=satColleges.find(item=>item.id===selected);
  const matches=matchColleges(query);
  const title=t("See what your university looks for","Consulte les critères de ton université","Consulta los criterios de tu universidad");
  return <div className="college-target">
    <strong><svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M2 8 12 3l10 5H2Zm3 3v7m5-7v7m4-7v7m5-7v7M2 21h20"/></svg>{title}</strong>
    <input type="search" aria-label={title} placeholder={t("Search a university","Chercher une université","Buscar universidad")} value={query} onChange={e=>type(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();if(query.trim()&&matches.length===1){onSelect(matches[0].id);type("")}}}}/>
    {(!school||query.trim())&&<div className="school-matches">
      {matches.map(c=><button type="button" key={c.id} onClick={()=>{onSelect(c.id);type("")}}>{c.name} <span>＋</span></button>)}
      {!matches.length&&<small>{t("No match yet. You can set a goal without a school.","Tu peux choisir un objectif sans université.","Puedes elegir tu meta sin universidad.")}</small>}
    </div>}
    {school&&<div className="chosen-school" key={school.id}>
      <div><b>{school.name}</b><button type="button" aria-label={t("Remove university","Retirer","Quitar")} onClick={()=>onSelect(null)}>×</button></div>
      {school.label?<><small>{school.label}</small>
        <p>{school.range?"SAT "+school.range.join("–"):school.sections}</p>
        <small>{school.note||t("Historical scores, not a minimum.","Résultats historiques, sans seuil minimum implicite.","Datos históricos, no un mínimo.")}</small>
        {school.range&&<button type="button" aria-pressed={target===school.range[1]} onClick={()=>onTarget(school.range[1])}>{t("Set target to","Viser","Fijar meta en")} {school.range[1]}</button>}
      </>:<p>{t("Check the university’s SAT policy for your application year.","Consulte les exigences de ton année de candidature.","Consulta la política del SAT para tu año de solicitud.")}</p>}
      <a href={school.source} target="_blank" rel="noreferrer">{t("University source","Source universitaire","Fuente universitaria")} ↗</a>
    </div>}
  </div>
}
