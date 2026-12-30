import React from "react";
import { t, useLanguage } from "./language.js";
import Reveal from "./Reveal.jsx";
import { entryPolicies } from "../collegeGuide.js";

// Brown's denominator is admitted students submitting that test.
const bands = ["<650","650–690","700–740","750–800"];
const charts = [
  ["SAT · Math",bands,[4.5,6.8,15.9,72.8],"#4368ed"],
  ["SAT · R&W",bands,[4.6,6.7,30.8,57.9],"#9938b0"],
  ["ACT",["<29","29–31","32–34","35–36"],[2.5,5.9,31.8,59.8],"#4745bd"],
];

export default function Admissions() {
  const lang=useLanguage();
  const pct=n=>n.toLocaleString(lang)+"%";
  const routes = [
    ["JAMB · UTME","160","aun",400,160,"#12896c",
      t("For Nigerian applicants, AUN lists 160 or the annual JAMB cut-off. Check the year you’re applying for.","Pour les candidats nigérians, AUN indique 160 ou le seuil annuel du JAMB. Vérifie l’année visée.","Para candidatos nigerianos, AUN indica 160 o el mínimo anual de JAMB. Comprueba tu año de ingreso.")],
    ["WAEC · NECO · IGCSE",t("5 credits","5 crédits","5 créditos"),"aun",5,5,"#4064db",
      t("AUN’s Nigerian entry route includes English and Maths among five credits. Your course can require specific subjects.","Au Nigeria, AUN demande cinq crédits dont anglais et maths. D’autres matières dépendent du cursus.","En Nigeria, AUN pide cinco créditos, incluidos inglés y matemáticas. La carrera puede exigir otras materias.")],
    ["IELTS Academic",(6.5).toLocaleString(lang),"ubc",9,6.5,"#953f9d",
      t("For English proficiency at UBC Vancouver, aim for at least 6.5 overall and 6 in each skill.","À UBC Vancouver, il faut au moins 6,5 en anglais et 6 dans chaque compétence.","En UBC Vancouver, se exige un mínimo de 6,5 en inglés y 6 en cada destreza.")],
  ];
  return <section className="site-wrap admissions" id="admissions">
    <h2>{t("How your score affects","Votre score et","Cómo influye tu nota en")} <em>{t("admission.","l’admission.","la admisión.")}</em></h2>
    <Reveal className="admission-panel">
      <div className="score-grid entry-examples">
        {routes.map(([title,number,id,max,value,tone,copy])=><a key={title} href={entryPolicies[id].url} target="_blank" rel="noopener noreferrer">
          <span>{title} ↗</span>
          <strong>{number}{max!==5 && <small> / {max}</small>}</strong>
          <div className="entry-meter" aria-hidden="true" style={{"--tone":tone}}>
            {Array.from({length:max===400?4:max},(_,i)=><i key={i}><b style={{width:Math.min(1,Math.max(0,(max===400?value/100:value)-i))*100+"%"}}/></i>)}
          </div>
          <p>{copy}</p>
        </a>)}
      </div>
      <div className="score-intro">
        <div><strong>SAT · ACT</strong>Brown University · {t("Class of 2030","Promotion 2030","Promoción de 2030")}</div>
        <p>{t("The middle half of admitted students who submitted scores earned 1470–1550 on the SAT or 34–36 on the ACT. Each bar shows the share in that score range, not your odds of admission.","La moitié centrale des admis ayant envoyé leurs résultats a obtenu 1470–1550 au SAT ou 34–36 à l’ACT. Les barres indiquent la répartition, pas une probabilité d’admission.","El 50 % central de admitidos con resultados obtuvo 1470–1550 en SAT o 34–36 en ACT. Las barras muestran la distribución, no la probabilidad de ingreso.")}</p>
      </div>
      <div className="score-grid">
        {charts.map(([name,labels,values,tone])=><figure key={name} style={{"--tone":tone}}>
          <figcaption>{name}<b>{pct(values.at(-1))}</b></figcaption>
          <div className="score-chart">
            {[80,60,40,20,0].map(n=><small key={n} style={{bottom:n*1.25+"%"}}>{n}%</small>)}
            {labels.map((label,i)=><div key={label} className="score-col">
              <div style={{height:values[i]*1.25+"%"}}><b>{pct(values[i])}</b></div>
              <span>{label}</span>
            </div>)}
          </div>
        </figure>)}
      </div>
      <a className="score-source" href="https://admission.brown.edu/explore/brown-admission-numbers" target="_blank" rel="noopener noreferrer">Brown University · {t("Class of 2030 · Score distributions","Promotion 2030 · Répartition des scores","Promoción de 2030 · Distribución de notas")} ↗</a>
    </Reveal>
  </section>;
}
