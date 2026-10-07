


export interface LineTitle {
  
  title: string;
  
  subtitle: string | null;
}

export function splitLineTitle(title: string): LineTitle {
  const [name = '', ...rest] = title.split('|');
  const trimmedName = name.trim();
  const subtitle = rest.join('|').trim();

  if (subtitle === '') return { title: trimmedName, subtitle: null };
  
  
  if (trimmedName === '') return { title: subtitle, subtitle: null };
  return { title: trimmedName, subtitle };
}
