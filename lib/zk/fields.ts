/**
 * fields.ts — BN254 scalar-field arithmetic (Fr), the SAME field the
 * production `circom` circuit (Groth16) uses, so the reference verifier, the
 * .circom source, and the eventual on-chain verifier all agree on arithmetic.
 *
 * Faithful port of `zkproof/fields.py`. Dependency-free by design: every
 * operation is explicit and auditable (BigInt is native in every modern JS
 * runtime, so no dependency can hide the math).
 */

/** BN254 scalar field prime (Fr). ~254 bits. */
export const P =
  21888242871839275222246405745257275088548364400416034343698204186575808495617n;

/** Number of bytes to encode a field element (just under 32). */
export const BYTES = Math.floor((P.toString(2).length + 7) / 8);

export function add(a: bigint, b: bigint): bigint {
  return (a + b) % P;
}

export function neg(a: bigint): bigint {
  return mod(-a);
}

export function sub(a: bigint, b: bigint): bigint {
  return mod(a - b);
}

export function mul(a: bigint, b: bigint): bigint {
  return (a * b) % P;
}

export function pow(a: bigint, e: bigint): bigint {
  let base = mod(a);
  let exp = e;
  let result = 1n;
  while (exp > 0n) {
    if (exp & 1n) result = (result * base) % P;
    base = (base * base) % P;
    exp >>= 1n;
  }
  return result;
}

/** Normalize any bigint into [0, P). */
export function mod(a: bigint): bigint {
  const r = a % P;
  return r >= 0n ? r : r + P;
}

/** Modular inverse via Fermat: a^(P-2) mod P. */
export function inv(a: bigint): bigint {
  if (mod(a) === 0n) throw new Error("inverse of zero");
  return pow(a, P - 2n);
}

/** True if v is an integer in [0, P). */
export function isField(v: bigint): boolean {
  return typeof v === "bigint" && v >= 0n && v < P;
}

/** Encode a field element as BYTES big-endian bytes (injective on [0,P)). */
export function toBytes(v: bigint): Uint8Array {
  if (!isField(v)) throw new Error("not a field element");
  const out = new Uint8Array(BYTES);
  let x = v;
  for (let i = BYTES - 1; i >= 0; i--) {
    out[i] = Number(x & 0xffn);
    x >>= 8n;
  }
  return out;
}

/** Decode big-endian bytes into a field element. */
export function fromBytes(b: Uint8Array): bigint {
  let v = 0n;
  for (const byte of b) v = (v << 8n) | BigInt(byte);
  if (v >= P) throw new Error("byte string not in field");
  return v;
}

/** SHAKE-256 based keccak — used for nothing-up-my-sleeve constants. */
import { shake256 } from "./shake256";

/** Deterministic NOTHING-UP-MY-SLEEVE constant from SHAKE-256 (48-byte squeeze). */
export function shaToField(label: Uint8Array, idx: number): bigint {
  const inp = new Uint8Array(label.length + 4);
  inp.set(label, 0);
  inp.set([(idx >>> 24) & 0xff, (idx >>> 16) & 0xff, (idx >>> 8) & 0xff, idx & 0xff], label.length);
  const h = shake256(inp, 48);
  let v = 0n;
  for (const byte of h) v = (v << 8n) | BigInt(byte);
  return v % P;
}
