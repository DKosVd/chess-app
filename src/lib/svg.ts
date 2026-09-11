


function looksLikeSvg(value: string): boolean {
  return /^<svg[\s>]/i.test(value.trimStart());
}


export function svgDataUrl(svg: string | null | undefined): string | null {
  if (!svg || !looksLikeSvg(svg)) return null;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
