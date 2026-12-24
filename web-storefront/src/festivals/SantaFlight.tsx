import './santa.css';

function Present({ colour }: { colour: string }) {
  return (
    <g strokeLinejoin="round">
      <path
        d="M0 1Q-17-13-13-3Q-10 2 0 1Q15-12 13-4Q12 2 0 1"
        fill="none"
        stroke="#ffdc77"
        strokeWidth="3"
      />
      <rect x="-15" y="3" width="30" height="24" rx="3" fill={colour} />
      <rect x="-17" y="0" width="34" height="8" rx="2" fill={colour} />
      <path d="M-15 8H15V11H-15" fill="#42152b" opacity=".3" />
      <path d="M-3 0H3V27H-3" fill="#ffe392" />
      <path d="M-15 2H15" stroke="white" opacity=".5" />
    </g>
  );
}

function Deer({
  x,
  y,
  lead = false,
}: {
  x: number;
  y: number;
  lead?: boolean;
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <g className={lead ? 'santa-deer lead' : 'santa-deer'}>
        <path d="M14 66Q-9 64-6 47Q9 49 14 66" fill="#ffedc9" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={'translate(' + (i < 2 ? 19 : 65) + ' 78)'}>
            <g
              className={
                i === 0 || i === 3 ? 'santa-stride' : 'santa-stride reverse'
              }
            >
              <path
                d="M-7-4Q-10 10 0 21L6 18 8-4"
                fill={i % 2 ? '#cc7741' : '#7c3b2b'}
              />
              <g transform="translate(3 18)">
                <g className="santa-knee">
                  <path
                    d="M-4-2L-3 20H4L4-2"
                    fill={i % 2 ? '#edac64' : '#a05230'}
                  />
                  <path d="M-4 16H4L9 24H-4Z" fill="#3b2531" />
                </g>
              </g>
            </g>
          </g>
        ))}
        <path
          d="M8 77C-4 49 27 48 48 58Q64 65 74 33L91 44Q85 103 30 92Q14 92 8 77"
          fill="url(#px-fur)"
        />
        <path d="M25 85Q68 93 76 48L89 46Q82 104 25 85" fill="#ffdfae" />
        <path
          d="M65 51Q75 60 88 59"
          stroke="#bd1530"
          strokeWidth="8"
          fill="none"
        />
        <circle cx="83" cy="64" r="5" fill="url(#px-gold)" />
        {[19, 28, 36].map((n, i) => (
          <circle key={n} cx={n} cy={62 + 3 * (i % 2)} r="2.3" fill="#ffe4b7" />
        ))}
        <g stroke="#e2a565" strokeLinecap="round" fill="none" strokeWidth="5">
          <path d="M78 30Q58 18 60 0M65 15Q52 14 50 7M73 25Q78 16 74 8M88 29Q83 15 93 2M87 16L82 6M87 19Q101 16 102 8" />
        </g>
        <path d="M76 32Q54 15 49 25Q53 39 75 41" fill="#d38349" />
        <path d="M69 34 55 27Q58 34 69 34" fill="#743325" />
        <path
          d="M69 43C64 18 95 14 101 32L113 35Q124 57 88 57Q71 57 69 43"
          fill="url(#px-fur)"
        />
        <ellipse cx="102" cy="45" rx="16" ry="11" fill="#ffedc5" />
        <path
          d="M96 47Q101 53 108 47"
          stroke="#703132"
          strokeWidth="2"
          fill="none"
        />
        <ellipse cx="86" cy="35" rx="4" ry="6" fill="#2d1d29" />
        <circle cx="87" cy="33" r="1.7" fill="white" />
        <circle
          cx="115"
          cy="36"
          r="7"
          fill={lead ? '#ff3b37' : '#402631'}
          className={lead ? 'santa-nose' : ''}
        />
        <circle cx="117" cy="33" r="2" fill="white" />
      </g>
    </g>
  );
}

function Santa() {
  return (
    <g>
      <path
        d="M24 139Q4 101 38 88L24 69 61 72 53 88Q107 109 78 149"
        fill="#8f1736"
      />
      <path d="M27 88L61 87" stroke="#ffd872" strokeWidth="6" />
      <g transform="translate(40 107) rotate(-20)">
        <Present colour="#15aa8c" />
      </g>
      <g transform="translate(64 115) rotate(10)">
        <Present colour="#e84f43" />
      </g>
      <path d="M70 147Q66 81 114 85Q161 79 164 151" fill="url(#px-red)" />
      <path
        d="M81 110Q60 124 87 139"
        stroke="#c52132"
        strokeWidth="22"
        fill="none"
      />
      <path d="M76 127L90 130" stroke="#fff6df" strokeWidth="10" />
      <ellipse cx="89" cy="138" rx="13" ry="10" fill="#126351" />
      <g transform="translate(147 110)">
        <g className="santa-wave">
          <path
            d="M-4 0Q21 8 28-21"
            stroke="#ed303b"
            strokeWidth="21"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M18-26Q12-45 20-43L24-38Q27-58 39-51Q52-44 36-23"
            fill="#148269"
          />
          <path
            d="M17-29L39-22"
            stroke="#fff6e0"
            strokeWidth="11"
            strokeLinecap="round"
          />
        </g>
      </g>
      <g className="santa-head">
        <path
          d="M73 63C58 97 93 118 121 129Q165 109 152 60"
          fill="url(#px-white)"
        />
        <circle cx="115" cy="67" r="34" fill="#ffb890" />
        <ellipse cx="91" cy="75" rx="8" ry="5" fill="#fa8071" />
        <ellipse cx="140" cy="75" rx="8" ry="5" fill="#fa8071" />
        <path
          d="M94 60Q101 54 107 58M126 58Q132 54 137 60"
          stroke="white"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        {[102, 130].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="68" rx="3.4" ry="4.5" fill="#412132" />
            <circle cx={x + 1} cy="67" r="1.2" fill="white" />
          </g>
        ))}
        <ellipse cx="116" cy="93" rx="13" ry="10" fill="#792038" />
        <path d="M108 99Q116 90 124 99Q116 105 108 99" fill="#ff7674" />
        <path
          d="M116 80Q100 72 85 90Q96 99 116 88Q136 99 148 90Q131 72 116 80"
          fill="white"
        />
        <ellipse cx="116" cy="78" rx="9" ry="7" fill="#f57a60" />
        <path d="M80 50Q58 45 51 62C41-2 128-12 149 51Z" fill="url(#px-red)" />
        <path
          d="M73 54Q113 37 151 52"
          fill="none"
          stroke="url(#px-white)"
          strokeWidth="17"
          strokeLinecap="round"
        />
        <circle cx="51" cy="61" r="13" fill="url(#px-white)" />
      </g>
      <path
        d="M49 163 39 185M149 166 159 185M12 185H187Q215 185 208 168Q202 159 197 170"
        stroke="url(#px-gold)"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M9 108Q40 112 62 131Q110 159 188 128Q194 168 150 172H56Q24 172 9 108"
        fill="url(#px-red)"
        stroke="url(#px-gold)"
        strokeWidth="5"
      />
      <path
        d="M33 141Q63 177 98 155M140 157Q163 162 178 146"
        fill="none"
        stroke="#ffca65"
        strokeWidth="3"
      />
      <path
        d="m119 142 4 10 11 1-9 7 3 10-9-6-10 6 3-10-8-7 11-1z"
        fill="#ffe28a"
      />
    </g>
  );
}

export default function SantaFlight({ done }: { done: () => void }) {
  return (
    <div
      className="santa-flight"
      onAnimationEnd={(event) => {
        if (event.animationName === 'px-flight') done();
      }}
    >
      <div className="santa-bob">
        {Array.from({ length: 18 }, (_, i) => (
          <i
            key={i}
            style={{
              top: 65 + ((i * 11) % 28) + '%',
              animationDelay: -i * 0.13 + 's',
            }}
          />
        ))}
        <svg viewBox="0 0 526 204">
          <defs>
            {[
              ['red', '#ff5a42', '#ae092c'],
              ['fur', '#ffbe71', '#a74e2a'],
              ['white', '#fffefa', '#d1e6f1'],
              ['gold', '#fff6ac', '#ec942b'],
            ].map(([key, light, dark]) => (
              <linearGradient
                key={key}
                id={'px-' + key}
                x1="0"
                y1="0"
                x2=".3"
                y2="1"
              >
                <stop stopColor={light} />
                <stop offset="1" stopColor={dark} />
              </linearGradient>
            ))}
          </defs>
          <path
            d="M183 137Q253 162 308 105Q393 145 475 85"
            stroke="#ffcc64"
            fill="none"
            strokeWidth="3"
          />
          <Deer x={232} y={48} />
          <Deer x={383} y={24} lead />
          <Santa />
        </svg>
      </div>
      {['#18aa96', '#e63848', '#805ced'].map((color, i) => (
        <div
          key={color}
          className="santa-drop"
          style={{
            left: 12 + i * 11 + '%',
            animationDelay: 4 + i * 0.54 + 's',
          }}
        >
          <svg viewBox="-18 -10 36 40">
            <Present colour={color} />
          </svg>
        </div>
      ))}
    </div>
  );
}
