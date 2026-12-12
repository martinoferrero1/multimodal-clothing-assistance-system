// Front views adapted from the supplied clothing rail illustrations.
import { useId } from "react";

type Tone = { d: string; t: number };
type Art = {
  body: string;
  sleeves: string[];
  under?: string;
  hood?: string;
  ribs: string[];
  panels: Tone[];
  seams: string[];
  stitches: string[];
  folds: string[];
  cords?: string[];
  buttons?: number[][];
};

const CREW = "M80,34 C88,45 112,45 120,34";

type Kind = "tee" | "shirt" | "jacket" | "hoodie";
const shapes: Record<Kind, Art> = {
  tee: {
    body: `${CREW} C132,36 146,40 156,45 C160,48 163,52 164,57 C158,72 152,88 152,102 L153,236 C128,241 72,241 47,236 L48,102 C48,88 42,72 36,57 C37,52 40,48 44,45 C54,40 68,36 80,34 Z`,
    sleeves: [
      "M44,45 C38,47 33,50 31,55 C24,64 17,76 13,92 C18,100 24,106 30,110 C35,106 42,102 48,102 C47,84 45,62 44,45 Z",
      "M156,45 C162,47 167,50 169,55 C176,64 183,76 187,92 C182,100 176,106 170,110 C165,106 158,102 152,102 C153,84 155,62 156,45 Z",
    ],
    under: "M80,34 C90,30 110,30 120,34 C112,45 88,45 80,34 Z",
    ribs: ["M80,34 C88,45 112,45 120,34 L124,36 C114,50 86,50 76,36 Z"],
    panels: [],
    seams: [
      "M80,34 C68,36 54,40 44,45",
      "M120,34 C132,36 146,40 156,45",
      "M48,102 C47,84 45,62 44,45",
      "M152,102 C153,84 155,62 156,45",
    ],
    stitches: [
      "M14,93 C19,101 25,106 30,109",
      "M186,93 C181,101 175,106 170,109",
      "M50,229 C74,233 126,233 150,229",
    ],
    folds: [
      "M40,56 C58,76 76,94 90,120",
      "M160,56 C142,76 124,94 110,120",
      "M70,126 C66,164 72,204 66,234",
      "M131,128 C135,164 129,204 134,234",
      "M100,112 C98,160 103,204 100,236",
      "M31,62 C27,74 23,84 21,96",
      "M169,62 C173,74 177,84 179,96",
      "M78,50 C88,58 112,58 122,50",
    ],
  },
  shirt: {
    body: "M80,34 C88,40 112,40 120,34 L160,47 C164,53 165,60 165,70 L163,232 C150,244 124,242 100,238 C76,242 50,244 37,232 L35,70 C35,60 36,53 40,47 Z",
    sleeves: [
      "M40,47 C30,53 26,63 25,78 L21,204 L45,206 L47,98 C46,80 44,63 40,47 Z",
      "M160,47 C170,53 174,63 175,78 L179,204 L155,206 L153,98 C154,80 156,63 160,47 Z",
    ],
    under: "M80,34 C90,29 110,29 120,34 L120,39 C110,34 90,34 80,39 Z",
    ribs: [],
    panels: [
      { d: "M21,204 L45,206 L45,218 C37,220 28,220 21,217 Z", t: -0.05 },
      { d: "M179,204 L155,206 L155,218 C163,220 172,220 179,217 Z", t: -0.05 },
      { d: "M96,46 L104,46 L104,238 L96,238 Z", t: -0.03 },
      { d: "M55,84 L87,84 L87,118 L71,124 L55,118 Z", t: 0.02 },
      { d: "M113,84 L145,84 L145,118 L129,124 L113,118 Z", t: 0.02 },
      { d: "M54,81 L88,81 L88,92 L71,96 L54,92 Z", t: -0.06 },
      { d: "M112,81 L146,81 L146,92 L129,96 L112,92 Z", t: -0.06 },
      { d: "M100,48 L80,34 C78,42 74,52 69,62 L90,64 Z", t: 0.04 },
      { d: "M100,48 L120,34 C122,42 126,52 131,62 L110,64 Z", t: 0.04 },
    ],
    seams: ["M96,64 L96,238", "M104,64 L104,238", "M47,98 C46,80 44,63 40,47", "M153,98 C154,80 156,63 160,47"],
    stitches: [
      "M57,116 L71,121 L85,116",
      "M115,116 L129,121 L143,116",
      "M39,230 C54,239 76,238 100,234 C124,238 146,239 161,230",
    ],
    folds: [
      "M66,128 C62,170 68,200 62,234",
      "M134,128 C138,170 132,200 138,234",
      "M31,90 C29,130 31,170 28,200",
      "M169,90 C171,130 169,170 172,200",
    ],
    buttons: [
      [100, 72],
      [100, 102],
      [100, 132],
      [100, 162],
      [100, 192],
      [100, 222],
      [71, 92],
      [129, 92],
    ],
  },
  hoodie: {
    body: "M80,36 C88,47 112,47 120,36 L160,48 C164,54 165,62 165,72 L165,228 C141,233 59,233 35,228 L35,72 C35,62 36,54 40,48 Z",
    sleeves: [
      "M40,48 C30,54 25,64 24,80 L18,218 C24,223 35,224 43,221 L46,100 C45,82 43,64 40,48 Z",
      "M160,48 C170,54 175,64 176,80 L182,218 C176,223 165,224 157,221 L154,100 C155,82 157,64 160,48 Z",
    ],
    hood: "M72,42 C64,28 68,12 86,8 L114,8 C132,12 136,28 128,42 C116,30 84,30 72,42 Z",
    under: "M78,38 C88,31 112,31 122,38 C112,48 88,48 78,38 Z",
    ribs: [
      "M35,213 L165,213 L165,228 C141,233 59,233 35,228 Z",
      "M19,205 L45,208 L43,221 C35,224 24,223 18,218 Z",
      "M181,205 L155,208 L157,221 C165,224 176,223 182,218 Z",
    ],
    panels: [
      { d: "M62,148 L138,148 L150,196 L50,196 Z", t: 0.035 },
      { d: "M80,36 C76,46 80,56 92,60 L96,55 C88,52 84,45 85,38 Z", t: -0.12 },
      { d: "M120,36 C124,46 120,56 108,60 L104,55 C112,52 116,45 115,38 Z", t: -0.12 },
    ],
    seams: [
      "M62,148 L52,186",
      "M138,148 L148,186",
      "M46,100 C45,82 43,64 40,48",
      "M154,100 C155,82 157,64 160,48",
    ],
    stitches: ["M64,151 L136,151", "M51,193 L149,193"],
    folds: [
      "M68,64 C64,110 70,140 66,148",
      "M132,66 C136,110 130,140 134,148",
      "M100,62 C98,100 102,130 100,148",
      "M31,84 C29,130 31,170 28,206",
      "M169,84 C171,130 169,170 172,206",
      "M76,198 C74,204 76,208 74,212",
      "M124,198 C126,204 124,208 126,212",
    ],
    cords: ["M92,50 C91,72 89,88 90,104", "M108,50 C109,72 111,88 110,104"],
  },
  jacket: {
    body: "M80,34 C88,40 112,40 120,34 L162,48 C166,54 167,61 167,72 L166,230 L34,230 L33,72 C33,61 34,54 38,48 Z",
    sleeves: [
      "M38,48 C28,54 24,64 23,80 L19,218 C26,222 37,222 44,219 L46,100 C45,82 42,64 38,48 Z",
      "M162,48 C172,54 176,64 177,80 L181,218 C174,222 163,222 156,219 L154,100 C155,82 158,64 162,48 Z",
    ],
    under: "M80,34 C90,30 110,30 120,34 L122,40 C110,35 90,35 78,40 Z",
    ribs: [],
    panels: [
      { d: "M100,58 L106,58 L106,230 L100,230 Z", t: -0.07 },
      { d: "M112,86 L142,86 L142,118 L112,118 Z", t: 0.025 },
      { d: "M46,152 L88,152 L88,198 L46,198 Z", t: 0.025 },
      { d: "M112,152 L154,152 L154,198 L112,198 Z", t: 0.025 },
      { d: "M100,58 L80,34 C72,40 64,50 58,64 L90,72 Z", t: -0.04 },
      { d: "M100,58 L120,34 C128,40 136,50 142,64 L110,72 Z", t: -0.04 },
    ],
    seams: ["M100,58 L100,230", "M46,100 C45,82 42,64 38,48", "M154,100 C155,82 158,64 162,48"],
    stitches: [
      "M114,88 L140,88 L140,116 L114,116 Z",
      "M48,154 L86,154 L86,196 L48,196 Z",
      "M114,154 L152,154 L152,196 L114,196 Z",
      "M35,224 L165,224",
      "M22,208 L44,210",
      "M178,208 L156,210",
    ],
    folds: [
      "M70,74 C66,110 72,130 68,150",
      "M130,122 C134,136 130,146 132,150",
      "M68,200 C66,212 70,220 66,228",
      "M30,92 C28,140 30,180 27,214",
      "M170,92 C172,140 170,180 173,214",
    ],
    buttons: [
      [106, 84],
      [106, 118],
      [106, 152],
      [106, 186],
      [106, 218],
    ],
  },
};

function mix(color: string, amount: number) {
  if (amount === 0) return color;
  const keep = Math.round((1 - Math.min(1, Math.abs(amount))) * 1000) / 10;
  return `color-mix(in oklab, ${color} ${keep}%, ${amount > 0 ? "white" : "black"})`;
}

export function RailArt({ kind, color }: { kind: Kind; color: string }) {
  const uid = useId();
  const art = shapes[kind];
  const clip = "url(#" + uid + "-clip)";
  const trim = mix(color, -0.16);
  return (
    <svg aria-hidden="true" viewBox="0 -6 200 286" className="h-full w-full overflow-visible">
      <defs>
        <clipPath id={uid + "-clip"}>
          {[art.body, ...art.sleeves].map((d) => (
            <path key={d} d={d} />
          ))}
        </clipPath>
        <linearGradient id={`${uid}-volume`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="black" stopOpacity="0.34" />
          <stop offset="0.16" stopColor="black" stopOpacity="0.1" />
          <stop offset="0.42" stopColor="white" stopOpacity="0.07" />
          <stop offset="0.58" stopColor="white" stopOpacity="0.04" />
          <stop offset="0.84" stopColor="black" stopOpacity="0.12" />
          <stop offset="1" stopColor="black" stopOpacity="0.38" />
        </linearGradient>
        <linearGradient id={`${uid}-drape`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.16" />
          <stop offset="0.22" stopColor="white" stopOpacity="0" />
          <stop offset="0.75" stopColor="black" stopOpacity="0.04" />
          <stop offset="1" stopColor="black" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={`${uid}-wood`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="color-mix(in oklab, sienna 55%, white)" />
          <stop offset="0.45" stopColor="color-mix(in oklab, sienna 80%, black)" />
          <stop offset="1" stopColor="color-mix(in oklab, sienna 45%, black)" />
        </linearGradient>
        <pattern id={`${uid}-rib`} width="2.6" height="8" patternUnits="userSpaceOnUse">
          <rect width="1.1" height="8" fill="black" fillOpacity="0.2" />
          <rect x="1.3" width="0.7" height="8" fill="white" fillOpacity="0.08" />
        </pattern>
        <filter id={`${uid}-soft`} x="-20%" y="-5%" width="140%" height="110%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>
      {art.hood && <path d={art.hood} fill={trim} />}
      {art.under && <path d={art.under} fill={trim} />}
      <path d="M100,36 L100,1 C100,-6 110,-5 106,1" fill="none" stroke="#ccc" strokeWidth="3" />
      <path
        d="M38,57 Q70,38 100,36 Q130,38 162,57"
        fill="none"
        stroke={"url(#" + uid + "-wood)"}
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path d={art.body} fill={color} />
      {art.sleeves.map((d) => (
        <path key={d} d={d} fill={color} />
      ))}
      <g clipPath={clip}>
        {art.panels.map((panel) => (
          <path key={panel.d} d={panel.d} fill={mix(color, panel.t)} />
        ))}
        {art.ribs.map((d) => (
          <path key={d} d={d} fill={mix(trim, 0)} />
        ))}
        {art.ribs.map((d) => (
          <path key={`${d}-rib`} d={d} fill={`url(#${uid}-rib)`} />
        ))}
        <g filter={`url(#${uid}-soft)`} fill="none" strokeLinecap="round">
          {art.folds.map((d) => (
            <path key={d} d={d} stroke="black" strokeOpacity="0.22" strokeWidth="4" />
          ))}
          {art.folds.map((d) => (
            <path
              key={`${d}-hi`}
              d={d}
              stroke="white"
              strokeOpacity="0.1"
              strokeWidth="2"
              transform="translate(2.2 0)"
            />
          ))}
          {art.sleeves.map((d) => (
            <path key={`${d}-edge`} d={d} stroke="black" strokeOpacity="0.2" strokeWidth="3" />
          ))}
        </g>
        <rect width="200" height="310" fill={`url(#${uid}-volume)`} />
        <rect width="200" height="310" fill={`url(#${uid}-drape)`} />
      </g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {art.seams.map((d) => (
          <path key={d} d={d} stroke="black" strokeOpacity="0.22" strokeWidth="0.8" />
        ))}
        {art.stitches.map((d) => (
          <path
            key={d}
            d={d}
            stroke={mix(color, 0.35)}
            strokeOpacity="0.5"
            strokeWidth="0.6"
            strokeDasharray="1.6 1.4"
          />
        ))}
        {art.cords?.map((d) => (
          <path key={d} d={d} stroke={trim} strokeWidth="1.8" />
        ))}
      </g>
      {art.cords?.map((d) => {
        const end = d.trim().split(" ").at(-1)?.split(",").map(Number) ?? [0, 0];
        return (
          <rect
            key={`${d}-tip`}
            x={(end[0] ?? 0) - 1.4}
            y={(end[1] ?? 0) - 1}
            width="2.8"
            height="6"
            rx="1"
            fill={mix(trim, -0.3)}
          />
        );
      })}
      {art.buttons?.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="2.6" fill={mix(trim, -0.15)} />
          <circle cx={(x ?? 0) - 0.6} cy={(y ?? 0) - 0.7} r="0.9" fill="white" fillOpacity="0.45" />
        </g>
      ))}
    </svg>
  );
}
