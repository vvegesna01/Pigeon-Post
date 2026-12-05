/** Clipboard helpers. Browser only. */
export type CopyResult = 'rich' | 'plain' | 'fail';

export async function copyText(txt: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(txt);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/** Selection + execCommand: synchronous, so browsers accept it straight from a click. */
export function copyBySelection(html: string): boolean {
  const box = document.createElement('div');
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:fixed;left:-99999px;top:0;width:640px;background:transparent;';
  box.innerHTML = html;
  document.body.appendChild(box);
  let ok = false;
  try {
    const range = document.createRange();
    range.selectNodeContents(box);
    const sel = window.getSelection()!;
    sel.removeAllRanges();
    sel.addRange(range);
    ok = !!document.execCommand('copy');
    sel.removeAllRanges();
  } catch {
    ok = false;
  }
  box.remove();
  return ok;
}

/** text/html + text/plain via ClipboardItem, falling back to selection copy, then plain text. */
export async function copyRich(html: string, plain: string): Promise<CopyResult> {
  try {
    if (window.isSecureContext && window.ClipboardItem && navigator.clipboard?.write) {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([plain], { type: 'text/plain' }),
        }),
      ]);
      return 'rich';
    }
  } catch {
    /* fall through */
  }
  if (copyBySelection(html)) return 'rich';
  return (await copyText(plain)) ? 'plain' : 'fail';
}
