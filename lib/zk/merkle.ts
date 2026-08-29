/**
 * merkle.ts — fixed-height Merkle registry over human commitments (Poseidon).
 *
 * Faithful port of `zkproof/merkle.py`. Fixed height keeps proofs
 * position-independent and constant-size (docs/design.md §3.2). Mirrors the
 * registry invariants hardened in the audit (Finding #4): duplicate and
 * malformed commitments are rejected at enrollment.
 */

import * as F from "./fields";
import * as Po from "./poseidon";

export const LOG_CAPACITY = 6; // 2^6 = 64 leaves
export const CAPACITY = 1 << LOG_CAPACITY;
export const HEIGHT = LOG_CAPACITY + 1;
export const EMPTY_COMMITMENT = 0n;

function emptySubtree(level: number): bigint {
  let h = Po.leafFromCommitment(EMPTY_COMMITMENT);
  for (let i = 0; i < level; i++) h = Po.hashNode(h, h);
  return h;
}

export interface MerklePathStep {
  sibling: bigint;
  isLeft: boolean; // true => current node is the LEFT child
}

export class Registry {
  levels: bigint[][];
  commitments: (bigint | null)[];
  size = 0;

  constructor() {
    this.levels = [];
    for (let l = 0; l < HEIGHT; l++) {
      const width = CAPACITY >> l;
      const row = new Array<bigint>(width);
      const empty = emptySubtree(l);
      for (let i = 0; i < width; i++) row[i] = empty;
      this.levels.push(row);
    }
    this.commitments = new Array<bigint | null>(CAPACITY).fill(null);
  }

  /**
   * Append one commitment; return its slot index. SECURITY (Finding #4):
   * rejects duplicate and malformed (non-in-field, negative, >= P) commitments
   * so two leaves can never secretly be one identity.
   */
  add(commitment: bigint): number {
    if (this.size >= CAPACITY) throw new Error("registry full");
    if (typeof commitment !== "bigint" || commitment < 0n || commitment >= F.P) {
      throw new Error("commitment must be an integer in [0, P)");
    }
    for (let i = 0; i < this.size; i++) {
      if (this.commitments[i] === commitment) {
        throw new Error("duplicate commitment: this human is already enrolled");
      }
    }
    const slot = this.size;
    this.size += 1;
    this.commitments[slot] = commitment;
    this.levels[0][slot] = Po.leafFromCommitment(commitment);
    // walk parents up to the root
    let l = 0;
    while (l + 1 < HEIGHT) {
      const i = slot >> (l + 1); // parent index at level l+1
      this.levels[l + 1][i] = Po.hashNode(this.levels[l][2 * i], this.levels[l][2 * i + 1]);
      l += 1;
    }
    return slot;
  }

  root(): bigint {
    return this.levels[HEIGHT - 1][0];
  }

  path(slot: number): { leaf: bigint; steps: MerklePathStep[] } {
    const leaf = this.levels[0][slot];
    const steps: MerklePathStep[] = [];
    let idx = slot;
    let l = 0;
    while (l < HEIGHT - 1) {
      const sib = this.levels[l][idx ^ 1];
      steps.push({ sibling: sib, isLeft: (idx & 1) === 0 });
      idx >>= 1;
      l += 1;
    }
    return { leaf, steps };
  }
}

/** Recompute the root from a leaf + step list (used by verify). */
export function recomputeRoot(leaf: bigint, steps: MerklePathStep[]): bigint {
  let cur = leaf;
  for (const { sibling, isLeft } of steps) {
    cur = isLeft ? Po.hashNode(cur, sibling) : Po.hashNode(sibling, cur);
  }
  return cur;
}
