import { useEffect, useRef, useState } from 'react';
import type { Layout } from '../engine';

interface Props {
  layout: Layout;
  bracingEveryBays: number;
  selected: number;
  onSelect: (bay: number) => void;
}

const SHELF_T = 30; // visual shelf thickness, mm
const LABEL_PX = 12; // target on-screen label size on small screens

/** Front view + side view of the shelf row, drawn in millimetres. Label offsets are in font-size units. */
export default function Drawing2D({ layout, bracingEveryBays, selected, onSelect }: Props) {
  const { height: H, depth: D, uprightWidth: uw, totalWidth: W, wallWidth } = layout;
  const frontW = Math.max(W, wallWidth);
  const size = Math.max(frontW + D, H);
  const sideBay = layout.bays[selected] ?? layout.bays[0];
  const y = (mm: number) => H - mm; // floor-up → SVG coordinates

  // Font size in mm: readable on phones (≈12 px), but never huge relative to the shelf.
  const ref = useRef<SVGSVGElement>(null);
  const [px, setPx] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setPx(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const approxVbWidth = (frontW + D) * 1.25;
  const fs = Math.min(size / 20, Math.max(size / 45, px > 0 ? (LABEL_PX * approxVbWidth) / px : 0));

  const gap = Math.max(3 * fs, size * 0.06); // between front and side view
  const sideX = frontW + gap;
  const showWall = wallWidth > W;
  const left = -2.6 * fs;
  const top = (showWall ? -5.2 : -3.6) * fs;
  const vb = [left, top, sideX + D + fs - left, H + 2.4 * fs - top];

  return (
    <svg
      ref={ref}
      className="drawing"
      viewBox={vb.join(' ')}
      role="img"
      aria-label={`Polcsor elölnézete: ${layout.bays.length} mező, ${W} mm széles, ${H} mm magas, ${D} mm mély.`}
      style={{ ['--fs' as string]: `${fs}px` }}
    >
      {/* wall and floor */}
      <rect className="wall" x={0} y={-fs * 0.2} width={wallWidth} height={H + fs * 0.2} />
      <line className="floor" x1={-fs} x2={frontW + fs} y1={H} y2={H} />

      {/* bays: click targets, shelves, bracing */}
      {layout.bays.map((bay, i) => {
        const braced = i % bracingEveryBays === 0;
        return (
          <g
            key={i}
            className={`bay${i === selected ? ' is-selected' : ''}`}
            role="button"
            tabIndex={0}
            aria-pressed={i === selected}
            aria-label={`${i + 1}. mező: ${bay.length} mm, ${bay.levels} polcszint, ${bay.load}`}
            onClick={() => onSelect(i)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(i);
              }
            }}
          >
            <rect className="bay-hit" x={bay.x} y={0} width={bay.length} height={H} />
            {braced && (
              <g className="bracing">
                <line x1={bay.x} y1={0} x2={bay.x + bay.length} y2={H} />
                <line x1={bay.x + bay.length} y1={0} x2={bay.x} y2={H} />
              </g>
            )}
            {bay.shelfY.map((s, j) => (
              <rect key={j} className="shelf" x={bay.x} y={y(s)} width={bay.length} height={SHELF_T} />
            ))}
            <text className="bay-num" x={bay.x + bay.length / 2} y={-fs * 0.45} textAnchor="middle">
              {i + 1}.
            </text>
          </g>
        );
      })}

      {layout.uprightX.map((x, i) => (
        <rect key={i} className="upright" x={x} y={0} width={uw} height={H} />
      ))}

      {/* dimensions */}
      {showWall && <Dim x1={0} x2={wallWidth} at={-3.4 * fs} label={`fal: ${wallWidth}`} fs={fs} muted />}
      <Dim x1={0} x2={W} at={-1.8 * fs} label={`${W}`} fs={fs} />
      {layout.bays.map((bay, i) => (
        <Dim key={i} x1={bay.x} x2={bay.x + bay.length} at={H + 1.8 * fs} label={`${bay.length}`} fs={fs} />
      ))}
      <VDim top={0} bottom={H} at={-0.9 * fs} label={`${H}`} fs={fs} />

      {/* side view */}
      {sideBay && (
        <g className="side">
          <text className="caption" x={sideX + D / 2} y={-1.8 * fs} textAnchor="middle">
            oldalnézet
          </text>
          <line className="floor" x1={sideX - fs * 0.5} x2={sideX + D + fs * 0.5} y1={H} y2={H} />
          <rect className="upright" x={sideX} y={0} width={uw} height={H} />
          <rect className="upright" x={sideX + D - uw} y={0} width={uw} height={H} />
          {sideBay.shelfY.map((s, j) => (
            <rect key={j} className="shelf" x={sideX} y={y(s)} width={D} height={SHELF_T} />
          ))}
          {layout.wallAnchors && <rect className="anchor" x={sideX - fs * 0.3} y={fs * 0.3} width={fs * 0.3} height={fs} />}
          <Dim x1={sideX} x2={sideX + D} at={H + 1.8 * fs} label={`${D}`} fs={fs} />
        </g>
      )}
    </svg>
  );
}

interface DimProps {
  x1: number;
  x2: number;
  /** y of the dimension line; the label sits above it, within 1.4·fs. */
  at: number;
  label: string;
  fs: number;
  muted?: boolean;
}

function Dim({ x1, x2, at, label, fs, muted }: DimProps) {
  const t = fs * 0.3;
  return (
    <g className={`dim${muted ? ' is-muted' : ''}`}>
      <line x1={x1} x2={x2} y1={at} y2={at} />
      <line x1={x1} x2={x1} y1={at - t} y2={at + t} />
      <line x1={x2} x2={x2} y1={at - t} y2={at + t} />
      <text x={(x1 + x2) / 2} y={at - fs * 0.35} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

/** Vertical dimension; the rotated label sits to the left of the line. */
function VDim({ top, bottom, at, label, fs }: { top: number; bottom: number; at: number; label: string; fs: number }) {
  const t = fs * 0.3;
  const tx = at - fs * 0.35;
  const ty = (top + bottom) / 2;
  return (
    <g className="dim">
      <line x1={at} x2={at} y1={top} y2={bottom} />
      <line x1={at - t} x2={at + t} y1={top} y2={top} />
      <line x1={at - t} x2={at + t} y1={bottom} y2={bottom} />
      <text x={tx} y={ty} textAnchor="middle" transform={`rotate(-90 ${tx} ${ty})`}>
        {label}
      </text>
    </g>
  );
}
