/* Lightweight confetti burst (no dependency). Respects reduced motion. */
const COLS = ['#F59E0B', '#10B981', '#38BDF8', '#A78BFA', '#FCD34D'];

export function fireConfetti() {
  if (typeof window === 'undefined') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  Object.assign(cv.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: 150 });
  cv.width = window.innerWidth;
  cv.height = window.innerHeight;
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  const P = Array.from({ length: 75 }, () => ({
    x: Math.random() * cv.width,
    y: -Math.random() * cv.height * 0.45,
    w: 6 + Math.random() * 5,
    h: 4 + Math.random() * 5,
    c: COLS[(Math.random() * 5) | 0],
    vy: 2.6 + Math.random() * 3,
    vx: (Math.random() - 0.5) * 2.2,
    r: Math.random() * 3,
  }));
  let f = 0;
  (function tick() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    P.forEach((p) => {
      p.y += p.vy;
      p.x += p.vx;
      p.r += 0.08;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (++f < 130) requestAnimationFrame(tick);
    else cv.remove();
  })();
}
