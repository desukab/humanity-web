/**
 * shake256.ts — pure, dependency-free SHAKE-256 (Keccak-f[1600]).
 *
 * Needed to reproduce EXACTLY the nothing-up-my-sleeve constants that the
 * Python reference (`zkproof/poseidon.py`) derives via `hashlib.shake_256`,
 * so the TypeScript verifier and the audited Python reference agree bit-for-bit
 * on the same witness.
 *
 * Conformance: SHAKE-256 (rate 136 bytes, security 256, multirate padding
 * domain byte 0x1f + 0x80 terminator) as in FIPS 202. Verified byte-for-byte
 * against `hashlib.shake_256` (see web/lib/zk/__tests__/shake256.conformance.ts).
 */

const RATE = 136; // 1600 - 2 * 256, in bytes
const LANES = 25;

function rol64(x: bigint, n: number): bigint {
  n &= 63;
  return ((x << BigInt(n)) | (x >> BigInt(64 - n))) & 0xffffffffffffffffn;
}

const RC: bigint[] = [
  0x0000000000000001n, 0x0000000000008082n, 0x800000000000808an,
  0x8000000080008000n, 0x000000000000808bn, 0x0000000080000001n,
  0x8000000080008081n, 0x8000000000008009n, 0x000000000000008an,
  0x0000000000000088n, 0x0000000080008009n, 0x000000008000000an,
  0x000000008000808bn, 0x800000000000008bn, 0x8000000000008089n,
  0x8000000000008003n, 0x8000000000008002n, 0x8000000000000080n,
  0x000000000000800an, 0x800000008000000an, 0x8000000080008081n,
  0x8000000000008080n, 0x0000000080000001n, 0x8000000080008008n,
];

// Rho offsets for a flat [25] state, indexed by x + 5*y.
const RHO = [
  0, 1, 62, 28, 27, 36, 44, 6, 55, 20, 3, 10, 43, 25, 39, 41, 45, 15, 21, 8, 18, 2,
  61, 56, 14,
];

const MASK = 0xffffffffffffffffn;

function keccakF(lanes: bigint[]): void {
  for (let round = 0; round < 24; round++) {
    // Theta
    const C: bigint[] = [0n, 0n, 0n, 0n, 0n];
    for (let x = 0; x < 5; x++) {
      C[x] = lanes[x] ^ lanes[x + 5] ^ lanes[x + 10] ^ lanes[x + 15] ^ lanes[x + 20];
    }
    for (let x = 0; x < 5; x++) {
      const d = C[(x + 4) % 5] ^ rol64(C[(x + 1) % 5], 1);
      for (let y = 0; y < 5; y++) lanes[x + 5 * y] ^= d;
    }
    // Rho + Pi
    const B = new Array<bigint>(25).fill(0n);
    for (let x = 0; x < 5; x++) {
      for (let y = 0; y < 5; y++) {
        const t = RHO[x + 5 * y];
        B[y + 5 * (((2 * x + 3 * y) % 5))] = rol64(lanes[x + 5 * y], t);
      }
    }
    // Chi
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        lanes[x + 5 * y] =
          B[x + 5 * y] ^ (~B[((x + 1) % 5) + 5 * y] & B[((x + 2) % 5) + 5 * y]);
      }
    }
    // Iota
    lanes[0] = (lanes[0] ^ RC[round]) & MASK;
  }
}

/** XOR one rate-length block (little-endian lanes) into the state. */
function absorbBlock(lanes: bigint[], block: Uint8Array): void {
  for (let i = 0; i < RATE / 8; i++) {
    let v = 0n;
    for (let k = 7; k >= 0; k--) v = (v << 8n) | BigInt(block[8 * i + k]);
    lanes[i] ^= v & MASK;
  }
  keccakF(lanes);
}

/** Serialize the rate-covered lanes (little-endian) into `out` (length RATE). */
function squeezeBlock(lanes: bigint[], out: Uint8Array): void {
  for (let i = 0; i < RATE / 8; i++) {
    let l = lanes[i];
    for (let k = 0; k < 8; k++) {
      out[8 * i + k] = Number(l & 0xffn);
      l >>= 8n;
    }
  }
}

/**
 * SHAKE-256 with the FIPS 202 multirate padding. `padByte` is the domain byte
 * (0x1f for SHAKE); `padTerminator` (0x80) marks the last byte of the final
 * padding block.
 */
export function shake256(
  input: Uint8Array,
  outLen: number,
  padByte = 0x1f,
  padTerminator = 0x80,
): Uint8Array {
  const lanes = new Array<bigint>(25).fill(0n);

  // FIPS 202 padding, mirroring the audited noble/hashes finalize exactly:
  //   state[pos] ^= padByte, where pos = message len mod RATE (the domain byte
  //   ​0x1f already carries the leading pad bit).
  //   The closing pad10*1 bit is XOR'd into the last byte of the CURRENT
  //   block: state[RATE-1] ^= 0x80.
  // Because 0x1f & 0x80 === 0, when the message fills the rate block the two
  // land in the SAME byte (0x1f ^ 0x80 = 0x9f) — there is NO extra block pushed.
  const nblocks = Math.ceil((input.length + 1) / RATE);
  const blocks = new Uint8Array(nblocks * RATE);
  blocks.set(input, 0);
  // XOR (not assign) so that when the domain byte and the terminator land on the
  // same byte (the RATE-1 boundary) they combine to 0x1f ^ 0x80 = 0x9f, exactly
  // as the audited noble/hashes implementation does.
  blocks[input.length] ^= padByte; // pos = input.length % RATE
  blocks[nblocks * RATE - 1] ^= padTerminator; // last byte of the final block

  for (let b = 0; b < blocks.length; b += RATE) {
    absorbBlock(lanes, blocks.subarray(b, b + RATE));
  }

  const out = new Uint8Array(outLen);
  const buf = new Uint8Array(RATE);
  let written = 0;
  while (written < outLen) {
    squeezeBlock(lanes, buf);
    const n = Math.min(RATE, outLen - written);
    out.set(buf.subarray(0, n), written);
    written += n;
    if (written < outLen) keccakF(lanes);
  }
  return out;
}
