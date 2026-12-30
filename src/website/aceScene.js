import { Scene, OrthographicCamera, WebGLRenderer, Group, Mesh, SphereGeometry, ShaderMaterial, Shape } from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";

// Model one half of the silhouette, then inflate it symmetrically in depth.
function castSpade(material) {
  const outline = new Shape();
  outline.moveTo(0, .9);
  outline.bezierCurveTo(.14, .69, .81, .34, .81, -.07);
  outline.bezierCurveTo(.81, -.45, .43, -.63, .112, -.348);
  outline.bezierCurveTo(.125, -.56, .24, -.72, .37, -.82);
  outline.quadraticCurveTo(.40, -.859, .31, -.85);
  outline.quadraticCurveTo(.12, -.824, 0, -.825);
  const points = outline.getPoints(32);
  const n = 104;
  const surface = new MarchingCubes(n, material, false, false, 90000);
  surface.isolation = 0;
  const axis = Array.from({length:n}, (_, i) => 2*i/n - 1);

  const field = new Float32Array(n*n);
  for (const [iy, y] of axis.entries()) {
    for (const [ix, rawX] of axis.entries()) {
      const x = Math.abs(rawX);
      let inside = false, distance2 = 4;
      for (let i = 1; i < points.length; i++) {
        const a = points[i-1], b = points[i];
        const u = b.x-a.x, v = b.y-a.y;
        if ((a.y > y) !== (b.y > y) && x < a.x + u*(y-a.y)/v) inside = !inside;
        const t = Math.max(0, Math.min(1, ((x-a.x)*u + (y-a.y)*v)/(u*u+v*v)));
        distance2 = Math.min(distance2, (x-a.x-u*t)**2 + (y-a.y-v*t)**2);
      }
      const distance = Math.sqrt(distance2) * (inside ? 1 : -1);
      field[ix + iy*n] = distance;
    }
  }
  // Smooth the ridge where the two lobes meet, keeping the tip and foot defined.
  const buffer = new Float32Array(n*n);
  for (let pass = 0; pass < 28; pass++) {
    for (let i = n; i < n*n-n; i++) buffer[i] = .2*(field[i]+field[i-1]+field[i+1]+field[i+n]+field[i-n]);
    field.set(buffer.subarray(n,n*n-n),n);
  }
  for (let z = 0; z < n; z++) {
    for (let i = 0; i < n*n; i++) surface.field[i+z*n*n] = field[i] - 4.2*axis[z]**2;
  }
  surface.update();
  return surface;
}

// Studio reflections in view space. Broad softboxes with narrow blue rim lights.
function chrome() {
  return new ShaderMaterial({
    uniforms: { opening: { value: 0 } },
    vertexShader: `
      uniform float opening;
      varying vec3 normalV;
      varying vec3 point;
      void main(){
        normalV = normalMatrix * normal;
        point = position;
        vec3 pos = position;
        // Curl the two lobes outwards on the way to the next section.
        pos.x *= 1. + opening * .29;
        pos.z += opening * .5 * abs(pos.x);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.);
      }`,
    fragmentShader: `
      uniform float opening;
      varying vec3 normalV;
      varying vec3 point;
      float strip(float x,float w,float blur){return 1.-smoothstep(w,w+blur,abs(x));}
      void main(){
        vec3 p = point;
        // Open a curved seam and light its edges as the next panel comes in.
        float seam = abs(p.x + .085*sin(p.y*5.)) - .29*opening*opening;
        if (seam < 0.) discard;
        vec3 n = normalize(normalV);
        n = normalize(n + vec3(.045*sin(p.y*8.+p.x*4.), .035*cos(p.x*8.-p.y*3.),0.));
        vec3 r = reflect(vec3(0.,0.,-1.),n);
        float h = r.y + .25*r.x + .20*sin(4.*r.x+2.*r.z) + .13*cos(5.*r.z);
        vec3 ink = vec3(.04,.055,.088);
        vec3 steel = vec3(.61,.66,.74);
        vec3 c = mix(steel,vec3(.99),smoothstep(-1.,.2,h));
        c = mix(c,ink,strip(h+.32,.026,.27));
        c = mix(c,vec3(.97,.98,1.),strip(h+.48,.012,.074));
        c = mix(c,ink,strip(h-.51,.014,.19)*.94);
        c = mix(c,vec3(1.),strip(h-.74,.09,.18));
        float s = r.x-.24*r.y+.16*sin(5.*r.y);
        c = mix(c,ink,strip(s+.81,.045,.16)*.9);
        c = mix(c,vec3(1.),strip(s+.69,.006,.065));
        c = mix(c,vec3(.13,.30,.84),strip(h+.69,.014,.22)*smoothstep(.12,.83,-r.z+.28));
        c = mix(c,vec3(.26,.42,.86),strip(h+1.01,.03,.34)*.72);
        c = mix(c,vec3(.98),strip(h+1.18,.035,.21));
        c = mix(c,ink,strip(r.z+.57-.18*r.y,.012,.12)*.74);
        c = mix(c,vec3(.94,.96,1.),1.-smoothstep(.01,.18,n.z));
        c = mix(c,vec3(.48,.68,1.),opening*(1.-smoothstep(0.,.035,seam)));
        gl_FragColor = vec4(c,1.);
      }`
  });
}

export function mountAce(canvas, context) {
  const renderer = new WebGLRenderer({canvas, context, alpha:true, antialias:true});
  const camera = new OrthographicCamera(-1.23,1.23,1.16,-1.16,.1,10);
  camera.position.z = 4;
  const scene = new Scene(), group = new Group(), material = chrome();
  const spade = castSpade(material);
  group.add(spade);
  const beadMaterial = chrome();
  const sphere = new SphereGeometry(1,48,32);
  for (const [x,y,size] of [[-.94,.56,.102],[-.76,.81,.038],[.94,-.45,.137],[.71,-.75,.048]]) {
    const bead = new Mesh(sphere,beadMaterial);
    bead.position.set(x,y,0);
    bead.scale.setScalar(size);
    group.add(bead);
  }
  scene.add(group);
  let frame = 0, targetX = 0, targetY = 0, x = 0, y = 0;
  let position = 0, progress = 0;
  function turn(event) {
    position = event.detail;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function draw() {
    x += (targetX-x)*.115;
    y += (targetY-y)*.115;
    progress += (position-progress)*.4;
    const twist = Math.sin(progress*2.4);
    material.uniforms.opening.value = Math.abs(Math.sin(progress*Math.PI));
    spade.rotation.set(.12+y+twist*.34, -.22+x+.68*Math.sin(progress*Math.PI)+.16*twist, -.09+x*.18+Math.sin(progress*1.4)*.22);
    group.position.y = -.015+y*.13;
    for (let i=1; i<group.children.length; i++) {
      const bead = group.children[i];
      if (!bead.userData.start) bead.userData.start = bead.position.clone();
      const {x:bx,y:by} = bead.userData.start;
      const angle = progress*1.45;
      bead.position.set(bx*Math.cos(angle)-by*Math.sin(angle), bx*Math.sin(angle)+by*Math.cos(angle),0);
      bead.position.multiplyScalar(1-.18*Math.abs(Math.sin(angle)));
    }
    renderer.render(scene,camera);
    frame = Math.abs(targetX-x)+Math.abs(targetY-y)+Math.abs(progress-position) > .002 ? requestAnimationFrame(draw) : 0;
  }
  function move(event) {
    const rect = canvas.getBoundingClientRect();
    const reset = event.type === 'pointerleave' || event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
    targetX = reset ? 0 : ((event.clientX-rect.left)/rect.width-.5)*.7;
    targetY = reset ? 0 : ((event.clientY-rect.top)/rect.height-.5)*.46;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  renderer.setSize(1100,1038,false);
  const stage = canvas.parentElement;
  stage.addEventListener('ace-turn',turn);
  position = progress = Number(stage.dataset.turn || 0);
  draw();
  window.addEventListener('pointermove', move);
  document.documentElement.addEventListener('pointerleave', move);
  return () => {
    cancelAnimationFrame(frame);
    stage.removeEventListener('ace-turn',turn);
    window.removeEventListener('pointermove',move);
    document.documentElement.removeEventListener('pointerleave',move);
    spade.geometry.dispose();
    sphere.dispose();
    beadMaterial.dispose();
    material.dispose();
    renderer.dispose();
  };
}
