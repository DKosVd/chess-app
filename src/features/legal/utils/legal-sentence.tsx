import { Fragment, type ReactNode } from 'react';


export function legalSentence(template: string, nodes: Record<string, ReactNode>): ReactNode[] {
  return template.split(/(\{[a-zA-Z]+\})/u).map((part, index) => {
    const key = /^\{([a-zA-Z]+)\}$/u.exec(part)?.[1];
    if (key && key in nodes) {
      return <Fragment key={`${key}-${index}`}>{nodes[key]}</Fragment>;
    }
    return part;
  });
}
