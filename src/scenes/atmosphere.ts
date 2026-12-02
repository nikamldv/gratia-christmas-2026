type Layer = { x: number; y: number; speed: number; size: number; drift: number; gold: boolean };
type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number; light: number };

export function atmosphere(canvas: HTMLCanvasElement, reduced: boolean) {
  const context = canvas.getContext('2d');
  if (!context || reduced) return { finale: () => undefined, reset: () => undefined };
  const compact = matchMedia('(max-width: 700px), (pointer: coarse)').matches;
  const flakes: Layer[] = Array.from({ length: compact ? 115 : 240 }, (_, index) => ({
    x: Math.random(), y: Math.random(), speed: 10 + Math.random() ** 2 * 39,
    size: .45 + Math.random() ** 2 * 2.5, drift: 3 + Math.random() * 14, gold: index % 8 === 0,
  }));
  const sparks: Spark[] = [];
  let width = 0;
  let height = 0;
  let previousTime = 0;
  let finaleTime = 0;
  let burstIndex = 0;
  let frame = 0;
  const schedule = [0, .6, 1.2, 2.2, 3.4, 4.3, 5.2, 6.7, 7.7];
  const spots = [[.19, .28], [.81, .21], [.52, .15], [.8, .39], [.24, .45], [.12, .2], [.91, .27], [.32, .15], [.73, .18]];
  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 1.6);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context!.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function burst(index: number) {
    const [x, y] = spots[index];
    for (let ray = 0; ray < (compact ? 36 : 65); ray++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 44 + Math.random() * (compact ? 78 : 150);
      sparks.push({ x: width * x, y: height * y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, life: .65 + Math.random() * 1.5, light: 53 + Math.random() * 37 });
    }
  }
  function tick(now: number) {
    frame = 0;
    if (document.hidden) return;
    const delta = Math.min(.04, (now - previousTime) / 1000 || 0);
    previousTime = now;
    context!.clearRect(0, 0, width, height);
    const elapsed = finaleTime ? (now - finaleTime) / 1000 : 0;
    if (finaleTime && burstIndex < schedule.length && elapsed >= schedule[burstIndex]) burst(burstIndex++);
    flakes.forEach((flake, index) => {
      flake.y = (flake.y + flake.speed * delta / Math.max(1, height)) % 1;
      const x = flake.x * width + Math.sin(now * .00055 + index) * flake.drift;
      const y = flake.y * height;
      const twinkle = .42 + Math.sin(now * .0015 + index) * .22;
      const confetti = !!finaleTime && elapsed < 9 && index % 4 === 0;
      context!.fillStyle = flake.gold || confetti ? `rgba(255,210,126,${twinkle})` : `rgba(255,247,233,${twinkle * .86})`;
      if (confetti) {
        context!.save();
        context!.translate(x, y);
        context!.rotate(now * .003 + index);
        context!.fillRect(0, 0, flake.size * 3, Math.max(1, flake.size));
        context!.restore();
      } else if (flake.gold && flake.size > 1.45) {
        context!.fillRect(x - flake.size * 1.6, y, flake.size * 3.2, .8);
        context!.fillRect(x, y - flake.size * 1.6, .8, flake.size * 3.2);
      } else {
        context!.beginPath();
        context!.arc(x, y, flake.size, 0, Math.PI * 2);
        context!.fill();
      }
    });
    for (let index = sparks.length - 1; index >= 0; index--) {
      const spark = sparks[index];
      spark.age += delta;
      if (spark.age >= spark.life) {
        sparks.splice(index, 1);
        continue;
      }
      const opacity = 1 - spark.age / spark.life;
      const lastX = spark.x;
      const lastY = spark.y;
      spark.x += spark.vx * delta;
      spark.y += spark.vy * delta;
      spark.vx *= 1 - delta * 1.1;
      spark.vy += 42 * delta;
      context!.strokeStyle = `hsl(41 90% ${spark.light}% / ${opacity})`;
      context!.beginPath();
      context!.moveTo(lastX - spark.vx * .04, lastY - spark.vy * .04);
      context!.lineTo(spark.x, spark.y);
      context!.stroke();
    }
    frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !frame) frame = requestAnimationFrame(tick);
  });
  resize();
  frame = requestAnimationFrame(tick);
  return {
    finale() { finaleTime = performance.now(); burstIndex = 0; },
    reset() { finaleTime = 0; sparks.length = 0; },
  };
}
