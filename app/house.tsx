'use client';
import { useState } from 'react';
import {
  Check,
  Coins,
  Gift,
  Heart,
  House,
  LockKeyhole,
  MessageCircleHeart,
  Paintbrush,
  Sofa,
} from 'lucide-react';
import {
  houseChoices,
  houseColours,
  houseCost,
  houseEvents,
  houseGain,
  houseGoal,
  houseName,
  houseRooms,
  houseStyle,
} from '@/lib/house';
import type { Context } from './play';
import { NextStep } from './expanded';
import { Avatar } from './bits';

const cream = '#fff4ce',
  paper = '#fffaf1',
  wood = '#b6694d',
  ink = '#52304d',
  night = '#5d598c',
  coral = '#fb8185',
  gold = '#ffd162',
  leaf = '#57b897',
  sky = '#91cdda';
const fabrics = [
  ['#77cdb4', '#328980', '#c7f1d8', '#c3eae5'],
  ['#ff93a9', '#c54c73', '#ffe1e0', '#ffd8c8'],
  ['#ffca61', '#db813c', '#fff0b7', '#ffe3b7'],
];
const path = (d: string, fill = 'none', stroke = ink, width = 1.9) => (
  <path d={d} fill={fill} stroke={stroke} strokeWidth={width} />
);
const box = (x: number, y: number, w: number, h: number, fill: string, r = 3, stroke = ink) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} />
);
const oval = (x: number, y: number, rx: number, ry: number, fill: string, stroke = ink) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} stroke={stroke} />
);
const star = (x: number, y: number, z = 1) => (
  <path
    transform={'translate(' + x + ' ' + y + ') scale(' + z + ')'}
    d="M0-9 2-2 7 0 2 2 0 9-2 2-7 0-2-2Z"
    stroke="none"
    fill={cream}
  />
);
const cat = (c: string) => (
  <>
    {oval(25, 32, 18, 8, c)}
    {path('M10 27 9 13 17 18Q21 16 26 18L34 14 33 28Q33 36 21 36T10 27', c)}
    {path('M14 26q2 3 4 0m6 0q2 3 4 0M20 30h2')}
  </>
);
const bush = (c: string) => (
  <>
    {path('M22 33Q-1 25 4 15Q19 13 21 29Q9 7 20 1Q33 6 25 24Q31 7 43 10Q48 23 22 33', c)}
    {path('M22 34 13 21m9 12 1-20m0 18 13-14')}
    {path('M10 30H36L32 43H14Z', wood)}
    {box(9, 28, 28, 5, cream, 2)}
  </>
);
const books = (
  <>
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <g key={i}>
        {box(i * 8, (i % 3) * 2, 7, 14 - (i % 3) * 2, [paper, coral, leaf, sky, gold][i % 5], 1)}
        {path('M' + (i * 8 + 1) + ' 10h5', 'none', ink, 1)}
      </g>
    ))}
  </>
);
function MainPiece({ room, pick }: { room: number; pick: number }) {
  const [c, d, l] = fabrics[houseStyle(room, false, pick)];
  const legs = path('M19 53v8m54-8v8', 'none', ink, 4);
  const desk = (
    <>
      {path('M18 32v29m56-29v29', 'none', wood, 6)}
      {box(7, 28, 79, 9, c)}
      {box(48, 37, 24, 10, l)}
      {path('M58 42h5')}
    </>
  );
  const cushion = (x: number, y: number) => (
    <>
      {box(x, y, 17, 16, l, 5)}
      {path('M' + (x + 6) + ' ' + (y + 8) + 'h4', 'none', d, 2)}
    </>
  );
  const armchair = (
    <>
      {legs}
      {box(20, 9, 49, 41, c, 14)}
      {box(22, 34, 46, 20, d, 5)}
      {box(23, 33, 42, 12, l, 5)}
      {box(14, 26, 12, 29, c, 6)}
      {box(63, 26, 12, 29, c, 6)}
      {cushion(35, 17)}
    </>
  );
  const counter = (
    <>
      {legs}
      {box(8, 24, 75, 32, c)}
      {box(5, 20, 81, 7, l)}
      {box(13, 31, 18, 21, d)}
      {path('M25 37v5', 'none', cream, 3)}
    </>
  );
  const screen = (
    <>
      {box(8, 6, 76, 42, c, 6)}
      {box(13, 11, 66, 32, night)}
      {path('M14 40 34 23 49 37 62 29 78 42H14Z', sky, 'none')}
      {oval(63, 19, 5, 5, gold, 'none')}
      {star(27, 20, 0.6)}
    </>
  );
  const chair = (x: number) => (
    <g transform={'translate(' + x + ' 1)'}>
      {path('M6 37v20m16-20v20', 'none', ink, 3)}
      {box(1, 14, 25, 29, c, 8)}
      {box(1, 36, 25, 8, l, 4)}
    </g>
  );
  const pillow = (
    <>
      {box(8, 17, 23, 13, paper, 6)}
      {box(34, 17, 23, 13, paper, 6)}
    </>
  );
  switch (room * 3 + pick) {
    case 0:
      return (
        <>
          {legs}
          {box(9, 17, 74, 31, c, 12)}
          {box(10, 40, 74, 16, d, 5)}
          {box(12, 35, 69, 11, l, 5)}
          {box(4, 26, 14, 29, c, 6)}
          {box(74, 26, 14, 29, c, 6)}
          {cushion(20, 22)}
          {cushion(55, 22)}
        </>
      );
    case 1:
    case 22:
      return armchair;
    case 2:
      return (
        <>
          {legs}
          {box(7, 10, 75, 38, c, 8)}
          {box(7, 42, 78, 13, d)}
          {box(7, 32, 78, 14, l)}
          {box(5, 23, 13, 27, c, 5)}
          {box(56, 27, 30, 32, c, 5)}
          {box(56, 27, 30, 16, l, 5)}
          {cushion(21, 17)}
        </>
      );
    case 3:
      return (
        <>
          {counter}
          {box(37, 31, 40, 21, night)}
          {path('M44 36h25', 'none', paper, 3)}
          {box(20, 6, 31, 14, c, 7)}
          {path('M15 6h41m-26-4h11m10 9h7', 'none', ink, 3)}
          {oval(68, 20, 10, 1, ink)}
        </>
      );
    case 4:
      return (
        <>
          {counter}
          {box(35, 31, 42, 20, l)}
          {path('M17 20q-7-16 8-16t9 16M41 20q-2-11 11-9t10 9', gold)}
          {path('M21 6l4 5m5-5 4 5M49 12l4 4')}
          {path('M57 40h5')}
        </>
      );
    case 5:
      return (
        <>
          {legs}
          {path('M6 49V36Q6 2 45 2T84 36V49Z', c)}
          {path('M18 49V38Q18 18 45 18T72 38V49Z', ink)}
          {path('M33 48Q22 39 41 30L42 38 51 27Q68 45 54 48', gold)}
          {box(4, 49, 82, 7, l)}
        </>
      );
    case 6:
      return (
        <>
          {chair(3)}
          {chair(62)}
          {path('M45 33v25m-10 1h20', 'none', ink, 4)}
          {oval(45, 31, 28, 6, l)}
          {box(35, 19, 13, 10, c)}
          {path('M51 21q9 4-1 6')}
        </>
      );
    case 7:
      return (
        <>
          {chair(10)}
          {chair(54)}
          {desk}
          {oval(45, 26, 16, 3, paper)}
          {path('M35 25q10-20 20 0Z', gold)}
        </>
      );
    case 8:
      return (
        <>
          {path('M17 26 40 58M42 26 19 58M51 26 74 58M76 26 53 58', 'none', wood, 6)}
          {box(4, 19, 82, 10, c)}
          {box(8, 41, 75, 7, l)}
          {box(37, 5, 15, 14, coral)}
        </>
      );
    case 9:
      return (
        <g transform="rotate(22 45 40)">
          {box(40, -2, 11, 36, wood)}
          {box(37, -4, 17, 12, c)}
          {path('M43 18C32 13 27 24 31 32C12 44 19 59 45 59S75 42 59 32C64 23 57 12 48 18Z', c)}
          {oval(45, 34, 7, 7, ink)}
          {path('M36 47h18M44 7v39m4-39v39', 'none', cream, 1.4)}
        </g>
      );
    case 10:
      return (
        <>
          {legs}
          {box(8, 4, 74, 51, c)}
          {box(4, 29, 82, 13, l)}
          {path('M32 19h25')}
          {Array.from({ length: 14 }, (_, i) => (
            <g key={i}>
              {path('M' + (10 + 5 * i) + ' 30v11')}
              {i % 3 !== 1 && box(10 + i * 5, 30, 3, 6, ink, 0)}
            </g>
          ))}
        </>
      );
    case 11:
      return (
        <>
          {path('M18 8v50m54-48v50M32 3l10 15M57 2 46 17')}
          {oval(18, 14, 14, 4, gold)}
          {oval(72, 8, 14, 4, gold)}
          {box(8, 30, 74, 17, c)}
          {oval(45, 39, 21, 21, d)}
          {oval(45, 39, 17, 17, l)}
          {oval(45, 39, 5, 5, c)}
        </>
      );
    case 12:
      return (
        <>
          {path('M15 60 45 0 75 60M45 0v55', 'none', wood, 6)}
          {box(16, 4, 59, 42, paper)}
          {path('M20 41 31 16 54 41H20M39 41 58 23 70 41Z', c, 'none')}
          {oval(58, 14, 6, 6, d, 'none')}
          {box(11, 45, 69, 5, wood, 1)}
        </>
      );
    case 13:
      return (
        <>
          {box(30, 41, 32, 18, wood)}
          {oval(46, 40, 34, 6, l)}
          {path('M33 37Q22 22 35 15L32 5H60L57 15Q70 22 59 37Z', c)}
          {oval(46, 5, 14, 3, d)}
          {path('M31 24q14 8 29 0')}
        </>
      );
    case 14:
      return (
        <>
          {desk}
          {box(13, 7, 18, 21, c)}
          {path('M16 6L12-3m11 9 2-10m4 10 4-9')}
          {box(49, 16, 22, 11, coral)}
          {box(44, 7, 24, 10, l)}
        </>
      );
    case 15:
      return (
        <>
          {path('M5 -6 24 33M85-6 65 33')}
          {path('M9 9Q44 40 81 9Q44 92 9 9Z', c)}
          {path('M15 18Q45 51 75 18', 'none', l, 5)}
          {cushion(18, 7)}
        </>
      );
    case 16:
      return (
        <>
          {path('M46-10v14')}
          {oval(46, 31, 26, 29, c)}
          {oval(46, 35, 20, 20, d)}
          {oval(46, 45, 17, 7, l)}
          {cushion(36, 25)}
        </>
      );
    case 17:
      return (
        <>
          {oval(44, 44, 39, 15, c)}
          {oval(44, 37, 38, 14, d)}
          {cushion(19, 17)}
          {cushion(48, 20)}
          {cushion(34, 26)}
        </>
      );
    case 18:
    case 19:
    case 20:
      return (
        <>
          {legs}
          {pick === 2 && (
            <>
              {path('M4 52V2H85V52', 'none', wood, 5)}
              {path('M3 1H86Q69 24 46 9Q22 25 3 1Z', c)}
            </>
          )}
          {pick === 0 ? (
            <>
              {box(5, 17, 11, 36, c)}
              {cushion(15, 19)}
            </>
          ) : (
            <>
              {box(8, 12, 73, 38, d, 6)}
              {pillow}
            </>
          )}
          {box(6, 29, 80, 24, c, 6)}
          {path('M10 36h73', 'none', l, 5)}
          {path('M55 30v24h15V30Z', l)}
        </>
      );
    case 21:
      return (
        <>
          {legs}
          {box(11, 2, 69, 54, c)}
          {[5, 22, 38].map((y) => (
            <g key={y} transform={'translate(18 ' + y + ')'}>
              {books}
            </g>
          ))}
        </>
      );
    case 23:
      return (
        <>
          {desk}
          {box(17, 2, 42, 23, night)}
          {box(20, 5, 36, 17, c)}
          {path('M27 17l7-8', 'none', paper, 3)}
        </>
      );
    case 24:
    case 26:
      return (
        <>
          {legs}
          {path('M8 29Q9 56 30 56H62Q81 55 82 29Z', c)}
          {oval(44, 26, 35, 6, sky)}
          {box(4, 25, 81, 8, l)}
          {(pick === 2 ? [14, 24, 37, 46, 53, 63, 72] : [15, 26, 37]).map((x, i) => (
            <g key={x}>{oval(x, i % 2 === 0 ? 19 : 14, 7, 7, paper)}</g>
          ))}
        </>
      );
    case 25:
      return (
        <>
          {box(14, 1, 58, 57, l, 5)}
          {path('M60 53V10H41V15')}
          {oval(41, 15, 12, 4, c)}
          {path('M34 23v12m7-12v19m7-19v12', 'none', sky, 3)}
          {box(9, 53, 68, 7, c)}
        </>
      );
    case 27:
      return (
        <>
          {path('M43 27 22 61m21-34 21 34M43 27v34', 'none', ink, 4)}
          <g transform="rotate(-23 44 20)">
            {box(7, 14, 40, 10, wood)}
            {box(27, 9, 44, 21, c)}
            {box(65, 5, 11, 29, l)}
          </g>
        </>
      );
    case 28:
      return (
        <>
          {screen}
          {box(15, 50, 63, 9, d)}
          {box(25, 46, 20, 8, c)}
          {box(48, 46, 20, 8, c)}
        </>
      );
    case 29:
      return (
        <>
          {path('M21 60V39L26 30 21 1H68L63 30 69 39V60Z', c)}
          {box(27, 5, 35, 22, night)}
          {star(44, 16, 0.9)}
          {box(21, 34, 48, 7, l)}
          {path('M33 34v-5m13 2h5m3 0h4', 'none', ink, 3)}
          {box(40, 46, 8, 9, d)}
        </>
      );
    default:
      return null;
  }
}
function Detail({ room, pick }: { room: number; pick: number }) {
  const [c, d, l] = fabrics[houseStyle(room, true, pick)];
  const frame = (
    <>
      {box(6, -15, 34, 37, wood)}
      {box(10, -11, 26, 29, l)}
      {oval(26, -2, 5, 5, c)}
      {path('M11 14 16 1 25 11 34 4V14Z', d, 'none')}
    </>
  );
  const shelf = (
    <>
      {box(2, 5, 40, 6, c)}
      {box(5, 18, 35, 6, wood)}
      {box(0, 32, 43, 7, l)}
    </>
  );
  const cord = path('M22-38V-7');
  const lamp = (
    <>
      {path('M22 12v27', 'none', ink, 3)}
      {box(10, 37, 25, 5, d)}
    </>
  );
  const clock = (
    <>
      {oval(22, 13, 15, 15, c)}
      {oval(22, 13, 11, 11, paper)}
      {path('M22 4v9h6')}
    </>
  );
  switch (room * 3 + pick) {
    case 0:
      return (
        <>
          {lamp}
          {path('M12-4H32L39 14H5Z', c)}
          {path('M31 14v7')}
        </>
      );
    case 1:
    case 17:
      return <g transform="translate(-3 -8) scale(1.2)">{bush(c)}</g>;
    case 2:
      return (
        <>
          {cat(c)}
          {path('M1 31H44L39 42H7Z', l)}
        </>
      );
    case 3:
      return (
        <>
          {[0, 1].map((i) => (
            <g key={i} transform={'translate(' + i * 23 + ' 16) scale(.52)'}>
              {bush(i ? c : leaf)}
            </g>
          ))}
          {box(0, 39, 46, 5, wood)}
        </>
      );
    case 4:
      return (
        <>
          {path('M0-15H45M11-15V3m22-18v26')}
          {oval(11, 6, 10, 11, c)}
          {oval(33, 14, 10, 11, d)}
          {oval(10, 6, 5, 5, l)}
        </>
      );
    case 5:
      return (
        <>
          {box(0, 36, 43, 6, wood)}
          {path('M9 35 13 22 6 9H31L28 22 33 35Z', c)}
          {path('M30 11q20 0 0 16M17 4h6M14 22h13', 'none', ink, 3)}
        </>
      );
    case 6:
    case 8:
      return (
        <>
          {path('M-91-29Q-29 3 44-26')}
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i} transform={'translate(' + (-85 + 15 * i) + ' ' + (-12 - (4 - i) ** 2 * 0.78) + ')'}>
              {pick === 0 ? path('M-7 0 7 0 0 13Z', i % 2 ? c : l) : oval(0, 5, 4, 5, i % 2 ? c : l)}
            </g>
          ))}
        </>
      );
    case 7:
    case 9:
      return (
        <>
          {frame}
          {room === 3 && path('M18 7V-5L30-7V4', 'none', ink, 3)}
        </>
      );
    case 10:
      return (
        <>
          {cord}
          {oval(22, 6, 15, 15, c)}
          {path('M8 5h28M22-9v29M11-2h22M11 13h22')}
          {star(4, -6, 0.8)}
          {star(39, 17)}
        </>
      );
    case 11:
      return (
        <>
          {box(6, -9, 33, 51, d)}
          {oval(22, 4, 9, 9, l)}
          {oval(22, 26, 12, 12, c)}
          {oval(22, 26, 5, 5, ink)}
        </>
      );
    case 12:
      return (
        <>
          {box(4, -12, 38, 40, cream)}
          {[coral, leaf, c, gold, sky, d].map((v, i) => (
            <g key={i}>{box(9 + (i % 2) * 14, -9 + Math.floor(i / 2) * 12, 11, 9, v, 1, 'none')}</g>
          ))}
        </>
      );
    case 13:
      return (
        <>
          {bush(c)}
          {[9, 21, 35].map((x, i) => (
            <g key={i}>
              {oval(x, i === 1 ? 4 : 12, 8, 8, gold)}
              {oval(x, i === 1 ? 4 : 12, 3, 3, wood)}
            </g>
          ))}
        </>
      );
    case 14:
      return (
        <>
          {shelf}
          <g transform="translate(2 -5) scale(.7)">{books}</g>
        </>
      );
    case 15:
      return (
        <>
          {path('M12 25V11Q12 0 22 0T32 11V25Q42 21 42 17V30H2V15Q8 15 12 25Z', c)}
          {path('M11 30H33L29 42H15Z', wood)}
        </>
      );
    case 16:
      return (
        <>
          {bush(leaf)}
          {oval(22, 6, 18, 19, c)}
          {oval(11, 8, 4, 4, gold)}
          {oval(24, -3, 4, 4, gold)}
          {oval(28, 13, 5, 5, gold)}
        </>
      );
    case 18:
      return (
        <>
          {lamp}
          {path('M26-5Q13 12 35 15Q23 29 12 14Q2-5 26-5Z', c)}
          {star(34, 2)}
        </>
      );
    case 19:
      return (
        <>
          {box(2, 27, 40, 16, c)}
          {clock}
          {path('M9 0l-4 6M34 0l5 6', 'none', ink, 4)}
        </>
      );
    case 20:
      return (
        <>
          {cord}
          {oval(22, 6, 13, 13, l)}
          {path('M22-7 9 6 22 19 35 6Z', c)}
          {path('M14 17v12m8-9v14m7-17v12', 'none', d, 3)}
        </>
      );
    case 21:
      return (
        <>
          {lamp}
          {oval(22, 4, 16, 16, sky)}
          {path('M9-5 18-6 25-1 19 6V14L13 7ZM35 0 27 7 33 10Z', c)}
        </>
      );
    case 22:
      return (
        <>
          <g transform="translate(0 0) scale(.6)">{frame}</g>
          <g transform="translate(21 9) scale(.6)">{frame}</g>
          <g transform="translate(3 27) scale(.6)">{frame}</g>
        </>
      );
    case 23:
      return cat(c);
    case 24:
      return (
        <>
          {oval(22, 5, 20, 20, c)}
          {oval(22, 5, 15, 15, sky)}
          {path('M12 6l9-9m-4 13 9-9', 'none', paper, 3)}
        </>
      );
    case 25:
      return (
        <>
          {oval(21, 33, 18, 9, c)}
          {oval(14, 23, 10, 10, c)}
          {path('M6 23H-1L6 27Z', gold)}
          {oval(13, 22, 1, 1, ink)}
        </>
      );
    case 26:
      return (
        <>
          {box(4, 32, 38, 9, d, 4)}
          {box(7, 21, 36, 10, c, 5)}
          {box(4, 10, 35, 10, l, 5)}
        </>
      );
    case 27:
      return (
        <>
          {cord}
          {path('M1-7H43M5-6V9M21-7v20m18-20v16', 'none', d, 3)}
          {star(7, 10)}
          {star(21, 19, 1.3)}
          {star(38, 11)}
        </>
      );
    case 28:
      return (
        <>
          {path('M12 40 15 31 11 17 18-4H26L33 17 29 31 32 40Z', c)}
          {oval(19, 14, 4, 6, l)}
          {oval(23, 24, 4, 5, d)}
        </>
      );
    case 29:
      return (
        <>
          {lamp}
          {path('M5-3H39Q38 15 22 21Q6 15 5-3Z', c)}
          {star(21, 7)}
        </>
      );
    default:
      return null;
  }
}
function Interior({ room, piece, detail }: { room: number; piece?: number; detail?: number }) {
  const [c, , , wall] = fabrics[houseStyle(room, false, piece ?? 0)];
  return (
    <g stroke={ink} strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round">
      {box(0, 0, 150, 100, wall, 3)}
      {[10, 28, 46, 64, 82, 100, 118, 136].map((x) => (
        <g key={x}>{path('M' + x + ' 3V76', 'none', '#ffffff55', 5)}</g>
      ))}
      {box(1, 77, 148, 22, '#dc9366', 0, 'none')}
      {path('M2 84H148M2 92H148M16 77v7m80 0v8m-34 0v7m69-22v7', 'none', '#ac6354', 1)}
      {box(1, 72, 148, 6, cream, 1)}
      {box(101, 8, 37, 43, paper, 8)}
      {box(105, 12, 29, 35, night, 5)}
      {star(112, 22, 0.55)}
      {star(124, 30, 0.65)}
      {path('M105 39 116 33 123 39 134 32V45H105Z', '#9293be', 'none')}
      {path('M119 11V47M104 29H135', 'none', paper)}
      {box(98, 47, 43, 5, wood)}
      {path('M32 2V13')}
      {oval(32, 20, 5, 5, gold)}
      {path('M19 18Q32 1 45 18Z', cream)}
      {oval(75, 88, 55, 8, c)}
      {oval(75, 88, 44, 5, 'none', cream)}
      {piece !== undefined && (
        <g transform="translate(7 28)">
          <MainPiece room={room} pick={piece} />
        </g>
      )}
      {detail !== undefined && (
        <g transform="translate(98 46)">
          <Detail room={room} pick={detail} />
        </g>
      )}
    </g>
  );
}
export function HousePicture({ picks, active }: { picks: number[]; active?: number }) {
  return (
    <svg
      className="dhPicture"
      role="img"
      aria-label={
        'Dream House · ' +
        Math.floor(picks.length / 2) +
        (Math.floor(picks.length / 2) === 1 ? ' room furnished' : ' rooms furnished')
      }
      viewBox="0 0 560 486"
      xmlns="http://www.w3.org/2000/svg"
      stroke={ink}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {box(0, 0, 560, 486, '#61528c', 19, 'none')}
      {oval(65, 59, 35, 35, '#fff3bb', 'none')}
      {oval(80, 46, 34, 34, '#61528c', 'none')}
      {[20, 115, 159, 212, 310, 373, 462, 520, 535, 31].map((x, i) => (
        <g key={x}>{star(x, ((i * 29) % 91) + 16, i % 2 ? 1.35 : 0.8)}</g>
      ))}
      {path('M0 229 65 150 220 300 465 134 560 216V462H0Z', '#9683b6', 'none')}
      {path('M0 413Q236 359 560 406V465Q560 486 538 486H22Q0 486 0 465Z', '#419484', 'none')}
      {[25, 533].map((x) => (
        <g key={x}>
          {box(x - 5, 360, 10, 88, wood)}
          {path('M' + (x - 24) + ' 399L' + x + ' 254l25 145Z', '#77c5a6')}
        </g>
      ))}
      {box(396, 56, 35, 70, wood)}
      {box(390, 47, 47, 14, '#f49b72')}
      {path('M30 134 201 30H359L530 134Z', '#c95971')}
      {path('M42 128 200 30H360L519 128', 'none', '#ff9b73', 11)}
      {box(195, 28, 170, 111, wood)}
      {box(184, 18, 192, 16, '#ff996b', 7)}
      {box(44, 134, 472, 319, wood)}
      {box(32, 126, 496, 12, '#ffd29c')}
      {box(36, 448, 488, 14, '#f4bc8b')}
      {houseRooms.map(({ title }, i) => {
        const x = i === 9 ? 205 : 50 + 155 * (i % 3),
          y = i === 9 ? 34 : 347 - 103 * Math.floor(i / 3);
        const a = picks[2 * i],
          b = picks[2 * i + 1];
        return (
          <g key={title} transform={'translate(' + x + ' ' + y + ')'}>
            {a === undefined ? (
              <>
                {box(0, 0, 150, 100, '#57456f')}
                {box(59, 25, 32, 43, night, 7)}
                {path('M75 26v40M60 46h29')}
                {star(66, 36, 0.7)}
              </>
            ) : (
              <Interior room={i} piece={a} detail={b} />
            )}
            {i === active && box(0, 0, 150, 100, 'none', 4, gold)}
          </g>
        );
      })}
      {[25, 55, 87, 120, 435, 468, 500, 534].map((x, i) => (
        <g key={x}>
          {oval(x, 453, 18, i % 2 ? 11 : 18, '#6ec59a')}
          {oval(x - 4, 448, 5, 5, [coral, paper, gold][i % 3])}
        </g>
      ))}
    </svg>
  );
}
export function HouseScore({ m }: Context) {
  if (m.quick)
    return (
      <span className="headMini" aria-label={m.score + ' of ' + houseRooms.length * 2 + ' hearts'}>
        <Heart size={16} color="#d13269" fill="#f76695" /> {m.score} / {houseRooms.length * 2}
      </span>
    );
  return (
    <span className="headMini" aria-label={m.score + ' hearts, goal ' + houseGoal}>
      <Heart size={16} color="#d13269" fill="#f76695" />
      {m.score}
      {m.score >= houseGoal ? (
        <Check size={16} color="#19775d" aria-label="Goal reached" />
      ) : (
        ' / ' + houseGoal
      )}
    </span>
  );
}
function Design(ctx: Context) {
  const { m, room, seat, local, busy, send } = ctx,
    h = m.house!,
    i = m.round,
    data = houseRooms[i],
    target = h.targets[i],
    step = h.picks.length;
  const [pick, select] = useState(0),
    [whole, show] = useState(false);
  const detail = step % 2 === 1;
  const item = detail ? h.picks[step - 1] : pick;
  const options = detail ? data.details : data.pieces;
  const active = local || seat === m.turn;
  const preview = [...h.picks, pick];
  const current = houseColours[houseStyle(i, false, item)];
  const price = houseCost(h, detail, pick);
  const affordable = price <= h.coins;
  const gain = houseGain(i, target, item, pick);
  const roomStyle = houseColours[target];
  const matchingPrice = houseCost(h, true, (item + 2) % 3);
  const player = room.players[m.turn].name;
  return (
    <div className="dhGame">
      <div className="dhHeader">
        <h2>{data.title}</h2>
        <b>
          <Coins size={16} color="#915023" fill="#ffcf57" />
          {h.coins} {h.coins === 1 ? 'coin' : 'coins'} left
        </b>
      </div>
      {h.event !== undefined && (
        <p className="dhGift">
          <Gift size={17} />
          {houseEvents[h.event]}
        </p>
      )}
      <div className="dhStage">
        {whole ? (
          <HousePicture picks={preview} active={i} />
        ) : (
          <svg className="dhRoom" viewBox="-1 -1 152 102" role="img" aria-label={houseChoices(preview, i)}>
            <Interior room={i} piece={item} detail={detail ? pick : undefined} />
          </svg>
        )}
        <button className="dhToggle" aria-pressed={whole} onClick={() => show(!whole)}>
          <House size={15} />
          {whole ? 'See room' : 'See house'}
        </button>
      </div>
      <div className="dhPlan">
        <p className="dhTurn" role="status">
          {detail ? <Paintbrush size={18} /> : <Sofa size={18} />}
          <span>
            {active && !local ? 'You choose' : player + ' chooses'}{' '}
            {detail ? 'a finishing touch' : 'the main piece'}
          </span>
        </p>
        <p className="dhBrief">
          Aim for <b>{roomStyle}</b> (+1 each) · Match colours (+1)
        </p>
        {detail && (
          <p className="dhFirst">
            Already in · {current} {data.pieces[item].toLowerCase()}
          </p>
        )}
        <div className="dhSamples" role="group" aria-label="Preview designs">
          {options.map((label, n) => {
            const shade = houseStyle(i, detail, n),
              cost = houseCost(h, detail, n);
            return (
              <button key={n} aria-pressed={n === pick} onClick={() => select(n)}>
                <span className={'dhTint dhTone' + shade}>
                  <i />
                  {houseColours[shade]}
                </span>
                <b>{label}</b>
                <span className={cost > h.coins ? 'dhPrice dhOver' : 'dhPrice'}>
                  {cost ? (
                    <>
                      <Coins size={14} />
                      {cost}
                    </>
                  ) : (
                    'Free'
                  )}
                </span>
              </button>
            );
          })}
        </div>
        <p className="dhGain" aria-live="polite">
          {!affordable
            ? 'Over budget. Try another design.'
            : detail
              ? 'Room total · ' + gain + ' ' + (gain === 1 ? 'heart' : 'hearts')
              : 'Matching ' +
                current +
                ' decor · ' +
                (matchingPrice ? matchingPrice + (matchingPrice === 1 ? ' coin' : ' coins') : 'free')}
        </p>
        {active ? (
          <button
            className="btn purple"
            disabled={!affordable || busy}
            onClick={() => send({ type: 'house', step, pick })}
          >
            Choose {options[pick].toLowerCase()}
          </button>
        ) : (
          <p className="dhWatch">Try the previews together. {player} makes this pick.</p>
        )}
      </div>
    </div>
  );
}

function FreeDesign({ m, room, seat, local, busy, send }: Context) {
  const [choice, choose] = useState(-1);
  const [guess, predict] = useState(-1);
  const i = m.round;
  const data = houseRooms[i];
  const detail = seat !== m.turn;
  const partner = room.players[1 - seat].name;
  const answer = m.answers[seat];
  const locked = answer !== null;
  const mine = locked ? Number(answer[0]) : choice;
  const theirs = locked ? Number(answer[1]) : guess;
  const piece = detail ? theirs : mine;
  const accent = detail ? mine : theirs;

  const options = (hasDetail: boolean, own: boolean) => {
    const label = hasDetail ? 'finishing touch' : 'main piece';
    const message = own
      ? (local ? room.players[seat].name + ', choose your ' : 'Choose your ') + label
      : 'Guess ' + partner + '’s ' + label;
    return (
      <div className="dhOwnChoice">
        <p className="dhTurn">
          {own ? <Heart size={17} fill="#ff84af" color="#bd295f" /> : <Paintbrush size={17} />} {message}
        </p>
        <div className="dhSamples" role="group" aria-label={message}>
          {(hasDetail ? data.details : data.pieces).map((title, index) => {
            const selected = index === (own ? mine : theirs);
            return (
              <button
                key={title}
                aria-pressed={selected}
                aria-label={(own ? 'Choose ' : 'Guess ') + title}
                disabled={busy || locked}
                onClick={() => (own ? choose(index) : predict(index))}
              >
                <svg
                  viewBox={hasDetail ? '-8 -18 61 66' : '-4 -7 99 73'}
                  stroke={ink}
                  strokeWidth="1.9"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  {hasDetail ? <Detail room={i} pick={index} /> : <MainPiece room={i} pick={index} />}
                </svg>
                <b>{title}</b>
              </button>
            );
          })}
        </div>
      </div>
    );
  };
  return (
    <div className="dhGame dhFree">
      <div className="dhHeader">
        <h2>{data.title}</h2>
        <b>Free design</b>
      </div>
      <svg
        className="dhRoom"
        viewBox="-1 -1 152 102"
        role="img"
        aria-label={'Your preview of the ' + data.title.toLowerCase()}
      >
        <Interior room={i} piece={piece < 0 ? undefined : piece} detail={accent < 0 ? undefined : accent} />
      </svg>
      {locked ? (
        <p className="dhWatch" role="status">
          Design sealed. Waiting for {partner}…
        </p>
      ) : (
        <>
          {options(detail, true)}
          {options(!detail, false)}
          <p className="dhBrief">Keep both favourites. Earn one heart for each correct guess.</p>
          <button
            className="btn purple"
            disabled={busy || choice < 0 || guess < 0}
            onClick={() => send({ type: 'answer', answer: '' + choice + guess })}
          >
            <LockKeyhole size={17} /> Seal my design
          </button>
        </>
      )}
    </div>
  );
}
function DesignGuesses({ m, room }: Context) {
  const data = houseRooms[m.round];
  return (
    <div className="dhGuesses">
      {room.players.map((p, seat) => {
        const options = m.turn === seat ? data.details : data.pieces;
        const guess = Number(m.answers[seat]![1]);
        const pick = Number(m.answers[1 - seat]![0]);
        return (
          <div key={seat}>
            <Avatar index={p.avatar} size={24} />
            <span>
              <strong>{p.name}</strong> guessed {options[guess].toLowerCase()}
            </span>
            {guess === pick ? (
              <b>
                <Heart size={15} fill="currentColor" /> +1
              </b>
            ) : (
              <small>Missed</small>
            )}
          </div>
        );
      })}
    </div>
  );
}
export function HouseGame(ctx: Context) {
  const { m } = ctx,
    h = m.house!,
    i = m.round;
  if (m.quick && !m.finished && !m.revealed) return <FreeDesign {...ctx} />;
  if (!m.finished && !m.revealed) return <Design key={h.picks.length} {...ctx} />;
  const gain = h.stars[i];
  return (
    <div className="dhGame dhResult">
      <div className="dhHeader" role="status">
        <h2>{m.finished ? houseName(h.picks) : houseRooms[i].title + ' complete'}</h2>
        <b>
          <Heart size={16} fill="#ff6f94" color="#bc3868" />
          {m.finished ? m.score + ' of ' + (m.quick ? houseRooms.length * 2 : 30) : '+' + gain}
        </b>
      </div>
      <HousePicture picks={h.picks} active={m.finished ? undefined : i} />
      {m.finished ? (
        <>
          {m.quick ? (
            <div className="dhGuesses">
              <p>
                You both guessed right in {h.stars.filter((x) => x === 2).length} of {houseRooms.length}{' '}
                rooms.
              </p>
              {ctx.room.players.map((p, seat) => (
                <div key={seat}>
                  <Avatar index={p.avatar} size={24} />
                  <span>
                    <strong>{p.name}</strong> guessed {m.points[seat]} of {houseRooms.length} designs
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p>
              {m.score >= houseGoal
                ? 'You reached your heart goal!'
                : 'Your very own place, ready for move-in.'}{' '}
              You finished with {h.coins} {h.coins === 1 ? 'coin' : 'coins'} left.
            </p>
          )}
          <details>
            <summary>See all ten rooms</summary>
            {houseRooms.map((d, n) => (
              <p key={n}>
                <b>{d.title}</b>
                <br />
                {houseChoices(h.picks, n)}
              </p>
            ))}
          </details>
        </>
      ) : (
        <>
          <b>{houseChoices(h.picks, i)}</b>
          {m.quick && <DesignGuesses {...ctx} />}
          <p className="dhConversation">
            <MessageCircleHeart size={21} />
            {h.question}
          </p>
          <NextStep {...ctx} />
        </>
      )}
    </div>
  );
}
