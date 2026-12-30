// One stage. Waypoints are real layout spaces, measured again when a panel
// expands or fonts settle. Only transforms and shader inputs change on scroll.
export function followJourney(stage) {
  const site = stage.closest(".public-site");
  const anchors = [...site.querySelectorAll(".ace-origin,.ace-stop")];
  const travel = matchMedia("(prefers-reduced-motion: no-preference) and (min-width:761px) and (hover:hover) and (pointer:fine) and (not (any-pointer:coarse))");
  let frame, points, width, lastTurn;
  const clamp = value => Math.min(1, Math.max(0,value));
  function measure() {
    width = 84;
    const maxY = Math.max(1,document.documentElement.scrollHeight - innerHeight);
    points = anchors.filter(anchor=>anchor.offsetWidth).map((anchor,index) => {
      const rect = anchor.getBoundingClientRect();
      const y = rect.top + scrollY + rect.height/2;
      const top = anchor.closest("section").getBoundingClientRect().top + scrollY;
      const at = index === 0 ? 0 : Math.min(maxY,Math.max(1,top));
      return index === 0 ? {at,y,x:rect.left+width/2,size:width} : { at, y, x:rect.left+rect.width/2, size:rect.width };
    });
    stage.style.width = width+"px";
    update();
  }
  function update() {
    frame = 0;
    const offset = Math.max(0,scrollY);
    let i=0;
    while (i < points.length-2 && offset >= points[i+1].at) i++;
    const a=points[i], b=points[i+1];
    // Leave enough time to read the section while the Ace rests in its slot.
    const span = Math.max(1,b.at-a.at);
    const duration = Math.min(span*.83,innerHeight*.84);
    const fraction = clamp(1-(b.at-offset)/duration);
    const t = fraction*fraction*(3-2*fraction);
    const mix = field => a[field]+(b[field]-a[field])*t;
    const transit = Math.sin(t*Math.PI);
    const x = mix("x");
    const y = (1-t)*Math.max(a.y-offset,-a.size*.65) + t*(b.y-offset);
    const scale = mix("size")/width*(1-.14*transit);
    const turn = i+t;
    stage.style.transform = "translate3d("+x+"px,"+y+"px,0) translate(-50%,-50%) scale("+scale+")";
    stage.style.setProperty("--roll", ((i%2 ? -1 : 1)*transit*54)+"deg");

    stage.style.opacity = 1-transit*.28;
    if (turn !== lastTurn) {
      lastTurn = turn;
      stage.dataset.turn = turn;
      stage.dispatchEvent(new CustomEvent("ace-turn",{detail:turn}));
    }
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  const observer = new ResizeObserver(measure);
  // On touch screens the browser scrolls independently of JS. Animate each
  // reserved slot in place so the Ace can't drift over text during a swipe.
  const arrivals = new IntersectionObserver(entries=>{
    for (const entry of entries) entry.target.classList.toggle("ace-arrived",entry.isIntersecting);
  });
  function clear() {
    window.removeEventListener("scroll",queue);
    window.removeEventListener("resize",measure);
    observer.disconnect();
    arrivals.disconnect();
    cancelAnimationFrame(frame);
    frame = 0;
    stage.removeAttribute("style");
  }
  function sync() {
    clear();
    if (!travel.matches || anchors.length < 2) {
      anchors.slice(1).forEach(anchor=>arrivals.observe(anchor));
      return;
    }
    measure();
    window.addEventListener("scroll",queue,{passive:true});
    window.addEventListener("resize",measure);
    for (const element of [site,...anchors,...site.querySelectorAll("main > section")]) observer.observe(element);
  }
  travel.addEventListener("change",sync);
  sync();
  return () => {
    clear();
    travel.removeEventListener("change",sync);
  };
}
