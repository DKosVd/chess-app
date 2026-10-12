import { useState, type CSSProperties, type JSX } from 'react';
import { PieceSvg } from './frame';




export const VOLUME_IMAGES_BASE = '/pieces/volume';


const PIECE_FILE_NAME: Record<PieceKind, string> = {
  P: 'pawn',
  R: 'rook',
  N: 'knight',
  B: 'bishop',
  Q: 'queen',
  K: 'king',
};


const IMAGE_BOX = { x: -6, y: -27.5, width: 57, height: 76 } as const;


const VOLUME_COLORS = {
  white: {
    fill: '#e1e5ea',
    stroke: '#7d838c',
    body: ['#ffffff', '#e9edf1', '#8c9299', '#c6cbd1'],
    top: ['#ffffff', '#f4f6f8', '#c9ced4', '#e2e6ea'],
    outline: 'rgba(26, 29, 34, 0.26)',
  },
  black: {
    fill: '#3b4048',
    stroke: '#ccd1d8',
    body: ['#c6ccd6', '#6c727c', '#0c0e11', '#5a606a'],
    top: ['#cdd3dd', '#9aa0aa', '#40464f', '#8b919b'],
    outline: 'rgba(236, 239, 243, 0.30)',
  },
} as const;


type VolumeColor = keyof typeof VOLUME_COLORS;


type PieceKind = 'P' | 'R' | 'N' | 'B' | 'Q' | 'K';


function volumeProps(color: VolumeColor): JSX.IntrinsicElements['g'] {
  return {
    fill: VOLUME_COLORS[color].fill,
    stroke: VOLUME_COLORS[color].stroke,
    strokeWidth: 0.8,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  };
}


function VolumeDefs({ id, color }: { id: string; color: VolumeColor }): JSX.Element {
  const c = VOLUME_COLORS[color];
  return (
    <defs>
      <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={c.body[3]} />
        <stop offset="0.22" stopColor={c.body[0]} />
        <stop offset="0.55" stopColor={c.body[1]} />
        <stop offset="1" stopColor={c.body[2]} />
      </linearGradient>
      <linearGradient id={`${id}-top`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={c.top[3]} />
        <stop offset="0.22" stopColor={c.top[0]} />
        <stop offset="0.6" stopColor={c.top[1]} />
        <stop offset="1" stopColor={c.top[2]} />
      </linearGradient>
      <radialGradient id={`${id}-spec`} cx="0.4" cy="0.32" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
        <stop offset="0.55" stopColor="#ffffff" stopOpacity="0.26" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#000000" stopOpacity="0.42" />
        <stop offset="0.6" stopColor="#000000" stopOpacity="0.16" />
        <stop offset="1" stopColor="#000000" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}


function Frustum({
  cx,
  yTop,
  yBottom,
  rxTop,
  rxBottom,
  ry,
  id,
}: {
  cx: number;
  yTop: number;
  yBottom: number;
  rxTop: number;
  rxBottom: number;
  ry: number;
  id: string;
}): JSX.Element {
  return (
    <>
      <ellipse cx={cx} cy={yBottom} rx={rxBottom} ry={ry} />
      <path
        d={`M${cx - rxTop} ${yTop}L${cx - rxBottom} ${yBottom}L${cx + rxBottom} ${yBottom}L${cx + rxTop} ${yTop}Z`}
      />
      <ellipse cx={cx} cy={yTop} rx={rxTop} ry={ry} fill={`url(#${id}-top)`} />
    </>
  );
}


function Spec({ id, x, y, rx, ry }: { id: string; x: number; y: number; rx: number; ry: number }) {
  return <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id}-spec)`} stroke="none" />;
}


function VolumeImage({
  kind,
  color,
  children,
}: {
  kind: PieceKind;
  color: VolumeColor;
  children: JSX.Element[];
}): JSX.Element {
  const id = `volume-${color}-${kind}`;
  const c = VOLUME_COLORS[color];
  const file = `${color}-${PIECE_FILE_NAME[kind]}.png`;
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <PieceSvg setId="volume">
      <VolumeDefs id={id} color={color} />
      <g {...volumeProps(color)}>
        {loaded ? null : (
          <>
            <ellipse
              cx={21.8}
              cy={38.4}
              rx={15.2}
              ry={4.2}
              fill={`url(#${id}-shadow)`}
              stroke="none"
            />
            <g fill={`url(#${id}-body)`} stroke={c.outline} strokeWidth={0.6}>
              {children}
            </g>
          </>
        )}
      </g>
      {failed ? null : (
        <image
          href={`${VOLUME_IMAGES_BASE}/${file}`}
          x={IMAGE_BOX.x}
          y={IMAGE_BOX.y}
          width={IMAGE_BOX.width}
          height={IMAGE_BOX.height}
          opacity={loaded ? 1 : 0}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </PieceSvg>
  );
}


function Pawn({ color }: { color: VolumeColor }): JSX.Element {
  const id = `volume-${color}-P`;
  return (
    <VolumeImage kind="P" color={color}>
      <Frustum id={id} cx={22.5} yTop={32.8} yBottom={36.6} rxTop={11.2} rxBottom={12.2} ry={4.2} />
      <Frustum id={id} cx={22.5} yTop={23.2} yBottom={32.8} rxTop={4.6} rxBottom={9.2} ry={3} />
      <Frustum id={id} cx={22.5} yTop={21.4} yBottom={23.2} rxTop={6.8} rxBottom={6.8} ry={2.4} />
      <circle cx={22.5} cy={14.6} r={5.9} />
      <Spec id={id} x={19.8} y={12} rx={2.6} ry={2} />
      <Spec id={id} x={19.4} y={26.6} rx={1.2} ry={3.2} />
    </VolumeImage>
  );
}


function Rook({ color }: { color: VolumeColor }): JSX.Element {
  const id = `volume-${color}-R`;
  return (
    <VolumeImage kind="R" color={color}>
      <Frustum id={id} cx={22.5} yTop={32.8} yBottom={36.6} rxTop={11.2} rxBottom={12.2} ry={4.2} />
      <Frustum id={id} cx={22.5} yTop={21} yBottom={32.8} rxTop={7.4} rxBottom={9} ry={3} />
      <Frustum id={id} cx={22.5} yTop={18.8} yBottom={21} rxTop={9} rxBottom={9} ry={2.6} />
      <Frustum id={id} cx={16.6} yTop={13.6} yBottom={19} rxTop={2.6} rxBottom={2.6} ry={1.1} />
      <Frustum id={id} cx={22.5} yTop={13.6} yBottom={19} rxTop={2.6} rxBottom={2.6} ry={1.1} />
      <Frustum id={id} cx={28.4} yTop={13.6} yBottom={19} rxTop={2.6} rxBottom={2.6} ry={1.1} />
      <Spec id={id} x={19.4} y={25.4} rx={1.3} ry={3.2} />
    </VolumeImage>
  );
}


function Bishop({ color }: { color: VolumeColor }): JSX.Element {
  const id = `volume-${color}-B`;
  return (
    <VolumeImage kind="B" color={color}>
      <Frustum id={id} cx={22.5} yTop={32.8} yBottom={36.6} rxTop={11.2} rxBottom={12.2} ry={4.2} />
      <Frustum id={id} cx={22.5} yTop={23} yBottom={32.8} rxTop={4.2} rxBottom={9.2} ry={3} />
      <Frustum id={id} cx={22.5} yTop={21.2} yBottom={23} rxTop={7.4} rxBottom={7.4} ry={2.4} />
      <path d="M17.4 21.2c0-4.6 2.3-8.6 5.1-11.8 2.8 3.2 5.1 7.2 5.1 11.8z" />
      <circle cx={22.5} cy={8.8} r={2.4} />
      <Spec id={id} x={19.4} y={16.8} rx={2.4} ry={3.4} />
      <Spec id={id} x={21.4} y={7.8} rx={1.2} ry={1} />
    </VolumeImage>
  );
}


function Queen({ color }: { color: VolumeColor }): JSX.Element {
  const id = `volume-${color}-Q`;
  return (
    <VolumeImage kind="Q" color={color}>
      <Frustum id={id} cx={22.5} yTop={32.8} yBottom={36.6} rxTop={11.2} rxBottom={12.2} ry={4.2} />
      <Frustum id={id} cx={22.5} yTop={23} yBottom={32.8} rxTop={4.8} rxBottom={9.2} ry={3} />
      <Frustum id={id} cx={22.5} yTop={21.2} yBottom={23} rxTop={7.8} rxBottom={7.8} ry={2.4} />
      <Frustum id={id} cx={22.5} yTop={17.6} yBottom={21.2} rxTop={8.6} rxBottom={7.4} ry={2.6} />
      <circle cx={14.6} cy={15.8} r={2.1} />
      <circle cx={22.5} cy={14.6} r={2.1} />
      <circle cx={30.4} cy={15.8} r={2.1} />
      <Spec id={id} x={19} y={19.4} rx={2.2} ry={2.6} />
      <Spec id={id} x={21.4} y={13.4} rx={1.2} ry={1.1} />
    </VolumeImage>
  );
}


function King({ color }: { color: VolumeColor }): JSX.Element {
  const id = `volume-${color}-K`;
  return (
    <VolumeImage kind="K" color={color}>
      <Frustum id={id} cx={22.5} yTop={32.8} yBottom={36.6} rxTop={11.2} rxBottom={12.2} ry={4.2} />
      <Frustum id={id} cx={22.5} yTop={23} yBottom={32.8} rxTop={4.8} rxBottom={9.2} ry={3} />
      <Frustum id={id} cx={22.5} yTop={21.2} yBottom={23} rxTop={8.2} rxBottom={8.2} ry={2.4} />
      <path d="M14.2 21.2c0-5.4 3.7-9.6 8.3-9.6s8.3 4.2 8.3 9.6z" />
      <path d="M22.5 4.4v10M18.4 7.8h8.2" fill="none" />
      <Spec id={id} x={19} y={17.4} rx={2.6} ry={3.4} />
    </VolumeImage>
  );
}


function Knight({ color }: { color: VolumeColor }): JSX.Element {
  const id = `volume-${color}-N`;
  return (
    <VolumeImage kind="N" color={color}>
      <Frustum id={id} cx={22.5} yTop={32.8} yBottom={36.6} rxTop={11.2} rxBottom={12.2} ry={4.2} />
      <Frustum id={id} cx={24.4} yTop={23.4} yBottom={32.8} rxTop={5} rxBottom={9} ry={3} />
      <path d="M12.4 20.4C13 16.4 15.2 13.6 17.8 12.4l1-3 1.6 3.2c2.6 1 4.8 3 6.6 6 2 3.4 3.2 7.8 3.4 14.2H15c-1.4-3.8-2.4-8-2.6-12.4z" />
      <ellipse cx={19.6} cy={12.6} rx={4.2} ry={1.9} fill={`url(#${id}-top)`} />
      <Spec id={id} x={16.6} y={17.8} rx={2.2} ry={3.4} />
      <Spec id={id} x={19} y={11} rx={1.4} ry={1} />
    </VolumeImage>
  );
}


export const VOLUME_PIECES: Record<string, (props?: { svgStyle?: CSSProperties }) => JSX.Element> =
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
