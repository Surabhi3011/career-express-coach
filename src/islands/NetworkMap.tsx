import { lines, stations, type Layout, type Side, type StationId } from '../data/map';
import { linePath } from '../lib/linePath';
import { BEND } from '../lib/route';
import { withBase } from '../lib/withBase';

const LEADING = 1.12;

const anchor: Record<Side, 'start' | 'middle' | 'end'> = { l: 'end', r: 'start', t: 'middle', b: 'middle' };

interface StationProps {
  id: StationId;
  layout: Layout;
  /** Grows the label when the map is drawn small. */
  labelScale?: number;
  color?: string;
}

/** One station: a white stop, or the amber "You are here". */
export function Station({ id, layout, labelScale = 1, color = 'var(--ink)' }: StationProps) {
  const place = layout.places[id];
  const { x, y, side } = place;
  const size = layout.labelSize * labelScale;

  if (id === 'here') {
    const width = size * 6.9;
    const height = size * 1.7;
    const left = side === 't' ? x - width / 2 : x + 22;
    const top = side === 't' ? y - 20 - height : y - 22 - height;
    return (
      <g data-station={id}>
        <circle cx={x} cy={y} r="17" fill="var(--amber)" stroke="var(--ink)" strokeWidth="5" />
        <g data-label>
          <rect x={left} y={top} width={width} height={height} fill="var(--amber)" />
          <text x={left + width / 2} y={top + height / 2} fontSize={size} textAnchor="middle" dominantBaseline="central" style={{ stroke: 'none' }}>
            {stations.here.label}
          </text>
        </g>
      </g>
    );
  }

  const interchange = lines.filter((l) => l.path.includes(id)).length > 1;
  const r = interchange ? 16 : 11;
  const rows = (place.label ?? stations[id].label).split('\n');
  const block = (rows.length - 1) * size * LEADING;
  const gap = r + 11;
  const textX = side === 'l' ? x - gap : side === 'r' ? x + gap : x;
  const firstY = side === 't' ? y - gap - size * 0.35 - block : side === 'b' ? y + gap + size * 0.5 : y - block / 2 - (place.lift ?? 0);

  return (
    <g data-station={id}>
      <circle cx={x} cy={y} r={r} fill="var(--white)" stroke={color} strokeWidth="5" />
      <text data-label x={textX} y={firstY} fontSize={size} textAnchor={anchor[side]} dominantBaseline="central">
        {rows.map((row, i) => <tspan key={row} x={textX} dy={i ? size * LEADING : 0}>{row}</tspan>)}
      </text>
    </g>
  );
}

/** Every line, letter and station. Stations that belong to an offer link to it unless `links` is off. */
export function Network({ layout, links = true }: { layout: Layout; links?: boolean }) {
  const ids = Object.keys(layout.places) as StationId[];
  return (
    <>
      {lines.map((line) => (
        <path
          key={line.id}
          className="line"
          d={linePath(line.path.map((id) => layout.places[id]), BEND)}
          pathLength={1}
          fill="none"
          stroke={line.color}
          strokeWidth={12}
          strokeLinejoin="round"
        />
      ))}
      {lines.map(({ id, color }) => {
        const { x, y } = layout.letters[id];
        return (
          <g key={id} className="letter-mark">
            <circle cx={x} cy={y} r="16" fill={color} />
            <text x={x} y={y + 1} fontSize="18" textAnchor="middle" dominantBaseline="central">{id}</text>
          </g>
        );
      })}
      {ids.map((id) => {
        const { offer } = stations[id];
        const mark = <Station key={id} id={id} layout={layout} />;
        if (!offer || !links) return mark;
        const { x, y } = layout.places[id];
        return (
          <a key={id} href={withBase(`/#offer-${offer}`)}>
            <circle className="hit" cx={x} cy={y} r="24" fill="transparent" />
            {mark}
          </a>
        );
      })}
    </>
  );
}

export default function NetworkMap({ layout }: { layout: Layout }) {
  return (
    <svg className={`map ${layout.id}`} viewBox={`0 0 ${layout.width} ${layout.height}`} role="group" aria-label="Map of the three lines">
      <Network layout={layout} />
    </svg>
  );
}
