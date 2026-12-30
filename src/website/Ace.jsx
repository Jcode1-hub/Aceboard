import React, { useEffect, useRef } from "react";
import { followJourney } from "./journey.js";

export default function Ace({ travel = false, turn = 0 }) {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    const stop = travel ? followJourney(el.parentElement) : null;
    const enabled = matchMedia("(min-width: 1025px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let dispose, cancelled = false, pending = false;
    function clear() {
      el.style.opacity = "0";
      el.previousElementSibling.hidden = false;
      dispose?.();
      dispose = null;
    }
    async function update() {
      if (!enabled.matches) return clear();
      if (dispose || pending || navigator.connection?.saveData) return;
      pending = true;
      try {
        const context = el.getContext("webgl2", {alpha: true, antialias: true});
        if (!context) return;
        const { mountAce } = await import("./aceScene.js");
        if (cancelled || !enabled.matches || context.isContextLost()) return;
        dispose = mountAce(el, context);
        el.style.opacity = "1";
        el.previousElementSibling.hidden = true;
      } catch (error) {
        console.warn("Using the static Ace", error);
        clear();
      } finally {
        pending = false;
      }
    }
    enabled.addEventListener("change", update);
    el.addEventListener("webglcontextlost", clear);
    update();
    return () => {
      cancelled = true;
      stop?.();
      enabled.removeEventListener("change", update);
      el.removeEventListener("webglcontextlost", clear);
      clear();
    };
  }, [travel]);
  useEffect(() => {
    if (travel) return;
    const stage = canvas.current.parentElement;
    stage.dataset.turn = turn;
    stage.dispatchEvent(new CustomEvent("ace-turn", { detail: turn }));
  }, [turn, travel]);
  return (
    <div className="ace-art" aria-hidden="true">
      <img src="/ace.webp" alt="" width="1100" height="1038" />
      <canvas ref={canvas}/>
    </div>
  );
}
