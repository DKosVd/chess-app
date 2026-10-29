import { fenToBoardSvg } from '@/lib/fen-svg';
import { svgDataUrl } from '@/lib/svg';


export function boardPreviewUrl(
  svg: string | null | undefined,
  fen: string,
  size: number,
): string | null {
  return svgDataUrl(svg) ?? svgDataUrl(fenToBoardSvg(fen, size));
}
