# Humanity — Prove You're Human

A privacy-preserving, zero-knowledge **proof-of-personhood** trust layer. The
theory, the math, and a **live in-browser implementation** of the real
cryptography (not a mockup) — built with Next.js 15 / React 19, deployable to
Vercel in one click.

## What it demonstrates

The page runs the actual field arithmetic in the visitor's browser:

- **Enroll** — register `commitment = Poseidon(secret)` into a fixed-height
  Merkle registry (64 leaves, height 7).
- **Prove** — produce a compact Merkle membership proof bound to a **per-app
  nullifier** `N = Poseidon(secret ‖ hash(app_id))`.
- **Verify** — recompute commitment / leaf / nullifier / root from the witness;
  anything that disagrees is rejected. Try the **tamper** and **replay
  (double-use)** buttons.
- **The five guarantees**: unique-per-person, unlinkable-across-apps,
  unforgeable-path, double-use-proof, tamper-evident.

## Cryptographic stack (all client-side, dependency-free arithmetic)

| Piece | What |
| --- | --- |
| Field | BN254 scalar `Fr` (`P` ≈ 2²⁵⁴) — same field the `circom` circuit uses |
| Hash | **Poseidon** (T=3, R_F=4, R_P=45, α=5) — SNARK-friendly, not SHA-2/3 |
| Constants | Nothing-up-my-sleeve, derived via **SHAKE-256** (FIPS 202), matching the audited Python reference bit-for-bit |
| Registry | Merkle tree, capacity 64, height 7, position-independent proofs |
| Verifier | Witness re-execution; rejects malformed/hostile proof objects without throwing |

The TypeScript port was cross-checked byte-for-byte against the audited Python
reference (`/root/humanity/zkproof`) — commitment, nullifier, leaf, and root all
match exactly; tamper and double-use cases all pass.

## Layout

```
app/
  page.tsx                     # marketing + pitch sections + live demo
  components/
    CryptoDemo.tsx             # the interactive enroll→prove→verify player
    MerkleTree.tsx             # SVG of the live registry
    Technics.tsx / Properties.tsx / Comparison.tsx
  lib/format.ts
lib/zk/                        # the crypto core (dependency-free BigInt)
  fields.ts  shake256.ts  poseidon.ts  merkle.ts  verifier.ts
```

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to out/
```

## Deploy to Vercel

1. Push this directory to a GitHub/GitLab repo.
2. Import it in Vercel (framework auto-detects **Next.js**). It builds to a
   fully static `out/` (see `vercel.json`) and serves with zero server.
3. Alternatively: `npx vercel` from this folder after `npm i -g vercel`.

Everything runs client-side, so the deployed site is static — no server
functions, no database, nothing to leak. The "registry" in this demo is an
in-memory Merkle tree; production uses an on-chain registry with a Groth16
verifier (see `personhood.circom`).
