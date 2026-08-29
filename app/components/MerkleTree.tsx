"use client";

import { Registry, HEIGHT, CAPACITY } from "@/lib/zk/merkle";
import { short } from "@/app/lib/format";

interface Props {
  reg: Registry;
  highlightSlot?: number;
  root: bigint;
}

/**
 * Renders the top ~4 levels of the live Merkle registry as SVG. The full tree
 * is CAPACITY=64 leaves across HEIGHT=7 levels; we show the root plus the first
 * few levels so the hashing structure is legible, and mark the enrolling slot.
 */
export function MerkleTree({ reg, highlightSlot }: Props) {
  const LEVELS = 4;
  const width = 560;
  const rowH = 44;
  const top = 30;
  const height = top + (LEVELS - 1) * rowH + 26;

  const slotL =
    highlightSlot !== undefined && highlightSlot < CAPACITY ? highlightSlot : undefined;

  // level x -> node index of the highlighted path
  const pathIdx = (lvl: number) =>
    slotL === undefined ? undefined : slotL >> (LEVELS - 1 - lvl);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      style={{ maxWidth: 560, background: "rgba(0,0,0,0.25)", borderRadius: 10, border: "1px solid var(--border)" }}
    >
      {Array.from({ length: LEVELS }).map((_, lvl) => {
        const count = 1 << (LEVELS - 1 - lvl); // nodes at this level
        const gap = width / count;
        const y = top + lvl * rowH;
        const hi = pathIdx(lvl);
        return (
          <g key={lvl}>
            {Array.from({ length: count }).map((_, i) => {
              const cx = gap * (i + 0.5);
              const highlighted = lvl === 0 ? i === slotL : i === hi;
              const node = lvl === 0 ? reg.levels[0][i] : reg.levels[lvl][i];
              return (
                <g key={i}>
                  {lvl < LEVELS - 1 && (
                    <line
                      x1={cx}
                      y1={y + 9}
                      x2={gap * (2 * i + 0.5)}
                      y2={y + rowH}
                      stroke="var(--border)"
                      strokeWidth={1}
                    />
                  )}
                  {lvl < LEVELS - 1 && (
                    <line
                      x1={cx}
                      y1={y + 9}
                      x2={gap * (2 * i + 1.5)}
                      y2={y + rowH}
                      stroke="var(--border)"
                      strokeWidth={1}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={y}
                    r={lvl === 0 ? 7 : 5}
                    fill={highlighted ? "var(--accent)" : "var(--bg-2)"}
                    stroke={highlighted ? "var(--accent-2)" : "var(--border)"}
                    strokeWidth={highlighted ? 1.5 : 1}
                    style={{ filter: highlighted ? "drop-shadow(0 0 6px var(--accent))" : undefined }}
                  />
                  {lvl < LEVELS - 1 ? (
                    <text
                      x={cx}
                      y={y + 18}
                      textAnchor="middle"
                      fontSize={8}
                      fill="var(--text-faint)"
                      fontFamily="var(--mono)"
                    >
                      {hexTiny(node)}
                    </text>
                  ) : (
                    <text
                      x={cx}
                      y={y - 6}
                      textAnchor="middle"
                      fontSize={9}
                      fill="var(--accent)"
                      fontFamily="var(--mono)"
                      fontWeight={600}
                    >
                      ROOT
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
      {slotL !== undefined && (
        <text x={width - 4} y={height - 6} textAnchor="end" fontSize={9} fill="var(--text-dim)" fontFamily="var(--mono)">
          you ↦ slot {slotL} · {short(reg.levels[0][slotL])}
        </text>
      )}
    </svg>
  );
}

function hexTiny(v: bigint): string {
  return short(v, 3);
}

// ensure HEIGHT usage is intentional (full registry = 7 levels, shown subset)
void HEIGHT;
