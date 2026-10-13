import type { CSSProperties, JSX } from 'react';
import { Base, PieceSvg, shapeProps, type PieceColor } from './frame';




function Pawn({ color }: { color: PieceColor }): JSX.Element {
  return (
    <PieceSvg setId="minimal">
      <g {...shapeProps(color)}>
        <circle cx={22.5} cy={15} r={5.2} />
        <path d="M17.2 31.6c0-4.6 2-8 5.3-11 3.3 3 5.3 6.4 5.3 11z" />
        <Base />
      </g>
    </PieceSvg>
  );
}


function Rook({ color }: { color: PieceColor }): JSX.Element {
  return (
    <PieceSvg setId="minimal">
      <g {...shapeProps(color)}>
        <path d="M10.8 11.5h5.6v6h3.4v-6h5.4v6h3.4v-6h5.6v9H10.8z" />
        <path d="M14.4 20.5h16.2l1.6 8.1H12.8z" />
        <rect x={13.6} y={28.6} width={17.8} height={3.2} rx={1.2} />
        <Base />
      </g>
    </PieceSvg>
  );
}


function Bishop({ color }: { color: PieceColor }): JSX.Element {
  return (
    <PieceSvg setId="minimal">
      <g {...shapeProps(color)}>
        <circle cx={22.5} cy={10.4} r={2.4} />
        <path d="M22.5 13.2c4.3 3.7 6.8 8.8 7 13.9.1 1.5-1 2.4-2.6 2.4h-8.8c-1.6 0-2.7-.9-2.6-2.4.2-5.1 2.7-10.2 7-13.9z" />
        <rect x={14.6} y={29.4} width={15.8} height={3.2} rx={1.2} />
        <Base />
      </g>
    </PieceSvg>
  );
}


function Queen({ color }: { color: PieceColor }): JSX.Element {
  return (
    <PieceSvg setId="minimal">
      <g {...shapeProps(color)}>
        <path d="M12 12.6 17 16.8 19.4 11.8l3.1 4.8 3.1-4.8 2.4 5 5-4.2-3.4 14.2H15.4z" />
        <rect x={14.2} y={27.2} width={16.6} height={3.2} rx={1.2} />
        <Base />
      </g>
    </PieceSvg>
  );
}


function King({ color }: { color: PieceColor }): JSX.Element {
  return (
    <PieceSvg setId="minimal">
      <g {...shapeProps(color)}>
        <path d="M22.5 4.6v9.4M18.4 7.8h8.2" />
        <path d="M12.6 27.4c0-6.6 4-11.4 9.9-11.4s9.9 4.8 9.9 11.4z" />
        <rect x={13.2} y={27.2} width={18.6} height={3.2} rx={1.2} />
        <Base />
      </g>
    </PieceSvg>
  );
}


function Knight({ color }: { color: PieceColor }): JSX.Element {
  return (
    <PieceSvg setId="minimal">
      <g {...shapeProps(color)}>
        <path d="M15.2 31.6 13.6 23.2 16.4 21.6 12.6 20.6 12.6 16.8 16.8 16.8 19 14 21.2 10.8 23 15.4 29.6 31.6Z" />
        <Base />
      </g>
    </PieceSvg>
  );
}


export const MINIMAL_PIECES: Record<string, (props?: { svgStyle?: CSSProperties }) => JSX.Element> =
  {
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
