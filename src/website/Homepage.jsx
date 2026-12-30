import {StudentContext,StudentLink} from "./Navigation.jsx";
import {available} from "../exams/availability.js";
import React, { useEffect, useRef, useState } from "react";
import "@fontsource-variable/instrument-sans/wght.css";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/instrument-serif/400-italic.css";
import Navigation, { Brand, Icon } from "./Navigation.jsx";
import Pricing from "./Pricing.jsx";
import {t, useLanguage} from "./language.js";
import Admissions from "./Admissions.jsx";
import GuestSetup from "./GuestSetup.jsx";
import ProductFilm from "./ProductFilm.jsx";
import Ace from "./Ace.jsx";
import { EXAM_LIST, getExamConfig } from "../exams/registry.js";
import { Exams, Universities, ExamGuide } from "./Discovery.jsx";
import "./website.css";
import "./motion.css";
import "./exams.css";

const instagram = "https://instagram.com/aceboardhq";
const email = "aceboardhq@hotmail.com";

function Experience() {
  const modal = useRef(null);
  const [status,setStatus] = useState("");
  function prepare(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const message = data.get("message").trim();
    if (!message) return setStatus("Please write a message first.");
    const subject = "AceBoard · " + data.get("kind");
    const consent = data.has("feature") ? "AceBoard may feature this feedback publicly." : "Please keep this feedback private.";
    const body = message + "\n\n" + consent;
    window.location.href = "mailto:"+email+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);
    setStatus("Review and send in your email app. If it didn’t open, contact "+email+".");
  }
  return <section className="site-band" id="experience">
    <div className="site-wrap site-split">
      <div>
        <span className="site-kicker">{t("The AceBoard Experience","L’expérience AceBoard","La experiencia AceBoard")}</span>
        <h2>{t(<>Your journey.<br/>Your progress.<br/><em>Your voice.</em></>,"Ton avis compte.","Tu opinión importa.")}</h2>
      </div>
      <div>
        <h3>{t("Real students. Honest experiences. A better way to prepare.","Comment améliorer AceBoard ?","¿Cómo podemos mejorar AceBoard?")}</h3>
        <p>{t("What helped you study? Where did you get stuck? Tell us about your experience, suggest a change or report a bug. Sharing is optional.","Dis-nous ce qui t’a aidé, propose un changement ou signale un bug.","Dinos qué te ayudó, propón un cambio o informa de un error.")}</p>
        <button className="site-pill" onClick={()=>modal.current.showModal()}>{t("Share feedback","Donner mon avis","Enviar comentarios")} <Icon name="right"/></button>
      </div>
      <div className="ace-stop" aria-hidden="true"/>
    </div>
    <dialog aria-labelledby="feedback-heading" ref={modal} onClose={()=>setStatus("")}>
      <button className="feedback-close" aria-label="Close" onClick={()=>modal.current.close()}><Icon name="close"/></button>
      <h3 id="feedback-heading">{t("Share feedback","Donner mon avis","Enviar comentarios")}</h3>
      <form onSubmit={prepare} onChange={()=>setStatus("")}>
        <label>{t("What are you sharing?","Quel est le sujet ?","¿Qué quieres compartir?")}
          <select name="kind"><option>{t("My experience","Mon expérience","Mi experiencia")}</option><option>{t("A suggestion","Une suggestion","Una sugerencia")}</option><option>{t("A bug report","Un problème","Un error")}</option></select>
        </label>
        <label>{t("Message","Message","Mensaje")}<textarea rows="4" name="message" required maxLength={800} placeholder={t("Leave out personal details and passwords.","Sans données privées ni mots de passe.","Omite datos privados y contraseñas.")}/></label>
        <label className="feedback-permission"><input type="checkbox" name="feature"/>{t("AceBoard may feature this feedback publicly.","AceBoard peut publier mon avis.","AceBoard puede publicar este comentario.")}</label>
        <div>{t("Your email app will open a draft addressed to","Un brouillon sera adressé à","Se abrirá un borrador para")} {email}.</div>
        <button className="site-pill">{t("Open email app","Ouvrir ma messagerie","Abrir correo")} <Icon name="open" size={16}/></button>
        <div role="status">{status}</div>
      </form>
    </dialog>
  </section>;
}

const benefits = () => [
    [t("Find your starting point", "Trouver son niveau", "Conoce tu nivel"), t("Choose your exams, set a target and open your first lesson.", "Choisis tes examens, fixe un objectif et ouvre ta première leçon.", "Elige tus exámenes, fija una meta y abre tu primera lección.")],
    [t("Understand the method", "Comprendre la méthode", "Entiende el método"), t("Work through a lesson example, then try the quick check without looking back. Use the hint to find the step you missed.", "Étudie un exemple, puis essaie sans regarder la solution. Utilise l’indice en cas de difficulté.", "Estudia un ejemplo y después inténtalo sin mirar la solución. Usa la pista si te atascas.")],
    [t("Focus your practice", "Cibler les exercices", "Practica por destreza"), t("Revisit a missed question and use the explanation to check your reasoning.", "Reprends une question ratée et vérifie ton raisonnement avec la correction.", "Repite una pregunta fallada y comprueba tu razonamiento con la explicación.")],
    [t("Connect your score to a course", "Choisir un cursus", "Elige una carrera"), t("Choose a country and explore universities. Check which subjects your course needs before settling on a target.", "Sélectionne un pays puis consulte les matières exigées pour ton cursus.", "Elige un país y comprueba las asignaturas necesarias para tu carrera.")],
];

const questions = () => ({
  [t("Getting started","Premiers pas","Primeros pasos")]:[
    [t("What is AceBoard?", "Qu’est-ce qu’AceBoard ?", "¿Qué es AceBoard?"), t("AceBoard helps you prepare for exams and choose where to study next. For example, you can revise for WAEC, set a separate JAMB target and use the College guide to explore universities, all with one account.", "AceBoard t’aide à préparer tes examens et à choisir où poursuivre tes études. Avec un seul compte, tu peux réviser pour le WAEC, fixer un objectif pour le JAMB et explorer les universités.", "AceBoard te ayuda a preparar tus exámenes y a elegir dónde estudiar después. Con una sola cuenta puedes repasar para el WAEC, fijar una meta para el JAMB y explorar universidades.")],
    [t("How does preparation work?", "Comment se préparer ?", "¿Cómo me preparo?"), t("Start with a full-length diagnostic when a complete test is available. Your answers show which topics need work. While we build the new question bank, choose your exam, set a target and start with a worked example in Learn.", "Commence par un diagnostic dès qu’un examen complet est disponible. En attendant, fixe un objectif et étudie un exemple dans Learn.", "Empieza con un diagnóstico cuando haya una prueba completa. Mientras tanto, fija tu objetivo y estudia un ejemplo en Learn.")],
    [t("Can I explore before signing in?", "Puis-je explorer sans compte ?", "¿Puedo explorar sin cuenta?"), t("Yes. Explore a subject demo, check test dates, set your goals or pick a country to browse universities.", "Oui. Essaie les exemples, consulte les dates, fixe tes objectifs ou découvre les universités.", "Sí. Prueba los ejemplos, consulta fechas, fija objetivos o busca universidades.")],
    [t("Can I prepare for more than one exam?", "Puis-je préparer plusieurs examens ?", "¿Puedo preparar varios exámenes?"), t("Yes. Select your exams together and choose which one to start with. Each exam has its own subjects and goals.", "Oui. Sélectionne tes examens et choisis celui à préparer en premier.", "Sí. Marca tus exámenes y elige por cuál empezar.")],
  ],
  [t("Exams & practice","Examens et exercices","Exámenes y práctica")]:[
    [t("Which exams can I explore?","Quels examens sont disponibles ?","¿Qué exámenes hay?"), EXAM_LIST.filter(({id})=>available(id)).map(exam=>exam.displayName).join(", ")+t(". Subjects and materials vary by exam.",". Les matières varient selon l’examen.",". Las asignaturas varían según el examen.")],
    [t("Which date should I use?", "Quelle date choisir ?", "¿Qué fecha elijo?"), t("The calendar shows published exam windows. Your centre, paper or administrative zone may determine your individual date. Check your entry slip and the provider’s timetable.", "La date exacte dépend du centre, de la matière et de la zone. Vérifie ta convocation.", "La fecha depende del centro, la asignatura y la zona. Consulta tu convocatoria.")],
    [t("Is there practice for every subject?", "Y a-t-il des exercices pour chaque matière ?", "¿Hay ejercicios para todas las asignaturas?"), t("No. The examples in the guides are unscored. We’re rebuilding the practice bank, so scored sessions aren’t available yet.", "Pas encore. Les exemples des guides ne sont pas notés. La nouvelle banque est en préparation.", "Aún no. Los ejemplos de las guías no tienen nota. Estamos preparando el nuevo banco.")],
    [t("Are AceBoard results official?", "Les résultats sont-ils officiels ?", "¿Son oficiales los resultados?"), t("No. Use your exam provider’s report for applications. Bluebook practice results you enter yourself are recorded separately.", "Non. Utilise les relevés officiels pour tes candidatures. Les résultats Bluebook sont déclarés par l’élève.", "No. Usa los informes oficiales al solicitar plaza. Los resultados de Bluebook los introduces tú.")],
  ],
  [t("Study & feedback","Étude et avis","Estudio y comentarios")]:[
    [t("What should I study next?", "Que dois-je étudier ensuite ?", "¿Qué estudio después?"), t("Start with a topic your course requires. Cover the solution in a worked example and try it yourself. The first step you cannot explain tells you where to focus your next session.", "Essaie un exemple sans aide. Reprends la première étape que tu n’arrives pas à expliquer.", "Intenta resolver un ejemplo sin ayuda. Repasa el primer paso que no puedas explicar.")],
    [t("Can I use AceBoard alongside a tutor?", "Puis-je travailler avec un professeur ?", "¿Puedo estudiar con un docente?"), t("Yes. Bring the topic and the step you found difficult to your next lesson. Ask your tutor to check your reasoning, then try another example on your own.", "Oui. Montre-lui le passage difficile puis essaie un nouvel exemple.", "Sí. Muéstrale el paso difícil y luego intenta otro ejemplo.")],
    [t("How is this different from asking a chatbot?", "Quelle différence avec un chatbot ?", "¿En qué se diferencia de un chatbot?"), t("AceBoard organises your lessons, saved work and results by exam. AceAI can help explain a step while you study.", "AceBoard organise tes cours et résultats par examen. AceAI peut expliquer une étape.", "AceBoard organiza tus lecciones y resultados por examen. AceAI puede explicarte un paso.")],
    [t("Will you publish my feedback?", "Mon avis sera-t-il publié ?", "¿Se publicará mi comentario?"), t("Only if you give permission in the feedback form. You can report a problem or suggest an improvement privately.", "Seulement avec ton autorisation. Tu peux aussi signaler un problème en privé.", "Solo con tu permiso. Puedes informar de un problema en privado.")],
  ],
  [t("University entry","Admission","Admisión")]:[
    [t("How do I find the exams my course requires?", "Quels examens faut-il passer ?", "¿Qué exámenes necesito?"), t("Open the university’s admissions website, select your course and intake year, and check the page for your qualification and country. Ask admissions if your qualification isn’t listed.", "Vérifie les critères du cursus et de l’année choisis auprès de l’université.", "Consulta los requisitos de tu carrera y año de ingreso con la universidad.")],
    [t("Can I compare universities in different countries?", "Puis-je explorer plusieurs pays ?", "¿Puedo explorar varios países?"), t("Choose a country to open its directory. Compare requirements, tuition and deadlines on each university’s own site. The same grade can mean different things across qualifications.", "Oui. Sélectionne un pays dans le guide, puis vérifie les frais et délais auprès de chaque université.", "Sí. Elige un país en la guía y comprueba los costes y plazos en cada universidad.")],
    [t("Does meeting the minimum grades guarantee admission?", "Les notes minimales garantissent-elles l’admission ?", "¿Las notas mínimas garantizan la admisión?"), t("No. Some courses also require interviews, portfolios or entrance tests. Confirm the full selection process with the university.", "Non. Certains cursus exigent aussi un entretien, un portfolio ou un concours.", "No. Algunas carreras también exigen entrevistas, portafolios o pruebas.")],
  ],
});

function Questions({full}) {
  const faq = questions();
  const [index,setIndex] = useState(0);
  const tab = Object.keys(faq)[index];
  return <section className="site-wrap site-split" id="faq">
    <div><h2>{t("Questions","Questions","Preguntas")}<br/> <em>{t("& answers","et réponses","y respuestas")}</em></h2><div className="ace-stop" aria-hidden="true"/></div>
    <div>
      <div className="faq-tabs">{Object.keys(faq).map((key,i)=>
        <button key={key} aria-pressed={tab===key} onClick={()=>setIndex(i)}>{key}</button>)}</div>
      {faq[tab].map(([title,answer])=><details key={title}><summary>{title}<Icon name="down"/></summary><p>{answer}</p></details>)}
      {!full && <a className="site-text" href="/?page=faq">{t("Visit the FAQ","Voir la FAQ","Ver preguntas frecuentes")} <Icon name="right" size={16}/></a>}
    </div>
  </section>;
}

function Benefits() {
  return <section className="site-wrap prep-steps" id="how">
    <div><h2>{t("What you can do with","Ce que vous pouvez faire avec","Qué puedes hacer con")} <em>AceBoard.</em></h2><div className="ace-stop" aria-hidden="true"/></div>
    <ol>{benefits().map(([title,body])=><li key={title}><h3>{title}</h3><p>{body}</p></li>)}</ol>
  </section>;
}

function Mission({full}) {
  return <section className="site-band" id="mission">
    <div className="site-wrap">
      <div className="ace-stop" aria-hidden="true"/>
      <span className="site-kicker">{t("Our mission","Notre mission","Nuestra misión")}</span>
      <h2>{t(<>Where you study shouldn’t<br/> decide <em>how far you go.</em></>,"Ton lieu d’études ne devrait pas limiter tes ambitions.","Dónde estudias no debería limitar tus metas.")}</h2>
      <p>{t("AceBoard began with a student who saw how much exam preparation depended on access to tutors and academic guidance. Even knowing which exam to take can be hard when there’s nobody nearby to ask.","Un élève a créé AceBoard en constatant combien il est difficile de choisir et de préparer un examen sans accompagnement.","Un estudiante creó AceBoard al ver lo difícil que resulta elegir y preparar un examen sin orientación.")}</p>
      {full ? <><p>{t("We want a student studying independently to be able to check what a course requires, work through a difficult subject and understand the opportunities their results could open up.","Nous voulons aider chacun à vérifier les critères d’admission, à étudier en autonomie et à découvrir ses possibilités.","Queremos ayudar a cada estudiante a comprobar los requisitos de admisión, estudiar con autonomía y entender sus opciones.")}</p>
        <a className="site-text" href="/?page=team">{t("Behind AceBoard","À propos d’AceBoard","Sobre AceBoard")} <Icon name="right"/></a></> :
        <a className="site-text" href="/?page=mission">{t("Why we built AceBoard","Pourquoi AceBoard","Por qué creamos AceBoard")} <Icon name="right"/></a>}
    </div>
  </section>;
}

function Team() {
  return <section className="site-wrap site-split">
    <h2>{t("Behind","À propos de","Sobre")} <em>AceBoard</em></h2>
    <div><h3>{t("Built by a student","Créé par un élève","Creado por un estudiante")}</h3><p>{t("The project grew out of a gap between studying for exams and getting advice about university. Student feedback helps us decide which parts of that journey to improve first.","Le projet relie révisions et orientation universitaire. Les retours des élèves guident nos priorités.","El proyecto une el estudio y la orientación universitaria. Las opiniones de los estudiantes guían nuestras prioridades.")}</p>
    <a className="site-text" href="/?page=contact">{t("Contact the team","Contacter l’équipe","Contactar al equipo")} <Icon name="right"/></a></div>
  </section>;
}

function Footer() {
  return <footer className="site-base">
    <div className="site-wrap">
      <div><Brand/><p>{t("Exam preparation and college guidance.","Préparation aux examens et orientation.","Preparación y orientación universitaria.")}</p>
        <a className="reach" href={"mailto:"+email}><Icon name="mail" size={16}/>{email}</a>
        <a className="network" aria-label="Instagram" href={instagram} target="_blank" rel="noopener noreferrer"><Icon name="instagram" size={16}/></a>
      </div>
      <nav aria-label="Explore"><strong>{t("Platform","Plateforme","Plataforma")}</strong>
        <StudentLink start/>
        <StudentLink/>
        <a href="/?page=tutors">{t("For tutors","Enseignants","Docentes")}</a>
        <a href="/?page=pricing">{t("Pricing","Tarifs","Precios")}</a>
      </nav>
      <nav aria-label="Exams"><strong>{t("Exams","Examens","Exámenes")}</strong>{EXAM_LIST.filter(({id})=>available(id)).map(exam=><a key={exam.id} href={"/?page="+exam.id}>{exam.displayName}</a>)}</nav>
      <nav aria-label="College Guide"><strong>{t("College Guide","Guide universitaire","Guía universitaria")}</strong>
        <a href="/?page=college-guide">{t("All destinations","Destinations","Destinos")}</a>
        <a href="/?page=college-guide&country=Nigeria">Nigeria</a>
        <a href="/?page=college-guide&country=USA">{t("United States","États-Unis","Estados Unidos")}</a>
        <a href="/?page=college-guide&country=UK">{t("United Kingdom","Royaume-Uni","Reino Unido")}</a>
      </nav>
      <nav aria-label="AceBoard"><strong>AceBoard</strong>
        <a href="/?page=mission">{t("Our mission","Notre mission","Nuestra misión")}</a>
        <a href="/?page=team">{t("Team","Équipe","Equipo")}</a>
        <a href="/?page=faq">FAQ</a><a href="/?page=contact">Contact</a>
        <button onClick={()=>window.dispatchEvent(new Event("ace-cookies"))}>Cookie settings</button>
      </nav>
    </div>
    <div className="site-wrap fine-print">
      <p>{t("AceBoard is independent of JAMB, WAEC, NECO, Cambridge International, College Board, ACT and the IELTS partners.","AceBoard est indépendant des organismes d’examen cités sur ce site.","AceBoard es independiente de las entidades examinadoras citadas.")}</p>
      <p>{t("Exam names and marks belong to their respective owners. Each college sets its own entry requirements.","Les marques appartiennent à leurs propriétaires. Chaque université fixe ses critères.","Las marcas pertenecen a sus titulares. Cada universidad establece sus requisitos.")}</p>
    </div>
    <div className="site-wrap copyright">© {new Date().getFullYear()} AceBoard <a href="#top">{t("Back to top","Haut de page","Volver arriba")} ↑</a></div>
  </footer>;
}

export default function Homepage() {
  const [student,identify]=React.useState(null);
  React.useEffect(()=>{
    let active=true,stop;
    import("../firebaseClient.js").then(({watchStudent})=>{
      if(active)stop=watchStudent(value=>{if(active)identify(value)});
    }).catch(()=>{/* The public site can still be used offline. */});
    return ()=>{active=false;stop?.()};
  },[]);
  return <StudentContext.Provider value={student}><PublicPages signedIn={!!student}/></StudentContext.Provider>
}

function PublicPages({signedIn}) {
  useLanguage();
  const page = new URLSearchParams(location.search).get("page");
  const exam = getExamConfig(page);
  const pages = new Map([
    ["tutors",<Pricing tutors/>],["pricing",<Pricing/>],["college-guide",<Universities full/>],
    ["exams",<Exams/>],["preparation",<Questions full/>],
    ["faq",<Questions full/>],["universities",<Universities full/>],["team",<Team/>],
    ["mission",<Mission full/>],["contact",<Experience/>],
  ]);
  const detail = exam ? <ExamGuide exam={exam}/> : pages.get(page);
  useEffect(()=>{
    if (page==="start") document.title = "Get started · AceBoard";
    if (detail) document.title = (exam?.displayName || (page==="faq"?"FAQ":["college-guide","universities"].includes(page)?"College Guide":page[0].toUpperCase()+page.slice(1)))+" · AceBoard";
    document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:"instant"});
  },[]);
  if (page === "start") return <GuestSetup initialExam={new URLSearchParams(location.search).get("exam")}/>;
  return <div className={"public-site "+(detail?"site-detail":"site-home")} id="top">
    <a className="site-skip" href="#main">Skip to content</a>
    <Navigation home={!detail}/>
    <main id="main">
      {detail || <>
        <ProductFilm signedIn={signedIn}>
          <div>
            <h1>{t("Ace your exams.","Réussis tes examens.","Domina tus exámenes.")}<br/><em>{t("Own what’s next.","Choisis ta voie.","Elige tu camino.")}</em></h1>
            <p>{t("Explore your syllabus, plan your revision and find universities that fit your goals.","Explore ton programme, organise tes révisions et trouve les universités qui te correspondent.","Explora el temario, organiza tu estudio y busca universidades que encajen con tus objetivos.")}</p>
            <div className="hero-links">
              <a className="site-pill" href={signedIn?"/?app":"/?page=start"}>{signedIn?t("My workspace","Mon espace","Mi espacio"):t("Get started","Commencer","Empezar")} <Icon name="right"/></a>
              <a className="site-text" href="#faq">FAQ <Icon name="down" size={17}/></a>
            </div>
          </div>
        </ProductFilm>
        <section className="ace-launch site-wrap">
          <a className="ace-origin" href="#exams"><Ace travel/><span>{t("Find your exam","Choisis ton examen","Elige tu examen")}</span><Icon name="down"/></a>
        </section>
        <Exams featured/>
        <Benefits/>
        <Admissions/>
        <Experience/>
        <Universities/>
        <Mission/>
        <Questions/>
      </>}
      {page!=="pricing" && <section className="site-end site-wrap">
        <div className="ace-stop" aria-hidden="true"/>
        <h2>{t("Ready to","On commence","¿Listo para")} <em>{t("study?","les révisions ?","estudiar?")}</em></h2><a className="site-pill" href={signedIn?"/?app":"/?page=start"}>{signedIn?t("My workspace","Mon espace","Mi espacio"):t("Get started","Commencer","Empezar")} <Icon name="right"/></a>
      </section>}
    </main>
    <Footer/>
  </div>;
}
