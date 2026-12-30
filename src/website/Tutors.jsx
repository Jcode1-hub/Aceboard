import {available} from "../exams/availability.js";
import React from "react";
import {EXAM_LIST} from "../exams/registry.js";
import {t,useLanguage} from "./language.js";
import {Icon} from "./Navigation.jsx";
import StudyFilm from "./StudyFilm.jsx";
import Reveal from "./Reveal.jsx";
import ExamPreview, {previews} from "./ExamPreview.jsx";

export default function Tutors() {
  useLanguage();
  const scenes=[
    ["JAMB",t("Start with a prediction.","Commencez par une prédiction.","Empieza con una predicción."),
      t("Ask your student to predict the distance after four seconds. Change the time together. Which quantity stayed the same?","Demandez la distance après quatre secondes. Changez la durée ensemble. Quelle grandeur reste constante ?","Pide a tu estudiante que prediga la distancia tras cuatro segundos. Cambiad el tiempo. ¿Qué magnitud se mantiene constante?")],
    ["SAT",t("Change one thing.","Modifiez un seul élément.","Cambia una cosa."),
      t("Double the sides of the triangle. Have your student explain why the hypotenuse doubles while the area quadruples.","Doublez les côtés. Demandez pourquoi l’hypoténuse double alors que l’aire quadruple.","Duplica los lados. Pide que explique por qué la hipotenusa se duplica y el área se cuadruplica.")],
    ["WAEC",t("Explain the change.","Expliquez le changement.","Explica el cambio."),
      t("Raise the price and watch the quantity fall. Ask your student to explain the movement along the demand curve.","Augmentez le prix et observez la quantité demandée. Expliquez le déplacement sur la courbe.","Sube el precio y observa la cantidad demandada. Explica el movimiento en la curva.")],
  ];
  return <>
    <section className="site-wrap site-hero tutor-hero">
      <div><span className="site-kicker">{t("For tutors","Pour les enseignants","Para docentes")}</span>
        <h1>{t("Study together.","Étudiez ensemble.","Estudiad juntos.")}<br/><em>{t("Think aloud.","Pensez à voix haute.","Pensad en voz alta.")}</em></h1>
        <p>{t("Bring a worked example to your next lesson. Let your student move the controls and explain each change.","Utilisez un exemple en cours. Laissez votre élève manipuler les commandes et expliquer chaque changement.","Lleva un ejemplo a clase. Deja que tu estudiante maneje los controles y explique los cambios.")}</p>
        <a href="#session" className="site-pill">{t("Try a lesson","Essayer un cours","Probar una clase")} <Icon name="down"/></a>
      </div>
      <div className="tutor-film"><StudyFilm/><div><img src="/ace.webp" alt=""/> {t("Explain your next step","Expliquez la suite","Explica el siguiente paso")}</div></div>
    </section>
    <div className="site-wrap tutor-links">{EXAM_LIST.filter(({id})=>available(id)).map(({id})=><a key={id} href={"/?page="+id}>{id}<Icon name="right" size={15}/></a>)}</div>
    <section className="site-wrap" id="session">
      <h2>{t("Three ways to","Trois façons de","Tres formas de")} <em>{t("teach a skill.","faire cours.","enseñar.")}</em></h2>
      {scenes.map(([id,title,body],i)=><Reveal key={id} className="tutor-example">
        <div><span className="site-kicker">0{i+1} / {id}</span><h3>{title}</h3><p>{body}</p>
          <a className="site-text" href={"/?page="+id}>{t("Open guide","Voir le guide","Ver guía")} <Icon name="right"/></a>
        </div>
        <div style={{"--tone":previews[id].color}}><ExamPreview id={id}/></div>
      </Reveal>)}
      <details><summary>{t("Do we need accounts?","Faut-il un compte ?","¿Hace falta una cuenta?")}<Icon name="down"/></summary>
        <p>{t("The guides work without signing in. Share a link or a screen. The examples here don’t record attempts.","Les guides sont accessibles sans connexion. Partagez le lien ou votre écran. Les essais ne sont pas enregistrés.","Las guías funcionan sin iniciar sesión. Comparte el enlace o la pantalla. No se registran los intentos.")}</p></details>
      <details><summary>{t("Can I see a student’s progress?","Puis-je suivre les progrès ?","¿Puedo ver el progreso?")}<Icon name="down"/></summary>
        <p>{t("Students can show you their progress in a session. Tutor access to private accounts is unavailable.","Un élève peut vous montrer ses progrès en cours. Vous ne pouvez pas accéder à son compte privé.","Cada estudiante puede mostrarte su progreso en clase. No puedes acceder a su cuenta privada.")}</p></details>
    </section>
  </>;
}
