/**
 * verifier.ts — top-level reference verifier for the personhood relation.
 *
 * Faithful port of `zkproof/verifier.py` AND carries over every security
 * hardening from the audit (docs/security-hardening.md):
 *   #2 nullifier bound to the witness (double-use bypass closed),
 *   #1 malformed proofs rejected cleanly, never crash,
 *   #3 degenerate/hostile secrets rejected at construction,
 *   #5 durable (cross-restart) double-use via an external spent-store.
 *
 * The web UI runs this entirely in the browser — the visitor watches the same
 * arithmetic the audited Python reference and the production `personhood.circom`
 * encode, execute live.
 */

import * as F from "./fields";
import * as Po from "./poseidon";
import { Registry, recomputeRoot, MerklePathStep } from "./merkle";

export class Human {
  secret: bigint;

  constructor(secret: bigint) {
    // #3: reject degenerate/hostile secrets (mirrors zkproof/verifier.py).
    if (typeof secret !== "bigint" || secret < 0n || secret >= F.P) {
      throw new Error("secret must be an integer in [0, P)");
    }
    this.secret = secret;
  }

  commitment(): bigint {
    return Po.commitFromSecret(this.secret);
  }

  nullifier(appId: Uint8Array): bigint {
    return Po.nullifierFromSecretApp(this.secret, appId);
  }
}

export interface Proof {
  secret: bigint;
  commitment: bigint;
  root: bigint;
  nullifier: bigint;
  leaf: bigint;
  path: MerklePathStep[];
  appId: Uint8Array;
  slot: number;
}

export function prove(
  human: Human,
  slot: number,
  reg: Registry,
  appId: Uint8Array,
): Proof {
  if (reg.commitments[slot] !== human.commitment()) {
    throw new Error("slot/secret mismatch");
  }
  const { leaf, steps } = reg.path(slot);
  return {
    secret: human.secret,
    commitment: human.commitment(),
    root: reg.root(),
    nullifier: human.nullifier(appId),
    leaf,
    path: steps,
    appId,
    slot,
  };
}

export type Verdict = [string, boolean];

/**
 * #1 hardening: a proof is hostile input — every malformed shape (missing /
 * wrong-typed key, out-of-range or negative scalar, malformed path) returns a
 * clean (reason, false) verdict; nothing may throw.
 */
function isField(v: unknown): v is bigint {
  return typeof v === "bigint" && v >= 0n && v < F.P;
}

function isBytes(v: unknown): v is Uint8Array {
  return v instanceof Uint8Array;
}

export function verify(proof: unknown): Verdict {
  if (typeof proof !== "object" || proof === null) return ["malformed proof", false];
  const p = proof as Record<string, unknown>;

  // ---- structural validation (#1): never crash on hostile input ----
  try {
    if (!isField(p.secret) || !isField(p.commitment) || !isField(p.root) ||
        !isField(p.leaf) || !isField(p.nullifier)) {
      return ["malformed proof (bad fields/types)", false];
    }
    if (!isBytes(p.appId) || typeof p.slot !== "number") {
      return ["malformed proof (bad app_id/slot)", false];
    }
    if (!Array.isArray(p.path)) return ["malformed proof (bad merkle path)", false];
    const path = p.path as unknown[];
    for (const step of path) {
      const s = step as { sibling?: unknown; isLeft?: unknown };
      if (!isField(s.sibling) || typeof s.isLeft !== "boolean") {
        return ["malformed proof (bad merkle path step)", false];
      }
    }
  } catch {
    return ["malformed proof", false];
  }

  const secret = p.secret as bigint;
  const commitment = p.commitment as bigint;
  const root = p.root as bigint;
  const leaf = p.leaf as bigint;
  const nullifier = p.nullifier as bigint;
  const appId = p.appId as Uint8Array;
  const path = p.path as MerklePathStep[];

  // #2: recompute EVERYTHING from the witness; the nullifier is bound.
  if (Po.commitFromSecret(secret) !== commitment) return ["commitment mismatch", false];
  if (Po.nullifierFromSecretApp(secret, appId) !== nullifier) {
    return ["nullifier does not match secret+app (tampered/double-use claim)", false];
  }
  if (Po.leafFromCommitment(commitment) !== leaf) return ["leaf mismatch", false];
  if (recomputeRoot(leaf, path) !== root) return ["merkle path does not recompute root", false];

  return ["ok", true];
}

/**
 * #5: a pluggable, durable spent-nullifier store so double-use survives page
 * reloads / process restarts (mirrors the on-chain spent-nullifier SMT).
 * The UI supplies one backed by localStorage.
 */
export interface SpentStore {
  has(n: bigint): boolean;
  add(n: bigint): void;
}

export class App {
  appId: Uint8Array;
  store: SpentStore;
  private seen: Set<string>;

  constructor(appId: Uint8Array, store?: SpentStore) {
    this.appId = appId;
    this.store = store ?? { has: () => false, add: () => undefined };
    this.seen = new Set();
  }

  accept(proof: unknown): Verdict {
    const [reason, ok] = verify(proof);
    if (!ok) return [reason, false];
    const p = proof as Proof;
    if (p.appId.join(",") !== this.appId.join(",")) return ["proof not bound to this app", false];
    if (this.store.has(p.nullifier)) return ["double-use: this human already has an account here", false];
    this.store.add(p.nullifier);
    return ["ok", true];
  }
}
