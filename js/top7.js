/* v7 のヒーロー用の動き。JavaScript が無効でも内容はすべて表示されます。 */
(() => {
  'use strict';
  const d = document;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const hv = d.querySelector('.hv');
  if (!hv) return;

  // 背景で、点と線がゆっくり動く。data-net="light" は明るい背景用（青い線）、"dark" は青い背景用（白い線）
  const bg = hv.querySelector('.hv-bg');
  const mode = bg && bg.dataset.net;
  if (mode) {
    const light = mode === 'light';
    const cv = d.createElement('canvas');
    cv.className = 'hv-net';
    cv.setAttribute('aria-hidden', 'true');
    if (!light) cv.style.mixBlendMode = 'screen';
    bg.appendChild(cv);
    const ctx = cv.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const lineC = light ? '50,122,250' : '120,215,255', dotC = light ? '27,47,155' : '225,250,255';
    let W = 0, H = 0, pts = [], run = true, raf = 0;
    function size() {
      W = bg.clientWidth; H = bg.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(90, Math.max(30, W / 16)));
      pts = Array.from({ length: n }, () => {
        const x = Math.random() * W, band = H * (0.85 - 0.6 * (x / W));
        return { x, y: band + (Math.random() - 0.5) * H * 0.75, vx: (Math.random() - 0.5) * 0.26 + 0.12, vy: (Math.random() - 0.5) * 0.2 - 0.05, r: Math.random() * 2 + 0.8, p: Math.random() * 6.28 };
      });
    }
    function draw(t) {
      raf = 0;
      if (!run) return;
      ctx.clearRect(0, 0, W, H);
      const link = Math.max(90, Math.min(165, W / 9));
      for (const a of pts) {
        a.x += a.vx; a.y += a.vy;
        if (a.x > W + 20) a.x = -20; if (a.x < -20) a.x = W + 20;
        if (a.y > H + 20) a.y = -20; if (a.y < -20) a.y = H + 20;
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        for (let k = i + 1; k < pts.length; k++) {
          const a = pts[i], b = pts[k], dx = a.x - b.x, dy = a.y - b.y, q = dx * dx + dy * dy;
          if (q < link * link) {
            ctx.strokeStyle = 'rgba(' + lineC + ',' + ((light ? 0.26 : 0.5) * (1 - Math.sqrt(q) / link)).toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const a of pts) {
        const g = 0.55 + 0.45 * Math.sin(t / 900 + a.p);
        ctx.fillStyle = 'rgba(' + dotC + ',' + ((light ? 0.3 : 0.55) + (light ? 0.25 : 0.45) * g).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.29); ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }
    size();
    addEventListener('resize', size);
    setTimeout(() => {
      new IntersectionObserver(es => { run = es[0].isIntersecting; if (run && !raf) raf = requestAnimationFrame(draw); }).observe(hv);
      d.addEventListener('visibilitychange', () => { run = !d.hidden; if (run && !raf) raf = requestAnimationFrame(draw); });
    }, 1800);
  }

  // マウスの動きに合わせて、イラストと札がわずかに動く（PCのみ）
  const art = hv.querySelector('.hv-art');
  if (art && matchMedia('(hover:hover) and (min-width:901px)').matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf2 = 0;
    function step() {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      art.style.translate = (cx * 14).toFixed(1) + 'px ' + (cy * 8).toFixed(1) + 'px';
      raf2 = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(step) : 0;
    }
    hv.addEventListener('pointermove', e => {
      const r = hv.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
      if (!raf2) raf2 = requestAnimationFrame(step);
    });
    hv.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf2) raf2 = requestAnimationFrame(step); });
  }
})();
