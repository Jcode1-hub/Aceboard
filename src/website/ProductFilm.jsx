import React, { useEffect, useRef, useState } from "react";
import { Icon } from "./Navigation.jsx";
import { t, useLanguage } from "./language.js";
import "./film.css";

import StudyFilm from "./StudyFilm.jsx";

export default function ProductFilm({signedIn, children}) {
  useLanguage();
  const [open, setOpen] = useState(false);
  const label = useRef(null);
  const dialog = useRef(null);
  const movie = useRef(null);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  const play = t("Play the video", "Voir le film", "Ver el vídeo");
  const action = signedIn ? t("My workspace","Mon espace","Mi espacio") : t("Get started","Commencer","Empezar");
  const href = signedIn ? "/?app" : "/?page=start";

  function resetLabel() {
    label.current.style.removeProperty("--x");
    label.current.style.removeProperty("--y");
  }

  function follow(event) {
    if (event.pointerType !== "mouse" || dialog.current.open ||
        !matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)").matches) return;
    const button = event.currentTarget;
    const bounds = button.getBoundingClientRect();
    const tag = label.current;
    const x = Math.min(bounds.width-tag.offsetWidth-14, event.clientX-bounds.left+14);
    const y = Math.min(bounds.height-tag.offsetHeight-14, event.clientY-bounds.top+14);
    tag.style.setProperty("--x", Math.max(14,x)+"px");
    tag.style.setProperty("--y", Math.max(14,y)+"px");
  }

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const hide = () => {
      if (document.hidden) {
        resetLabel();
        movie.current.pause();
      }
    };
    document.addEventListener("visibilitychange", hide);
    reduced.addEventListener("change", resetLabel);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      reduced.removeEventListener("change", resetLabel);
    };
  }, []);

  function openFilm() {
    resetLabel();
    setFailed(false);
    setEnded(false);
    setOpen(true);
    dialog.current.showModal();
    const video = movie.current;
    video.src = "/aceboard-blue.mp4";
    video.play().catch(() => {
      // If playback needs a second gesture the native play button stays available.
      if (video.error && dialog.current?.open) setFailed(true);
    });
  }
  function release() {
    const video = movie.current;
    video.pause();
    video.removeAttribute("src");
    video.load();
    setOpen(false);
  }
  return <>
    <section className="film-hero">
      <div className="site-wrap site-hero">
        {children}
        <StudyFilm suspended={open}>
          <button type="button" className="film-stage" onPointerMove={follow}
            onPointerEnter={follow} onPointerLeave={resetLabel} onPointerCancel={resetLabel}
            onClick={openFilm} aria-haspopup="dialog" aria-label={play+" · AceBoard · 1:30"}>
            <span className="film-tag" ref={label}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" d="M3 2L14 8 3 14Z"/></svg>
              {play}
            </span>
          </button>
        </StudyFilm>
      </div>
    </section>
    <dialog ref={dialog} className="film-theatre" aria-label="AceBoard" onClose={release}>
      <video controls playsInline preload="none" ref={movie} aria-label="AceBoard · Own what’s next" aria-describedby="film-story"
        onEnded={()=>setEnded(true)} onPlay={()=>setEnded(false)} onError={()=>setFailed(true)}/>
      <span id="film-story" hidden lang="en">A blue checkmark and the letter A join to form the AceBoard logo. A student studies late. AceBoard brings exam preparation and college guidance together.
        The SAT preview shows a timed Math module, handwritten algebra and an example score report linking to a lesson on slope.
        A vocabulary card explains “mitigate”. Photo solutions, ACT, IELTS, IGCSE and tutor tools are coming soon. JAMB, WAEC and NECO have subject previews. Full tests are in development.
        A student checks a university’s SAT range. Graduates celebrate outdoors. Own what’s next.</span>
      <button className="film-close" type="button" aria-label={t("Close video","Fermer le film","Cerrar vídeo")}
        onClick={()=>dialog.current.close()}><Icon name="close" size={24}/></button>
      {(ended || failed) && <div className="film-finish">
        {failed && <span role="alert">{t("The film couldn’t load.","Film indisponible.","El vídeo no se pudo cargar.")}</span>}
        <a href={href}>{action} <Icon name="right"/></a>
        <button type="button" onClick={()=>{
          if (failed) {setFailed(false);movie.current.load();}
          movie.current.play().catch(()=>setFailed(true));
        }}>{failed?t("Try again","Réessayer","Reintentar"):t("Replay","Revoir","Repetir")}</button>
      </div>}
    </dialog>
  </>;
}
