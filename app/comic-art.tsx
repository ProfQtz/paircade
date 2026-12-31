import type { Player } from '@/lib/games';
import { moods, settings, type Frame } from '@/lib/comic';
import { avatarColours } from './bits';

const ink = '#322044';
const pink = '#fa5285';
const gold = '#ffdb63';
const font = 'Nunito, Arial, sans-serif';
const heart = 'M0 9 C-4 5 -12 1 -10 -5 Q-8 -12 0 -6 Q8 -12 10 -5 C12 1 4 5 0 9Z';

function Cat({
  avatar,
  face,
  seat,
  mini = false,
}: {
  avatar: number;
  face: number;
  seat: number;
  mini?: boolean;
}) {
  const [, fur, edge, ear] = avatarColours[avatar];
  const black = avatar === 0;
  const pen = black ? '#fff5db' : ink;
  const tilt = [-5, 7, -9, 3, 11, -7][face] || 0;
  return (
    <g stroke={edge} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round">
      {!mini && (
        <>
          <path d="M-13 49Q-57 58 -53 26 Q-50 15 -62 19 C-80 25 -72 70 -14 61Z" fill={fur} />
          <path d="M-25 60 Q-31 20 -15 10 H15 Q32 29 26 60Z" fill={fur} />
          <path d="M-23 26Q0 39 23 26" strokeWidth="8" stroke={seat ? '#4978dd' : '#ec4083'} fill="none" />
          <circle cy="34" r="6" fill={gold} strokeWidth="2.7" />
          {[-1, 1].map((k) => (
            <ellipse key={k} cx={k * 17} cy="56" rx="12" ry="8" fill={fur} />
          ))}
        </>
      )}
      <g transform={'rotate(' + tilt + ')'}>
        <path
          d="M-38 -11L-36 -39Q-34 -50 -25 -43L-12 -32Q0 -35 13 -32L26 -43Q35 -50 37 -39L39 -11C51 13 35 29 0 29S-50 12 -38 -11Z"
          fill={fur}
        />
        {[-1, 1].map((k) => (
          <g key={k} transform={'scale(' + k + ' 1)'}>
            <path d="M21 -27L31 -37L32 -21Z" stroke="none" fill={ear} />
            <path d="M36 4L46 2M37 10L46 14" strokeWidth="2.6" />
            <ellipse cx="25" cy="9" rx="7" ry="4" stroke="none" fill="#ff82a0" />
          </g>
        ))}
        {avatar === 2 && <path d="M-9 -31L-8 -23M0 -32V-20M9 -31L8 -23" stroke="#b95529" strokeWidth="4" />}
        {face === -1 ? (
          <>
            <rect x="-33" y="-14" width="66" height="32" fill="#6e49be" rx="12" stroke="#43307e" />
            <text y="10" textAnchor="middle" stroke="none" fill="white" fontSize="25" fontWeight="900">
              ?
            </text>
          </>
        ) : (
          <g stroke={pen} fill="none">
            {[-1, 1].map((k) => (
              <g key={k} transform={'translate(' + k * 16 + ' 0) scale(' + k + ' 1)'}>
                {face === 1 ? (
                  <path d={heart} fill={pink} stroke={black ? '#ffb6d8' : '#b62050'} strokeWidth="1.9" />
                ) : face === 0 ? (
                  <path d="M-7 1 Q0 -13 7 1" strokeWidth="4" />
                ) : face === 2 ? (
                  <>
                    <circle r="9" fill="#fff" stroke={ink} />
                    <circle r="4" fill={ink} stroke="none" />
                  </>
                ) : face === 4 ? (
                  <path d="M-7 0 Q0 8 7 0" />
                ) : face === 3 ? (
                  <path d="M-6 -5 L7 -10 M-6 2 H7" />
                ) : face === 5 && k === 1 ? (
                  <path d="M-6 0 L6 -5 M-6 0 L6 4" />
                ) : (
                  <>
                    <ellipse rx="5.3" ry="7" fill={pen} stroke="none" />
                    <circle r="2.2" cx="-1" cy="-3" fill={black ? ink : '#fff'} stroke="none" />
                  </>
                )}
              </g>
            ))}
            {face === 2 || face === 4 ? (
              <ellipse
                cy="12"
                rx={face === 2 ? 6 : 3}
                ry={face === 2 ? 7 : 4}
                fill="#e06284"
                strokeWidth="2.5"
              />
            ) : face === 3 ? (
              <path d="M-6 14 Q0 7 6 14" />
            ) : (
              <>
                <path d="M-6 11Q-5 28 6 11Z" strokeWidth="2" fill="#f78295" />
                <path d="M-10 8 Q-7 16 0 9 Q7 16 10 8M0 9V6" strokeWidth="2.5" />
              </>
            )}
          </g>
        )}
      </g>
    </g>
  );
}
export function MoodIcon({ avatar, face }: { avatar: number; face: number }) {
  return (
    <svg aria-hidden="true" viewBox="-53 -53 106 88">
      <Cat mini avatar={avatar} face={face} seat={0} />
    </svg>
  );
}
function Scene({ id }: { id: number }) {
  const sky = ['#ffe4bc', '#9262ce', '#91eaf8', '#71e5ff', '#a7cfff', '#43336c', '#ffd1d9', '#ffc9b7'][id];
  const land = ['#c58970', '#57467e', '#6cca88', '#ffdc83', '#eeeefe', '#947dd0', '#e7b298', '#cc7999'][id];
  return (
    <>
      <rect width="360" height="220" fill={sky} />
      {id === 0 ? (
        <g>
          <rect
            x="22"
            y="20"
            width="316"
            height="142"
            rx="8"
            stroke="#b36959"
            strokeWidth="8"
            fill="#97dff2"
          />
          <path d="M24 133Q70 78 126 116 Q219 68 337 108V160H24" fill="#91c99b" />
          <path d="M178 58V157 M23 122H337" stroke="#fff9e9" strokeWidth="7" />
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d={'M' + i * 30 + ' 0h30v76a15 15 0 0 1-30 0Z'}
              fill={i % 2 ? '#f87885' : '#fff6db'}
            />
          ))}
          <path d="M0 160H360V182H0Z" fill="#ffe2a9" />
        </g>
      ) : id === 1 || id === 5 ? (
        <g>
          {Array.from({ length: 31 }, (_, i) => (
            <path
              key={i}
              transform={'translate(' + ((i * 83) % 354) + ' ' + (77 + ((i * 19) % 82)) + ')'}
              d="M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1Z"
              fill="#fff4b2"
            />
          ))}
          {id === 1 ? (
            <>
              <circle cx="181" cy="101" r="19" fill="#ffea99" />
              {Array.from({ length: 10 }, (_, i) => (
                <g key={i} transform={'translate(' + i * 36 + ' ' + (96 + ((i * 27) % 46)) + ')'}>
                  <rect width="38" height="92" fill={i % 2 ? '#49417a' : '#5d4f91'} />
                  {[0, 1, 2, 3].map((j) => (
                    <path
                      key={j}
                      d={'M8 ' + (10 + j * 15) + 'h6v7h-6ZM23 ' + (10 + j * 15) + 'h6v7h-6Z'}
                      fill={j % 2 ? '#c7bfff' : '#ffdf87'}
                    />
                  ))}
                </g>
              ))}
            </>
          ) : (
            <g transform="translate(180 116) rotate(-19)">
              <circle r="29" fill="#ffa679" />
              <path d="M-25 -12Q0 -4 25 -12M-26 10Q0 18 26 10" stroke="#ff826a" strokeWidth="7" fill="none" />
              <path d="M-30 -8Q-87 14 0 10Q80 5 30 -8" stroke="#ffe1a6" strokeWidth="6" fill="none" />
            </g>
          )}
        </g>
      ) : id === 2 || id === 4 ? (
        <g>
          <circle cx="180" cy="98" r="22" fill="#fff2b5" />
          <path
            d="M0 160L35 70L124 148L202 86L270 136L333 61L360 138V208H0Z"
            fill={id === 2 ? '#5eaf93' : '#8b94ce'}
          />
          <path d="M0 182L144 120L229 175L326 110L360 150V213H0Z" fill={id === 2 ? '#95d685' : '#c2c7ef'} />
          {[21, 50, 152, 220, 303, 338].map((x, i) => (
            <g
              transform={'translate(' + x + ' ' + (180 - (i % 3) * 7) + ') scale(' + (i % 2 ? 0.72 : 1) + ')'}
              key={x}
            >
              <path d="M0 0V-55" stroke="#653d61" strokeWidth="9" />
              <path d="M0 -77L-22 -42H-11L-33 -13H33L11 -42H22Z" fill={id === 2 ? '#298977' : '#5688ac'} />
              {id === 4 && <path d="M0 -77L-17 -50L-5 -54L7 -45L17 -50Z" fill="#f5feff" />}
            </g>
          ))}
        </g>
      ) : id === 3 ? (
        <g>
          <circle cx="192" cy="98" r="23" fill="#ffdf71" />
          <path d="M0 120H360V184H0Z" fill="#40baba" />
          <path
            d="M0 142Q70 132 147 142T300 142T380 142M0 163Q100 153 180 163T360 163"
            stroke="#d4fff9"
            strokeWidth="5"
            fill="none"
          />
          {[0, 1].map((i) => (
            <g key={i} transform={i ? 'translate(360) scale(-1 1)' : ''}>
              <path d="M0 180Q10 109 33 100" stroke="#a56754" strokeWidth="12" fill="none" />
              <path
                d="M32 101Q12 54 -18 94Q10 90 32 101Q60 57 86 85Q61 84 32 101Q65 91 66 121Q42 103 32 101Q13 130 -14 112Z"
                fill="#299979"
              />
            </g>
          ))}
        </g>
      ) : id === 6 ? (
        <g>
          <path d="M0 168Q115 115 253 149Q290 118 360 132V200H0Z" fill="#9ddb95" />
          <path d="M0 160H360V194H0Z" fill="#df93a1" />
          {[17, 138, 181, 224, 343].map((x, i) => (
            <g key={x} transform={'translate(' + x + ' ' + (i === 2 ? 111 : 128) + ')'}>
              <rect x="-20" y="-4" width="40" height="75" fill="#ffe5cb" stroke="#ce8994" strokeWidth="3" />
              <path d="M0 -42L-26 0H26Z" fill="#c54976" />
              <path d="M-6 26V13Q0 1 6 13V26Z" fill="#9864a8" />
            </g>
          ))}
        </g>
      ) : (
        <g>
          <rect
            x="134"
            y="61"
            width="92"
            height="90"
            rx="9"
            fill="#62538a"
            stroke="#fff0d8"
            strokeWidth="7"
          />
          <circle cx="201" cy="100" r="12" fill="#ffefbe" />
          <path d="M180 68V146M135 115H225" stroke="#fff0d8" strokeWidth="5" />
          <path d="M0 76Q180 122 360 76" fill="none" stroke="#a97481" strokeWidth="3" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <circle key={i} cx={20 + i * 40} cy={98 - (4 - i) ** 2} r="5" fill="#fff7b5" />
          ))}
          <rect x="17" y="129" width="326" height="65" rx="23" fill="#ed8eaa" />
        </g>
      )}
      <path d="M0 173Q196 163 360 173V220H0Z" fill={land} />
      {id === 5 && <ellipse cx="175" cy="188" rx="23" ry="6" fill="#8365b9" />}
    </>
  );
}
// Keep the balloons independent of browser-only font measurement so the exported art matches.
function wrap(line: string) {
  const weight = (l: string) =>
    Array.from(l).reduce(
      (a, c) =>
        a + (/[mwMW@%&]/.test(c) ? 1.53 : /[ilj.!\s,'’]/.test(c) ? 0.53 : /[^\x00-\x7f]/.test(c) ? 1.68 : 1),
      0,
    );
  const rows: string[] = [];
  let part = '';
  for (const word of line.split(/\s+/)) {
    if (part && weight(part + ' ' + word) > 16) {
      rows.push(part);
      part = '';
    }
    if (part) part += ' ';
    for (const c of word) {
      if (weight(part + c) > 16) {
        rows.push(part);
        part = '';
      }
      part += c;
    }
  }
  if (part) rows.push(part);
  if (rows.length > 4) {
    const chars = Array.from(line),
      size = Math.ceil(chars.length / 4);
    return Array.from({ length: 4 }, (_, i) => chars.slice(i * size, (i + 1) * size).join(''));
  }
  return rows;
}
function Bubble({ x, text, second }: { x: number; text: string; second: boolean }) {
  const lines = wrap(text || '…');
  const height = lines.length === 4 ? 14 : 17;
  return (
    <g transform={'translate(' + x + ' 9)'}>
      <path
        d={
          second
            ? 'M18 0H146Q164 0 164 18V48Q164 66 146 66H81L68 79L66 66H18Q0 66 0 48V18Q0 0 18 0Z'
            : 'M18 0H146Q164 0 164 18V48Q164 66 146 66H98L96 79L83 66H18Q0 66 0 48V18Q0 0 18 0Z'
        }
        fill="#fffefa"
        stroke={ink}
        strokeWidth="2.8"
      />
      {lines.map((row, i) => (
        <text
          key={i}
          fill={ink}
          x="82"
          y={38 + (i - (lines.length - 1) / 2) * height}
          fontSize={height - 1}
          fontWeight="800"
          textAnchor="middle"
        >
          {row}
        </text>
      ))}
    </g>
  );
}
function Panel({ f, players, n }: { f: Frame; players: Player[]; n: number }) {
  return (
    <g fontFamily={font}>
      <Scene id={f.setting} />
      {f.faces.map((v, i) => {
        const seat = i === 0 ? f.first : 1 - f.first;
        return (
          <g key={i} transform={'translate(' + (i ? 257 : 103) + ' 136)'}>
            <ellipse cy="57" rx="54" ry="6" fill="#341951" opacity=".18" />
            <g transform={i ? 'scale(-1 1)' : ''}>
              <Cat avatar={players[seat].avatar} face={v} seat={seat} />
            </g>
          </g>
        );
      })}
      <Bubble x={11} text={f.opening} second={false} />
      <Bubble x={185} text={f.reply} second />
      <path d="M0 201H360V228H0Z" stroke={ink} strokeWidth="2.7" fill="#ffe487" />
      <text x="180" y="220" textAnchor="middle" fontSize="15.7" fontWeight="900" fill={ink}>
        {n} · {f.caption}
      </text>
      <rect x="1.7" y="1.7" width="356.6" height="224.6" stroke={ink} fill="none" strokeWidth="3.4" />
    </g>
  );
}
function alt(f: Frame, players: Player[]) {
  const role = (i: number) =>
    players[i ? 1 - f.first : f.first].name + (f.faces[i] < 0 ? '' : ', ' + moods[f.faces[i]]);
  return (
    f.caption +
    ' · ' +
    settings[f.setting] +
    '. ' +
    role(0) +
    ' — ' +
    (f.opening || '…') +
    (/[.!?…]$/.test(f.opening) || !f.opening ? ' ' : '. ') +
    role(1) +
    ' — ' +
    (f.reply || '…')
  );
}
export function ComicFrame({ frame, players, n }: { frame: Frame; players: Player[]; n: number }) {
  return (
    <svg className="ccPanel" role="img" aria-label={alt(frame, players)} viewBox="0 0 360 228">
      <Panel f={frame} players={players} n={n} />
    </svg>
  );
}
export function ComicSheet({ frames, players }: { frames: Frame[]; players: Player[] }) {
  const cols = frames.length === 1 ? 1 : 2;
  return (
    <svg
      role="img"
      aria-label="Comic strip"
      viewBox={'0 0 ' + (cols * 372 - 12) + ' ' + (Math.ceil(frames.length / cols) * 240 - 12)}
    >
      {frames.map((f, i) => (
        <svg
          key={i}
          x={(i % cols) * 372}
          y={Math.floor(i / cols) * 240}
          width="360"
          height="228"
          viewBox="0 0 360 228"
          overflow="hidden"
        >
          <Panel f={f} players={players} n={i + 1} />
        </svg>
      ))}
    </svg>
  );
}
