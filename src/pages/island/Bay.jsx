import bg from './illustrations/sky.webp'
import palm from './illustrations/palm.webp'
import flower from './illustrations/bush.webp'
import grass from './illustrations/turf.webp'

import './Bay.css'
export function Lighting({ id, shape, night, sunset }) {
  const color = night ? '#e5efff' : sunset ? '#ffbd54' : '#fff4ac'
  return (
    <>
      <linearGradient id={id + 'light'} x1="0" y1="1" x2="1" y2="0">
        <stop stopColor="#321458" stopOpacity={night ? 0.6 : 0.25} />
        <stop offset=".48" stopColor="#994351" stopOpacity=".03" />
        <stop offset="1" stopColor={color} stopOpacity={sunset ? 0.48 : 0.2} />
      </linearGradient>
      <linearGradient id={id + 'beach'} x1="0" y1="1" x2=".75" y2="0">
        <stop stopColor="#96535c" />
        <stop offset=".28" stopColor="#eead7b" />
        <stop offset=".79" stopColor="#ffe9bb" />
        <stop offset="1" stopColor="#fff2b9" />
      </linearGradient>
      <linearGradient id={id + 'reef'} x1=".15" y1="1" x2=".85" y2=".12">
        <stop stopColor="#268098" />
        <stop offset=".35" stopColor="#81d5c4" />
        <stop offset=".77" stopColor={sunset ? '#ffbf8c' : '#39d1db'} />
        <stop offset="1" stopColor="#ffe3b2" />
      </linearGradient>
      <linearGradient id={id + 'walkway'} x2="0" y2="1">
        <stop stopColor="#ffe095" />
        <stop offset=".82" stopColor="#b66134" />
        <stop offset="1" stopColor="#7d4332" />
      </linearGradient>
      <radialGradient id={id + 'flare'}>
        <stop stopColor={color} stopOpacity=".68" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </radialGradient>
      <linearGradient id={id + 'coastSky'} x2="0" y2="1">
        <stop stopColor="#fdd786" stopOpacity=".53" />
        <stop offset="1" stopColor="#f8ab90" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={id + 'sandEdge'} x1="0" x2=".8" y1=".5" y2=".8">
        <stop stopColor="#985043" />
        <stop offset="1" stopColor="#e7844d" />
      </linearGradient>
      <clipPath id={id + 'mask'}>
        <path d={shape} />
      </clipPath>
      <pattern id={id + 'sprigs'} patternUnits="userSpaceOnUse" width="95" height="63">
        <path
          d="M21 5l6 4 4 -8m31 41 6 -2 2 -5M3 33l4 3 2 -4"
          fill="none"
          stroke="#466334"
          opacity=".4"
          strokeWidth="1.4"
        />
        <path d="M33 43l2 -6 3 6 5 -3 -4 5m9 -26 3 4 5 -7 -3 8" fill="#fcf78e" opacity=".8" />
        <circle r="1.3" cx="80" cy="10" fill="#fffacf" />
        <circle cx="31" cy="21" r="1.8" fill="#8c994e" opacity=".6" />
      </pattern>
    </>
  )
}
export function Atmosphere() {
  return (
    <g pointerEvents="none">
      <image y="-35" width="1120" height="711" preserveAspectRatio="none" href={bg} />
    </g>
  )
}
export function Shimmer({ night }) {
  return (
    <g pointerEvents="none">
      {[0, 1, 2].map((n) => (
        <g className="tide-glints" key={n} style={{ animationDelay: -1.4 * n + 's' }}>
          {Array.from({ length: 21 }, (_, i) => {
            const j = n + i * 3,
              x = 830 + Math.sin(j * 63) * (16 + j * 0.5),
              y = 180 + j * 2.35
            return (
              <path
                key={i}
                strokeWidth={1 + (j % 3) * 0.42}
                strokeLinecap="round"
                d={'M' + x + ' ' + y + 'h' + (4 + ((i * 5) % 28))}
                stroke={night ? '#c0ebff' : '#fffbc9'}
                opacity={0.88 - i * 0.018}
              />
            )
          })}
        </g>
      ))}
      {[0, 1, 2].map((n) => (
        <path
          className="tide-drift"
          key={n}
          style={{ animationDelay: -3 * n + 's' }}
          fill="none"
          stroke={night ? '#89c7ff' : '#ffd7ce'}
          strokeLinecap="round"
          strokeWidth="2"
          d={Array.from({ length: 40 }, (_, k) => {
            const x = ((k * 241 + 133 * n) % 1200) - 31,
              y = 195 + ((k * 53 + 17 * n) % 426)
            return 'M' + x + ' ' + y + 'q' + (8 + (k % 12)) + ' -2 ' + (12 + (k % 28)) + ' 0'
          }).join(' ')}
        />
      ))}
    </g>
  )
}
export function TropicalPalm({ x = 0, y = 0, s = 1, winter = false }) {
  const factor = s * (x === 0 ? 0.98 : 1.04)
  return (
    <g
      transform={`translate(${x} ${y}) scale(${factor})`}
      style={{ '--gust': -((Math.abs(x) + y * 1.45 + s * 5) % 50) * 0.13 + 's' }}
    >
      <ellipse cx="-28" cy="7" rx="51" ry="13" fill="url(#groundShade)" transform="rotate(-9)" />
      <g className="leafy-palm">
        <image href={palm} x="-74" y="-158" width="156" height="159" preserveAspectRatio="none" />
      </g>
      {winter && (
        <path
          d="M-47 -126Q-20 -155 7 -127Q-24 -148 -47 -126M13 -128Q31 -165 59 -141Q35 -154 13 -128"
          fill="#f1fcff"
        />
      )}
    </g>
  )
}
export function Botanical({ x = 0, y = 0, s = 1, t, flowers = false }) {
  const scaled = s * (flowers ? 1.17 : 0.92)
  return (
    <g transform={`translate(${x} ${y}) scale(${scaled})`}>
      <ellipse cx="-8" cy="0" rx="62" ry="14" fill="url(#groundShade)" />
      {flowers ? (
        <image href={flower} x="-42" y="-39" width="88" height="45" preserveAspectRatio="none" />
      ) : (
        <g>
          {[-3, -2, -1, 0, 1, 2, 3].map((a, k) => (
            <g key={k} transform={`rotate(${a * 21}) scale(${0.75 + (k % 3) * 0.12})`}>
              <path d="M0 1Q-22 -17 2 -42Q19 -21 0 1" fill={k % 2 ? t[3] : '#236c45'} />
              <path d="M2 -42Q17 -20 0 1Q-9 -25 2 -42" fill={t[4]} />
              <path d="M3 -39Q14 -20 3 -10Q9 -22 3 -39" fill={t[5]} />
            </g>
          ))}
          <path d="M-38 -2Q-22 -20 -3 -2Q19 -24 44 -7Q19 9 -38 -2" fill="#13543d" />
        </g>
      )}
    </g>
  )
}
export function Surface({ id, season, t, night }) {
  const coast = '#' + id + 'coast'
  return (
    <>
      <g pointerEvents="none">
        <use
          href={coast}
          transform="translate(560 382) scale(1.099 1.081) translate(-560 -355)"
          stroke="#ffdae8"
          strokeWidth="1"
          fill="none"
          opacity=".24"
          strokeDasharray="19 30 32 6 3 6"
        />
        <use
          href={coast}
          transform="translate(556 385) scale(1.056 1.05) translate(-560 -355)"
          fill={'url(#' + id + 'reef)'}
          opacity=".65"
        />
        <use
          href={coast}
          className="coast-ebb"
          y="35"
          stroke="#fffcdf"
          strokeDasharray="37 11 5 12 46 3 6 6 2 14"
          strokeWidth="3.2"
          fill="none"
          strokeLinecap="round"
        />
        <use href={coast} y="27" stroke="#fff3de" strokeWidth="7" fill="#fff4d9" opacity=".8" />
        <use href={coast} y="24" stroke="#fffbe7" strokeWidth="3.5" fill="#d78a68" />
        <use href={coast} y="14" fill={'url(#' + id + 'sandEdge)'} />
        <use
          href={coast}
          y="12"
          stroke="#845250"
          strokeWidth="7"
          strokeDasharray="7 5 17 4 22 12 5 14"
          fill="none"
          opacity=".09"
        />
        <use href={coast} fill={'url(#' + id + 'beach)'} />
        <use href={coast} fill={'url(#' + id + 'dune)'} opacity=".74" />

        <g fill="none" strokeLinecap="round">
          <use
            href={coast}
            y="20"
            stroke="#9b5444"
            strokeWidth="1.8"
            opacity=".35"
            strokeDasharray="18 9 25 2 6 5 19 11"
          />
          <use
            href={coast}
            y="8"
            stroke="#fff4bd"
            strokeWidth="3"
            opacity=".39"
            strokeDasharray="21 6 4 24 18 13 10 9 9 22"
          />
        </g>
        <g transform="translate(560 340) scale(.915 .904) translate(-560 -355)">
          <use href={coast} transform="translate(-5 16)" fill="#3c1b46" opacity=".18" />{' '}
          <use href={coast} y="13" fill={season === 'Winter' ? '#5ab6b7' : '#567331'} />
          <use href={coast} y="5" fill={t[2]} />
          <g clipPath={'url(#' + id + 'mask)'}>
            <use href={coast} fill={t[0]} />
            <image
              x="155"
              y="150"
              width="800"
              height="400"
              preserveAspectRatio="none"
              href={grass}
              opacity={season === 'Winter' ? 0 : season === 'Autumn' ? 0.22 : 0.9}
            />
            <use href={coast} fill={'url(#' + id + 'light)'} />
            <use href={coast} fill={'url(#' + id + 'sprigs)'} opacity=".46" />
            <use
              href={coast}
              stroke="#f7ed89"
              opacity=".47"
              strokeWidth="14"
              strokeDasharray="5 18 7 23 2 13 23 19"
              fill="none"
            />
            <use
              href={coast}
              fill="none"
              stroke={night ? '#9bbced' : '#ffef99'}
              strokeWidth="5"
              opacity=".45"
            />
          </g>
        </g>
      </g>
    </>
  )
}
