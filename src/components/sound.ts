export function createSound(toggle: HTMLButtonElement, settingsToggle: HTMLButtonElement, settings: HTMLElement, volume: HTMLInputElement) {
  const label = toggle.querySelector('span')!;
  const media = new Audio();
  media.loop = true;
  media.preload = 'none';
  let context: AudioContext | undefined;
  let output: GainNode | undefined;
  let musicOutput: GainNode | undefined;
  let hasMusic = false;
  let enabled = false;
  let explicitChoice = false;
  let active = false;
  let rampFrame = 0;
  const scheduled = new Set<OscillatorNode>();

  function initialize() {
    try {
      const AudioContextClass = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!context && AudioContextClass) {
        context = new AudioContextClass();
        output = context.createGain();
        output.gain.value = +volume.value;
        output.connect(context.destination);
      }
      if (context && !musicOutput) {
        const source = context.createMediaElementSource(media);
        const gain = context.createGain();
        gain.gain.value = media.volume;
        source.connect(gain).connect(context.destination);
        musicOutput = gain;
        media.volume = 1;
      }
      if (context?.state === 'suspended') void context.resume().catch(() => undefined);
    } catch { /* Audio may be unavailable on this device. */ }
  }
  function fadeMedia(target: number) {
    cancelAnimationFrame(rampFrame);
    if (!hasMusic) return;
    const from = media.volume;
    const start = performance.now();
    if (context && musicOutput) musicOutput.gain.setTargetAtTime(target, context.currentTime, .14);
    const update = (now: number) => {
      const fraction = Math.min(1, (now - start) / 650);
      if (!musicOutput) media.volume = from + (target - from) * fraction;
      if (fraction < 1) rampFrame = requestAnimationFrame(update);
      else if (!enabled || !active) media.pause();
    };
    if (enabled && active && media.paused) void media.play().catch(() => undefined);
    rampFrame = requestAnimationFrame(update);
  }
  function sync() {
    toggle.setAttribute('aria-pressed', String(enabled));
    settingsToggle.hidden = !enabled;
    label.textContent = enabled ? 'Ton an' : 'Ton aus';
    const level = enabled ? +volume.value : 0;
    if (context && output) output.gain.setTargetAtTime(level, context.currentTime, .14);
    fadeMedia(active ? level : 0);
  }
  function setExpanded(expanded: boolean) {
    settings.hidden = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    settingsToggle.setAttribute('aria-expanded', String(expanded));
  }
  toggle.addEventListener('click', () => {
    explicitChoice = true;
    enabled = !enabled;
    if (enabled) initialize();
    setExpanded(enabled);
    sync();
  });
  settingsToggle.addEventListener('click', () => {
    setExpanded(settings.hidden);
    if (!settings.hidden) volume.focus();
  });
  volume.addEventListener('input', sync);
  document.addEventListener('pointerdown', (event) => {
    if (!settings.hidden && !settings.parentElement?.contains(event.target as Node)) setExpanded(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !settings.hidden) {
      setExpanded(false);
      toggle.focus();
    }
  });
  function note(frequency: number, start: number, duration: number, amplitude: number, type: OscillatorType) {
    if (!context || !output || !enabled) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(amplitude, start + .035);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain).connect(output);
    oscillator.start(start);
    oscillator.stop(start + duration + .025);
    scheduled.add(oscillator);
    oscillator.onended = () => {
      scheduled.delete(oscillator);
      oscillator.disconnect();
      gain.disconnect();
    };
  }
  return {
    setMusic(url: string) {
      media.src = url;
      if (context && musicOutput) musicOutput.gain.setValueAtTime(0, context.currentTime);
      else media.volume = 0;
      hasMusic = true;
      if (active && enabled) sync();
    },
    open() {
      active = true;
      if (!explicitChoice) enabled = true;
      if (enabled) initialize();
      sync();
      if (!context) return;
      const now = context.currentTime;
      if (output && enabled) {
        const duration = .62;
        const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
        const paper = context.createBufferSource();
        paper.buffer = buffer;
        const filter = context.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(920, now);
        filter.frequency.linearRampToValueAtTime(2050, now + duration);
        const gain = context.createGain();
        gain.gain.setValueAtTime(.0001, now);
        gain.gain.exponentialRampToValueAtTime(.032, now + .13);
        gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
        paper.connect(filter).connect(gain).connect(output);
        paper.start(now);
        paper.onended = () => { paper.disconnect(); filter.disconnect(); gain.disconnect(); };
      }
      note(145, now + .2, .38, .08, 'triangle');
      note(190, now + .25, .6, .055, 'sine');
      note(660, now + 1.4, 1.6, .048, 'sine');
      note(990, now + 1.4, .9, .019, 'sine');
      note(880, now + 2.15, 1.8, .045, 'sine');
    },
    bells() {
      if (!context || !active) return;
      const now = context.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        note(frequency, now + index * .15, 1.7, .05, 'sine');
        note(frequency * 2.01, now + index * .15, .95, .016, 'sine');
      });
    },
    stop() {
      active = false;
      scheduled.forEach((oscillator) => oscillator.stop());
      fadeMedia(0);
    },
  };
}
