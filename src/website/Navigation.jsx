import {available} from "../exams/availability.js";
import StudentAce from "../platform/AceMascot.jsx";
import React, { useEffect, useRef, useState } from "react";

import { EXAM_LIST } from "../exams/registry.js";
import { t, useLanguage, languages, changeLanguage } from "./language.js";
import "./publicPages.css";

const paths = {
  mail:"M2 5h20v14H2zM2 5l10 8L22 5",
  instagram:"M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 7h.2",
  right: "M4 12h16m-7-7 7 7-7 7",
  open: "M5 19 19 5M6 5h13v13",
  down: "m6 9 6 6 6-6",
  language: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z",
  system:"M2 4h20v13H2zM12 17v4m-5 0h10",
  light:"M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M4 20l1.6-1.6M18.4 5.6 20 4",
  dark:"M21 14A10 10 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z",
  menu:"M3 8h18M3 16h18", close:"M5 5l14 14M5 19 19 5",
};

export function Icon({name, size=20}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
export function Brand() {
  return <a className="site-logo" href="/#top" aria-label="AceBoard home"><img alt="" src="/icon.png" width="35" height="35"/>AceBoard</a>;
}

const modes = ["system", "light", "dark"];
export function useAppearance() {
  const [mode,setMode] = useState(() => {
    try {
      const stored = localStorage.getItem("aceboard.appearance");
      if (modes.includes(stored)) return stored;
    } catch { /* Private browsing may disable storage. */ }
    return "system";
  });
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const meta = document.querySelector('meta[name="theme-color"]');
    const sync = () => {
      const dark = mode === "dark" || (mode === "system" && media.matches);
      document.documentElement.dataset.appearance = dark ? "dark" : "light";
      meta.content = dark ? "#111217" : "#ffffff";
    };
    sync();
    media.addEventListener("change",sync);
    return () => media.removeEventListener("change",sync);
  },[mode]);
  return [mode, value => {
    setMode(value);
    try { localStorage.setItem("aceboard.appearance", value); } catch { /* Use in-memory choice. */ }
  }];
}

export const StudentContext = React.createContext(null);

export function StudentLink({header=false,start=false}){
  const student=React.useContext(StudentContext);
  const label=student
    ? header&&student.firstName ? t("Hello, ","Bonjour, ","Hola, ")+student.firstName : t("My workspace","Mon espace","Mi espacio")
    : start?t("Get started","Commencer","Empezar"):t("Sign in","Connexion","Entrar");
  return <a className={header?"site-pill student-link":undefined} href={student||!start?"/?app":"/?page=start"}>
    <span>{label}</span>{header&&(student?student.look?<StudentAce className="student-ace" styleKit={student.look}/>:<img width="22" height="22" alt="" src="/ace.webp"/>:<Icon name="open" size={16}/>)}
  </a>
}

export default function Navigation({ signingIn=false, home=false }) {
  const lang=useLanguage();
  const links = [
    ["exams",t("Exams","Examens","Exámenes")],
    ["college-guide",t("College Guide","Guide universitaire","Guía universitaria")],
    ["tutors",t("For tutors","Enseignants","Docentes")],
    ["pricing",t("Pricing","Tarifs","Precios")],
    ["faq","FAQ"],
  ];
  const [compact,setCompact]=useState(false);
  useEffect(()=>{
    document.documentElement.lang=lang;
    return ()=>{document.documentElement.lang="en";};
  },[lang]);
  useEffect(()=>{
    if (!home) return;
    const hero=document.querySelector(".site-hero");
    const update=()=>setCompact(hero.getBoundingClientRect().bottom<80);
    update();
    window.addEventListener("scroll",update,{passive:true});
    window.addEventListener("resize",update);
    return ()=>{window.removeEventListener("scroll",update);window.removeEventListener("resize",update);};
  },[home]);
  const [mode, change] = useAppearance();
  const [menu,setMenu] = useState("");
  const header = useRef(null);
  useEffect(() => {
    const dismiss = (e) => { if (!header.current.contains(e.target)) setMenu(""); };
    document.addEventListener("pointerdown",dismiss);
    document.addEventListener("focusin",dismiss);
    return () => {
      document.removeEventListener("pointerdown",dismiss);
      document.removeEventListener("focusin",dismiss);
    };
  },[]);
  const toggle = key => ({
    "aria-expanded":menu===key, "aria-controls":"site-"+key,
    onClick:()=>setMenu(menu===key ? "" : key)
  });
  return <header ref={header} className={"site-nav"+(home ? " sticky-nav":"")+(compact && !menu ? " show-exams":"")} onClick={event=>{if(event.target.closest("a")) setMenu("");}}
    onKeyDown={event=>{if (event.key==="Escape" && menu) {
      header.current.querySelector('[aria-expanded="true"]').focus();
      setMenu("");
    }}}>
    <div className="site-wrap">
      <Brand/>
      {home && <div className="quick-guides">
        <strong>{t("Which exam are you preparing for?","Quel examen préparez-vous ?","¿Qué examen preparas?")}</strong>
        <div>{EXAM_LIST.filter(({id})=>available(id)).map(({id})=><a href={"/?page="+id} key={id}>{id}</a>)}</div>
      </div>}
      <nav aria-label="Main">{links.map(([id,text])=><a href={"/?page="+id} key={id}>{text}</a>)}</nav>
      <div className="site-actions">
        <button aria-label={t("Language","Langue","Idioma")+", "+languages[lang]} {...toggle("language")}><Icon name="language" size={18}/>{lang.toUpperCase()}<Icon name="down" size={13}/></button>
        <div className="site-popup" id="site-language" hidden={menu!=="language"}>
          {Object.entries(languages).map(([id,name])=><button key={id} lang={id} aria-pressed={id===lang}
            onClick={()=>{changeLanguage(id);setMenu("");header.current.querySelector('[aria-controls="site-language"]').focus();}}>{name}</button>)}
          <p>{t("Public interface. Exam materials are in English.","Interface publique. Les contenus d’examen restent en anglais.","Interfaz pública. El material de examen está en inglés.")}</p>
        </div>
        <button aria-label={t("Appearance","Apparence","Apariencia")+", "+(mode==="system"?t("System","Système","Sistema"):mode==="dark"?t("Dark","Sombre","Oscuro"):t("Light","Clair","Claro"))} {...toggle("appearance")}><Icon name={mode}/></button>
        <div className="site-popup" id="site-appearance" hidden={menu!=="appearance"}>
          <strong>{t("Appearance","Apparence","Apariencia")}</strong>
          {modes.map(value=><button key={value} aria-pressed={mode===value} onClick={()=>{change(value);setMenu("");}}><Icon name={value} size={17}/>{value==="system"?t("System","Système","Sistema"):value==="light"?t("Light","Clair","Claro"):t("Dark","Sombre","Oscuro")}</button>)}
        </div>
        {!signingIn && <StudentLink header/>}
        <button className="site-mobile" aria-label="Navigation" {...toggle("navigation")}><Icon name={menu==="navigation"?"close":"menu"}/></button>
        <nav className="site-popup" id="site-navigation" hidden={menu!=="navigation"} aria-label="Mobile">
          {links.map(([id,text])=><a href={"/?page="+id} key={id}>{text}</a>)}<a href="/?page=contact">Contact</a>
        </nav>
      </div>
    </div>
  </header>;
}
