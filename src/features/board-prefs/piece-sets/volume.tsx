import type { CSSProperties, JSX } from 'react';
import { PieceSvg } from './frame';




const VOLUME_COLORS = {
  white: {
    fill: '#e1e5ea',
    stroke: '#7d838c',
    body: ['#ffffff', '#eef1f4', '#c7ccd2', '#868d96'],
    top: ['#ffffff', '#fbfcfd', '#eef1f4', '#d7dce2'],
    outline: 'rgba(26, 29, 34, 0.26)',
  },
  black: {
    fill: '#3b4048',
    stroke: '#ccd1d8',
    body: ['#a2a8b2', '#636973', '#2c3138', '#0a0c10'],
    top: ['#b9bfc9', '#8b919b', '#565d67', '#2f353d'],
    outline: 'rgba(236, 239, 243, 0.30)',
  },
} as const;


type VolumeColor = keyof typeof VOLUME_COLORS;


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
      
      <linearGradient
        id={`${id}-body`}
        gradientUnits="userSpaceOnUse"
        x1="9"
        y1="3"
        x2="37"
        y2="41"
      >
        <stop offset="0" stopColor={c.body[0]} />
        <stop offset="0.34" stopColor={c.body[1]} />
        <stop offset="0.72" stopColor={c.body[2]} />
        <stop offset="1" stopColor={c.body[3]} />
      </linearGradient>
      
      <linearGradient
        id={`${id}-top`}
        gradientUnits="userSpaceOnUse"
        x1="14"
        y1="3"
        x2="30"
        y2="40"
      >
        <stop offset="0" stopColor={c.top[0]} />
        <stop offset="0.4" stopColor={c.top[1]} />
        <stop offset="0.78" stopColor={c.top[2]} />
        <stop offset="1" stopColor={c.top[3]} />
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


function VolumePiece({
  id,
  color,
  children,
}: {
  id: string;
  color: VolumeColor;
  children: JSX.Element[];
}): JSX.Element {
  const c = VOLUME_COLORS[color];
  return (
    <PieceSvg setId="volume">
      <VolumeDefs id={id} color={color} />
      <g {...volumeProps(color)}>
        <ellipse cx={21.8} cy={38.4} rx={15.2} ry={4.2} fill={`url(#${id}-shadow)`} stroke="none" />
        <g fill={`url(#${id}-body)`} stroke={c.outline} strokeWidth={0.6}>
          {children}
        </g>
      </g>
    </PieceSvg>
  );
}


function Pawn({ color }: { color: VolumeColor }): JSX.Element {
  const id = `volume-${color}-P`;
  return (
    <VolumePiece id={id} color={color}>
      <Frustum id={id} cx={22.5} yTop={32.8} yBottom={36.6} rxTop={11.2} rxBottom={12.2} ry={4.2} />
      <Frustum id={id} cx={22.5} yTop={23.2} yBottom={32.8} rxTop={4.6} rxBottom={9.2} ry={3} />
      <Frustum id={id} cx={22.5} yTop={21.4} yBottom={23.2} rxTop={6.8} rxBottom={6.8} ry={2.4} />
      <circle cx={22.5} cy={14.6} r={5.9} />
      <Spec id={id} x={19.8} y={12} rx={2.6} ry={2} />
      <Spec id={id} x={19.4} y={26.6} rx={1.2} ry={3.2} />
    </VolumePiece>
  );
}


function Rook({ color }: { color: VolumeColor }): JSX.Element {
  const id = `volume-${color}-R`;
  return (
    <VolumePiece id={id} color={color}>
      <Frustum id={id} cx={22.5} yTop={32.8} yBottom={36.6} rxTop={11.2} rxBottom={12.2} ry={4.2} />
      <Frustum id={id} cx={22.5} yTop={21} yBottom={32.8} rxTop={7.4} rxBottom={9} ry={3} />
      <Frustum id={id} cx={22.5} yTop={18.8} yBottom={21} rxTop={9} rxBottom={9} ry={2.6} />
      <Frustum id={id} cx={16.6} yTop={13.6} yBottom={19} rxTop={2.6} rxBottom={2.6} ry={1.1} />
      <Frustum id={id} cx={22.5} yTop={13.6} yBottom={19} rxTop={2.6} rxBottom={2.6} ry={1.1} />
      <Frustum id={id} cx={28.4} yTop={13.6} yBottom={19} rxTop={2.6} rxBottom={2.6} ry={1.1} />
      <Spec id={id} x={19.4} y={25.4} rx={1.3} ry={3.2} />
    </VolumePiece>
  );
}


function Bishop({ color }: { color: VolumeColor }): JSX.Element {
  const id = `volume-${color}-B`;
  return (
    <VolumePiece id={id} color={color}>
      <Frustum id={id} cx={22.5} yTop={32.8} yBottom={36.6} rxTop={11.2} rxBottom={12.2} ry={4.2} />
      <Frustum id={id} cx={22.5} yTop={23} yBottom={32.8} rxTop={4.2} rxBottom={9.2} ry={3} />
      <Frustum id={id} cx={22.5} yTop={21.2} yBottom={23} rxTop={7.4} rxBottom={7.4} ry={2.4} />
      <path d="M17.4 21.2c0-4.6 2.3-8.6 5.1-11.8 2.8 3.2 5.1 7.2 5.1 11.8z" />
      <circle cx={22.5} cy={8.8} r={2.4} />
      <Spec id={id} x={19.4} y={16.8} rx={2.4} ry={3.4} />
      <Spec id={id} x={21.4} y={7.8} rx={1.2} ry={1} />
    </VolumePiece>
  );
}


function Queen({ color }: { color: VolumeColor }): JSX.Element {
  const id = `volume-${color}-Q`;
  return (
    <VolumePiece id={id} color={color}>
      <Frustum id={id} cx={22.5} yTop={32.8} yBottom={36.6} rxTop={11.2} rxBottom={12.2} ry={4.2} />
      <Frustum id={id} cx={22.5} yTop={23} yBottom={32.8} rxTop={4.8} rxBottom={9.2} ry={3} />
      <Frustum id={id} cx={22.5} yTop={21.2} yBottom={23} rxTop={7.8} rxBottom={7.8} ry={2.4} />
      <Frustum id={id} cx={22.5} yTop={17.6} yBottom={21.2} rxTop={8.6} rxBottom={7.4} ry={2.6} />
      <circle cx={14.6} cy={15.8} r={2.1} />
      <circle cx={22.5} cy={14.6} r={2.1} />
      <circle cx={30.4} cy={15.8} r={2.1} />
      <Spec id={id} x={19} y={19.4} rx={2.2} ry={2.6} />
      <Spec id={id} x={21.4} y={13.4} rx={1.2} ry={1.1} />
    </VolumePiece>
  );
}


function King({ color }: { color: VolumeColor }): JSX.Element {
  const id = `volume-${color}-K`;
  return (
    <VolumePiece id={id} color={color}>
      <Frustum id={id} cx={22.5} yTop={32.8} yBottom={36.6} rxTop={11.2} rxBottom={12.2} ry={4.2} />
      <Frustum id={id} cx={22.5} yTop={23} yBottom={32.8} rxTop={4.8} rxBottom={9.2} ry={3} />
      <Frustum id={id} cx={22.5} yTop={21.2} yBottom={23} rxTop={8.2} rxBottom={8.2} ry={2.4} />
      <path d="M14.2 21.2c0-5.4 3.7-9.6 8.3-9.6s8.3 4.2 8.3 9.6z" />
      <path d="M22.5 4.4v10M18.4 7.8h8.2" fill="none" />
      <Spec id={id} x={19} y={17.4} rx={2.6} ry={3.4} />
    </VolumePiece>
  );
}


function Knight({ color }: { color: VolumeColor }): JSX.Element {
  const id = `volume-${color}-N`;
  return (
    <VolumePiece id={id} color={color}>
      <Frustum id={id} cx={22.5} yTop={32.8} yBottom={36.6} rxTop={11.2} rxBottom={12.2} ry={4.2} />
      <Frustum id={id} cx={24.4} yTop={23.4} yBottom={32.8} rxTop={5} rxBottom={9} ry={3} />
      <path d="M14.6 23.6c-1.4-4-1.6-8 .2-11 1.6-2.8 3.4-4.6 5.4-5.4l1.2-3.4 1.8 3.6c2.6 1.6 4.6 4.2 5.8 7.4 1 2.8 1.4 5.8 1.2 8.8z" />
      <ellipse cx={21.6} cy={12.8} rx={5.4} ry={2.2} fill={`url(#${id}-top)`} />
      <Spec id={id} x={18.6} y={17.4} rx={2.4} ry={3.4} />
      <Spec id={id} x={20.4} y={10.8} rx={1.8} ry={1.2} />
    </VolumePiece>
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
