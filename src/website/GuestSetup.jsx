import CollegeTarget from "../sat/CollegeTarget.jsx";
import {available} from "../exams/availability.js";
import React, { useEffect, useRef, useState } from "react";
import { EXAM_LIST, getExamConfig } from "../exams/registry.js";
import { localDay, schedules, sittings } from "./examDates.js";
import { guestProfile, completeStep, readGuestSetup, saveGuestSetup, scoreScales, goalScales, selectExam, setupSteps } from "./setup.js";
import {t,useLanguage} from "./language.js";
import Navigation, { Icon } from "./Navigation.jsx";
import Ace from "./Ace.jsx";
import ExamFAQ from "./ExamFAQ.jsx";
import ExamPreview, { previews } from "./ExamPreview.jsx";
import "./setup.css";

const options = () => [
  ["new", t("I’m starting from scratch","Je débute","Empiezo de cero"), t("I haven’t begun revising yet.","Je n’ai pas commencé à réviser.","Aún no he empezado a estudiar.")],
  ["first", t("I’m already preparing","Je révise déjà","Ya estoy estudiando"), t("This will be my first sitting.","Ce sera ma première tentative.","Será mi primer intento.")],
  ["returning", t("I’m taking it again","Je le repasse","Repito el examen"), t("I want to improve my result.","Je veux améliorer mon résultat.","Quiero mejorar mi nota.")],
];

function Score({ exam, value, onChange, previous }) {
  const scale = (previous ? scoreScales : goalScales)[exam];
  const [min, max, step] = scale;
  const label = previous ? t("Previous result","Résultat précédent","Nota previa") : t("Target","Objectif","Meta");
  const unit = { ACT: t("Composite","Note composite","Nota compuesta"), SAT: "Total", IELTS: t("Overall band","Note globale","Nota global"), JAMB: t("UTME total","Total UTME","Total UTME") }[exam];
  return <div className="setup-score">
    {unit ? <>
      <label>{unit}
        <input type="number" min={min} max={max} step={step} placeholder={min+" – "+max}
          value={value ?? ""} onChange={e=>onChange(e.target.value ? Number(e.target.value) : undefined)}/>
      </label>
      <div className="score-adjust">
        <button type="button" aria-label={t("Lower","Diminuer","Bajar")} disabled={value==null||value<=min} onClick={()=>onChange(Math.min(max,Math.max(min,value-step)))}>−</button>
        <input aria-label={label+" slider"} type="range" min={min} max={max} step={step}
        value={value ?? min} onChange={e=>onChange(Number(e.target.value))}/>
        <button type="button" aria-label={t("Higher","Augmenter","Subir")} disabled={value>=max} onClick={()=>onChange(Math.max(min,Math.min(max,(value??min-step)+step)))}>+</button>
      </div>
      <div className="score-limits"><span>{min}</span><span>{max}</span></div>
    </> : <>
      <p>{previous ? t("Choose a representative grade from your last sitting.","Choisis une note représentative du dernier examen.","Elige una nota representativa del último examen.") : t("Choose a grade to aim for across your selected subjects.","Choisis une note cible pour tes matières.","Elige una nota como meta para tus asignaturas.")}</p>
      <div className="setup-picks">{scale.map(v=><button key={v} type="button" aria-pressed={v===value} onClick={()=>onChange(v)}>{v}</button>)}</div>
    </>}
    {previous && <button type="button" className="site-text" aria-pressed={value===null} onClick={()=>onChange(null)}>{t("I don’t remember","Je ne sais plus","No me acuerdo")}</button>}
  </div>;
}

export default function GuestSetup({ initialExam, onComplete, onSignOut, accountEmail }) {
  useLanguage();
  const [selection,setSelection] = useState(()=> {
    const saved = onComplete ? null : readGuestSetup();
    const exams = (saved?.exams || []).filter(available);
    const active = available(initialExam) ? initialExam : exams.includes(saved?.active) ? saved.active : exams[0];
    return {name:saved?.name || "", exams:active && !exams.includes(active) ? [...exams, active] : exams, active};
  });
  const [answers,setAnswers] = useState(()=>{
    const saved = onComplete ? null : readGuestSetup();
    return saved ? { [saved.active]: saved } : {};
  });
  const [step,go] = useState("name");
  const [error,setError] = useState(false);
  const [saving,setSaving] = useState(false);
  const heading = useRef(null);
  const { active, name, exams } = selection;
  const { stage, previous, subjects = [], date, target, collegeId } = answers[active] || {};
  const state = { name, exams, active, stage, previous, subjects, date, target, collegeId };
  const steps = setupSteps(state);
  const index = steps.indexOf(step);
  const exam = getExamConfig(active);
  const jamb = active === "JAMB";
  const patch = updates => setAnswers(old => ({...old, [active]:{...old[active],...updates}}));
  useEffect(()=>{
    heading.current.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:"instant"});
    setError(false);
  },[step]);

  async function next(event) {
    event.preventDefault();
    if (saving || !completeStep(step,state)) return;
    if (step !== "start") return go(steps[index+1]);
    if (onComplete) {
      const profile = guestProfile(state);
      if (!profile) return;
      setSaving(true);
      setError(false);
      try { await onComplete(profile); }
      catch { setError(true); }
      finally { setSaving(false); }
      return;
    }
    if (!saveGuestSetup(state)) return setError(true);
    location.assign("/?app&setup=1");
  }

  const titles = {
    name: <>{t("What should we","Quel est ton","¿Cómo te")} <em>{t("call you?","prénom ?","llamas?")}</em></>,
    exams: <>{t("Which exams are you","Quels examens","¿Qué exámenes")} <em>{t("taking?","prépares-tu ?","preparas?")}</em></>,
    active: <>{t("Which exam comes","Quel examen","¿Qué examen")} <em>{t("first?","en premier ?","va primero?")}</em></>,
    stage: <>{t("How far along","Où en","¿Cómo va")} <em>{t("are you?","es-tu ?","tu preparación?")}</em></>,
    previous: <>{t("How did your last","Quel était ton","¿Qué nota")} <em>{t("sitting go?","résultat ?","sacaste?")}</em></>,
    subjects: <>{t("Which subjects are","Quelles sont tes","¿Qué asignaturas")} <em>{t("yours?","matières ?","cursas?")}</em></>,
    date: <>{t("When is your","Quand est ton","¿Cuándo es tu")} <em>{t("exam?","examen ?","examen?")}</em></>,
    target: <>{t("What’s your","Quel est ton","¿Cuál es tu")} <em>{t("goal?","objectif ?","meta?")}</em></>,
    start: <>{t("Your plan is","Ton programme est","Tu plan está")} <em>{t("almost ready","presque prêt","casi listo")}, {name.trim()}.</em></>,
  };

  return <div className="public-site setup-page">
    <Navigation signingIn={!!onComplete||step==="start"}/>
    <main className="setup-main">
      <div className="setup-track">
        {index>0 ? <button disabled={saving} onClick={()=>go(steps[index-1])}>← {t("Back","Retour","Atrás")}</button> : onSignOut ? <button type="button" onClick={onSignOut}>{t("Switch account","Changer de compte","Cambiar cuenta")}</button> : <a href="/">← {t("Home","Accueil","Inicio")}</a>}
        <progress aria-label="Setup" value={index+1} max={steps.length}/>
        <span>{index+1} / {steps.length}</span>
      </div>
      <div className="setup-ace"><Ace turn={index}/></div>
      <form key={step} onSubmit={next} className={"setup-body setup-"+step}>
        {step==="start"?<span className="site-kicker">{t("Welcome to AceBoard","Bienvenue sur AceBoard","Te damos la bienvenida a AceBoard")}</span>:index>=3 && <span className="site-kicker">{active} · {name.trim()}</span>}
        <h1 tabIndex={-1} ref={heading}>{titles[step]}</h1>
        {step==="name" && accountEmail && <p>
          {t("Signed in as","Connecté avec","Sesión iniciada con")} <strong>{accountEmail}</strong>.<br/>
          {t("No study profile was found for this account.","Aucun profil trouvé pour ce compte.","No se encontró un perfil para esta cuenta.")}
          {" "}<button className="site-text" type="button" onClick={()=>location.reload()}>{t("Check again","Réessayer","Volver a comprobar")}</button>
        </p>}
        {step==="name" && <input type="text" autoComplete="given-name" aria-label={t("First name","Prénom","Nombre")} placeholder={t("First name","Prénom","Nombre")} maxLength={40}
          value={name} onChange={e=>setSelection({...selection,name:e.target.value})}/>}
        {step==="exams" && <>
          <p>{name.trim()}, {t("choose one or more. You’ll focus on one at a time.","choisis un ou plusieurs examens, à préparer un par un.","elige uno o más. Te centrarás en uno a la vez.")}</p>
          <div className="setup-grid">{EXAM_LIST.map(({id})=>
            <button key={id} type="button" style={{"--tone":previews[id].color}} aria-pressed={exams.includes(id)}
              disabled={!available(id)} aria-label={available(id)?id:id+" · "+t("Coming soon","Bientôt","Próximamente")} onClick={()=>setSelection(selectExam(selection,id))}>
              <ExamPreview id={id} compact/>
              <span>{id}{available(id)?<b aria-hidden="true">{exams.includes(id)?"✓":"+"}</b>:<small>{t("Coming soon","Bientôt","Próximamente")}</small>}</span>
            </button>)}</div>
          <p role="status">{exams.length ? exams.join(" · ") : t("Select an exam to continue","Choisis un examen","Elige un examen")}</p>
          <ExamFAQ/>
        </>}
        {step==="active" && <div className="setup-picks">{exams.map(id=>
          <button type="button" key={id} aria-pressed={active===id} onClick={()=>setSelection({...selection,active:id})}>{id}</button>)}</div>}
        {step==="stage" && <div className="setup-stages">{options().map(([id,title,sub])=>
          <button key={id} type="button" aria-pressed={stage===id} onClick={()=>patch({stage:id})}>
            <strong>{title}</strong><small>{sub}</small>
          </button>)}</div>}
        {step==="previous" && <Score exam={active} value={previous} previous onChange={v=>patch({previous:v})}/>}
        {step==="subjects" && <>
          <p>{jamb ? t("Use of English is included. Choose three more subjects.","Use of English est inclus. Choisis trois autres matières.","Use of English está incluido. Elige otras tres asignaturas.") : t("Select the subjects you want to focus on.","Choisis tes matières.","Elige tus asignaturas.")}</p>
          <div className="setup-picks">{exam.subjects.map(({name:s})=>{
            const compulsory = jamb && s==="Use of English";
            const picked = subjects.includes(s);
            return <button type="button" key={s} aria-pressed={compulsory || picked}
              disabled={compulsory || (jamb && subjects.length===3 && !picked)}
              onClick={()=>patch({subjects:picked ? subjects.filter(v=>v!==s) : [...subjects,s]})}>{s}</button>;
          })}</div>
        </>}
        {step==="date" && <>
          <p>{schedules[active][0].note || t("Use your booked date or enter a different one below.","Choisis ta date ou saisis-la ci-dessous.","Elige tu fecha o escríbela abajo.")}</p>
          {schedules[active].map(group=><div key={group.label} className="setup-picks">
            {sittings(group,localDay()).filter(d=>d.start===d.end).map(d=>
              <button key={d.start} type="button" aria-pressed={date===d.start} onClick={()=>patch({date:d.start})}>{group.label} · {d.date}</button>)}
          </div>)}
          <input type="date" aria-label="Exam date" min={new Date(localDay()).toISOString().slice(0,10)} value={date||""}
            onChange={e=>patch({date:e.target.value})}/>
          <button type="button" className="site-text" aria-pressed={date===null} onClick={()=>patch({date:null})}>{t("I don’t know yet","Je ne sais pas encore","Aún no lo sé")}</button>
        </>}
        {step==="target" && <Score exam={active} value={target} onChange={v=>patch({target:v})}/>}
        {step==="target"&&active==="SAT"&&<CollegeTarget selected={collegeId} target={target} onSelect={collegeId=>patch({collegeId})} onTarget={target=>patch({target})}/>}
        {step==="start"&&<p>{onComplete?t("Open your workspace to choose your first activity.","Choisis ta première activité dans ton espace.","Elige tu primera actividad en tu espacio."):t("Sign in to save your plan and pick up where you left off.","Connecte-toi pour enregistrer ton programme et reprendre à tout moment.","Inicia sesión para guardar tu plan y continuar cuando quieras.")}</p>}
        <button type="submit" className="site-pill" disabled={saving || !completeStep(step,state)}>
          {saving ? t("Saving…","Enregistrement…","Guardando…") : step==="start" && onComplete ? t("Open workspace","Mon espace","Mi espacio") : step==="start"?t("Continue to sign in","Passer à la connexion","Ir al inicio de sesión"):t("Continue","Continuer","Continuar")} <Icon name="right" size={18}/>
        </button>
        {error && (onComplete
          ? <p role="alert">{t("Your profile didn’t save. Check your connection and try again.","Profil non enregistré. Vérifie ta connexion et réessaie.","No se guardó el perfil. Revisa tu conexión e inténtalo de nuevo.")}</p>
          : <p role="alert">This browser couldn’t keep your choices. <a href="/?app">Sign in and set up your profile there.</a></p>)}
      </form>
    </main>
  </div>;
}
