import { useId } from "react";
export function AlgorithmArt({
  kind = "sorting",
  className = "",
}: {
  kind?: "sorting" | "searching" | "path" | "code";
  className?: string;
}) {
  const id = useId().replaceAll(":", "");
  return (
    <svg
      className={`algorithm-art ${className}`}
      viewBox="0 0 360 220"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={id}
          x1="80"
          y1="20"
          x2="280"
          y2="220"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#c4bdff" />
          <stop offset="1" stopColor="#6964c3" />
        </linearGradient>
        <linearGradient id={`${id}mint`} x1="80" y1="20" x2="280" y2="220">
          <stop stopColor="#a8f2dc" />
          <stop offset="1" stopColor="#42a99c" />
        </linearGradient>
      </defs>
      <ellipse
        cx="180"
        cy="189"
        rx="133"
        ry="16"
        fill="currentColor"
        opacity=".035"
      />
      {kind === "sorting" ? (
        <g transform="translate(18 12)">
          {[55, 90, 42, 115, 73, 140].map((h, i) => (
            <g key={i} transform={`translate(${35 + i * 39} ${165 - h})`}>
              <path
                d={`M0 0 L20 -11 L43 0 L23 12Z`}
                fill={i === 3 ? "#b0f2da" : "#d6d0ff"}
              />
              <path
                d={`M0 0 L23 12 L23 ${h + 12} L0 ${h}Z`}
                fill={i === 3 ? "#74d5b9" : `url(#${id})`}
              />
              <path
                d={`M23 12 L43 0 L43 ${h} L23 ${h + 12}Z`}
                fill={i === 3 ? "#41a98d" : "#7066b8"}
              />
            </g>
          ))}
        </g>
      ) : kind === "searching" ? (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(${33 + i * 60} 91)`}>
              <path
                d="M0 0L24 -14L50 0L26 15Z"
                fill={i === 2 ? "#b5f5e1" : "#d8d1fb"}
              />
              <path
                d="M0 0L26 15V61L0 46Z"
                fill={i === 2 ? "#74d5b9" : `url(#${id})`}
              />
              <path
                d="M26 15L50 0V46L26 61Z"
                fill={i === 2 ? "#3ba391" : "#7768b8"}
              />
              <text
                x="24"
                y="40"
                fill={i === 2 ? "#124c40" : "white"}
                textAnchor="middle"
                fontSize="16"
                fontFamily="monospace"
              >
                {[12, 24, 42, 67, 89][i]}
              </text>
            </g>
          ))}
          <circle cx="180" cy="68" r="29" stroke="#86c8ba" strokeWidth="3" />
          <path
            d="M200 89l17 19"
            stroke="#86c8ba"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M180 100v15"
            stroke="#1e8b7b"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
        </g>
      ) : kind === "path" ? (
        <g>
          <path
            d="M180 45L100 112M180 45l80 67M100 112l-40 56M100 112l52 56M260 112l-40 56M260 112l43 56"
            stroke="#a6b5c5"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
          {[
            [180, 45],
            [100, 112],
            [260, 112],
            [60, 168],
            [152, 168],
            [220, 168],
            [303, 168],
          ].map(([x, y], i) => (
            <g key={i}>
              <ellipse
                cx={x}
                cy={y + 7}
                rx={i < 3 ? 19 : 14}
                ry={i < 3 ? 19 : 14}
                fill="#443c78"
                opacity=".14"
              />
              <circle
                cx={x}
                cy={y}
                r={i < 3 ? 19 : 14}
                fill={i < 2 ? `url(#${id}mint)` : `url(#${id})`}
              />
              <circle cx={x - 5} cy={y - 6} r="4" fill="white" opacity=".4" />
            </g>
          ))}
        </g>
      ) : (
        <g transform="translate(58 25)">
          <path d="M0 30L166 0L244 40V156L80 190L0 147Z" fill="#e1e8f1" />
          <path d="M0 30L80 72L244 40V156L80 190L0 147Z" fill="#1c2d45" />
          <path d="M80 72L244 40V156L80 190Z" fill="#233951" />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M${100 + i * 2} ${94 + i * 20}l${[100, 62, 87, 48][i]} -20`}
              stroke={i % 2 ? "#9b96ef" : "#78d8c0"}
              strokeWidth="6"
              strokeLinecap="round"
            />
          ))}
        </g>
      )}
    </svg>
  );
}
