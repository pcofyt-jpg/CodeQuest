import type { RobotLevel, RobotState } from "@/lib/python/prelude";

/** Поле робота Кью: используется в уроках Python и в «Экспедиции». */
const CELL = 44;

export type FieldLook = { ground: string; grid: string; block: string; kind: "plain" | "tree" | "ice" | "stone" | "water" };
const PLAIN: FieldLook = { ground: "#fff6e6", grid: "#e8d8c0", block: "#ead7be", kind: "plain" };

/** Препятствие: в уроках — простой блок, в экспедиции — ёлка, льдина, камень или вода. */
function Block({ x, y, look }: { x: number; y: number; look: FieldLook }) {
  return (
    <g transform={`translate(${x * CELL} ${y * CELL})`}>
      <rect x={2} y={2} width={CELL - 4} height={CELL - 4} rx={6} fill={look.block} />
      {look.kind === "tree" && <path d="M22 7 L34 24 H28 L36 34 H8 L16 24 H10 Z" fill="#2f7a4a" />}
      {look.kind === "ice" && <path d="M6 36 L17 13 L24 26 L30 18 L39 36 Z" fill="#ffffff" stroke="#8fb3d1" strokeWidth={1.5} />}
      {look.kind === "stone" && <path d="M9 34 L12 20 L22 13 L33 18 L36 34 Z" fill="#8d8aa0" stroke="#6d6a82" strokeWidth={1.5} />}
      {look.kind === "water" && (
        <path d="M7 17 q7.5 -6 15 0 t15 0 M7 29 q7.5 -6 15 0 t15 0" stroke="#ffffff" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
}

export function RobotWorld({
  level,
  state,
  step,
  look = PLAIN,
}: {
  level: RobotLevel;
  state: RobotState | null;
  step: number;
  look?: FieldLook;
}) {
  const path = state?.path ?? [level.start];
  const shown = path.slice(0, Math.min(step + 1, path.length));
  const pos = shown[shown.length - 1] ?? level.start;
  const visited = new Set(shown.map(([x, y]) => `${x},${y}`));
  const finished = step >= path.length - 1;
  const crashed = !!state?.crashed && finished;
  const w = level.width * CELL;
  const h = level.height * CELL;
  return (
    <figure className="flex justify-center p-3">
      <svg
        viewBox={`0 -4 ${w} ${h + 4}`}
        width={w}
        height={h + 4}
        role="img"
        aria-label={`Поле робота: ${state?.atGoal && finished ? "робот дошёл до флажка" : "робот в пути"}`}
        className="h-auto max-w-full rounded-xl"
        style={{ backgroundColor: look.ground }}
      >
        {Array.from({ length: level.height }, (_, y) =>
          Array.from({ length: level.width }, (_, x) => (
            <rect key={`${x}-${y}`} x={x * CELL} y={y * CELL} width={CELL} height={CELL} fill="none" stroke={look.grid} />
          )),
        )}
        {level.walls.map(([x, y]) => (
          <Block key={`w${x}-${y}`} x={x} y={y} look={look} />
        ))}
        {shown.slice(0, -1).map(([x, y], i) => (
          <circle key={`p${i}`} cx={x * CELL + CELL / 2} cy={y * CELL + CELL / 2} r={4} fill="#eb7b1a" />
        ))}
        {level.gems
          .filter(([x, y]) => !visited.has(`${x},${y}`))
          .map(([x, y]) => (
            <path
              key={`g${x}-${y}`}
              d={`M${x * CELL + 22} ${y * CELL + 10} l10 10 l-10 14 l-10 -14 z`}
              fill="#d9c8f0"
              stroke="#5b4b9a"
              strokeWidth={2}
            />
          ))}
        <g transform={`translate(${level.goal[0] * CELL + 14} ${level.goal[1] * CELL + 8})`}>
          <path d="M2 2 L2 30" stroke="#5c4738" strokeWidth={3} />
          <path d="M3 3 L20 9 L3 15 Z" fill="#b42318" />
        </g>
        <g transform={`translate(${pos[0] * CELL + CELL / 2} ${pos[1] * CELL + CELL / 2})`}>
          <rect x={-15} y={-14} width={30} height={26} rx={8} fill={crashed ? "#f0c8c2" : "#f28c28"} />
          <circle cx={-6} cy={-3} r={3.5} fill="#2e1e14" />
          <circle cx={6} cy={-3} r={3.5} fill="#2e1e14" />
          <path d="M-6 6 Q0 10 6 6" stroke="#2e1e14" strokeWidth={2} fill="none" />
          <path d="M0 -14 L0 -20" stroke="#eb7b1a" strokeWidth={2} />
          <circle cx={0} cy={-21} r={2.5} fill="#8a3e08" />
        </g>
      </svg>
    </figure>
  );
}
