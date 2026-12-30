import React, {useEffect,useRef} from "react";

export default function Reveal({className,children}) {
  const root=useRef(null);
  useEffect(()=>{
    if (!window.IntersectionObserver) return;
    const observer=new IntersectionObserver(([entry])=>{
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        observer.disconnect();
      }
    },{threshold:.08});
    observer.observe(root.current);
    return ()=>observer.disconnect();
  },[]);
  return <div ref={root} className={className}>{children}</div>;
}
