import gsap from 'gsap';

export function animateOpening(root: HTMLElement) {
  const select = gsap.utils.selector(root);
  const timeline = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
  timeline
    .set(select('.letter'), { visibility: 'visible' }, 0)
    .to(select('.intro-copy, .open'), { autoAlpha: 0, duration: 1.55 }, .15)
    .to(select('.envelope'), { rotationX: 0, rotationY: 0, rotationZ: 0, scale: 1.1, duration: 2.1 }, 0)
    .to(select('.seal'), { y: 62, z: 105, rotation: 28, scale: .65, opacity: 0, duration: 1.75 }, .43)
    .to(select('.envelope-flap'), { rotationX: 169, duration: 3.65 }, 1.65)
    .to(select('.envelope-light'), { opacity: .8, scale: 1.25, duration: 3 }, 2.5)
    .to(select('.letter'), { yPercent: -106, z: 6, duration: 3.2 }, 4.65)
    .to(select('.envelope'), { y: 36, scale: 1.32, duration: 3.2 }, 4.86)
    .to(select('.letter'), { yPercent: -32, z: 140, scale: 1.02, duration: 2.3 }, 7.85)
    .to(select('.letter-fold'), { rotationY: -165, duration: 1.9 }, 8.55)
    .to(select('.envelope-light'), { opacity: .96, scale: 1.9, duration: 1.85 }, 9.55)
    .to(select('.letter'), { scale: 2.75, duration: 1.7 }, 10.1)
    .to(select('.envelope'), { opacity: 0, duration: .65 }, 11.35);
  return timeline;
}
