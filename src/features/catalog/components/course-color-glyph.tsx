import { PieceGlyph } from '@/features/board-prefs/components/piece-glyph';


export function CourseColorGlyph({
  color,
  className = 'size-6',
}: {
  
  color: string;
  
  className?: string;
}) {
  if (color === 'WHITE') return <PieceGlyph code="wK" className={className} />;
  if (color === 'BLACK') return <PieceGlyph code="bK" className={className} />;

  
  
  return (
    <span className="flex shrink-0 gap-0.5">
      <PieceGlyph code="wK" className={className} />
      <PieceGlyph code="bK" className={className} />
    </span>
  );
}
