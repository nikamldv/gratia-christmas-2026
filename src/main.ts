import '@fontsource-variable/manrope/wght.css';
import '@fontsource-variable/cormorant-garamond/wght.css';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import './styles/main.css';
import gsap from 'gsap';
import { animateOpening } from './animations/opening';
import { atmosphere } from './scenes/atmosphere';
import { createSound } from './components/sound';
import type { createWorld } from './scenes/world';

gsap.ticker.lagSmoothing(0);

function get<E extends HTMLElement>(selector: string) {
  return document.querySelector<E>(selector)!;
}

type Phase = 'intro' | 'opening' | 'greeting' | 'finale';
const root = get('.experience');
const envelope = get('.envelope');
const stage = get('.envelope-stage');
const intro = get('.intro');
const greeting = get('.greeting');
const finale = get('.finale');
const replay = get<HTMLButtonElement>('.replay');
const open = get<HTMLButtonElement>('.open');
const hit = get<HTMLButtonElement>('.envelope-hit');
const skip = get<HTMLButtonElement>('.skip');
const readAgain = get<HTMLButtonElement>('.read-again');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const particles = atmosphere(get<HTMLCanvasElement>('#atmosphere'), reduced);
const sound = createSound(get('.sound-toggle'), get('.volume-toggle'), get('.sound-settings'), get('#volume'));
const chapters = Array.from(document.querySelectorAll('.chapters li'));
let phase: Phase = 'intro';
let timeline: gsap.core.Timeline | null = null;
let greetingTimer = 0;
let finaleTimer = 0;
let appearance: gsap.core.Tween | null = null;
let manual = false;
let world: ReturnType<typeof createWorld> = null;
let worldRequested = false;
root.classList.add('no-webgl');

function loadWorld() {
  if (reduced || worldRequested) return;
  worldRequested = true;
  void import('./scenes/world').then(({ createWorld }) => {
    world = createWorld(root, get('#world'), get('.finale-year'), reduced);
    if (world) {
      root.classList.remove('no-webgl');
      world.setPhase(phase);
    }
  }).catch(() => undefined);
}

const assets = `${import.meta.env.BASE_URL}assets/`;
void fetch(`${assets}local.json`).then((response) => response.ok ? response.json() : null).then((local: { logo: string | null; music: string | null } | null) => {
  if (local?.music) sound.setMusic(assets + local.music);
  if (!local?.logo) return;
  const logo = new Image();
  logo.alt = 'Logo der Pflegedienst GRATIA GmbH';
  logo.onload = () => {
    get('.brand').prepend(logo);
    const stamp = logo.cloneNode() as HTMLImageElement;
    stamp.alt = '';
    get('.envelope-inscription').replaceChildren(stamp);
    const finalLogo = logo.cloneNode() as HTMLImageElement;
    get('.final-brand').prepend(finalLogo);
  };
  logo.src = assets + local.logo;
}).catch(() => undefined);

function section(next: Phase, moveFocus = true) {
  phase = next;
  if (next !== 'intro') loadWorld();
  root.dataset.phase = next;
  intro.hidden = next !== 'intro' && next !== 'opening';
  greeting.hidden = next !== 'greeting';
  finale.hidden = next !== 'finale';
  skip.hidden = next === 'finale';
  skip.textContent = manual && next === 'greeting' ? 'Zum neuen Jahr' : 'Animation überspringen';
  readAgain.hidden = next !== 'finale';
  const current = next === 'finale' ? 2 : next === 'greeting' ? 1 : 0;
  chapters.forEach((chapter, index) => {
    if (index === current) chapter.setAttribute('aria-current', 'step');
    else chapter.removeAttribute('aria-current');
  });
  world?.setPhase(next);
  if (moveFocus) {
    const focus = next === 'greeting' ? get('#greeting-title') : next === 'finale' ? get('#finale-title') : next === 'intro' ? open : skip;
    const currentFocus = document.activeElement;
    if (!currentFocus?.closest('.sound') && (next === 'opening' || next === 'intro' || currentFocus === document.body || !currentFocus?.closest('section:not([hidden])'))) {
      focus.focus({ preventScroll: true });
    }
  }
}

function showGreeting() {
  section('greeting');
  sound.bells();
  appearance?.kill();
  if (!reduced && !manual) {
    appearance = gsap.fromTo('.greeting .reveal', { opacity: 0, y: 19 }, { opacity: 1, y: 0, stagger: .28, duration: .85, clearProps: 'all', ease: 'power3.out' });
  }
}

function showFinale() {
  appearance?.kill();
  gsap.set('.greeting .reveal, .finale-copy > *', { clearProps: 'all' });
  section('finale');
  if (!manual) {
    particles.finale();
    sound.bells();
    appearance = gsap.fromTo('.finale-copy > *', { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: .13, duration: .85, clearProps: 'all', ease: 'power2.out' });
  }
}

function start() {
  if (phase !== 'intro') return;
  sound.open();
  if (reduced) {
    manual = true;
    showGreeting();
    return;
  }
  open.disabled = hit.disabled = true;
  section('opening');
  gsap.killTweensOf(envelope);
  timeline = animateOpening(root);
  greetingTimer = window.setTimeout(showGreeting, 12_000);
  finaleTimer = window.setTimeout(showFinale, 26_000);
}

function stopSequence() {
  clearTimeout(greetingTimer);
  clearTimeout(finaleTimer);
  timeline?.kill();
  timeline = null;
}

function reset() {
  stopSequence();
  appearance?.kill();
  sound.stop();
  particles.reset();
  manual = false;
  gsap.set('.intro-copy, .open, .envelope, .envelope-light, .envelope-flap, .seal, .letter, .letter-fold, .greeting .reveal, .finale-copy > *', { clearProps: 'all' });
  open.disabled = hit.disabled = false;
  section('intro');
}

open.addEventListener('click', start);
hit.addEventListener('click', start);
replay.addEventListener('click', reset);
skip.addEventListener('click', () => {
  stopSequence();
  manual = true;
  showFinale();
});
readAgain.addEventListener('click', () => {
  stopSequence();
  manual = true;
  showGreeting();
});
if (!reduced) {
  stage.addEventListener('pointermove', (event) => {
    if (phase !== 'intro') return;
    const bounds = stage.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    gsap.to(envelope, { rotationX: -5 - y * 14, rotationY: -7 + x * 20, rotationZ: -5 + x * 3, duration: .55, overwrite: 'auto' });
  });
  const settle = () => {
    if (phase === 'intro') gsap.to(envelope, { rotationX: -5, rotationY: -7, rotationZ: -5, duration: .65, overwrite: 'auto' });
  };
  stage.addEventListener('pointerleave', settle);
  stage.addEventListener('pointercancel', settle);
}
