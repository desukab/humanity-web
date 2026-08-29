/**
 * poseidon.ts — SNARK-friendly Poseidon-style permutation + sponge.
 *
 * Faithful port of `zkproof/poseidon.py` so the TypeScript reference verifier
 * reproduces EXACTLY the arithmetic the audited Python reference (and the
 * production `personhood.circom`) encodes. Heavier hashes like SHA-512 (or the
 * nonexistent "SHA-1024") are intentionally NOT used here: SHA-2/SHA-3 are far
 * too expensive in-circuit. Poseidon exists precisely because it is
 * SNARK-friendly — see docs/design.md §3.4.
 *
 * All constants are derived deterministically from SHAKE-256 (nothing-up-my-
 * sleeve), matching the Python reference bit-for-bit via lib/zk/shake256.ts.
 */

import * as F from "./fields";

export const T = 3; // width: 2 rate limbs + 1 capacity limb
export const R_F = 4; // full rounds (S-box over all T)
export const R_P = 45; // partial rounds (S-box on rate limb only)
export const ALPHA = 5; // x -> x^ALPHA  (gcd(alpha-1, P-1) = 1 => permutation)
export const N_ROUNDS = 1 + R_F + R_P; // rows: 1 initial ARC + R_F + R_P

const MASK_4 = 0xffffffff;

function labelBytes(label: string): Uint8Array {
  return new TextEncoder().encode(label);
}

function shaToField(label: Uint8Array, idx: number): bigint {
  return F.shaToField(label, idx);
}

function mds(): bigint[][] {
  // T x T Cauchy-style MDS matrix with x_i = i, y_j = -j (so x_i != y_j).
  const M: bigint[][] = [];
  for (let i = 0; i < T; i++) {
    const row: bigint[] = [];
    for (let j = 0; j < T; j++) {
      const x_i = BigInt(i);
      const y_j = BigInt(T - j); // (-j) mod T, then +1
      // Python: F.inv(i + (-j) % T + 1) with NO reduction mod T. (-j) % T in
      // Python is non-negative and equals (T - j) % T. Mirror exactly.
      const denom = BigInt(i) + BigInt((T - j) % T) + 1n;
      row.push(F.inv(denom));
    }
    M.push(row);
  }
  return M;
}

let _MDS: bigint[][] | null = null;
let _ARC: bigint[][] | null = null;

function initConstants(): void {
  if (_MDS !== null) return;
  _MDS = mds();
  const lab = labelBytes("humanity/poseidon-params/v1");
  const arc: bigint[][] = [];
  for (let r = 0; r < N_ROUNDS; r++) {
    const row: bigint[] = [];
    for (let t = 0; t < T; t++) {
      row.push(shaToField(lab, r * T + t));
    }
    arc.push(row);
  }
  _ARC = arc;
}

function sbox(x: bigint): bigint {
  return F.pow(x, BigInt(ALPHA));
}

function fullRound(state: bigint[], rc: bigint[]): bigint[] {
  const out: bigint[] = [];
  for (let t = 0; t < T; t++) out.push(F.add(sbox(state[t]), rc[t]));
  return out;
}

function partialRound(state: bigint[], rc: bigint[]): bigint[] {
  const out = [...state];
  out[0] = sbox(out[0]);
  for (let t = 0; t < T; t++) out[t] = F.add(out[t], rc[t]);
  return out;
}

function matmul(state: bigint[], M: bigint[][]): bigint[] {
  const out = [0n, 0n, 0n];
  for (let i = 0; i < T; i++) {
    let acc = 0n;
    for (let j = 0; j < T; j++) acc = F.add(acc, F.mul(M[i][j], state[j]));
    out[i] = acc;
  }
  return out;
}

const CAPACITY_CONST = 1n;

function round(roundIdx: number, state: bigint[], partial: boolean): bigint[] {
  const rc = (_ARC as bigint[][])[roundIdx];
  const st = partial ? partialRound(state, rc) : fullRound(state, rc);
  return matmul(st, _MDS as bigint[][]);
}

/** Full Poseidon permutation on a length-T list. */
export function permutation(state: bigint[]): bigint[] {
  initConstants();
  let st = [...state];
  let r = 0;
  st = st.map((v, t) => F.add(v, (_ARC as bigint[][])[r][t]));
  r += 1; // initial ARC add
  for (let i = 0; i < R_F / 2; i++) {
    st = round(r, st, false);
    r += 1;
  }
  for (let i = 0; i < R_P; i++) {
    st = round(r, st, true);
    r += 1;
  }
  for (let i = 0; i < R_F / 2; i++) {
    st = round(r, st, false);
    r += 1;
  }
  return st;
}

/** 2-ary hash: sponge absorb [left, right], squeeze the rate limb. */
export function poseidon2(left: bigint, right: bigint): bigint {
  initConstants();
  const perm = permutation([left, right, CAPACITY_CONST]);
  return perm[0];
}

// ---------------------------------------------------------------------------
// Domain separation — the crux that keeps roles apart (docs/design.md §3.3).
// ---------------------------------------------------------------------------
function roleSalt(role: string): bigint {
  return shaToField(labelBytes("humanity/role/" + role), 0);
}

const COMMIT_SALT = roleSalt("commit");
const NULL_SALT = roleSalt("null");
const LEAF_SALT = roleSalt("leaf");
const NODE_SALT = roleSalt("node");

/** commitment = Poseidon(secret) — the value enrolled in the registry. */
export function commitFromSecret(secret: bigint): bigint {
  return poseidon2(secret, COMMIT_SALT);
}

/** nullifier = Poseidon(secret, hash(app_id)) — per-app, deterministic. */
export function nullifierFromSecretApp(secret: bigint, appId: Uint8Array): bigint {
  let a = 0n;
  for (const byte of appId) a = (a << 8n) | BigInt(byte);
  a %= F.P;
  return poseidon2(secret, F.add(a, NULL_SALT));
}

/** leaf = Poseidon(commitment, LEAF_SALT). */
export function leafFromCommitment(commitment: bigint): bigint {
  return poseidon2(commitment, LEAF_SALT);
}

/** Merkle combine of two child hashes (domain-separated from leaves). */
export function hashNode(left: bigint, right: bigint): bigint {
  return poseidon2(F.add(left, NODE_SALT), right);
}

// (used by tests to reproduce the Python reference exactly)
export function _internalConstants(): { mds: bigint[][]; arc: bigint[][] } {
  initConstants();
  return { mds: _MDS as bigint[][], arc: _ARC as bigint[][] };
}
