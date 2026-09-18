


export async function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      
    }
  }

  if (!legacyCopy(text)) throw new Error('clipboard unavailable');
}


function legacyCopy(text: string): boolean {
  
  if (typeof document.execCommand !== 'function') return false;

  const active = document.activeElement;
  const area = document.createElement('textarea');
  area.value = text;
  
  area.setAttribute('readonly', '');
  
  area.style.position = 'fixed';
  area.style.top = '0';
  area.style.left = '-9999px';
  document.body.append(area);

  try {
    area.select();
    
    area.setSelectionRange(0, text.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    area.remove();
    if (active instanceof HTMLElement) active.focus();
  }
}
