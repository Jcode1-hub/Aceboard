import React from "react";
import { t } from "./language.js";
import { Icon } from "./Navigation.jsx";
import { EXAM_LIST } from "../exams/registry.js";

export function examPurpose(id) {
  return {
    JAMB: t("JAMB runs the UTME, an entrance exam for Nigerian universities, polytechnics and colleges of education. Your course determines which subjects you take.",
      "Le JAMB organise l’UTME, un examen d’entrée dans l’enseignement supérieur au Nigeria. Les matières dépendent de la filière choisie.",
      "JAMB organiza el UTME, un examen de acceso a la educación superior en Nigeria. Las asignaturas dependen de tu carrera."),
    WAEC: t("WAEC runs the WASSCE, a school-leaving exam in West Africa. You earn a grade in each subject and can use your results to apply for further study.",
      "Le WAEC organise le WASSCE, un examen de fin d’études secondaires en Afrique de l’Ouest. Chaque matière est notée séparément.",
      "WAEC organiza el WASSCE, un examen de fin de secundaria en África Occidental. Recibes una nota por asignatura."),
    NECO: t("NECO runs Nigeria’s Senior School Certificate Examination (SSCE). Like the WASSCE, it gives you subject grades that you can use to meet course requirements.",
      "Le NECO organise le SSCE au Nigeria. Comme le WASSCE, cet examen de fin de secondaire donne une note par matière.",
      "NECO organiza el SSCE de Nigeria. Al igual que el WASSCE, este examen de fin de secundaria da una nota por asignatura."),
    SAT: t("The SAT is a university admissions test, especially common in the US. It tests Reading and Writing and Math. You might submit it alongside your school results when applying abroad.",
      "Le SAT est un test d’admission universitaire surtout utilisé aux États-Unis. Il évalue la lecture, l’écriture et les mathématiques.",
      "El SAT es una prueba de admisión universitaria habitual en EE. UU. Evalúa lectura, escritura y matemáticas."),
    IGCSE: t("Cambridge IGCSE is an international secondary school qualification. You sit separate exams in subjects such as Biology or English, usually before A Levels. It serves a different purpose from an entrance test like UTME.",
      "Le Cambridge IGCSE est un diplôme international du secondaire. Tu passes des examens par matière, généralement avant les A Levels.",
      "Cambridge IGCSE es una titulación internacional de secundaria. Haces exámenes por asignatura, normalmente antes de los A Levels."),
    ACT: t("The ACT is another university admissions test used in the US. Many universities that consider SAT scores also accept the ACT.",
      "L’ACT est un autre test d’admission universitaire américain, souvent accepté à la place du SAT.",
      "El ACT es otra prueba de admisión universitaria en EE. UU. Muchas universidades la aceptan como alternativa al SAT."),
    IELTS: t("IELTS tests your English through listening, reading, writing and speaking. A university may ask for it as evidence that you can study in English.",
      "L’IELTS évalue ta compréhension et ton expression en anglais, à l’oral et à l’écrit. Une université peut demander ce test pour suivre ses cours en anglais.",
      "IELTS evalúa tu comprensión y expresión en inglés, oral y escrita. Una universidad puede pedirlo para estudiar en inglés."),
  }[id];
}

export default function ExamFAQ() {
  return <details className="exam-faq">
    <summary>{t("What is each exam for?", "À quoi sert chaque examen ?", "¿Para qué sirve cada examen?")}<Icon name="down"/></summary>
    <dl>{EXAM_LIST.map(({id})=><div key={id}><dt>{id}</dt><dd>{examPurpose(id)}</dd></div>)}</dl>
  </details>;
}
