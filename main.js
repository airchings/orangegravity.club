(() => {
  document.documentElement.classList.add('js');
  const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
  if (menu) {
    const set = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? '关闭' : '菜单'; };
    menu.hidden = false;
    menu.addEventListener('click', () => set(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); menu.focus(); } });
  }
  document.querySelectorAll('[data-copy]').forEach(b => {
    if (!navigator.clipboard) return;
    const out = b.nextElementSibling; b.hidden = false;
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy); out.textContent = '已复制'; }
      catch { out.textContent = '复制失败，请手动选择邮箱'; }
      setTimeout(() => { out.textContent = ''; }, 2400);
    });
  });
})();
