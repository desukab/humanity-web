import type { Metadata } from "next";
import Link from "next/link";
import "./onepager.css";

export const metadata: Metadata = {
  title: "Proton — Pre-Seed One-Pager",
  description:
    "Proving you're a unique human without revealing who you are. A privacy-preserving zero-knowledge proof-of-personhood trust layer.",
};

const rows: [string, string, string][] = [
  ["World ID / Worldcoin (Semaphore)", "Orb biometric proof-of-personhood", "Same crypto lineage; we differ on wedge + enrollment economics + not-an-orb hardware"],
  ["Proof-of-Humanity", "Soulbound + human-vouching", "Faster to pilot, privacy-first, liveness + hardware"],
  ["BrightID", "Social-graph vouching", "Hardware ROOT + liveness + economic enforcement, not just social graph"],
];

export default function Onepager() {
  return (
    <main className="op">
      <header className="op-hero">
        <div className="op-brand">
          Humanity·proton<span className="op-badge">pre-seed one-pager</span>
        </div>
        <h1>
          Rebuilding the trust layer of the internet:{" "}
          <span className="op-grad">knowing a real human is on the other end.</span>
        </h1>
        <p className="op-lede">
          Deepfakes and bots have broken every old trust signal. A worker wired $25M to
          a roomful of deepfakes. Reply sections are bots talking to bots. There is
          today <em>no way to prove a distinct real human</em> is on the other end of a
          call, a message, or a transaction.
        </p>
      </header>

      <section className="op-sec">
        <h2 className="op-h2">The one twist that makes it work: <span className="op-grad">unique-but-unlinkable</span></h2>
        <p className="op-body">
          A trust layer for the internet — &ldquo;there&rsquo;s a verified human here&rdquo; —{" "}
          <strong>without sacrificing privacy.</strong> One human = one real identity, but no
          app, and no colluding group of apps, can tell that one human&rsquo;s account on app A is
          the same human on app B. <strong>Privacy and anti-fraud stop being enemies.</strong>
        </p>
      </section>

      <section className="op-sec">
        <h2 className="op-h2">Technical proof-of-work — real, not a mockup</h2>
        <p className="op-body">We have a working, runnable implementation (pure Python, tests pass):</p>
        <ul className="op-list">
          <li><strong>The privacy core works.</strong> A human proves they&rsquo;re a registered, distinct human to any app without revealing which human — and unlinkably across apps (same human, three different nullifiers — we ran it). Soundness + double-account rejection + zero-knowledge: <strong>13/13 checks</strong>, plus a <strong>13/13 reference-verifier run</strong> on the SNARK-ready (Poseidon, BN254) circuit that is the production path.</li>
          <li><strong>Adversarially audited, not just demoed.</strong> We attacked our own code and found, fixed, and regression-locked <strong>5 real vulnerabilities</strong> — including a demonstrated double-use bypass (the killer flaw in this protocol class) and a verifier-crash DoS.</li>
          <li><strong>The production crypto is specified.</strong> Full security architecture + threat model, a Solana anchor spec (registry root + spent-nullifier SMT + atomic verify-and-spend), and a phased build plan to a hybrid STARK→SNARK on-chain system.</li>
          <li><strong>The hard part is designed, not hand-waved.</strong> The real moat is enrollment — how the registry knows a distinct real human at signup. Layered design: hardware root of trust, live randomized liveness, anti-sybil clustering, economic enforcement that makes faking cost more than it&rsquo;s worth.</li>
        </ul>
        <blockquote className="op-quote">
          A senior ZK engineer can read our circuit, our verifier, and our threat model today,
          and tell you it&rsquo;s the real thing — not a slide deck.
        </blockquote>
      </section>

      <section className="op-sec">
        <h2 className="op-h2">The wedge — where we start, not &ldquo;everyone&rdquo;</h2>
        <p className="op-body">We don&rsquo;t sell &ldquo;the whole trust layer&rdquo; on day one. We start with the most painful, most provable use of <em>uniqueness</em>:</p>
        <ul className="op-list">
          <li><strong>Airdrop / incentive-payout uniqueness</strong> — one real human per airdrop, no sybil farm draining treasuries. Painful, measurable, crypto-native, fundable-adjacent.</li>
          <li>Or <strong>bot-free review / community platforms</strong> — real humans only, no fake review rings.</li>
        </ul>
        <p className="op-body">One named pilot, real metrics (claims prevented, false-accept/false-reject), then expand to payments, identity, every app.</p>
      </section>

      <section className="op-sec">
        <h2 className="op-h2">Market &amp; competition</h2>
        <p className="op-body">
          A top-3 trust problem of the next decade — every bank, app, and video call needs a
          &ldquo;verified human&rdquo; check. Real wedge: the airdrop/incentive anti-sybil market today,
          which is large, urgent, and already paying to solve this.
        </p>
        <table className="op-table">
          <thead>
            <tr><th>Player</th><th>Approach</th><th>Our edge</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]}>
                {r.map((c, i) => (
                  <td key={i}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="op-body small">
          <strong>Compatibility, not conflict:</strong> our protocol can interop with
          Semaphore-style proofs; the moat is enrollment + the wedge, not the math.
        </p>
      </section>

      <section className="op-sec">
        <h2 className="op-h2">The ask</h2>
        <p className="op-body">
          Raising pre-seed for: (1) a <strong>senior ZK / systems engineer</strong> to turn the
          runnable mechanism into the audited mainnet stack, and (2) a <strong>pilot</strong> with one
          airdrop or platform partner to produce real metrics.
        </p>
        <p className="op-body">
          What we bring now: working + audited mechanism (13/13 + 13/13, 5 findings fixed), full
          spec pack, enrollment design, and the <em>live in-browser implementation</em> you can try
          on the <Link href="/">front page of this site</Link>.
        </p>
      </section>

      <section className="op-sec op-warn">
        <h2 className="op-h2">Risk — said plainly, so you know we&rsquo;re not naive</h2>
        <ul className="op-list">
          <li><strong>Enrollment humanness is unsolved by everyone</strong> and is our riskiest assumption. We&rsquo;ve designed it, we measure failure, we make it expensive to fake — but anyone claiming a bulletproof humanness signal is lying.</li>
          <li><strong>Prover performance</strong> on consumer phones is not yet instant; we size it and prototype it early.</li>
          <li><strong>Why now:</strong> deepfake cost has collapsed this decade; the $25M CFO event is the public proof the old trust signals are dead. The window to become the default &ldquo;verified human&rdquo; layer is opening now.</li>
        </ul>
      </section>

      <footer className="op-foot">
        Built on: working + audited PoC (13/13 + 13/13), SNARK-ready zkproof, live interactive
        web demo. Docs pack: design, Solana spec, implementation plan, enrollment-humanness,
        security-hardening audit, execution pack, pitch narrative. ·{" "}
        <Link href="/">← back to the live demo</Link>
      </footer>
    </main>
  );
}
