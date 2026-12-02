import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createTree } from './tree';

type Phase = 'intro' | 'opening' | 'greeting' | 'finale';

function makeDigit(character: string) {
  const shape = new T.Shape();
  if (character === '0') {
    shape.moveTo(0, .68);
    shape.bezierCurveTo(0, 1.12, .18, 1.38, .45, 1.38);
    shape.bezierCurveTo(.72, 1.38, .9, 1.13, .9, .7);
    shape.bezierCurveTo(.9, .25, .72, 0, .45, 0);
    shape.bezierCurveTo(.17, 0, 0, .25, 0, .68);
    const hole = new T.Path();
    hole.moveTo(.45, .076);
    hole.bezierCurveTo(.60, .076, .663, .32, .663, .68);
    hole.bezierCurveTo(.663, 1.05, .6, 1.3, .45, 1.3);
    hole.bezierCurveTo(.29, 1.3, .235, 1.05, .235, .68);
    hole.bezierCurveTo(.235, .31, .29, .076, .45, .076);
    shape.holes.push(hole);
  } else if (character === '2') {
    shape.moveTo(.007, .01);
    shape.lineTo(.007, .105);
    shape.bezierCurveTo(.48, .57, .645, .82, .645, 1.046);
    shape.bezierCurveTo(.645, 1.22, .553, 1.305, .412, 1.305);
    shape.bezierCurveTo(.281, 1.305, .185, 1.242, .169, 1.16);
    shape.bezierCurveTo(.315, 1.155, .31, .958, .182, .947);
    shape.bezierCurveTo(.03, .932, .005, 1.057, .055, 1.156);
    shape.bezierCurveTo(.135, 1.33, .28, 1.38, .466, 1.38);
    shape.bezierCurveTo(.718, 1.38, .877, 1.248, .877, 1.04);
    shape.bezierCurveTo(.877, .772, .6, .57, .229, .225);
    shape.lineTo(.688, .225);
    shape.quadraticCurveTo(.81, .225, .844, .36);
    shape.lineTo(.89, .36);
    shape.lineTo(.837, .01);
  } else {
    shape.moveTo(.171, .01);
    shape.bezierCurveTo(.256, .35, .453, .716, .708, 1.15);
    shape.lineTo(.24, 1.15);
    shape.quadraticCurveTo(.09, 1.15, .068, 1.014);
    shape.lineTo(.02, 1.014);
    shape.lineTo(.057, 1.374);
    shape.quadraticCurveTo(.15, 1.355, .24, 1.355);
    shape.lineTo(.879, 1.355);
    shape.lineTo(.879, 1.26);
    shape.bezierCurveTo(.652, .824, .496, .366, .433, .01);
  }
  shape.closePath();
  return new T.ExtrudeGeometry(shape, { depth: .12, bevelEnabled: true, bevelSize: .017, bevelThickness: .025, bevelSegments: 3, curveSegments: 18 });
}

function makeYear() {
  const group = new T.Group();
  const face = new T.MeshStandardMaterial({ color: 0xf3c375, metalness: .8, roughness: .26, emissive: 0x5b2b0d, emissiveIntensity: .37 });
  const side = new T.MeshStandardMaterial({ color: 0x9b622f, metalness: .85, roughness: .31 });
  [...'2027'].forEach((character, index) => {
    const mesh = new T.Mesh(makeDigit(character), [face, side]);
    mesh.position.x = index * .99 - 1.93;
    mesh.position.y = -.69;
    group.add(mesh);
  });
  return group;
}

export function createWorld(root: HTMLElement, host: HTMLElement, yearAnchor: HTMLElement, reduced: boolean) {
  if (reduced) return null;
  let renderer: T.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return null;
  }
  const compact = window.matchMedia('(max-width: 700px), (pointer: coarse)').matches;
  const graphics = renderer.getContext();
  const debugRenderer = graphics.getExtension('WEBGL_debug_renderer_info');
  const software = debugRenderer !== null && /swiftshader|llvmpipe|software/i.test(
    String(graphics.getParameter(debugRenderer.UNMASKED_RENDERER_WEBGL)),
  );
  const frameInterval = software ? 1000 / 24 : compact ? 1000 / 40 : 0;
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.33;
  host.append(renderer.domElement);
  const scene = new T.Scene();
  const room = new RoomEnvironment();
  const environment = new T.PMREMGenerator(renderer);
  const reflection = environment.fromScene(room, .04);
  scene.environment = reflection.texture;
  scene.environmentIntensity = .88;
  room.dispose();
  environment.dispose();

  const camera = new T.OrthographicCamera(-6, 6, 3.5, -3.5, .1, 45);
  camera.position.z = 15;
  const front = new T.DirectionalLight(0xffdfac, 2.45);
  front.position.set(-3, 5, 6);
  const side = new T.DirectionalLight(0xff9a5c, 1.24);
  side.position.set(6, -.15, 3);
  scene.add(new T.HemisphereLight(0xfaf0d7, 0x2d0b1c, 1.55), front, side);
  const { group: tree, crown, branches, lights, star } = createTree(compact || software);
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 128;
  const context = shadowCanvas.getContext('2d')!;
  const gradient = context.createRadialGradient(64, 64, 1, 64, 64, 63);
  gradient.addColorStop(0, '#020a06dc');
  gradient.addColorStop(1, '#020a0600');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const shadow = new T.Mesh(new T.PlaneGeometry(5.5, 1.4), new T.MeshBasicMaterial({ map: new T.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false }));
  shadow.position.set(0, .04, -1.7);
  shadow.rotation.x = -.3;
  tree.add(shadow);
  const year = makeYear();
  scene.add(tree, year);
  tree.visible = year.visible = false;
  let phase: Phase = 'intro';
  let width = 0;
  let height = 0;
  let frame = 0;
  let startTime = performance.now();
  let lastFrameTime = 0;
  let failed = false;
  function resize() {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    const requestedRatio = Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.65);
    const ratio = software ? Math.min(requestedRatio, Math.sqrt(900_000 / (width * height))) : requestedRatio;
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    lights.uniforms.pixelRatio.value = ratio;
    const aspect = width / height;
    camera.left = -3.5 * aspect;
    camera.right = 3.5 * aspect;
    camera.updateProjectionMatrix();
    const mobile = width <= 700;
    tree.scale.setScalar(mobile ? Math.min(.51, .65 * aspect + .15) : Math.min(1.02, aspect * .7));
    tree.position.set(mobile ? 0 : camera.right * .48, mobile ? .89 : -2.52, 0);
    if (phase === 'finale') {
      const bounds = yearAnchor.getBoundingClientRect();
      const hostBounds = host.getBoundingClientRect();
      year.position.set(0, 3.5 - (bounds.top - hostBounds.top + bounds.height * .5) / height * 7, 0);
      year.scale.setScalar(Math.min(aspect * 1.48, bounds.height / height * 4.65));
    }
  }
  function animate(now: number) {
    frame = 0;
    if (failed || document.hidden || !tree.visible && !year.visible) return;
    frame = requestAnimationFrame(animate);
    if (now - lastFrameTime < frameInterval) return;
    lastFrameTime = now;
    const elapsed = (now - startTime) / 1000;
    if (tree.visible) {
      const arrival = Math.min(1, elapsed / 3);
      tree.rotation.y = Math.sin(elapsed * .35) * .10 + (1 - arrival) ** 2 * -.25;
      tree.rotation.x = .085 + Math.sin(elapsed * .48) * .018;
      crown.rotation.z = Math.sin(elapsed * .55) * .008;
      branches.forEach((branch, index) => { branch.rotation.y = Math.sin(elapsed * .7 + index * .7) * .017; });
      lights.uniforms.time.value = elapsed;
      star.rotation.y = Math.sin(elapsed * .75) * .19;
    }
    if (year.visible) {
      year.rotation.y = Math.sin(elapsed * .71) * .12 + Math.max(0, 1 - elapsed / 2) ** 2 * -.36;
      year.rotation.x = Math.sin(elapsed * .55) * .043;
      front.position.x = -3 + Math.sin(elapsed * .7) * 2;
    }
    renderer.render(scene, camera);
  }
  function ensureFrame() {
    if (!frame && !failed && !document.hidden && (tree.visible || year.visible)) frame = requestAnimationFrame(animate);
  }
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    failed = true;
    cancelAnimationFrame(frame);
    host.hidden = true;
    root.classList.add('no-webgl');
    root.classList.remove('has-year');
  });
  new ResizeObserver(resize).observe(host);
  document.addEventListener('visibilitychange', ensureFrame);
  document.fonts.ready.then(resize);
  resize();
  return {
    setPhase(next: Phase) {
      if (failed) return;
      phase = next;
      startTime = performance.now();
      lastFrameTime = 0;
      tree.visible = next === 'greeting';
      year.visible = next === 'finale';
      root.classList.toggle('has-year', year.visible);
      host.hidden = !tree.visible && !year.visible;
      if (!host.hidden) resize();
      ensureFrame();
    },
  };
}
