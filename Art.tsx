import { memo } from "react";
import { Star, Zap } from "lucide-react";
export const Sky = memo(function Sky() {
  let seed = 34;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function hills(side: number) {
    const tops = [
      0.49, 0.51, 0.56, 0.53, 0.51, 0.46, 0.52, 0.55, 0.59, 0.58, 0.64, 0.62,
      0.58, 0.63, 0.65, 0.63, 0.68, 0.69, 0.66, 0.7, 0.72, 0.73, 0.71, 0.73,
      0.75, 0.76,
    ];
    const points = tops.map((v, i) => [i * 30, 1000 * v + random() * 38]);
    return (
      <g transform={side ? "translate(1440 0) scale(-1 1)" : ""}>
        {[0, 1, 2, 3].map((j) => {
          const lower = points.map(([x, y], i) => [
            x + (random() - 0.5) * 60,
            Math.min(760, y + 45 + random() * 75),
          ]);
          lower[0][0] = 0;
          const layer = points.slice(1).map(([x, y], i) => (
            <g key={i}>
              <path
                d={`M${points[i]} L${x},${y} ${lower[i]} Z`}
                fill={random() > 0.45 ? "#291163" : "#130b42"}
              />
              <path
                d={`M${lower[i]} L${x},${y} ${lower[i + 1]} Z`}
                fill="#100936"
              />
            </g>
          ));
          points.splice(0, points.length, ...lower);
          return (
            <g
              key={j}
              stroke="#9b41fc"
              strokeWidth="1.15"
              strokeOpacity={0.52 - j * 0.09}
            >
              {layer}
            </g>
          );
        })}
      </g>
    );
  }
  return (
    <div className="sky">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1440 1000"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="shoot">
            <stop stopColor="#b898ff" stopOpacity="0" />
            <stop offset="1" stopColor="white" />
          </linearGradient>
          <linearGradient id="floor" x2="0" y2="1">
            <stop stopColor="#bb28fc" />
            <stop offset=".13" stopColor="#481076" />
            <stop offset=".56" stopColor="#140735" />
            <stop offset="1" stopColor="#090525" />
          </linearGradient>
        </defs>
        {Array.from({ length: 240 }, (_, i) => (
          <circle
            key={i}
            cx={random() * 1440}
            cy={random() * 740}
            r={random() * 1.85 + 0.35}
            fill="white"
            opacity={random() * 0.8 + 0.1}
          />
        ))}
        {[
          [140, 330],
          [380, 165],
          [1100, 220],
          [1295, 380],
          [265, 458],
          [1020, 490],
          [495, 566],
          [885, 91],
          [833, 633],
          [94, 90],
          [1230, 130],
          [550, 70],
        ].map(([x, y], i) => (
          <path
            key={i}
            transform={`translate(${x},${y}) scale(${random() + 0.45})`}
            fill={i % 2 ? "#ff89ff" : "#a7eeff"}
            d="M0 -11Q1 -1 9 0Q1 1 0 11Q-1 1 -9 0Q-1 -1 0 -11"
          />
        ))}
        {[
          [330, 220, 1],
          [1190, 300, 0.8],
          [1000, 150, 0.48],
          [203, 390, 0.52],
        ].map(([x, y, s], i) => (
          <path
            key={i}
            transform={`translate(${x},${y}) rotate(148) scale(${s})`}
            fill="url(#shoot)"
            d="M-155 0L0 -1.6L0 1.6Z"
          />
        ))}
        {hills(0)}
        {hills(1)}
        <rect y="755" width="1440" height="245" fill="url(#floor)" />
        <g stroke="#be42ff" strokeWidth="1.5" opacity=".54">
          {Array.from({ length: 45 }, (_, i) => (
            <line
              key={i}
              x1={720 + (i - 22) * 34}
              y1="755"
              x2={720 + (i - 22) * 195}
              y2="1000"
            />
          ))}
          {[0, 4, 10, 19, 32, 51, 79, 120, 179, 256].map((y) => (
            <line key={y} x1="0" x2="1440" y1={755 + y} y2={755 + y} />
          ))}
        </g>
      </svg>
    </div>
  );
});
export function Logo() {
  return (
    <div className="logo" aria-label="Family Game Night">
      <div className="stars">
        {[0, 1, 2].map((i) =>
          i === 1 ? (
            <span key={i}>FAMILY</span>
          ) : (
            <Star key={i} fill="currentColor" />
          ),
        )}
      </div>
      <div className="letters">
        <div data-text="GAME">GAME</div>
        <div data-text="NIGHT">NIGHT</div>
      </div>
      {[0, 1].map((i) => (
        <Zap
          className={"bolt b" + i}
          key={i}
          fill="currentColor"
          strokeWidth={1}
        />
      ))}
    </div>
  );
}
