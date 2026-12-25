import { useEffect, useId, useState } from 'react'
import { Plus, Pencil } from 'lucide-react'

import { periods } from './islandOptions'
const tones = {
  Summer: ['#c8ed76', '#88ce60', '#559b4d', '#168d64', '#49be73', '#a6de56', '#ff835a'],
  Spring: ['#e3f08a', '#94d973', '#5aab60', '#be4d7c', '#ff86a8', '#ffd1da', '#f44786'],
  Autumn: ['#ffe088', '#f7b351', '#c77937', '#b24931', '#f77531', '#ffbe37', '#eb523b'],
  Winter: ['#fffef3', '#d0f2ee', '#81c5c6', '#297e78', '#54b6a2', '#bef0df', '#c94452'],
}
export function Paint() {
  const colors = {
    fur: ['#ffbd48', '#f58621', '#d9511b'],
    milk: ['#fffde0', '#ffe5ae'],
    scarf: ['#6affdb', '#0fb9a7', '#047f83'],
    wood: ['#feb457', '#bb5930'],
    roof: ['#ff9857', '#ec4d32'],
    stone: ['#b3c3d1', '#52637c'],
    gold: ['#fff6a0', '#ffae1a'],
  }
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {Object.entries(colors).map(([key, values]) => (
          <linearGradient key={key} id={key} x1="0" y1="0" x2=".35" y2="1">
            {values.map((v, i) => (
              <stop key={i} offset={i / (values.length - 1)} stopColor={v} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id="glow">
          <stop stopColor="#fff196" />
          <stop offset="1" stopColor="#ffbd34" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  )
}
function Fox({ outfit = 'scarf', action = 'idle', color = 'Ginger' }) {
  const asleep = action === 'sleep',
    happy = ['wave', 'play', 'cheer', 'pet'].includes(action)
  const fur = color === 'Frost' ? '#e0eafa' : color === 'Cocoa' ? '#aa6746' : 'url(#fur)'
  const tip = color === 'Frost' ? '#6778a2' : color === 'Cocoa' ? '#56302e' : '#8b341b'
  const cloth =
    outfit === 'winter'
      ? '#bb3859'
      : outfit === 'sailor'
        ? '#2c519a'
        : outfit === 'sun'
          ? '#f26742'
          : 'url(#scarf)'
  return (
    <g className={'p3-fox p3-' + action}>
      <ellipse cx="0" cy="0" rx="61" ry="13" fill="#254328" opacity=".24" />
      <g className="p3-breathe">
        <g className="p3-tail">
          <path d="M19 -3Q94 12 84 -76Q65 -54 50 -57C8 -61 6 -33 19 -3" fill={fur} />
          <path
            d="M85 -76Q70 -58 49 -57L44 -44L56 -47L54 -33L67 -37L72 -25Q90 -47 85 -76"
            fill="url(#milk)"
          />
        </g>
        <ellipse cy="-34" rx="36" ry="38" fill={fur} />
        <ellipse cy="-28" rx="22" ry="27" fill="url(#milk)" />
        {[-1, 1].map((s) => (
          <g key={s} transform={'scale(' + s + ' 1)'}>
            <ellipse cx="19" cy="-7" rx="15" ry="9" fill={tip} />
            <ellipse cx="18" cy="-10" rx="14" ry="8" fill={fur} />
            <g className={s < 0 ? 'p3-arm' : 'p3-rightarm'}>
              <path d="M27 -49Q52 -16 30 -18Q22 -19 18 -38" fill={fur} />
              <ellipse cx="33" cy="-24" rx="9" ry="8" fill={tip} />
            </g>
          </g>
        ))}
        {outfit !== 'plain' && (
          <g>
            <path d="M18 -45Q40 -57 58 -41L50 -35L54 -22Q36 -24 18 -45" fill={cloth} />
            <path d="M-34 -58Q-4 -40 34 -56L29 -41L0 -24L-29 -43Z" fill={cloth} />
            <circle cy="-41" r="6" fill="#ffe492" />
            <path d="M0 -46L3 -41L0 -36L-3 -41Z" fill="#f3841f" />
          </g>
        )}
        <g className="p3-head">
          {[-1, 1].map((s) => (
            <g key={s} transform={'scale(' + s + ' 1)'}>
              <path d="M10 -113Q28 -139 47 -148Q58 -152 56 -110L49 -80Z" fill={fur} />
              <path d="M20 -111Q36 -133 48 -137L47 -95Z" fill={tip} />
              <path d="M27 -113L44 -128L42 -104Z" fill="#ef9283" />
            </g>
          ))}
          <path
            d="M-57 -80C-62 -108 -36 -129 0 -127C36 -129 62 -108 57 -80L65 -78L56 -70L62 -67C50 -41 -51 -41 -62 -67L-56 -70L-65 -78Z"
            fill={fur}
          />
          <path
            d="M-62 -67Q-50 -92 -25 -78L-12 -71Q0 -82 12 -71L25 -78Q50 -92 62 -67C41 -32 -41 -32 -62 -67"
            fill="url(#milk)"
          />
          <path d="M-14 -122L-5 -115L0 -123L5 -115L14 -122L0 -105Z" fill="#fff9d6" opacity=".85" />
          {[-1, 1].map((s) => (
            <g key={s} transform={'translate(' + s * 26 + ' -86)'}>
              <ellipse cx={s * 11} cy="15" rx="9" ry="4.7" fill="#f39278" opacity=".76" />
              {asleep || happy ? (
                <path
                  d={asleep ? 'M-9 0 Q0 7 9 0' : 'M-8 3 Q0 -9 8 3'}
                  stroke="#3a2324"
                  strokeWidth="5"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : (
                <g className="p3-eye">
                  <ellipse rx="8.3" ry="11.8" fill="#332329" />
                  <circle cx="-2.7" cy="-4.6" r="3.7" fill="#fff" />
                  <circle cx="3" cy="4" r="1.7" fill="#ffda96" />
                </g>
              )}
            </g>
          ))}
          <path d="M-7 -73Q0 -77 7 -73Q5 -65 0 -65Q-5 -65 -7 -73" fill="#30232b" />
          {happy ? (
            <>
              <path d="M-10 -63Q0 -36 10 -63Z" fill="#6a2c28" />
              <path d="M-6 -55Q0 -61 6 -55Q0 -45 -6 -55" fill="#ff817a" />
            </>
          ) : (
            <path
              d="M-10 -63Q-5 -57 0 -64Q5 -57 10 -63"
              fill="none"
              stroke="#642f25"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          )}
          {outfit === 'sun' && (
            <g transform="rotate(-10 0 -120)">
              <path d="M-31 -122L-25 -144Q-3 -159 26 -143L33 -122Z" fill="#f7b548" />
              <path d="M-31 -129Q0 -120 31 -129L33 -118H-33Z" fill="#f26352" />
              <ellipse cy="-119" rx="55" ry="8" fill="#ffdd89" />
            </g>
          )}
          {outfit === 'sailor' && (
            <g transform="rotate(10 0 -120)">
              <path d="M-32 -123Q-56 -153 0 -152Q56 -153 32 -123Z" fill="#fffced" />
              <rect x="-33" y="-132" width="66" height="15" rx="7" fill="#24385c" />
              <circle cy="-132" r="7" fill="#ffd060" />
            </g>
          )}
          {outfit === 'bloom' &&
            [-34, -18, 0, 18, 34].map((x, i) => (
              <g key={x} transform={'translate(' + x + ' ' + (-125 + Math.abs(x) * 0.28) + ')'}>
                <circle r="11" fill={i % 2 ? '#fff6da' : '#ec508b'} />
                <circle r="5" fill="#ffbb22" />
              </g>
            ))}
          {outfit === 'winter' && (
            <g>
              <path d="M-40 -116Q-37 -151 0 -151Q34 -150 40 -116Z" fill="#bf3461" />
              <circle cy="-151" r="12" fill="#fff6e5" />
              <rect x="-44" y="-126" width="88" height="15" rx="7" fill="#f26074" />
            </g>
          )}
        </g>
      </g>
    </g>
  )
}
export function Face({ look = 'scarf', color, size = 52, action = 'idle' }) {
  return (
    <svg width={size} height={size} viewBox="-78 -171 165 195" aria-hidden="true">
      <Fox outfit={look} color={color} action={action} />
    </svg>
  )
}
function Palm({ x = 0, y = 0, s = 1, winter = false }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      <path d="M-11 3Q15 -51 2 -119L9 -119Q29 -52 9 4Z" fill="#8f5737" />
      <path d="M-11 3Q14 -58 2 -119L7 -119Q22 -52 0 4Z" fill="#db9150" />
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          d={'M' + (1 + Math.sin(i / 2.5) * 9) + ' ' + (-8 - i * 13) + 'l11 -3'}
          stroke="#814728"
          strokeWidth="3"
          opacity=".6"
        />
      ))}
      <g className="p3-fronds" transform="translate(6 -113)">
        {[-1, 1].map((side) => (
          <g key={side} transform={'scale(' + side + ' 1)'}>
            {[-49, -9, 32, 69].map((a, i) => (
              <g
                key={a}
                transform={
                  'rotate(' + a + ') scale(' + (side === 1 ? 1 : 0.88) + ' ' + (i === 3 ? 0.8 : 1) + ')'
                }
              >
                <path
                  d="M0 0Q29 -46 90 4Q66 -4 57 1L51 -7L53 3L39 4L34 -5L34 6L18 5L11 -1L12 6Z"
                  fill={['#107968', '#0f9067', '#13a072', '#0c6f57'][i]}
                />
                <path
                  d="M0 0Q39 -31 90 4Q38 -41 0 0"
                  fill={winter ? '#c9f5ee' : i % 2 ? '#c4e94b' : '#78d860'}
                />
              </g>
            ))}
          </g>
        ))}
        <circle cx="-7" cy="3" r="9" fill="#854725" />
        <circle cx="6" cy="8" r="8" fill="#ae5726" />
        <circle cx="3" cy="-4" r="8" fill="#dc7731" />
      </g>
    </g>
  )
}
function Bush({ x = 0, y = 0, s = 1, t, flowers = false }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      <ellipse cy="1" rx="30" ry="10" fill="#165348" opacity=".19" />
      {[-18, 15, 0].map((n, i) => (
        <g key={i} transform={'translate(' + n + ' ' + (i === 2 ? -16 : -6) + ')'}>
          <circle r={i === 2 ? 20 : 17} fill={t[3]} />
          <ellipse cx="-3" cy="-5" rx="15" ry="13" fill={t[4]} />
          <ellipse cx="-7" cy="-11" rx="8" ry="5" fill={t[5]} />
          {flowers && (
            <>
              <circle cx="6" cy="-4" r="5" fill={t[6]} />
              <circle cx="6" cy="-5" r="2" fill="#ffeb92" />
            </>
          )}
        </g>
      ))}
    </g>
  )
}
const Pot = ({ x, y }) => (
  <g transform={'translate(' + x + ' ' + y + ')'}>
    <path d="M-10 0H10L7 15H-7Z" fill="#c36338" />
    <ellipse rx="12" ry="5" fill="#ed9451" />
    <path
      d="M0 1Q-23 -5 -12 -14Q-3 -13 0 1Q-12 -30 6 -27Q12 -20 0 1Q11 -19 17 -14Q23 -5 0 1"
      fill="#349e5a"
    />
  </g>
)
function Light({ x, y }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <circle r="41" fill="url(#glow)" className="p3-light" />
      <rect x="-7" y="-7" width="14" height="14" rx="4" fill="#fff89c" />
      <path d="M-10 -7L0 -15L10 -7Z" fill="#b45535" />
    </g>
  )
}
function Thing({ item, t = tones.Summer }) {
  const snow = t === tones.Winter
  const roof = snow ? '#faffff' : 'url(#roof)'
  return (
    <g>
      <ellipse rx="47" ry="15" cy="1" fill="#1d633f" opacity=".21" />
      {item === 'cottage' ? (
        <g>
          <path d="M-69 -81L-19 -132L47 -126L72 -78V-3L-22 12L-69 -5Z" fill="#e8a266" />
          <path d="M-71 -82L-20 -136L32 -73V6L-71 -5Z" fill="#fff1bd" />
          <path d="M-75 -78L-21 -140L63 -135L92 -73L30 -63L-22 -120L-69 -67Z" fill="#ad422d" />
          <path d="M-22 -147L63 -140L94 -80L32 -71Z" fill={roof} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={'M' + (-11 + i * 13) + ' ' + (-143 + i) + 'l52 68'}
              stroke={snow ? '#cee9ef' : '#ba4026'}
              strokeWidth="3"
              opacity=".5"
            />
          ))}
          <path d="M-84 -80L-22 -147L37 -71L28 -66L-22 -130L-74 -72Z" fill="#ffdb92" />
          <rect x="33" y="-161" width="19" height="35" rx="3" fill="#b36147" />
          <rect x="30" y="-165" width="25" height="9" rx="3" fill="#fff1d1" />
          <circle cx="-21" cy="-95" r="14" fill="#b4573d" />
          <circle cx="-21" cy="-95" r="10" fill="#7dd6e1" />
          <path d="M-21 -105V-85M-31 -95H-11" stroke="#fffad8" strokeWidth="4" />
          <path d="M-41 2V-42A19 19 0 0 1 -3 -42V5Z" fill="#70452e" />
          <path d="M-37 1V-41A15 15 0 0 1 -7 -41V4Z" fill="#17aba3" />
          <circle cx="-14" cy="-22" r="3.6" fill="#ffe883" />
          <path d="M-53 -4L3 1L-2 10L-60 6V0Z" fill="#fff0bd" />
          <rect x="39" y="-54" width="25" height="31" rx="4" fill="#ffefcb" />
          <rect x="43" y="-50" width="17" height="22" rx="2" fill="#80e4ee" />
          <path stroke="#fff" strokeWidth="3" d="M51 -50V-27M43 -39H60" />
          <Pot x={-58} y={-20} />
          <Pot x={17} y={-13} />
          <Light x={12} y={-50} />
        </g>
      ) : item === 'palm' ? (
        <Palm winter={snow} />
      ) : item === 'lighthouse' ? (
        <g>
          <path fill="#fff9dc" d="M-39 0L-20 -146H20L39 0Q0 21 -39 0" />
          <path
            fill="#df4b41"
            d="M-36 -28Q0 -13 36 -28L31 -64Q0 -50 -31 -64ZM-26 -98Q0 -88 26 -98L21 -131Q0 -124 -21 -131Z"
          />
          <path d="M-39 0L-21 -146H-8L-15 6Z" fill="#fff" opacity=".28" />
          <path d="M14 -144H20L39 0L15 7Z" fill="#74265c" opacity=".18" />
          <rect x="-10" y="-23" width="20" height="30" rx="9" fill="#284762" />
          <ellipse cy="-144" rx="34" ry="12" fill="#273d55" />
          <rect x="-21" y="-177" width="42" height="33" rx="5" fill="#324b67" />
          <rect x="-17" y="-173" width="34" height="25" rx="3" fill="#ffd064" />
          <Light x={0} y={-158} />
          <path d="M-30 -175Q0 -219 30 -175Z" fill={roof} />
          <path d="M0 -194V-210" stroke="#365067" strokeWidth="5" />
          <circle cy="-211" r="6" fill="#ffd150" />
        </g>
      ) : item === 'pine' ? (
        [-1, 1, 0].map((n, i) => (
          <g
            key={n}
            transform={
              'translate(' + n * 26 + ' ' + (i === 2 ? 7 : -4) + ') scale(' + (i === 2 ? 1 : 0.77) + ')'
            }
          >
            <rect x="-6" y="-35" width="12" height="39" rx="4" fill="#8d522d" />
            {[0, 1, 2].map((k) => (
              <path
                key={k}
                fill={snow ? ['#369285', '#e0f8ef', '#fff'][k] : [t[3], t[4], t[5]][k]}
                d={
                  'M0 ' +
                  (-82 - k * 22) +
                  'l' +
                  (36 - k * 6) +
                  ' 63q-' +
                  (36 - k * 6) +
                  ' 17 -' +
                  (72 - k * 12) +
                  ' 0Z'
                }
              />
            ))}
          </g>
        ))
      ) : item === 'flowers' ? (
        <g>
          {Array.from({ length: 13 }, (_, i) => (
            <g
              key={i}
              transform={'translate(' + Math.sin(i * 5) * 41 + ' ' + Math.cos(i * 7) * 12 + ')'}
            >
              <path
                d="M0 3L-3 -24M-2 -5L10 -15"
                stroke="#42854c"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {[0, 90, 180, 270].map((a) => (
                <ellipse
                  key={a}
                  transform={'rotate(' + a + ' -3 -23)'}
                  cx="-3"
                  cy="-29"
                  rx="5"
                  ry="7"
                  fill={['#fff8d6', t[6], '#ffba19'][i % 3]}
                />
              ))}
              <circle cx="-3" cy="-23" r="5" fill="#ffac22" />
            </g>
          ))}
        </g>
      ) : item === 'bench' ? (
        <g transform="rotate(-9)">
          <path
            d="M-35 -41V-1M33 -41V-1M-46 -16V4M46 -16V4"
            stroke="#874931"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <rect x="-48" y="-50" width="96" height="23" rx="6" fill="url(#wood)" />
          <path d="M-48 -23H48L55 -13H-54Z" fill="#ffcd75" />
          <rect x="-54" y="-14" width="109" height="7" rx="2" fill="#c56935" />
        </g>
      ) : item === 'pond' || item === 'fountain' ? (
        <g>
          <ellipse rx="63" ry="30" fill="#9b996e" />
          <ellipse cy="-6" rx="62" ry="30" fill="#f9deb0" />
          <ellipse cy="-7" rx="55" ry="25" fill="#33bfca" />
          <ellipse cy="-4" rx="47" ry="19" fill="#59e0d6" />
          {item === 'pond' ? (
            <>
              <ellipse cx="-20" cy="-10" rx="18" ry="9" fill="#269872" />
              <ellipse cx="27" cy="-2" rx="15" ry="8" fill="#6eba52" />
              <path d="M-21 -9Q-52 -24 -26 -21Q-19 -49 -15 -22Q9 -27 -21 -9" fill="#fff2fa" />
            </>
          ) : (
            <>
              <rect y="-62" x="-7" width="14" height="56" fill="#fff7d6" />
              <ellipse cy="-45" rx="32" ry="11" fill="#fbe4a6" />
              <path
                d="M-39 -8Q-26 -93 0 -62Q26 -93 39 -8M0 -67V-94"
                stroke="#c3ffff"
                strokeWidth="5"
                fill="none"
              />
              <circle cy="-97" r="7" fill="#fff" />
            </>
          )}
        </g>
      ) : item === 'lantern' ? (
        <g>
          <rect x="-4" y="-85" width="8" height="86" fill="#853c2a" />
          <path d="M-18 -78H18V-46H-18Z" fill="#ffb428" />
          <path d="M-25 -79L0 -94L25 -79Z" fill="#be3f41" />
          <Light x={0} y={-62} />
        </g>
      ) : item === 'swing' ? (
        <g>
          <Palm x={-43} s={0.85} />
          <Palm x={48} s={0.8} />
          <path d="M-36 -96L-21 -27H21L52 -90" fill="none" stroke="#f7ebcd" strokeWidth="4" />
          <rect x="-24" y="-32" width="48" height="9" rx="4" fill="#af5d36" />
        </g>
      ) : item === 'festival' ? (
        <g>
          <path d="M-47 0V-85Q-4 -35 47 -85V0" fill="none" stroke="#985b30" strokeWidth="6" />
          {[-42, -22, 0, 22, 42].map((x) => (
            <Light key={x} x={x} y={-54 - (x * x) / 90} />
          ))}
        </g>
      ) : item === 'windmill' ? (
        <g>
          <path d="M-38 1L-21 -111H21L38 1Z" fill="#fff2c6" />
          <path d="M-36 -109L0 -143L36 -109Z" fill={roof} />
          <g className="p3-rotor">
            {[0, 90, 180, 270].map((a) => (
              <path
                key={a}
                transform={'rotate(' + a + ' 0 -97)'}
                d="M-3 -97L-8 -165L11 -165L4 -97Z"
                fill="#fffbe1"
                stroke="#a95332"
                strokeWidth="3"
              />
            ))}
          </g>
          <circle cy="-97" r="9" fill="#ea7343" />
        </g>
      ) : item === 'gazebo' ? (
        <g>
          <ellipse rx="76" ry="21" fill="#92522c" />
          <ellipse cy="-7" rx="76" ry="19" fill="#ffce84" />
          {[-60, -30, 30, 60].map((x) => (
            <rect
              key={x}
              x={x - 4}
              y="-82"
              width="9"
              height={80 + (Math.abs(x) === 60 ? 0 : 6)}
              rx="3"
              fill="#fff3c9"
            />
          ))}
          <path d="M-76 -76L-43 -101L0 -126L46 -102L76 -76Q0 -51 -76 -76Z" fill={roof} />
          <path d="M0 -126L-32 -69L32 -69Z" fill="#fff2c1" opacity=".5" />
          <circle cy="-126" r="6" fill="#ffc869" />
          <path d="M-58 -19L-30 -11M58 -19L30 -11" stroke="#fff4d2" strokeWidth="6" />
        </g>
      ) : item === 'study' ? (
        <g>
          <ellipse rx="56" ry="20" fill="#fdd477" />
          <rect x="-45" y="-65" width="84" height="61" rx="5" fill="#98522f" />
          {[-32, -13, 6, 25].map((x, i) => (
            <rect
              key={x}
              x={x}
              y={-59 + i * 2}
              width="14"
              height="29"
              rx="2"
              fill={['#fff8de', '#3cd3ae', '#ffb168', '#ff6660'][i]}
            />
          ))}
          <path d="M-52 -30H43V-23H-52Z" fill="#fdc382" />
          <path d="M-27 -8Q-14 -19 0 -10Q17 -19 31 -8L24 7Q12 2 0 7Q-12 2 -23 7Z" fill="#fffde2" />
        </g>
      ) : (
        <g>
          <path d="M-60 -3L-10 -30L54 -6L9 20Z" fill="#fff5c7" />
          {[-24, -4, 16].map((n) => (
            <path key={n} d={'M' + n + ' -19l-26 19l37 14l30 -19Z'} fill="#f16351" opacity=".68" />
          ))}
          <path d="M-25 -31Q0 -78 25 -31" fill="none" stroke="#9b4a22" strokeWidth="6" />
          <rect x="-29" y="-36" width="58" height="32" rx="6" fill="url(#wood)" />
          <rect x="-31" y="-37" width="62" height="10" rx="5" fill="#ffcd68" />
          <circle cx="10" cy="-41" r="10" fill="#eb403a" />
        </g>
      )}
    </g>
  )
}
export function Specimen({ item, season, size = 76 }) {
  return (
    <svg viewBox="-108 -215 216 254" width={size} height={size} aria-hidden="true">
      <Thing item={item} t={tones[season]} />
    </svg>
  )
}
const ocean = [
  [
    '#55bfec',
    '#ffefb2',
    '#158dbf',
    '#05c9d2',
    '#47ecdc',
    '#cdf8c9',
    '#fff7ca',
    '#fbcb78',
    '#c7884f',
    '#f4ffff',
  ],
  [
    '#9968be',
    '#ffbb77',
    '#5645ad',
    '#cc6d98',
    '#ff9980',
    '#ffd495',
    '#ffdb89',
    '#eb995e',
    '#aa5051',
    '#ffe9d5',
  ],
  [
    '#12194f',
    '#625797',
    '#162561',
    '#10508e',
    '#1785a3',
    '#82ccc9',
    '#ffecc8',
    '#bd9577',
    '#754456',
    '#c9eeff',
  ],
]
function gradients(id, colors, vertical = true) {
  return (
    <linearGradient id={id} x2={vertical ? 0 : 1} y2={vertical ? 1 : 0}>
      {colors.map((c, i) => (
        <stop key={i} offset={i / (colors.length - 1)} stopColor={c} />
      ))}
    </linearGradient>
  )
}
function Cloud({ x, y, s }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      <path
        d="M-121 0Q-112 -14 -76 -10Q-72 -34 -49 -28Q-20 -90 33 -37Q63 -43 76 -11Q113 -16 129 0Z"
        fill="#fffcea"
      />
      <path d="M-92 2Q30 -6 132 1L63 8H-61Z" fill="#ffdfbb" />
    </g>
  )
}
const shape =
  'M211 329C204 292 238 249 302 230Q335 204 400 206C464 169 540 179 592 190Q670 182 723 217Q826 222 841 295C909 315 935 379 870 417Q808 444 786 461C739 497 694 483 649 498C569 540 472 521 419 501Q340 496 284 458C213 435 137 386 211 329Z'
export function Island({ data, action, edit, onPlot, onFox, focus, small, live }) {
  const prefix = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { season, period, avatar, outfit, plots, enabled, pet, sites = [], catalog = {} } = data
  const night = period === 'Night',
    sunset = period === 'Sunset',
    winter = season === 'Winter'
  const t = tones[season],
    p = ocean[periods.indexOf(period)]
  const [walk, setWalk] = useState(0)
  useEffect(() => {
    if (!live || !enabled || !pet || edit || action !== 'idle') {
      setWalk(0)
      return
    }
    const timer = setInterval(() => setWalk((n) => (n + 1) % 4), 5200)
    return () => clearInterval(timer)
  }, [live, enabled, pet, edit, action])
  const [dx, dy] = [
    [0, 0],
    [29, 5],
    [1, 0],
    [-30, 6],
  ][walk]
  const weather = Array.from({ length: winter ? 58 : 16 }, (_, i) => [
    (i * 187) % 1120,
    (i * 43) % 557,
    i,
  ])
  return (
    <div
      className={
        'p3-art' + (live ? '' : ' still') + (edit ? ' editing' : '') + (focus ? ' focused' : '')
      }
      data-period={period}
    >
      <svg
        className="island-svg"
        viewBox={small ? '146 0 828 620' : '0 0 1120 610'}
        preserveAspectRatio="xMidYMid slice"
        aria-label={season + ' on Solara Coast, ' + period}
        role="img"
      >
        <defs>
          {gradients(prefix + 'sky', p.slice(0, 2))}
          {gradients(prefix + 'sea', p.slice(2, 5))}
          {gradients(prefix + 'sand', [p[6], p[7]])}
          {gradients(prefix + 'lawn', [t[0], t[1]])}
          <path id={prefix + 'coast'} d={shape} />
          <pattern id={prefix + 'dune'} width="48" height="26" patternUnits="userSpaceOnUse">
            <path
              d="M2 8l4 -1m16 9l4 2m13 -9l4 -2"
              stroke="#a8633c"
              opacity=".24"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </pattern>
          <pattern id={prefix + 'blades'} width="58" height="42" patternUnits="userSpaceOnUse">
            <path
              d="M9 12l5 4l5 -6M28 37l4 2l3 -6"
              stroke={t[2]}
              strokeWidth="2.5"
              fill="none"
              opacity=".40"
            />
            <circle cx="48" cy="17" r="2.2" fill="#fffcd5" />
          </pattern>
        </defs>
        <rect width="1120" height="172" fill={'url(#' + prefix + 'sky)'} />
        <circle cx="831" cy="95" r="121" fill="url(#glow)" opacity=".66" />
        <circle cx="831" cy="95" r="44" fill={night ? '#f2f6ff' : '#fffbd7'} />
        {night ? (
          <g>
            {weather.map(([x, y, i]) => (
              <circle
                key={i}
                className="p3-star"
                cx={x}
                cy={y % 144}
                r={(i % 3) + 1}
                fill="#fffce6"
                style={{ animationDelay: -i * 0.71 + 's' }}
              />
            ))}
          </g>
        ) : (
          <g className="p3-clouds">
            <Cloud x={210} y={91} s={0.8} />
            <Cloud x={359} y={116} s={0.4} />
            <Cloud x={677} y={74} s={0.47} />
            <Cloud x={991} y={126} s={0.93} />
          </g>
        )}
        <g fill={night ? '#32326b' : '#5492a8'} opacity=".55">
          <path d="M0 157Q39 131 92 132Q147 79 199 132Q275 116 314 156ZM616 153Q688 148 717 125Q737 109 773 144Q861 151 921 121Q970 88 1012 108Q1080 122 1120 105V170Z" />
        </g>
        <rect y="151" width="1120" height="490" fill={'url(#' + prefix + 'sea)'} />
        <path d="M0 152H1120" stroke="#efffff" strokeWidth="2" opacity=".52" />
        {Array.from({ length: 135 }, (_, i) => (
          <path
            className="p3-water"
            key={i}
            d={
              'M' +
              (((i * 281) % 1150) - 18) +
              ' ' +
              (155 + ((i * 47) % 466)) +
              'q12 4 ' +
              (7 + (i % 6) * 7) +
              ' 0'
            }
            fill="none"
            stroke={p[9]}
            opacity={0.13 + (i % 3) * 0.08}
            strokeWidth={1 + (i % 3)}
            strokeLinecap="round"
            style={{ animationDelay: -i * 0.37 + 's' }}
          />
        ))}
        {Array.from({ length: 14 }, (_, i) => (
          <ellipse
            key={i}
            cx={831 + 6 * Math.sin(i * 4)}
            cy={156 + i * 4.3}
            rx={40 - i * 1.5}
            ry={1.8}
            fill="#fffddd"
            opacity=".52"
          />
        ))}
        <g opacity={night ? 0.36 : 0.9}>
          <ellipse cx="120" cy="206" rx="108" ry="12" fill={p[4]} />
          <ellipse cx="120" cy="200" rx="103" ry="13" fill={p[7]} />
          <Bush t={t} x={93} y={198} />
          <Palm x={121} y={194} s={0.74} />
          <Palm x={159} y={193} s={0.49} />
          <Bush t={t} x={152} y={196} s={0.64} />
          <ellipse cx="1036" cy="232" rx="93" ry="14" fill={p[7]} />
          <Palm x={1030} y={229} s={0.92} />
          <Bush t={t} x={1020} y={228} />
          <Palm x={987} y={229} s={0.55} />
        </g>
        <g className="p3-birds">
          {[0, 1, 2].map((n) => (
            <path
              key={n}
              transform={
                'translate(' +
                (365 + n * 45) +
                ' ' +
                [90, 68, 86][n] +
                ') scale(' +
                (n === 1 ? 1.2 : 0.78) +
                ')'
              }
              d="M-13 -5Q-6 -8 0 1Q6 -8 13 -5"
              stroke={night ? '#e4deff' : '#294b57'}
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </g>
        <g transform="translate(942 468)">
          <ellipse rx="59" ry="12" fill="#104573" opacity=".22" />
          <g className="p3-boat">
            <path d="M-49 -17H51L27 4H-30Z" fill="#f9f5d4" />
            <path d="M-43 -9H43L28 6H-30Z" fill="#db503b" />
            <path d="M-3 -21V-115" stroke="#a25230" strokeWidth="4" />
            <path d="M-9 -108L-9 -25H-52Z" fill="#ffefcc" />
            <path d="M3 -98L3 -25H44Z" fill="#fff5cb" />
            <path d="M-4 -115L23 -106L-4 -98Z" fill="#f55b51" />
            <path d="M3 -78L22 -63L32 -46L3 -60Z" fill="#ff9f45" />
          </g>
        </g>
        {[1.19, 1.14, 1.09, 1.045].map((s, i) => (
          <use
            href={'#' + prefix + 'coast'}
            key={i}
            transform={'translate(560 371) scale(' + s + ') translate(-560 -355)'}
            fill={p[5]}
            opacity={0.19 + i * 0.086}
          />
        ))}
        <use
          href={'#' + prefix + 'coast'}
          transform="translate(560 376) scale(1.025) translate(-560 -355)"
          stroke="#ecfff2"
          strokeWidth="6"
          fill={p[5]}
          opacity=".86"
          className="p3-surf"
        />
        <use href={'#' + prefix + 'coast'} y="27" fill={p[8]} />
        <use href={'#' + prefix + 'coast'} y="17" fill={p[7]} />
        <use href={'#' + prefix + 'coast'} fill={'url(#' + prefix + 'sand)'} />
        <use href={'#' + prefix + 'coast'} fill={'url(#' + prefix + 'dune)'} />
        <g transform="translate(560 340) scale(.915 .904) translate(-560 -355)">
          <use href={'#' + prefix + 'coast'} y="16" fill={t[2]} />
          <use href={'#' + prefix + 'coast'} fill={'url(#' + prefix + 'lawn)'} />
          <use href={'#' + prefix + 'coast'} fill={'url(#' + prefix + 'blades)'} />
        </g>
        <path
          d="M240 462Q383 399 461 362Q490 338 460 260M441 374Q527 345 632 368Q717 384 775 294M477 372Q540 330 586 267M675 373L726 420"
          fill="none"
          stroke="#fff4c0"
          strokeLinecap="round"
          strokeWidth="27"
          opacity=".75"
        />
        <ellipse cx="542" cy="407" rx="111" ry="52" fill={t[0]} opacity=".68" />
        <ellipse cx="541" cy="405" rx="104" ry="45" fill={'url(#' + prefix + 'blades)'} />
        {Array.from({ length: 11 }, (_, i) => (
          <ellipse
            key={i}
            cx={310 + i * 14}
            cy={435 - i * 6 + Math.sin(i * 5) * 6}
            rx="10"
            ry="5"
            fill="#e5ba73"
          />
        ))}
        <g transform="translate(275 449) rotate(-22)">
          <ellipse cy="48" rx="97" ry="36" fill="#13506a" opacity=".25" />
          {[-73, -26, 22, 68].map((n) => (
            <g key={n}>
              <rect x={n - 6} y="7" width="12" height="42" rx="5" fill="#66351d" />
              <ellipse cx={n} cy="49" rx="12" ry="3" fill="none" stroke="#f7fff0" strokeWidth="2" />
            </g>
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <rect
              key={i}
              x={-87 + i * 14}
              y={-14 + (i % 3)}
              width="13"
              height="49"
              rx="2"
              fill={['#ce783d', '#f6ab5b', '#f9bd79'][i % 3]}
            />
          ))}
          {[-75, 70].map((x) => (
            <g key={x}>
              <rect x={x} y="-8" width="12" height="42" fill="#874723" />
              <ellipse cx={x + 6} cy="-8" rx="6" ry="4" fill="#ffce7e" />
            </g>
          ))}
        </g>
        <g>
          {[
            [249, 319, 0.85],
            [293, 258, 0.9],
            [315, 260, 0.7],
            [381, 229, 0.7],
            [530, 215, 0.8],
            [640, 224, 0.88],
            [686, 223, 0.88],
            [777, 250, 0.9],
            [843, 314, 1.2],
            [861, 360, 0.7],
            [832, 409, 0.8],
            [665, 474, 0.8],
            [642, 493, 0.73],
            [524, 486, 0.58],
            [409, 459, 0.8],
            [308, 396, 0.85],
            [296, 389, 0.6],
            [250, 399, 0.7],
          ].map(([x, y, s], k) => (
            <Bush key={k} x={x} y={y} s={s} t={t} flowers={k % 3 === 1} />
          ))}
        </g>
        {[
          [242, 307, 0.63],
          [693, 213, 0.5],
          [862, 350, 0.64],
          [231, 388, 0.64],
        ].map(([x, y, s], i) => (
          <Palm key={i} x={x} y={y} s={s} winter={winter} />
        ))}
        {Array.from({ length: 25 }, (_, i) => (
          <g
            key={i}
            transform={
              'translate(' +
              (560 + 320 * Math.cos(i * 1.4)) +
              ' ' +
              (349 + 154 * Math.sin(i * 1.4)) +
              ')'
            }
          >
            <ellipse rx="7" ry="4" fill="#b37e52" opacity=".5" />
            <ellipse rx="7" ry="4" cy="-2.4" fill={i % 3 ? '#fff2d0' : '#ff997c'} />
          </g>
        ))}
        {/* Back-to-front scenery. Empty grass only shows its plot outline while editing. */}
        {sites
          .map(({ x, y, scale }, i) => ({ x, y, scale, i }))
          .sort((a, b) => a.y - b.y)
          .map(({ x, y, scale, i }) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}>
              {plots[i] ? (
                <Thing item={plots[i]} t={t} />
              ) : (
                edit && (
                  <path
                    d="M-45 -4L0 -24L45 -4L0 16Z"
                    fill={t[0]}
                    stroke="#ffffcf"
                    strokeWidth="3"
                    strokeDasharray="6 5"
                  />
                )
              )}
            </g>
          ))}
        <g transform="translate(770 467)">
          <ellipse cy="28" rx="50" ry="12" fill="#fffdd7" opacity=".65" />
          <path d="M-41 -10Q-20 -41 -4 -27Q23 -42 40 -16L29 22Q0 33 -42 22Z" fill="#2cbbc3" />
          <path d="M-40 -13Q-16 -34 -4 -24L-4 21Q-23 33 -43 21Z" fill="#94f6e7" />
          <path
            d="M-26 -20L-31 17M10 -17L14 16M24 -9L20 21"
            stroke="#e0fff8"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {[-34, -17, 0, 18, 27, 40].map((x, i) => (
            <circle
              key={i}
              className="p3-foam"
              cx={x}
              cy={26 - (i % 3) * 6}
              r={6 + (i % 4)}
              fill="#e5ffff"
              style={{ animationDelay: -i * 0.31 + 's' }}
            />
          ))}
        </g>
        <g pointerEvents="none">
          <rect
            width="1120"
            height="620"
            fill={night ? '#142356' : sunset ? '#ed4a45' : '#ffe786'}
            opacity={night ? 0.57 : sunset ? 0.23 : 0.035}
          />
          {(night || sunset) &&
            [
              [304, 389],
              [769, 397],
              [371, 429],
              [854, 365],
              ...(plots[1] === 'cottage' ? [[470, 224]] : []),
              ...(plots[3] === 'lighthouse' ? [[751, 128]] : []),
            ].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="56" fill="url(#glow)" opacity=".72" />
                <circle cx={x} cy={y} r="4" fill="#fff2a1" />
              </g>
            ))}
          {weather.map(([x, y, i]) => (
            <g
              key={i}
              style={{ animationDelay: -i * 1.374 + 's' }}
              className={winter || season !== 'Summer' ? 'p3-flake' : 'p3-star'}
            >
              {winter || night || season === 'Summer' ? (
                <circle
                  cx={x}
                  cy={y}
                  r={night ? 2.5 : 3}
                  fill={night ? '#fff8a1' : '#fff'}
                  opacity={winter || night ? 0.9 : 0.46}
                />
              ) : (
                <ellipse
                  cx={x}
                  cy={y}
                  rx="5"
                  ry="2.4"
                  fill={season === 'Spring' ? '#ffd0e1' : '#dc6337'}
                />
              )}
            </g>
          ))}
        </g>
        {enabled && pet && !edit && (
          <g
            className="p3-travel"
            style={{ transform: 'translate(' + (548 + dx) + 'px,' + (423 + dy) + 'px)' }}
          >
            <Fox color={avatar} outfit={outfit} action={action} />
            {action === 'sleep' && (
              <g className="p3-z">
                <text
                  x="50"
                  y="-131"
                  fontSize="33"
                  fontWeight="900"
                  fill="#fff"
                  stroke="#23405e"
                  strokeWidth="6"
                  paintOrder="stroke"
                >
                  z Z
                </text>
              </g>
            )}
            {action === 'play' && (
              <g className="p3-ball">
                <circle cx="-85" cy="-38" r="21" fill="#fff7da" />
                <path
                  d="M-85 -59Q-126 -41 -85 -17Q-104 -43 -85 -59M-85 -59Q-46 -37 -85 -17Q-65 -34 -85 -59"
                  fill="#ff5d50"
                />
                <circle cx="-85" cy="-37" r="7" fill="#05b7a7" />
              </g>
            )}
            {['pet', 'cheer', 'wave'].includes(action) &&
              [-1, 0, 1].map((i) => (
                <path
                  key={i}
                  transform={'translate(' + i * 40 + ' ' + (-173 - Math.abs(i) * -15) + ')'}
                  fill="#ff5475"
                  stroke="#fff4e7"
                  strokeWidth="3"
                  d="M0 10Q-24 -4 -12 -14Q-6 -20 0 -12Q9 -22 15 -10Q20 0 0 10"
                />
              ))}
          </g>
        )}
      </svg>
      {edit ? (
        sites.map(({ x, y, name, allowed }, i) => {
          const current = plots[i]
          if (focus && (!allowed.includes(focus) || current === focus)) return null
          return (
            <button
              className={'p3-dot ' + (current ? 'filled' : '')}
              key={i}
              aria-label={name + ': ' + (catalog[current]?.name || 'Empty')}
              title={name}
              onClick={() => onPlot(i)}
              style={{
                left: ((small ? x - 146 : x) / (small ? 828 : 1120)) * 100 + '%',
                top: (y / (small ? 620 : 610)) * 100 + '%',
              }}
            >
              {current ? <Pencil size={16} /> : <Plus size={20} />}
            </button>
          )
        })
      ) : enabled && pet ? (
        <button
          type="button"
          className="p3-touch"
          aria-label={'Pet ' + data.name}
          onClick={onFox}
          style={{
            left: (((small ? 402 : 548) + dx) / (small ? 828 : 1120)) * 100 + '%',
            top: ((353 + dy) / (small ? 620 : 610)) * 100 + '%',
          }}
        />
      ) : null}
    </div>
  )
}
