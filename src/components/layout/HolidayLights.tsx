import type { HolidayId } from '@/data/holidays';

const PALETTE: Record<HolidayId, string[]> = {
  christmas: ['#E3CFA2', '#A8545A', '#E3CFA2', '#6FA68A'],
  halloween: ['#E3CFA2', '#DDA864', '#E3CFA2', '#C99A5E'],
  thanksgiving: ['#E3CFA2', '#E2B577', '#E3CFA2', '#CFA06A'],
  easter: ['#E3CFA2', '#E6C6C2', '#E3CFA2', '#BFD8C6'],
};

const WIRE: Record<HolidayId, string> = {
  christmas: '#24382C',
  halloween: '#2A231A',
  thanksgiving: '#4A3A24',
  easter: '#5A5A48',
};

interface Props {
  holiday: HolidayId;
  segments: number;
  seg: number;
  sag: number;
  size?: number;
  className?: string;
}

function Bulb({ x, y, color, i, size, edison }: { x: number; y: number; color: string; i: number; size: number; edison: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <rect x="-1.6" y="0" width="3.2" height="3" rx="0.6" fill="#8A7048" />
      <ellipse
        cx="0"
        cy={edison ? 8.6 : 8}
        rx={edison ? 3.4 : 2.9}
        ry={edison ? 5 : 4.6}
        fill={color}
        className="trim-twinkle"
        style={{ animationDelay: `${(i * 0.7) % 4}s`, filter: `drop-shadow(0 0 ${3 / size}px ${color})` }}
      />
      {edison && <path d="M-1 10 L-0.4 6 L0.4 8 L1 6 L1 10" fill="none" stroke="#FFF4D8" strokeWidth="0.35" opacity="0.8" />}
      <ellipse cx="-0.9" cy="6.6" rx="0.8" ry="1.6" fill="#fff" opacity="0.45" />
    </g>
  );
}

export default function HolidayLights({ holiday, segments, seg, sag, size = 1, className = '' }: Props) {
  const width = seg * segments;
  const height = sag + 14 * size;
  const ctrl = sag * 2 - 1;
  const at = (t: number) => 1 + 2 * t * (1 - t) * (ctrl - 1);
  const wire = Array.from({ length: segments }, (_, s) => `M${s * seg} 1 Q${s * seg + seg / 2} ${ctrl} ${(s + 1) * seg} 1`).join(' ');
  const colors = PALETTE[holiday];
  const spots = [0.25, 0.5, 0.75];
  return (
    <svg aria-hidden width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className}>
      <path d={wire} fill="none" stroke={WIRE[holiday]} strokeWidth={0.9 * size} />
      {Array.from({ length: segments }, (_, s) =>
        spots.map((t, k) => {
          const i = s * spots.length + k;
          return (
            <Bulb key={i} x={s * seg + t * seg} y={at(t)} color={colors[i % colors.length]} i={i} size={size} edison={holiday === 'thanksgiving'} />
          );
        }),
      )}
    </svg>
  );
}

export function CornerWeb({ flip, className = '' }: { flip?: boolean; className?: string }) {
  const rays = [0, 18, 36, 54, 72, 90];
  const rings = [14, 26, 40, 54];
  const pt = (r: number, a: number) => [r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)];
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 64"
      className={`absolute top-0 ${flip ? 'right-0 -scale-x-100' : 'left-0'} ${className}`}
      fill="none"
      stroke="#E9DFC9"
      strokeWidth="0.5"
    >
      {rays.map((a) => {
        const [x, y] = pt(62, a);
        return <path key={a} d={`M0 0 L${x} ${y}`} />;
      })}
      {rings.map((r) => (
        <path
          key={r}
          d={rays
            .map((a, i) => {
              const [x, y] = pt(r, a);
              if (i === 0) return `M${x} ${y}`;
              const [px, py] = pt(r * 0.82, a - 9);
              return `Q${px} ${py} ${x} ${y}`;
            })
            .join(' ')}
        />
      ))}
    </svg>
  );
}
