import type { CSSProperties, ReactNode } from "react";

const labels = {
  wave: "Archie the white schnauzer puppy waving hello",
  sniff: "Archie the white schnauzer puppy sniffing around",
  wiggle: "Archie the white schnauzer puppy doing a happy wiggle",
  lead: "Archie the white schnauzer puppy leading the way",
  scared: "Archie the white schnauzer puppy looking scared",
};

export type ArchieMood = keyof typeof labels;

// Colors are in theme/theme.css, the loops in theme/archie.css.
const WHITE = "#fff";
const SHADE = "var(--archie-shade)";
const RED = "var(--archie-red)";
const INK = "var(--color-ink)";
const round = { stroke: INK, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const thick = { ...round, strokeWidth: 5 };
const thin = { ...round, strokeWidth: 3.5 };
const pivot = (x: number, y: number): CSSProperties => ({ transformOrigin: `${x}px ${y}px` });

export function Archie({ mood, className }: { mood: ArchieMood; className?: string }) {
  return (
    <svg
      viewBox="0 10 204 204"
      role="img"
      aria-label={labels[mood]}
      className={`archie ${className ?? ""}`}
    >
      {{ wave: <Wave />, sniff: <Sniff />, wiggle: <Wiggle />, lead: <Lead />, scared: <Scared /> }[mood]}
    </svg>
  );
}

/** Archie's face for headers, matching app/icon.svg. Decorative: it always sits next to a name. */
export function ArchieIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="24 6 152 152" aria-hidden className={className}>
      <rect x="24" y="6" width="152" height="152" rx="40" fill="var(--color-sunshine)" />
      <FrontHead />
    </svg>
  );
}

function Wave() {
  return (
    <>
      <g className="archie-wag" style={pivot(66, 178)}>
        <path d="M66 186 C46 188 32 174 36 158 C44 154 50 166 62 170 Z" fill={WHITE} {...thick} />
      </g>
      <FrontBody />
      <path d="M68 146 C58 152 56 168 62 176 C70 178 76 170 78 160 Z" fill={WHITE} {...thick} />
      <g className="archie-paw" style={pivot(132, 158)}>
        <path
          d="M128 150 C140 146 152 132 158 118 C164 108 180 112 178 124 C174 142 158 162 138 166 Z"
          fill={WHITE}
          {...thick}
        />
        <path d="M164 118 q3 -2 5 1 M170 122 q3 -1 4 2" fill="none" {...thin} />
      </g>
      <path className="archie-lines" d="M184 100 q8 4 10 12 M176 92 q4 -6 12 -4" fill="none" {...thin} />
      <FrontHead />
    </>
  );
}

function Wiggle() {
  return (
    <>
      <ellipse cx="100" cy="200" rx="46" ry="5" fill={INK} opacity=".12" />
      <g className="archie-wiggle" style={pivot(100, 200)}>
        <g className="archie-wag" style={pivot(132, 172)}>
          <path d="M132 176 C152 178 168 166 166 148 C156 146 152 158 136 162 Z" fill={WHITE} {...thick} />
        </g>
        <FrontBody />
        <path
          d="M74 152 C58 150 46 140 42 126 C34 120 24 128 28 138 C34 154 52 168 70 170 Z"
          fill={WHITE}
          {...thick}
        />
        <path
          d="M126 152 C142 150 154 140 158 126 C166 120 176 128 172 138 C166 154 148 168 130 170 Z"
          fill={WHITE}
          {...thick}
        />
        <g className="archie-bob" style={pivot(100, 130)}>
          <FrontHead laughing />
        </g>
      </g>
      <g className="archie-lines">
        <path d="M22 92 l-10 -6 M18 108 l-12 2 M178 92 l10 -6 M182 108 l12 2" fill="none" {...thin} />
        <path
          d="M30 60 l4 8 l8 4 l-8 4 l-4 8 l-4 -8 l-8 -4 l8 -4 Z M172 50 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 Z"
          fill="var(--color-sunshine)"
          {...thin}
        />
      </g>
    </>
  );
}

function Scared() {
  return (
    <>
      <ellipse cx="100" cy="200" rx="46" ry="5" fill={INK} opacity=".12" />
      <g className="archie-tremble">
        <FrontBody />
        {/* paws up by the chin */}
        <path d="M74 156 C60 152 50 140 48 126 C44 116 56 110 62 118 C66 128 72 140 80 146 Z" fill={WHITE} {...thick} />
        <path
          d="M126 156 C140 152 150 140 152 126 C156 116 144 110 138 118 C134 128 128 140 120 146 Z"
          fill={WHITE}
          {...thick}
        />
        <FrontHead scared />
      </g>
      <path
        d="M162 48 C156 58 154 64 158 68 C162 71 168 68 168 62 C168 58 165 53 162 48 Z"
        fill="var(--archie-sweat)"
        {...thin}
      />
      <path className="archie-lines" d="M28 92 q-6 6 0 12 q6 6 0 12 M178 98 q6 6 0 12 q-6 6 0 12" fill="none" {...thin} />
    </>
  );
}

function Sniff() {
  return (
    <g transform="translate(-14 0)">
      <ellipse cx="104" cy="196" rx="76" ry="5" fill={INK} opacity=".12" />
      <Leg x={68} y={150} height={40} far />
      <Leg x={108} y={150} height={40} far />
      <Leg x={50} y={152} height={40} />
      <Leg x={94} y={152} height={40} />
      <g transform="translate(-4 6)">
        <SideBody />
      </g>
      <g transform="translate(-12 6)">
        <SidePack />
      </g>
      <g className="archie-sniff">
        <g transform="translate(-22 34) rotate(18 130 90) scale(1.18)">
          <SideHead />
        </g>
      </g>
      <path className="archie-lines" d="M196 190 q4 -5 8 -2 M192 150 q7 -3 10 3" fill="none" {...thin} />
    </g>
  );
}

function Lead() {
  return (
    <g transform="translate(-16 0)">
      <ellipse cx="96" cy="196" rx="60" ry="5" fill={INK} opacity=".12" />
      <g className="archie-walk">
        <Leg x={72} y={152} height={38} far step="b" />
        <Leg x={112} y={152} height={38} far step="a" />
        <Leg x={56} y={152} height={40} step="a" />
        <Leg x={100} y={152} height={40} step="b" />
        <g transform="translate(0 8)">
          <SideBody>
            <g className="archie-flag" style={pivot(78, 76)}>
              <path d="M78 76 L72 26" fill="none" {...thick} />
              <path
                d="M72 26 C58 20 48 32 34 26 L38 50 C52 56 62 44 75 50 Z"
                fill="var(--color-sunshine)"
                {...thick}
              />
            </g>
          </SideBody>
        </g>
        <g transform="translate(-6 8)">
          <SidePack />
        </g>
        <g transform="translate(-30 -4) scale(1.2)">
          <SideHead tongue />
        </g>
      </g>
    </g>
  );
}

function FrontBody() {
  const straps = "M76 138 C74 152 74 162 78 174 M124 138 C126 152 126 162 122 174";
  return (
    <>
      <rect x="52" y="122" width="96" height="58" rx="24" fill={RED} {...thick} />
      <path
        d="M66 190 C58 160 64 130 100 130 C136 130 142 160 134 190 C126 200 74 200 66 190 Z"
        fill={WHITE}
        {...thick}
      />
      <path d={straps} fill="none" {...round} strokeWidth="13" />
      <path d={straps} fill="none" stroke={RED} strokeWidth="7" strokeLinecap="round" />
      <path
        d="M64 196 C60 184 72 178 82 182 C92 186 92 198 84 200 L70 200 C67 200 65 199 64 196 Z"
        fill={WHITE}
        {...thick}
      />
      <path
        d="M136 196 C140 184 128 178 118 182 C108 186 108 198 116 200 L130 200 C133 200 135 199 136 196 Z"
        fill={WHITE}
        {...thick}
      />
    </>
  );
}

function FrontHead({ laughing = false, scared = false }: { laughing?: boolean; scared?: boolean }) {
  return (
    <>
      {/* ears */}
      <path d="M62 56 C54 40 56 26 66 24 C76 26 84 38 86 48 Z" fill={WHITE} {...thick} />
      <path d="M138 56 C146 40 144 26 134 24 C124 26 116 38 114 48 Z" fill={WHITE} {...thick} />
      <path
        d="M66 24 C50 26 40 44 46 66 C56 64 66 52 70 38 C71 31 70 27 66 24 Z"
        fill={SHADE}
        {...thick}
      />
      <path
        d="M134 24 C150 26 160 44 154 66 C144 64 134 52 130 38 C129 31 130 27 134 24 Z"
        fill={SHADE}
        {...thick}
      />
      {/* head, then beard */}
      <path
        d="M56 84 C54 52 74 38 100 38 C126 38 146 52 144 84 C144 104 130 118 100 118 C70 118 56 104 56 84 Z"
        fill={WHITE}
        {...thick}
      />
      <path
        d="M72 92 C60 88 46 96 44 110 C44 116 50 119 55 117 C54 127 64 132 71 128 C74 139 84 142 91 137 C94 143 106 143 109 137 C116 142 126 139 129 128 C136 132 146 127 145 117 C150 119 156 116 156 110 C154 96 140 88 128 92 C120 86 110 86 100 90 C90 86 80 86 72 92 Z"
        fill={WHITE}
        {...thick}
      />
      <path
        d="M60 108 q3 6 0 10 M72 118 q2 5 0 9 M140 108 q-3 6 0 10 M128 118 q-2 5 0 9"
        fill="none"
        stroke={SHADE}
        strokeWidth="4"
        strokeLinecap="round"
      />
      {laughing ? (
        <>
          <path d="M86 107 q14 8 28 0 q-1 20 -14 20 q-13 0 -14 -20 Z" fill="var(--archie-mouth)" {...thin} />
          <path d="M92 119 q8 -6 16 0 q-2 8 -8 8 q-6 0 -8 -8 Z" fill="var(--archie-tongue)" />
          <path d="M100 102 v7" fill="none" {...thin} />
        </>
      ) : scared ? (
        <path d="M100 103 v5 M86 114 q3.5 -4 7 0 q3.5 4 7 0 q3.5 -4 7 0 q3.5 4 7 0" fill="none" {...thin} />
      ) : (
        <path d="M100 103 v5 M100 108 q-7 7 -14 2 M100 108 q7 7 14 2" fill="none" {...thin} />
      )}
      {[79, 121].map((x) =>
        scared ? (
          <g key={x}>
            <circle cx={x} cy="80" r="11" fill={WHITE} {...thin} />
            <circle cx={x} cy="81" r="4" fill="#000" />
          </g>
        ) : laughing ? (
          <path
            key={x}
            d={`M${x - 8} 83 q8 -11 16 0`}
            fill="none"
            stroke="#000"
            strokeWidth="5"
            strokeLinecap="round"
          />
        ) : (
          <g key={x}>
            <circle cx={x} cy="80" r="7.5" fill="#000" />
            <circle cx={x + 2.5} cy="77" r="2.6" fill={WHITE} />
          </g>
        ),
      )}
      {/* eyebrows, raised in the middle when scared */}
      <path
        transform={scared ? "translate(0 -8) rotate(-14 78 66)" : undefined}
        d="M64 72 C62 60 74 54 92 64 C95 67 93 72 89 71 C82 67 76 69 71 75 C68 77 65 76 64 72 Z"
        fill={SHADE}
        {...thin}
      />
      <path
        transform={scared ? "translate(0 -8) rotate(14 122 66)" : undefined}
        d="M136 72 C138 60 126 54 108 64 C105 67 107 72 111 71 C118 67 124 69 129 75 C132 77 135 76 136 72 Z"
        fill={SHADE}
        {...thin}
      />
      {/* nose */}
      <path d="M88 93 C88 86 112 86 112 93 C112 100 105 104 100 104 C95 104 88 100 88 93 Z" fill="#000" />
      <ellipse cx="96" cy="91" rx="4" ry="2" fill={WHITE} opacity=".7" />
    </>
  );
}

/** Facing right. Children sit between tail and body. */
function SideBody({ children }: { children?: ReactNode }) {
  return (
    <>
      <g className="archie-wag" style={pivot(60, 112)}>
        <path d="M56 116 C42 112 34 98 40 84 C50 82 54 94 66 104 Z" fill={WHITE} {...thick} />
      </g>
      {children}
      <path
        d="M52 128 C48 108 64 100 86 102 C102 103 114 98 128 96 C144 94 152 110 148 128 C146 142 138 152 128 154 q-5.5 9 -11 0 q-5.5 9 -11 0 q-5.5 9 -11 0 q-5.5 9 -11 0 q-5.5 9 -11 0 q-5.5 9 -11 0 C56 152 53 142 52 128 Z"
        fill={WHITE}
        {...thick}
      />
    </>
  );
}

function SidePack() {
  const strap = "M112 92 C124 102 128 118 122 134";
  return (
    <>
      <path d="M70 106 C66 84 76 72 94 72 C112 72 120 84 118 104 Z" fill={RED} {...thick} />
      <path d="M80 104 C78 92 84 88 94 88 C104 88 110 92 108 104 Z" fill="var(--archie-dark-red)" {...thin} />
      <path d="M86 72 C86 62 102 62 102 72" fill="none" {...thick} />
      <path d={strap} fill="none" {...round} strokeWidth="13" />
      <path d={strap} fill="none" stroke={RED} strokeWidth="7" strokeLinecap="round" />
    </>
  );
}

function SideHead({ tongue = false }: { tongue?: boolean }) {
  return (
    <>
      <path d="M118 60 C114 44 124 34 136 40 L140 54 Z" fill={WHITE} {...thick} />
      <path
        d="M108 82 C106 56 122 46 142 48 C158 50 166 60 166 72 L182 76 C192 78 194 92 184 97 C176 102 150 110 132 108 C116 106 109 96 108 82 Z"
        fill={WHITE}
        {...thick}
      />
      <path
        d="M184 90 C188 100 182 106 176 105 C178 116 168 122 161 117 C159 128 147 129 143 120 C135 124 127 116 131 108 C130 100 138 92 148 92 C160 90 174 88 184 90 Z"
        fill={WHITE}
        {...thick}
      />
      <path
        d="M146 112 q2 5 0 8 M162 108 q2 5 0 8"
        fill="none"
        stroke={SHADE}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M122 46 C106 48 100 66 108 82 C120 80 130 66 132 54 C132 48 128 45 122 46 Z"
        fill={SHADE}
        {...thick}
      />
      <circle cx="154" cy="75" r="7" fill="#000" />
      <circle cx="156.5" cy="72.5" r="2.4" fill={WHITE} />
      <path
        d="M144 66 C144 56 158 52 170 62 C173 66 170 70 166 69 C160 64 154 66 151 70 C148 72 144 70 144 66 Z"
        fill={SHADE}
        {...thin}
      />
      <path d="M178 80 C178 73 194 73 195 81 C195 88 187 91 183 90 C179 89 178 85 178 80 Z" fill="#000" />
      <ellipse cx="184" cy="78" rx="3" ry="1.6" fill={WHITE} opacity=".7" />
      {tongue && (
        <path
          d="M166 101 C174 102 177 116 170 121 C162 121 159 110 160 102 Z"
          fill="var(--archie-tongue)"
          {...thin}
        />
      )}
    </>
  );
}

/** A rounded leg with a paw, drawn under the body. With a step, it swings from the hip. */
function Leg({
  x,
  y,
  height: h,
  far = false,
  step,
}: {
  x: number;
  y: number;
  height: number;
  far?: boolean;
  step?: "a" | "b";
}) {
  const fill = far ? SHADE : WHITE;
  const cx = x + 10;
  const bottom = y + h - 6;
  const d = `M${cx} ${y - 10} C${cx - 3} ${y + h * 0.4} ${cx + 2} ${y + h * 0.7} ${cx} ${bottom}`;
  return (
    <g className={step && `archie-leg-${step}`} style={step && pivot(cx, y - 6)}>
      <path d={d} fill="none" {...round} strokeWidth="23" />
      <ellipse cx={cx + 5} cy={bottom + 2} rx="12" ry="7.5" fill={fill} {...thick} />
      <path d={d} fill="none" stroke={fill} strokeWidth="13" strokeLinecap="round" />
    </g>
  );
}
