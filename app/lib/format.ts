/** Hex helper for the demo UI (optional — Poseidon output is shown as Fr anyway). */
export function toHex(v: bigint): string {
  return v.toString(16).padStart(64, "0");
}

/** Short human label for a scalar: first 8 + last 8 hex chars. */
export function short(v: bigint, n = 8): string {
  const h = v.toString(16);
  return h.length <= n * 2 ? h : h.slice(0, n) + "…" + h.slice(-n);
}

/** Decimal with thin separators every 3 digits (readable big numbers). */
export function group(n: string | bigint): string {
  const s = typeof n === "bigint" ? n.toString() : n;
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export const APP_IDS = [
  { id: "app://twitter", label: "Twitter / X" },
  { id: "app://solana-forum", label: "Solana Forum" },
  { id: "app://farcaster", label: "Farcaster" },
  { id: "app://bank", label: "Banking" },
  { id: "app://gov", label: "Civic Voting" },
];
