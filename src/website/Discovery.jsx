import {available} from "../exams/availability.js";
import React, { useEffect, useRef, useState } from "react";
import { EXAM_LIST, getExamConfig } from "../exams/registry.js";
import ExamPreview, { previews } from "./ExamPreview.jsx";
import { localDay, schedules, sittings } from "./examDates.js";
import { guideColleges as COLLEGES, entryPolicies } from "../collegeGuide.js";
import {t,useLanguage} from "./language.js";
import { guides } from "./guides.js";
import { Icon } from "./Navigation.jsx";
import ExamFAQ, {examPurpose} from "./ExamFAQ.jsx";

// Local design review only. Don't ship a provider's mark on the basis of
// question reuse permission.
const marks = import.meta.env.DEV ? {
  JAMB: "/src/website/marks/jamb.png",
  WAEC: "/src/website/marks/waec.png",
  NECO: "/src/website/marks/neco.png",
  IGCSE: "/src/website/marks/cambridge.svg",
  SAT: "/src/website/marks/sat.svg",
  ACT: "/src/website/marks/act.png",
  IELTS: "/src/website/marks/ielts.svg",
} : {};

function ExamMark({ id }) {
  const [failed, setFailed] = useState(false);
  if (!marks[id] || failed) return <span className="exam-mark exam-caption">{id}</span>;
  return <span className="exam-mark"><img alt="" src={marks[id]} decoding="async" onError={()=>setFailed(true)}/></span>;
}

function Schedule({exam,today}) {
  return schedules[exam.id].map(schedule=>{
    const dates = sittings(schedule,today);
    return <div className="exam-schedule" key={schedule.label}>
      <h4>{schedule.label}</h4>
      {dates.map(({start,date,countdown})=><div className="exam-sitting" key={start}>
        <span>{date}</span><span>{countdown}</span>
      </div>)}
      {!dates.length && schedule.dates && <p>No upcoming dates are listed yet.</p>}
      {schedule.note && <p>{schedule.note}</p>}
    </div>;
  });
}

function ExamCard({exam,today}) {
  const dialog = useRef(null);
  const { id, displayName, subjects } = exam;
  const schedule = schedules[id][0];
  const [next] = sittings(schedule,today);
  const preview = previews[id];
  if(!available(id))return <article className="exam-card on-hold">
    <div className="exam-name"><ExamMark id={id}/><div><h3>{displayName}</h3><p>{preview.purpose}</p></div></div>
    <strong>{t("Coming soon","Bientôt","Próximamente")}</strong>
  </article>;
  return <article className="exam-card" style={{"--tone":preview.color}} aria-labelledby={"card-"+id}>
    <div className="exam-demo"><ExamPreview id={id} compact/></div>
    <button className="exam-date" onClick={()=>dialog.current.showModal()} aria-haspopup="dialog">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 10h18M8 15h2"/>
      </svg>
      <span><b>{next ? next.date : schedule.lookup || "Dates pending"}</b>
        <small>{next ? schedule.label+" · "+next.countdown : t("View "+id+" dates","Dates "+id,"Fechas "+id)}</small></span>
      <Icon name="right" size={16}/>
    </button>
    <div className="exam-name">
      <ExamMark id={id}/><div><h3 id={"card-"+id}>{displayName}</h3><p>{preview.purpose}</p></div>
    </div>
    <a className="exam-prepare" href={"/?page="+id}>
      <span>{id} · {t("Guide","Guide","Guía")} · {subjects.length} {id==="IELTS"?t("skills","compétences","destrezas"):id==="SAT"?t("sections","sections","secciones"):t("subjects","matières","materias")}</span><Icon name="right" size={18}/>
    </a>
    <dialog ref={dialog} aria-label={displayName+" dates"}>
      <button aria-label={t("Close","Fermer","Cerrar")} className="feedback-close" onClick={()=>dialog.current.close()}><Icon name="close"/></button>
      <h3>{displayName} · {t("Test dates","Dates","Fechas")}</h3>
      <Schedule exam={exam} today={today}/>
      <p className="exam-note">{t("Confirm dates, registration deadlines and availability with your centre.","Confirme les dates, les délais et les places auprès de ton centre.","Confirma fechas, plazos y plazas con tu centro.")}</p>
      <a className="site-pill" href={"/?page="+id}>{t("View guide","Voir le guide","Ver guía")} · {id} <Icon name="right"/></a>
    </dialog>
  </article>;
}

export function ExamGuide({ exam }) {
  const {id,displayName,subjects} = exam;
  const preview = previews[id];
  const guide = guides[id];
  const chapters = [
    ["Format", guide.structure],
    ...guide.sections,
    ["Understanding your score", guide.scoring],
    ["Before test day", guide.day],
    ["A common mistake", guide.mistake],
  ];
  if(!available(id))return <section className="site-wrap"><h1>{displayName} · {t("Coming soon","Bientôt","Próximamente")}</h1><p>{examPurpose(id)}</p><a className="site-text" href="/?page=exams">{t("All exams","Examens","Exámenes")} →</a></section>;
  return <section className="site-wrap site-split exam-guide">
    <div style={{"--tone":preview.color,"--highlight":"var(--accent)"}}>
      <a className="site-text" href="/?page=exams">{t("All exams","Examens","Exámenes")} <Icon name="right"/></a>
      <h1>{displayName} <em>guide</em></h1>
      <p>{guide.format}</p>
      <ExamPreview id={id}/>
      <p className="exam-note">{t("Try the controls above. This example is unscored.","Essaie les commandes. Cet exemple en anglais n’est pas noté.","Prueba los controles. Este ejemplo en inglés no se puntúa.")}</p>
      <a className="site-pill" href={"/?page=start&exam="+id}>{t("Set up","Préparer","Preparar")} {id} <Icon name="right"/></a>
    </div>
    <article className="exam-detail">
      <span className="site-kicker">{exam.provider}</span>
      <h3>{t("How the exam works","Déroulement de l’examen","Cómo funciona el examen")}</h3>
      {chapters.map(([title,body],i)=><details key={title} open={i===0}>
        <summary>{title}<Icon name="down"/></summary><p>{body}</p>
      </details>)}
      <details><summary>{id==="IELTS"?"Skills":id==="SAT"?"Sections":"Subject guide"}<Icon name="down"/></summary>
        <ul>{subjects.map(s=><li key={s.id}>{s.name}</li>)}</ul>
        <p>Lesson availability varies by subject.</p>
      </details>
      <h4>{t("Test dates","Dates","Fechas")}</h4>
      <Schedule exam={exam} today={localDay()}/>
      <p className="exam-note">Confirm your sitting and reporting time with your centre.</p>
    </article>
  </section>;
}

const featuredExams = ["JAMB", "WAEC", "SAT", "NECO"].map(getExamConfig);

export function Exams({ featured=false }) {
  useLanguage();
  const exams = featured ? featuredExams : EXAM_LIST;
  const [today,setToday] = useState(localDay);
  useEffect(()=>{
    const timer = setInterval(()=>setToday(localDay()),60000);
    return ()=>clearInterval(timer);
  },[]);
  return <section id="exams" className="site-band">
    <div className="site-wrap">
      <div className="exam-heading">
        <h2>{t("Explore exams","Examens","Exámenes")}</h2>
        <div className="ace-stop" aria-hidden="true"/>

      </div>
      <div className="exam-grid">
        {exams.map(exam=><ExamCard key={exam.id} exam={exam} today={today}/>)}
      </div>
      {featured && <div className="exam-all">
        <span>{t("Coming soon","Bientôt","Próximamente")} · {EXAM_LIST.filter(({id})=>!available(id)).map(({id})=>id).join(" · ")}</span>
        <a className="site-pill" href="/?page=exams">{t("All exams and upcoming releases","Examens et nouveautés","Exámenes y novedades")} <Icon name="right"/></a>
      </div>}
      <ExamFAQ/>
    </div>
  </section>;
}

const countries = [...new Set(COLLEGES.map(school => school.country))].sort();
const schools = [...COLLEGES].sort((a,b)=>a.name.localeCompare(b.name));

export function Universities({full=false}) {
  useLanguage();
  const [query,setQuery] = useState("");
  const [country,setCountry] = useState(()=>{
    const value = new URLSearchParams(location.search).get("country");
    return full && countries.includes(value) ? value : "";
  });
  const [limit,setLimit] = useState(5);
  const matches = schools.filter(school => school.country===country &&
    school.name.toLowerCase().includes(query.trim().toLowerCase()));
  const countLabel = name => {
    const count = schools.filter(item => item.country === name).length;
    return count + (count === 1 ? t(" school"," établissement"," institución") : t(" schools"," établissements"," instituciones"));
  };
  const purposes = {
    testing: t("First-year testing. Check whether scores are optional for your entry year.","Première année. Vérifie si les résultats sont facultatifs pour ton année.","Primer curso. Comprueba si los resultados son opcionales para tu año."),
    secondary: t("Secondary qualification. Further study is needed for degree entry.","Diplôme secondaire. Des études supplémentaires sont nécessaires.","Título de secundaria. Se requieren estudios adicionales."),
    external: t("School results and entry exams. Check the required subject combination.","Résultats scolaires et examens d’entrée. Vérifie les matières exigées.","Resultados y pruebas de acceso. Comprueba las asignaturas exigidas."),
    english: t("Evidence of English proficiency only. Academic requirements apply separately.","Justificatif du niveau d’anglais uniquement. Les critères scolaires sont distincts.","Solo acredita el nivel de inglés. Hay requisitos académicos adicionales."),
  };
  const label = name => ({USA:t("United States","États-Unis","Estados Unidos"), UK:t("United Kingdom","Royaume-Uni","Reino Unido"),Australia:t("Australia","Australie","Australia"),Canada:t("Canada","Canada","Canadá")}[name] || name);
  return <section className="site-wrap site-split" id="universities">
    <div>
      <span className="site-kicker">{t("College Guide","Guide universitaire","Guía universitaria")}</span>
      <h2>{t("Where could","Où","¿Dónde podrías")} <em>{t("you study?","étudier ?","estudiar?")}</em></h2>
      <p>{t("Choose a country to see which exams each college considers for domestic and international applicants.","Choisis un pays pour voir les examens reconnus pour les candidatures nationales et internationales.","Elige un país para ver qué exámenes acepta cada institución para estudiantes nacionales e internacionales.")}</p>
      <div className="ace-stop" aria-hidden="true"/>
    </div>
    {!country ? <div className="country-links">
      {(full ? countries : ["Nigeria","USA","UK","Canada"].filter(id=>countries.includes(id))).map(name=>
        <a key={name} href={"/?page=college-guide&country="+encodeURIComponent(name)}>
          {label(name)}
          <span>{countLabel(name)} <Icon name="right" size={16}/></span>
        </a>)}
      {!full && <a className="site-text" href="/?page=college-guide">{t("All destinations","Toutes les destinations","Todos los destinos")} ({countries.length}) <Icon name="right" size={16}/></a>}
    </div> : <div>
      <button className="site-text" onClick={()=>{
        setQuery(""); setLimit(5); setCountry("");
        history.replaceState(null,"","/?page=college-guide");
      }}>← {t("Change destination","Changer de pays","Cambiar país")}</button>
      <h3>{label(country)}</h3>
      <input type="search" aria-label="Search by institution name" placeholder={t("Search universities","Rechercher une université","Buscar universidades")} value={query}
        onChange={event=>{setQuery(event.target.value);setLimit(5);}}/>
      <small role="status">{matches.length ? Math.min(limit,matches.length)+" / "+matches.length : t("No matches. Try a shorter name or another country.","Aucun résultat. Essaie un autre nom.","Sin resultados. Prueba otro nombre.")}</small>
      {matches.slice(0,limit).map(school => {
        const rule = entryPolicies[school.id];
        return <article className="entry-route" key={school.id}>
          <h4>{school.name}</h4>
          <dl>{["domestic","international"].map(route=><div key={route}>
            <dt>{route==="domestic"?t("Domestic","National","Nacional"):t("International","International","Internacional")}</dt>
            <dd>{rule[route].join(" · ")}</dd>
          </div>)}</dl>
          <p>{purposes[rule.purpose]}</p>
          <a href={rule.url} className="site-text" target="_blank" rel="noopener noreferrer">{t("Entry policy","Critères d’admission","Requisitos")} <Icon name="open" size={15}/></a>
        </article>;
      })}
      {matches.length>limit && <button className="site-text" onClick={()=>setLimit(limit+10)}>{t("Show more","Voir plus","Ver más")} <Icon name="down" size={16}/></button>}
    </div>}
  </section>;
}
