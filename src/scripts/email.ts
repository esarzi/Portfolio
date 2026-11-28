// Decodes the reversed+base64 address into a mailto link. Built as an external file (no inline JS).
for (const el of document.querySelectorAll<HTMLElement>('[data-obf]')) {
  try {
    const raw = atob(el.dataset.obf ?? '');
    const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
    const addr = [...new TextDecoder().decode(bytes)].reverse().join('');
    if (!/^[^\s@<>"']+@[^\s@<>"']+$/.test(addr)) continue;
    const a = document.createElement('a');
    a.href = 'mailto:' + addr;
    a.textContent = addr;
    el.replaceChildren(a);
  } catch {
    /* leave the fallback text in place */
  }
}
