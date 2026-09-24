import type { CSSProperties, JSX } from 'react';
import { Base, PieceSvg, inkOf, shapeProps, type PieceColor } from './frame';




const FACE_STROKE = 2;


function Eye({ x, y, ink }: { x: number; y: number; ink: string }): JSX.Element {
  return <circle cx={x} cy={y} r={2} fill={ink} stroke="none" />;
}


function FaceLine({ d, ink }: { d: string; ink: string }): JSX.Element {
  return <path d={d} fill="none" stroke={ink} strokeWidth={FACE_STROKE} strokeLinecap="round" />;
}


function Pawn({ color }: { color: PieceColor }): JSX.Element {
  const ink = inkOf(color);
  return (
    <PieceSvg setId="funny">
      <g {...shapeProps(color)}>
        <path d="M15.3 13c0-4.1 3.2-7.4 7.2-7.4s7.2 3.3 7.2 7.4z" />
        <path d="M12.8 13h19.4l-1.4 2.8H14.2z" />
        <path d="M15.4 31.6c0-5.6 2.8-9.4 7.1-9.4s7.1 3.8 7.1 9.4z" />
        <circle cx={22.5} cy={17.4} r={7.4} />
        <Base />
      </g>
      <g>
        <Eye x={19.4} y={17.6} ink={ink} />
        <Eye x={25.6} y={17.6} ink={ink} />
        <FaceLine d="M19.8 21.6c1.7 2 3.7 2 5.4 0" ink={ink} />
      </g>
    </PieceSvg>
  );
}


function Rook({ color }: { color: PieceColor }): JSX.Element {
  const ink = inkOf(color);
  return (
    <PieceSvg setId="funny">
      <g {...shapeProps(color)}>
        <path d="M10.8 12.6h5.6v5.2h3.4v-5.2h5.4v5.2h3.4v-5.2h5.6v8.4H10.8z" />
        <path d="M13.4 21h18.2l1.8 10.8H11.6z" />
        <Base />
      </g>
      <g>
        <Eye x={18.6} y={23.4} ink={ink} />
        <Eye x={26.4} y={23.4} ink={ink} />
        <FaceLine d="M18.4 26.6c2.6 2.2 5.6 2.2 8.2 0" ink={ink} />
      </g>
    </PieceSvg>
  );
}


function Knight({ color }: { color: PieceColor }): JSX.Element {
  const ink = inkOf(color);
  return (
    <PieceSvg setId="funny">
      <g {...shapeProps(color)}>
        <path d="M15.2 13 17.4 6.6l2.2 5.6z" />
        <path d="M29.8 13 27.6 6.6l-2.2 5.6z" />
        <path d="M22.5 10.6c5.6 0 9.2 4.4 9.2 10.4v10.6h-18.4V21c0-6 3.6-10.4 9.2-10.4z" />
        <Base />
      </g>
      <g>
        <Eye x={18.6} y={19.2} ink={ink} />
        <Eye x={26.4} y={19.2} ink={ink} />
        
        <FaceLine d="M17.8 24c3.1 1.3 6.3 1.3 9.4 0" ink={ink} />
        <path
          d="M22.5 25.6c2.6 0 4.2 1.7 4.2 3.8v.2h-8.4v-.2c0-2.1 1.6-3.8 4.2-3.8z"
          fill={ink}
          stroke="none"
        />
      </g>
    </PieceSvg>
  );
}


function Bishop({ color }: { color: PieceColor }): JSX.Element {
  const ink = inkOf(color);
  return (
    <PieceSvg setId="funny">
      <g {...shapeProps(color)}>
        <circle cx={22.5} cy={9.4} r={2.6} />
        <path d="M22.5 12.4c4.2 3.6 6.8 8.6 7 13.8.1 1.5-1 2.4-2.6 2.4h-8.8c-1.6 0-2.7-.9-2.6-2.4.2-5.2 2.8-10.2 7-13.8z" />
        <rect x={14.6} y={29.4} width={15.8} height={3.2} rx={1.2} />
        <Base />
      </g>
      <g>
        <Eye x={19.6} y={22} ink={ink} />
        <Eye x={25.4} y={22} ink={ink} />
        <FaceLine d="M18.6 25.6c2.5 2.6 5.3 2.6 7.8 0" ink={ink} />
      </g>
    </PieceSvg>
  );
}


function Queen({ color }: { color: PieceColor }): JSX.Element {
  const ink = inkOf(color);
  return (
    <PieceSvg setId="funny">
      <g {...shapeProps(color)}>
        <path d="M13.4 14.2 18 17.4 22.5 14.6 27 17.4 31.6 14.2 30 26.8H15z" />
        <rect x={14.2} y={26.6} width={16.6} height={3.2} rx={1.2} />
        
        <circle cx={22.5} cy={5.8} r={2.3} />
        <circle cx={26.1} cy={8.4} r={2.3} />
        <circle cx={24.7} cy={12.7} r={2.3} />
        <circle cx={20.3} cy={12.7} r={2.3} />
        <circle cx={18.9} cy={8.4} r={2.3} />
        
        <circle cx={22.5} cy={9.6} r={1.6} fill={ink} stroke="none" />
        <Base />
      </g>
      <g>
        <Eye x={20} y={21.6} ink={ink} />
        <FaceLine d="M23.6 22.4c1-.9 2.4-.9 3.4 0" ink={ink} />
        <FaceLine d="M20 24.8c1.7 1.6 3.6 1.6 5.3 0" ink={ink} />
      </g>
    </PieceSvg>
  );
}


function King({ color }: { color: PieceColor }): JSX.Element {
  const ink = inkOf(color);
  return (
    <PieceSvg setId="funny">
      <g {...shapeProps(color)}>
        <path d="M22.5 3.8v6.4M19.6 6.6h5.8" />
        <path d="M13 28c0-5.4 4.2-9.2 9.5-9.2s9.5 3.8 9.5 9.2z" />
        <path d="M12 13.4 17 17 22.5 12.6 28 17 33 13.4l-1.6 8.6H13.6z" />
        <Base />
      </g>
      <g>
        <Eye x={19.4} y={22.6} ink={ink} />
        <Eye x={25.6} y={22.6} ink={ink} />
        
        <FaceLine d="M17 28.6c2.2-1.6 3.8-.4 4.6 1.8" ink={ink} />
        <FaceLine d="M28 28.6c-2.2-1.6-3.8-.4-4.6 1.8" ink={ink} />
      </g>
    </PieceSvg>
  );
}


export const FUNNY_PIECES: Record<string, (props?: { svgStyle?: CSSProperties }) => JSX.Element> = {
  wP: (props) => <Pawn color="white" {...props} />,
  wR: (props) => <Rook color="white" {...props} />,
  wN: (props) => <Knight color="white" {...props} />,
  wB: (props) => <Bishop color="white" {...props} />,
  wQ: (props) => <Queen color="white" {...props} />,
  wK: (props) => <King color="white" {...props} />,
  bP: (props) => <Pawn color="black" {...props} />,
  bR: (props) => <Rook color="black" {...props} />,
  bN: (props) => <Knight color="black" {...props} />,
  bB: (props) => <Bishop color="black" {...props} />,
  bQ: (props) => <Queen color="black" {...props} />,
  bK: (props) => <King color="black" {...props} />,
};
