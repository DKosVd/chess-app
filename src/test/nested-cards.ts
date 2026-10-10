


const PANEL_SHADOW = 'shadow-[var(--shadow-1)]';


const INTERACTIVE = 'button, a, label, summary, input, select, textarea';

function classesOf(el: Element): string {
  return typeof el.className === 'string' ? el.className : '';
}


export function isPanel(el: Element): boolean {
  if (el.closest(INTERACTIVE)) return false;
  const cls = classesOf(el);
  if (!/(^|\s)bg-surface(\s|$)/.test(cls)) return false;
  if (!/(^|\s)rounded-/.test(cls)) return false;
  if (/border-(transparent|0)(\s|$)/.test(cls)) return false;
  return /(^|\s)border(\s|$)/.test(cls) || cls.includes(PANEL_SHADOW);
}


export function nestedCards(root: ParentNode = document.body): string[] {
  const panels = [...root.querySelectorAll('*')].filter(isPanel);
  return panels
    .filter((el) => panels.some((other) => other !== el && other.contains(el)))
    .map((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60));
}
