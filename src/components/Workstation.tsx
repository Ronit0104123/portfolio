const bars = [
  4, 7, 12, 6, 18, 32, 14, 26, 48, 82, 54, 24, 38, 16, 9, 19, 36, 62, 42, 22,
  12, 7, 14, 6, 4,
];

export function Workstation() {
  return (
    <svg
      className="desk"
      viewBox="0 0 620 500"
      role="img"
      aria-label="Illustration of a vintage workstation displaying a voice waveform, with a keyboard, coffee and a potted plant"
      fill="#faf6e9"
      stroke="#191916"
      strokeWidth="3.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" stroke="none" fill="#24221d" />
        </pattern>
        <pattern id="shade" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="#c7beab" stroke="none" />
          <circle cx="2" cy="2" r=".8" stroke="none" fill="#24221d" />
        </pattern>
        <path
          id="star"
          d="M0 -18 Q2 -2 14 0 Q2 2 0 18 Q-2 2 -14 0 Q-2 -2 0 -18Z"
        />
      </defs>
      <path
        fill="url(#dots)"
        stroke="none"
        d="M18 339L293 210 606 316 339 480 12 398 104 363Z"
      />
      <path
        fill="none"
        strokeWidth="6"
        d="M148 363 C202 330 16 375 27 310 S112 300 177 277 M483 260 C622 211 630 343 482 367 S507 401 439 423"
      />
      <path fill="#191916" d="M122 324l116 -49 302 50 -144 85 -201 -43Z" />
      <g transform="translate(151 97)">
        <path
          fill="url(#shade)"
          d="M13 221v30q0 8 8 10l199 45q10 2 18 -3l112 -59v-39Z"
        />
        <path fill="#b4ab98" d="M14 232v17q0 8 8 9l205 47v-26Z" />
        <path d="M4 3L129 -61Q137 -66 149 -63L356 -18Q369 -15 369 0V209Q369 220 360 224L238 288Z" />
        <path
          fill="url(#shade)"
          d="M237 48L363 -13Q370 -10 369 4V209Q369 220 360 224L235 289Z"
        />
        <path
          fill="none"
          strokeWidth="2"
          d="M39 -14L270 37V270M55 -22L286 29V261"
        />
        <g transform="translate(301 53) skewY(-27)">
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d={`M0 ${i * 7}h51`} strokeWidth="4" />
          ))}
          <path d="M0 141h50v31H0Z" fill="#aaa18e" />
          <path d="M8 152h19m-19 8h10" strokeWidth="2" />
        </g>
        <g transform="skewY(12.5)">
          <rect width="244" height="239" rx="14" />
          <rect x="15" y="15" width="214" height="159" rx="17" fill="#afa694" />
          <path
            d="M20 169l17 -19h170l17 19q-3 5 -13 5H32q-9 0 -12 -5"
            fill="#e5decb"
            strokeWidth="2"
          />
          <path
            d="M28 49 Q29 32 46 30 Q122 24 198 30 Q215 32 216 49 Q220 97 216 138 Q215 154 198 156 Q122 161 46 156 Q29 154 28 138 Q24 97 28 49Z"
            fill="#20211e"
          />
          <path d="M38 64Q38 41 52 41l36 -2" stroke="#494a44" fill="none" />
          <g stroke="#ff6028" strokeWidth="4.6">
            {bars.map((b, i) => (
              <path
                className="wave"
                key={i}
                style={{ animationDelay: `-${i * 0.37}s` }}
                d={`M${44 + i * 6.5} ${93 - b / 2}v${b}`}
              />
            ))}
          </g>
          <rect x="18" y="193" width="25" height="25" rx="4" fill="#ff6028" />
          <path d="M24 201l5 5 -5 5m7 0h6" strokeWidth="2.5" fill="none" />
          <path d="M132 201h88" strokeWidth="7" />
          <path d="M209 215h10" />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M${64 + i * 6} 199v14`} strokeWidth="2" />
          ))}
        </g>
      </g>
      <g transform="translate(96 280)">
        <path
          fill="#24231e"
          d="M0 0Q-56 -22 -53 -82Q-15 -69 0 0Q-22 -87 12 -125Q34 -80 0 0Q17 -74 53 -80Q54 -31 0 0"
        />
        <path
          fill="none"
          stroke="#faf6e9"
          strokeWidth="2"
          d="M-8 -11l-32 -53M3 -22l8 -79M14 -21l28 -43"
        />
        <path d="M-38 0l9 51q29 14 58 0l9 -51Z" fill="#ff6028" />
        <path d="M-42 -7q42 -14 84 0v16q-42 16 -84 0Z" fill="#ff6028" />
        <path d="M8 17l30 -6 -9 40 -21 6Z" stroke="none" fill="url(#dots)" />
      </g>
      <g transform="translate(532 339)">
        <path d="M34 -46c50 -16 47 45 0 41v-12c31 2 32 -26 0 -17Z" />
        <path d="M-43 -58l6 66c3 23 72 23 74 0l6 -66Z" />
        <path
          d="M9 23l6 -74h28l-6 59q-2 11 -28 15"
          stroke="none"
          fill="url(#dots)"
        />
        <ellipse cy="-58" rx="43" ry="15" />
        <ellipse cy="-55" rx="36" ry="10" fill="#191916" stroke="none" />
        <path
          strokeWidth="4"
          fill="none"
          d="M1 -88c-22 -21 20 -31 0 -54M21 -88c-20 -20 19 -26 4 -44"
        />
      </g>
      <path d="M61 397v14l256 62 95 -61v-15Z" fill="url(#shade)" />
      <g transform="matrix(1 .24 -.9 .56 155 336)">
        <rect width="256" height="105" rx="5" fill="#d6cebb" />
        {Array.from({ length: 5 }, (_, r) =>
          Array.from({ length: 13 }, (_, c) => {
            if (r === 4 && c > 2 && c < 9) return null;
            const w = r === 4 && c === 2 ? 131 : 17;
            return (
              <g
                transform={`translate(${6 + c * 19} ${5 + r * 19})`}
                key={r * 13 + c}
              >
                <rect width={w} height="18" rx="2" fill="#191916" />
                <rect
                  width={w}
                  height="14"
                  rx="2"
                  strokeWidth="2"
                  fill={
                    (!r && !c) || (r === 3 && c === 12) ? "#ff6028" : "#faf6e9"
                  }
                />
              </g>
            );
          }),
        )}
      </g>
      <g transform="translate(426 423) rotate(27)">
        <rect
          x="-24"
          y="-30"
          width="48"
          height="68"
          rx="21"
          fill="url(#shade)"
        />
        <rect x="-24" y="-35" width="45" height="64" rx="20" />
        <path d="M-23 -10h43m-22 0v-24" />
      </g>
      <g fill="#ff6028" stroke="none">
        <use href="#star" transform="translate(91 107) scale(1.5)" />
        <use href="#star" transform="translate(565 118) scale(1.2)" />
        <use href="#star" transform="translate(125 72) scale(.7)" />
      </g>
      <path
        fill="none"
        d="M542 80l14 -16m-24 6l4 -21m16 42l19 -6M110 135h12m-6 -6v12"
      />
    </svg>
  );
}
