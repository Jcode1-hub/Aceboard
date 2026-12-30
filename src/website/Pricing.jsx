import React, {useEffect, useRef} from "react";
import { t, useLanguage } from "./language.js";
import {Icon} from "./Navigation.jsx";

// Draw a fine irregular filament around the rounded rectangle. Only the
// perimeter is sampled, and it stops updating off screen or in reduced motion.
function SilverEdge() {
  const edge = useRef(null);
  useEffect(()=>{
    const svg = edge.current;
    const rim = svg.querySelector("rect");
    const line = svg.querySelector("path");
    const length = rim.getTotalLength();
    const points = Array.from({length:960},(_,i)=>rim.getPointAtLength(i*length/960));
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer, visible = false;
    function paint() {
      const time = performance.now()/750;
      let d = "";
      points.forEach(({x,y},i)=>{
        const angle = i*2*Math.PI/points.length;
        const wave = (k,s)=>Math.sin(angle*k+time*s);
        const power = 1.7 + 6*Math.pow(wave(5,1)*wave(8,-.6),4);
        const jitter = power*(wave(31,2)+wave(82,-3)*.45+wave(181,4)*.3+wave(355,-6)*.3);
        const nx = x-Math.max(22,Math.min(328,x));
        const ny = y-Math.max(22,Math.min(478,y));
        d += (i?"L":"M")+(x+jitter*nx/22).toFixed(1)+" "+(y+jitter*ny/22).toFixed(1);
      });
      line.setAttribute("d",d+"Z");
    }
    function sync() {
      clearInterval(timer);
      if (visible && !document.hidden && !motion.matches) timer=setInterval(paint,50);
    }
    paint();
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    observer.observe(svg);
    document.addEventListener("visibilitychange",sync);
    motion.addEventListener("change",sync);
    return ()=>{observer.disconnect();clearInterval(timer);document.removeEventListener("visibilitychange",sync);motion.removeEventListener("change",sync);};
  },[]);
  return <svg aria-hidden="true" ref={edge} viewBox="0 0 350 500" fill="none" stroke="white">
    <rect width="350" height="500" rx="22" opacity=".55"/><path strokeWidth=".82"/>
  </svg>;
}

export default function Pricing({tutors = false}) {
  useLanguage();
  return <section className="price-stage">
    <div className="silver-card">
      <SilverEdge/>
      <span>{tutors ? t("For tutors","Enseignants","Docentes") : t("Pricing","Tarifs","Precios")}</span>
      <h1>{t("Coming soon","À venir","Próximamente")}</h1>
      <p>{tutors
        ? t("We’re building tools for tutors to help students prepare for their exams.","Nous préparons des outils pour accompagner vos élèves dans leurs révisions.","Estamos preparando herramientas para ayudar a tus estudiantes a preparar sus exámenes.")
        : t("AceBoard plans and prices will appear here.","Les offres et tarifs d’AceBoard seront présentés ici.","Aquí encontrarás los planes y precios de AceBoard.")}</p>
      <a href="/?page=exams">{t("Explore exams","Voir les examens","Ver exámenes")} <Icon name="right" size={16}/></a>
    </div>
  </section>;
}
