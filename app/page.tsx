"use client";

import { Fragment } from "react";

const numbers = [
  20, 1, 18, 4, 13, 6, 10, 15, 2, 17,
  3, 19, 7, 16, 8, 11, 14, 9, 12, 5
];

const degPerSegment = 360 / numbers.length;
const center = 250;

const radii = {
  board: 240,
  doubleInner: 210,
  tripleOuter: 160,
  tripleInner: 130,
  innerSingle: 80,
  outerBull: 32,
  bull: 16,
  numberRing: 260
} as const;

type WedgeConfig = {
  inner: number;
  outer: number;
  fill: string;
  stroke?: string;
};

function polarToCartesian(radius: number, angle: number) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return {
    x: center + radius * Math.cos(rad),
    y: center + radius * Math.sin(rad)
  };
}

function createWedgePath({
  inner,
  outer,
  startAngle,
  endAngle
}: {
  inner: number;
  outer: number;
  startAngle: number;
  endAngle: number;
}) {
  const startOuter = polarToCartesian(outer, startAngle);
  const endOuter = polarToCartesian(outer, endAngle);
  const startInner = polarToCartesian(inner, endAngle);
  const endInner = polarToCartesian(inner, startAngle);

  return [
    `M ${startOuter.x.toFixed(3)} ${startOuter.y.toFixed(3)}`,
    `A ${outer} ${outer} 0 0 1 ${endOuter.x.toFixed(3)} ${endOuter.y.toFixed(3)}`,
    `L ${startInner.x.toFixed(3)} ${startInner.y.toFixed(3)}`,
    `A ${inner} ${inner} 0 0 0 ${endInner.x.toFixed(3)} ${endInner.y.toFixed(3)}`,
    "Z"
  ].join(" ");
}

const singlePalette = ["#0e1116", "#f2efe2"] as const;
const ringPalette = ["#2a874d", "#c62f2f"] as const;

function DartboardSegment({
  index,
  config
}: {
  index: number;
  config: WedgeConfig;
}) {
  const startAngle = index * degPerSegment - degPerSegment / 2;
  const endAngle = startAngle + degPerSegment;
  const d = createWedgePath({
    inner: config.inner,
    outer: config.outer,
    startAngle,
    endAngle
  });

  return (
    <path
      d={d}
      fill={config.fill}
      stroke={config.stroke ?? "#111"}
      strokeWidth={config.stroke ? 1.4 : 0.6}
    />
  );
}

export default function Page() {
  return (
    <main className="card">
      <div className="dartboard-wrapper">
        <header>
          <h1>Classic Steel-Tip Dartboard</h1>
          <p>
            Accurate SVG recreation featuring alternating single beds, razor-thin
            treble and double rings, and the numbered wire around the outside.
          </p>
        </header>

        <div className="dartboard-container">
          <svg
            className="dartboard-svg"
            viewBox="0 0 500 500"
            role="img"
            aria-labelledby="dartboard-title dartboard-desc"
          >
            <title id="dartboard-title">Standard tournament dartboard</title>
            <desc id="dartboard-desc">
              Includes alternating black and cream single sections, red and green
              double and triple rings, an outer bull, inner bull, and number ring.
            </desc>

            <defs>
              <radialGradient id="boardDepth" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1d252f" />
                <stop offset="55%" stopColor="#090d12" />
                <stop offset="100%" stopColor="#03070c" />
              </radialGradient>
              <radialGradient id="bullseyeCore" cx="50%" cy="50%" r="50%">
                <stop offset="18%" stopColor="#fa5959" />
                <stop offset="55%" stopColor="#b71919" />
                <stop offset="100%" stopColor="#5f1111" />
              </radialGradient>
              <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow
                  dx="0"
                  dy="22"
                  stdDeviation="18"
                  floodColor="#000"
                  floodOpacity="0.45"
                />
              </filter>
            </defs>

            <g filter="url(#shadow)">
              <circle
                cx={center}
                cy={center}
                r={radii.board + 8}
                fill="#0d1119"
                stroke="#3f4a5b"
                strokeWidth="6"
              />
              <circle
                cx={center}
                cy={center}
                r={radii.board}
                fill="url(#boardDepth)"
                stroke="#1f2630"
                strokeWidth="4"
              />

              {numbers.map((value, idx) => {
                const paletteIndex = idx % 2;
                const baseAngle = idx * degPerSegment;

                const rings: WedgeConfig[] = [
                  {
                    inner: radii.doubleInner,
                    outer: radii.board,
                    fill: ringPalette[(idx + 1) % 2],
                    stroke: "#06090c"
                  },
                  {
                    inner: radii.tripleOuter,
                    outer: radii.doubleInner,
                    fill: singlePalette[paletteIndex]
                  },
                  {
                    inner: radii.tripleInner,
                    outer: radii.tripleOuter,
                    fill: ringPalette[(idx + 1) % 2],
                    stroke: "#06090c"
                  },
                  {
                    inner: radii.innerSingle,
                    outer: radii.tripleInner,
                    fill: singlePalette[paletteIndex]
                  }
                ];

                const labelPos = polarToCartesian(radii.numberRing, baseAngle);
                const lineOuter = polarToCartesian(radii.board + 2, baseAngle);
                const lineInner = polarToCartesian(radii.board + 18, baseAngle);

                return (
                  <Fragment key={value}>
                    {rings.map((ring, ringIndex) => (
                      <DartboardSegment
                        key={`${value}-ring-${ringIndex}`}
                        index={idx}
                        config={ring}
                      />
                    ))}
                    <line
                      x1={lineOuter.x}
                      y1={lineOuter.y}
                      x2={lineInner.x}
                      y2={lineInner.y}
                      stroke="#d4d7de"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      fill="#f4f7fc"
                      fontSize="28"
                      fontWeight="600"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${baseAngle}, ${labelPos.x}, ${labelPos.y})`}
                    >
                      {value}
                    </text>
                  </Fragment>
                );
              })}

              <circle
                cx={center}
                cy={center}
                r={radii.innerSingle}
                fill="#0c1218"
                stroke="#090d12"
                strokeWidth="2"
              />

              <circle
                cx={center}
                cy={center}
                r={radii.outerBull}
                fill="#2c8e4d"
                stroke="#071408"
                strokeWidth="2"
              />

              <circle
                cx={center}
                cy={center}
                r={radii.bull}
                fill="url(#bullseyeCore)"
                stroke="#320505"
                strokeWidth="2"
              />

              <circle
                cx={center}
                cy={center}
                r={radii.board}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="6"
              />
            </g>
          </svg>
        </div>

        <div className="legend" aria-hidden="true">
          <span className="black">Single: dark</span>
          <span className="white">Single: light</span>
          <span className="green">Double/Treble: green</span>
          <span className="red">Double/Treble: red</span>
          <span className="bull">Bullseye</span>
        </div>
      </div>
    </main>
  );
}
