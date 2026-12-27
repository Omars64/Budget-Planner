import boat from './illustrations/sail.webp'
import cottage from './illustrations/house.webp'
import cascade from './illustrations/falls.webp'
import dock from './illustrations/pier.webp'

import { useId } from 'react'

export function Cottage({ snow }) {
  return (
    <g className="shore-cottage" pointerEvents="none">
      <ellipse cx="-17" cy="12" rx="96" ry="23" fill="url(#groundShade)" />
      <path d="M-64 6L-84 18Q-48 30 9 23L64 4Z" fill="#472327" opacity=".32" />
      <path d="M-61 4L-29 10L-29 19L-63 12ZM13 11L46 12L63 -3L63 7L43 19L10 20Z" fill="#874735" />
      <path d="M-42 10L16 17L14 25L-44 19Z" fill="#975942" />
      <path d="M-42 9L19 14L13 20L-45 15Z" fill="#ffce91" />
      <path d="M-43 17L12 22L8 28L-47 23Z" fill="#ebb37d" stroke="#a57048" strokeWidth="1.3" />
      <rect x="-49" y="22" width="58" height="4" rx="2" fill="#75442d" opacity=".51" />
      <image href={cottage} x="-85" y="-155" width="174" height="182" preserveAspectRatio="none" />
      <ellipse cx="5" cy="-55" rx="31" ry="33" fill="url(#glow)" opacity=".24" />
      <ellipse cx="-7" cy="-109" rx="22" ry="18" fill="url(#glow)" opacity=".13" />
      {snow && <path d="M-81 -84L-16 -144L36 -154L84 -103L51 -115L5 -130L-12 -136Z" fill="#fafffc" />}
    </g>
  )
}
export function Yacht() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <g transform="translate(956 481) scale(.91)" pointerEvents="none">
      <defs>
        <linearGradient id={id + 'wake'} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="white" stopOpacity=".7" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id={id + 'mirror'} maskUnits="userSpaceOnUse" x="-63" y="0" width="126" height="58">
          <path
            fill={'url(#' + id + 'wake)'}
            d="M-51 4H54v5H-51ZM-46 11H39v3H-46ZM-41 16H47v5H-41ZM-48 24H30v3H-48ZM-35 29H35v4H-35ZM-36 37H38v3H-36ZM-38 43H41v6H-38ZM-31 52H28v3H-31Z"
          />
        </mask>
        <image
          id={id + 'hull'}
          href={boat}
          x="-57"
          y="-118"
          width="114"
          height="120"
          preserveAspectRatio="none"
        />
      </defs>
      <ellipse cx="-5" cy="4" rx="58" ry="11" fill="#3a255a" opacity=".28" />
      <g mask={'url(#' + id + 'mirror)'}>
        <g className="bay-mirror" opacity=".68">
          <use href={'#' + id + 'hull'} transform="translate(3 4) scale(1 -.65)" />
        </g>
      </g>
      <g className="bay-ring" fill="none" strokeLinecap="round">
        <path
          d="M-35 5Q-65 1 -57 -5M-52 4Q-35 11 -4 9M5 10Q73 7 48 -4"
          stroke="#ffecb8"
          strokeWidth="2.5"
        />
        <path
          d="M-60 9Q-32 17 -17 14M21 14Q67 10 61 2M-29 23H9M12 28H42"
          stroke="#ffd2ca"
          strokeWidth="1.8"
        />
      </g>
      <g className="p3-boat">
        <use href={'#' + id + 'hull'} />
      </g>
    </g>
  )
}
export function Cascade({ period, sea }) {
  // The falling sheet picks up the sea's midtone, then dissolves into the shore.
  const water = period === 'Sunset' ? '#985692' : sea[3]
  const foam = sea[9]
  const colors = [sea[2], water, water, foam]
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <g transform="translate(766 471)" pointerEvents="none">
      <defs>
        <linearGradient id={id + 'water'} x1="0" y1="0" x2="0.15" y2="1">
          {colors.map((color, i) => (
            <stop key={i} offset={i / 3} stopColor={color} />
          ))}
        </linearGradient>
        <linearGradient id={id + 'fade'} x2="0" y2="1">
          <stop offset=".64" stopColor="white" />
          <stop offset=".84" stopColor="white" stopOpacity=".76" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id={id + 'shore'} maskUnits="userSpaceOnUse" x="-90" y="-90" width="180" height="150">
          <rect x="-90" y="-90" width="180" height="145" fill={'url(#' + id + 'fade)'} />
        </mask>
        <linearGradient id={id + 'whitewater'} x2="0" y2="1">
          <stop stopColor="#fcffdd" stopOpacity="0" />
          <stop offset=".27" stopColor="#fff7d0" />
          <stop offset=".94" stopColor={foam} />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="-4" cy="-18" rx="80" ry="22" fill="url(#groundShade)" />
      <g mask={'url(#' + id + 'shore)'}>
        <image href={cascade} x="-84" y="-89" width="168" height="146" preserveAspectRatio="none" />
        <path
          d="M-37 -31Q-21 -39 34 -34Q40 -23 39 4L46 32Q17 49 -42 33L-36 5Q-35 -19 -37 -31"
          fill={'url(#' + id + 'water)'}
          style={{ mixBlendMode: 'color' }}
        />
        <path
          d="M-37 -31Q-21 -39 34 -34Q40 -23 39 4L46 32Q17 49 -42 33L-36 5Q-35 -19 -37 -31"
          fill={'url(#' + id + 'water)'}
          opacity=".28"
        />
      </g>
      <ellipse cy="35" rx="61" ry="10" fill={water} opacity=".19" />
      <ellipse
        cy="35"
        rx="57"
        ry="10"
        stroke={foam}
        fill="none"
        strokeWidth="2.4"
        strokeDasharray="8 4 22 15 31 5 2 9"
        className="bay-splash"
      />
      <path d="M-45 32Q-32 23 -11 31Q19 24 41 33Q15 42 -45 32" fill={foam} opacity=".58" />
      <g
        className="bay-stream"
        stroke={'url(#' + id + 'whitewater)'}
        strokeLinecap="round"
        strokeDasharray="8 11 3 7 4 13"
        strokeWidth="2.4"
        fill="none"
      >
        <path d="M-23 -34Q-32 -23 -30 23M-16 -29Q-22 -20 -21 28M8 -29Q4 -16 3 25M25 -33Q18 -13 20 28" />
      </g>
      <g fill="#f0ffff" className="bay-spray">
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} r={1.3 + (i % 3)} cx={-38 + 6 * i} cy={23 + (i % 4) * 3} />
        ))}
      </g>
      <path
        d="M-46 38Q-20 46 30 38M-22 41Q7 47 39 39"
        stroke="#f2ffff"
        fill="none"
        strokeWidth="2.1"
        className="bay-ring"
      />
    </g>
  )
}
export function Landing() {
  return (
    <g pointerEvents="none">
      <path d="M154 528L290 459L265 444L128 517Q121 530 154 528Z" fill="#532d59" opacity=".26" />
      <path d="M214 504Q241 498 285 460L267 438Q219 463 191 490Z" fill="#793335" opacity=".19" />
      <ellipse cx="275" cy="454" rx="36" ry="12" fill="url(#groundShade)" />
      <g strokeLinecap="round" fill="none">
        <path
          d="M132 527a8 2 0 1 0 1 -3M146 539q8 3 19 -1m-8 -4q-11 -1 -9 2M178 511q13 4 20 -1m-16 -2l10 -1M211 497q10 3 16 -1"
          stroke="#f7ffda"
          strokeWidth="2.1"
          className="bay-ring"
        />
        <path
          d="M131 535l11 1M144 538h11M146 534l6 -1M157 541h12"
          stroke="#ffe7af"
          strokeWidth="2"
          opacity=".53"
        />
      </g>
      <image x="120" y="409" width="181" height="132" href={dock} preserveAspectRatio="none" />
      <ellipse cx="135" cy="490" rx="19" ry="20" fill="url(#glow)" opacity=".57" />
      <path
        d="M271 459Q289 469 308 452M266 455Q278 462 297 453"
        fill="none"
        stroke="#eee2a0"
        strokeWidth="2.6"
        opacity=".7"
      />
    </g>
  )
}
const routes = [
  'M279 447C324 421 382 390 440 369S467 295 452 264',
  'M443 367Q524 349 622 367C687 382 747 361 757 279',
  'M482 360Q523 334 583 269',
  'M670 370Q696 392 723 418',
]
const leaves = [
  [316, 384, 1],
  [389, 287, 0.85],
  [439, 299, 0.67],
  [557, 289, 0.57],
  [657, 315, 0.6],
  [716, 254, 0.64],
  [690, 381, 0.7],
  [396, 419, 0.82],
  [460, 468, 0.58],
  [510, 476, 0.64],
  [630, 457, 0.52],
  [575, 486, 0.46],
  [226, 392, 0.78],
  [440, 262, 0.54],
  [513, 253, 0.62],
  [774, 353, 0.64],
  [324, 299, 0.68],
]
export function Trails({ winter, plots }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <g pointerEvents="none">
      <defs>
        <linearGradient id={id + 'stone'} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#ca8961" />
          <stop offset=".48" stopColor="#f1c28e" />
          <stop offset=".85" stopColor="#ffdba3" />
          <stop offset="1" stopColor="#fff2b4" />
        </linearGradient>
        <path id={id + 'walk'} d="M-10 1Q-8 -6 -1 -6L7 -5Q11 -4 10 1L8 5Q2 7 -7 5Q-11 4 -10 1" />
      </defs>
      <g fill="none" strokeLinecap="round">
        {routes.map((route, i) => (
          <g key={i}>
            <path d={route} stroke="#a96834" strokeWidth="30" opacity=".16" />
            <path d={route} stroke={winter ? '#c9dcdf' : '#eec083'} strokeWidth="25" opacity=".88" />
            <path d={route} stroke={winter ? '#ebffff' : '#ffdea1'} strokeWidth="19" opacity=".94" />
            <path d={route} stroke="#fff8d1" strokeDasharray="2 11 3 17 1 9" strokeWidth="2.5" />
          </g>
        ))}
      </g>
      {[
        [290, 442],
        [306, 435],
        [324, 428],
        [342, 418],
        [359, 408],
        [378, 398],
        [396, 390],
        [417, 380],
        [434, 372],
        [452, 360],
        [463, 348],
        [472, 333],
        [473, 320],
        [469, 305],
        [465, 291],
        [459, 278],
        [451, 267],
        [467, 360],
        [488, 359],
        [509, 356],
        [531, 355],
        [552, 357],
        [575, 361],
        [596, 365],
        [618, 366],
        [641, 370],
        [662, 371],
        [685, 370],
        [707, 363],
        [725, 352],
        [740, 340],
        [747, 325],
        [753, 310],
        [755, 296],
        [757, 282],
        [508, 342],
        [525, 331],
        [542, 316],
        [558, 301],
        [572, 287],
        [689, 390],
        [706, 405],
        [724, 416],
      ].map(([x, y], k) => (
        <g
          key={k}
          transform={
            'translate(' +
            x +
            ' ' +
            y +
            ') rotate(' +
            (((k * 37) % 34) - 17) +
            ') scale(' +
            (0.67 + (k % 5) * 0.064) +
            ')'
          }
        >
          <use href={'#' + id + 'walk'} y="1.9" fill="#a46138" opacity=".55" />
          <use
            href={'#' + id + 'walk'}
            fill={winter ? '#e6f9ff' : 'url(#' + id + 'stone)'}
            stroke="#fff2c7"
            strokeWidth="1.1"
          />
        </g>
      ))}
      {leaves.map(([x, y, s], k) => (
        <g key={k} transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
          <ellipse cx="-5" rx="18" ry="5" fill="url(#groundShade)" opacity=".6" />
          <path
            d="M-12 2Q-16 -2 -18 -9Q-9 -7 -7 -4Q-7 -14 -1 -17Q2 -6 1 -5Q5 -12 15 -11L10 -2L3 2Z"
            fill={winter ? '#358186' : '#377039'}
          />
          <path
            d="M-12 2Q-10 -4 -18 -9Q-6 -7 -4 -2Q-7 -10 -1 -17L0 -3Q4 -10 14 -11Q7 -6 5 1Z"
            fill={winter ? '#c5f5f9' : '#99d544'}
          />
          <path d="M-5 0L-10 -4M4 -1L9 -5" stroke="#efef78" strokeWidth="1.4" />
          {k % 3 !== 2 && (
            <>
              <circle cx="8" cy="-13" r="3" fill="#fff0b8" />
              <circle cx="8" cy="-13" r="1.8" fill="#fe9855" />
              <circle cx="14" cy="-6" r="2.5" fill="#ffe5ac" />
            </>
          )}
        </g>
      ))}
      {plots.includes('cottage') && (
        <>
          <ellipse cx="431" cy="265" rx="93" ry="22" fill="url(#groundShade)" />
          <ellipse
            cx="394"
            cy="264"
            rx="69"
            ry="17"
            transform="rotate(-12 394 264)"
            fill="url(#groundShade)"
            opacity=".62"
          />
        </>
      )}
    </g>
  )
}

export function Shoreline() {
  return (
    <g pointerEvents="none">
      {[
        [207, 408, 1.2],
        [233, 427, 0.58],
        [309, 477, 0.65],
        [339, 487, 1.1],
        [408, 509, 0.56],
        [446, 521, 1.4],
        [476, 528, 0.64],
        [498, 532, 0.6],
        [607, 534, 0.81],
        [661, 512, 1.24],
        [579, 539, 0.48],
        [799, 464, 0.62],
        [845, 435, 1.06],
        [876, 418, 0.57],
        [912, 370, 0.75],
        [186, 387, 0.52],
      ].map(([x, y, z], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ') scale(' + z + ')'}>
          <ellipse rx="15" ry="4.5" cy="3" fill="url(#groundShade)" />
          <path
            d="M-10 1Q-8 -6 -1 -7Q8 -9 9 0L6 3Q-4 7 -10 1"
            fill={['#a96759', '#ab785e', '#7e5360'][i % 3]}
          />
          <path
            d="M-10 1Q-8 -6 -1 -7Q8 -9 9 0L1 2L-4 -2Z"
            fill={['#d99472', '#edbb8b', '#ba887f'][i % 3]}
          />
          <path d="M-3 -6Q3 -9 8 -3L1 -4Z" fill="#ffdf9a" />
          <ellipse cx="-12" cy="3" rx="4.5" ry="2.6" fill="#ffc592" />
          <ellipse cx="12" cy="1" rx="3" ry="2" fill="#bd7549" />
        </g>
      ))}
      <g fill="#fff5ce">
        {[
          [235, 398],
          [305, 448],
          [417, 488],
          [472, 503],
          [533, 506],
          [633, 493],
          [802, 434],
          [886, 376],
        ].map(([x, y], i) => (
          <path
            key={i}
            transform={'translate(' + x + ' ' + y + ') rotate(' + (i % 2 ? 15 : -17) + ') scale(.68)'}
            d="M-10 0Q-7 -6 0 -2Q7 -6 9 0L3 5H-4Z"
            opacity=".84"
          />
        ))}
      </g>
    </g>
  )
}
