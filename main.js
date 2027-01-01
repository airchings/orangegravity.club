(() => {
  // 主视觉：橙点在管子里滑动，靠近指针的条会被拉长；静止时就是标志原样
  const svg = document.getElementById('mark');
  const ball = document.getElementById('ball');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (svg && !calm) {
    const bars = [...svg.querySelectorAll('[data-cap]')].map((el, i) => {
      const [x1, y1, x2, y2, r] = el.dataset.cap.split(',').map(Number);
      const len = Math.hypot(x2 - x1, y2 - y1);
      return { el, x1, y1, x2, y2, r, len, ux: 0.32, uy: -0.9474, cx: (x1 + x2) / 2, cy: (y1 + y2) / 2, k: 0, v: 0, to: len, wait: i * 5 };
    });
    bars.forEach(b => { if (b.len > 3) { b.ux = (b.x1 - b.x2) / b.len; b.uy = (b.y1 - b.y2) / b.len; } });
    const tube = bars[2];
    let t = -1, tv = 0, tt = 1, pointer = null, raf = 0, hold = 26, last = 0, debt = 0;
    const draw = b => {
      const h = Math.max(b.k, 0) / 2, r = b.r, nx = -b.uy * r, ny = b.ux * r;
      const ax = b.cx + b.ux * h, ay = b.cy + b.uy * h, bx = b.cx - b.ux * h, by = b.cy - b.uy * h;
      const p = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2), a = `A${r} ${r} 0 0 1 `;
      b.el.setAttribute('d', `M${p(ax - nx, ay - ny)}${a}${p(ax + nx, ay + ny)}L${p(bx + nx, by + ny)}${a}${p(bx - nx, by - ny)}Z`);
    };
    // 固定按 60 步/秒计算，高刷屏和慢机器上速度一致
    const tick = () => {
      let moving = false;
      for (const b of bars) {
        if (b.wait > 0) { b.wait--; moving = true; continue; }
        b.v = (b.v + (b.to - b.k) * 0.055) * 0.84; b.k += b.v;
        if (Math.abs(b.v) + Math.abs(b.to - b.k) > 0.02) moving = true; else { b.k = b.to; b.v = 0; }
      }
      if (hold > 0) { hold--; moving = true; }
      else {
        tv = (tv + (tt - t) * 0.045) * 0.88; t += tv;
        if (t > 1.0) { t = 1.0; tv *= -0.45; }
        if (t < -1.0) { t = -1.0; tv *= -0.45; }
        if (Math.abs(tv) + Math.abs(tt - t) > 0.002) moving = true; else { t = tt; tv = 0; }
      }
      return moving;
    };
    const step = now => {
      debt = Math.min(debt + (last ? now - last : 17), 120); last = now;
      let moving = true;
      while (debt >= 16.6 && moving) { debt -= 16.6; moving = tick(); }
      bars.forEach(draw);
      const h = Math.max(tube.k, 0) / 2;
      ball.setAttribute('cx', (tube.cx + tube.ux * h * t).toFixed(2));
      ball.setAttribute('cy', (tube.cy + tube.uy * h * t).toFixed(2));
      if (moving) raf = requestAnimationFrame(step); else { raf = 0; last = 0; debt = 0; }
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
    const aim = () => {
      for (const b of bars) {
        if (!pointer) { b.to = b.len; continue; }
        const d = (pointer.x - b.cx) / 26;
        b.to = b.len + 15 * Math.exp(-d * d);
      }
      tt = pointer ? Math.max(-1, Math.min(1, ((pointer.x - tube.cx) * tube.ux + (pointer.y - tube.cy) * tube.uy) / (tube.len / 2))) : 1;
      wake();
    };
    const hero = svg.closest('.hero');
    hero.addEventListener('pointermove', e => {
      const m = svg.getScreenCTM(); if (!m) return;
      pointer = { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d }; aim();
    }, { passive: true });
    const leave = () => { pointer = null; aim(); };
    hero.addEventListener('pointerleave', leave);
    hero.addEventListener('pointercancel', leave);
    hero.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') leave(); });
    bars.forEach(draw);
    wake();
  }

  // 贺图大图
  const viewer = document.getElementById('viewer');
  if (viewer && viewer.showModal) {
    const big = viewer.querySelector('img'), save = viewer.querySelector('a');
    document.querySelectorAll('[data-poster]').forEach(a => a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      big.src = a.href; big.alt = a.querySelector('img').alt;
      save.href = a.href; viewer.showModal();
    }));
    viewer.querySelector('button').addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  }

  // 复制邮箱
  const btn = document.getElementById('copy'), said = document.getElementById('copied');
  if (btn && navigator.clipboard) {
    btn.hidden = false;
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText('hello@orangegravity.club'); said.textContent = '已复制'; }
      catch { said.textContent = '复制失败，请手动选择邮箱'; }
      setTimeout(() => { said.textContent = ''; }, 2400);
    });
  }
})();
