// 复制邮箱按钮；没有剪贴板权限时按钮不显示，邮箱链接照常可用
document.querySelectorAll('[data-copy]').forEach(b => {
  if (!navigator.clipboard) return;
  b.hidden = false;
  const out = b.nextElementSibling;
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); out.textContent = '已复制'; }
    catch { out.textContent = b.dataset.copy; }
  });
});
