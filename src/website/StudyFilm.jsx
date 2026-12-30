import React, { useEffect, useRef, useState } from "react";

// Local edit of Mixkit #50133 and #50109, Stock Video Free License.
// https://mixkit.co/free-stock-video/a-young-man-wearing-a-hoodie-studying-at-night-in-50133/
// https://mixkit.co/free-stock-video/a-student-making-notes-and-mathematical-charts-on-the-notebook-50109/
import {t,useLanguage} from "./language.js";

export default function StudyFilm({children, suspended = false}) {
  useLanguage();
  const film = useRef(null);
  const [playing,setPlaying] = useState(false);
  const [failed,setFailed] = useState(false);
  const manual = useRef(null);
  useEffect(()=>{
    const video = film.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function sync() {
      if (!suspended && visible && !document.hidden && (manual.current ?? (!reduced.matches && !navigator.connection?.saveData))) {
        video.play().catch(()=>{}); // A browser may require an explicit play gesture.
      } else video.pause();
    }
    function preferenceChanged() {
      manual.current = null;
      sync();
    }
    const observer = new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    document.addEventListener("visibilitychange",sync);
    reduced.addEventListener("change",preferenceChanged);
    return ()=>{
      observer.disconnect();
      document.removeEventListener("visibilitychange",sync);
      reduced.removeEventListener("change",preferenceChanged);
      video.pause();
    };
  },[suspended]);
  function toggle() {
    const video = film.current;
    manual.current = video.paused;
    if (manual.current) video.play().catch(()=>setFailed(true));
    else video.pause();
  }
  return <div className="study-film">
    <div className="study-preview">
      <video ref={film} src="/study.mp4" poster="/study.webp" muted playsInline loop preload="none"
        aria-hidden="true" onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setFailed(true)}/>
      {!failed && <button onClick={toggle} aria-label={playing ? t("Pause study video","Mettre la vidéo en pause","Pausar vídeo") : t("Play study video","Lire la vidéo","Reproducir vídeo")}>
        <svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d={playing ? "M4 3h4v14H4zM12 3h4v14h-4z" : "M5 2v16l13-8z"}/>
        </svg>
      </button>}
    </div>
    {children}
  </div>;
}
